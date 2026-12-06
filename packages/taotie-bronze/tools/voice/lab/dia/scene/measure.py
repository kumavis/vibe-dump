"""Parakeet WER / F0 / gaps / tempo for scene takes. Run with tools/voice/.venv after rendering."""
import json
import os
import sys

import soundfile as sf

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import measure as M  # noqa: E402  (lab/dia/measure.py)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quality import quality  # noqa: E402
an = M.an

# spelling-only equivalences (the `say` text respells names for the TTS front end; Parakeet
# writes homophones): not performance errors, so normalise both sides before scoring.
EQ = {'poor': 'pour', 'wineside': 'wine side', 'shahng': 'shang', 'yi': 'ee', 'e': 'ee',
      'favourable': 'favorable', 'organise': 'organize', 'juhng': 'jung',
      # diviner names respelled for the TTS front end; Parakeet writes them many ways
      'chooeh': 'chua', 'tua': 'chua', 'atua': 'chua', 'achua': 'chua', 'chooey': 'chua', 'chewy': 'chua'}


# Character names (respelled for the TTS front end) are dropped from both sides on lines that
# contain them: Parakeet writes 'Zoo Jee' as Zuji / Zu Ji, 'Suh Moo Woo' as Shumu woo, etc.
NAMES = {'zoo', 'jee', 'zuji', 'ji', 'zu', 'jah', 'zuja', 'ja', 'gung', 'zoogung', 'suh', 'moo', 'woo', 'hoe', 'su', 'mu',
         'wu', 'shumu', 'shamu', 'shu', 'ho', 'homu', 'sumu'}


def norm_names(ref, hyp):
    r, h = norm(ref).split(), norm(hyp).split()
    if any(w in NAMES for w in r):
        r, h = [w for w in r if w not in NAMES], [w for w in h if w not in NAMES]
    return ' '.join(r), ' '.join(h)


def norm(t):
    import re
    t = re.sub(r'\bdivine a?(\w)', r'diviner \1', t, flags=re.I)  # 'Divine Abin' == 'Diviner Bin'
    return ' '.join(EQ.get(w, w) for w in an.words(t))


def syllables(t):
    import re
    return sum(max(1, len(re.findall(r'[aeiouy]+', w)) - (1 if w.endswith('e') and len(w) > 3 else 0))
               for w in an.words(t))


jp = sys.argv[1]
jobs = json.load(open(jp))
for j in jobs:
    if os.path.exists(j['path']) and 'm' not in j:
        x, sr = sf.read(j['path'], dtype='float32')
        m = M.measure(x, sr, j['ref'])
        m['wer_raw'] = m['wer']
        rn, hn = norm_names(j['ref'], m['asr'])
        m['wer'] = round(an.wer(rn, hn), 3)
        ref_w, hyp_w = rn.split(), hn.split()
        m['syl_per_s'] = round(syllables(j['ref']) / max(m['seconds'], 0.1), 2)
        m['last_word_ok'] = bool(hyp_w) and hyp_w[-1] == ref_w[-1]
        m['extra_words'] = max(0, len(hyp_w) - len(ref_w))
        m.update(quality(x, sr))
        j['m'] = m
json.dump(jobs, open(jp, 'w'), indent=1)
