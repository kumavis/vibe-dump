"""Did the slicer lay down what was drawn?   python3 tools/check-gcode.py part.stl part.gcode [z ...]   (part centred on 128,128 by the slicer; needs numpy, scipy and PIL)
At each height the lines of the g-code are painted with their widths and laid over the section of the STL. Reports: how much of the rim (0.05 to 0.25 mm inside the outline)
is covered, how much plastic lies more than 0.1 mm outside, and thin places (under 1.3 mm) that were left out."""
import sys, re, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
stl, gc, *zs = sys.argv[1:]; S = 20 # pixels per mm
raw = open(stl, 'rb').read(); n = int.from_bytes(raw[80:84], 'little'); T = np.frombuffer(raw[84:], dtype=np.dtype([('n', '<3f4'), ('v', '<9f4'), ('a', '<u2')]), count=n)['v'].reshape(-1, 3, 3).astype(float)
lo, hi = T.min((0, 1)), T.max((0, 1)); T[:, :, :2] += 128 - (lo[:2] + hi[:2]) / 2; T[:, :, 2] -= lo[2]; o = T.min((0, 1))[:2] - 1; W, H = (np.ceil((T.max((0, 1))[:2] - o + 1) * S)).astype(int)
def section(z):
    d = T[:, :, 2] - z; rows = [[] for _ in range(H)]
    for t, e in zip(T[(d.min(1) < 0) & (d.max(1) > 0)], d[(d.min(1) < 0) & (d.max(1) > 0)]):
        p = [t[i] + (t[(i + 1) % 3] - t[i]) * e[i] / (e[i] - e[(i + 1) % 3]) for i in range(3) if (e[i] < 0) != (e[(i + 1) % 3] < 0)]; a, b = sorted([((q[:2] - o) * S) for q in p], key=lambda q: q[1])
        for y in range(max(0, int(np.ceil(a[1] - .5))), min(H, int(np.ceil(b[1] - .5)))): rows[y].append(a[0] + (b[0] - a[0]) * (y + .5 - a[1]) / (b[1] - a[1]))
    m = np.zeros((H, W), bool)
    for y, r in enumerate(rows):
        r.sort()
        for a, b in zip(r[::2], r[1::2]): m[y, int(round(a)):int(round(b))] = True
    return m
layers, z, x, y, w, kind = {}, 0, 0, 0, .45, ''
for l in open(gc):
    if l.startswith(';Z:'): z = round(float(l[3:]), 3)
    elif l.startswith(';WIDTH:'): w = float(l[7:])
    elif l.startswith(';TYPE:'): kind = l[6:].strip()
    elif l.startswith('G1 '):
        q = dict((k, float(v)) for k, v in re.findall(r'([XYE])(-?[\d.]+)', l)); nx, ny = q.get('X', x), q.get('Y', y)
        if q.get('E', 0) > 0 and ('X' in q or 'Y' in q): layers.setdefault(z, []).append((x, y, nx, ny, w, kind))
        x, y = nx, ny
all_z = sorted(layers); bad = 0
for want in ([float(q) for q in zs] or [all_z[0], all_z[len(all_z) // 3], all_z[2 * len(all_z) // 3]]):
    z = min(all_z, key=lambda q: abs(q - want)); below = max([q for q in all_z if q < z], default=0); part = section((z + below) / 2); im = Image.new('1', (W, H)); d = ImageDraw.Draw(im)
    for x0, y0, x1, y1, w, k in layers[z]:
        a, b = ((x0 - o[0]) * S, (y0 - o[1]) * S), ((x1 - o[0]) * S, (y1 - o[1]) * S); d.line([a, b], fill=1, width=max(1, round(w * S))); r = w * S / 2; [d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=1) for p in (a, b)]
    ink = np.array(im); depth = nd.distance_transform_edt(part) / S; far = nd.distance_transform_edt(~part) / S; rim = (depth > .05) & (depth < .25); core = depth > .65; near_core = nd.distance_transform_edt(~core) / S < .75; thin = part & ~near_core & (depth > .05)
    lost, k = nd.label(thin & ~ink); big = (np.bincount(lost.ravel())[1:] / S ** 2 > .15).sum() if k else 0; out = (ink & (far > .1)).sum() / S ** 2; bad += big > 0
    print(f'z {z:5.2f}: section {part.sum() / S ** 2:8.0f} mm2, rim covered {100 * (ink & rim).sum() / max(1, rim.sum()):.1f} %, thin places {thin.sum() / S ** 2:6.0f} mm2 covered {100 * (ink & thin).sum() / max(1, thin.sum()):.1f} %, holes over 0.15 mm2 in them {big}, plastic more than 0.1 outside {out:.2f} mm2')
sys.exit(bool(bad))
