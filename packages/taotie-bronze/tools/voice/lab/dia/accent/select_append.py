"""Select a one-person set per accented voice and APPEND the samples to podcast/review/voices/dia/manifest.json.
Run with tools/voice/.venv after: scene/measure.py accent/jobs.json  and  embed.py accent/emb.json <files>.
Also peak-normalises the new WAVs to -3 dBFS (the audition page's format, same as the earlier Dia samples)."""
import importlib.util, json, math, os, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from rhythm import rhythm
import synth_paths as SP

PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
MAN = os.path.join(PKG, 'podcast', 'review', 'voices', 'dia', 'manifest.json')
jobs = json.load(open(os.path.join(HERE, 'jobs.json')))
E = json.load(open(os.path.join(HERE, 'emb.json')))
WIN = {'angry': (-3, 10), 'delighted': (-4, 8), 'smug': (-4, 5)}
unit = lambda v: v / np.linalg.norm(v)

for j in jobs:
    x, sr = sf.read(j['path'])
    j['r'] = rhythm(x, sr)
    j['tgt'] = unit(np.mean([E[p] for p in SP.target_files(j['voice'])], 0))
    j['e'] = np.array(E[j['path']])
    j['sim_prompt'] = round(float(j['e'] @ j['tgt']), 3)
    eng = unit(np.mean([E[p] for p in SP.english_files(j['idx'])], 0))
    j['sim_eng'] = round(float(j['e'] @ eng), 3)
    if j['path'] + '#h1' in E:
        j['h'] = [round(float(np.array(E[j['path'] + k]) @ j['tgt']), 3) for k in ('#h1', '#h2')]


def gate(j, med):
    m, why = j['m'], []
    lo, hi = WIN.get(j['emotion'], (-4, 4))
    d = 12 * math.log2(m['f0_hz'] / med) if m['f0_hz'] else 99
    if m['wer'] > 0.2: why.append(f"wer {m['wer']}")
    if not m['last_word_ok']: why.append('ending clipped/changed')
    if m['extra_words']: why.append('extra words')
    if m['max_gap_s'] >= 0.8: why.append(f"gap {m['max_gap_s']}s")
    if j['speaker'] == 'yi' and m['bw_khz'] < 4.0: why.append(f"band-limited ({m['bw_khz']} kHz)")
    if m['extent_khz'] < 8: why.append(f"spectral extent {m['extent_khz']} kHz")
    if not lo <= d <= hi: why.append(f"pitch {m['f0_hz']} Hz ({d:+.1f} st vs voice median)")
    if j['sim_prompt'] < 0.7: why.append(f"sim to prompt {j['sim_prompt']}")
    return why


picks = set()
for voice in sorted({j['voice'] for j in jobs}):
    vs = [j for j in jobs if j['voice'] == voice]
    med = float(np.median([j['m']['f0_hz'] for j in vs if j['m']['f0_hz']]))
    cen = unit(np.mean([j['e'] for j in vs], 0))
    for _ in range(2):  # pick per line against the set centroid, then re-centre on the picks
        chosen = []
        for lid in sorted({j['idx'] for j in vs}):
            ts = [j for j in vs if j['idx'] == lid]
            ok = [j for j in ts if not gate(j, med)] or ts
            chosen.append(max(ok, key=lambda j: float(j['e'] @ cen) + 0.5 * j['sim_prompt'] + 0.05 * j['m']['f0_std_st']
                              - (len(gate(j, med)) if j not in ok else 0)))
        cen = unit(np.mean([j['e'] for j in chosen], 0))
    for j in chosen:
        picks.add(j['file'])
    for j in vs:
        j['gate'] = gate(j, med); j['sim_set'] = round(float(j['e'] @ cen), 3); j['voice_median'] = med

man = json.load(open(MAN))
have = {s['file'] for s in man['samples']}
REFN = lambda v: [os.path.basename(p) for p in SP.target_files(v)]
for j in jobs:
    x, sr = sf.read(j['path'])
    if abs(20 * np.log10(np.abs(x).max() + 1e-9) + 3) > 0.05:  # not yet at -3 dBFS
        sf.write(j['path'], (x * (10 ** (-3 / 20) / (np.abs(x).max() + 1e-9))).astype(np.float32), sr, subtype='PCM_16')
    m = j['m']
    s = {'file': j['file'], 'line': j['idx'], 'speaker': j['speaker'], 'voice': j['vname'], 'variant': j['variant'],
         'accent': 'zh', 'accent_method': 'zh-accented-prompt',
         'settings': {'prompt': j['voice'], 'ref': ' + '.join(REFN(j['voice'])), 'seed': j['seed'], 'temperature': j['temp'],
                      'top_p': j['top_p'], 'cfg_scale': j['cfg'], 'cfg_filter_top_k': j['cfg_top_k']},
         'sent': j['text'] + ' [S2]', 'seconds': m['seconds'], 'wer': m['wer'], 'wer_raw': m['wer_raw'], 'asr': m['asr'],
         'f0_hz': m['f0_hz'], 'f0_std_st': m['f0_std_st'], 'loud_range_db': m['loud_range_db'], 'max_gap_s': m['max_gap_s'],
         'clip_frac': m['clip_frac'], 'bandwidth_khz': m['bw_khz'], 'spectral_extent_khz': m['extent_khz'],
         'f1_f2_f3_hz': [m['f1'], m['f2'], m['f3']], 'npvi': None if j['r']['npvi'] != j['r']['npvi'] else j['r']['npvi'],
         'spk_sim_to_prompt': j['sim_prompt'], 'spk_sim_to_english_dia_takes': j['sim_eng'], 'spk_sim_to_set': j['sim_set'],
         'spk_sim_to_prompt_halves': j.get('h'), 'compute_s': j.get('compute_s'), 'rerolls': 0,
         'flags': j['gate'], 'pick': j['file'] in picks}
    if j['file'] in have:
        man['samples'] = [s if t['file'] == j['file'] else t for t in man['samples']]
    else:
        man['samples'].append(s)
man['accent_notes'] = json.load(open(os.path.join(HERE, 'accent_notes.json')))['accent_notes']
man['accent_play_first'] = json.load(open(os.path.join(HERE, 'accent_notes.json')))['play_first']
tmp = MAN + '.tmp'
json.dump(man, open(tmp, 'w'), indent=1, ensure_ascii=False)
os.replace(tmp, MAN)
for j in jobs:
    print(j['file'], j['m']['wer'], j['m']['f0_hz'], j['m']['f0_std_st'], j['sim_prompt'], j['sim_eng'], j['sim_set'], j.get('h'),
          j['m']['bw_khz'], j['m']['extent_khz'], j['r']['npvi'], 'PICK' if j['file'] in picks else '', '|', j['m']['asr'][:60], '|', ', '.join(j['gate']))
