# The show engine — directing a clip

`podcast.html` puts the two puppets on the set and plays a clip: `voice.json` (what is said, when,
how loud — from the voice pipeline) plus **`direction.json`** (everything else — written by you).
This file is the reference for `direction.json`. The puppet contract is in `../README.md`.

```
podcast/clips/<id>/voice.json       lines + per-frame loudness (voice pipeline)
podcast/clips/<id>/audio.wav        the mix (voice pipeline)
podcast/clips/<id>/direction.json   YOU: style, shots, cues, looks, patina, overlays
```

## Workflow

```bash
npm run dev --workspace @vibe-dump/taotie-bronze      # then open /podcast.html?clip=<id>
#   space = play/pause (with sound) · scrub bar · ←/→ = one frame (shift: one second)
#   ?t=12.5 start there · ?stub=1 box stand-in puppets · ?ui=0 no chrome · ?q=0.5 faster puppet build
node tools/film.mjs <id> --stills 3,7.5,12          # PNGs → podcast/review/<id>/   (~1 s per still after boot)
node tools/film.mjs <id>                            # MP4 → podcast/out/<id>.mp4   (~28 fps at 720p; --workers 2 ≈ 36 fps)
node tools/film.mjs <id> --from 9 --to 13           # a range → podcast/out/<id>_9-13.mp4
```
Other flags: `--fps 30`, `--size 1280x720`, `--out dir`, `--stub`, `--q 0.5`, `--png` (lossless frames
into the encoder), `--swiftshader` (no GPU), `--keep` (keep the per-worker parts).
Warnings (unknown gesture / shot / look / preset) are printed by film.mjs and shown top-left in the
preview — read them, a typo is otherwise silently ignored.

Everything is a pure function of time: `seek(t)` gives the same pixels whatever was shown before
(automatic life is seeded by `seed`; change it to get a different but equally repeatable take).

## Times

Any time field (`t`, `from`, `to`) is either seconds or a **line reference**, so direction survives a
re-recorded voice track:

| form | meaning |
|---|---|
| `12.5` | seconds |
| `"L3"` | start of line 3 (`i` in voice.json — sfx entries count too: `"L17@end"` on a gong works) |
| `"L3@0.5"` | halfway through line 3 |
| `"L3@end"` | end of line 3 |
| `"L3@0.5+0.2"`, `"L3@end-0.3"`, `"L3-0.1"` | … plus / minus seconds |
| `{ "line": 3, "at": 0.5, "offset": 0.2 }` | the same, as an object |

## Top level

```jsonc
{
  "id": "03",                    // shown on the slate
  "seed": 7,                     // automatic life (blinks, gaze plan, nods); same seed = same take
  "duration": 30,                // optional; default voice.json duration. Longer than the audio is fine:
                                 // the picture runs on (hold an end card), the audio is padded with silence
  "style":  { "set": "studio", "setOptions": {}, "puppetry": "full", "step": 10, "look": "studio", "handheld": 0.15, "cameraStep": null, "patina": "houmuwu",
              "resonance": { "glow": 1, "vibe": 1, "aperture": 0.16 }, "brows": { "ding": 2.2, "yi": 1.6 } },
  "cast":   { "ding": { "emotion": "pompous", "patina": "houmuwu" },
              "yi": { "emotion": "smug", "patina": "met-fangyi", "hidden": [ { "from": "L4", "to": "L6@end" } ] } },
  "lines":  { "3": { "emotion": "angry", "intensity": 1.2, "listener": "skeptical" } },
  "styles": [ … ],  "shots": [ … ],  "cues": [ … ],  "reacts": true,
  "looks":  [ … ],  "patina": [ … ],  "overlays": [ … ],  "subtitles": true
}
```

- `style.set` — which set (scene) the hosts are on: any `src/podcast/show/sets/<id>.js` (default `studio`).
  `film.mjs --set <id>` / `podcast.html?set=<id>` override it without editing the direction.
  `style.setOptions` — passed to the set's `build` (e.g. studio: `{ "mics": false }`).
- `style.puppetry` — the default puppetry style (below). `style.step` — held-pose rate for `stepped`.
- `style.handheld` — default camera shake (degrees-ish; 0 = locked off, 0.15 = alive, 0.6 = news crew).
- `style.cameraStep` — fps to step the camera at (stop-motion camera) for the whole clip.
- `style.brows` — brow acting range, **opt-in** (absent or `1` = the original brows, pixel-identical). A number
  `n` gives DING `n` and YI `1 + 0.6 (n − 1)` (DING's brow is a heavy bar on a big face and needs more); an object
  sets each host. Recommended **`{ "ding": 2.2, "yi": 1.6 }`** (judged in the studio look at podcast framing);
  `2.6` is broad comedy. It acts in two places:
  the rig (the `browGain` channel: more lift and drop, more tilt, the arch peaking when raised and flattening when
  angry, the inner end leading, one brow cocked and the other pressing on its eye for asymmetric poses, the brow
  lifting off the face so it throws a shadow — all clamped clear of the eyes, horns and rim — and, ramping in from
  gain 1 to full at 1.6, the **legibility treatment**: a soft dark soot / inlay field in the sunk ground round each
  brow (Shang grounds were often dark-filled), the brow itself burnished warmer and brighter than the face like worn
  high relief, a bigger stand-off, a slightly thicker bar, and a shorter, higher-arched full raise that stays clear
  of the horn band) and the performance (emotion / gesture / accent brow values × `1 + 0.3 (G − 1)`, one-brow poses
  pushed further apart, plus brows up in the anticipation before a line, a held raise through a question — a line
  whose text ends in "?" — and a quick flick, one brow leading, on stressed syllables). The AXE has no `browGain`
  and is unaffected. Review sheets: `podcast/review/puppets/brows/`.
- `cast.<who>.emotion` — resting mood when not speaking (applied at 60 %). `cast.<who>.patina` —
  starting patina preset (default: DING `houmuwu`, YI `met-fangyi`).
- `cast.<who>.hidden` — time ranges (`[{from, to}]`, one object, or `true` = whole clip) during which that
  host is not rendered at all: no body, no shadow, no contact shadow. The set stays as it is (YI's riser
  and both microphones remain — an empty riser reads as "YI stepped out"). The other host's automatic
  gaze still looks at the empty spot now and then; cue `look-to-camera` or give it `lines.<i>.listener`
  if that bothers you.
- `lines.<i>.caption` — replaces that line's subtitle text (`false` = no subtitle for it);
  `lines.<i>.captionUntil` — a time ref extending the subtitle's window. To show two voice lines as one
  joined sentence: `"11": { "caption": "…as a pencil sharpener.", "captionUntil": "L12@end" }, "12": { "caption": false }`
  — no fade at the join. Lines the voice pipeline marks `"cut": true` (zero length, kept for their
  index) get no subtitle and no performance; time refs to a cut line still resolve (to that instant)
  and print a warning.
- `lines.<i>` — per line: `emotion` (overrides the voice.json/script emotion), `intensity` (scales it),
  `listener` (an emotion for the other host while this line is spoken). A plain string = emotion.

## Cast — a third puppet (YUE) and off-screen voices

DING and YI are always on stage. Any other puppet from `src/podcast/puppets/index.js` joins a clip
only if `direction.cast` names it — clips that don't are untouched (it isn't even loaded):

```jsonc
"cast": { "ding": { "emotion": "pompous" }, "yi": {},
          "yue": { "emotion": "smug", "pos": "door", "patina": "excavated-green", "hidden": [ { "to": "L2" } ] } }
```
- `pos`: a mark name (the set's `door`, `centre` …), `[x, z]`, or `{ x, y, z, yaw }`. Default: on the
  dais to YI's right (screen-right), turned in toward the others, sized so his mask is ≈ 240 mm wide.
  Entrances: `{ "do": "enter", "who": "yue", "from": "door" }` (see Blocking).
- His lines in voice.json (`"speaker": "yue"`) drive his lip-sync from `env.yue`; `who: "yue"` works in
  every cue (gestures, `set`/`add`, freeze, blocking), `cast.yue.hidden`, lower thirds and subtitles.
- **His extras:** `chop` (0…1, the verdict nod), `haftTwist` (±1), `edgeGleam` (0…1), `tassel` (±1) — by
  `set`/`add`, and as gestures: `chop` (alias `verdict`: down, small bounce, back), `edge-gleam` (alias
  `gleam`: a glint runs along the edge), `failed-frown` (the grin strains toward a frown, trembles,
  snaps back). Other hosts ignore these. **His smile:** 0 is his permanent grin, −1 a strained failed
  frown, so his emotions are his own versions (deadpan = plain grin with still brows; angry keeps the
  grin and narrows the eyes); his own presets also work as emotions: `bad-news`, `failed-frown`, `threat`.
- **Shots:** `mcu-yue`, `cu-yue`, `ecu-yue`, `low-yue`, `profile-yue`, `ots-yue` (over the nearer host's
  shoulder), `three-shot`, `axe` (= `mcu-yue`); with a `door` mark: `door`, `yue-door` / `axe-door`.
  All are computed from the puppets' `info` and current positions — never constants — so they resize
  when a rig is rescaled. A set's own shots of the same names (e.g. the garage's `axe`, `axe-door`,
  `door`) win over the engine's; a set's `shots(layout)` receives `layout.yue` (with `H`, `faceW` …) when
  he is in the clip, so set shots that size from it follow his rescaling too.
- **Gaze with three:** listeners look at whoever is speaking (him included); gesture/look overrides
  still win. `"style": { "gazeAtSpeaker": false }` restores the two-host behaviour (look at the other host).
- **Patina:** his rig (kit-next) follows the show's patina controls through its adapter; his start is
  `cast.yue.patina` (default `excavated-green`) and patina keyframes with `"who": "yue"` age him like the others.
- **Off-screen voices** (a herald): declare them — `"speakers": { "herald": { "name": "Herald", "color": "#c9b8e6", "offscreen": true } }`.
  A speaker with lines but neither a puppet in the cast nor a declaration gets a warning at load.
- Script `react` text that isn't a gesture is ignored with a single summary warning.

## Puppetry styles — `styles`

```json
"styles": [ { "from": "L2", "to": "L4@end", "puppetry": "resonance", "who": "both", "blend": 0.25, "step": null } ]
```
A range overrides the default style between `from` and `to`, crossfading over `blend` s (stepped
ranges switch hard). Resonance gains — `"resonance": { "glow": 1, "vibe": 1, "aperture": 0.16 }` on
`style` (whole clip) or on a range (that range only): `glow` scales the light/halo (1.5–2 for a big
pulse; the `glow` channel itself saturates at 1, the engine's light and halo keep growing),
`vibe` scales the shimmer (0 = none, 2 = rattling), `aperture` is the held jaw opening (0 closes the
mouth — the light then only shows as spill and halo). `who`: `ding`, `yi` or `both` (default) — you can compare two styles side by side.
`step` (fps) on any range samples that range's poses at a low rate (stop-motion), whatever the style.

| style | what moves |
|---|---|
| `full` | articulated face: jaw from the voice envelope with attack/release shaping, mouth width varies by syllable, brow accents on loud syllables, body follows through on a soft spring |
| `relief` | ONLY the mask islands (jaw, brows, eyes, smile, snout). Body channels, extras (ears, legs, lid) and `spin` are zeroed — dead-still bronze |
| `muppet` | big flapping: YI talks with its **lid**, DING with jaw + its whole top (rears back, stretches, handles flap); bouncy sway and little hops on loud syllables |
| `stepped` | `full`, held at `step` fps (default 10) — stop-motion. Set `step` on the shot too for a stepped camera |
| `resonance` | no lip-sync: the mouth holds a small still aperture and the vessel *rings* — a warm light inside pulses with the voice (cavity glow + a light spilling onto the jaw islands and eyes + a soft halo, scaled to the look's key level so it reads even in `commercial`), and a fast shimmer runs through the body, handles, lid and knob on loud syllables, stopping at once in silence. Eyes and brows act harder |
| `cartoon` | everything ×1.5, squash & stretch with the jaw, hops on emphasis, anticipation before every gesture, springy overshoot on the body |

## Emotions

Free-text emotions from the script are mapped to the nearest preset (`wry` → smug, `furious` → angry,
`whispering` → conspiratorial, `solemn` → pompous …). Presets bias the pose while the line is spoken
(ramping in 0.35 s before, out 0.6 s after) and scale motion:

`neutral` · `smug` (half lids, one brow, grin, rear back) · `angry` (brows down & in, snout, bigger jaw,
lean in) · `sad` (inner brows up, frown, eyes down, smaller jaw, slower) · `surprised` (brows & eyes up,
oo mouth) · `skeptical` (one brow up, squint, lean away) · `delighted` (big smile, bounce) ·
`conspiratorial` (lean in, narrow eyes, turn to partner, small mouth) · `deadpan` (heavy lids, flat,
almost no automatic motion) · `panicked` (bugged eyes, tremble, more motion) · `pompous` (puffed,
reared back, lofty brows) · `gleeful` · `indignant` · `weary`.

## Automatic life (no direction needed)

Blinks (seeded, with occasional doubles and blinks on big eye moves) · gaze plan: listeners watch the
speaker, glance away now and then; speakers alternate partner / camera / thinking-away; saccades ·
listener micro-nods on the speaker's strong syllables · breathing · idle sway · anticipation (a breath
in, brows up, mouth parting) before each line and a settle after it.

## Gestures — `cues`

```json
{ "t": "L2@0.3", "who": "ding", "do": "stomp", "amount": 1, "dur": 0.9, "speed": 1, "side": "R" }
```
`who`: `ding` | `yi` | `both` | `speaker` | `listener` (who is talking at that moment). `amount` scales
(negative mirrors some), `dur` overrides the length, `speed` > 1 is faster. Gestures add on top of
lip-sync, emotion and life; several can overlap. Instead of `t` you can write `"line": 2, "at": 0.3`.

| `do` | default dur | |
|---|---|---|
| `nod` | 0.9 | two quick bows |
| `shake-no` | 1.1 | three damped yaw swings, narrowed eyes |
| `double-take` | 1.4 | glance at partner, back, wide-eyed snap round |
| `eye-roll` | 1.1 | eyes sweep up and over, brows up, half blink |
| `side-eye` | 1.5 | eyes hard to partner, body turned away, squint |
| `look-to-camera` | 1.6 | eyes and a little body to the lens |
| `lean-in` | 1.6 | bow toward camera, turn to partner (confiding) |
| `recoil` | 1.0 | rear back away from partner, eyes wide |
| `hop` | 0.8 | crouch, jump, land with a squash |
| `stomp` | 0.9 | DING lifts a front leg (`side` L/R) and slams it — camera kicks |
| `ear-waggle` | 1.2 | DING handles flap |
| `lid-slam` | 0.9 | YI lid swings open and slams — camera kicks |
| `lid-pop` | 1.0 | YI lid jumps up and bounces down |
| `hat-tip` | 1.3 | YI tips its lid like a hat, small bow |
| `shiver` / `rattle` | 1.2 | fine rattle of the whole vessel (lid, knob, handles too) |
| `laugh` | 1.6 | rhythmic open mouth, head back, eyes squeezed, bouncing |
| `gasp` | 1.0 | O mouth, eyes & brows up, rear back |
| `slow-blink` | 1.3 | long unimpressed blink |
| `wink` | 0.7 | one eye (`side` L/R), half smile |
| `sag` | 2.0 | deflate: slump, sad brows, eyes down, handles droop |
| `puff-up` | 1.6 | swell with self-importance |
| `spin` | 1.2 | a full turn on the spot (`amount` = turns) |
| `shrug` | 1.0 | brows up, small lift, mouth corners down |

Aliases are accepted (`eyeroll`, `head-shake`, `flinch`, `giggle`, `tremble`, `tip-hat` …), so a script's
`react.do` usually just works. **Raw overrides** set or add any channel (including character extras
such as `earL`, `legFR`, `lid`, `lidTilt`, `knob`, or channels a rig adds later):

```json
{ "t": 4.0, "who": "yi", "set": { "lid": 0.6, "lidTilt": -0.4 }, "dur": 1.5, "in": 0.2, "out": 0.3, "ease": "back", "hold": false }
{ "t": 4.0, "who": "ding", "add": { "squash": -0.2 }, "dur": 1 }
```
`set` blends the final pose toward the values (after styling, so it always wins); `add` offsets.
`hold: true` keeps the values to the end of the clip. Eases: `linear in out inOut smooth back elastic bounce step`.

**Script reactions:** voice.json lines carry the script's `react` hints (`{ who, at, do }`); they fire
as gestures automatically. `"reacts": false` turns them off.

Channel ranges and meaning are in `../README.md`; out-of-range values are clamped.

### Freeze — `do: "freeze"`

```json
{ "do": "freeze", "who": "both", "t": "L7@end", "hold": 2.4, "snap": 0.08, "release": 0.45, "except": { "lid": 0.3 }, "mode": "rest" }
```
The host snaps to a dead-still pose and holds it, overriding **everything** — lip-sync, emotion,
gestures, blinks, gaze, breathing, sway, style motion (`spin` and resonance glow too). `who`: `ding`,
`yi` or `both`. `t` (or `at`, or `line` + `at`) starts it; `snap` s to get there (ease-out), `hold` s
held, `release` s back to the live performance with a small overshoot (the body "breathes out").
`mode: "rest"` (default) = the museum pose: every channel at its default — mouth shut, lid shut, eyes
front. `mode: "held"` = freeze whatever pose the host had at `t` ("caught mid-gesture, commits to it").
`except: { "<channel>": lag }` lets a channel arrive late, bouncing into place over `snap + lag`
seconds — YI's lid clattering shut after the rest of the vessel froze. Two more `except` forms:
`{ "gazeX": { "follow": true }, "gazeY": { "follow": true } }` keeps those channels live (the eyes track
the torch while the body is dead still); `{ "lid": { "hold": 0.6, "settle": 1.2, "ease": "inOut" } }`
keeps the channel's live value for `hold` s, then settles it into the frozen pose over `settle` s.
A `set`/`add` cue with `"overFreeze": true` beats a freeze for the channels it names. Raw `set` overrides don't
beat a freeze unless they say `"overFreeze": true`. Sets see `state.frozen.<who>` (0…1).

A writer's sfx pseudo-line in voice.json, `{ "i": 12, "sfx": "torch", "start": 31.2, "hold": 2.5 }`,
is a time reference like any line (`"L12"`, `"L12@end"` = start + hold) — so a freeze can be
`{ "do": "freeze", "who": "both", "t": "L12", "hold": 2.5 }`.

## Cameras — `shots`

```json
{ "t": "L1-0.1", "shot": "mcu-yi", "to": "cu-yi", "dur": 2, "ease": "inOut",
  "push": 0.2, "orbit": 10, "pan": 0, "rise": 0, "crash": true, "shake": 0.3, "roll": 0, "blend": 0, "step": null }
```
A shot holds until the next one (a cut). Named shots are computed from the puppets' `info`, so they
re-frame themselves if a rig changes:

| shot | |
|---|---|
| `wide` | both hosts, the set |
| `wide-high` | establishing, from above-left |
| `wide-low` | both from table height, monumental |
| `two-shot` | both faces, tighter |
| `mcu-ding` `mcu-yi` | medium close-up: most of the vessel |
| `cu-ding` `cu-yi` | close-up on the mask |
| `ecu-ding` `ecu-yi` | the eyes |
| `low-ding` `low-yi` | low hero angle, wide lens |
| `profile-ding` `profile-yi` | from the side |
| `ots-ding` `ots-yi` | over the OTHER host's shoulder onto this one |

Or ad hoc: `"shot": { "target": [x, y, z], "azimuth": 20, "elevation": 5, "w": 800, "h": 600, "fov": 30 }`
(world mm; DING stands ~1000 mm tall at x ≈ −390, YI ~667 mm on a riser at x ≈ +600).

**YI's named close shots aim high when subtitles or a ticker are on** (the bottom of the frame is
covered, and YI's mouth sits low on the vessel). Don't expect the named shots to change — approved clips
depend on them; use ad hoc framings instead. What two animators converged on:

| | clip 01 (subtitles) | clip 04 (subtitles + ticker) |
|---|---|---|
| YI MCU | `{ "target": [556, 610, 179], "h": 760, "azimuth": -13 }` | `{ "target": [556, 545, 179], "h": 840, "azimuth": -13 }` |
| YI CU | `{ "target": [570, 530, 179], "h": 560, "azimuth": -13 }` | `{ "target": [570, 480, 179], "h": 620, "azimuth": -13 }` |

Moves (over the shot's length, or `dur`, eased by `ease`): `to` (move to another shot), `push`
(fraction to dolly in; negative pulls out), `orbit` (degrees around the subject), `pan` / `rise`
(mm), `crash` (`true` or a factor: snap zoom in at the cut over `crashDur` 0.3 s), `roll` (degrees;
`rollTo` eases from `roll` to it over the shot with the shot's `ease`, and `"rolls": [{ "t", "to", "dur",
"ease" }]` keys it within the shot — e.g. match DING's tilt in a tow).
`shake` (handheld amount, overrides `style.handheld`), `step` (fps — stepped camera), `blend` (s —
ease from the previous shot instead of cutting). Stomps and lid-slams kick the camera by themselves.

Layouts:
- `"layout": "split", "left": "mcu-ding", "right": "mcu-yi", "gap": 0.006` — two viewports, remote-guest style.
- `"layout": "pip", "shot": "low-yi", "inset": "cu-ding", "corner": "top-left|top-right|bottom-left|bottom-right", "insetSize": 0.3`.

### News camera — snatched footage (opt-in per shot)

```jsonc
{ "t": "L3", "shot": "two-shot", "news": { "intensity": 0.6 },
  "whips": [ { "t": "L3@0.4", "to": "cu-yi", "dur": 0.35, "overshoot": 0.15 } ],
  "punch": [ { "t": "L3@0.8", "amount": 0.25, "dur": 0.3, "hold": false } ],
  "hunt":  [ { "t": "L3-0.2", "dur": 0.6, "amount": 3 } ] }
```
`news` (or `"news": 0.6`) replaces the gentle handheld with a seeded operator: wander plus
occasional jolts, `intensity` 0.1 = documentary … 0.5 = news crew … 1 = panic. `whips` — late
reframes: the camera notices and whips to another shot (any name or ad hoc framing), overshoots by
`overshoot` and settles. `punch` — a quick zoom-in and back (`hold: true` stays in). `hunt` — a
focus hunt: the picture blurs and breathes for `dur` (`amount` px of blur at 720p). Pair with the
overlay `live` (a court-style LIVE bug). All deterministic: same t, same wobble.

## Blocking — moving the hosts around

Where a host stands, keyed over time, separate from the pose channels (lean / squash / lift still
act on top). Either keyframes per host or verbs as cues:

```jsonc
"blocking": { "ding": [ { "t": "L5", "x": 120, "z": 300, "yaw": 50, "tilt": 0, "pitch": 0, "dur": 0.8, "ease": "inOut" },
                        { "t": "L6", "mark": "home-ding", "dur": 1.2 } ] },
"cues": [
  { "t": "L0",   "who": "ding", "do": "drag",    "to": [-60, 420], "dur": 3.4, "jolts": 4, "tilt": 10, "lift": 25 },
  { "t": "L1",   "who": "yi",   "do": "enter",   "from": "door", "to": "home-yi", "dur": 1.8 },
  { "t": "L2",   "who": "ding", "do": "hop-to",  "to": "home-ding", "dur": 0.9, "height": 260 },
  { "t": "L3",   "who": "yi",   "do": "move-to", "to": "centre", "dur": 1.6, "yaw": -10 },
  { "t": "L9",   "who": "yi",   "do": "exit",    "to": "off-right", "dur": 1.6 },
  { "t": "L4",   "who": "ding", "do": "tow",     "by": "yue", "dur": 6, "slack": 0.3, "offset": [-900, 0], "spring": 0.5, "jolt": 0.6 } ]
```
Fields: `x`, `z` (floor position, world mm — see Coordinates), `y` (height: lifted, on an altar),
`yaw` (° absolute; the default staging has DING 20, YI −24), `tilt` (° roll, "carried" askew), `pitch`
(° tipped back −, forward +). A keyframe changes only the fields it names; `mark` sets them from a
named mark. **Verbs:** `drag` (hauled in `jolts` heaves with a judder, tipping by `tilt`/`pitch`,
bumping up `lift` mm — for being carried across the frame while orating), `enter` (starts at `from`,
default the `door` mark, walks to `to`, default its home — a host whose first move is an entrance
waits off-stage until then), `exit` (to `to`, default `door`), `hop-to` (an arc `height` mm high),
`move-to` (a walk with a little gait bob; `bob: 0` glides), `tow` (attached to another host `by`
for `dur` s: follows it `slack` s behind with a little `spring` overshoot, at `offset: [dx, dz]` mm —
default the spacing they had when the tow began — taking a share (`jolt`) of the leader's bumps and
its tilt; drive the leader with `drag`/`move-to` and the towed host comes along). `to`/`from` take a mark name, `[x, z]`, or
`{ x, y, z, yaw }`; fields a mark doesn't give (often `y`) are kept.

### Tethers — a real chain between two hosts

Clip 24's "metal chain, not a rope": the AXE tows DING on a bronze chain.
```jsonc
"tethers": [ { "id": "chain", "kind": "chain",
  "from": { "who": "yue",  "at": "haftNear", "attach": "loop" },
  "to":   { "who": "ding", "at": "handleR",  "attach": "loop" },
  "length": 1350, "linkSize": 78, "t": 2.5, "until": "L9@end",
  "tension": [ { "t": "L4", "value": 1, "dur": 0.2 } ],   // optional: force taut / slack (0…1)
  "visible": [ { "t": "L6", "value": 0 } ], "ground": 0, "shiver": 1 } ],
"cues": [
  { "t": "L2@0.2", "who": "yue",  "do": "drag", "to": [-3300, 330], "dur": 3.2, "jolts": 3 },
  { "t": "L2@0.2", "who": "ding", "do": "tow", "by": "yue", "tether": "chain", "dur": 3.4, "slack": 0.35, "margin": 120 } ]
```
- A real 3D object: interlocking bronze links (alternating 90°), instanced, lit by the set, casting and
  receiving shadows, occluding and occluded; it rides the news camera and follow shots like anything else.
  Links ≈ `linkSize` mm long (60–90 reads as heavy ritual chain); the count comes from `length`.
- **Anchors** are points on the puppets that follow everything (blocking, tow/drag tilt and jolts, lean,
  squash, turn, hops, the AXE's chop and haftTwist): the board's named features (`face`, `top`, `mouth`,
  `faceTL` …), plus **DING `handleL` / `handleR`** (the top bar of each handle, riding the ear pivots) and
  **YUE `haftL` / `haftR` / `haftNear`** (the haft's ends; `Near` = the end facing the other anchor), or
  `point: [x, y, z]` in model mm, or `node` + `point`. `attach: "loop"` puts a bronze ring *around* the
  handle bar / haft and hangs the chain from it (`loopR` sets the ring radius, mm native).
- **Behaviour** (pure in t, no simulation): a parabolic sag whose arc length is `length`; it lies on the
  ground instead of sinking below `ground` (y, default 0); as the anchors approach `length` apart it pulls
  straight and taut, with a fine shiver scaled by how fast the hosts are separating (from blocking);
  `tension` keys can force taut (1) or slack (0). It never stretches: past `length` it is drawn straight
  and short and a warning prints the time ("tether "chain" overstretched at t = 12.40 s …") — keep the
  anchors inside.
- **With `tow`:** give the tow `"tether": "<id>"` and the towed host is kept within `length − margin`
  (default margin 150 mm) of the leader's ground point — anchors sit off the ground points, so if you
  still see the warning, raise `margin`. Drive the leader (`drag`/`move-to`); the towed host and chain follow.
- A handy close for this: an ad hoc shot with `"relativeTo": "ding"` (authored with DING at home) rides
  along with him — e.g. a tilt-down on the handle ring:
  `{ "shot": { "target": [-735, 950, -60], "azimuth": -25, "elevation": 38, "w": 760, "h": 520, "relativeTo": "ding" } }`.
- Demo: `podcast/clips/00-three-demo` (12–15 s) · stills: `podcast/review/tether/`.

**Marks:** `home-ding`, `home-yi` (their staging positions), `centre`, `front`, `back`, `left-of-ding`,
`right-of-yi`, `off-left`, `off-right`, `door` (= off-right unless the set has one). A set adds its own
with `marks: (layout) => ({ door: { x: 2400, z: 350, y: 0 }, altar: [0, -300] })`.

**Shots follow:** named shots are re-aimed every frame at where the hosts *are*. A host who has gone
far into the wings (an exit to an off-stage mark) is framed at his home spot, so `wide` keeps framing
the stage while he is dragged off. "The wings" = outside the set's declared playable extent
(set module `stage: { xMin, xMax, zMin, zMax }`, mm; e.g. the feast run `{ xMin: -4300, xMax: 6200 }`),
or, for sets that don't declare one, more than ~2.6 m from centre. `"style": { "offstageClamp": false }`
turns the clamp off for a clip.
**Set shots follow too:** `{ "shot": "news-mid", "follow": "ding", "lag": 0.3 }` moves a set's shot by
DING's displacement from his home spot (where the set authored it); a set can bake it in with
`relativeTo: "ding"` (no lag) or `follow: "ding", lag: 0.3` in its `shots()` spec. Contact shadows move with the hosts (and
fade as they leave the floor); a third puppet gets one if the set doesn't provide it. `"follow": "ding", "lag": 0.35` on a shot makes the camera trail the
host by that lag (named shots and ad hoc framings alike).

## Looks — `looks`

```json
{ "t": "L2", "look": "breaking-news", "dur": 0.5, "ease": "inOut", "keyI": 7 }
```
Keyframes cut (or blend over `dur`) between presets; any field below can be overridden per keyframe.
On a set with its own default look, `studio` (and a missing `look`) means **that set's** look — the
reference lighting re-lit for that scene — and `"set"` names it explicitly; the other presets still
apply on top of it.

| look | |
|---|---|
| `studio` | default: warm tungsten key, dark warm room, soft rim, gentle lamp flicker |
| `temple` | candle-dark: low orange key, strong lamp flicker, heavy vignette |
| `breaking-news` | cold hard key, red accent rim, blue wall, saturated & contrasty |
| `commercial` | bright high-key pale room, soft wrap light (pair with an `orbit` for a turntable) |

Fields: `exposure bg fogNear fogFar key keyI keySoft fill fillI rim rimI accent accentI sky ground ambI
env lamp lampI flicker wallGlow wallGlowI wall floor lacquer trim saturate contrast brightness vignette
tint tintA` (colours `#rrggbb`; see `looks.js`).

## Patina — `patina`

```json
{ "t": "L5@0.2", "who": "ding", "preset": "as-cast", "dur": 1.6 }
{ "t": 8, "who": "yi", "age": 0.15, "dur": 2 }
```
Ages or restyles the bronze over time, per host (`who` default both). `preset` is any kit
`PATINA_PRESETS` key (`as-cast`, `heirloom`, `houmuwu`, `met-fangyi`, `excavated-green`,
`malachite-crust`, `water-black`, `bronze-disease`, `nezu-blue`, `azurite-bloom` …); any `PATINA_PARAMS`
value may be set alongside or alone (`age` 0 = fresh from the mould → 1 = excavated is the master dial).

## Overlays — `overlays`

Every overlay has `type`, `from`, `to` (or `dur`) and `fade` (s, default 0.35).

| type | fields |
|---|---|
| `slate` | test slate, full screen: `clip`, `title`, `style` (puppetry under test), `look`, `take`, `date`, `notes` |
| `title` | show title card over the scene: `title` (POUR DECISIONS), `subtitle`, `episode` |
| `lower-third` | name chyron: `who`, optional `name`, `role`, `glyph`, `side: "right"` |
| `subtitles` | (on by default from voice.json, speaker-coloured; two speakers at once → two rows, each on its host's side) `enabled`, `names: true` (always prefix the speaker), `style: "board"` (small, unboxed), `position: "top"`; `from`/`to` limit them. Top level `"subtitles": false` turns them off, `"subtitles": { … }` sets the same options. Off-screen speakers (anyone not on stage, e.g. `herald`) are always named and set in italics; name/colour them with top-level `"speakers": { "herald": { "name": "Herald", "color": "#c9b8e6", "offscreen": true } }` |
| `ticker` | bottom crawl: `text: [items]`, `breaking: true` (red label), `label`, `speed` (px/s at 720p, 110) |
| `breaking` | big BREAKING banner, upper left: `headline`, `sub`, `label` |
| `card` | graphic card, `layout: "full" \| "inset"` (inset = upper right), `kicker`, `title`, `footer`, and `kind`: `poll` (`items: [{label, value %}]` — oracle-bone plastron, bars fill in) · `sponsor` (`name`, `tagline`) · `quote` (`text`, `by`) · `text` (`text`) |
| `bug` | corner "LIVE FROM YIN" tag: `text`, `live: false` hides the dot |
| `label` | small location tag: `text`, `at: top-left \| top-right \| mid-left \| mid-right \| bottom-left \| bottom-right` (mid-* = top of each split-screen half) |
| `end` | end card: `title`, `text`, `next`, `credits: []` |
| `live` | snatched-footage LIVE bug, lower left, Shang-court styled: `label` ("LIVE"), `place`, `note` (e.g. "xun 5 · day 3 · hour of the ox") |
| `chapter` | chapter card in the board palette: `number` (e.g. "II"), `title`, `sub`; `layout: "full"` (default, covers the frame) or `"lower"` (over the picture) |

Lower thirds and subtitles move up automatically while a ticker is on. Overlays never cover each
other cleverly — keep full-screen cards and slates apart in time, and keep an inset card on the side
of the frame without a face.

## The board — `board` (diagrams, explainers)

A calm, seekable diagram layer drawn in SVG over (or instead of) the scene: shapes draw themselves
on, numbers count, a graph builds, a cross-section assembles — and annotations can be pinned to the
real bronzes. Everything is a pure function of time, crisp at any render size. Demo:
`podcast/clips/00-board-demo/direction.json` · contact sheet: `node tools/film.mjs --board-test`
(→ `podcast/review/board/`, 13 labelled moments + `sheet.jpg` + ms/frame).

```jsonc
"board": {
  "layout": [ { "t": 0, "layout": "over" }, { "t": "L2", "layout": "strip", "dur": 1 } ],
  "camera": [ { "t": "L4", "center": [470, 300], "zoom": 1.7, "dur": 1.2 } ],
  "items":  [ { "id": "liq", "type": "curve", "axes": "ax", "data": [[0, 1085], [10, 1027]], "at": "L3@0.3" } ],
  "cues":   [ { "t": "L4@0.1", "id": "tin", "do": "count", "to": 12, "dur": 1.4 } ],
  "background": "board", "grid": false
}
```

**Board coordinates:** 1600 × 900 = the whole frame, origin top-left, y down (so 800, 450 is the
centre whatever the render size). Generous margins: keep content inside ~110…1490 × 60…840.

**Palette** (use the names, or any `#rrggbb`): `chalk` #ece3d0 (warm off-white: text, main lines) ·
`amber` #d9a04e (bronze / molten accent) · `verd` #6fb39a (patina green) · `cool` #86acd9 (the one cool
contrast) · `ember` #d8613f (heat, sparingly) · `dim` #6b6258 (guides, axes) · `grid` #24201c · `board`
#0f0d0c (the near-black background).

### Layout — where the hosts are
`layout` keyframes `{ t, layout, dur, ease, bg }` move between: `over` (the scene fills the frame, the
board only annotates — no background), `full` (board only; hosts not rendered), `strip` (hosts in a
strip along the bottom 30 %), `strip-top`, `inset` (hosts picture-in-picture bottom-right),
`inset-left`, `side` (hosts in the right third), or `"rect": [x, y, w, h]` (0…1 of the frame). With
`dur` the viewport and the board's hole morph between them. The hosts stay fully performed and
lip-synced in any layout; the `shots` you direct are framed **for that viewport** (pick `two-shot` /
`wide` for a strip, `mcu-*` for an inset). `bg` (0…1) = board background opacity (default 1, `over` 0); in the `over` layout a `bg` above 0 is a
blackout over the whole scene (pinned items and board items still draw on top), so no rectangle is needed.

### Items
Common fields: `id` (for cues), `type`, `z` (layer: higher draws above, within board items or within
pinned items), `at` (when it enters), `enter` (verb, default per type), `dur`
(enter duration, default 1 / 0.9 for text), `ease`, `until` (tidy exit at that time), `enterFrom: [dx, dy]`
(slides in from an offset while entering), `color`, `width` (stroke px), `fill` (a colour, or `"hatch"` — diagonal hatching in `hatchColor`, use `fillOpacity: 1`), `fillOpacity`, `dash`
(`true` or `"8 10"`), `in: "<group id>"` (or nest `items` in a group), `anchor` (see below), `label`
(+ `labelOffset`, `labelColor`, `labelSize`; placed at the end of a line/arrow or the tip of a brace).

| type | geometry | default enter |
|---|---|---|
| `line` | `from`, `to` | draw |
| `polyline` / `polygon` | `points: [[x, y] …]` (each point may be an anchor) | draw (fills fade in after) |
| `path` | `d` (SVG path data) | draw |
| `rect` | `rect: [x, y, w, h]`, `r` (corner) | draw |
| `circle` / `arc` | `c`, `r`, `a0`, `a1` (degrees, 0 = right, counter-clockwise) | draw |
| `arrow` | `from`, `to`, `bend` (px, curved), `headSize` | draw (head appears last) |
| `brace` / `bracket` | `from`, `to`, `depth` (bulges to the left of from→to) | draw |
| `text` | `text`, `x`, `y`, `size`, `align` (left/center/right), `font` (serif/sans/mono), `italic`, `weight`, `wrap` (px) | write |
| `label` | as text, smaller (26) | write |
| `formula` | `text` in a tiny markup: `\frac{a}{b}`, `x^{2}`, `x_{i}`, `\times \cdot \to \approx \deg \le \ge \pm \Delta` | write |
| `number` | `x`, `y`, `from`, `to`, `decimals`, `prefix`, `suffix`, `unit`, `thousands` (separator, default on ≥ 10 000) | count |
| `group` | `origin`, nested `items` — moves/scales/rotates/fades as a unit | fade |
| `axes` | `box: [x, y, w, h]`, `x: [min, max]`, `y: [min, max]`, `xticks`, `yticks` (steps), `xlabel`, `ylabel`, `xformat`/`yformat` | draw |
| `curve` | `axes`, `data: [[x, y] …]` (sample any function into points) | draw |
| `area` | `axes`, `data`, `base` (y value) or `between: "<curve id>"` | wipe (left → right) |
| `bars` | `axes`, `data: [[x, h] …]`, `barWidth` (x units), `colors` | grow (staggered) |
| `marker` | `axes`, `curve`, `follow: "<number id>"` (x = that number's value as it counts) or `x`; `readout: "{y} °C"` (`{x}`, `{y}`), `drops: false` | pop |

Any polygon / rect / path / area can enter with `"enter": "wipe"` and `"wipeFrom": "left" | "right" | "bottom" | "top"`
("rise from the bottom").

**Anchors — drawing on the real bronze.** Anywhere a point is expected you may give
`{ "who": "ding", "at": "faceTL" }` instead of `[x, y]`; an item with `"anchor": { … }` is placed at
that point (its `x`/`y` are then offsets). Anchors follow the puppet (lean, hop, turn) and the
camera (shake, moves) every frame, so the line stays on the metal. `at`: `face`, `mouth`, `top`,
`eye`, `base`, the mask corners `faceTL faceTR faceBL faceBR` and edges `faceL faceR faceTop faceBottom`
(the mask is the front wall: its corners are where the corner flanges / mould seams run), or any
`[x, y, z]` key of the puppet's `info`; or `"point": [x, y, z]` in the puppet's model space (mm, rest
pose; measure in `puppets.html`); `"node": "<rig node>"` uses that node's frame (e.g. YI's `knob`);
`"offset": [dx, dy]` in board units. Anchored items only show while the hosts' viewport is visible.
Pins follow the body (the rig's `model` node, under turn / lean / squash / lift / blocking), and an
item with any pinned point lives in screen space — the board camera doesn't move it; `scale` and
`pulse` on it pivot about its own projected shape (or `"about"`, below). Pinned items draw above
board items.

### Verbs — `cues: [{ t, id | ids, do, dur, ease, … }]`
`show` · `hide` · `fade { to }` · `draw { from, to }` / `undraw` (stroke reveal) · `write` (text wipes
on) · `move { to: [x, y] }` (its origin to there) or `{ by: [dx, dy] }` · `scale { to, about }` (`about`: `[x, y]` or an anchor — shrink a traced outline into a corner) · `rotate { to°
}` · `morph { to }` (a path `d` with the same command structure, or points/data of the same length —
points may be anchors, so one pinned outline can morph onto another) ·
`pulse { amount, color, about }` (a brief swell + glow) · `highlight { color, to: 1|0 }` (stays lit) ·
`color { to }` · `count { to, from }` (numbers) · `grow` (bars) · `wipe` (areas) · `set { props }`
(instant) · `clear` — a tidy exit (fade, small drop): `{ "do": "clear" }` with no ids clears
everything on the board, staggered; `"stagger": 0.035`. Verbs default to ~0.5–1 s and `inOut`.

**Camera on the board:** `camera` keyframes `{ t, center: [x, y], zoom, rotate, dur, ease }` pan and
zoom the board (not the anchored annotations), so one big diagram can be explored.

### Worked example (from the demo)

A piece-mould assembling around a clay core, then the pour:
```jsonc
{ "id": "mould", "type": "group", "origin": [800, 460], "at": "L6-0.2", "items": [
  { "id": "core", "type": "path", "d": "M700 300 L900 300 L900 600 L700 600 Z", "fill": "dim", "fillOpacity": 0.45, "color": "dim", "at": "L6@0.05" },
  { "id": "pl", "type": "polygon", "points": [[540,250],[686,250],[686,622],[540,622]], "fill": "chalk", "fillOpacity": 0.12, "enter": "fade", "enterFrom": [-260, 0], "at": "L6@0.2" },
  { "id": "pr", "type": "polygon", "points": [[914,250],[1060,250],[1060,622],[914,622]], "fill": "chalk", "fillOpacity": 0.12, "enter": "fade", "enterFrom": [260, 0], "at": "L6@0.28" },
  { "id": "s1", "type": "line", "from": [540, 624], "to": [686, 624], "color": "amber", "dash": "6 8", "at": "L6@0.62" },
  { "id": "seamArrow", "type": "arrow", "from": [430, 540], "to": [536, 618], "bend": -30, "color": "amber", "label": "seam", "labelOffset": [-120, -90], "at": "L6@0.75" },
  { "id": "metal", "type": "path", "d": "M686 250 L700 250 L700 600 L900 600 L900 250 L914 250 L914 622 L686 622 Z", "fill": "amber", "fillOpacity": 0.85, "enter": "fade", "at": "L9@0.45", "dur": 1.6 } ] },
{ "id": "kg", "type": "number", "x": 1270, "y": 300, "from": 0, "to": 832.84, "decimals": 2, "suffix": " kg", "color": "amber", "at": "L9@0.4", "dur": 2.4 }
// cues: { "t": "L6@0.55", "id": "core", "do": "morph", "to": "M690 300 L910 300 L880 600 L720 600 Z" },
//       { "t": "L9-0.3", "id": "mould", "do": "move", "to": [700, 470] }, { "t": "L9-0.3", "id": "mould", "do": "scale", "to": 0.8 }
```
"Melting point vs tin %", with a marker riding the curve as a number counts:
```jsonc
{ "id": "ax", "type": "axes", "box": [170, 80, 820, 430], "x": [0, 25], "y": [850, 1100], "xticks": 5, "yticks": 50, "xlabel": "tin, % by weight", "ylabel": "melts at, °C", "at": "L3@0.1" },
{ "id": "liq", "type": "curve", "axes": "ax", "data": [[0,1085],[5,1062],[10,1027],[15,988],[20,945],[25,897]], "at": "L3@0.3", "dur": 1.6 },
{ "id": "zone", "type": "area", "axes": "ax", "data": [[10,1027],[15,988],[20,945]], "base": 850, "color": "verd", "at": "L3@0.7" },
{ "id": "tin", "type": "number", "x": 1240, "y": 430, "from": 0, "to": 20, "prefix": "Sn ", "suffix": " %", "decimals": 1, "color": "cool", "at": "L3@0.6", "dur": 2.4 },
{ "id": "mk", "type": "marker", "axes": "ax", "curve": "liq", "follow": "tin", "readout": "{y} °C", "at": "L3@0.6" }
// cues: { "t": "L4@0.1", "id": "tin", "do": "count", "to": 12 }  → the marker slides back up the curve
```
(The demo's liquidus numbers are illustrative; the writer's sourced values go in clip 21.)

Subtitles that suit the board: `"subtitles": { "style": "board" }` (smaller, no box) and/or
`"position": "top"`, or `false`. Chapter cards: overlay type `chapter`.

## Worked example

`podcast/clips/00-demo/direction.json` exercises everything (every style, ten shots incl. split and
picture-in-picture, two dozen gestures, every overlay, four looks, patina keyframes). A small one:

```json
{
  "seed": 3,
  "style": { "puppetry": "full", "look": "studio" },
  "lines": { "1": { "emotion": "conspiratorial", "listener": "skeptical" } },
  "styles": [ { "from": "L2", "to": "L2@end", "puppetry": "muppet", "who": "yi" } ],
  "shots": [
    { "t": 0, "shot": "wide", "push": 0.1 },
    { "t": "L1-0.1", "shot": "ots-yi" },
    { "t": "L2@0.5", "shot": "cu-yi", "crash": true, "shake": 0.4 },
    { "t": "L3", "layout": "split", "left": "mcu-ding", "right": "mcu-yi" }
  ],
  "cues": [
    { "t": "L0@0.8", "who": "yi", "do": "eye-roll" },
    { "t": "L2@0.6", "who": "ding", "do": "double-take" },
    { "t": "L3@end", "who": "listener", "do": "lid-slam" },
    { "t": 6.0, "who": "ding", "set": { "earL": 1, "earR": -1 }, "dur": 0.8 }
  ],
  "looks": [ { "t": "L3", "look": "breaking-news" } ],
  "patina": [ { "t": "L3", "who": "ding", "preset": "as-cast", "dur": 3 } ],
  "overlays": [
    { "type": "lower-third", "who": "ding", "from": "L0@0.1", "to": "L0@0.8" },
    { "type": "ticker", "breaking": true, "from": "L3", "text": ["Turtles consulted", "Millet steady"] },
    { "type": "card", "kind": "poll", "layout": "inset", "from": "L3@0.2", "dur": 4,
      "title": "Ask again?", "items": [ { "label": "Yes", "value": 12 }, { "label": "No", "value": 88 } ] }
  ]
}
```

## Building a set

A set is the scene the two hosts stand in: geometry, practical lights, the light rig, a default look,
optionally where the hosts stand and how the cameras may move. One file per set, no registry:

```
src/podcast/show/sets/<id>.js      auto-discovered (import.meta.glob); files starting with _ are not listed
src/podcast/show/sets/_template.js copy this — a complete small set (floor, backdrop, glow, 2 lamps, embers)
src/podcast/show/sets/studio.js    the default set (approved clips render on it — don't edit)
src/podcast/show/set-kit.js        shared helpers (import from '../set-kit.js')
```

Try any set on any clip without touching the clip: `podcast.html?clip=01-cold-open&set=<id>` on the dev
server, `node tools/film.mjs 01-cold-open --set <id> --stills 3,8,20` (→ `podcast/review/01-cold-open--<id>/`),
`node tools/film.mjs 01-cold-open --set <id> --to 12` (→ `podcast/out/01-cold-open--<id>_0-12.mp4`;
`--name` picks another basename).

### The interface

```js
export default {
  id: 'my-set', title: 'One line for the sheet',
  look: { … },                       // optional default look (fields over LOOKS.studio; or a preset name)
  staging: (defaults, { info }) => ({ ding: { z: -40 }, yi: { y: 0 } }),   // optional (or a plain object)
  shots: (layout, kit) => ({ 'altar-high': { target: [x, y, z], azimuth, elevation, w, h, fov } }), // optional
  safe: (layout, kit) => ({ min: [x, y, z], max: [x, y, z] }),             // optional camera box
  build(ctx) { … return { update(t, state), contacts, dispose } },
}
```

**`build(ctx)`** runs once per load. `ctx = { THREE, kit, renderer, scene, root, layout, options, id }`:
- `root` — an empty Group already in the scene: **put everything (meshes, lights, targets) under it**;
  the engine removes and disposes it when the set changes. Set `scene.environment` (use
  `kit.environment(renderer)`); the fog/background/exposure are set by `rig.apply` each frame.
- `layout` — the hosts as staged, world mm, rest pose: `layout.ding` / `layout.yi` each have
  `base` (ground point under the centre, Vector3), `yaw` (rad), `scale`, `H W D` (height, width, depth),
  `face` (centre of the mask, Vector3), `faceW faceH`, `eye`, `mouth`, `top`, `extentL extentR`
  (x extent), `box` (world Box3), `info` (the puppet's own measurements). Plus `layout.riser` (the YI
  height that levels the eyes), `layout.daisH` (130, the studio dais thickness), `layout.staging`.
- `options` — `direction.style.setOptions`.

Return a **SetInstance**:
- `update(t, state)` — called every frame before rendering. **Must be a pure function of `t` and
  `state`** (see Determinism). `state = { t, look, speaking: {ding, yi}, level: {ding, yi} (0…1
  loudness), ring: {ding, yi} (resonance glow), hidden: {ding, yi}, poses, layout, shot, camera: { pos,
  target, fov } }`. `look` is the blended look for this frame — apply it (lights, fog, materials).
- `contacts` — `{ ding, yi }` meshes the engine hides with a hidden host (contact shadows).
- `dispose()` — anything extra to free (geometry/materials/textures under `root` are freed for you).
- `object` — optional; if you build into your own Group, return it and the engine parents it to `root`.

**`look`** — your default look, used unless the direction names another. Give any fields of
`LOOKS.studio` (see `looks.js`) and any of your own (e.g. `haze: 0.4`, `embers: 1`): your own fields
blend through look keyframes too, so a direction can animate them. Directions' preset keyframes
(`temple`, `breaking-news` …) apply on top of your look.

**`staging`** — receives the default staging and returns any part of it to change:
`{ ding: { x, y, z, yaw, height }, yi: { … }, riser, daisH }` — x/y/z = the ground point under the host
(mm), `yaw` in degrees (+ turns toward screen-right), `height` in mm (sets the scale; keep DING ≈ 1.5 ×
YI). Defaults: DING `{ x: −390, y: 0, z: 0, yaw: 20, height: 1000 }`, YI `{ x: 609, y: 305, z: 60,
yaw: −24, height: 667 }` — YI at y = 305 is standing on the studio's riser. If you drop the riser, set
`yi.y` to your surface's height (an altar top, a trench floor `y: −300` for "half buried" …); the
standard shots follow the hosts automatically.

**`shots`** — extra named shots, or new aims for standard ones (`wide`, `mcu-yi` …) on your set. Each is
an ad hoc framing (world mm): `{ target, azimuth (° from +Z, + = from screen-right), elevation, w, h,
fov, dist? }`, or the name of another shot (alias). **`safe`** — a box the camera may not leave; a
standard shot whose camera would be outside is pulled in along its line of sight (tighter framing).
Use it for walls close behind the camera side, ceilings, a glass case.

### Set parameters — `state.params`

A direction can drive named values in your set (the museum guard's torch, a door, a fire's size).
The set declares its parameters and their defaults on the module, and reads them, eased, each frame:

```js
export default { id: 'museum-night', params: { torch: { x: -1.2, y: 0, on: 0, intensity: 1 } }, … ,
  build(ctx) { … return { update(t, state) { const { x, y, on, intensity } = state.params.torch … } } } }
```
```jsonc
// direction.json
"set": { "params": { "torch": [
  { "t": 0,        "x": -1.2, "on": 0 },
  { "t": "L4@0.6", "on": 1, "dur": 0.3 },                 // fields you don't name keep their value
  { "t": "L4@0.6", "x": 1.2, "dur": 2.2, "ease": "inOut" }, // sweep left → right across the glass
  { "t": "L5",     "on": 0, "dur": 0.4 } ] } }
// or the same as cues:  { "t": "L4@0.6", "param": "torch", "x": 1.2, "dur": 2.2 }
```
Each keyframe holds any numeric fields. **Easing is per field:** a keyframe takes over only the fields
it names, each easing from that field's current value — even mid-ease — over `dur` (0 = cut; eases as
in cues). So a `spill` key landing in the middle of a torch sweep leaves `x` sweeping on. (Keys that
don't overlap behave exactly as before.)
**"Not keyed" convention:** a set may declare a sentinel default (museum-night: `on: -1` = the set's
own built-in torch behaviour). The first key for that field should then **cut** (`dur` 0 or omitted) —
easing from −1 would sweep through meaningless values. A bare `{ "t": 3, "value": 0.5 }` works for one-number parameters (read
`state.params.<name>.value`). Before the first keyframe the module defaults apply; a parameter the
direction never mentions stays at its defaults. **Torch (museum-night):** `x` −1…1 = screen-left…
right across the vitrine (beyond ±1 = off the glass), `y` −1…1 = low…high, `on` 0…1, `intensity`
(1 = normal).

### Coordinates

mm, Y up. The hosts stand on y = 0 (the studio's dais top; the studio floor is at y = −130), DING
screen-left around x = −390, YI screen-right around x = +609 (on a 305 mm riser), both facing +Z and
angled toward each other. Together they span x ≈ −890 … +850, height ≈ 1000 mm (DING) and 970 mm
(YI's top). **The camera lives on the +Z side**: the wide sits about 3–4 m out at z ≈ +3000, eye height
≈ 600–900; close-ups come within ~1 m of a face; `ots-*` sits behind/beside the other host; `profile-*`
swings ±78° to the side; `wide-high` rises ~26°. So keep the space x ∈ [−3000, 3000], z ∈ [−600, 5000],
y ∈ [0, 2500] free of walls, or declare `safe`. Backdrops typically sit 1.5–2 m behind the hosts
(the studio wall is at z ≈ −1700).

### The kit (`set-kit.js`)

| helper | what |
|---|---|
| `environment(renderer, { tint })` | the reflection environment the bronze needs (dim warm room + softbox); `tint` recolours it |
| `lightRig(scene, renderer, root, { aim, R, span, key, fill, rim, accent, shadowMap })` | the studio rig (key spot with shadows, fill, rim, accent, hemisphere); `rig.apply(look, t)` also sets exposure, background and fog; returns the flicker factor. Directions are `[azimuth°, elevation°]` from `aim` |
| `stageMetrics(layout)` | `{ span, cx, aim, R }` — what the rig is usually aimed with |
| `oilLamp(root, { x, z, y, seed, scale, stand, material })` | the studio practical: bronze stand, flame, halo, warm point light; `lamp.update(look, t, { lean, boost })` |
| `glowCard(root, { w, h, x, y, z, rotY })` | the additive warm pool on a back wall; `glow.set(color, k)` |
| `contactShadows(root, layout)` | the dark blot under each host (return it as `contacts`) |
| `riser(root, host, height, { lacquer, trim, w, d })` | a lacquer box with cinnabar bands whose top is at the host's feet |
| `microphone(root, host, side)`, `microphones(root, layout)` | the broadcast mics |
| `particles(root, { n, box, seed, size, color, speed, drift })` | deterministic embers / dust / ash (`speed` < 0 falls); `p.update(t, { wind })` |
| `materials.matte/lacquer/cinnabar/bronze/jade` | the studio's materials |
| `adder(root)` | `add(geometry, material, x, y, z, castShadow = true)` |
| `radialTexture(stops)`, `flicker(t, seed, amount)`, `noise1`, `fbm1`, `hash2`, `rng(seed)`, `smooth`, `ease` | textures and deterministic noise |

### The lighting DNA — what `studio` actually does

The client's favourite (clip 01's opening). Numbers are `LOOKS.studio` and `lightRig` defaults:
- **One dominant warm key** — SpotLight `#ffe0bf`, intensity **4.6**, no falloff, from **azimuth −34°
  (front-left), elevation 40°**, 4.2 × R from the aim point (R = 0.75 × span ≈ 1.3 m; aim = midway
  between the hosts at half DING's height), cone ≈ 20° with penumbra 0.6, 2048² soft shadow (radius 5).
  It rakes down across the relief, so every boss and flange casts a little shadow — that is what makes
  the bronze read. It flickers ±1.5 % (`flicker` 0.12) with the lamps.
- **Cool, weak fill** — directional `#c3cbd6`, **0.9**, from front-right (60°, 12°). Keeps the shadow side
  of the faces readable without flattening them.
- **Warm rim** — spot `#f0dcc4`, **3.2**, from behind-right (160°, 34°): lifts the silhouettes off the dark.
- **Low ambient** — hemisphere `#3a3631` / `#0c0b0a`, **0.35**. **Exposure 0.9**, ACES tone mapping.
- **Practicals in frame** — two oil lamps flanking the hosts, each a flame + additive halo + point light
  `#ffb060` (≈ 9·10⁵ cd × `lampI` 1, inverse-square, 4.5 m range): small warm sparkles in shot and a
  local warm spill on the floor.
- **The saturated warm glow behind the heads** — an additive radial card (2.4 × 1.5 span) on the back
  wall at 0.75 × DING's height, colour `#a35a24` × **0.55**, flickering with the key; it falls off into
  a near-black wall (`#211a14`) and background (`#0c0a08`, fog from 1.6 to 7 spans). That pool is the
  separation: dark bronze edges against warm glow.
- **Grade** — saturate 1.04, contrast 1.06, vignette 0.38.

### Keeping the faces readable
- The faces are the masks on the vessels' +Z walls. Whatever you build, the **key must reach both
  faces from the front-left-above** and nothing may shadow them (check `cu-ding` and `cu-yi`).
- Keep the background **darker than the faces** except a glow directly behind the heads; bright
  backgrounds (commercial look) need key and fill raised to match.
- Practicals (flames, glowing things) belong **beside or behind** the hosts, never between the
  camera and a face; their halos are additive and wash out what they overlap.
- Fog and haze go behind the hosts (`fogNear` ≥ 1.2 spans), never over the faces.
- Coloured light: tint the rim or accent, keep the key near-white-warm — the patina's greens and
  golds need a neutral-ish key to read.
- The bronze reflects `scene.environment`: a set without one makes the metal look black.

### Testing

```bash
node tools/film.mjs --set-test <id>      # → podcast/review/sets/<id>/  01-wide.png … 09-cu-yi.png, sheet.png, timing.json
```
The set test renders a fixed synthetic clip — DING talking (pompous) with YI reacting (side-eye) for
`wide two-shot mcu-ding cu-ding low-ding ots-ding`, then YI talking (smug) with DING leaning in for
`ots-yi mcu-yi cu-yi` — so every set is compared like for like, and measures the frame time. Then try
real clips: `node tools/film.mjs 01-cold-open --set <id> --stills 3,10,20,30` and in the preview.
Underscore files load by explicit id (`--set-test _template`).

### Performance budget
**≤ 40 ms per frame at 1280×720 with capture** (studio: ≈ 25 ms; seek+paint ≈ 9 ms). The set test prints
both numbers. Tips: one shadow-casting light (the key) — every extra shadow-casting spot re-renders
the scene into its shadow map each frame (twice in split screen), and point-light shadows cost six
renders: avoid them; make practicals emissive + a non-shadow point light; keep particles ≲ 2000 and
transparent overdraw small; ≲ 200 k triangles; generate textures (canvas) — no network; don't
allocate in `update`.

### Determinism (the one hard rule)
`update(t, state)` must depend **only** on `t` and `state`: no `Math.random`, no `Date`/`performance.now`,
no state carried from the previous frame (renders jump around in time and run in parallel workers).
Randomness: draw it at build time from `kit.rng('seed')`, or per frame from `noise1(t…)` / `hash2` /
`flicker(t, seed)`. Moving things are functions of `t` (see `particles`). The engine checks this by
rendering the same frame twice and after seeking elsewhere — the pixels must match.

## Hooks (for tools)

`window.__pod = { ready, load({ voice, direction, id, set? }) → Promise<{ duration, fps, warnings, puppets, set }>, seek(t) → Promise
(resolves once the frame is on screen), duration, fps, puppets ('real' | 'stub' | 'mixed'), info() }`.
`podcast.html?ui=0&render=1` = no chrome, no auto-load. The real puppets come from
`src/podcast/puppets/index.js`; if absent (or `?stub=1`) `stub-puppets.js` stands in.

## Files

`main.js` boot, hooks, preview (`?set=`) · `show.js` staging, set loading, render · `sets/*.js` sets · `set-kit.js` set helpers · `perform.js` performance layer ·
`gestures.js` · `emotions.js` · `camera.js` shots & moves · `looks.js` looks & patina tracks ·
`overlays.js` + `show.css` · `timeline.js` easing, noise, time refs ·
`stub-puppets.js`.
