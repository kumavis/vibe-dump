#!/usr/bin/env python
"""Write picks.json into each yi-cbx-<method>/ folder (same shape as the Dia folder's picks.json).

  ../../../.venv/bin/python picks.py      (production venv: reuses analysis.wer)

Pick rule, per line, among takes with no misheard words (WER 0 after the homophone aliases;
a tag's own vocalisation such as 'Huh?' is not counted; if no take is clean, the best-scoring
one is kept and flagged):
  VC      score = F0-contour correlation with the Dia source + similarity to the target voice
          (line 4: the laugh must keep >= 4 of the source's 5 pulses)
  clone   score = similarity to the Dia reference + 0.3 * DTW F0 correlation with the source
          + 0.1 * F0 std (st) - 0.3 * |duration difference vs source| (s); line 4: +0.5 if a
          laugh/chuckle is detected after the last word
"""
import json
from pathlib import Path

import sys
import plan
sys.path.insert(0, str(plan.HERE.parents[2]))
from analysis import wer  # noqa: E402
from measure import norm_hyp  # noqa: E402

INTERJ = {'huh', 'ha', 'hah', 'haha', 'heh', 'hm', 'hmm', 'ah', 'oh', 'h'}


def tag_wer(m, say, sent):
    """WER with the tag's own vocalisation ('Huh?', 'Ha') removed when a tag was sent."""
    if '[' not in (sent or ''):
        return m['wer']
    hyp = ' '.join(w for w in norm_hyp(m['asr']).split() if w not in INTERJ)
    return round(wer(say, hyp), 3)

W = plan.WORK
METHODS = {
    'vc-emma': ('emma', 'Chatterbox VC (S3Gen, chatterbox-tts 0.1.7) of the Dia picks; target = Kokoro bf_emma clip Dia was prompted with'),
    'vc-dia': ('dia', 'Chatterbox VC of the Dia picks; target = Dia YI itself (refs/yi-dia.wav, first 10 s = L04 + L01 + part of L08 picks)'),
    'vc-isabella': ('isabella', 'Chatterbox VC of the Dia picks; target = the show cast clip, Kokoro bf_isabella (lab/chatterbox/refs/yi-isabella.wav)'),
    'clone': ('dia', 'Chatterbox 0.5B TTS cloned from Dia YI (refs/yi-dia.wav = L04 + L01 + L08 picks, 12.4 s), same reference for all lines'),
    'turbo-clone': ('dia', 'Chatterbox-Turbo 350M TTS cloned from the same Dia reference; [laugh]/[chuckle] tag on line 4'),
}
KEEP = ['wer', 'asr', 'seconds', 'dur_diff_ms', 'f0_hz', 'f0_std_st', 'f0_corr', 'f0_corr_direct', 'f0_corr_lag_ms',
        'f0_corr_dtw', 'hf4_db', 'hf8_db', 'rolloff99_hz', 'floor_db', 'gap_floor_db', 'flatness', 'hf_noise_flat',
        'hnr_db', 'sims', 'laugh']


def main():
    lines = json.load(open(W / 'lines.json'))
    M = {Path(r['file']).resolve(): r for r in json.load(open(W / 'metrics.json'))}
    jobs = {}
    for f in ('vc.log.json', 'clone-original.log.json', 'clone-turbo.log.json'):
        for j in json.load(open(W / f)):
            jobs[Path(j['out']).resolve()] = j
    src = {k: {x: M[Path(l['src']).resolve()][x] for x in KEEP if x in M[Path(l['src']).resolve()]} for k, l in lines.items()}
    for method, (tgt, desc) in METHODS.items():
        folder = plan.TAKES / f'yi-cbx-{method}'
        out = {'voice': f"chatterbox / {method}", 'method': desc,
               'target_ref': str(Path(plan.TARGETS[tgt]).resolve().relative_to(plan.PKG)),
               'source': 'podcast/clips/07-cold-open-mixed/takes/yi/picks.json (Dia picks)',
               'settings': {}, 'pick_rule': __doc__.split('Pick rule, per line,')[1].strip(), 'lines': {}}
        vc = method.startswith('vc')
        if vc:
            out['settings'] = {'decoder': 'S3Gen (ResembleAI/chatterbox s3gen.safetensors), 24 kHz', 'cfm_steps': 10,
                               't1': 'cfg_rate 0.7 (default), seed 0', 't2': 'cfg_rate 0.7, seed 1', 't3': 'cfg_rate 1.0, seed 0',
                               'timing': 'time-locked: output cut to the source length (identical duration); source 60 ms padding kept',
                               'level': 'as generated, scaled only if peak > 0.98; Perth watermark applied',
                               'probe': 'L01/L04 to emma: steps 5/10/20 x cfg_rate 0.3/0.7/1.0 and the Turbo mean-flow decoder (2/4 steps) all within ~0.03 F0-corr and ~0.01 similarity of each other; default kept'}
        else:
            out['settings'] = {'model': 'Chatterbox 0.5B (t3_cfg)' if method == 'clone' else 'Chatterbox-Turbo (t3_turbo_v1 + mean-flow S3Gen)',
                               'reference': 'tools/voice/lab/chatterbox/revoice/refs/yi-dia.wav',
                               'post': 'trimmed to 60 ms head/tail (RMS gate -45 dB re peak, 5 ms fades); level as generated, only scaled if peak > 0.98'}
        for k, l in lines.items():
            i = int(k)
            takes = sorted(folder.glob(f'L{i:02d}__t*.wav'))
            rows = []
            for p in takes:
                m, j = M[p.resolve()], jobs[p.resolve()]
                st = m.get('sims', {})
                lg = m.get('laugh') or {}
                if vc:
                    ok = m['wer'] == 0 and (i != 4 or lg.get('pulses', 0) >= 4)
                    score = (m.get('f0_corr') or 0) + st.get(tgt, 0)
                else:
                    ok = tag_wer(m, l['say'], j.get('text')) == 0
                    score = (st.get('dia', 0) + 0.3 * max(m.get('f0_corr') or 0, 0) + 0.1 * m['f0_std_st']
                             - 0.3 * abs(m['dur_diff_ms']) / 1000 + (0.5 if i == 4 and lg.get('pulses', 0) > 0 else 0))
                rows.append((ok, score, p.name, m, j))
            good = [r for r in rows if r[0]] or rows
            best = max(good, key=lambda r: r[1])
            alts = [r[2] for r in sorted(rows, key=lambda r: (not r[0], -r[1])) if r[2] != best[2]]
            m, j = best[3], best[4]
            entry = {'pick': best[2], 'alternates': alts, 'text': l['text'], 'say': l['say'], 'emotion': l['emotion'],
                     'source_take': Path(l['src']).name,
                     'sent': j.get('text', f"(VC of {Path(l['src']).name})"),
                     'seed': j.get('seed'), 'settings': j.get('settings') or {'cfg_rate': j.get('cfg_rate'), 'steps': j.get('steps')},
                     **{x: m[x] for x in KEEP if x in m},
                     'spk_sim_target': (m.get('sims') or {}).get(tgt),
                     'takes': {r[2]: {'ok': r[0], 'score': round(r[1], 3), 'wer': r[3]['wer'], 'asr': r[3]['asr'],
                                      'f0_corr': r[3].get('f0_corr'), 'sim_target': (r[3].get('sims') or {}).get(tgt),
                                      'dur_diff_ms': r[3]['dur_diff_ms'], 'laugh': r[3].get('laugh')} for r in rows},
                     'dia_source_measurements': src[k]}
            notes = []
            if not best[0]:
                notes.append('no take passed the gate; best-scoring kept - check by ear')
            if i == 4:
                lg = m.get('laugh') or {}
                if vc:
                    notes.append(f"laugh kept in place (time-locked): {lg.get('pulses')} of the source's 5 pulses at {lg.get('peak_db')} dB re line peak")
                elif lg.get('pulses'):
                    notes.append(f"tag rendered as a single {lg.get('active_s')} s vocal burst after the last word, not Dia's pulsed 'ha-ha-ha'")
                else:
                    notes.append('no laugh after the last word')
            entry['notes'] = '; '.join(notes)
            out['lines'][k] = entry
        sel = [out['lines'][k] for k in out['lines']]
        avg = lambda key: round(sum((e.get(key) or 0) for e in sel) / len(sel), 3)
        out['set_stats'] = {'mean_wer': avg('wer'), 'mean_f0_corr_with_source': avg('f0_corr'),
                            'mean_dur_diff_ms': avg('dur_diff_ms'), 'mean_sim_target': avg('spk_sim_target'),
                            'mean_hf8_db': avg('hf8_db'), 'mean_hnr_db': avg('hnr_db'),
                            'f0_median_hz': [e['f0_hz'] for e in sel],
                            'source_mean_hf8_db': round(sum(src[k]['hf8_db'] for k in src) / len(src), 2),
                            'source_mean_hnr_db': round(sum(src[k]['hnr_db'] for k in src) / len(src), 2)}
        json.dump(out, open(folder / 'picks.json', 'w'), indent=1, ensure_ascii=False)
        print(method, [out['lines'][k]['pick'] for k in out['lines']], out['set_stats'])


if __name__ == '__main__':
    main()
