"""The star-wheel counter, as physics (MuJoCo): a carriage of wheels rolls over bars that have a tooth for every 1. Does each tooth click the wheel exactly one step, there and back?
   python3 tools/physics_wheel.py [depth error mm] [seed] [spring force N] [speed mm/s] [friction]"""
import sys, math, json, subprocess, os, numpy as np, mujoco
here = os.path.dirname(os.path.abspath(__file__))
P = json.loads(subprocess.check_output(['node', '-e', f"import('{here}/../src/gen/wheels.js').then(m=>console.log(JSON.stringify(m.wheelDims({{tipR:+(process.env.TIP||13)}}))))"]))
arg = lambda i, d: float(sys.argv[i]) if len(sys.argv) > i else d
err, seed, spring, speed, mu = arg(1, 0), int(arg(2, 1)), arg(3, .25), arg(4, 60), arg(5, .3)
rng = np.random.default_rng(seed); mm = 1e-3; Z, ra, rr, tw, bw, bite, p = (P[k] for k in ('Z', 'tipR', 'rootR', 'toothW', 'pegW', 'bite', 'pitch')); R, L = 10, 8
W = (rng.random((R, L)) < .5).astype(int); mesh = []; g = []; axis = ra - bite + err   # height of the axle above the tops of the bar teeth
def prism(poly, y0, y1): mesh.append(f'<mesh name="m{len(mesh)}" vertex="{" ".join(f"{x*mm:.6f} {y*mm:.6f} {z*mm:.6f}" for y in (y0, y1) for x, z in poly)}"/>'); return f'type="mesh" mesh="m{len(mesh)-1}"'
star = [prism([(rr - 2, -tw/2 - .55), (rr, -tw/2 - .5), (ra - .3, -P['tipW']/2), (ra, -.12), (ra, .12), (ra - .3, P['tipW']/2), (rr, tw/2 + .5), (rr - 2, tw/2 + .55)], -1.2, 1.2) for _ in (0,)][0]
b = bw / 2; peg = prism([(-b - .3, -6), (-b, -.5), (-b + .5, 0), (b - .5, 0), (b, -.5), (b + .3, -6)], -1.4, 1.4)
nose = prism(P['nose'], -1.2, 1.2)
g += [f'<geom {peg} pos="{(i+.5)*p*mm} {(j+.5)*p*mm} 0" friction="{mu}"/>' for i in range(R) for j in range(L) if W[i, j]]
wh = ''.join(f'''<body pos="0 {(j+.5)*p*mm} 0"><joint name="w{j}" type="hinge" axis="0 1 0" damping="1e-7" frictionloss="{.15*.02*1.6e-3*2:.2e}"/>
{"".join(f'<geom {star} euler="0 {k*360/Z} 0" mass=".0003" friction="{mu}"/>' for k in range(Z))}</body>
<body pos="0 {(j+.5)*p*mm} 0"><joint name="d{j}" type="slide" axis="0 0 1" stiffness="{P['k']}" springref="{-spring/P['k']}" damping=".05" ref="0"/><geom {nose} mass=".0004" friction="{mu}"/></body>''' for j in range(L))
X = R * p + 24
xml = f'''<mujoco><option timestep=".0001" integrator="implicitfast" cone="elliptic" iterations="40"/><default><geom solref=".0006 1" solimp=".97 .998 .0001" contype="1" conaffinity="1"/></default><asset>{"".join(mesh)}</asset><worldbody>{"".join(g)}
<body name="car" mocap="true" pos="{-12*mm} 0 {axis*mm}"/><body pos="{-12*mm} 0 {axis*mm}"><joint name="x" type="slide" axis="1 0 0" damping="1"/><geom type="sphere" size=".001" mass=".05" contype="0" conaffinity="0"/>{wh}</body></worldbody>
<actuator><position name="px" joint="x" kp="20000" kv="60"/></actuator><contact>{"".join(f'<exclude body1="car" body2="world"/>' for _ in (0,))}</contact></mujoco>'''
m = mujoco.MjModel.from_xml_string(xml); d = mujoco.MjData(m); step = 2 * math.pi / Z
ang = lambda: np.array([d.joint(f'w{j}').qpos[0] for j in range(L)]) / step
for _ in range(500): mujoco.mj_step(m, d)
z0 = ang(); T = X / speed; n = int(T / 1e-4); Fmax = 0
for i in range(n): d.ctrl[0] = X * mm * i / n; mujoco.mj_step(m, d); Fmax = max(Fmax, abs(d.actuator_force[0]) if i > 300 else 0)
for _ in range(800): mujoco.mj_step(m, d)
fwd = ang() - z0
for i in range(n): d.ctrl[0] = X * mm * (1 - i / n); mujoco.mj_step(m, d)
for _ in range(800): mujoco.mj_step(m, d)
bk = ang() - z0; want = W.sum(0); s = np.sign(fwd.sum()); f = np.round(s * fwd, 2)
print(f'axle error {err:+.2f} mm, spring {spring} N, {speed:.0f} mm/s, mu {mu}, seed {seed}: teeth {want.tolist()} clicks {f.tolist()} | after rolling back {np.round(s*bk,2).tolist()} | peak push {Fmax:.1f} N |', 'EXACT' if (np.round(f) == want).all() and (abs(np.round(bk)) == 0).all() else 'WRONG')
