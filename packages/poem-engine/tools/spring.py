"""The zigzag springs of the combs as a beam frame: force and strain at full pull.   python3 tools/spring.py"""
import sys, json, subprocess, os, numpy as np
here = os.path.dirname(os.path.abspath(__file__))
L = json.loads(subprocess.check_output(['node', '-e', f"import('{here}/../src/gen/locks.js').then(m=>console.log(JSON.stringify(m.LOCK)))"]))
def frame(E, t, h, hw, n, q, pull):
    pts = [(0, 0)]; u = .7; pts.append((u, 0)); thick = [2.8]
    for i in range(n + 1):
        b = 0 if i == n else (hw - t / 2) * (-1 if i % 2 else 1); a = pts[-1][1]
        for k in range(1, 5): pts.append((u, a + (b - a) * k / 4)); thick.append(t)
        if i < n: u += q; pts.append((u, b)); thick.append(.9)
    pts.append((u + 1.2, 0)); thick.append(2.8); P = np.array(pts); N = len(P); K = np.zeros((3 * N, 3 * N)); el = []
    for e in range(N - 1):
        d = P[e + 1] - P[e]; l = np.hypot(*d); c, s = d / l; A = thick[e] * h; I = h * thick[e] ** 3 / 12; EA, EI = E * A / l, E * I
        k = np.zeros((6, 6)); k[0, 0] = k[3, 3] = EA; k[0, 3] = k[3, 0] = -EA
        B = EI * np.array([[12 / l**3, 6 / l**2, -12 / l**3, 6 / l**2], [6 / l**2, 4 / l, -6 / l**2, 2 / l], [-12 / l**3, -6 / l**2, 12 / l**3, -6 / l**2], [6 / l**2, 2 / l, -6 / l**2, 4 / l]]); k[np.ix_([1, 2, 4, 5], [1, 2, 4, 5])] = B
        R = np.zeros((6, 6)); r = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); R[:3, :3] = R[3:, 3:] = r; dof = list(range(3 * e, 3 * e + 6)); K[np.ix_(dof, dof)] += R.T @ k @ R; el.append((k, R, dof, I, thick[e]))
    fix = [0, 1, 2, 3 * N - 3, 3 * N - 2, 3 * N - 1]; free = [i for i in range(3 * N) if i not in fix]; x = np.zeros(3 * N); x[3 * N - 3] = pull
    x[free] = np.linalg.solve(K[np.ix_(free, free)], -K[np.ix_(free, fix)] @ x[fix]); F = (K @ x)[3 * N - 3]
    strain = max(abs((k @ R @ x[dof])[m]) * th / 2 / I / E for k, R, dof, I, th in el for m in (2, 5)); return F, strain
for name, E, lim in (('PLA', 3000, 2.0), ('PETG', 2000, 4.0), ('tough resin', 1600, 5.0)):
    for what, pull in (('input bar pushed by a card', L['stroke']), ('blocked bar at full pull', L['pull'])):
        F, e = frame(E, L['leaf'], L['springH'], (L['bar'] + .4) / 2, L['legs'], L['legPitch'], pull); print(f'{name:12s}{what:28s}{F:.2f} N, strain {e*100:.2f} % (yields near {lim} %)')
