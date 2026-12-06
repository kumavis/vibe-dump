# Chatterbox (Resemble AI) — voice lab

Two variants of Resemble AI's Chatterbox, run locally with PyTorch on Apple-Silicon MPS:

| variant | model | expressive controls |
|---|---|---|
| `original` | Chatterbox 0.5B (Llama T3 + S3Gen flow decoder) | `exaggeration`, `cfg_weight`, temperature, min_p/top_p. No tags. |
| `turbo` | Chatterbox-Turbo 350M (GPT-2 T3 + 2-step mean-flow decoder) | **inline tags** (`[laugh]` `[chuckle]` `[sigh]` `[clear throat]` `[angry]` `[sarcastic]` `[advertisement]` …), temperature/top_p/top_k. Ignores exaggeration and CFG. |

MIT licence. Every output carries Resemble's inaudible Perth watermark. Upstream says the
project has been retired research since Aug 2026, so expect no more fixes. Samples, manifest
and metrics are in `podcast/review/voices/chatterbox/`.

## Install (what was actually done)

```bash
cd packages/taotie-bronze/tools/voice/lab/chatterbox
uv venv --python 3.11 .venv
export VIRTUAL_ENV=$PWD/.venv
# --no-deps: skips gradio, pykakasi and spacy-pkuseg (demo UI / multilingual only)
uv pip install --no-deps chatterbox-tts==0.1.7
uv pip install "numpy<2" librosa==0.11.0 s3tokenizer torch==2.6.0 torchaudio==2.6.0 \
  transformers==5.2.0 diffusers==0.29.0 "resemble-perth>=1.0.0" conformer==0.3.2 \
  safetensors==0.5.3 pyloudnorm omegaconf soundfile scipy "setuptools<81"
```

`setuptools<81` is needed because `resemble-perth` imports `pkg_resources`. Without it, the
watermarker is silently `None` and `ChatterboxTTS()` crashes.

Weights go to the default HF cache (`~/.cache/huggingface/hub`). `synth.fetch()` pulls only
the files each variant needs (2.13 GB + 2.99 GB). The venv takes 0.98 GB, so the total is about 6.1 GB:

- `ResembleAI/chatterbox`: `ve.safetensors`, `t3_cfg.pt`, `s3gen.safetensors`, `tokenizer.json`, `conds.pt`.
  `t3_cfg.pt` is fp16 (1.06 GB). We checked it tensor by tensor against the 2.1 GB fp32
  `t3_cfg.safetensors` that upstream `from_pretrained()` downloads, and it is bit-identical, so the fp32
  file was never downloaded.
- `ResembleAI/chatterbox-turbo`: `t3_turbo_v1.safetensors`, `s3gen_meanflow.safetensors`, `ve.safetensors`,
  `conds.pt`, tokenizer files. We skipped the repo's unused 1 GB `s3gen.safetensors`, which upstream's
  `snapshot_download` would have pulled.

To remove them later: `rm -rf ~/.cache/huggingface/hub/models--ResembleAI--chatterbox*` (the blobs are
shared under `~/.cache/huggingface/hub/blobs/`; `huggingface-cli delete-cache` handles that cleanly).

## Run

```bash
export HF_HUB_OFFLINE=1
# one line
.venv/bin/python synth.py --variant original --voice ding -x 0.7 --cfg 0.3 --seed 3 -o out.wav \
    "And I am Ding. Meat side. Cast for Mother Woo... by her own son."
.venv/bin/python synth.py --variant turbo --voice yi --seed 2 -o out.wav \
    "Thirteen thousand! [laugh] The generals still cry into me about it."

# the full audition (one variant per process; ASR only after synthesis has exited)
python3 plan.py > jobs.json
O=../../../../podcast/review/voices/chatterbox
.venv/bin/python render.py jobs.json $O --variant original
.venv/bin/python render.py jobs.json $O --variant turbo
.venv/bin/python stitch.py $O                 # x1/x2 from single turns
../../.venv/bin/python analyze.py $O          # Parakeet WER, F0, loudness, pauses (production venv)
../../.venv/bin/python manifest.py $O         # flags + picks -> manifest.json (text from meta.json)
```

`synth.Engine(variant).generate(text, voice, seed, **settings) -> (float32, 24000)` is the
engine API to wire into `tools/voice`. `synth.finish()` trims the silence and peak-normalises
the output to −3 dBFS. `Engine.speaker_sim()` checks for identity drift: it uses Chatterbox's
own voice encoder to compute the cosine similarity between the output and the conditioning voice.

Voices (`VOICES` in `synth.py`): `ding` and `yi` clone our Kokoro cast clips
(`refs/ding-lewis.wav` is `CAST-ding--bm_lewis--dry` plus a raw bm_lewis line;
`refs/yi-isabella.wav` is `CAST-yi--bf_isabella--dry` plus a raw line). The second
candidates are `ding-george` and `yi-emma`, cloned from other Kokoro voices. `default` is
the model's built-in voice. Turbo needs a reference clip longer than 5 s.

Speed on this machine, with other jobs sharing the GPU: RTF is about 1.4–2 for both variants;
Turbo at its best is about 0.75. Load takes about 11 s. Peak memory is 13.5 GB for the original
model (partly our fp16→fp32 load copy) and 5.9 GB for Turbo.

## What I learned about directing it

- **Exaggeration is the only strong knob on the original model, and it is also a pitch knob.**
  At 0.25–0.5 the clone sounds like the reference. At 0.7–0.9 the line gets livelier and stays
  in voice. At 1.2–1.4 you get shouting and urgency, but DING's median F0 jumps from about 90 Hz
  to 150–230 Hz and voice similarity drops to about 0.80. At 2.0 the model is unstable:
  hallucinated tail words ("go", "yay"), repeated words ("Fixed, fixed") and squeaky pitch
  (YI reaches 300–400 Hz). Use 1.3 at most. For DING it is better to stay at 0.5–0.9 and get
  the anger from punctuation.
- **cfg_weight barely changed pace or pitch on these short lines** (0.15 / 0.5 / 0.8 were within
  seed noise). The upstream tip ("cfg 0.3 for dramatic speech") does no harm, but it is not a
  speed control. There is no speed parameter at all: pace comes from the reference clip and from
  punctuation. `...` inside a line gives a real pause; a leading `...` does nothing.
- **Very short lines are risky on the original model.** On 2–3 word turns it sometimes adds a
  vocal sound or syllable before or after the line ("And so are you", "Hugh. So are you",
  "…answer back, I"). Re-roll the seed; it took 4 seeds for "So are you."
- **Turbo's paralinguistic tags really render**: `[laugh]`, `[chuckle]`, `[sigh]` and
  `[clear throat]` all produce audible events. The ASR transcribes them as "Ha", "Huh" and "Hm",
  and `[laugh]` lengthens y3 by about 1 s. The style tags (`[angry]`, `[sarcastic]`,
  `[advertisement]`, `[dramatic]`) are subtle, with no consistent measurable effect. Turbo also
  sounds more relaxed and conversational, and keeps identity slightly better (similarity 0.88–0.90).
- **Artefact to watch for:** an occasional loud 100–150 ms burst after the last word (y6, seed 3).
  `analyze.py` reports `tail_db`, and a burst scan caught this case; it was re-rolled.
- **Objective result versus Kokoro** (same analyser; F0 std in semitones over the take):
  DING Kokoro 3.9 vs Chatterbox 2.8–3.3; YI Kokoro 2.2 vs Chatterbox 2.0 restrained, 2.6 directed,
  3.6 pushed. Loudness dynamic range is similar (24–29 dB). So the gain is in naturalness and in
  the non-verbal sounds, not in bigger pitch excursions.

## Files

`synth.py` (engine and CLI), `plan.py` (audition job list and re-roll seeds), `render.py` (batch
renderer), `stitch.py` (dialogues), `analyze.py` (objective checks), `manifest.py` with `meta.json`
(the manifest), `refs/` (reference clips made from our Kokoro cast), `kokoro-baseline.jsonl`
(the Kokoro lines measured with the same analyser).
