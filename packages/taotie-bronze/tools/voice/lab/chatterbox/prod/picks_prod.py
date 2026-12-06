#!/usr/bin/env python
"""Choose picks and write podcast/clips/<clip>/takes/yi/picks.json (atomically). Production venv:

  ../../../.venv/bin/python picks_prod.py <clip> [--dry]

Anchor (work/anchor.json, built once from the first clip and reused for all four): the six clean
takes of neutral/conspiratorial lines at base exaggeration with the highest VoiceEncoder
similarity to the reference clip; centroid embedding + median F0.
A take passes when: WER 0 (show-name respellings allowed), no stray head/tail syllable, no extra or
missing words, last word heard, similarity to the anchor centroid >= 0.80 (>= 0.72 for clips under
1.2 s, where the encoder is unreliable), median F0 inside the emotion's window around the anchor F0
(neutral/skeptical/conspiratorial -2..+2 st, delighted -1.5..+3.5, panicked/angry -1.5..+4.5),
no internal pause over 0.7 s.
Among passing takes: score = pace (syllables/s, /5) + similarity to anchor + 0.05 * F0 std (st) -
YI is quick, so pace leads. If nothing passes, the best-scoring take with the fewest flags is kept
and the line is marked `trust: low`.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
PKG = HERE.parents[4]
REF = HERE.parent / 'refs' / 'yi-emma.wav'
WIN = {'neutral': (-2, 2), 'skeptical': (-2, 2), 'conspiratorial': (-2, 2), 'delighted': (-1.5, 3.5),
       'panicked': (-1.5, 4.5), 'angry': (-1.5, 4.5), 'deadpan': (-2, 2), 'smug': (-2, 3), 'warm': (-4, 1)}


def load(clip):
    R = {r['file']: r for r in json.load(open(HERE / 'work' / f'{clip}-renders.json'))}
    M = {m['file']: m for m in json.load(open(HERE / 'work' / f'{clip}-metrics.json'))}
    E = {Path(k).name: np.array(v) for k, v in json.load(open(HERE / 'work' / f'{clip}-emb.json')).items()
         if f'/{clip}/' in k}
    ref = [np.array(v) for k, v in json.load(open(HERE / 'work' / f'{clip}-emb.json')).items() if k.endswith('yi-emma.wav')][0]
    return R, M, E, ref


def flags(m):
    f = []
    if m['wer'] > 0:
        f.append(f"wer {m['wer']}")
    if m['stray_head']:
        f.append('stray syllable before')
    if m['stray_tail']:
        f.append('stray syllable after')
    if m['extra_words']:
        f.append(f"+{m['extra_words']} word(s)")
    if m['missing_words']:
        f.append(f"-{m['missing_words']} word(s)")
    if m['end_missing']:
        f.append('last word not heard')
    if m['max_pause_s'] > 0.7:
        f.append(f"pause {m['max_pause_s']}s")
    return f


def build_anchor(clip):
    R, M, E, ref = load(clip)
    base = {'neutral': .5, 'conspiratorial': .55}
    c = [f for f, r in R.items() if r['emotion'] in base and r['settings']['exaggeration'] == base[r['emotion']]
         and f in M and not flags(M[f]) and f in E]
    c.sort(key=lambda f: -float(E[f] @ ref))
    a = c[:6]
    cen = np.mean([E[f] for f in a], 0)
    cen /= np.linalg.norm(cen)
    an = {'clip': clip, 'files': a, 'f0_hz': float(np.median([M[f]['f0_hz'] for f in a])),
          'sim_to_ref': [round(float(E[f] @ ref), 3) for f in a], 'centroid': cen.round(6).tolist()}
    json.dump(an, open(HERE / 'work' / 'anchor.json', 'w'), indent=1)
    return an


def main():
    clip = sys.argv[1]
    ap = HERE / 'work' / 'anchor.json'
    an = json.load(open(ap)) if ap.exists() else build_anchor(clip)
    cen, f0a = np.array(an['centroid']), an['f0_hz']
    R, M, E, ref = load(clip)
    script = json.load(open(PKG / 'podcast/scripts' / f'{clip}.json'))['lines']
    lines = {}
    for f, r in sorted(R.items()):
        if f in M:
            lines.setdefault(r['line'], []).append(f)
    out = {'voice': 'Chatterbox · clone of bf_emma (chatterbox-tts 0.1.7, original 0.5B model)',
           'reference': 'tools/voice/lab/chatterbox/refs/yi-emma.wav (Kokoro bf_emma, 11.75 s)',
           'settings': {'model': 'ResembleAI/chatterbox t3_cfg (fp16 -> fp32) + s3gen, torch MPS',
                        'cfg_weight': 0.5, 'temperature': 0.8, 'min_p': 0.05, 'repetition_penalty': 1.2,
                        'exaggeration': 'by emotion: neutral/skeptical .5, conspiratorial .55, delighted .7, '
                                        'panicked/angry .8; t4 +.15, t5 -.15; t1-t3 (and t6-t8 on short lines) base',
                        'seed': 'take number', 'sample_rate': 24000,
                        'post': 'trimmed to ~60 ms head/tail (RMS gate -45 dB re peak, 5 ms fades); level as '
                                'generated, scaled to 0.98 peak only where the model overshot (flag `scaled`); no FX'},
           'method': (__doc__.split('Anchor (')[1].replace('\n', ' ')),
           'anchor': {k: an[k] for k in ('clip', 'files', 'f0_hz', 'sim_to_ref')},
           'lines': {}}
    def choose(fs, emo):
        lo, hi = WIN.get(emo, (-2, 2))
        rows = []
        for f in fs:
            m, r = M[f], R[f]
            sim = float(E[f] @ cen) if f in E else 0.0
            dst = 12 * np.log2(m['f0_hz'] / f0a) if m['f0_hz'] else -99
            fl = flags(m)
            if sim < (0.72 if m['seconds'] < 1.2 else 0.80):
                fl.append(f'sim {sim:.2f}')
            if not lo <= dst <= hi:
                fl.append(f'pitch {dst:+.1f} st')
            score = min(m['pace_syl_s'], 6) / 5 + sim + 0.05 * m['f0_std_st']
            rows.append(dict(f=f, m=m, r=r, sim=sim, dst=dst, flags=fl, score=score))
        ok = [x for x in rows if not x['flags']]
        best = max(ok, key=lambda x: x['score']) if ok else min(rows, key=lambda x: (len(x['flags']), -x['score']))
        order = sorted(rows, key=lambda x: (len(x['flags']) > 0, len(x['flags']), -x['score']))
        return rows, ok, best, order

    def summary(rows, ok, best, order):
        m = best['m']
        return {'pick': best['f'], 'alternates': [x['f'] for x in order if x['f'] != best['f']], 'sent': best['r']['text'],
                'seconds': m['seconds'], 'wer': m['wer'], 'wer_raw': m.get('wer_raw'), 'asr': m['asr'],
                'names_heard': m.get('names_heard'), 'pace_syl_s': m['pace_syl_s'], 'f0_hz': m['f0_hz'],
                'f0_vs_anchor_st': round(best['dst'], 2), 'spk_sim_anchor': round(best['sim'], 3),
                'flags': best['flags'], 'passing_takes': len(ok), 'words': m['words'],
                'takes': {x['f']: {'seconds': x['m']['seconds'], 'wer': x['m']['wer'], 'asr': x['m']['asr'],
                                   'f0_vs_anchor_st': round(x['dst'], 2), 'spk_sim_anchor': round(x['sim'], 3),
                                   'flags': x['flags'], 'score': round(x['score'], 3)} for x in rows}}

    for i, fs_all in sorted(lines.items()):
        fs = [f for f in fs_all if not R[f].get('part')]
        parts = {}
        for f in fs_all:
            if R[f].get('part'):
                parts.setdefault(R[f]['part'], []).append(f)
        r0 = R[fs[0]]
        emo = r0['emotion'] or 'neutral'
        rows, ok, best, order = choose(fs, emo)
        forced = (json.load(open(HERE / 'work' / 'forced.json')).get(clip, {}) if (HERE / 'work' / 'forced.json').exists() else {}).get(str(i))
        if forced:
            best = next(x for x in rows if x['f'] == forced[0])
            order = [best] + [x for x in order if x is not best]
        m, r = best['m'], best['r']
        notes = []
        if not ok:
            notes.append('no take passed every check; kept the least-flagged one: ' + '; '.join(best['flags']))
        if r.get('note'):
            notes.append(r['note'])
        if forced:
            notes.append('Pick set by hand: ' + forced[1])
        extra = json.load(open(HERE / 'work' / 'notes.json')).get(clip, {}) if (HERE / 'work' / 'notes.json').exists() else {}
        if str(i) in extra:
            notes.append(extra[str(i)])
        entry = {
            'pick': best['f'], 'alternates': [x['f'] for x in order if x['f'] != best['f']],
            'text': script[i].get('text'), 'say': script[i].get('say'), 'emotion': emo, 'sent': r['text'],
            'seed': r['seed'], 'settings': r['settings'], 'seconds': m['seconds'], 'wer': m['wer'], 'asr': m['asr'],
            'pace_syl_s': m['pace_syl_s'], 'f0_hz': m['f0_hz'], 'f0_std_st': m['f0_std_st'],
            'f0_vs_anchor_st': round(best['dst'], 2), 'spk_sim_anchor': round(best['sim'], 3),
            'max_gap_s': m['max_pause_s'], 'flags': best['flags'], 'trust': 'high' if ok and len(ok) >= 2 else ('medium' if ok else 'low'),
            'passing_takes': len(ok), 'notes': ' '.join(notes),
            'takes': {x['f']: {'exaggeration': x['r']['settings']['exaggeration'], 'seed': x['r']['seed'],
                               'seconds': x['m']['seconds'], 'wer': x['m']['wer'], 'asr': x['m']['asr'],
                               'pace_syl_s': x['m']['pace_syl_s'], 'f0_hz': x['m']['f0_hz'],
                               'f0_vs_anchor_st': round(x['dst'], 2), 'spk_sim_anchor': round(x['sim'], 3),
                               'scaled': x['r'].get('scaled', False), 'flags': x['flags'], 'score': round(x['score'], 3)}
                      for x in rows},
        }
        if r.get('splitAt'):
            entry['splitAt'] = r['splitAt']
            entry['split'] = m.get('split')
            entry['words'] = m['words']
            for x in rows:
                entry['takes'][x['f']]['split'] = x['m'].get('split')
                entry['takes'][x['f']]['words'] = x['m']['words']
        if r.get('cutAfter'):
            entry['cutAfter'] = r['cutAfter']
            entry['words'] = m['words']
        if r.get('leadin'):
            entry['leadin'] = r['leadin']
        if 'wer_raw' in m:
            entry['wer_raw'] = m['wer_raw']
            entry['names_heard'] = m.get('names_heard')
            for x in rows:
                entry['takes'][x['f']]['wer_raw'] = x['m'].get('wer_raw')
                entry['takes'][x['f']]['names_heard'] = x['m'].get('names_heard')
        if 'alt' in parts:
            entry['alt'] = summary(*choose(parts['alt'], emo))
            entry['alt']['note'] = 'Fallback text (not the script line), recorded on request in case the five-name list will not come clean.'
        for pk in parts:
            if pk not in ('alt', 'a', 'b'):
                entry.setdefault('variants', {})[pk] = summary(*choose(parts[pk], emo))
                entry['variants'][pk]['note'] = parts and R[parts[pk][0]].get('note', '')
        if 'a' in parts and 'b' in parts:
            entry['halves'] = {'note': 'Same line recorded in two halves split after "Gung, then Jah." - butt a then b if the whole take will not hold.',
                               'a': summary(*choose(parts['a'], emo)), 'b': summary(*choose(parts['b'], emo))}
        out['lines'][str(i)] = entry
    sel = list(out['lines'].values())
    out['set_stats'] = {'lines': len(sel), 'trust_low': [k for k, e in out['lines'].items() if e['trust'] == 'low'],
                        'f0_median_hz': [e['f0_hz'] for e in sel],
                        'f0_spread_st': round(float(12 * np.log2(max(e['f0_hz'] for e in sel) / min(e['f0_hz'] for e in sel))), 2),
                        'mean_spk_sim_anchor': round(float(np.mean([e['spk_sim_anchor'] for e in sel])), 3),
                        'mean_pace_syl_s': round(float(np.mean([e['pace_syl_s'] for e in sel])), 2),
                        'takes_rendered': len(R)}
    if '--dry' not in sys.argv:
        dst = PKG / 'podcast/clips' / clip / 'takes/yi/picks.json'
        tmp = HERE / 'work' / f'{clip}-picks.tmp'          # same volume -> os.replace is atomic
        json.dump(out, open(tmp, 'w'), indent=1, ensure_ascii=False)
        os.replace(tmp, dst)
    for k, e in out['lines'].items():
        print(k.rjust(2), e['pick'], e['trust'], e['passing_takes'], 'wer', e['wer'], 'pace', e['pace_syl_s'], 'f0', e['f0_hz'],
              f"{e['f0_vs_anchor_st']:+.1f}", 'sim', e['spk_sim_anchor'], e['flags'], e['asr'])
    print(out['set_stats'])


if __name__ == '__main__':
    main()
