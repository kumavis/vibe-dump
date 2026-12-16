// The three ways to dress the cast, chosen by ?cast= in any world:
//
//   toon     the cartoon cast (world/cast/*.js)
//   typeset  each figure a character made of characters (world/ascii/,
//            design/TEXTMODE.md)
//   ascii3d  each figure a sculpture of shaded monospace glyphs with an
//            emoticon face in a terminal window (world/ascii3d/, design/ASCII3D.md)
//
// Without ?cast= each world keeps its own cast: Text Mode the typeset one,
// every other world (the clockwork film, and any world added later) the toon.
// All three honour the same contract (world/characters.js buildCast), so the
// director never knows which it is driving.
export const CASTS = [
  { id: 'toon', label: 'Toon cast' },
  { id: 'typeset', label: 'Typeset cast' },
  { id: 'ascii3d', label: '3D ASCII cast' },
]
const WORLD_CAST = { textmode: 'typeset' }

// the cast a world wears when the URL doesn't say
export function defaultCast(world) {
  return WORLD_CAST[world] || CASTS[0].id
}

// the cast style for this page: ?cast= if it names one, else the world's default
export function castStyle(search = typeof location !== 'undefined' ? location.search : '') {
  const q = new URLSearchParams(search)
  const want = q.get('cast')
  return CASTS.some((c) => c.id === want) ? want : defaultCast(q.get('world'))
}
