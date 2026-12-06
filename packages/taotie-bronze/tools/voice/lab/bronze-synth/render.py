#!/usr/bin/env python3
"""Render the bronze-synth audition set + objective checks + manifest.

  python make_inputs.py      # once: dry Kokoro takes of every line/turn -> models/inputs/
  python render.py           # all designs -> podcast/review/voices/bronze-synth/ + manifest.json
"""
import json
import os
import resource
import sys
import time

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bronze  # noqa: E402
import metrics  # noqa: E402
sys.path.insert(0, metrics.VOICE)
import dsp  # noqa: E402

PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
IN = os.path.join(HERE, 'models', 'inputs')
OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'bronze-synth')
SR = bronze.SR

# the setting each design is auditioned at (all 12 lines) — chosen from the noisy-ASR cliff sweep
SHOW = {'vocoder': 0.7, 'formant': 1.0, 'physical': 1.0, 'hybrid': 0.6}
TOP2 = ['hybrid', 'vocoder']
SWEEP = [0.3, 0.6, 1.0]
SWEEP_LINES = ['d1', 'd4', 'y1', 'y3']
# dialogue timing: gap (s) BEFORE each turn after the first (negative = talk over)
GAPS = {'x1': [0.35, 0.9], 'x2': [-0.12, -0.1, -0.15, 0.85]}


def noisy(y, snr=10, seed=3):
    y = np.asarray(y, dtype=np.float64)
    n = dsp.pink(len(y), seed=seed)
    return (y + n * np.sqrt(np.mean(y ** 2)) * 10 ** (-snr / 20)).astype(np.float32)


def finish(y):
    """Trim leading silence and the inaudible end of the tail (-60 dB), peak-normalise to -3 dBFS."""
    y = np.asarray(y, dtype=np.float64)
    a = np.abs(y)
    thr = a.max() * 10 ** (-60 / 20)
    on = np.where(a > thr)[0]
    y = y[max(0, on[0] - 240):on[-1] + 240] if len(on) else y
    f = 96
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    return (y * (10 ** (-3 / 20)) / (np.abs(y).max() + 1e-12)).astype(np.float32)


def pick_and_flag(samples):
    """Per line: the first take, in preference order, that ASR gets right clean (WER <= 0.1) and keeps
    WER <= 0.34 with pink noise at +10 dB SNR; else the most robust bronze take."""
    pref = [('hybrid', SHOW['hybrid']), ('vocoder', SHOW['vocoder']), ('physical', 1.0)]
    for s in samples:
        s['pick'] = False
        s.pop('flag', None)
        if s['wer'] > 0.3:
            s['flag'] = 'ASR fails on the clean take - not intelligible enough for dialogue'
    for lid in dict.fromkeys(s['line'] for s in samples):
        cands = [s for s in samples if s['line'] == lid]
        chosen = None
        for d, a in pref:
            for s in cands:
                if s['voice'] == f'{d}-a{a}' and s['wer'] <= 0.1 and s['wer_snr10'] <= 0.34:
                    chosen = s
                    break
            if chosen:
                break
        if chosen is None:
            bz = [s for s in cands if s['voice'] != 'kokoro-dry']
            chosen = min(bz, key=lambda s: (s['wer'], s['wer_snr10']))
        chosen['pick'] = True


def rescore():
    """Recompute WERs from the stored transcripts (reference = the text actually sent)."""
    p = os.path.join(HERE, 'models', 'render.json')
    r = json.load(open(p))
    for s in r['samples']:
        ref = s['sent'].replace(' / ', ' ')
        s['wer'] = round(metrics.wer(ref, s['asr']), 3)
        s['wer_snr10'] = round(metrics.wer(ref, s['asr_snr10']), 3)
    pick_and_flag(r['samples'])
    json.dump(r, open(p, 'w'), indent=1)


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(os.path.join(OUT, 'spectrograms'), exist_ok=True)
    meta = json.load(open(os.path.join(IN, 'inputs.json')))
    L = json.load(open(os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')))
    lines = {ln['id']: ln for ln in L['lines']}
    samples = []
    compute = audio = 0.0

    def emit(fname, y, ref, lid, spk, voice, variant, settings, sent, dry=None, n_speech=None, dt=None):
        nonlocal compute, audio
        lufs_pre = round(bronze.lufs(y), 1)
        z = finish(y)
        sf.write(os.path.join(OUT, fname), z, SR, subtype='PCM_24')
        r = metrics.check(z, ref)
        # ring measures on the untrimmed tool output (same time base as the dry input)
        yy = np.asarray(y, dtype=np.float64)
        if dry is not None:
            r['gap_dry_db'], r['gap_out_db'] = metrics.gap_ring(np.asarray(dry, dtype=np.float64), yy)
        if n_speech is not None:
            r['tail_t60'] = metrics.tail_t60(yy, n_speech)
        hn = metrics.engines.asr(noisy(z), SR)
        s = {'file': fname, 'line': lid, 'speaker': spk, 'voice': voice, 'variant': variant,
             'settings': settings, 'sent': sent, 'seconds': r['seconds'], 'wer': r['wer'],
             'wer_snr10': round(metrics.wer(ref, hn), 3), 'f0_hz': r['f0_hz'], 'f0_std_st': r['f0_std_st'],
             'loud_range_db': r['loud_range_db'], 'lufs_tool_out': lufs_pre, 'crest_db': r['crest_db'],
             'peak_prom_db': r['peak_prom_db'], 'peak_prom_hz': r['peak_prom_hz'], 'hf13k_db': r['hf13k_db'],
             'gap_dry_db': r.get('gap_dry_db'), 'gap_out_db': r.get('gap_out_db'),
             'tail_t60_s': r.get('tail_t60'), 'asr': r['asr'], 'asr_snr10': hn, 'pick': False}
        if dt is not None:
            s['rtf'] = round(dt / (len(y) / SR), 3)
            compute += dt
            audio += len(y) / SR
        samples.append(s)
        print(f'{fname:34} wer {s["wer"]:.2f} n10 {s["wer_snr10"]:.2f} gap {s["gap_dry_db"]}->{s["gap_out_db"]} '
              f'pk {s["peak_prom_db"]} T60 {s["tail_t60_s"]}', flush=True)
        return s

    def run(design, amount, x, spk, **kw):
        t = time.time()
        y, _ = bronze.process(x, spk, design, amount, **kw)
        return y, time.time() - t

    # ---- single lines
    for lid, ln in lines.items():
        spk = ln['speaker']
        x = bronze.load(os.path.join(IN, f'{lid}.wav'))
        info = meta[lid]
        kok = {'engine': 'kokoro-en-v0_19', 'voice': info['voice'], 'speed': info['speed'], 'pitch_st': info['pitch']}
        emit(f'{lid}__kokoro-dry__t1.wav', x, ln['say'], lid, spk, 'kokoro-dry', 'dry input (amount 0)',
             kok, ln['say'], dry=x)
        todo = [(d, a, 'show') for d, a in SHOW.items()]
        if lid in SWEEP_LINES:
            todo += [(d, a, 'sweep') for d in TOP2 for a in SWEEP if abs(a - SHOW[d]) > 1e-6]
        for d, a, why in todo:
            y, dt = run(d, a, x, spk)
            st = {'design': d, 'amount': a, 'vessel': spk, 'input': kok}
            emit(f'{lid}__{d}-a{a}__t1.wav', y, ln['say'], lid, spk, f'{d}-a{a}',
                 f'{d} ({why})', st, ln['say'], dry=x, n_speech=len(x), dt=dt)
        if spk == 'yi' and lid in SWEEP_LINES:   # the lid flap, A/B
            y, dt = run('hybrid', SHOW['hybrid'], x, spk, lid=False)
            emit(f'{lid}__hybrid-a{SHOW["hybrid"]}-nolid__t1.wav', y, ln['say'], lid, spk,
                 f'hybrid-a{SHOW["hybrid"]}-nolid', 'hybrid, lid timbre off (A/B)',
                 {'design': 'hybrid', 'amount': SHOW['hybrid'], 'lid': False}, ln['say'], dry=x,
                 n_speech=len(x), dt=dt)

    # ---- dialogues: each turn processed alone (its ring tail overlaps the next turn), then stitched
    for dlg in L['dialogues']:
        did = dlg['id']
        ref = ' '.join(t['text'] for t in dlg['turns'])
        for design, amount in [('dry', 0.0)] + [(d, SHOW[d]) for d in TOP2]:
            pos = 0
            parts = []
            t0 = time.time()
            for i, turn in enumerate(dlg['turns']):
                x = bronze.load(os.path.join(IN, f'{did}-{i}.wav'))
                if design == 'dry':
                    y = x
                else:
                    y, _ = bronze.process(x, turn['speaker'], design, amount)
                if i:
                    pos = max(0, pos + int(GAPS[did][i - 1] * SR))
                parts.append((pos, y))
                pos += len(x)          # next turn is timed from the end of the SPEECH, not the ring
            dt = time.time() - t0
            mix = np.zeros(max(p + len(y) for p, y in parts))
            for p, y in parts:
                mix[p:p + len(y)] += y
            name = 'kokoro-dry' if design == 'dry' else f'{design}-a{amount}'
            emit(f'{did}__{name}__t1.wav', mix, ref, did, 'both', name,
                 'dialogue, stitched' + (' (dry input)' if design == 'dry' else ''),
                 {'design': design, 'amount': amount, 'gaps_s': GAPS[did]},
                 ' / '.join(t['text'] for t in dlg['turns']), dt=None if design == 'dry' else dt)

    pick_and_flag(samples)

    peak_ram = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e9   # bytes on macOS
    summary = {'rtf': round(compute / max(audio, 1e-9), 3), 'peak_ram_gb': round(peak_ram, 2)}
    json.dump({'samples': samples, 'summary': summary}, open(os.path.join(HERE, 'models', 'render.json'), 'w'),
              indent=1)
    print(summary)


if __name__ == '__main__':
    rescore() if '--rescore' in sys.argv else main()
