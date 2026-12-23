"""A run of train.py -> a model file, one row, one word a line.   python3 export.py run.json model.json 'note'"""
import json, sys
m = json.load(open(sys.argv[1])); m = {'note': sys.argv[3], **{k: v for k, v in m.items() if k not in ('made', 'codes', 'pick')}, 'made': m['made']['how']}
j = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':')); rows = lambda t, s='  ': '[\n' + ',\n'.join(s + j(r) for r in t) + ']'
body = lambda k, v: rows(v) if k == 'pegs' else '{\n' + ',\n'.join(f'  "{n}": ' + rows(t, '    ') for n, t in v.items()) + '}' if k == 'tables' else j(v)
open(sys.argv[2], 'w').write('{\n' + ',\n'.join(f'"{k}": {body(k, v)}' for k, v in m.items()) + '\n}\n')
