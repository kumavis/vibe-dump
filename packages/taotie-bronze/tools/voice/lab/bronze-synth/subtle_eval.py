#!/usr/bin/env python3
"""Measure the subtle-ring candidates on DING's scene lines (07-cold-open-mixed 3/5/7/9) + audition d1.

  python scene_inputs.py         # dry scene lines -> models/scene/
  python subtle_eval.py [--ladder]   # table -> models/subtle_eval.json; --ladder writes line-5 renders
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import welch

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bronze  # noqa: E402
import metrics  # noqa: E402
from render import noisy  # noqa: E402

SR = bronze.SR
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
LADDER = os.path.join(PKG, 'podcast', 'review', 'voices', 'bronze-synth', 'subtle')

# (name, design, amount, opt) — recipe R1 = "less hybrid", recipe R2 = presets (dry voice + ring)
VARIANTS = [('dry', None, 0, None),
            ('hybrid-0.6', 'hybrid', 0.6, None),
            ('R1 hybrid-0.4', 'hybrid', 0.4, None),
            ('R1 hybrid-0.25', 'hybrid', 0.25, None),
            ('R1 hybrid-0.15', 'hybrid', 0.15, None),
            ('R1b physical-0.3', 'physical', 0.3, None),
            ('whisper', 'whisper', 0, None),
            ('subtle', 'subtle', 0, None),
            ('light', 'light', 0, None)]


def frames_db(x, hop=480):
    n = len(x) // hop
    e = (x[:n * hop].reshape(n, hop) ** 2).mean(1)
    return 10 * np.log10(e + 1e-14)


def ring_layer(x, design, amount, opt):
    """The ring layer alone, as process() builds it (before the final ~0 dB loudness trim)."""
    ring = 1.0
    if design in bronze.PRESET_NAMES:
        design, amount, ring, opt = bronze.resolve_preset('ding', design, 1.0, opt)
    if design not in ('physical', 'hybrid', 'ring'):
        return None
    v = bronze.vessels.get('ding')
    xp = np.concatenate([x, np.zeros(int((opt or {}).get('tail', v['tail']) * SR))])
    return bronze.body_ring(xp, v, amount, ring, opt=opt)[0]


def measure(x, y, ref, layer=None):
    x = np.asarray(x, dtype=np.float64)
    y = np.asarray(y, dtype=np.float64)
    n = len(x)
    xp = np.concatenate([x, np.zeros(max(0, len(y) - n))])
    hyp = metrics.engines.asr(y.astype(np.float32), SR)
    hn = metrics.engines.asr(noisy(y), SR)
    hop = 480  # 10 ms
    Lx = frames_db(xp, hop)
    ref95 = np.percentile(Lx[:n // hop], 95)
    speech = Lx > ref95 - 30
    # residual: what the processing added/changed, after the best gain match on the voice
    g = float(np.dot(y[:n], x) / (np.dot(x, x) + 1e-12))
    r = y - g * xp
    Er = frames_db(r, hop)
    Ey = frames_db(y, hop)
    m = min(len(Er), len(speech))
    sp = speech[:m]
    in_speech = 10 * np.log10(np.mean(10 ** (Er[:m][sp] / 10)) / np.mean(10 ** (Lx[:m][sp] / 10)))
    # phrase ends: speech frame followed by >= 200 ms of non-speech (or the end of the line)
    ends = [i + 1 for i in range(m - 1) if sp[i] and not sp[i + 1:i + 21].any()]
    post = []
    for e in ends:
        w = slice(e, min(e + 30, len(Ey)))           # 300 ms after the phrase
        if w.stop > w.start:
            post.append(10 * np.log10(np.mean(10 ** (Ey[w] / 10))) - ref95)
    post_dry = []
    for e in ends:
        w = slice(e, min(e + 30, len(Lx)))
        if w.stop > w.start:
            post_dry.append(10 * np.log10(np.mean(10 ** (Lx[w] / 10)) + 1e-14) - ref95)
    # the ring layer alone: level during speech and in the 300 ms after each phrase (re speech p95)
    ring_sp = ring_post = None
    if layer is not None:
        El = frames_db(layer, hop)
        k = min(len(El), m)
        ring_sp = 10 * np.log10(np.mean(10 ** (El[:k][sp[:k]] / 10)) / np.mean(10 ** (Lx[:k][sp[:k]] / 10)))
        rp = []
        for e in ends:
            w = [j for j in range(e, min(e + 30, len(El))) if j >= len(sp) or not sp[j]]
            if w:
                rp.append(10 * np.log10(np.mean(10 ** (El[w] / 10))) - ref95)
        ring_post = float(np.mean(rp)) if rp else None
    # articulation band: LTAS over speech frames, 2-6 kHz, level-aligned
    idx = np.concatenate([np.arange(i * hop, (i + 1) * hop) for i in np.where(sp)[0]])
    f, Px = welch(xp[idx], SR, nperseg=2048)
    _, Py = welch(y[idx], SR, nperseg=2048)
    d = 10 * np.log10(Py + 1e-20) - 10 * np.log10(Px + 1e-20)
    band = (f >= 2000) & (f <= 6000)
    lo = (f >= 100) & (f < 2000)
    t60 = metrics.tail_t60(y, n, bands=((0, 800), (800, 2000)))
    pk = metrics.peakiness(y)[0] - metrics.peakiness(xp)[0]
    return {'wer': round(metrics.wer(ref, hyp), 3), 'wer_snr10': round(metrics.wer(ref, hn), 3),
            'voice_change_db': round(float(in_speech), 1),
            'ring_in_speech_db': None if ring_sp is None else round(float(ring_sp), 1),
            'ring_post300_db': None if ring_post is None else round(ring_post, 1),
            'post300_db': round(float(np.mean(post)), 1) if post else None,
            'post300_dry_db': round(float(np.mean(post_dry)), 1) if post_dry else None,
            'art_2_6k_abs_db': round(float(np.mean(np.abs(d[band] - np.mean(d[lo | band])))), 2),
            'art_2_6k_mean_db': round(float(np.mean(d[band]) - np.mean(d[lo])), 2),
            't60_lo': t60.get('0-800'), 't60_mid': t60.get('800-2000'),
            'peak_prom_vs_dry_db': round(pk, 1), 'lufs': round(bronze.lufs(y), 1), 'lufs_dry': round(bronze.lufs(x), 1),
            'seconds': round(len(y) / SR, 2), 'asr': hyp}


def main():
    scene = json.load(open(os.path.join(HERE, 'models', 'scene', 'scene.json')))
    L = json.load(open(os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')))
    d1 = next(l for l in L['lines'] if l['id'] == 'd1')
    srcs = [(f'scene-{k}', os.path.join(HERE, 'models', 'scene', f'{k}-ding.wav'), v['say']) for k, v in scene.items()]
    srcs.append(('d1', os.path.join(HERE, 'models', 'inputs', 'd1.wav'), d1['say']))
    ladder = '--ladder' in sys.argv
    if ladder:
        os.makedirs(LADDER, exist_ok=True)
    rows = []
    for sid, path, ref in srcs:
        x = bronze.load(path)
        for name, design, amount, opt in VARIANTS:
            if design is None:
                y = x.copy()
            else:
                y, _ = bronze.process(x, 'ding', design, amount, opt=opt)
            lay = None if design is None else ring_layer(x, design, amount, opt)
            r = {'line': sid, 'variant': name, **measure(x, y, ref, lay)}
            rows.append(r)
            print(f'{sid:9} {name:17} wer {r["wer"]:.2f}/{r["wer_snr10"]:.2f} vchg {r["voice_change_db"]:6.1f} ring {r["ring_in_speech_db"]}/{r["ring_post300_db"]} '
                  f'post300 {r["post300_db"]} (dry {r["post300_dry_db"]}) art {r["art_2_6k_abs_db"]:.2f}/'
                  f'{r["art_2_6k_mean_db"]:+.2f} T60 {r["t60_lo"]}/{r["t60_mid"]} lufs {r["lufs"]}', flush=True)
            if ladder and sid == 'scene-05' and name in ('dry', 'whisper', 'subtle', 'light', 'hybrid-0.6'):
                k = ['dry', 'whisper', 'subtle', 'light', 'hybrid-0.6'].index(name)
                fn = f'05-ding__{k}-{name.replace("-0.6", "-a0.6")}.wav'
                sf.write(os.path.join(LADDER, fn), y, SR, subtype='PCM_24')
    json.dump(rows, open(os.path.join(HERE, 'models', 'subtle_eval.json'), 'w'), indent=1)
    # mean per variant
    print('\nMEAN over', len(srcs), 'lines')
    keys = ['wer', 'wer_snr10', 'voice_change_db', 'ring_in_speech_db', 'ring_post300_db', 'post300_db', 'art_2_6k_abs_db', 'art_2_6k_mean_db',
            't60_lo', 't60_mid', 'peak_prom_vs_dry_db', 'lufs']
    for name, *_ in VARIANTS:
        rr = [r for r in rows if r['variant'] == name]
        out = []
        for k in keys:
            v = [r[k] for r in rr if r[k] is not None]
            out.append(f'{k}={np.mean(v):.2f}' if v else f'{k}=-')
        print(f'{name:17}', ' '.join(out))


if __name__ == '__main__':
    main()
