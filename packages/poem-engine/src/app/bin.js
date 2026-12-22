// The parts bin. in / out name what a mechanism takes and gives, so that only things that fit together are combined.
// Scores 1..5: print = how likely it comes off the printer working, work = how reliably it calculates, build = how little assembly.
// proof: 'physics' simulated with friction, 'fit' every position checked for collisions, 'estimate' judged from the sums below
export const SLOTS = [
  { id: 'enter', name: 'Enter a word', ask: 'Turn a word into bars that are in or out' },
  { id: 'weigh', name: 'Multiply', ask: 'Let an input count for its weight, or not' },
  { id: 'add', name: 'Add up', ask: 'Collect everything that arrives at one unit' },
  { id: 'decide', name: 'Decide', ask: 'Enough? Then the next bar counts as 1' },
  { id: 'pick', name: 'Pick the word', ask: 'Find the word with the highest total' },
  { id: 'remember', name: 'Remember', ask: 'Bring back an earlier word (attention)' },
  { id: 'chance', name: 'Chance', ask: 'Make the next poem different' },
]
/** families: how a whole layer works. full = the generator can make the complete machine */
export const FAMILIES = {
  lock: { name: 'Locks', color: '#7A5AA6', full: true, weigh: 'pocket', add: 'anyblock', decide: 'slide', pick: 'popout', enter: 'card' },
  click: { name: 'Clicks', color: '#1F7A8C', full: true, weigh: 'tooth', add: 'star', decide: 'cam', pick: 'race' },
  ball: { name: 'Balls', color: '#5B6770', full: true, weigh: 'hole', add: 'column', decide: 'finger', pick: 'bail' },
  water: { name: 'Water', color: '#2F7FD0', weigh: 'cup', add: 'tank', decide: 'siphon', pick: 'rocker' },
  force: { name: 'Weights', color: '#8A6D3B', weigh: 'puck', add: 'beam', decide: 'tip', pick: 'rocker' },
  travel: { name: 'Travel', color: '#3F7D4E', weigh: 'step', add: 'cord', decide: 'magnet', pick: 'rocker' },
}
const m = (id, slot, fam, name, how, good, bad, print, work, build, proof, extra = {}) => ({ id, slot, fam: [].concat(fam), name, how, good, bad, print, work, build, proof, ...extra })
export const BIN = [
  m('card', 'enter', 'lock', 'Word cards', 'Teeth on the edge of a card push the bars that are 1. A ridge holds the card down.', 'Flat, loose parts only', 'A card per word, printed twice', 5, 4, 5, 'fit', { tile: ['lock', 'card'] }),
  m('key', 'enter', ['click', 'ball', 'water', 'force', 'travel'], 'Word keys', 'A flat key with teeth. One edge says “newest word”, the other “word before”.', 'Flat; quick to change the vocabulary', '29 keys to keep in order', 5, 5, 4, 'fit', { tile: ['key'] }),
  m('drum', 'enter', ['click', 'ball', 'water', 'force', 'travel'], 'Word drums', 'The teeth of all words stand around one roller. Turn it until your word is on top.', 'Two parts replace 29 keys', 'Tall print; teeth must be cleaned of strings', 4, 5, 5, 'fit', { tile: ['drum'] }),

  m('pocket', 'weigh', 'lock', 'Pocket shapes', 'A tooth sits in a pocket. Its shape is the weight: open, blocked at 1, or blocked at 0.', 'All weights of a layer are one print', 'Only three weight values', 5, 4, 5, 'fit', { tile: ['lock', 'combB'] }),
  m('tooth', 'weigh', 'click', 'Teeth on a bar', 'A 1 is a tooth. Slide the bar and its teeth line up with the wheels, or miss them.', 'Each input and its weights are one flat part', 'A bar per input', 5, 5, 4, 'physics', { tile: ['wheels', 1, /^bar/] }),
  m('hole', 'weigh', 'ball', 'Holes in a plate', 'A 1 is a hole that holds one steel ball. A slider opens the row if the input is 1.', 'One plate per layer; every ball is the same', 'Needs balls; look for empty holes before you open the gate', 5, 4, 4, 'physics', { tile: ['balls', 1, /^weights/], bought: 'steel balls, 4.5 mm' }),
  m('step', 'weigh', 'travel', 'Stepped tablet', 'A feeler sinks onto a step. The height of the step is the weight, so any value is possible.', 'Real-valued weights', 'Layer height rounds the value; a feeler per weight', 4, 3, 2, 'estimate', { cell: 'stepCell', solo: true }),
  m('puck', 'weigh', 'force', 'Pucks on an arm', 'A puck hung further out pulls harder. The distance is the weight.', 'Real-valued weights; can also be negative', 'One loose puck per weight', 4, 3, 1, 'estimate', { cell: 'beamCell' }),
  m('cup', 'weigh', 'water', 'Measuring cups', 'The size of a cup is the weight. If the input is 1, it is emptied into the tank.', 'Real-valued weights', 'A drop stays behind in every cup', 3, 3, 2, 'estimate', { cell: 'siphonCell', bought: 'water' }),

  m('anyblock', 'add', 'lock', 'Any block stops it', 'No adding at all: the bar slides only if every crossing lets it. That is a logical AND.', 'No error builds up, however many inputs', 'Cannot count, so the model needs more units', 5, 4, 5, 'fit', { tile: ['lock', 'combB'] }),
  m('star', 'add', 'click', 'Star wheel', 'Every tooth it rolls over clicks the wheel on by exactly one step. Rolling back undoes them all.', 'Exact, all printed, resets itself', 'Counts to 11, then starts again', 4, 5, 3, 'physics', { tile: ['wheels', 1, /^wheel/] }),
  m('column', 'add', 'ball', 'Ball column', 'Balls roll down a lane and stack up. The height of the stack is the sum.', 'Exact; a whole layer adds in half a second', 'Tall machine; the slope must be over 12°', 4, 5, 4, 'physics', { tile: ['balls', 1, /^(register|block)/], bought: 'steel balls, 4.5 mm' }),
  m('beam', 'add', 'force', 'Balance beam', 'Every puck adds its pull to the beam.', 'Adds and decides in one part', 'Pivot friction hides small differences', 4, 3, 2, 'estimate', { cell: 'beamCell' }),
  m('tank', 'add', 'water', 'Water level', 'Pour everything into one tank. The level is the sum.', 'Adds any amounts, in any order', 'Channels under 5 mm clog with surface tension, so it gets big', 2, 4, 3, 'estimate', { cell: 'siphonCell', bought: 'water' }),
  m('cord', 'add', 'travel', 'Cord over pulleys', 'Each slide takes up twice its travel of cord. The free end moves by the sum.', 'Full travel for every input, as in the Answering Machine', 'Cord is not printed; threading takes hours', 4, 4, 1, 'estimate', { cell: 'cordCell', bought: 'fishing line' }),
  m('gears', 'add', 'travel', 'Pinions between racks', 'Each rack moves twice its input, less the rack before.', 'All printed, no loss of travel', 'Friction multiplies: about ten inputs at most', 3, 3, 2, 'estimate', { cell: 'gearCell' }),
  m('tree', 'add', 'travel', 'Whiffletree', 'The middle of a bar moves by the average of its ends. Bars on bars average everything.', 'Flat and simple', 'The average shrinks as inputs grow: under ten inputs only', 5, 2, 3, 'estimate', { cell: 'treeCell' }),

  m('slide', 'decide', 'lock', 'The bar itself', 'A bar that slid counts as 1. Its teeth are the inputs of the next comb.', 'No extra part', 'Needs a spring for every bar', 5, 4, 5, 'fit', { tile: ['lock', 'combC'] }),
  m('cam', 'decide', 'click', 'Notched disc', 'The edge of the wheel has a notch for “too few”. The next bar slips in, or is stopped.', 'The threshold is part of the wheel', 'A different wheel for every threshold', 5, 5, 4, 'fit', { tile: ['wheels', 1, /^wheel/] }),
  m('finger', 'decide', 'ball', 'Finger on the stack', 'The next bar pokes the column at a fixed height and is stopped if a ball stands there.', 'Forgives 1.5 mm of error in height', 'One plate of floor heights sets every threshold', 5, 5, 4, 'physics', { tile: ['balls', 1, /^bias/] }),
  m('tip', 'decide', 'force', 'Tipping beam', 'The beam falls to the heavier side and rests on a stop.', 'Free with the balance beam', 'Weak push; the next layer needs help', 4, 3, 4, 'estimate', { cell: 'beamCell' }),
  m('siphon', 'decide', 'water', 'Siphon', 'At the crest the siphon starts and empties the whole tank.', 'A sharp threshold that resets itself, no moving parts', 'Leaks at every seam; a slow fill can dribble over', 2, 4, 4, 'estimate', { cell: 'siphonCell', bought: 'water, sealant' }),
  m('snap', 'decide', 'travel', 'Snap spring', 'Two bowed leaves jump to the other side once pushed past the middle.', 'One print, no assembly', 'Plastic creeps and tires after some thousand snaps', 4, 3, 5, 'estimate', { cell: 'snapCell' }),
  m('magnet', 'decide', 'travel', 'Magnet latch', 'Magnets at both ends pull the slide home once it is past the middle.', 'Never tires; crisp', 'Four magnets a unit, and each has to go in the right way round', 4, 4, 2, 'estimate', { cell: 'magnetCell', bought: 'disc magnets' }),

  m('popout', 'pick', 'lock', 'Bars that slide', 'Pull the last comb. The words that are allowed next step back from the row.', 'Shows every good word at once', 'All of them count the same', 5, 4, 5, 'fit', { tile: ['lock', 'combC'] }),
  m('race', 'pick', 'click', 'Race to the flag', 'A plate clicks all word wheels on together. The first pointer to stand up wins.', 'Exact, and ties are easy to see', 'A few more strokes per word', 4, 5, 4, 'fit', { tile: ['wheels', 2, /^(finish|fingers)/] }),
  m('bail', 'pick', 'ball', 'Falling bar', 'A bar comes down over all columns and lands on the tallest.', 'One part, one move', 'Must stay level across 28 columns', 4, 4, 5, 'fit', { tile: ['balls', 2, /^bail/] }),
  m('rocker', 'pick', ['water', 'force', 'travel'], 'Rocker', 'Two heights push up the ends of a rocker. It points to the higher one.', 'Works with any height', 'One fewer rockers than words, in rounds', 4, 3, 2, 'estimate', { cell: 'rockerCell' }),

  m('slots', 'remember', 'any', 'One compartment per kind', 'Every word has a kind. Its card goes in the compartment of that kind, on top of the last one.', 'Attention for free: the newest of each kind is always at hand', 'Only finds the latest word of a kind', 5, 5, 5, 'fit', { tile: ['memory'] }),
  m('rail', 'remember', ['click', 'ball', 'water', 'force', 'travel'], 'Rail and finder', 'The poem lies on a rail. A finder slides back and drops into the first card with a hole on its track.', 'Closest to real attention', 'A card for every word of the poem', 4, 4, 3, 'fit', { tile: ['rail'] }),
  m('window', 'remember', 'any', 'Nothing', 'Only the last two words are known.', 'Nothing to print', 'The poem forgets who it is about', 5, 2, 5, 'physics', { none: true }),

  m('you', 'chance', 'any', 'You choose', 'When several words tie, take the one you like.', 'Nothing to print; the poem becomes yours', 'Not random', 5, 5, 5, 'physics', { none: true }),
  m('spinner', 'chance', 'any', 'Spinner', 'Spin to choose between tied words.', 'Two parts, fair', 'One more step', 5, 5, 5, 'fit', { cell: 'spinnerCell' }),
  m('scoop', 'chance', 'ball', 'Scoop of balls', 'Scatter a few extra balls over the word columns.', 'A real temperature: more balls, wilder words', 'Too many balls break the grammar', 5, 3, 5, 'fit', { cell: 'spoonCell', bought: 'steel balls, 4.5 mm' }),
  m('galton', 'chance', 'any', 'Peg board', 'A ball falls through pegs. The compartment it lands in picks the word.', 'Lovely to watch', 'Favours the middle', 5, 4, 5, 'fit', { cell: 'galtonCell', bought: 'a steel ball, 4.5 mm' }),
]
export const byId = Object.fromEntries(BIN.map(b => [b.id, b]))
export const fits = (b, fam) => b.fam.includes('any') || b.fam.includes(fam)
export const PRESETS = [
  { id: 'lock', name: 'Three combs', line: 'Least assembly: four plates and a stack of cards', layers: ['lock', 'lock'], pick: { enter: 'card', remember: 'slots', chance: 'you' } },
  { id: 'click', name: 'Star wheels', line: 'Counts exactly, everything printed', layers: ['click', 'click'], pick: { enter: 'drum', remember: 'slots', chance: 'spinner' } },
  { id: 'ball', name: 'Steel balls', line: 'Fastest sum, most fun to watch', layers: ['ball', 'ball'], pick: { enter: 'drum', remember: 'slots', chance: 'scoop' } },
  { id: 'mixed', name: 'Mixed', line: 'Star wheels think, balls vote', layers: ['click', 'ball'], pick: { enter: 'drum', remember: 'slots', chance: 'scoop' } },
]

/** How far the sum of n arriving ones (of N inputs) may be off, as a spread in units of one count. play = looseness of the joints in mm */
export const ERROR = {
  star: (n, N, play) => play > .45 ? .25 * Math.sqrt(n) * (play - .4) * 8 : 0, column: (n, N, play) => .012 * Math.sqrt(n), anyblock: () => 0,
  beam: (n, N, play) => Math.hypot(.03 * Math.sqrt(n), .29 * .3 * 1.8 / 40 * (n + 10) * (1 + play * 4)), tank: n => .05 * Math.sqrt(n),
  cord: (n, N, play) => Math.hypot(Math.sqrt(N) * .58 * play / 9.5, .004 * n), gears: (n, N, play) => Math.sqrt(2 * N) * .29 * (play + .1) * 2 / 9.5 * (1 + N / 25), tree: (n, N, play) => .29 * play * 1.4 / (4.75 / N),
}
/** chance that one unit is read wrongly when the true sum is half a count from the threshold */
export const misread = s => { if (s < 1e-6) return 0; const z = .5 / s / Math.SQRT2, t = 1 / (1 + .3275911 * z); return (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z) }
export const maxInputs = (id, play) => { for (let N = 2; N <= 400; N++) if (misread(ERROR[id](N / 2, N, play)) > .001) return N - 1; return 400 }
