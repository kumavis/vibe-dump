#!/usr/bin/env python
"""Tag probe: the same neutral sentence, untagged vs each inline tag / style instruction,
2 voices x 2 seeds. Writes probe-jobs.json. Measure with analyze.py and compare to 'none'."""
import json

S = 'The palace has issued a statement, and I find it entirely satisfactory.'
VARIANTS = {
    'none': S,
    'sigh': '[sigh] ' + S,
    'laughing': '[laughing] ' + S,
    'whisper': '[whisper] ' + S,
    'shouting': '[shouting] ' + S,
    'angry': '[angry] ' + S,
    'excited': '[excited] ' + S,
    'sad': '[sad] ' + S,
    'low_voice': '[low voice] ' + S,
    'volume_up': '[volume up] ' + S,
    'pitch_up': '[pitch up] ' + S,
    'broadcast': '[professional broadcast tone] ' + S,
    'slow_grand': '[speaking very slowly and grandly] ' + S,
    'pause_mid': 'The palace has issued a statement, [pause] and I find it [emphasis] entirely satisfactory.',
    'chuckle_end': S + ' [chuckle]',
}
INSTRUCT = {
    'ding': 'A pompous, very slow, deep-voiced old British aristocrat savouring every word.',
    'yi': 'A quick, bright, gossipy young British woman, amused and sharp.',
}
jobs = []
for voice in ('ding', 'yi'):
    for seed in (11, 12):
        for k, t in VARIANTS.items():
            jobs.append(dict(file=f'p_{voice}_{k}_s{seed}.wav', voice=voice, text=t, ref=S, seed=seed,
                             tag=k, settings={}))
        jobs.append(dict(file=f'p_{voice}_instruct_s{seed}.wav', voice=voice, text=S, ref=S, seed=seed,
                         tag='instruct', settings={'instruct': INSTRUCT[voice]}))
        for temp in (0.4, 1.0):
            jobs.append(dict(file=f'p_{voice}_temp{temp}_s{seed}.wav', voice=voice, text=S, ref=S, seed=seed,
                             tag=f'temp{temp}', settings={'temperature': temp, 'top_p': 0.9 if temp > 0.7 else 0.7}))
json.dump(jobs, open('probe-jobs.json', 'w'), indent=1)
print(len(jobs))
