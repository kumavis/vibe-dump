#!/usr/bin/env python
"""Build work/items.json (what measure.py measures): the six Dia sources + every yi-cbx-* take."""
import glob
import json
import os
from pathlib import Path

import plan


def main():
    L = json.load(open(plan.WORK / 'lines.json'))
    tg = {k: os.path.abspath(str(v)) for k, v in plan.TARGETS.items()}
    items = []
    for k, l in L.items():
        items.append(dict(file=os.path.abspath(l['src']), src=os.path.abspath(l['src']), line=int(k), say=l['say'],
                          kind='source', targets=tg))
    for m in ['vc-emma', 'vc-dia', 'vc-isabella', 'clone', 'turbo-clone']:
        for f in sorted(glob.glob(str(plan.TAKES / f'yi-cbx-{m}' / 'L*.wav'))):
            i = int(Path(f).name[1:3])
            l = L[str(i)]
            items.append(dict(file=os.path.abspath(f), src=os.path.abspath(l['src']), line=i, say=l['say'],
                              kind='vc' if m.startswith('vc') else 'tts', method=m, targets=tg))
    json.dump(items, open(plan.WORK / 'items.json', 'w'), indent=1)
    print(len(items), 'items')


if __name__ == '__main__':
    main()
