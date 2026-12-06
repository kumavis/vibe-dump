"""Accent probe analysis (tools/voice/.venv): python probe_report.py jobs.json emb.json"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
import importlib.util
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, HERE)
_spec = importlib.util.spec_from_file_location('dia_measure', os.path.join(HERE, '..', 'measure.py'))
M = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(M)  # lab/dia/measure.py
_spec = importlib.util.spec_from_file_location('scene_quality', os.path.join(HERE, '..', 'scene', 'quality.py'))
_q = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_q); quality = _q.quality
from rhythm import rhythm
import synth_paths as SP

jobs = json.load(open(sys.argv[1])); E = json.load(open(sys.argv[2]))
cos = lambda a, b: float(np.dot(E[a], E[b]))


def mean_emb(paths):
    v = np.mean([E[p] for p in paths], 0); return v / np.linalg.norm(v)


rows = []
for j in jobs:
    x, sr = sf.read(j['path']); x = x if x.ndim == 1 else x.mean(1)
    m = M.measure(x, sr, j['ref']); q = quality(x, sr); r = rhythm(x, sr)
    tgt = mean_emb(SP.target_files(j['voice'])); eng = mean_emb(SP.english_files(j['idx']))
    p = j['path']
    row = dict(file=j['file'], voice=j['voice'], wer=m['wer'], asr=m['asr'], f0=m['f0_hz'], f0std=m['f0_std_st'],
               sec=m['seconds'], bw=q['bw_khz'], floor=q['floor_db'], f1=q['f1'], f2=q['f2'], f3=q['f3'], **r,
               sim_prompt=round(float(np.dot(E[p], tgt)), 3), sim_eng=round(float(np.dot(E[p], eng)), 3))
    if p + '#h1' in E:
        row.update(h1_prompt=round(float(np.dot(E[p + '#h1'], tgt)), 3), h2_prompt=round(float(np.dot(E[p + '#h2'], tgt)), 3),
                   h1_eng=round(float(np.dot(E[p + '#h1'], eng)), 3), h2_eng=round(float(np.dot(E[p + '#h2'], eng)), 3))
    rows.append(row)
json.dump(rows, open(os.path.join(os.path.dirname(sys.argv[1]), 'report.json'), 'w'), indent=1)
for r in rows:
    print(r['file'], {k: v for k, v in r.items() if k not in ('file', 'voice')})
