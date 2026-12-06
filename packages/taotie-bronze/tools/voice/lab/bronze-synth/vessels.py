"""Acoustic models of the two vessels, derived from their geometry (no measured recordings).

Run `python vessels.py` to print the derived modes.

Physics used (deliberately literal, then tamed for dialogue):
  * Wall flexural modes: each wall is a simply-supported thin plate,
        f_mn = (pi/2) * sqrt(D / (rho h)) * ((m/a)^2 + (n/b)^2),   D = E h^3 / (12 (1 - nu^2))
    -> an INHARMONIC series (sum of squares, not integer multiples). Real walls are coupled at the
    corners and unevenly cast, so every mode gets a fixed pseudo-random detune (+-2 %) and is split
    into a close DOUBLET (slow beating, like a real bell's degenerate pairs).
  * Damping: modal loss factor eta -> T60 = 2.2 / (eta f). eta rises gently with frequency
    (eta = eta0 (f/f_ref)^0.4), so low modes ring long and high modes die fast, as in bronze.
  * Air cavity: rectangular box, rigid walls/floor; the DING's top is open (pressure-release),
    so the vertical modes are odd quarter-waves (with a flanged end correction). The YI is a
    closed box when the lid is down and an open-top box when it lifts. Cavity modes are FIXED
    formants: they do not follow the speaker's pitch.
  * Two-tone strike (bianzhong): a strike at the wall centre excites odd-odd modes; a strike off
    centre excites a different subset. Syllables alternate strike positions -> two tone colours.
"""
import numpy as np

C_AIR = 343.0


def plate_modes(a, b, h, E=95e9, rho=8900.0, nu=0.34, fmax=8000.0, mmax=14):
    D = E * h ** 3 / (12 * (1 - nu ** 2))
    k = (np.pi / 2) * np.sqrt(D / (rho * h))
    out = []
    for m in range(1, mmax + 1):
        for n in range(1, mmax + 1):
            f = k * ((m / a) ** 2 + (n / b) ** 2)
            if f <= fmax:
                out.append((f, m, n))
    return out


def box_air_modes(Lx, Ly, Lz, open_top, end_corr=0.0, fmax=3000.0, nmax=6):
    out = []
    for l in range(nmax):
        for m in range(nmax):
            for n in range(nmax):
                if open_top:   # vertical: odd quarter-waves of the effective depth
                    kz = (2 * n + 1) / (4 * (Lz + end_corr))
                else:
                    kz = n / (2 * Lz)
                f = C_AIR * np.sqrt((l / (2 * Lx)) ** 2 + (m / (2 * Ly)) ** 2 + kz ** 2)
                if 0 < f <= fmax:
                    out.append((f, (l, m, n)))
    return sorted(out)


def _eq_radius(a, b):
    return np.sqrt(a * b / np.pi)


def _modal_bank(walls, h, eta0, f_ref, seed, fmax, split):
    """walls: list of (a, b, weight). Returns dict of arrays: f, t60, amp, posA, posB."""
    rng = np.random.default_rng(seed)
    f, amp, wa, wb, mn = [], [], [], [], []
    for (a, b, w) in walls:
        for (fm, m, n) in plate_modes(a, b, h, fmax=fmax):
            det = 1 + rng.uniform(-0.02, 0.02)
            # strike A at the wall centre (0.5, 0.5); strike B off centre (0.27, 0.62)
            sa = abs(np.sin(m * np.pi * 0.5) * np.sin(n * np.pi * 0.5))
            sb = abs(np.sin(m * np.pi * 0.27) * np.sin(n * np.pi * 0.62))
            base = w * (fm / 300.0) ** -0.5 * rng.uniform(0.6, 1.0)
            for s in (1 - split / 2, 1 + split / 2):           # degenerate doublet
                f.append(fm * det * s)
                amp.append(base)
                wa.append(sa)
                wb.append(sb)
                mn.append((m, n))
    f = np.array(f)
    eta = eta0 * (f / f_ref) ** 0.4
    t60 = 2.2 / (eta * f)
    o = np.argsort(f)
    return {'f': f[o], 't60': t60[o], 'amp': np.array(amp)[o], 'posA': np.array(wa)[o],
            'posB': np.array(wb)[o]}


def ding():
    # Houmuwu fangding: mouth 1.10 x 0.79 m, walls ~0.60 m tall, 4-6 cm thick leaded tin bronze.
    a, b, depth, h = 1.10, 0.79, 0.60, 0.05
    walls = [(a, depth, 1.0), (b, depth, 0.9), (a, b, 0.6)]   # long walls, short walls, floor
    # Lead makes it a dead-ish bronze: eta ~3e-3 at 300 Hz -> T60 ~2.4 s for the lowest wall modes.
    modes = _modal_bank(walls, h, eta0=3e-3, f_ref=300.0, seed=832, fmax=7000.0, split=0.004)
    ec = 0.82 * _eq_radius(a, b) * 0.5          # half-flanged open top
    air = box_air_modes(a, b, depth, open_top=True, end_corr=ec, fmax=700.0)
    # cavity formants: the lowest distinct air modes; Q from radiation through the huge open mouth
    cav = _merge([m[0] for m in air], 0.06)[:7]
    cavity = [(f, 7.0 + 0.01 * f, -1.5 * i) for i, f in enumerate(cav)]
    return {'name': 'ding', 'modes': modes, 'cavity': cavity, 'cavity_closed': None,
            'air': air, 'hammer_ms': 1.6, 'f0_range': (45, 260), 'pulse_t60': 0.08,
            'stiff_hz': 1500.0, 'tierce': 1.19, 'tail': 1.4, 'ring_cap': 2.2,
            'min_strike_gap': 0.16, 'geometry': dict(a=a, b=b, depth=depth, h=h, end_corr=round(ec, 3))}


def yi():
    # Met fangyi: body 152 x 114 mm, 162 mm to the rim, hipped lid +60 mm, walls ~3 mm.
    a, b, depth, lid, h = 0.152, 0.114, 0.162, 0.060, 0.003
    walls = [(a, depth, 1.0), (b, depth, 0.9), (a, b, 0.4), (a, lid * 1.4, 0.5)]  # + roof panels
    # Thin, lightly leaded walls, but the loose lid and the hand damp it: eta ~6e-3 at 1 kHz.
    modes = _modal_bank(walls, h, eta0=6e-3, f_ref=1000.0, seed=254, fmax=9000.0, split=0.006)
    # lid DOWN: closed box (roof adds ~half the lid height of air)
    closed = box_air_modes(a, b, depth + lid * 0.5, open_top=False, fmax=3200.0)
    # lid UP: open-top box, flanged end correction
    ec = 0.6 * _eq_radius(a, b)
    opened = box_air_modes(a, b, depth, open_top=True, end_corr=ec, fmax=3200.0)
    cav_open = [(f, 6.0, -1.5 * i) for i, f in enumerate(_merge([m[0] for m in opened], 0.06)[:6])]
    cav_closed = [(f, 11.0, -1.2 * i) for i, f in enumerate(_merge([m[0] for m in closed], 0.06)[:6])]
    return {'name': 'yi', 'modes': modes, 'cavity': cav_open, 'cavity_closed': cav_closed,
            'air': opened, 'air_closed': closed, 'hammer_ms': 0.35, 'f0_range': (110, 600),
            'pulse_t60': 0.03, 'stiff_hz': 2500.0, 'tierce': 1.19, 'tail': 0.5, 'ring_cap': 0.45,
            'min_strike_gap': 0.1, 'geometry': dict(a=a, b=b, depth=depth, lid=lid, h=h, end_corr=round(ec, 3))}


def _merge(freqs, rel):
    """Collapse modes closer than `rel` (fractional) into one formant (their mean)."""
    out = []
    for f in sorted(freqs):
        if out and f / out[-1][-1] - 1 < rel:
            out[-1].append(f)
        else:
            out.append([f])
    return [float(np.mean(g)) for g in out]


VESSELS = {'ding': ding, 'yi': yi}


def get(name):
    return VESSELS[name]()


if __name__ == '__main__':
    for n in VESSELS:
        v = get(n)
        m = v['modes']
        print(f'== {n}  geometry {v["geometry"]}')
        print(f'  wall modes: {len(m["f"])} (incl. doublets), {m["f"][0]:.0f}..{m["f"][-1]:.0f} Hz')
        print('  lowest 12:', ' '.join(f'{f:.0f}' for f in m['f'][:24:2]))
        print('  T60 @ lowest / ~1k / ~4k:',
              *(f'{m["t60"][np.argmin(abs(m["f"] - q))]:.2f}s' for q in (m['f'][0], 1000, 4000)))
        print('  cavity formants (Hz, Q, dB):', [(round(f), q, g) for f, q, g in v['cavity']])
        if v['cavity_closed']:
            print('  cavity lid-closed:', [(round(f), q, g) for f, q, g in v['cavity_closed']])
