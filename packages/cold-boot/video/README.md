# Cold Boot — the narrated cut

A video version of the walkthrough: the same scene, no side panel, one caption
line, and a voice. The page renders it itself in **video mode**
(`index.html?video`); these scripts voice it, step it frame by frame, and
encode it.

```
cut.json ──tts.py──▶ audio.wav + timed.json ──capture.mjs──▶ frames/*.jpg ──ffmpeg──▶ <out>.mp4
```

- **`cut.json`** — the script. Each segment plays one walkthrough step (`step`,
  from `p0` to `p1`) while its lines (`say`) are spoken. A line is either its
  caption, or `[caption, how to say it]` when the speech engine needs help
  (`"8086"` → `"eighty eighty-six"`, `"RAM"` → `"ram"`). Optional per segment:
  `shot` (a shot name, or cues `[[u, name], ...]` where `u` is a fraction of the
  segment or `"@N"` for "when line N starts"), `inset` (same cues; `null` hides
  the picture-in-picture), `screen` (monitor state or the same cue format), `drift` (degrees per second the camera orbits).
  The top-level `pronunciations` dictionary overrides whole words with Kokoro
  phonemes, without changing their caption spelling. The current cut fixes
  `BIOS` ("BY-ohss", `bˈaɪoʊs`) and `copied` (`kˈɑpid`, including the final
  /d/). Overrides also apply inside a line's explicit speech text. Use ordinary
  spelling there for words covered by this dictionary, rather than respellings
  such as `bye-oss`.
- **`tts.py`** — voices every sentence with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M)
  (Apache-2.0, runs locally on the CPU), lays them out with pauses, rounds each
  segment to whole frames, and writes the narration track plus `timed.json`
  (the cut with durations and caption times filled in).
- **`check.mjs`** — checks all caption intervals and layouts, monitor contents,
  backward seeking, and interactive desktop/tablet/phone layouts in a hidden
  browser. Run it against a complete `timed.json`, after building the app.
- **`capture.mjs`** — opens the built app in video mode at the cut's size,
  calls `__coldboot.video.frame(t)` for every frame, screenshots it (captions are
  HTML, so a page screenshot rather than a canvas grab) and muxes H.264 + AAC
  with ffmpeg.

## Script conventions

The narration uses Simplified Technical English principles: short sentences,
active verbs, one main idea per sentence, and consistent technical names.
Introduce each component or concept when it first becomes relevant. Expand an
acronym before using it, or use the full term throughout. Name the owner of each
firmware image: CSME firmware, motherboard BIOS, SMM handlers, or the graphics
card's driver. Identify the storage location, loading mechanism, execution
memory, and executing processor when each kind of startup code is introduced.

The flash-to-execution explanations follow Intel's
[CSME white paper, section 4](https://www.intel.com/content/dam/www/public/us/en/security-advisory/documents/intel-csme-security-white-paper.pdf),
[microcode update guidance](https://www.intel.com/content/www/us/en/developer/articles/technical/software-security-guidance/best-practices/microcode-update-guidance.html),
and [Boot Guard loading description](https://www.intel.com/content/www/us/en/developer/articles/technical/software-security-guidance/resources/key-usage-in-integrated-firmware-images.html),
plus the [UEFI DXE overview](https://uefi.org/specs/PI/1.8/V2_Overview.html) and
[EDK2 option ROM loader](https://github.com/tianocore/edk2/blob/master/MdeModulePkg/Bus/Pci/PciBusDxe/PciOptionRomSupport.c).
Board-specific details and the direct flash-fetch path retain the references in
`src/content/`. Boot Guard and direct flash execution are described as separate
startup paths; Secure Boot signature checks are conditional on Secure Boot being
enabled.

The scenes and their order stay the same. Segment lengths come from the new
speech, so regenerate both audio and caption timing before rendering. In the
first-fetch segment, the camera and inset switch at line `@4`, when address
mapping is introduced. Update these cues if that segment's lines change.

## Developing the tour

From the repository root:

```bash
npm install
npm run dev --workspace=@vibe-dump/cold-boot
```

The interactive tour is the default page. `?video` hides the interactive panels
and renders only when the capture tool requests a frame.

- `src/content/stage0.js` through `stage5.js` define the interactive steps,
  explanations, source links, CPU activity and default camera shots.
- `src/steps.js` assembles the steps in order. The video script uses their numeric
  indexes; update `cut.json` if steps are inserted or reordered.
- `video/cut.json` defines the narration, selected steps and video camera cues.
  Caption text stays readable; a `[caption, spoken text]` pair spells out numbers
  and letter names for speech. `@N` cues use **zero-based `say` line indexes**.
- `src/display.js` draws illustrative monitor output. Step `screen` fields set
  defaults for the interactive tour; video `screen` cues can synchronize changes
  with narration. Terminal lines appear deterministically as the step advances.
  `screenLarge` enlarges the last monitor view in the video.
- `src/video.js` resolves the video timeline; `src/main.js` renders the same
  motherboard/die scene in either mode. `style.css` owns the overlay layouts.

The final sequence now separates CPU readiness from login readiness. It shows a
motherboard splash, an optional boot menu, Linux kernel startup, system services,
and a graphical login. The [systemd bootup documentation](https://www.freedesktop.org/software/systemd/man/latest/bootup.html)
is the reference for the kernel-to-userspace handoff. Screens, log lines and the
final step's time estimate are illustrative; a quiet boot can keep the logo on
screen instead of showing messages. The boot does not log a user in automatically.

## Narration setup

Requirements: Node/npm, Playwright Chromium or Chrome, Python with `kokoro-onnx`
and `soundfile`, and `ffmpeg`/`ffprobe` on `PATH`. Keep models, virtual environments
and rendered media under the ignored `out/` directory:

```bash
# from packages/cold-boot
python3 -m venv out/tools/venv
out/tools/venv/bin/pip install kokoro-onnx soundfile
mkdir -p out/tools/models
```

Place `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `out/tools/models`. Both come
from the [kokoro-onnx model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
The cut currently uses the `af_heart` voice at speed `1.0`.

If the speech engine reports `Error processing file '/Users/runner/…/phontab'`,
the environment path exceeded espeak-ng's fixed path buffer. Give its data a
short alias and export that path before running the speech tool:

```bash
ln -sfn "$(out/tools/venv/bin/python -c 'import espeakng_loader; print(espeakng_loader.get_data_path())')" /tmp/coldboot-espeak-data
export ESPEAK_DATA_PATH=/tmp/coldboot-espeak-data
```

## Build, check and render

```bash
# from the repository root
npm run build --workspace=@vibe-dump/cold-boot
cd packages/cold-boot

# generate matching audio and frame/caption timings
out/tools/venv/bin/python video/tts.py video/cut.json out/ste --models out/tools/models

# both commands keep the browser hidden; GPU=1 requests hardware acceleration
GPU=1 node video/check.mjs out/ste/timed.json
GPU=1 node video/capture.mjs out/ste/timed.json out/ste/audio.wav out/ste

# check the final streams and duration
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of json out/ste/ste.mp4
```

Set `CHROMIUM_PATH` on either browser command to use an installed browser, e.g.
`CHROMIUM_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
on macOS. Omit `GPU=1` to use the software renderer. **Rendering is headless by
default even with `GPU=1`**; `--headed` on `capture.mjs` is an explicit opt-in to
opening a window. A slow renderer affects render time, not video playback speed.

For a fast iteration, voice only selected segments and render a frame range:

```bash
out/tools/venv/bin/python video/tts.py video/cut.json out/ending-preview --models out/tools/models --only gop,boot-loader,exit,linux-wakes,one-machine,ready-for-login
GPU=1 node video/capture.mjs out/ending-preview/timed.json out/ending-preview/audio.wav out/ending-preview --frames 0:90
```

`--frames a:b` renders frames `a` through `b-1`, preserving the matching audio
slice, and names the MP4 with the range. `--preroll 1.5` controls scene settling
before capture. `--pr 0.75` reduces only the 3-D rendering resolution; captions
remain at the output size. The full cut defaults to 1920×1080 at 30 frames/second.

`check.mjs` writes representative `qa-*.jpg` screenshots next to `timed.json`.
Inspect these and listen to the narration before committing. To audition the two
pronunciation overrides, use a small cut with “The BIOS starts the motherboard.”
and “The kernel copied the startup program into memory.” Both words are sent to
Kokoro as explicit phonemes. No caption respelling is needed.

Use a fresh output directory for a changed cut, or clear its old `frames/`
directory before reusing it. Generate `audio.wav` and `timed.json` together;
changed narration invalidates the old timing and frames. Frames can occupy
several gigabytes. The MP4 is written after capture completes, when ffmpeg muxes
H.264 video with AAC audio. Generated media, QA images, models and environments
stay local under `out/`; they are not committed.

## Preparing the commit

The repository commits its deployable gallery. After source changes, run these
from the repository root, review the diff and commit the changed package and
its built output:

```bash
npm run build
npm run verify
git diff --check
git add packages/cold-boot dist/cold-boot
# Include dist/index.html only if the gallery build changed it.
git commit -m "Clarify cold boot narration and show startup through login"
```

Do not add unrelated local configuration or files from `out/`. A video-only
script edit still needs new narration and timings for the local video, even
when it does not change the deployed app.
