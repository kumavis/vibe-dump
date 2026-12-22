"""A second trainer for the comb stack, as a control on the annealer: gradient descent on a soft copy of the machine.
  python3 tools/train/deep_grad.py src/models/locks.json SHAPE [--bits 7 --seconds 60 --seed 1 --cool 0]
Every crossing holds three scores (open, blocks at 1, blocks at 0). The mixture hardens as it cools; the best hard machine seen on the way is kept.
A hard forward pass with soft gradients (straight-through) was tried first and learned nothing in 20 s: 1500 to 2500 wrong words.
Alone it is worse than the annealer, but it is a good START for deep stacks, where the annealer alone gets lost: use --cool. Needs torch. --cool S: hand the hardened result to the annealer for S seconds at a low temperature."""
import argparse, json, os, sys, time, torch
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import deep as d
A = argparse.ArgumentParser(); A.add_argument('task'); A.add_argument('shape'); A.add_argument('--bits', type=int, default=7); A.add_argument('--seconds', type=float, default=60); A.add_argument('--seed', type=int, default=1); A.add_argument('--cool', type=float, default=0); A.add_argument('--lr', type=float, default=.05); A.add_argument('--log', default='')
o = A.parse_args(); torch.set_num_threads(1); torch.manual_seed(o.seed); m = d.task(o.task); P = d.parse(o.shape); e = o.bits; n = d.bars(P, e); V = m['_V']; N = m['_N']
C = torch.tensor([k for k, _ in m['contexts']]); G = torch.zeros(N, V); [G[i].__setitem__(l, 1.) for i, (_, l) in enumerate(m['contexts'])]
E = torch.nn.Parameter(torch.randn(V + 1, e)); W = [torch.nn.Parameter(torch.randn(n[l], n[l + 1], 3) + torch.tensor([3.2 if n[l] > 12 else 2.4, 0, 0])) for l in range(len(n) - 1)]; opt = torch.optim.Adam([E] + W, o.lr)
at = []; [at.extend([l, n[l] - p['w'] + j] for j in range(p['w'])) for l, p in enumerate(P)]
def forward(tau, hard, noise):
    b = torch.sigmoid(E / tau); b = b + ((b > .5).float() - b).detach() if hard else b; x = torch.cat([b[C[:, int(s)]] for s in P[0]['slots']], 1); vals = [x]
    for w in W:
        g = -torch.log(-torch.log(torch.rand_like(w) + 1e-9) + 1e-9) * noise; q = torch.softmax((w + g) / tau, -1)
        if hard: q = q + (torch.nn.functional.one_hot(q.argmax(-1), 3).float() - q).detach()
        # chance that nothing blocks = product over the crossings; a floor keeps a gradient alive when one crossing blocks for sure
        t = x[:, :, None] * q[None, ..., 1] + (1 - x)[:, :, None] * q[None, ..., 2]; x = torch.exp(torch.log1p(-t.clamp(0, 1) * (1 - 1e-3)).sum(1)); vals.append(x)
    return torch.stack([vals[l][:, j] for l, j in at], 1)
t0 = time.process_time(); best = 1e9; it = 0; keep = None
while (u := (time.process_time() - t0) / o.seconds) < 1:
    tau = 1.0 * (0.25 ** u); f = forward(tau, False, 1 - u).clamp(1e-6, 1 - 1e-6); loss = -(G * f.log() + (1 - G) * (1 - f).log()).sum(1).mean(); opt.zero_grad(); loss.backward(); torch.nn.utils.clip_grad_norm_([E] + W, 5.); opt.step(); it += 1
    if it % 20 == 0 or u > .98:
        with torch.no_grad(): f = forward(.05, True, 0) > .5; bad = int((f != (G > 0)).sum()); stuck = int(((f & (G > 0)).sum(1) == 0).sum())
        if bad + stuck < best: best = bad + stuck; keep = dict(P=P, e=e, E=(E > 0).int().tolist(), at=at, W=[w.argmax(-1).tolist() for w in W])
r, q = d.run(m, P, e, 1, 0, start=keep); out = dict(shape=o.shape, seed=o.seed, steps=it, best=best, wrong=r['wrong'], stuck=r['stuck'], missed=r['missed'], loss=round(loss.item(), 3))
if o.cool: r, q = d.run(m, P, e, o.seed, o.cool, .3, .05, start=keep); out['cooled'] = r['wrong'] + r['stuck'] + r['missed']
print(json.dumps(out), flush=True)
if o.log: open(o.log, 'a').write(json.dumps(out) + '\n')
