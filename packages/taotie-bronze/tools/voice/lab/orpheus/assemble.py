"""Collect rendered takes into podcast/review/voices/orpheus/, stitch the dialogues,
flag broken takes (writes a re-roll job list), pick the best take per line, write manifest.json.

  .venv/bin/python assemble.py .work/final.jsonl [.work/reroll.jsonl ...]
"""
import json
import os
import re
import shutil
import statistics as st
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import synth  # noqa: E402
from measure import an, measure  # noqa: E402

PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'orpheus')
WORK = os.path.join(HERE, '.work', 'final')
INTERJ = {'ah', 'uh', 'ugh', 'ha', 'haha', 'hah', 'oh', 'hmm', 'um', 'eh', 'mm', 'huh', 'ahem', 'heh', 'aha'}

# Dialogue timing (seconds between end of turn i-1 and start of turn i; negative = overlap).
GAPS = {'x1': [0.0, 0.35, 1.1], 'x2': [0.0, -0.25, -0.2, -0.2, 1.3]}


# ASR-side equivalences (the Parakeet round-trip mishears these identically for every voice,
# including clean takes): homophones and the Zhou/Joe respelling.
EQUIV = [(r'\bevery one\b', 'everyone'), (r'\bcrying to\b', 'cry into'), (r'\b(joe|jo|jow|zhou)\b', 'zhou'),
         (r"\bgeneral's\b", 'generals'), (r'\bwu\b', 'woo')]


def norm(s):
    s = ' '.join(an.words(s))
    for a, b in EQUIV:
        s = re.sub(a, b, s)
    return s


def clean_wer(ref, hyp):
    h = ' '.join(w for w in norm(hyp).split() if w not in INTERJ)
    return an.wer(norm(ref), h)


def broken(r):
    w = min(clean_wer(r['ref'], r['asr']), clean_wer(r['ref_say'], r['asr']))
    nw = len(an.words(r['ref']))
    too_long = r['seconds'] > 1.5 + 0.75 * nw  # runaway generation / hallucinated tail
    return w > 0.25 or r['max_gap_s'] > 1.2 or too_long or r['clip_frac'] > 0.001 or r['seconds'] < 0.3


def main(paths):
    rows = {}
    for p in paths:
        for line in open(p):
            r = json.loads(line)
            r['wer_clean'] = round(clean_wer(r['ref'], r['asr']), 3)
            rows[r['name']] = r  # later files (re-rolls) override
    os.makedirs(OUT, exist_ok=True)

    bad = [r for r in rows.values() if broken(r)]
    reroll = []
    for r in bad:
        j = {k: r[k] for k in ('name', 'sent', 'ref', 'ref_say', 'line', 'speaker', 'voice', 'variant', 'quant',
                               'temperature', 'top_p', 'repetition_penalty') if k in r}
        j.update({k: r[k] for k in ('turn', 'take') if k in r})
        j['seed'] = r['seed'] + 1000
        j['rerolls'] = r.get('rerolls', 0) + 1
        reroll.append(j)
        print(f"BROKEN {r['name']}: wer={r['wer_clean']} gap={r['max_gap_s']} s={r['seconds']} | {r['asr']}")
    json.dump(reroll, open(os.path.join(HERE, '.work', 'reroll.json'), 'w'), indent=1)

    samples = []
    singles = [r for r in rows.values() if not r['line'].startswith('x')]
    for r in sorted(singles, key=lambda r: r['name']):
        shutil.copy(os.path.join(WORK, r['name'] + '.wav'), os.path.join(OUT, r['name'] + '.wav'))
        samples.append(dict(
            file=r['name'] + '.wav', line=r['line'], speaker=r['speaker'], voice=r['voice'], variant=r['variant'],
            settings={k: r[k] for k in ('quant', 'temperature', 'top_p', 'repetition_penalty', 'seed')},
            sent=r['sent'], seconds=r['seconds'], wer=r['wer'], wer_say=r.get('wer_say'),
            wer_ignoring_interjections=r['wer_clean'], asr=r['asr'], f0_hz=r['f0_hz'], f0_std_st=r['f0_std_st'],
            loud_range_db=r['loud_range_db'], max_gap_s=r['max_gap_s'], rtf=r['rtf'],
            rerolls=r.get('rerolls', 0), broken=broken(r), pick=False))

    # Dialogues: stitch turns with scripted gaps / overlaps.
    d = json.load(open(os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')))
    for x in d['dialogues']:
        for take in (1, 2):
            turns = sorted([r for r in rows.values() if r['line'] == x['id'] and r.get('take') == take],
                           key=lambda r: r['turn'])
            if len(turns) != len(x['turns']):
                continue
            sr = synth.SR
            clips = [sf.read(os.path.join(WORK, r['name'] + '.wav'), dtype='float32')[0] for r in turns]
            starts, t = [], 0
            for i, c in enumerate(clips):
                t = max(0, t + int(GAPS[x['id']][i] * sr)) if i else 0
                starts.append(t)
                t += len(c)
            mix = np.zeros(max(s + len(c) for s, c in zip(starts, clips)), np.float32)
            for s, c in zip(starts, clips):
                mix[s:s + len(c)] += c * 0.9
            mix = synth.finish(mix, thresh_db=-60, pad=0.0)
            name = f"{x['id']}__{turns[0]['voice']}-{turns[1]['voice']}__t{take}"
            sf.write(os.path.join(OUT, name + '.wav'), mix, sr, subtype='PCM_16')
            ref = ' '.join(tt['text'] for tt in x['turns'])
            m = measure(mix, sr, ref)
            samples.append(dict(
                file=name + '.wav', line=x['id'], speaker='both', voice=f"{turns[0]['voice']}+{turns[1]['voice']}",
                variant='stitched-dialogue', settings={'gaps_s': GAPS[x['id']], 'turn_seeds': [r['seed'] for r in turns],
                                                        'turn_settings': [{k: r[k] for k in ('temperature', 'top_p', 'repetition_penalty')} for r in turns]},
                sent=' | '.join(r['sent'] for r in turns), seconds=m['seconds'], wer=m['wer'],
                wer_ignoring_interjections=round(clean_wer(ref, m['asr']), 3), asr=m['asr'], f0_hz=m['f0_hz'],
                f0_std_st=m['f0_std_st'], loud_range_db=m['loud_range_db'], max_gap_s=m['max_gap_s'],
                turn_wers=[r['wer_clean'] for r in turns], broken=any(broken(r) for r in turns), pick=False))
            print(name, m['seconds'], m['wer'], m['asr'])

    # Picks: among non-broken takes of the line by the primary voice (or any for dialogues),
    # prefer low WER, then the directed variant, then pitch variability.
    for lid in sorted({s['line'] for s in samples}):
        cand = [s for s in samples if s['line'] == lid and not s['broken']] or [s for s in samples if s['line'] == lid]
        best_w = min(s['wer_ignoring_interjections'] for s in cand)
        cand = [s for s in cand if s['wer_ignoring_interjections'] <= best_w + 0.1]
        cand.sort(key=lambda s: (s['variant'] == 'directed', s['f0_std_st'] + 0.05 * s['loud_range_db']), reverse=True)
        cand[0]['pick'] = True

    json.dump(samples, open(os.path.join(HERE, '.work', 'samples.json'), 'w'), indent=1)
    # summary
    for spk in ('ding', 'yi'):
        for v in sorted({s['voice'] for s in samples if s['speaker'] == spk}):
            ss = [s for s in samples if s['speaker'] == spk and s['voice'] == v]
            print(spk, v, len(ss), 'wer', round(st.mean(s['wer_ignoring_interjections'] for s in ss), 3),
                  'f0', round(st.median(s['f0_hz'] for s in ss)), 'f0sd', round(st.mean(s['f0_std_st'] for s in ss), 2),
                  'lr', round(st.mean(s['loud_range_db'] for s in ss), 1), 'broken', sum(s['broken'] for s in ss))
        for var in ('restrained', 'pushed', 'directed'):
            ss = [s for s in samples if s['speaker'] == spk and s['variant'] == var]
            if ss:
                print('  ', var, len(ss), 'f0sd', round(st.mean(s['f0_std_st'] for s in ss), 2),
                      'lr', round(st.mean(s['loud_range_db'] for s in ss), 1),
                      'wer', round(st.mean(s['wer_ignoring_interjections'] for s in ss), 3))
    print('rtf median', st.median(r['rtf'] for r in rows.values()), 'peak rss', max(r['peak_rss_gb'] for r in rows.values()),
          'n', len(samples), 'reroll', len(reroll))


if __name__ == '__main__':
    main(sys.argv[1:])
