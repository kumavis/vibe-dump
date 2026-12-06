#!/usr/bin/env python
"""Probe 2: are tags stronger WITHOUT a (flat Kokoro) reference clip? Default voice, and
default voice + a casting `instruct` (voice design by description, no cloning)."""
import json
S = 'The palace has issued a statement, and I find it entirely satisfactory.'
TAGS = {'none': '', 'shouting': '[shouting] ', 'whisper': '[whisper] ', 'laughing': '[laughing] ', 'sad': '[sad] ', 'sigh': '[sigh] '}
CAST = {'ding': 'Voice: a deep, slow, pompous old British man with a grand, booming baritone.',
        'yi': 'Voice: a bright, quick, gossipy young British woman, amused and sharp.'}
jobs = []
for seed in (11, 12):
    for k, t in TAGS.items():
        jobs.append(dict(file=f'q_default_{k}_s{seed}.wav', voice='default', text=t + S, ref=S, seed=seed, tag=k, settings={}))
for who, ins in CAST.items():
    for seed in (21, 22, 23):
        for k in ('none', 'shouting', 'whisper'):
            jobs.append(dict(file=f'q_cast-{who}_{k}_s{seed}.wav', voice='default', text=TAGS[k] + S, ref=S, seed=seed,
                             tag=k, cast=who, settings={'instruct': ins}))
json.dump(jobs, open('probe2-jobs.json', 'w'), indent=1); print(len(jobs))
