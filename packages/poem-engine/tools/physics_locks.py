"""The comb machine with friction, springs, weight and sloppy printing, as physics (MuJoCo). Do the bars slide, stop and come home?
   python3 tools/physics_locks.py cycle   [--model src/models/tiny-locks.json] [--mu .3] [--mat PLA] ...    one word after another, every bar a loose body
   python3 tools/physics_locks.py --help                                                                    all experiments
Shapes come from locks.js through physics_locks_dims.mjs (LOCKS=/other/locks.js tries a changed copy). Spring forces: physics_locks_spring.py."""
import sys, os, json, subprocess, argparse, functools, numpy as np
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); mm = 1e-3; G = 9.81
E_MOD = {'PLA': 3000., 'PETG': 2000.}; MODELS = here + '/../src/models/'
@functools.lru_cache(None)
def dims(model, sets=''): return json.loads(subprocess.check_output(['node', here + '/physics_locks_dims.mjs', model], env={**os.environ, 'SET': sets}))
@functools.lru_cache(None)
def spring_k(sets, E, model):  # N per mm: along, then sideways and up as (at rest, extra per mm of stretch)
    from physics_locks_spring import path
    L = dims(model, sets)['L']; a, b = path(L, 2., 1, E=E); k = [(a['k'][i], (b['k'][i] - a['k'][i]) / 2) for i in range(3)]; return a['k'][0], k[1], k[2]
stops = lambda w, on: (w == 1 and on) or (w == 2 and not on)
def logic(m, ctx):
    x = [b for w in ctx for b in m['E'][w]]; y = [int(not any(stops(m['W1'][i][h], q) for i, q in enumerate(x))) for h in range(m['H'])]; return x, y, [int(not any(stops(m['W2'][h][v], q) for h, q in enumerate(y))) for v in range(len(m['vocab']))]

class Machine:
    """Loose bodies: chosen bars of all three combs, spines B and C, cards. Base, posts and walls as in the generator. grow = every outline prints this much too fat, per side (mm)."""
    def __init__(s, model, mu=.3, mat='PLA', grow=0., leaf=None, sets='', ia=None, ib=None, ic=None, heavy=3., dt=2e-4, drag=0., hand='held', finger=5., press=0., up=0., ratio=None):
        import mujoco; s.mj = mujoco; s.d0 = d = dims(model, sets); s.m = m = d['model']; L = s.L = d['L']; p = L['pitch']; s.mu, s.drag, s.hand, s.finger, s.press, s.heavy = mu, drag, hand, finger, press, heavy
        s.n = {'A': ia if ia is not None else list(range(d['R'])), 'B': ib if ib is not None else list(range(d['H'])), 'C': ic if ic is not None else list(range(d['V']))}
        E = E_MOD[mat]; s.k = spring_k(','.join(filter(None, [sets, f'leaf={leaf}' if leaf else ''])), E, model); g = grow; c = lambda i: (i + .5) * p; mesh = []; T = L['tooth'] / 2 + g; hb = L['bar'] / 2 + g
        s.z = z = {'A': L['floor'] + .02, 'B': d['D']['zB'] - .13, 'C': d['D']['zC'] - .13}  # everything lies on what is under it
        bits = {'base': 'contype="1" conaffinity="0"', 'A': 'contype="2" conaffinity="1"', 'B': 'contype="4" conaffinity="3"', 'C': 'contype="8" conaffinity="37"', 'foot': 'contype="32" conaffinity="0"', 'spine': 'contype="16" conaffinity="1"', 'card': 'contype="1" conaffinity="0"'}
        def geom(b, k, mass=0): x0, x1, y0, y1, z0, z1 = b; return f'<geom type="box" {bits[k]} pos="{(x0+x1)/2*mm:.7f} {(y0+y1)/2*mm:.7f} {(z0+z1)/2*mm:.7f}" size="{(x1-x0)/2*mm:.7f} {(y1-y0)/2*mm:.7f} {(z1-z0)/2*mm:.7f}" mass="{mass:.8f}"/>'
        def prism(poly, z0, z1, k): mesh.append(f'<mesh name="m{len(mesh)}" vertex="{" ".join(f"{x*mm:.6f} {y*mm:.6f} {q*mm:.6f}" for q in (z0, z1) for x, y in poly)}"/>'); return f'<geom type="mesh" mesh="m{len(mesh)-1}" {bits[k]} mass="0"/>'
        turn = lambda b: (b[2], b[3], b[0], b[1], b[4], b[5])   # u,w -> w,u
        def upper(name, u0, u1, at, kinds, mass):
            """a bar with pockets in its underside, as convex pieces; u along the bar, w across, z up"""
            h, pk = L['h'], L['pocket'] ; q = d['kinds']; side = q[0][0][3] - g; back = q[0][0][1] - g; lane = q[0][1][0] + g; hub = q[0][0][0] + g; o = [(u0 - g, u1 + g, -hb, hb, pk, h)]; o += [(u0 - g, u1 + g, a, b, 0, pk) for a, b in ((-hb, -side), (side, hb))]; e = u0 - g; tri = []
            for a, kind in sorted(zip(at, kinds)):
                o.append((e, a + lane, -side, side, 0, pk)); e = a + back
                if kind: 
                    b, sg = d['bevel'], 1 if kind == 1 else -1
                    if b: tri += [([(a + lane, -g * sg), (a + hub - b, -g * sg), (a + hub, (b - g) * sg), (a + hub, side * sg), (a + lane, side * sg)], 0, pk)]
                    else: o.append((a + lane, a + hub, *sorted((-g * sg, side * sg)), 0, pk))
            o.append((e, u1 + g, -side, side, 0, pk)); o = [b for b in o if b[1] - b[0] > .01 and b[3] - b[2] > .01]
            if name == 'C': o = [turn(b) for b in o]; tri = [([(y, x) for x, y in t], a, b) for t, a, b in tri]
            return ''.join(geom(b, name, mass * 1e-3 * heavy if i == 0 else 0) for i, b in enumerate(o)) + ''.join(prism(*t, name) for t in tri)
        body = lambda name, x, y, z, inner: f'<body name="{name}" pos="{x*mm:.7f} {y*mm:.7f} {z*mm:.7f}"><freejoint/>{inner}</body>'; w = ''.join(geom((b[0] - g, b[1] + g, b[2] - g, b[3] + g, b[4], b[5]) if i else b, 'base') for i, b in enumerate(d['boxes']))
        w += geom((d['spine']['A']['box'][0][0], d['spine']['A']['box'][1][0], d['ys'] - .2, d['spine']['A']['box'][1][1], L['floor'], L['floor'] + d['aTop']), 'base')
        tail, rest, wt = d['D']['tail'], -L['stroke'] / 2, d['grams']; rowsB, rowsC = [c(h) for h in s.n['B']], [c(i) for i in s.n['A']]
        for i in s.n['A']: w += body(f'A{i}', c(i), 0, z['A'], geom((-hb, hb, tail - g, d['Y'] + 3 + g, 0, L['h']), 'A', wt['A'][i] * 1e-3 * heavy) + ''.join(geom((-T, T, y + rest - T, y + rest + T, L['h'], L['h'] + L['toothH']), 'A') for y in rowsB) + (geom((-2.2, 2.2, d['Y'] - .45, d['Y'] + 1.2, L['h'], d['foot']), 'foot') if d['foot'] > L['h'] else ''))
        for h in s.n['B']: w += body(f'B{h}', 0, c(h), z['B'], upper('B', -4, d['X'] + 3, rowsC, [m['W1'][i][h] for i in s.n['A']], wt['B'][h]) + ''.join(geom((c(v) + rest - T, c(v) + rest + T, -T, T, L['h'], L['h'] + L['toothH']), 'B') for v in s.n['C'] if m['W2'][h][v]))
        for v in s.n['C']: w += body(f'C{v}', c(v), 0, z['C'], upper('C', -d['D']['label'], d['Y'] + 3, rowsB, [m['W2'][h][v] for h in s.n['B']], wt['C'][v]))
        s.sp = {}
        for q in 'BC': lo, hi = d['spine'][q]['box']; w += body('spine' + q, 0, 0, z[q], geom((lo[0] + (.01 if q == 'B' else 0), hi[0], lo[1] + (.01 if q == 'C' else 0), hi[1], 0, L['h']), 'spine', d['spine'][q]['grams'] * 1e-3 * heavy)); s.sp[q] = ((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2)
        e = len(m['E'][0]); lip = d['boxes'][-1][3]; s.reach = d['card']['tip']; s.slop = d['card']['back'] - lip
        w += ''.join(f'<body name="K{i}" mocap="true" pos="{c(i)*mm} {(tail-9)*mm} 0">{geom((-2.1, 2.1, -4, 0, 3.3, 5.5), "card")}</body>' for i in s.n['A'])
        big = len(s.n['A']) > 12  # the exact no-slip pass is far too slow with 5,000 contacts; without it held bars creep a little
        xml = f'''<mujoco><option timestep="{dt}" integrator="implicitfast" cone="elliptic" iterations="{100 if big else 30}" noslip_iterations="{0 if big else 4}" impratio="{ratio or 10}" tolerance="1e-9" gravity="0 0 {-G/heavy}"/><size memory="{"1G" if big else "200M"}"/><default><geom solref="{max(.0008, 2.5*dt)} 1" solimp=".98 .999 .00005" friction="{mu} .0001 .0001" condim="3"/></default><asset>{"".join(mesh)}</asset><worldbody>{w}</worldbody></mujoco>'''
        s.M = mujoco.MjModel.from_xml_string(xml); s.D = mujoco.MjData(s.M)
        s.dt = dt; id = lambda n: mujoco.mj_name2id(s.M, mujoco.mjtObj.mjOBJ_BODY, n); s.names = [f'{q}{i}' for q in 'ABC' for i in s.n[q]]; s.bid = np.array([id(n) for n in s.names]); s.comb = np.array([n[0] for n in s.names]); s.sid = {q: id('spine' + q) for q in 'BC'}; s.kid = {i: s.M.body_mocapid[id(f'K{i}')] for i in s.n['A']}
        s.adr = {b: s.M.jnt_qposadr[s.M.body_jntadr[b]] for b in [*s.bid, *s.sid.values()]}; s.q0 = np.array([s.D.qpos[s.adr[b]:s.adr[b] + 3] for b in s.bid]) / mm
        ax = {'A': 1, 'B': 0, 'C': 1}; s.ax = np.array([ax[q] for q in s.comb]); s.oth = 1 - s.ax; end = {'A': d['Y'] + 3, 'B': d['X'] + 3, 'C': d['Y'] + 3}; s.att = np.zeros((len(s.bid), 3)); s.att[np.arange(len(s.bid)), s.ax] = [end[q] for q in s.comb]; s.att[:, 2] = L['springH'] / 2
        s.att[np.arange(len(s.bid)), s.ax] += (d['D']['spring'] - .2) / 2; s.far = s.q0 + s.att  # a clamped spring acts as if both ends meet in its middle
        s.twist = np.full((len(s.bid), 3), 1.3e-3); s.twist[np.arange(len(s.bid)), s.ax] = 8e-3; s.twist *= s.k[0] / .282; s.goal = {'B': 0., 'C': 0.}; s.push = {'B': 'hold', 'C': 'hold'}; s.pull = {'B': [], 'C': []}; s.stiff = 60.; s.fmax = 30.; 
        
        for b in s.bid: a = s.M.body_dofadr[b]; s.M.dof_damping[a:a + 3] = .2 * heavy / 10; s.M.dof_damping[a + 3:a + 6] = 2e-5 * heavy / 10
        for b, q in zip(s.bid, s.comb): j = s.M.body_dofadr[b] + (0 if q == "B" else 1); s.M.dof_frictionloss[j] = drag; s.M.dof_solref[j] = [4 * dt, 1]; s.M.dof_solimp[j][:2] = .999  # a sticky spot
        for b in s.sid.values(): a = s.M.body_dofadr[b]; s.M.dof_damping[a:a + 3] = 40; s.M.dof_damping[a + 3:a + 6] = 3e-3; s.M.dof_armature[a + 3:a + 6] = 1e-5  # a hand lets go slowly; friction, not this, decides where things stop
        mujoco.mj_forward(s.M, s.D); s.x0 = {q: s.D.xipos[b].copy() for q, b in s.sid.items()}; s.push = {'B': 'free', 'C': 'free'}; s.z0 = {q: 0. for q in 'ABC'}; s.settle(.1); s.z0 = {q: s.lift(q) for q in 'ABC'}; s.rest = {q: (s.D.xipos[b] - s.x0[q])[2] / mm for q, b in s.sid.items()}; s.up = up
    def d(s, q): r = s.comb == q; return (np.array([s.D.qpos[s.adr[b]:s.adr[b] + 3] for b in s.bid[r]]) / mm - s.q0[r])[:, 0 if q == 'B' else 1]
    def lift(s, q): r = s.comb == q; return np.array([s.D.qpos[s.adr[b] + 2] for b in s.bid[r]]) / mm - s.q0[r][:, 2] - s.z0[q]
    def spine(s, q): return (s.D.xipos[s.sid[q]] - s.x0[q])[0 if q == 'B' else 1] / mm
    def tilt(s, q): R = s.D.xmat[s.sid[q]].reshape(3, 3); return float(np.degrees(np.arcsin(np.clip(-R[2, 0] if q == 'B' else R[2, 1], -1, 1))))
    def step(s):
        D, d0 = s.D, s.d0; f = D.xfrc_applied; f[:] = 0; k, ks, kz = s.k; R = D.xmat[s.bid].reshape(-1, 3, 3); at = np.einsum('nij,nj->ni', R, s.att * mm) + D.xpos[s.bid]; far = s.far.copy() * mm; turn = np.tile(np.eye(3), (len(s.bid), 1, 1)); I = np.arange(len(s.bid))
        for q in 'BC':
            r = s.comb == q; b = s.sid[q]; RS = D.xmat[b].reshape(3, 3); turn[r] = RS; loc = s.far[r].copy(); loc[:, 2] -= s.z[q]; far[r] = loc @ RS.T * mm + D.xpos[b]
        rel = (far - at) / mm; st = rel[I, s.ax]; F = np.zeros((len(I), 3)); F[I, s.ax] = k * st; F[I, s.oth] = np.maximum(ks[0] + ks[1] * st, -.02) * rel[I, s.oth]; F[:, 2] = np.maximum(kz[0] + kz[1] * st, -.02) * rel[:, 2]; s.st = st
        MT = s.twist * .5 * np.cross(R, turn, axisa=1, axisb=1, axisc=1).sum(2)  # turning one end against the other
        f[s.bid, :3] = F; f[s.bid, 3:] = np.cross(at - D.xipos[s.bid], F) + MT
        for q in 'BC':
            r = s.comb == q; b = s.sid[q]; a = 0 if q == 'B' else 1; T = -F[r].sum(0); M = np.cross(far[r] - D.xipos[b], -F[r]).sum(0) - MT[r].sum(0); pos = (D.xipos[b] - s.x0[q]) / mm; RS = D.xmat[b].reshape(3, 3); H = np.zeros(3); HM = np.zeros(3); mode = s.push[q]
            if mode != 'free':
                H[a] = s.stiff * (s.goal[q] - pos[a])
                top = mode if isinstance(mode, float) else s.fmax; H[a] = np.clip(H[a], -top, top)
                H[1 - a] = -5 * pos[1 - a] ; yaw = np.arctan2(RS[1, 0], RS[0, 0]); HM[2] = -M[2] - yaw
                if s.hand == 'held': H[2] = 5 * (s.rest[q] + s.up - pos[2]); up = np.cross(RS[:, 2], [0, 0, 1.]); HM[:2] += (.5 * up - M)[:2]
                else: H[2] = -s.press * min(1, abs(s.goal[q]) / s.L['pull']); top = RS @ (np.array([s.sp[q][0], s.sp[q][1], s.L['h'] + s.finger]) * mm) + D.xpos[b]; HM += np.cross(top - D.xipos[b], H)
                s.pull[q].append(H[a])
            f[b, :3] = T + H; f[b, 3:] = M + HM
        s.mj.mj_step(s.M, D)
    def settle(s, t):
        for _ in range(int(t / s.dt)): s.step()
    def move(s, q, to, t=.25):
        a = s.goal[q]
        for i in range(n := int(t / s.dt)): s.goal[q] = a + (to - a) * (i + 1) / n; s.step()
    def cards(s, x, push=None, t=.15):
        """slide the cards in, over the ridge, then let the springs lean them on it. push = where a loaded card holds the bars (default: measured from the parts)"""
        tail = s.d0['D']['tail']; hold = s.reach - s.slop if push is None else push; way = np.r_[np.linspace(-6, hold + s.slop, int(t / s.dt)), np.linspace(hold + s.slop, hold, int(.03 / s.dt))]; s.now = {i: x[i] for i in s.n['A']}; s.at = hold
        for y in way: 
            for i, on in s.now.items(): s.D.mocap_pos[s.kid[i]][1] = (tail + (y if on else -9)) * mm
            s.step()
        s.settle(.03)
    def uncard(s, t=.12):
        for y in np.linspace(s.at, -6, int(t / s.dt)):
            for i, on in s.now.items(): s.D.mocap_pos[s.kid[i]][1] = (s.d0['D']['tail'] + (y if on else -9)) * mm
            s.step()
        s.settle(.03)
    def home(s, q, how, off=0.):
        """let go, then how: 'let go' = nothing more; 'eye' = put the spine back to off mm; 'push' = push towards home with 4 N, until something stops it or 1.2 mm past, then let go"""
        s.push[q] = 'free'; s.settle(.2)
        if how != 'let go':
            s.goal[q] = s.spine(q); s.push[q] = 'hold' if how == 'eye' else 4.; s.move(q, off if how == 'eye' else -1.2, .25); s.settle(.03); s.push[q] = 'free'; s.settle(.1)
        s.goal[q] = s.spine(q)
    def word(s, ctx, how='push', off=0., push=None):
        """one whole word. Returns what every bar did against the logic, and where all were left"""
        x, y, f = logic(s.m, ctx); r = {}; pick = lambda v, q: np.array(v)[s.n[q]].astype(bool); s.cards(x, push); r['A'] = s.d('A'); r['B before'] = s.d('B'); s.pull = {'B': [], 'C': []}
        s.push['B'] = 'hold'; s.settle(.05); s.move('B', s.L['pull']); s.settle(.05); r['B'] = s.d('B'); r['pull B'] = np.mean(s.pull['B'][-50:]); r['lift B'] = s.lift('B').max(); r['tilt B'] = s.tilt('B')
        s.push['C'] = 'hold'; s.settle(.05); s.move('C', s.L['pull']); s.settle(.05); r['C'] = s.d('C'); r['pull C'] = np.mean(s.pull['C'][-50:]); r['lift C'] = s.lift('C').max(); r['tilt C'] = s.tilt('C')
        r['ok B'] = np.where(pick(y, 'B'), r['B'] > 2.05, r['B'] < 1.); r['ok C'] = np.where(pick(f, 'C'), r['C'] > 1.5, r['C'] < 1.); r['ok A'] = np.where(pick(x, 'A'), r['A'] > 2.05, abs(r['A']) < .75)
        s.home('C', how, off); r['C home'] = s.d('C'); s.home('B', how, off); r['B home'] = s.d('B'); s.uncard(); r['A home'] = s.d('A'); r['spines'] = (s.spine('B'), s.spine('C')); r['want'] = (y, f); return r

class Balance:
    """The whole machine as force balance: every bar stands where spring, friction and teeth leave it. Fast enough for all situations. Heights are left out: only Machine sees bars climb."""
    def __init__(s, model, mu=.3, mat='PLA', grow=0., leaf=None, sets='', drag=0., seed=1, home=None, bevel=None, push=None):
        d = s.d = dims(model, sets); L = s.L = d['L']; s.m = m = d['model']; s.rng = np.random.default_rng(seed); s.k = spring_k(','.join(filter(None, [sets, f'leaf={leaf}' if leaf else ''])), E_MOD[mat], model)[0]; g = s.g = grow; hub, lane = d['kinds'][0]
        s.T = L['tooth'] / 2 + g; s.side = hub[3] - g; s.slack = -hub[0] - L['tooth'] / 2 - 2 * g; s.back = hub[1] - L['tooth'] / 2 - 2 * g; s.free = -lane[0] - L['tooth'] / 2 - 2 * g; s.gap = L.get("play", .25) - 2 * g   # play of a bar between its guides
        s.bevel = d['bevel'] if bevel is None else bevel; s.stop = {q: (d['home'][q] if home is None else home) for q in 'BC'}; s.push = d['card']['tip'] - (d['card']['back'] - d['boxes'][-1][3]) if push is None else push
        w = {q: np.array(d['grams'][q]) * 1e-3 * G for q in 'ABC'}; load = np.zeros(d['H']); load[-1] = .08 * w['C'].sum() if d['foot'] == L['h'] else 0  # without a foot part of comb C leans on the last hidden bar; the share is read off Machine on the big model
        s.f = {'A': mu * w['A'] + drag, 'B': mu * (w['B'] + 2 * load) + drag, 'C': mu * w['C'] + drag}; s.fs = {q: mu * d['spine'][q]['grams'] * 1e-3 * G for q in 'BC'}
        s.W = {'B': np.array(m['W1']), 'C': np.array(m['W2'])}; s.x = {q: np.zeros(n) for q, n in (('A', d['R']), ('B', d['H']), ('C', d['V']))}; s.jam = s.gap < 0 or s.slack < 0 or s.back < 0
    def cross(s, lower, upper, to):
        """bars below want to go to `to` while the bars above should be home: a bar above that is not home stands in the way, or is pushed home by the bevel"""
        W, now, up = s.W[upper], s.x[lower], s.x[upper]; go = np.nonzero(abs(to - now) > .7)[0]; stuck = 0; hit = (W > 0) & (up > s.slack + 1e-6); any = hit[go].any(0)
        have = 9. * len(go) if lower == 'A' and len(go) and to[go[0]] > now[go[0]] else s.k * abs(to - now)[go].sum(); need = (2 * s.f[upper][any]).sum() * 1.9   # the spine above is loose, so only friction holds its bars; 1.9 = a 45 degree bevel with friction .3
        if any.any() and (up[any] - s.slack <= s.bevel - .05).all() and need < have: up[any] = s.slack
        else:
            for i in go:
                if hit[i].any(): stuck += 1; to = to.copy(); to[i] = 1.4 - s.T - .1 if to[i] > now[i] else 1.4 + s.T + .1
        stuck += int(((W[go] > 0) & (up < -s.back - s.gap - .05)).any(1).sum())
        s.x[lower] = to; return stuck
    def pull(s, upper, lower):
        W, lo, S = s.W[upper], s.x[lower], s.L['pull']; n = W.shape[1]; v0 = s.rng.uniform(-1, 1, n) * max(s.gap, 0); a, b = lo - s.L['stroke'] / 2 - s.T, lo - s.L['stroke'] / 2 + s.T
        v = np.linspace(-1, 1, 9)[:, None] * max(s.gap, 0) + np.zeros(n) if s.bevel else v0[None]; near = abs(v - v0) <= max(s.bevel, 1e-9)   # with a bevel a tooth shifts its bar sideways and finds the lane
        fit = np.where(W[None] == 1, b[None, :, None] - v[:, None] <= -s.g + 1e-9, np.where(W[None] == 2, a[None, :, None] - v[:, None] >= s.g - 1e-9, True)); best = np.where(near, fit.sum(1) - .01 * abs(v - v0), -1).argmax(0); ok = np.take_along_axis(fit, best[None, None], 0)[0]
        lim = np.where(ok, s.free, s.slack) + s.gap; hi = np.minimum(S, np.where((W > 0) | (upper == 'B'), lim, 9).min(0))
        old = s.x[upper]; new = np.minimum(hi, np.maximum(old, S - s.f[upper] / s.k)); s.x[upper] = new; return s.k * (S - new).sum() + s.f[upper].sum() * .5 + s.fs[upper]
    def home(s, q, how, off):
        x, b = s.x[q], s.f[q] / s.k
        if how == 'let go' or (how == 'push' and s.stop[q] is None and off is None):
            lim = x.copy(); at = lambda S: np.clip(np.clip(x, S - b, S + b), -s.back - s.gap, None); lo, hi = -1., s.L['pull']
            for _ in range(40): S = (lo + hi) / 2; y = np.minimum(at(S), np.where(x < 1, lim, 9)); lo, hi = (lo, S) if s.k * (y - S).sum() + s.fs[q] < 0 else (S, hi)
            s.x[q] = np.minimum(at(hi), np.where(x < 1, lim, 9)); s.sp = hi
        else: S = s.sp = -s.stop[q] + s.g if how == 'push' and s.stop[q] is not None else off; s.x[q] = np.clip(np.clip(x, S - b, S + b), -s.back - s.gap, None)
    def word(s, ctx, how='push', off=0.):
        x, y, f = map(np.array, logic(s.m, ctx)); r = {'stuck': 0}; r['stuck'] += s.cross('A', 'B', np.where(x, s.push, s.x['A'])); r['A'] = s.x['A'].copy()
        r['pull B'] = s.pull('B', 'A'); r['B'] = s.x['B'].copy(); r['pull C'] = s.pull('C', 'B'); r['C'] = s.x['C'].copy(); r['ok B'] = np.where(y, r['B'] > 2.05, r['B'] < 1.); r['ok C'] = np.where(f, r['C'] > 1.5, r['C'] < 1.)
        eye = lambda: off if np.isscalar(off) else s.rng.uniform(*off)
        s.home('C', how, eye()); r['C home'] = s.x['C'].copy(); b = s.x['B'].copy(); s.home('B', how, eye()); to = s.x['B']; s.x['B'] = b; r['stuck'] += s.cross('B', 'C', to); r['B home'] = s.x['B'].copy(); r['stuck'] += s.cross('A', 'B', np.clip(s.x['A'], -s.f['A'] / s.k, s.f['A'] / s.k)); r['A home'] = s.x['A'].copy(); return r
    def poem(s, n=60, how='push', off=0.):
        """n situations in a row, nothing reset between them. Share of words whose row of names is right, stuck bars per word, hand force, worst distance from home"""
        c = s.m['contexts']; o = [s.word(c[s.rng.integers(len(c))][0], how, off) for _ in range(n)]
        return dict(right=np.mean([r['ok C'].all() for r in o]), hidden=np.mean([r['ok B'].all() for r in o]), stuck=np.mean([r['stuck'] for r in o]), pull=(max(r['pull B'] for r in o), max(r['pull C'] for r in o)), mean=(np.mean([r['pull B'] for r in o]), np.mean([r['pull C'] for r in o])), off=[max(abs(r['B home']).max(), abs(r['C home']).max()) for r in o], last=o[-1], jam=s.jam)

def trial(model, words, how='push', off=0., push=None, show=False, **kw):
    """words in a row on one loose-body machine; returns a one-line verdict"""
    a = Machine(model, **kw); names = a.m['vocab'] + ['START']; good = 0; lost = dict(A=0, B=0, C=0); far = up = tip = 0.; F = [0, 0]
    for ctx in words:
        r = a.word(ctx, how, off, push); w = [bool(r['ok ' + q].all()) for q in 'ABC']; good += all(w); far = max([far] + [abs(r[q + ' home']).max() for q in 'BC']); up = max(up, r['lift B'], r['lift C']); tip = max(tip, abs(r['tilt B']), abs(r['tilt C'])); F = [max(F[0], r['pull B']), max(F[1], r['pull C'])]
        for q, o in zip('ABC', w): lost[q] += not o
        if show: fm = lambda v: ' '.join(f'{x:+.2f}' for x in v); print(f"{' / '.join(names[i] for i in ctx)}: {'right' if all(w) else 'WRONG'}\n   inputs {fm(r['A'])} | hidden {fm(r['B'])} | words {fm(r['C'])} | pull {r['pull B']:.1f} and {r['pull C']:.1f} N\n   left at: inputs {fm(r['A home'])} | hidden {fm(r['B home'])} | words {fm(r['C home'])}", flush=True)
    boom = a.D.warning[a.mj.mjtWarning.mjWARN_BADQACC].number
    return f"{good}/{len(words)} words right" + (f" (wrong rows: A {lost['A']}, B {lost['B']}, C {lost['C']})" if good < len(words) else '') + f", furthest from home {far:.2f} mm, pull {F[0]:.1f} and {F[1]:.1f} N, bars lifted {up:.2f} mm, spine tipped {tip:.1f} deg" + (f' [solver restarted {boom}x: bars thrown about]' if boom else '')
if __name__ == '__main__':
    q = argparse.ArgumentParser(formatter_class=argparse.RawDescriptionHelpFormatter, description=__doc__, epilog='''what to run:
  cycle   loose bodies, one word after another, every position printed
  try     loose bodies, one line; combine with any option, e.g. --mu .6 --grow .05 --hand finger --press 4
  poem    force balance, 200 situations in a row
  sweep   force balance: each error on its own until something fails''')
    q.add_argument('what', choices=['cycle', 'try', 'poem', 'sweep']); q.add_argument('--model', default=MODELS + 'tiny-locks.json'); q.add_argument('--words', type=int, default=6); q.add_argument('--how', default='push', choices=['push', 'eye', 'let go'], help='how the spines go home'); q.add_argument('--off', type=float, default=0., help='with --how eye: where the hand leaves the spine, mm')
    q.add_argument('--push', type=float, help='pretend the cards push this far, mm'); q.add_argument('--mu', type=float, default=.3); q.add_argument('--mat', default='PLA', choices=E_MOD); q.add_argument('--grow', type=float, default=0., help='every outline this much too fat, per side'); q.add_argument('--leaf', type=float); q.add_argument('--drag', type=float, default=0., help='extra drag on every bar, N'); q.add_argument('--set', default='', help='LOCK values, e.g. slack=.3,bevel=0')
    q.add_argument('--hand', default='held', choices=['held', 'finger'], help='held = spine kept level; finger = pulled at the posts, free to tip'); q.add_argument('--finger', type=float, default=5., help='height of the finger above the spine'); q.add_argument('--press', type=float, default=0., help='N pressed down while pulling'); q.add_argument('--up', type=float, default=0., help='held this much too high'); q.add_argument('--heavy', type=float, help='mass scaling, weight kept (small model 3, big model 10)'); q.add_argument('--ratio', type=float, help='stiffness of sticking against pressing (10; at 100 the big model blows up in the solver)'); q.add_argument('--cols', type=int, help='only this many word bars (big model)'); q.add_argument('--ctx', help='one situation as word numbers, newest first, e.g. 14,22,28'); o = q.parse_args()
    ctx = [c for c, _ in dims(o.model, o.set)['model']['contexts']]; ctx = [[2, 1, 4], [0, 4, 4], [1, 4, 4], [2, 0, 4], [4, 4, 4], [0, 2, 4]] if 'tiny' in o.model else [ctx[i] for i in np.random.default_rng(3).permutation(len(ctx))]; ctx = ([[int(i) for i in o.ctx.split(',')]] if o.ctx else ctx * 99)[:o.words]; same = dict(mu=o.mu, mat=o.mat, grow=o.grow, leaf=o.leaf, sets=o.set, drag=o.drag)
    if o.what in ('cycle', 'try'): print(trial(o.model, ctx, o.how, o.off, o.push, o.what == 'cycle', heavy=o.heavy or (3. if 'tiny' in o.model else 10.), ratio=o.ratio, hand=o.hand, finger=o.finger, press=o.press, up=o.up, ic=range(0, 28, 28 // o.cols)[:o.cols] if o.cols else None, **same))
    else:
        def run(how=o.how, off=o.off, **k): b = Balance(o.model, push=o.push, **{**same, **k}); r = b.poem(200, how, off); r['good'] = r['right'] == r['hidden'] == 1 and r['stuck'] == 0 and not b.jam; return r
        line = lambda r: f"{r['right']*100:5.1f} % of rows right, {r['stuck']:.2f} bars stuck per word, pull {r['pull'][0]:.1f} and {r['pull'][1]:.1f} N at most, left {r['off'][0]:.2f} mm from home after the first word, {r['off'][-1]:.2f} after the last, {max(r['off']):.2f} at worst" + (' JAMMED: no clearance left' if r['jam'] else '')
        if o.what == 'poem': print(line(run()))
        else:
            for name, key, vals in (('friction', 'mu', [.15, .3, .45, .6, .8, 1.2]), ('drag on every bar, N', 'drag', [0, .02, .04, .06, .08, .1, .15, .2, .3, .5]), ('outlines too fat per side, mm', 'grow', [0, .025, .05, .075, .1, .125, .15]), ('outlines too thin per side, mm', 'grow', [0, -.025, -.05, -.075, -.1, -.15, -.2]), ('spring leaf too thin, mm', 'leaf', [.5, .45, .42, .4, .35, .3]), ('spring leaf too thick, mm', 'leaf', [.5, .55, .6, .7]), ('spine left short of home by hand, mm', 'off', [0, .1, .15, .2, .3, .4, .5, .7]), ('spine pushed past home by hand, mm', 'off', [0, -.2, -.4, -.6, -.8, -1, -1.2])):
                for mat in ('PLA', 'PETG'):
                    ok = []; bad = None
                    for v in vals:
                        r = run(**{key: v, 'mat': mat, **({'how': 'eye'} if key == 'off' else {})})
                        if not r['good']: bad = (v, r); break
                        ok.append(v)
                    print(f"{name}, {mat}: good up to {ok[-1] if ok else 'nothing'}" + (f"; at {bad[0]}: {line(bad[1])}" if bad else ' (all tried)'), flush=True)
