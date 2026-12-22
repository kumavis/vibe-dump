"""The zigzag spring of a comb bar in all directions: pull, sideways, upward, and does it buckle when a card squeezes it?   python3 tools/physics_locks_spring.py
A corotational 3D beam model (spring.py is the flat, linear one). Needs torch."""
import numpy as np, warnings; warnings.filterwarnings('ignore'); import torch
torch.set_num_threads(1); D64 = torch.float64
def rot(v):
    a = torch.sqrt((v * v).sum(-1) + 1e-24)[:, None, None]; x, y, z = v[:, 0], v[:, 1], v[:, 2]; o = 0 * x
    K = torch.stack([torch.stack([o, -z, y], -1), torch.stack([z, o, -x], -1), torch.stack([-y, x, o], -1)], -2); return torch.eye(3, dtype=D64) + torch.sin(a) / a * K + (1 - torch.cos(a)) / a**2 * (K @ K)
def spring(L, E=3000., sub=3):
    """energy of all beams as a function of the 6 displacements of every node"""
    t, h, n, q = L['leaf'], L['springH'], int(L['legs']), L['legPitch']; hw = (L['bar'] + .4) / 2; u = .7; P = [(0, 0), (u, 0)]; th = [2.8]
    for i in range(n + 1):
        b = 0 if i == n else (hw - t / 2) * (-1 if i % 2 else 1); a = P[-1][1]
        for k in range(1, sub + 1): P.append((u, a + (b - a) * k / sub)); th.append(t)
        if i < n: u += q; P.append((u, b)); th.append(.9)
    P.append((u + 1.2, 0)); th.append(2.8); X = torch.tensor(np.c_[np.array(P), np.zeros(len(P))], dtype=D64); t = torch.tensor(th, dtype=D64); G = E / 2.7
    d = X[1:] - X[:-1]; l = d.norm(dim=1); e = d / l[:, None]; z = torch.tensor([0, 0, 1.], dtype=D64).expand_as(e); R0 = torch.stack([e, torch.linalg.cross(z, e), z], -1)
    A = t * h; Iz = h * t**3 / 12; Iy = t * h**3 / 12; a = t.clamp(min=h); b = t.clamp(max=h); J = a * b**3 * (1 / 3 - .21 * b / a * (1 - (b / a)**4 / 12))
    def energy(x):
        x = x.reshape(-1, 6); p = X + x[:, :3]; R = rot(x[:, 3:]); T1, T2 = R[:-1] @ R0, R[1:] @ R0; c = p[1:] - p[:-1]; m = c.norm(dim=1); c = c / m[:, None]; s = lambda T, i: (T[:, :, i] * c).sum(1)
        z1, z2, y1, y2 = s(T1, 1), s(T2, 1), s(T1, 2), s(T2, 2); tw = .5 * ((T1[:, :, 1] * T2[:, :, 2]).sum(1) - (T1[:, :, 2] * T2[:, :, 1]).sum(1))
        return (E * A / l * (m - l)**2 / 2 + G * J / l * tw**2 / 2 + 2 * E * Iz / l * (z1**2 + z1 * z2 + z2**2) + 2 * E * Iy / l * (y1**2 + y1 * y2 + y2**2)).sum()
    return energy, len(X)
def path(L, end, steps, loose=False, E=3000.):
    """push or pull the end; loose = the end cannot turn but may shift sideways and up. Returns stretch, force, softest mode, its direction, stiffness of the end along / sideways / up"""
    f, N = spring(L, E); g, H = torch.func.grad(f), torch.func.hessian(f); x = torch.zeros(6 * N, dtype=D64); e = 6 * (N - 1); held = list(range(6)) + [e + i for i in ([0, 3, 4, 5] if loose else range(6))]; free = [i for i in range(6 * N) if i not in held]; out = []
    for s in np.linspace(0, end, steps + 1):
        x[e] = s
        for _ in range(12):
            r = g(x)
            if r[free].abs().max() < 1e-8: break
            x[free] -= torch.linalg.solve(H(x)[free][:, free], r[free])
        K = H(x); w, v = torch.linalg.eigh(K[free][:, free]); m = torch.zeros(6 * N, dtype=D64); m[free] = v[:, 0]; b = [e + i for i in range(6)]; c = [i for i in range(6, 6 * N) if i not in b]
        S = K[b][:, b] - K[b][:, c] @ torch.linalg.solve(K[c][:, c], K[c][:, b]); shift = x[e + 1:e + 3].tolist(); out.append(dict(stretch=float(s), force=g(x)[e].item(), soft=w[0].item(), way=['along', 'sideways', 'up'][int(m.reshape(-1, 6)[:, :3].abs().max(0).values.argmax())], k=S.diagonal()[:3].tolist(), shift=shift))
    return out
def stiffness(L, E): return path(L, .01, 1, E=E)[-1]['k'][0]
if __name__ == '__main__':
    import json, os, subprocess; here = os.path.dirname(os.path.abspath(__file__))
    L = json.loads(subprocess.check_output(['node', '-e', f"import('{here}/../src/gen/locks.js').then(m=>console.log(JSON.stringify(m.LOCK)))"]))
    for name, end, loose in (('pulled, 3.6 mm', L['pull'], False), ('squeezed by a card, both ends held straight', -3.5, False), ('squeezed by a card, one end free to shift', -3.5, True)):
        print(name + ' (PLA)')
        for r in path(L, end, 7, loose): print(f"  {r['stretch']:+.2f} mm {r['force']:+.3f} N   stiffness along {r['k'][0]:.3f}, sideways {r['k'][1]:+.3f}, up {r['k'][2]:+.3f} N/mm" + (f"   softest mode {r['soft']*1e3:.2f} ({r['way']})" if end < 0 else ''))
