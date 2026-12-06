# POUR DECISIONS — the bronze puppet show

A parody politics podcast hosted by two late-Shang (12th c. BCE) ritual bronzes,
built on the Taotie Kit and rendered offline to video. This file is the
interface contract between the four parts. Units mm, Y up, front = +Z (as KIT.md).

```
podcast.html            the show page (engine)        src/podcast/show/**      tools/film.mjs
puppets.html            the pose lab (rig)            src/podcast/puppets/**   tools/pose-sheet.mjs
podcast/scripts/*.json  what is said (writer)
podcast/clips/<id>/     voice.json + audio.wav (voice pipeline, tools/voice/**)
                        direction.json (animator: shots, cues, overlays, style)
podcast/out/*.mp4       rendered clips                podcast/review/**  stills and contact sheets
```

## Cast

| id     | vessel                                   | role |
|--------|------------------------------------------|------|
| `ding` | fangding — four-legged meat cauldron, two upright handles; modelled on the Houmuwu ding | DING: the heavyweight palace insider. Slow, pompous, establishment. |
| `yi`   | fangyi — small lidded wine box shaped like a roofed shrine; modelled on the Met fangyi | YI: quick, gossipy, sharp. Wine-side of the altar. |

## Puppet contract — `src/podcast/puppets/<id>.js`

```js
export default {
  id: 'ding', name: 'Ding',
  async build(kit, { quality = 1, onProgress } = {}) → Puppet
}
Puppet = {
  id,
  object,          // THREE.Group, origin on the ground under the centre, face toward +Z, native mm
  info: {          // rest-pose measurements in mm, for framing and set dressing
    height, width, depth,
    face: { center: [x, y, z], width, height },   // the main mask on the +Z wall
    eyeLine,                                       // y of the eyes
    mouth: [x, y, z], top: [x, y, z],
  },
  channels,        // { <name>: { min, max, default, doc } } — everything setPose understands
  setPose(pose),   // partial { channel: value }; missing channels take their default.
                   // PURE: the look depends only on this call's pose — no time, no history, no randomness.
  materials,       // every patina material in use, so the show can age / restyle the bronze
  dispose(),
}
```
`src/podcast/puppets/index.js` exports `PUPPETS = { ding: () => import('./ding.js'), yi: () => import('./yi.js') }`.

### Channels every puppet implements (normalised; clamp out-of-range input)

Face — the taotie mask is the face; its islands are the moving parts.

| channel | range | meaning |
|---|---|---|
| `jaw` | 0…1 | mouth opening: jaw islands drop / part, a dark mouth shows |
| `mouthWide` | −1…1 | pucker (oo) … wide (ee) |
| `smile` | −1…1 | frown … grin (mouth corners / jaw hooks) |
| `blinkL` `blinkR` | 0…1 | eyelid closure |
| `eyeWide` | −1…1 | squint … bugged |
| `gazeX` `gazeY` | −1…1 | pupil direction (+X = the puppet's left, i.e. screen right when facing camera; +Y up) |
| `browL` `browR` | −1…1 | brow / horn island lowered … raised (L = +X side) |
| `browTilt` | −1…1 | sad (inner ends up) … angry (inner ends down) |
| `browGain` | 0.5…3 (default 1) | DING / YI only, opt-in: brow acting range. 1 = the original brow rig exactly; > 1 = more lift / drop / tilt, the arch reshaping, a cocked brow on asymmetric poses (clamped clear of eyes, horns, rim), and from 1 → 1.6 a legibility treatment (dark soot halo in the ground round the brow, the brow burnished, more stand-off). Set by the show from `direction.style.brows` (see `show/README.md`) |
| `snout` | 0…1 | nose scrunch / flare |

Body — rigid bronze doing un-bronze things.

| channel | range | meaning |
|---|---|---|
| `lift` | 0…1 | hop: 1 = raised 25% of its height off the ground |
| `squash` | −1…1 | squash … stretch (volume-preserving, pivot at the ground) |
| `leanX` | −1…1 | side tilt, ±15° about the ground contact |
| `leanZ` | −1…1 | bow toward camera (+) / rear back (−), ±15° |
| `turn` | −1…1 | expressive yaw, ±45° (+ = toward the puppet's left / +X) |
| `glow` | 0…1 | light from inside the vessel / mouth (voice-as-resonance style) |

Character extras: `ding` — `earL` `earR` (−1…1, the handles waggle), `legFL` `legFR` `legBL` `legBR`
(0…1, leg lift, for stomps and shuffles). `yi` — `lid` (0…1, lid flaps open on a rear hinge — a
second, bigger mouth), `lidTilt` (−1…1, lid askew like a tipped hat), `lidHop` (0…1, lid jumps
straight up), `knob` (−1…1, roof-knob wobble).

Rest pose (all defaults) must read as the museum object: nothing visibly "rigged".

## Script — `podcast/scripts/<clip>.json` (writer)

```json
{ "id": "01-cold-open", "title": "Cold open", "logline": "…", "targetSeconds": 35,
  "lines": [
    { "speaker": "ding", "text": "what the subtitle shows", "say": "optional respelling for the voice (pinyin names!)",
      "emotion": "smug", "gap": 0.35, "speed": 1.0,
      "react": [ { "who": "yi", "at": 0.6, "do": "eye-roll" } ] }
  ] }
```
`gap` = seconds of silence before the line (negative = talks over the previous line). `react.at` =
fraction through the line. `emotion` and `react.do` are free text for the animator.
A line may instead be a sound: `{ "sfx": "chime" | "gong" | "crack" | "pour", "gap": 0.2 }` (synthesised
by the voice pipeline; it appears in voice.json as `{ "sfx": …, "start", "end" }` and in `env.sfx`).

Staging convention: DING sits screen-left, YI screen-right (on a riser, so the eye lines meet);
the mix pans them slightly the same way.

## Voice — `podcast/clips/<clip>/voice.json` + `audio.wav` (tools/voice)

```json
{ "id": "01-cold-open", "fps": 30, "duration": 36.4, "sampleRate": 24000,
  "lines": [ { "i": 0, "speaker": "ding", "text": "…", "emotion": "smug", "start": 1.0, "end": 4.62,
               "react": [ … ] } ],
  "env": { "ding": [0, 0.02, 0.4, …], "yi": [ … ] } }
```
`env[speaker]` = that speaker's loudness per video frame, 0…1 (smoothed, normalised per clip) —
lip-sync drives from this. `audio.wav` is the finished mix (voices, processing, room).

## Direction — `podcast/clips/<clip>/direction.json` (animator)

Defined by the engine (`src/podcast/show/README.md`): style block (puppetry mapping, stepped frame
rate, patina, lighting), shots (camera), cues (gestures and pose overrides), overlays (slate, title,
lower thirds, subtitles, graphics).

## Render

`node tools/film.mjs <clip> [--out podcast/out] [--fps 30] [--size 1280x720] [--from s --to s] [--stills t,t,…]`
steps the page frame by frame (`window.__pod.seek(t)` is deterministic: same t → same pixels) and
muxes `audio.wav`. It runs its own Vite dev server on a free port, so several people can render at
once without sharing a `dist/`.
