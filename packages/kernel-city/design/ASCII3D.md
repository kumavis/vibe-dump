# The 3D ASCII cast kit (`cast=ascii3d`)

Every figure is a sculpture of monospace glyph cards, ramp-shaded on the GPU like an
ASCII renderer, with an emoticon face in a terminal window. It is **built on its toon
maker**: the toon is made first, its meshes are switched off, and the cards are skinned in
the shader to the toon's own joints. So `set(o)`, `calibrate()`, `point()`, poses, walk,
look, blink, emote, talk, props, puff, shimmer, ticket and jerk all belong to the toon by
construction.

Files (all under `src/world/ascii3d/`):

| file | what |
| --- | --- |
| `kit.js` | barrel: `import { ... } from './kit.js'` |
| `kit/atlas.js` | one shared atlas (16x13 cells, 64x96 px): `G(ch)` baseline, `F(ch)` centred, `TXT(ch)` text that prints where lit, `BLOCK`, `DROP`, `DISC`, `RAMP`, mouth cells `M.*`, `MOUTH_INK`, `TALK_OK` |
| `kit/shader.js` | `FAM` card families, `glyphMaterial(U)`, `coreMaterial(U)`, `makeUniforms()`, `KEY_LIGHT`, `NB = 16` |
| `kit/shell.js` | `Batch`, `revolve`, `coreGeo`, `surfaceOf`, `ring`, `arcPts`, `rAt`, `spow`; panel rules `decorate`, `belt`, `buttons`, `lapels`, `seam`, `pocket`, `stripe`, `printBand`, `nearRow` |
| `kit/rig.js` | `bindToToon(fig, opts)` returns `K`; `hideToon(fig)` |
| `kit/face.js` | `makeFace(K, spec)`, `FACE` (all 11 emotes), `EMOTES`, `mouthShape(key, lv, {shout})` |
| `kit/props.js` | card builders `page`, `paper`, `keyring`, `stamp`, `glow`, `lensCards`; live parts `fx`, `ticket`, `prompt`, `lens`, `tape`, `bandText` |
| `kit/voice.js` | `makeVoice3`, `giveVoice3`, `voiceOf`, `talkLevel`, `heldLevel`, `LV_UP` / `LV_DOWN` |
| `kit/check.js` | the contract: `runAscii3dContract(MAKERS, EXTRAS)`, `drawn(fig)`, `inkBox(k)`, `SAMPLES`, `HEIGHT` |
| `dee.js` | Dee (`makeDee`), the lab's sudo Dee (`makeSudoDee`), mini-Dee (`makeMini` = `makeAscii3dMini`); a worked example of everything below |
| `index.js` | `buildAscii3dCast(scene, script)`, `wantAscii3d()`, `MAKERS`, `EXTRAS`, `TOON_MAKERS`, `TOON_EXTRAS`, `KERNEL`, `HEIGHT`, `nightOf` |
| `lab.js` | lab variants `?lab&v=ascii3d-<id>` for every maker, plus `?lab&still&v=ascii3d-contract` |

To add a figure, write `src/world/ascii3d/<id>.js` exporting `make<Id>(seed)` and add it to
`MAKERS` or `EXTRAS` in `index.js`. Until a figure has a maker, `buildAscii3dCast` stands
the toon in for it and prints a warning once.

## A figure in 6 steps (see `dee.js`)

```js
import { makeGabby as toonGabby } from '../cast/gabby.js'
import { bindToToon, FAM, F, G, TXT, makeFace, surfaceOf, fx, ticket, bandText, page } from './kit.js'

export function makeGabby(seed = 0) {
  const fig = toonGabby(seed)                       // 1. the toon IS the figure
  const { torso, head, arms, hands, legs } = fig.parts
  const K = bindToToon(fig, {                       // 2. hide the toon, name the bones (<= 16 in total)
    kind: 'gabby', height: 1.2, seed: 5 + seed,
    bones: [['rig', fig.rig], ['torso', torso], ['head', head], ['upL', arms.l.tw], ['foreL', arms.l.e],
            ['handL', hands.l], ['upR', arms.r.tw], ['foreR', arms.r.e], ['handR', hands.r]],
    followers: [{ name: 'ribbon', base: 'handR', of: arms.r.e, k: 0.5, pivot: [0, 0, 0], axes: 'x' }],
  })
  K.shell('torso', BODY, { az: 1, ex: 2 }, (q) => ({ col: '#ff4f7b' }))   // 3. surfaces + navy cores
  K.shell('head', HEAD, { az: 0.9, ex: 2.6 }, (q) => ({ col: '#fff1d2', fam: FAM.HEAD, g: TXT('g') }))
  makeFace(K, { z: 0.3, window: [0, -0.03, 0.18, 0.15], surf: surfaceOf(HEAD, { az: 0.9, ex: 2.6 }) })  // 4. face
  ticket(K, { node: ticketGroupOf(fig), bone: 'handR' })                  // 5. props
  fx(K)
  K.finish()                                         // 6. four meshes, the set() hook, calibrate
  return fig
}
```

All geometry is in the toon's joint spaces, in rig units before calibration. Read the toon
file for its joints: for example the torso origin is at the hips and the head is a sphere
at its origin. **Never** move a toon joint and never change `fig.base`: the contract checks
that every point is within 1 cm of the toon and that the base scale is equal.

## `bindToToon(fig, opts)` returns `K`

`opts`: `{ kind, height, seed, bones: [[name, node], ...] (index 0 must be ['rig', fig.rig]), followers, palette: { ink, dim, cream, rootCol }, skirt: { top, len } }`

- **followers** (secondary joints): `{ name, base, of, k, pivot: [x,y,z] in base space, axes: 'x'|'xy'|'xyz' }`. The bone matrix is `M[base] · T(pivot) · R(k · of.rotation, masked to axes) · T(-pivot)`. Dee uses them for her coat tails (legs at 0.45) and her collar (neck yaw at 0.5). Use them for Odette's pages and quill, Gabby's ribbon, Rota's pinwheel droop and Pip's papers.
- `K.card(c)`: one static card on the skin. The card format is the same everywhere:
  `{ p, n, up, col, fam, g, w, h, roll, mode, slot, bone, bone2, w2 }`.
  - `g`: `-1` (the default) shades from the ramp; `TXT(ch)` prints text where lit and falls back to the ramp; `G(ch)` / `F(ch)` / `BLOCK` / `DISC` / `M.*` is a fixed glyph.
  - `mode`: 0 billboard; 1 billboard rolled along `up`; 2 lies on the surface (uses `n` and `up`); 3 hud.
  - `bone` and `bone2` take names or indices; `w2` is the blend weight of `bone2`.
- `K.shell(bone, profile, ropts, paint, opts)`: cards over a profile `[[r, y], ...]`, top to bottom, swept round +Y. Each cross-section is a superellipse; `ropts = { az, ex, dx, dy, lift }`.
  - `paint(q, ruleHit)` returns card overrides, or `null` to skip the card. `q = { p, n, row, col }`; column 0 is at the front and counts to the figure's left (+X).
  - `opts = { w, h, core: true, inset, fam, skin: (p) => [bone2, w2], seg, rules: [...] }`.
  - With `core: true` the shell also gets a navy core: the same superellipse, inset.
  - Panel `rules` run first (first hit wins): `belt(y)`, `buttons(spots)`, `lapels({y0,y1,x0,x1})`, `seam({x, below, back})`, `pocket({y})`, `stripe({y, glyph})`, `printBand(['PID','1312'], { y: [..], back })`, or your own `(q) => overrides | null`.
- `K.core(geo, bone, { fam, skin })`: any extra navy solid. Use `fam: 1` for a core that flares with the skirt.
- `K.prop(node, bone, cards, { when })`: static prop cards given in a toon prop group's own space. They are baked into the bone's space and shown while the group is visible, or while `when(o)` is true.
- Live cards are rewritten every `set()`. Reserve them with `K.reserveLive(n)`, then write them in `K.frame((o, t, ctx) => K.live.put(start + i, card))`.
- Dynamic prop cards: `K.reserveProps(n)` returns an offset; write `K.props.put(K.propStart + offset + i, ...)` and call `K.props.dirty()`.
- `K.frame(fn)` runs every `set()`, after the bone matrices. `ctx.M` holds the bone matrices; `K.U` holds the uniforms.
- `K.boneOff(name, on)` collapses a bone: every card on it vanishes. Use it to swap hats or hide a prop on a bone.
- `K.setRoot(on)` turns every glyph into a pink `#`. `K.setExec(name)` rebuilds the copy from a program name (12 characters at most). `K.setTape(text, offset)` sets the TAPE text (one tape per figure).
- `K.finish()` builds the four meshes (cores, skin, live, props), hooks `set()` and calibrates.
- After `finish()` the figure has `fig.ascii3d`, `fig.glyphs`, `fig.k3` (`=== K`), `fig.mood.set({ night, kernel, gain })`, `fig.hideToon()` (call it after anything that adds toon meshes, such as the toon's `exec`) and `fig.asciiHeight()`.

### Card families (`FAM`, in `aCol.a`)

| FAM | behaviour |
| --- | --- |
| `SHELL` | ramp-shaded surface type; `\| / \ _` silhouettes; the lattice thins on turning faces; the repaint sweep; far away it fills its cell with its colour weighted by ramp density (`@` about 0.9, `.` about 0.15) |
| `SKIRT` | `SHELL` whose hem flares and flutters (`skirt: { top, len }`; `K.U.uSkirt.value.z` is the flare) |
| `HEAD` | a shell of `TXT` text: the face window is cut out of it, brow holes, startle drop; far away it fills cream |
| `CROWN` | a shell that stays its own dark far away (hat crowns) |
| `SLEEVE` | a shell typed in rows of `=` and `-` with a lighter cream silhouette, so arms separate from the body |
| `PRINT` | a fixed glyph printed on a shell (belt, buttons, PID); culled round the back; swells 1.35 far away |
| `FRAME` | the window frame and thin rims: a fixed glyph that becomes a soft line far away |
| `FACE` | face cards: half turn to the camera, swell 1.8 far away |
| `NOSE` | the profile nose: `<` or `>` by screen direction, only near profile |
| `BADGE` | a fixed glyph off the shell (hat badges, the prompt): swells like a face |
| `PAGE` | prop text and paper: fixed, unshaded |
| `FX` | puff, shimmer, marks |
| `TAPE` | the glyph is read from the tape text at index `up.x + offset` |

## The face: `makeFace(K, spec)` (Dee's values are the defaults)

`spec = { bone: 'head', z, window: [x, y, hw, hh], surf, frame: 'round'|'staff'|null, eye: { sep, y, w, h, dots }, brow: { sep, y, w, h }, mouth: { y, w }, cheek: { x, y }, mark, think, sweat, nose, gaze, col: { face, frame, pink, teal, mark, ink } }`

- `z` is the face plane in head space.
- `surf(x, y)` returns `{ z, n }`; use `surfaceOf(profile, { az, ex })`. The frame cards sit on it.
- `frame`: `'staff'` draws a `+ - |` frame for kernel staff (Pip, operator, clerk, watchman); `'round'` is the teal `.--.` frame.
- `eye.dots: true` gives the simple dot eyes (mini and extras).
- `mouth.w` is the **ink width** of the shut mouth in head units (Dee: 0.09).
- Sizes scale off Dee's; pass smaller values for small heads.
- The face takes 17 live cards. Per-eye cards turn out 0.45, so the far eye drops away in profile.
- The face exposes `K.face.state = { key, lv, g, w, h, talk, held, shout }`, which the contract reads.

### The talking-mouth rules (built in; do not re-implement)

- Talk comes through the figure's voice: `giveVoice3`, done by `buildAscii3dCast`. The voice is held on twos; the level uses the typeset face's thresholds 0.2 / 0.55 / 0.82, with hysteresis down at 0.14 / 0.48 / 0.76. It is a pure function of `t`: the voice hands back the previous twelfth.
- A voice-over (`dee_vo`) never moves a mouth.
- The four levels:
  - L0: the emote's rest shape.
  - L1: a thicker, lowered line.
  - L2: the upper lip stays on the shut line and the lower lip drops.
  - L3: the lower lip becomes a small flat-topped soft curve, with the corners open.
- Every talking cell is at least 2.5 times wider than tall, measured from the atlas pixels. The mouth narrows from 54 px to 48 px as it opens, and it is never a ring.
- Families:
  - happy, chatty and sheepish talk through a smile (`SMILE`, `SMILE2`, then `SMILE3`, a small half-moon no taller than L2);
  - sad and worried use the same shapes rolled by π;
  - skeptical (flat shapes) and smug (smile shapes) talk from one side;
  - sleepy goes no higher than L1;
  - determined uses flat lips only (`L2F`).
- Surprised rests on the small `OH` (about 0.4 of the eye's width) and talks in the flat shapes.
- `set({ shout: true })` widens L3 by 20%, widens the eyes and shows `!`. Use it only where the script marks a shout.
- The mouth slides with the eyes and keeps a fixed distance below them. In profile it is the same card, half turned.

## Props (`kit/props.js`)

Card builders return card lists in whatever space you hand them to `K.prop`:

- `page(lines, { at, cw, ch, n, col, colOf, centred, mirror })` (use `mirror` on a back face)
- `paper(w, h, { at, n, col, cell })`
- `keyring(labels, { at, r, cols })`
- `stamp(text, { at, col, size })`
- `glow({ at, r, n, col, seed })`: a lantern's glow
- `lensCards({ at, r, col, handle })`: the magnifier

Live parts:

- `fx(K)`: puff and shimmer in ramp glyphs (40 live cards).
- `ticket(K, { node, bone })`: a `+---+` box in the toon's ticket group (that is the group `hands.r` holds with a single PlaneGeometry child).
- `prompt(K, { at, root })`: a steady `$ _`, or `# _`, while `set({ cursor })`.
- `lens(K, { bone, at, poses })`: comes out for think, crouch and lookup, or for `set({ lens })`.
- `tape(K, { bone, at, n, step, text(o), speed })`: a scrolling strip, for Tracy's tape or Gabby's ribbon.
- `bandText(K, { bone, y, r, az, text(o), col(o) })`: text round a hat band or cap band, such as `$`, the program's name, `/proc` or `root`.

## Budgets and the contract

Each figure has 4 draw calls (cores, skin, live, props) plus the toon's blob shadow. At most
12k triangles; minis and extras at most 4k. `set()` must stay under 0.1 ms. The mood comes
from `buildAscii3dCast` (`nightOf` and the `KERNEL` set). A world can set
`scene.userData.ascii3dLight` to move the key light.

```
npx vite build
node tools/ascii3d-contract.mjs --dist dist          # from a sandbox: KC_PKG=<package dir> node tools/ascii3d-contract.mjs --dist dist
MOUTHS=1 node tools/ascii3d-contract.mjs ...         # also list every emote x level mouth with its size
```

Checks: members, parts, points and methods; base scale equal to the toon's; height within 3%
of DESIGN; points within 1 cm across 25 samples; no toon mesh drawn; calls and triangles;
every emote at every talk level (plus shout) renders a calm mouth; mini `exec` and `root`;
the atlas's own mouth pixels. Determinism: no `Math.random`, `Date` or `performance.now` in
`src/`; seed every scatter from the figure's seed with `hash()`.

## How the cast is chosen

- `src/world/casts.js` lists the styles (`CASTS`: toon, typeset, ascii3d) and picks one:
  `?cast=` if it names one, else the world's default (Text Mode: typeset; every other world: toon).
- `world/characters.js` `buildCast` asks `castStyle()` and hands off to `buildAsciiCast`
  (typeset) or `buildAscii3dCast` (this kit); without `?cast=` nothing changes.
- The play bar's Cast picker (`index.html #cast`, `player.js`) reloads at the same second,
  keeping world and track; picking the world's own default drops `?cast=` from the URL.
- `src/lab.js` globs `./world/ascii3d/lab.js` beside `./world/ascii/lab.js`, so every
  `?lab&v=ascii3d-<id>` variant and `?lab&still&v=ascii3d-contract` are registered.
- `tools/perf.mjs` already counts instanced draws, so the glyph batches are measured correctly.

## The rest of the cast (`odette.js`, `rota.js`, `sudo.js`, `extras.js`, helpers in `body3.js`)

`body3.js` holds what those four files share (no kit changes):

- `stdBones(fig)`: the 11 joints of a `makeFigure` rig (rig, torso, head, arms, hands, legs).
- `typeHead(K, { r, squash, lines, seed, q, frame, dots, face, faceCol })`: Dee's head slab rescaled to the
  toon's own head sphere, printed with `lines`, plus `makeFace` with every size scaled to it. Returns
  `{ HEAD, az, k, kx, ky, front }`.
- `limbs(K, { C, q, legTop, legR, cuff, hand: { profile, paint }, legPaint, shoeK })`: sleeves, hands or gloves,
  trousers, shoes.
- `capCards(K, bone, {...})` and `peakCards(K, bone, peak, q)`: caps, pillboxes, peaks, eyeshades.
- `boxCards(w, h, d, {...})` and `textOn(text, {...})`: props built as boxes of type with a line of print.
- `moustache(K, { y, z, w, col })`: a two-row mat of small `~` in the window (hair, not a second mouth).

Things that are props (the props batch) rather than skin, so `asciiHeight()` matches the toon (which does not
measure them either): Odette's quill, Rota's stalk, pinwheel and broom, the watchman's lantern and glow.
Odette's seven pages are live cards that follow the toon's own page groups (their seeded scatter arcs), with
the stamp `[!]` / `[E]` in pink on an error and the text in mustard otherwise. Extras use coarse type
(`q = 1.5`) to stay under 4k triangles. A mode-1 card (billboard rolled along `up`) lays the glyph's x axis
along `up`, so a `|` that should run along `up` needs `roll: -Math.PI / 2`.
