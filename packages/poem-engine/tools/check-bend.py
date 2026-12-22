"""How far do the pull bars of the big crank machine bend? A grid of plane-stress squares over the real outline; combs pull evenly, pin and rail hold.   python3 tools/check-bend.py   (needs numpy, scipy)"""
import subprocess, json, os, numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl
here = os.path.dirname(os.path.abspath(__file__))
js = f"""const {{default:M}}=await import('{here}/../../../node_modules/manifold-3d/manifold.js'),{{toolkit}}=await import('{here}/../src/gen/parts.js'),B=await import('{here}/../src/gen/crank-big.js');const K=await M();K.setup();const T=toolkit(K),m=B.MILLION,D=B.bigDims(m),o={{}};for(const [k,f,id] of [['A',B.pullA],['B',B.pullB],['C',B.pullC],['D',B.pullD]])o[k]={{p:f(T,D,m).slice(3).toPolygons(),pin:D.pinAt(k),lugs:B.lugsOf(D)[k==='A'?'A':k].flat(k==='B'||k==='C'?1:0).concat(k==='A'?B.lugsOf(D).N:[])}};console.log(JSON.stringify(o))"""
parts = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js])); E, nu, h, t = 3000., .35, 1.5, 3.6
FORCE = {'A': 10.8, 'B': 17., 'C': 35.6, 'D': 4.3}; LIMIT = .3 # N at the worst moment, tools: CrankSim.force; mm
def inside(polys, x, y):
    c = np.zeros(x.shape, bool)
    for P in polys:
        P = np.array(P); Q = np.roll(P, -1, 0)
        for (a, b), (u, v) in zip(P, Q): c ^= ((b > y) != (v > y)) & (x < (u - a) * (y - b) / (v - b + 1e-12) + a)
    return c
g = 1 / np.sqrt(3); C = E / (1 - nu**2) * np.array([[1, nu, 0], [nu, 1, 0], [0, 0, (1 - nu) / 2]]); Ke = np.zeros((8, 8)); XI = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
for a in (-g, g):
    for b in (-g, g):
        B = np.zeros((3, 8))
        for i, (p, q) in enumerate(XI): dx = p * (1 + q * b) / 4 * 2 / h; dy = q * (1 + p * a) / 4 * 2 / h; B[0, 2*i] = dx; B[1, 2*i+1] = dy; B[2, 2*i] = dy; B[2, 2*i+1] = dx
        Ke += B.T @ C @ B * t * h * h / 4
bad = 0
for k, q in parts.items():
    P = np.concatenate([np.array(p) for p in q['p']]); x0, y0 = P.min(0); x1, y1 = P.max(0); nx, ny = int((x1 - x0) / h) + 1, int((y1 - y0) / h) + 1
    X, Y = np.meshgrid(x0 + (np.arange(nx) + .5) * h, y0 + (np.arange(ny) + .5) * h); on = inside(q['p'], X, Y); node = lambda i, j: j * (nx + 1) + i; js_, is_ = np.nonzero(on)
    dof = np.array([[2 * n + d for n in (node(i, j), node(i+1, j), node(i+1, j+1), node(i, j+1)) for d in (0, 1)] for j, i in zip(js_, is_)]); N = 2 * (nx + 1) * (ny + 1)
    K = sp.csr_matrix((np.tile(Ke.ravel(), len(dof)), (np.repeat(dof, 8, 1).ravel(), np.tile(dof, (1, 8)).ravel())), (N, N)); used = np.unique(dof); XY = np.stack([x0 + (used[::2] // 2 % (nx + 1)) * h, y0 + (used[::2] // 2 // (nx + 1)) * h], 1)
    along = 1 if k in 'AC' else 0; f = np.zeros(N); L = np.array(q['lugs'], float)
    for l in L: # each T pushes on the wall of its slot over 10 mm
        l = l + np.array([0, 3] if along else [3, 0]); near = used[::2][np.hypot(*(XY - l).T) < 7]; f[near + along] -= FORCE[k] / len(L) / len(near)
    pin = used[::2][np.hypot(*(XY - np.array(q['pin'])).T) < 3.5]; far = XY[:, along] > XY[:, along].max() - 4; tail = used[::2][far]; fix = np.unique(np.concatenate([pin + along, pin + 1 - along, tail + 1 - along])); free = np.setdiff1d(used, fix)
    u = np.zeros(N); u[free] = sl.spsolve(K[free][:, free].tocsc(), f[free]); at = [u[used[::2][np.argmin(np.hypot(*(XY - l).T))] + along] for l in L]; worst = max(at) - min(at + [0]); worst = max(abs(v) for v in at); bad += worst > LIMIT
    print(f'pull bar {k}: {FORCE[k]:.0f} N, its combs give way by {", ".join(f"{-v:.2f}" for v in at)} mm{"   TOO SOFT" if worst > LIMIT else ""}')
raise SystemExit(bad)
