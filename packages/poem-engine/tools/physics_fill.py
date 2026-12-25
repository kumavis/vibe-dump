"""Filling the pockets, as physics (MuJoCo, solid pieces, a hand that pushes with limited force): do all pockets get one ball, and does the shoe ever jam?
   python3 tools/physics_fill.py [straight|lean] [seed] [mm/s] [friction] [strokes] [push limit N]"""
import sys, math, json, subprocess, os, numpy as np, mujoco
here = os.path.dirname(os.path.abspath(__file__))
P = json.loads(subprocess.check_output(['node', '-e', f"import('{here}/../src/gen/params.js').then(m=>console.log(JSON.stringify(m.derive())))"]))
arg = lambda i, d: type(d)(sys.argv[i]) if len(sys.argv) > i else d
kind, seed, speed, mu, strokes, limit = arg(1, 'straight'), arg(2, 1), arg(3, 60.), arg(4, .25), arg(5, 4), arg(6, 15.)
rng = np.random.default_rng(seed); mm = 1e-3; p = P['pitch']; R, L = 6, 4; W = rng.random((R, L)) < .55; t = P['plate']; r = P['bore'] / 2; mesh = []; g = []; dia = 4.4
def hull(pts, extra=''): mesh.append(f'<mesh name="m{len(mesh)}" vertex="{" ".join(f"{x*mm:.6f} {y*mm:.6f} {z*mm:.6f}" for x, y, z in pts)}"/>'); return f'<geom type="mesh" mesh="m{len(mesh)-1}" {extra}/>'
def box(x0, x1, y0, y1, z0, z1, e=''): return f'<geom type="box" size="{(x1-x0)/2*mm} {(y1-y0)/2*mm} {(z1-z0)/2*mm}" pos="{(x0+x1)/2*mm} {(y0+y1)/2*mm} {(z0+z1)/2*mm}" {e}/>'
N = 12
for i in range(R):
    for j in range(L):
        cx, cy = (i + .5) * p, (j + .5) * p
        if not W[i, j]: g.append(box(cx - 4, cx + 4, cy - 4, cy + 4, 0, t)); continue
        for k in range(N):   # wall of the pocket with its funnel
            a, b = 2 * math.pi * (k - .02) / N, 2 * math.pi * (k + 1.02) / N
            sq = lambda q: tuple(4 * v / max(abs(math.cos(q)), abs(math.sin(q))) for v in (math.cos(q), math.sin(q)))
            for z0, z1, r0, r1 in ((0, t - 1.2, r, r), (t - 1.2, t, r, r + .9)):
                g.append(hull([(cx + rr * math.cos(q) / math.cos(math.pi / N), cy + rr * math.sin(q) / math.cos(math.pi / N), z) for q in (a, b) for z, rr in ((z0, r0), (z1, r1))] + [(cx + sq(q)[0], cy + sq(q)[1], z) for q in (a, b) for z in (z0, z1)]))
X, Y0, Y1, po = R * p, P['y0in'], L * p + 3.2, P['porch']
g += [box(-po, 0, Y0 - 1, Y1 + 1, 0, t), box(X, X + po + 6, Y0 - 1, Y1 + 1, 0, t), box(0, X, Y0 - 1, 0, 0, t), box(0, X, L * p, Y1 + 1, 0, t), box(-po, X + po + 6, -30, 60, -3, -.01)]
g += [box(-po - 5, X + po + 6, Y0 - 5, Y0, t, t + 5), box(-po - 5, X + po + 6, Y1, Y1 + 5, t, t + 5)]
A, h, w = po - 1.8, 26, 2.4; y0, y1 = Y0 + .3, Y1 - .2; sh = []; e = f'mass=".01" friction="{mu}"'
if kind == 'straight': sh = [box(0, w, y0, y1, 0, h, e), box(A - w, A, y0, y1, 0, h, e), box(0, A, y0, y0 + w, 0, h, e), box(0, A, y1 - w, y1, 0, h, e)]
else:
    zz = 3.3
    for x0, s in ((0, 1), (A, -1)): sh.append(hull([(x0, y, z) for y in (y0, y1) for z in (0, h)] + [(x0 + s * .5, y, 0) for y in (y0, y1)] + [(x0 + s * w, y, z) for y in (y0, y1) for z in (zz, h)], e))
    for yy, s in ((y0, 1), (y1, -1)): sh.append(hull([(x, yy, z) for x in (0, A) for z in (0, h)] + [(x, yy + s * .5, 0) for x in (0, A)] + [(x, yy + s * w, z) for x in (0, A) for z in (zz, h)], e))
need = int(W.sum()); n = need + 22; balls = []; q = 0
for k in range(n): c = k % 12; balls.append(f'<body pos="{(-po + .4 + 5.0 + (c % 2) * 4.7)*mm} {(Y0 + 5.2 + (c // 2) * 5.6 + rng.uniform(0,.3))*mm} {(t + 3 + (k // 12) * 4.7)*mm}"><freejoint/><geom type="sphere" size="{dia/2*mm}" density="7800" friction="{mu*.8} .001 .00002"/></body>')
xml = f'''<mujoco><option timestep=".0002" integrator="implicitfast" cone="elliptic" iterations="30"/><default><geom solref=".0008 1" solimp=".97 .998 .0001" friction="{mu} .001 .00002"/></default><asset>{"".join(mesh)}</asset><worldbody>{"".join(g)}
<body pos="{(-po + .4)*mm} 0 {(t + .2)*mm}"><joint name="s" type="slide" axis="1 0 0"/><joint name="lift" type="slide" axis="0 0 1" range="0 .003" limited="true" damping="2"/>{"".join(sh)}</body>{"".join(balls)}</worldbody><actuator><position joint="s" kp="8000" kv="40" forcerange="{-limit} {limit}"/><motor name="hand" joint="lift"/></actuator></mujoco>'''
m = mujoco.MjModel.from_xml_string(xml); d = mujoco.MjData(m); d.ctrl[1] = -2   # the hand rests on the shoe with 2 N and can feel it lift
far = X + po - 2; T = far / speed; jam = 0; out = []; nb = m.nbody - n
step = lambda s: [mujoco.mj_step(m, d) for _ in range(int(s / 2e-4))]
def full():
    c = d.xpos[nb:] / mm; return sum(1 for i in range(R) for j in range(L) if W[i, j] and ((np.hypot(c[:, 0] - (i + .5) * p, c[:, 1] - (j + .5) * p) < 1) & (c[:, 2] < 3.2)).any())
step(.2)
for k in range(strokes):
    M = int(T / 2e-4)
    for i in range(M):
        x = i / M; d.ctrl[0] = far * mm * (x if k % 2 == 0 else 1 - x); mujoco.mj_step(m, d)
        if abs(d.ctrl[0] - d.qpos[0]) > .004: jam += 1
    step(.1); out.append(full())
c = d.xpos[nb:] / mm; left = int(((c[:, 0] > .5) & (c[:, 0] < X - .5) & (c[:, 2] > t + 1)).sum())
print(f'{kind} seed {seed} {speed:.0f} mm/s mu {mu} limit {limit:.0f} N: pockets {need}, full after each stroke {out}, balls left on the plate {left}, time jammed {jam*2e-4:.2f} s')
