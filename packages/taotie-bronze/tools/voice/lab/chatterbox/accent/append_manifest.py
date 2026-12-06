#!/usr/bin/env python
"""Copy the accent takes into podcast/review/voices/chatterbox/ and APPEND them to manifest.json.

  python3 append_manifest.py RENDER_DIR

Needs RENDER_DIR/renders.json (render.py), metrics.json (../analyze.py) and accent.json
(measure_accent.py). Existing samples are left untouched; samples with the same file name from an
earlier run of this script are replaced. accent_notes / accent_play_first come from notes.json.
"""
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[4] / 'podcast/review/voices/chatterbox'


def main():
    d = Path(sys.argv[1])
    R = {r['file']: r for r in json.load(open(d / 'renders.json'))}
    M = {m['file']: m for m in json.load(open(d / 'metrics.json'))}
    A = {m['file']: m for m in json.load(open(d / 'accent.json'))}
    man = json.load(open(OUT / 'manifest.json'))
    new = []
    for f, r in R.items():
        m, a = M[f], A[f]
        issues = []
        if m['wer'] > 0.4:
            issues.append(f"wer {m['wer']}")
        # a changed LAST word is the accent itself when the recogniser heard as many words as were sent
        # (substitution, e.g. 'divinations' -> 'dignitions'); flag only real truncation
        if not m['end_ok'] and len(m['asr'].split()) < len(r['ref'].split()):
            issues.append('ending not recognised')
        if m['max_pause_s'] > 1.3:
            issues.append(f"long pause {m['max_pause_s']}s")
        eng = 'chatterbox' if r['variant'] == 'original' else 'chatterbox-turbo'
        label = {'accent': 'zh-ref accent (cfg .5)', 'strong': 'zh-ref strong (cfg .8)',
                 'light': 'zh-ref light accent (cfg ~0)'}[r['take']]
        if r['variant'] == 'turbo':
            label = 'zh-ref accent'
        if r['refkey'] == 'zxiaoxiao':
            label = 'zh-ref accent (exaggeration .8, cfg .5)'
        new.append({
            'file': f, 'line': r['line'], 'speaker': r['speaker'], 'voice': r['voice_name'],
            'variant': f'{eng} / {label}',
            'settings': dict(r['settings'], seed=r['seed'], ref=Path(r['voice']).name,
                             ref_source=str(Path(r['voice']).resolve().relative_to(HERE.parents[4]))),
            'sent': r['text'], 'seconds': m['seconds'], 'wer': m['wer'], 'f0_hz': m['f0_hz'],
            'f0_std_st': m['f0_std_st'], 'f0_range_st': m['f0_range_st'], 'loud_dr_db': m['loud_dr_db'],
            'wpm': m['wpm'], 'spk_sim': a.get('sim_ref'), 'max_pause_s': m['max_pause_s'],
            'octave_err_frac': m['octave_err_frac'], 'rtf': r.get('rtf'), 'asr': m['asr'],
            'syl_s': a['syl_s'], 'npvi': a['npvi'], 'asr_word_changes': a['changed'],
            'ok': not issues, 'issues': issues, 'pick': False,
            'accent': 'zh', 'accent_method': 'zh-ref-clone',
        })
        shutil.copy2(d / f, OUT / f)
    names = {s['file'] for s in new}
    man['samples'] = [s for s in man['samples'] if s['file'] not in names] + new
    notes = json.load(open(HERE / 'notes.json'))
    man['accent_notes'] = notes['accent_notes']
    man['accent_play_first'] = notes['accent_play_first']
    json.dump(man, open(OUT / 'manifest.json', 'w'), indent=1, ensure_ascii=False)
    print(len(new), 'accent samples appended;', len(man['samples']), 'total')


if __name__ == '__main__':
    main()
