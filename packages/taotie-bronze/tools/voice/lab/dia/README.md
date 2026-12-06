# Dia lab — Nari Labs Dia 1.6B on Apple Silicon (MLX)

Candidate `dia` in the POUR DECISIONS voice bake-off. Samples + manifest:
`podcast/review/voices/dia/`.

## What runs here, and why this build

| | |
|---|---|
| Model | **Dia 1.6B** (Nari Labs, Apr 2025 checkpoint), fp16 MLX conversion `mlx-community/Dia-1.6B-fp16` |
| Codec | `mlx-community/descript-audio-codec-44khz` (DAC, 44.1 kHz) — downloaded by the loader |
| Runtime | `mlx-audio==0.6.5` (MLX / Metal), Python 3.12 venv in `.venv` |
| Disk | 3.22 GB weights + 0.31 GB codec in `~/.cache/huggingface/hub`, venv ~0.5 GB (mostly APFS clones of the uv cache) |

Alternatives checked and rejected (Nov 2026):
- **Dia-1.6B-0626** (the current upstream 1.x checkpoint) is only published as fp32 PyTorch
  (6.4 GB) — over the 5 GB budget, and there is no MLX conversion of it.
- **Dia2** (Nov 2025, 1B / 2B, Mimi codec, streaming) is newer, but its official runtime
  (`nari-labs/dia2`) is PyTorch + CUDA 12.8 with no MPS support listed; the weights are 4.3 GB (1B) /
  7.7 GB (2B) plus Mimi and a Whisper model for voice prefixes — over budget. The only Apple build,
  `mlx-community/Dia2-2B-bf16` (4.2 GB), targets a third-party **Swift** package, not mlx-audio.
- `mlx-community/Dia-1.6B-4bit` / `-6bit` are the same 3.22 GB as fp16 (not actually smaller).

## Install

```bash
cd tools/voice/lab/dia
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python "mlx-audio==0.6.5" soundfile scipy
# first run downloads mlx-community/Dia-1.6B-fp16 + mlx-community/descript-audio-codec-44khz
```

To delete later: `rm -rf ~/.cache/huggingface/hub/models--mlx-community--Dia-1.6B-fp16
~/.cache/huggingface/hub/models--mlx-community--descript-audio-codec-44khz tools/voice/lab/dia/.venv`

## Run

```bash
# one line, DING voice (cast prompt pair, DING = S1)
.venv/bin/python synth.py "[S1] Both halves are welcome to lift me. (chuckle)" --voice cast-pair --seed 7 -o out.wav
# one line, YI voice (reversed pair, YI = S1)
.venv/bin/python synth.py "[S1] Every one. I was the wine. (laughs)" --voice cast-pair-yd --seed 7 -o out.wav
# a dialogue in ONE native generation (DING = S1, YI = S2)
.venv/bin/python synth.py "[S1] Brother follows brother. Tradition is very heavy. [S2] So are you. [S1] Thank you." \
    --voice cast-pair --seed 21 -o x1.wav
```

Options: `--temp` (default 1.3), `--top-p` (0.95), `--cfg` (3.0), `--cfg-top-k` (35), `--seed`,
`--max-tokens` (86 tokens ≈ 1 s), `--raw` (skip trim/normalise), `--no-tail-tag`.
Output: mono 44.1 kHz WAV, trimmed, peak −3 dBFS. Python API: `synth.generate(text, voice, seed, ...)`
→ `(float32 audio, compute_seconds, full_prompt_text)`; `synth.finish(x)` trims/normalises.

Bake-off pipeline (one model process at a time; metrics run after it exits):

```bash
python3 make_jobs.py                           # -> work/jobs.json (50 takes)
.venv/bin/python render.py work/jobs.json      # renders missing takes into podcast/review/voices/dia/
../../.venv/bin/python measure.py --json work/jobs.json   # Parakeet WER, F0, loudness range, gaps
python3 write_manifest.py                      # -> podcast/review/voices/dia/manifest.json
```

`synth.py` calls mlx-audio's internal `Dia._generate` directly instead of `Dia.generate`, because the
public wrapper splits any script with more than four turns into separate generations (x2 has five)
and does not expose `cfg_scale`. It also caps MLX's buffer cache at 1 GB — without the cap a single
process grew to ~38 GB memory footprint on this 48 GB machine.

## Directing Dia — what we learned

See the `controls` paragraph in `podcast/review/voices/dia/manifest.json` for the summary; details:

- **Voice is not a parameter.** Without an audio prompt each seed (and each text) draws a new random
  voice, and 2 of 3 unprompted takes were garbage (hum to the token limit). Always prompt.
- **Prompt with BOTH cast voices and keep the script alternating.** A single-speaker prompt followed by
  `[S1] ... [S1] ...` drifted (DING came out 130–175 Hz instead of the prompt's 98 Hz) and failed often.
  A two-speaker prompt (`[S1] DING clip [S2] YI clip`) and then `[S1] DING line` alternates properly
  and holds much better. For YI single lines use the reversed pair (`cast-pair-yd`) so YI is S1.
- **End the script with the other speaker's tag** (`... lift me. [S2]`). Without it Dia emits EOS early
  and chops the last word in about a third of short takes ("millet farm", "lift", "with m-");
  `synth.py` now appends it automatically.
- **Non-verbals** work best mid- or end-of-line: `(laughs)`, `(chuckle)`, `(sighs)`, `(clears throat)`,
  `(exhales)`. Put at the very start of a line (`(inhales) ...`, `(sighs) No relation.`) they derailed
  the take (6 s of mush, or the line swallowed). Use one cue per line at most.
- **Lines under ~1 s** ("No relation.") come out rushed and tiny; Dia wants 5–20 s of speech per
  generation. For a series, render short lines inside a short exchange.
- `temperature` 1.0 = tidier and flatter; 1.45 + `cfg` 4 = more variation but more mangled words.
  CAPS and `!` push loudness a little; `...` adds hesitation, sometimes too much.
- No real overlap: Dia renders turns sequentially. Cut-off dashes (`Fewer divi-`) give a clipped,
  interrupted feel but no simultaneous speech.

## Results (Nov 2026 run, M3 Max shared with other jobs)

- 50 takes: 12 lines x 3 (restrained t=1.0 / pushed t=1.45 cfg 4 / directed with cues) in the cast
  voices, alt voices on d1 d3 d4 y1 y3 y4, and x1 / x2 as 4 native one-shot generations each.
  7 takes needed re-rolling (9 re-rolls: silence runs, swallowed endings), on top of a full second pass after the tail-tag fix; `rerolls` in the manifest says which.
- RTF 3.7 (compute s per audio s; ~1.5-2.5 when the GPU was quieter), max RSS 3.9 GB.
- Kokoro baseline vs Dia cast voices (mean per take): DING F0 std 4.46 vs 3.49 st, WER 0.024 vs 0.012;
  YI F0 std 2.2 vs 3.49 st, WER 0.033 vs 0.094 (mostly ASR homophones).
- Identity: YI stayed within 4 semitones of the prompt's median pitch in 17/18 takes; DING in only
  12/18 (median 113 Hz vs the prompt's 98, range 79-303 Hz; every shouted d4 take goes up to ~210-300 Hz).
- Known failure left in: x1 `... Thank you.` (DING's tiny last turn) is dropped or clipped in 2 of 3
  cast takes; x1 t2 and the alt take have it.
