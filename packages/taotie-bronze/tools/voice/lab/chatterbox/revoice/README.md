# Re-voicing Dia's YI through Chatterbox (cold open 07)

Source: Dia's six YI picks in `podcast/clips/07-cold-open-mixed/takes/yi/picks.json` (read-only).
Output: `podcast/clips/07-cold-open-mixed/takes/yi-cbx-<method>/L<ii>__t<n>.wav` + `picks.json`.
Everything runs from the cached `ResembleAI/chatterbox` (VC + 0.5B TTS) and
`ResembleAI/chatterbox-turbo` (Turbo) weights. Nothing is downloaded.

| folder | method |
|---|---|
| `yi-cbx-vc-emma` | voice conversion → Kokoro bf_emma clip (Dia's prompt voice) |
| `yi-cbx-vc-dia` | voice conversion → Dia's own YI (`refs/yi-dia.wav`) |
| `yi-cbx-vc-isabella` | voice conversion → show cast Kokoro bf_isabella (`../refs/yi-isabella.wav`) |
| `yi-cbx-clone` | Chatterbox 0.5B TTS cloned from `refs/yi-dia.wav` |
| `yi-cbx-turbo-clone` | Chatterbox-Turbo TTS cloned from `refs/yi-dia.wav`, `[laugh]`/`[chuckle]` on line 4 |

```bash
cd tools/voice/lab/chatterbox/revoice
export HF_HUB_OFFLINE=1
sh make_refs.sh                                    # refs/yi-dia.wav = L04 + L01 + L08 picks (12.4 s)
python3 plan.py                                    # work/*.json job lists
../.venv/bin/python vc.py work/vc.json             # one process: S3Gen decoder only
../.venv/bin/python tts.py work/clone-original.json
../.venv/bin/python tts.py work/clone-turbo.json   # one Chatterbox variant per process
T=../../../../../podcast/clips/07-cold-open-mixed/takes
../.venv/bin/python ve.py work/emb.json $T/yi-cbx-*/*.wav $T/yi/L*.wav \
    ../../../../../podcast/review/auditions/yi-line--bf_emma--raw.wav refs/yi-dia.wav ../refs/yi-isabella.wav
python3 items.py                                   # work/items.json
../../../.venv/bin/python measure.py work/items.json work/metrics.json --emb work/emb.json
../../../.venv/bin/python picks.py
```

How the VC works: the S3 tokenizer turns the Dia take into 25 Hz speech tokens. The S3Gen flow
decoder and the HiFT vocoder then resynthesise those tokens in the target's timbre. The output is
time-locked to the source: the source is padded to whole 40 ms tokens and the output is cut back
to the source length, so durations match exactly. In the probe (L01/L04), CFM steps 5/10/20,
`cfg_rate` 0.3/0.7/1.0 and Turbo's mean-flow decoder all landed within about 0.03 F0 correlation
and about 0.01 speaker similarity of each other, so we kept the defaults (10 steps, cfg 0.7).
Takes t1 and t2 use seeds 0 and 1; t3 uses cfg 1.0.

`measure.py` documents every metric (WER with name homophones, F0 contour correlation,
0–12 kHz band quality proxies, noise floor in pauses, flatness, HNR, VoiceEncoder similarity,
laugh pulses). `picks.py` documents the pick rule.
