# bronze-synth: a voice that is MADE of bronze

This is not a TTS model. It is a voice processor that takes any speech wav (the Kokoro cast today,
or whichever expressive TTS wins the bake-off) and turns it into the sound of a cast vessel that has
learned to talk. The acoustics come from the two objects' geometry (`vessels.py`), not from presets.

No model weights. The only downloads are PyPI packages (about 190 MB of venv): numpy, scipy,
soundfile, pyloudnorm, sherpa-onnx<2 (only for the Kokoro inputs and the Parakeet ASR checks),
matplotlib (spectrograms), pyworld (WORLD vocoder analysis), and setuptools<81 (pyworld still
imports `pkg_resources`).

## Install

```bash
cd packages/taotie-bronze
uv venv --python 3.11 tools/voice/lab/bronze-synth/.venv
VIRTUAL_ENV=tools/voice/lab/bronze-synth/.venv uv pip install numpy scipy soundfile pyloudnorm \
    "sherpa-onnx<2" matplotlib pyworld "setuptools<81"
```

## Use it

```bash
cd tools/voice/lab/bronze-synth
.venv/bin/python bronze.py in.wav --vessel ding --design hybrid --amount 0.6 -o out.wav
.venv/bin/python bronze.py in.wav --vessel yi   --design vocoder --amount 0.7 -o out.wav
#   --ring 0.5       halve every ring time (T60); 1 = as derived from the metal, capped
#   --no-lid         YI only: turn off the lid-flap timbre that follows her loudness
#   --amount 0..2    0 = the input untouched, 1 = the full design, >1 exaggerates (for testing)
```

### Subtle-ring presets (one flag)

```bash
.venv/bin/python bronze.py in.wav --vessel ding --preset subtle -o out.wav    # whisper | subtle | light
.venv/bin/python bronze.py in.wav --vessel ding --design subtle --amount 0.6 -o out.wav   # same thing
```

A preset name also works as `--design`, so the mix pipeline's `post_bronze` (which passes
`--design/--amount/--ring`) can use one with no code change: `"post": {"design": "subtle", "amount": 1}`.
With a preset, `--amount` is ignored, and `--ring` multiplies the preset's decay.

All presets use design `ring`: the voice passes through untouched, and only the struck-body ring is
added. The presets are listed in `bronze.py` under `PRESETS`. Measurements and A/B renders are in
`podcast/review/voices/bronze-synth/subtle/README.md`.

| preset | DING settings | heard as |
|---|---|---|
| `whisper` | `--ring-db -10 --symp 0 --ring-fmax 900 --ring-lp 1800 --duck-db 26 --duck-hold 0.08 --duck-release 0.06 --decay 0.6 --tail 1.0` | barely; you'd miss it if it were removed |
| `subtle` | `--ring-db -5 --symp 0 --ring-fmax 1200 --ring-lp 2000 --duck-db 25 --duck-hold 0.08 --duck-release 0.06 --decay 0.75 --tail 1.2` | a polite halo in pauses and tails (DING default) |
| `light` | `--ring-db -1 --symp 0 --ring-fmax 1500 --ring-lp 2500 --duck-db 23 --duck-hold 0.08 --duck-release 0.06 --decay 0.9 --body 0.15 --tail 1.4` | an audible ring-out and a faint hollow; still well under hybrid 0.6 |

YI has matching presets that are not yet auditioned. They use higher modes (fmax 2–3 kHz,
low-pass 3–3.5 kHz) and shorter tails (0.4–0.5 s).

### Independent controls

Leave these flags out and every design behaves bit-identically to before (`regress.py check`).

| flag | does |
|---|---|
| `--design ring` | Keeps the voice untouched and adds only the ring. `--amount` scales the ring. |
| `--ring-db dB` | Ring level: strike-ring RMS relative to the voice, before ducking and `--amount` (default -2 DING / -5 YI). |
| `--ring` / `--decay k` | Scales every ring T60. 1 = as derived from the metal. |
| `--ring-cap s` | The longest T60 allowed, before `--decay` (default 2.2 / 0.45). |
| `--tail s` | How many seconds of ring-out are appended after the speech (default 1.4 / 0.5). |
| `--ring-fmax Hz` | Strike only the wall modes below this frequency. Fewer, lower modes give a rounder, less clangy ring. |
| `--hammer-ms ms` | Strike pulse length. Longer is a softer mallet with fewer high modes. |
| `--ring-lp Hz` | Low-passes the ring, keeping it out of the 2–6 kHz consonant band. |
| `--symp x` | How strongly the voice itself drives the walls (default 0.45; 0 = off). Use `--symp-t60` / `--symp-lp` to let the body hum on after the voice. |
| `--duck-db dB` | How far the ring is pulled down under the voice (default 6). |
| `--duck-hold s` | Switches the duck to a speech gate. The ring is fully ducked while he talks, gaps shorter than `s` stay ducked, and it reopens `--duck-release` seconds after a phrase. The ring then blooms only in pauses and at line ends. |
| `--body x` | Cavity/formant colouring of the voice (default: follows `--amount`; 0 in `ring`). |

The input can be any sample rate, mono or stereo. The output is mono 48 kHz (the production
pipeline's rate), loudness-matched (LUFS) to the input, with the vessel's ring-out tail appended:
about 1.4 s for DING and 0.5 s for YI. In a mix, time the next line from the end of the
*speech*, not the end of the file, so the ring runs on under the next speaker.

Use it from Python as `bronze.process(x48k, 'ding', 'hybrid', 0.6) -> (y, info)`. It is a
drop-in replacement for `dsp.bronze()` in `tools/voice/voice.py`: give it the `dry` line.

## Re-run the audition set

```bash
.venv/bin/python make_inputs.py     # Kokoro takes (production cast.json, dry) -> models/inputs/
.venv/bin/python render.py          # -> podcast/review/voices/bronze-synth/*.wav + models/render.json
.venv/bin/python render.py --rescore   # recompute WER/picks from stored transcripts (no re-render)
.venv/bin/python write_manifest.py  # render.json + manifest_text.json -> .../bronze-synth/manifest.json
.venv/bin/python explore.py d4,y6 vocoder,formant,physical,hybrid 0.6,1.0,1.5,2.0   # cliff sweep
.venv/bin/python spec.py out.png a.wav b.wav --fmax 3000 --nfft 2048               # spectrograms
.venv/bin/python vessels.py         # print the derived modes / cavity formants
```

## The four designs

| id | idea | what makes it bronze |
|---|---|---|
| `vocoder` (A) | WORLD analysis (f0, envelope, aperiodicity), then additive resynthesis | Each voice partial becomes a stiff-metal partial, `k f0 sqrt(1+(k f0/fs)^2)`, so the series is inharmonic and stretches more as `amount` rises. It adds a bianzhong minor-third (x1.19) partial family and strikes the vessel's lower wall modes once per glottal pulse. The envelope is sampled at each new partial, so formants survive and the vowels are sung by the metal. |
| `formant` (B) | Klatt-style cascade of 4 LPC-tracked formants. Timing comes from the take, so no phonemiser is needed. | The source is a struck-metal pulse rather than a glottal pulse, plus the cavity's fixed formants. It is fully synthetic and the least intelligible. |
| `physical` (C) | The speech drives a modal model of the vessel | It adds the fixed air-cavity formants. YI's lid opens and closes with her loudness: lid down is a closed box (893 / 1128 Hz, boxy, HF shaded) and lid up is an open quarter-wave (415 Hz, bright). The voice drives the wall modes sympathetically, and every syllable onset strikes about 200 wall modes, alternating centre and off-centre strike points (two-tone). The ring is ducked under the voice. |
| `hybrid` (D) | Split band | Below a crossover (`600 * 2^(4.5 amount)` Hz) the vowels are sung by the metal (A). Above it the human consonants are kept. C's strikes and cavity sit on top. `amount` 0 = plain voice, 1 = pure metal. |

## The physics (vessels.py)

- **DING** (1.10 x 0.79 m mouth, 0.60 m walls, 5 cm leaded bronze). The wall plates' simply-supported
  modes start at 189 Hz and run inharmonically to 6.8 kHz (234 modes including doublets). The open-top
  box has quarter-wave air modes at 105 / 188 / 241 / 287 / 322 Hz, which become the fixed "hollow"
  formants. Damping uses eta = 3e-3 at 300 Hz (the lead damps it), so T60 is about 4.7 s at the lowest
  mode, 0.45 s at 1 kHz and 0.07 s at 4 kHz. The ring is capped at 2.2 s.
- **YI** (152 x 114 x 162 mm, hipped lid +60 mm, 3 mm walls). Wall modes run from 383 Hz to 9 kHz.
  With the lid open the cavity formants are 415 / 1224 / 1561 Hz; with it closed they are
  893 / 1128 / 1472 Hz. Damping uses eta = 6e-3 at 1 kHz, so T60 is 1.4 s at 383 Hz and 0.36 s at
  1 kHz, capped at 0.45 s.

## Recommendation

- **DING**: use `--design hybrid --amount 0.6`. His noisy-ASR WER is 0.10, against 0.07 for the
  dry voice, and he gets about 2 s of inharmonic ring-out under the gaps.
- **YI**: use `--design vocoder --amount 0.6`. Her noisy WER is 0.10, the same as dry. Her quick,
  bright ring adds little, and hybrid loses margin for her (0.26).
- `formant` is a creature-voice curiosity: YI's clean WER is 0.28, so keep it for stingers.
- The full numbers are in `podcast/review/voices/bronze-synth/manifest.json`.

## What I learned (we can't listen, so this rests on numbers and pictures)

- Parakeet ASR barely notices bronze. Even fully inharmonic partials (stiffness 400 Hz, where pitch
  is destroyed) still transcribe perfectly, because the spectral envelope carries the words. Clean
  WER therefore finds almost no cliff. **Adding pink noise at +10 dB SNR before the ASR does find
  one**: every design holds near the dry baseline up to amount ~0.6 and degrades from 0.7 to 1.0.
  Use `wer_snr10` in the manifest as the intelligibility margin. Human listeners will probably be
  less forgiving than the clean ASR.
- The ring needs ducking. Strikes at a physical T60 (DING low modes 2 s or more) build a drone. With
  the ring ducked 6 dB under the voice, the gaps between syllables sit about 23–27 dB under the speech
  peaks for DING (dry: about 70 dB). That is audible as ring-out without burying the next word.
- The first vocoder carrier, built by STFT whitening and cross-synthesis, smeared the partials above
  about 600 Hz into noise (visible in spectrograms). Switching to additive resynthesis, with the
  envelope sampled per partial, gives clean stretched partials.

### Re-run the subtle-preset measurements

```bash
.venv/bin/python scene_inputs.py         # DING's dry lines of 07-cold-open-mixed -> models/scene/
                                         # (Kokoro varies run to run: copy the clip's .tts-cache wavs
                                         #  into models/tts-cache first to get the exact scene takes)
.venv/bin/python subtle_eval.py --ladder # table -> models/subtle_eval.json, line-5 ladder -> review/subtle/
.venv/bin/python regress.py check        # the original designs/flags are still bit-identical
```
