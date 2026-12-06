# Orpheus TTS: voice lab

Canopy Labs' Orpheus 3B 0.1-ft runs locally on Apple Silicon through **MLX** (`mlx-audio`), using the
`mlx-community` 4-bit conversion. Orpheus is a Llama-3.2-3B model that emits SNAC audio-codec tokens,
and the SNAC decoder turns them into 24 kHz mono audio.

The official `canopylabs/orpheus-3b-0.1-ft` repo is **gated** on Hugging Face, so it was not used and no
terms were accepted. The `mlx-community` quantisations are ungated.

## Install

Run from `packages/taotie-bronze`.

```bash
uv venv --python 3.12 tools/voice/lab/orpheus/.venv
VIRTUAL_ENV=tools/voice/lab/orpheus/.venv uv pip install mlx-audio soundfile scipy pyloudnorm "sherpa-onnx>=1.12,<2"
# weights land in the default HF cache (~/.cache/huggingface); first synth call also fetches them
tools/voice/lab/orpheus/.venv/bin/hf download mlx-community/orpheus-3b-0.1-ft-4bit   # 1.89 GB
tools/voice/lab/orpheus/.venv/bin/hf download mlx-community/snac_24khz               # 0.08 GB
```

Tested with mlx-audio 0.6.5, mlx 0.32.4 and Python 3.12. The venv is 0.49 GB. The sherpa-onnx, scipy and
pyloudnorm packages are only needed for the measurement scripts, which reuse `tools/voice/analysis.py` and
`engines.py` (Parakeet ASR).

`mlx-community/orpheus-3b-0.1-ft-6bit` (2.71 GB) was used only for an A/B test. It showed no objective
gain (WER 0.089 vs 0.069 and F0 std 3.51 vs 3.73 st on 24 matched takes) and was slower (RTF 0.9 vs 0.6),
so it has been removed with `hf cache rm`.

On disk now: **2.5 GB** in total, made up of the 4-bit model (1.89 GB), SNAC (0.08 GB) and the venv (0.49 GB).

mlx-audio's Orpheus wrapper loads its tokenizer from `mlx-community/orpheus-3b-0.1-ft-bf16` by default.
On its own that would pull a ~28 MB stub of the bf16 repo into the cache. `synth.load()` redirects the
tokenizer to the quantised repo being loaded, which ships an identical tokenizer. As a result the engine
runs fully offline (`HF_HUB_OFFLINE=1`) and needs only the two repos above.

## Run

```bash
cd tools/voice/lab/orpheus
.venv/bin/python synth.py "Thirteen thousand! <laugh> The generals still cry into me about it." \
    --voice leah --temp 0.7 --top-p 0.9 --rep 1.2 --seed 103 -o out.wav
```

Output is mono 24 kHz PCM16, trimmed and peak-normalised to −3 dBFS. Use `--raw` to skip that step.
In Python, `synth.generate(text, voice, quant, temperature, top_p, repetition_penalty, seed)` returns
`(float32 audio, compute_seconds)`.

### Re-run the bake-off

1. `python3 make_jobs.py > .work/final.json`: builds the job list. The cast, settings and directed texts are defined here.
2. `.venv/bin/python run_jobs.py .work/final.json .work/final .work/final.jsonl`: renders every take in one process and measures it.
3. `.venv/bin/python assemble.py .work/final.jsonl [reroll.jsonl…]`: copies takes to `podcast/review/voices/orpheus/`, stitches the dialogues, flags broken takes into `.work/reroll.json`, and picks the best take per line.
4. Re-roll the flagged takes by running `run_jobs.py` on `.work/reroll.json`, writing to the same `.work/final` directory. Then run `assemble.py` again with all the jsonl files.
5. `.venv/bin/python baseline.py` measures the Kokoro baseline takes. `.venv/bin/python write_manifest.py` writes `manifest.json`.

A take counts as broken if any of these hold:

* WER is above 0.25, ignoring interjections and Parakeet homophones.
* There is an internal silence longer than 1.2 s.
* The take is a runaway: longer than 1.5 s + 0.75 s per word.
* It clips.

## Directing Orpheus: what was learned

* **Voices.** Pick a voice by prefixing the prompt `name: text`; `synth.py` does this for you. The 8 voices are tara, leah, jess, leo, dan, mia, zac and zoe. All are American, and only **leo, dan and zac** are male.
  * DING is cast as **leo**: lowest pitch on calm lines (about 95–130 Hz), most pitch movement and cleanest output. The second choice is **zac**, which is slower and grander but flatter and prone to long gaps.
  * dan sits too high for a cauldron: 180–250 Hz once emphatic.
  * YI is cast as **leah**: brightest (220–260 Hz) and most responsive to tags. The second choice is **mia**.
  * jess is quick but darker. tara and zoe are slow and leave long internal pauses.
* **Tags work.** `<laugh>` and `<chuckle>` produce a real laugh, add about 0.5–1 s, and liven the pitch around them. `<sigh>` and `<gasp>` usually come out as a voiced "ah/uh/ugh". That suits the weary DING lines, but the ASR transcribes it.
* **Punctuation is the main lever.**
  * `...` gives real, loaded pauses. Use it for DING's evasions.
  * `!` raises pitch and energy. DING's angry line comes out about 9 semitones above his calm lines.
  * Commas slow him down.
* **Avoid ALL-CAPS.** The 4-bit model garbles or spells capitalised words ("Bixed", "Sixth").
* **Sampling.**
  * temperature 0.45–0.7 and top_p 0.8–0.9 are safe.
  * temperature 0.9 with top_p 0.95 is livelier per take but costs some words.
  * temperature 1.1 or higher starts mangling words.
  * Across the bake-off, restrained → pushed raised F0 std by less than 0.5 st. **Seed variance is bigger than any setting.** The practical method is: write the direction into the text (tags and punctuation), render 2–4 seeds, and keep the best.
  * `repetition_penalty` must stay at 1.1 or above. Raising it to 1.4 speeds delivery a little. There is no speed, pitch or intensity parameter.
* **Long text.** Split at line breaks; mlx-audio generates each line as its own segment. Single podcast lines need no splitting.
* **Dialogue.** Orpheus is single-speaker, so the dialogues are stitched from separate turns. Gaps and overlaps are set in `assemble.py` (`GAPS`). Overlapping turns lower the ASR score of the mix.
