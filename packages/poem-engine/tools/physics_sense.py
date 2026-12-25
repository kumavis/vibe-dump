"""The threshold, as physics (MuJoCo): balls stand in a column, a finger is pushed in with half a newton. Does it stop exactly when the count reaches the threshold?
   python3 tools/physics_sense.py [ball diameter] [force N] [height error mm]        needs: pip install mujoco ; dimensions come from src/gen/params.js through node"""
import json, subprocess, sys, math, os, numpy as np, mujoco
here = os.path.dirname(os.path.abspath(__file__))
P = json.loads(subprocess.check_output(['node', '-e', f"import('{here}/../src/gen/params.js').then(({{derive}})=>{{const P=derive();P.col=Array.from({{length:14}},(_,i)=>P.column(i));console.log(JSON.stringify(P))}})"]))
dia, force, dz = [float(sys.argv[i]) if len(sys.argv) > i else d for i, d in ((1, 4.4), (2, .5), (3, 0.))]
mm = 1e-3; L = 10; p = P['pitch']; h = P['bore'] / 2; q = P['slotW'] / 2; lip = P['lip']; k = h - q; deep = P['regDeep']; T = P['regT']
rng = np.random.default_rng(1)
def run(short):
    g = []; mesh = []
    def prism(poly, z0, z1):  # poly in (depth from the front, across), solid
        mesh.append(f'<mesh name="m{len(mesh)}" vertex="{" ".join(f"{x*mm:.6f} {y*mm:.6f} {z*mm:.6f}" for z in (z0, z1) for x, y in poly)}"/>'); g.append(f'<geom type="mesh" mesh="m{len(mesh)-1}"/>')
    box = lambda x0, x1, y0, y1, z0, z1: prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1)
    top, lo = 50, -50; th = list(range(1, L + 1)); n = [t - ((t + short) % 2) for t in th]
    for j in range(L + 1):
        l, r = (j - .5) * p + h, (j + .5) * p - h; box(0, T, l, r, lo, top)
        for e, d in ((l, -1), (r, 1)): prism([(0, e), (0, e + d * k), (lip, e + d * k), (lip + k, e)], lo, top)
    b = []
    for j in range(L):
        c = (j + .5) * p; floor = P['aim'] - P['col'][th[j]] + dz
        for z0, z1, y0, y1 in ((lo, -1.65, c - h, c + h), (1.65, top, c - h, c + h), (-1.65, 1.65, c - h, c - 1.95), (-1.65, 1.65, c + 1.95, c + h)): box(deep, T, y0, y1, z0, z1)
        box(0, deep - .3, c - 1.3, c + 1.3, floor - 3, floor)
        for i in range(n[j]): b.append(f'<body pos="{(deep-2.6)*mm} {(c+rng.uniform(-.3,.3))*mm} {(floor+2.3+i*4.6)*mm}"><freejoint/><geom type="sphere" size="{dia/2*mm}" density="7800" friction=".2 .001 .00002"/></body>')
        b.append(f'<body name="f{j}" pos="{(deep+.5+6)*mm} {c*mm} 0"><joint name="j{j}" type="slide" axis="-1 0 0" range="0 {P["travel"]*mm}" limited="true" solreflimit=".0006 1" solimplimit=".99 .9999 .0001" damping="4"/><geom type="box" size="{6*mm} {1.5*mm} {1.2*mm}" mass=".004" contype="2" conaffinity="1"/></body>')
    xml = f'<mujoco><option timestep="0.0001" integrator="implicitfast" cone="elliptic" iterations="60"/><default><geom solref=".0004 1" solimp=".98 .999 .0001" contype="1" conaffinity="3" friction=".25 .001 .00002"/></default><asset>{"".join(mesh)}</asset><worldbody>{"".join(g)}{"".join(b)}</worldbody><actuator>{"".join(f"<motor joint=\'j{j}\' gear=\'1\'/>" for j in range(L))}</actuator></mujoco>'
    m = mujoco.MjModel.from_xml_string(xml); d = mujoco.MjData(m)
    for i in range(3000): mujoco.mj_step(m, d)   # settle, 0.3 s
    d.ctrl[:] = force
    for i in range(3000): mujoco.mj_step(m, d)   # push, 0.3 s
    s = [d.joint(f'j{j}').qpos[0] / mm for j in range(L)]
    read = [1 if x <= P['over'] + .02 else 0 if x > P['travel'] - .3 else -1 for x in s]; want = [int(a >= t) for a, t in zip(n, th)]
    print(f'ball {dia} mm, {force} N, height error {dz:+.1f} mm | thresholds {th} balls {n} | stroke mm {' '.join(f'{x:.1f}' for x in s)} | {sum(a==b for a,b in zip(read,want))}/{L} right'); return read == want
ok = [run(s) for s in (0, 1)]; sys.exit(0 if all(ok) else 1)
