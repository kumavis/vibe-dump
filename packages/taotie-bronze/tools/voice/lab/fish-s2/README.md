# fish-s2: Fish Audio S2 Pro (8-bit MLX conversion)

This lab runs `mlx-community/fish-audio-s2-pro-8bit` through `mlx-audio` 0.6.5 on the Apple-Silicon GPU. It is an 8-bit quantisation of S2 Pro (5B, Dual-AR), not Fish Audio's official bf16 checkpoint.

The official `fish-speech` code supports S2 Pro on CUDA and CPU only. MLX is the practical route on a Mac.

> **Licence: research / non-commercial only.** The S2 Pro weights, and this conversion of them, are under the Fish Audio Research License. Any commercial use, including a monetised show, needs a separate written licence from Fish Audio (business@fish.audio). The newer Fish Audio Community License (free below USD 500k revenue) covers Drama 3 and the code, but not the S2 Pro weights.

Samples, manifest and per-take metrics are in `podcast/review/voices/fish-s2/`.

## Disk (to delete later)
| What | Where | Size |
| --- | --- | --- |
| HF `mlx-community/fish-audio-s2-pro-8bit` | `~/.cache/huggingface/hub/models--mlx-community--fish-audio-s2-pro-8bit`. The two large blobs sit in the hub's shared store, `~/.cache/huggingface/hub/blobs/c8/c810dfbb…` and `/96/962a29b1…`. | 6.72 GB |
| venv | `tools/voice/lab/fish-s2/.venv` | 0.45 GB |

Delete the model with `hf cache delete` or `huggingface-cli delete-cache`, or remove the repo folder plus those two blobs.

## Install
```bash
cd tools/voice/lab/fish-s2
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python "mlx-audio==0.6.5" soundfile
# first run downloads mlx-community/fish-audio-s2-pro-8bit (6.7 GB) into the HF cache — check df first
```

## Run
```bash
# one line (voices: ding, ding-george, yi, yi-emma, default)
.venv/bin/python synth.py --voice ding --text "[sigh] No relation." --seed 3 -o out.wav
# native two-speaker dialogue: one generation, speaker order = order of first appearance
.venv/bin/python synth.py --dialogue "ding:Tradition is very heavy." "yi:[dry] So are you." -o x.wav

# the bake-off (one process, model loaded once), then metrics + manifest
python3 plan.py                                   # -> jobs.json
O=../../../../podcast/review/voices/fish-s2
.venv/bin/python synth.py --jobs jobs.json --out $O
(cd ../.. && ./.venv/bin/python lab/fish-s2/analyze.py ../../podcast/review/voices/fish-s2)   # production venv: Parakeet ASR, F0, loudness
python3 manifest.py $O                            # meta.json + picks -> manifest.json
# tag probes (neutral sentence, tag vs no tag): python3 probe.py && .venv/bin/python synth.py --jobs probe-jobs.json --out scratch/probe
```

### Engine API
`synth.Engine().generate(text, voice, seed, **settings)` returns `(float32 audio, 44100, compute_s)`.

`Engine().dialogue([(voice, text), …], seed)` does native multi-speaker generation. It feeds both reference clips as `<|speaker:0|>`, `<|speaker:1|>`, …, which takes a small monkeypatch of mlx-audio's `_prepare_reference_prompt`, because mlx-audio itself accepts only one reference.

`synth.finish()` trims leading and trailing silence and peak-normalises to −3 dBFS.

### Settings
Settings are `temperature`, `top_p`, `top_k` (defaults 0.7/0.7/30), `instruct` and `speed`.

**Memory:** `Engine` calls `mx.set_cache_limit(2 GB)`. Without that cap the process footprint reached about 40 GB. With it, the peak is about 16 GB (MLX active 13.5 GB).

**Speed:** about 1.2 s of compute per second of audio on the shared GPU. Load takes about 3 s.

## Voices
There are no named voices, and the voice with no reference is random per seed. All four voices are cloned from our synthetic Kokoro cast (`refs/`, copied from `lab/chatterbox/refs`). The transcripts live in `VOICES` in `synth.py`.

| Voice | Cloned from | Notes |
| --- | --- | --- |
| `ding` | Kokoro bm_lewis | Deep, 60–110 Hz, holds identity well. Best DING. |
| `ding-george` | Kokoro bm_george | About 140 Hz, less monumental. |
| `yi` | Kokoro bf_isabella | About 200–220 Hz. Best YI. |
| `yi-emma` | Kokoro bf_emma | About 190 Hz. |

## What I learned about directing it
Measured on a neutral sentence (`probe.py`, `probe2.py`; numbers in `probe-data/`) and on the 51 deliverables.

**Tags that reliably do something (event tags):**
- `[pause]` gives a 0.4–1.1 s gap exactly where it is placed.
- `[sigh]`, `[laughing]`, `[chuckle]`/`[chuckling]` and `[clearing throat]` insert a real non-speech sound of 0.5–2 s. The ASR writes a chuckle as "H". These raise loudness range by 2–8 dB and slow the line down.
- This is the model's real strength for the show: loaded pauses, sighs and laughs land on the word.

**Tags that barely register with our cloned voices (emotion and tone tags):**
- `[angry]`, `[shouting]`, `[excited]`, `[sad]` and `[volume up]` lift DING's pitch by about 2–3 st. They do not increase pitch variability.
- `[whisper]` does not whisper.
- `[very fast]` and long descriptive brackets (`[luxury commercial voice, velvet…]`) do nothing measurable. They are never spoken aloud, so they are harmless.
- The flat Kokoro reference clips dictate the prosody.

**Without a reference clip**, the same tags are much stronger: whisper, sigh and shouting are all clearly measurable. Expressive reference clips (not Kokoro) would probably unlock more, but we may only clone our synthetic cast.

**Other controls:**
- `instruct` (mlx-audio's "Style instruction" in the system prompt): with no reference clip the model reads it aloud, so it is broken. With a reference it is mostly inert.
- Temperature 0.4–1.0 is stable, with no expressive gain.
- `speed` is a resample, which raises pitch (y5 t4 came out chipmunked). Don't use it. Slow DING down with `[pause]` instead.

**Dialogue:** native dialogue is clean. Turns alternate between the two cloned timbres with 0.2–0.7 s gaps, and every word is correct. It does not do overlapping speech, so "talking over each other" comes out as fast alternation.

## Mandarin accent (zh) experiments
These write into the same review folder and manifest, with `accent: "zh"` and an `accent_method`. Full notes are in the manifest's `accent_notes`.

Every batch runs through `./run_batch.sh JOBS OUT LOG`. It checks resources first with `wait_gate.sh` (swap under 3 GB, at least 11 GB free disk, no memory pressure; gives up after 30 min) and kills the batch if swap passes 4 GB.

```bash
# 1. own Mandarin reference voices (no reference; a gender/age hint tag steers them)
python3 zh_refs.py search && ./run_batch.sh zh-search-jobs.json scratch/zh scratch/zh.log
(cd ../.. && ./.venv/bin/python lab/fish-s2/zh_measure.py lab/fish-s2/scratch/zh)
python3 zh_refs.py clone-long && ./run_batch.sh zh-long-jobs.json scratch/zh scratch/zhl.log   # 20-28 s, same voice
# -> refs/zh/*.wav + refs/zh/refs.json (exact texts; synth.py auto-registers them as voices zh-ding-a, zh-yi-a-long, ...)
# 2. method B probe + full coverage, 3. method C (names in Chinese characters), 4. native x1
python3 zh_accent.py probe && ./run_batch.sh zh-probe-jobs.json scratch/zhprobe scratch/p.log
python3 zh_accent.py render && ./run_batch.sh zh-render-ding-jobs.json $O scratch/d.log && ./run_batch.sh zh-render-yi-jobs.json $O scratch/y.log
python3 zh_accent.py names && ./run_batch.sh zh-names-jobs.json $O scratch/n.log
python3 zh_accent.py dialogue && ./run_batch.sh zh-dialogue-jobs.json $O scratch/x.log
(cd ../.. && ./.venv/bin/python lab/fish-s2/analyze.py ../../podcast/review/voices/fish-s2)
python3 zh_manifest.py $O        # appends zh samples + accent_notes (zh-notes.json); existing entries untouched
```

What I learned:
- **The reference transcript controls carry-over.**
  - With it, the English stays intelligible. YI picks up natural Mandarin-like features (for example "darling" heard as "Daling").
  - Without it (`ref_text` empty), the model drifts into Mandarin syllables. That is a failure, not an accent.
- **Characters in an English sentence are spoken as Mandarin.** `母戊` comes out as "Mu Wu", and the rest stays English.
- **Speed:** our own deep Mandarin voice stays slow (about 100–120 wpm). Clones from Kokoro references come out fast.

## Dia YI re-voice (07-cold-open-mixed)
Use `.venv/bin/python vc.py clone|perline` to make the jobs. Run them with `run_batch.sh` into `podcast/clips/07-cold-open-mixed/takes/yi-fish-{clone,perline}`.

Measure in this order:
1. `vc_measure.py`, in the production venv.
2. `vc_spk.py`, in the Chatterbox venv. It is read-only, offline, and only loads the voice encoder.
3. `python3 vc_picks.py`, which writes `picks.json`.

What the measurements show:
- **Both methods mostly re-perform Dia's own timing and pitch.** Pitch-contour r is about 0.9–0.98. The reason is that Dia's own takes are the reference.
- **The clone keeps the laugh on L04.**
- **Per-line breaks on L04:** the `[laughing]` tag made takes 2 and 3 run on.
- **High-frequency energy:** S2 output has less energy above 4 and 8 kHz than Dia's. That could mean less hiss, or a duller sound. Only listening can tell which.
