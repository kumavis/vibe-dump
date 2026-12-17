# Dee's voice: how it is made and rebuilt

Dee Shell (`dee`, on screen) and Dee's voice-over (`dee_vo`) are the owner's
ElevenLabs voice **"Kernel City Detective"** (`voice_id`
`SelSdDWwcxTX0bKhCFsR`, model `eleven_v4`), set on `cast.dee` /
`cast.dee_vo` in `src/data/script.json` as `"provider": "elevenlabs"`. The
guests are still Kokoro (offline). Pacing rules are in DESIGN.md §5; the
pipeline itself is documented in the header of `tools/tts.py` (BEAT TAKES).

**The takes cost real credits. Nothing in the build calls ElevenLabs, and
nothing should regenerate a take that is already in the manifest.**

## What is stored

`tools/voice/eleven/` (committed; it is deliberately outside the ignored
`tools/.cache/`):

| file | what |
|---|---|
| `manifest.json` | the index `tools/tts.py` reads: one entry per take with `scene`, `beat`, `who`, `text` (the beat's spoken text, pause marks included), `text_sha1`, `prompt`, `mp3`, `json`, `voice_id`, `model`, `ok`, `credits`, `generation_id` |
| `<scene>-<beat>.mp3` | the take exactly as ElevenLabs generated it (44.1 kHz mono), 48 of them: every Dee beat, 26 voice-over and 22 on screen |
| `<scene>-<beat>.json` | the request (prompt, source text, `generation_id`, credits) and ElevenLabs' word alignment (`words`: text, type, start, end; tags appear as words) |
| `cold_open-03.old.*` | the superseded first take of cold_open b3, kept for reference; not in the manifest |

## One take per beat, used as generated

Each Dee beat is one generation of its whole line. The prompt is the spoken
text (`say`, else `line`) with the pause marks turned into audio tags:
` | ` becomes `[pause]` and ` || ` becomes `[long pause]`. Tags go in front
of the words they colour: every voice-over take opens with `[slowly]`, and a
few lines carry a mood tag (`[quietly]`, `[dryly]`, `[wearily]`, `[softly]`,
`[flatly]`). The pace is the voice's own, set by those tags. There is no
time-stretch and no speed change: the `speed` on the cast entries only
applies to the Kokoro stand-in.

`tools/tts.py` then edits only the silences (the beat-level cut):

1. decode the mp3 and resample it to 24 kHz;
2. trim the take's lead-in and tail to 30 ms;
3. at each `[pause]` / `[long pause]` tag, find the model's own pause from the
   alignment and the waveform (the quietest stretch between the two words, or
   inside a held word when the aligner left under 0.25 s there) and cut it
   out, keeping 30 ms each side;
4. re-join the clauses with exactly the script's silence (0.5 s and 1.0 s),
   fading every cut over 8 ms.

So a take lands on the same clause grid a Kokoro line would, and the clause
spans (`segs` in `src/data/timed.json`) are those cut points; the captions
page on them. Every take is then levelled to the Kokoro guests' integrated
loudness (about -23 LUFS) under a -1.5 dBFS peak. On this cut, 136 pauses
were re-cut (17 inside a held word), taking 448.2 s as generated to 430.5 s.
The cuts and gains are written to `tools/.cache/ext/beats.json`.

## Rebuilding

```bash
tools/voice.sh --strict      # tts.py (voice.mp3, timed.json) then music.py (soundtrack.mp3)
```

This reads the takes from `tools/voice/eleven/manifest.json` (override with
`--takes PATH` or `$ELEVEN_TAKES`) and calls nothing remote. With the
takes and the Kokoro clip cache that made this cut, it rebuilds
`src/data/timed.json`, `public/voice.mp3`, `public/music.mp3` and
`public/soundtrack.mp3` byte for byte. `--strict` stops (exit 2) instead of
using a stand-in if any Dee beat lacks a usable take.

The Kokoro clips (`tools/.cache/*.wav`) are not committed, and Kokoro is not
bit-stable from one synthesis to the next. From a cold cache the guests'
clauses are re-synthesised and their lines can move by a few ms each (the film's
length by tens of ms, up to ~50 ms). That is harmless, but scene cues timed to words
should then be checked against the new `timed.json`.

## Changing a line

A take is used only while its beat's spoken text is unchanged: same speaker,
voice and model, the same `text_sha1` (sha1 of the spoken text, UTF-8, pause
marks included), and a prompt that reduces to the same clauses. Takes are
matched within a scene, preferring the same beat index, so reordering beats
keeps them.

- Changing **holds, gaps, cards, staging or a guest's line** needs no new take.
- Changing only a caption (`line`) when the beat has a separate `say` needs no
  new take.
- Changing **any word or pause mark of a Dee beat's spoken text** makes its
  take stale. `tools/voice.sh` prints a loud banner naming the beat and voices
  it with the Kokoro stand-in (`--strict` refuses instead). It needs a new take:

  1. write the prompt: the new spoken text with ` | ` -> `[pause]`,
     ` || ` -> `[long pause]`, `[slowly]` first for a voice-over line, and any
     mood tag in front of its words;
  2. generate it once with the "Kernel City Detective" voice, model
     `eleven_v4`, with word timestamps (the takes so far came from one
     ElevenLabs creative flow; its id is in the manifest);
  3. save the mp3 and a json with its `words` alignment as
     `tools/voice/eleven/<scene>-<bb>.mp3/.json` (rename the take it replaces
     to `.old.*` first);
  4. update that beat's manifest entry: `text`, `text_sha1`
     (`python3 -c 'import hashlib,sys;print(hashlib.sha1(sys.argv[1].encode()).hexdigest())' "<text>"`),
     `prompt`, `credits`, `generation_id`, `ok: true`;
  5. `tools/voice.sh --strict`, listen to the beat, and re-time any scene cues
     that hang on its words.

## Credits

The 48 takes cost 3,130 credits for 6,259 prompt characters (tags included),
about 0.5 credits per prompt character, or 0.65 per character of spoken text.
Budget **about 0.6 credits per character of the line**: a typical 120-character
beat is roughly 70 credits, and re-voicing all of Dee is about 3,100. Audition
the words a voice can stumble on ("D F", "D U", "slash prock", "eye-node",
"Sue-doo", "thirteen-twelve") on one short line before a batch, and change
lines in batches so each beat is voiced once.

## Voice FX and the selectable tracks (Dec 2026)

- **Dee's crunch.** `cast.dee.fx = "crunch-y"` (dee_vo inherits it). tools/tts.py runs every Dee beat
  through the `FX["crunch-y"]` chain after the take is cut and re-paced and before levelling: 4-bit IMA
  ADPCM at 11 kHz as the base, with 2-bit log grit and a 3-bit sample-held grind layered on top, all cut
  steeply above ~5 kHz (no high ringing) and gated so the pauses stay silent. Length is kept to the sample,
  so timed.json timings and segs do not move (checked: 0 s difference on every beat). The owner picked it
  as "Y" from a panel; the audition panel was not kept.
- **The play bar's pickers.** film.js lists `WORLDS` (Clockwork, Text Mode, Motherboard; choosing one reloads at the
  same second with `?world=`) and `TRACKS`, all in public/ and all on the same timing, swapped live:
  `soundtrack.mp3` (full mix, crunched Dee), `soundtrack-clean.mp3` (full mix, clean Dee), `voice.mp3`
  (voices only), `music.mp3` (score only). The choice is remembered (`localStorage kc.track`) and can be
  forced with `?track=mix|mix-clean|voices|score`.
- **soundtrack-clean.mp3 is a snapshot** of the mix from before the fx went in. After any change to the
  script or takes, rebuild it: remove `fx` from cast.dee, run `tools/voice.sh --strict`, copy
  public/soundtrack.mp3 to public/soundtrack-clean.mp3, put `fx` back and run it again.
