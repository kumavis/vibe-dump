#!/usr/bin/env python3
"""models/render.json + the prose below -> podcast/review/voices/bronze-synth/manifest.json"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'bronze-synth')
TEXT = json.load(open(os.path.join(HERE, 'manifest_text.json')))


def main():
    r = json.load(open(os.path.join(HERE, 'models', 'render.json')))
    m = {'model': 'bronze-synth', **TEXT, 'rtf': r['summary']['rtf'], 'peak_ram_gb': r['summary']['peak_ram_gb'],
         'samples': r['samples']}
    if 'summary_table' in r:
        m['summary_table'] = r['summary_table']
    json.dump(m, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    print('->', os.path.join(OUT, 'manifest.json'), len(m['samples']), 'samples')


if __name__ == '__main__':
    main()
