// Every sentence and number about the state of the project that the app shows. Source: docs/proposal.md. After the review, change it here and nowhere else.
// Labels: sliced (a slicer worked it out), simulated, computed, estimated.

export const STATUS = {
  head: 'Proposed, drawn whole, not yet through review: do not print.',
  lines: [
    'Nothing here has been printed.',
    'Two drawings of the whole machine exist. Each passed its designer’s checks and then failed an independent review.',
    'The logic, the pegs and the margins of the geometry held both times: 0 of about 20,000 words differ between the solids and the model.',
  ],
  ask: 'Why the second drawing would not write correct words',
  why: [
    'The pawl of the search stops the axle from turning back. About 9 words in 10 need that to read a memory disc. The disc then slips and the memory is lost without a sign.',
    'The axle is too heavy for the clicks that drag it, unless the right handle is turned only once in 5 to 12 seconds (simulated from estimated forces).',
    'Gears, code plates and staves carry no marks, so they are easily put on wrong. Many fits have only 0.05 mm a side, and in about half the machines a ring would not go on (computed).',
  ],
  next: 'A third round is curing these.',
}
/** said wherever the drawn machine or its numbers are shown */
export const DRAWING = 'Second drawing, will change'
export const PICTURE = 'This is the second drawing, which failed its review. The picture shows every part where the plan wants it, not the faults the review found.'

/** [what, value, label, note] */
export const FACTS = [
  ['Size', '457 × 465 × 391 mm', 'from the solids', 'along the axles, deep, high'],
  ['Parts', '165, all printed', 'counted', 'nothing to buy'],
  ['Plates', '41', 'sliced', 'on a 256 mm bed; the slicer warns on 13, and three parts need a little support'],
  ['Plastic', '3.0 kg', 'sliced', '15 % fill, 0.2 mm layers'],
  ['Printing', '263 hours', 'sliced', 'at ordinary speeds'],
  ['Right handle', '5 turns a word', 'by design', 'it looks up the words and sets the feelers'],
  ['Left handle', '7.0 turns a word on average', 'simulated', 'tales with refrains; 4.4 for small tales, 2.0 for rhymes; 27 at most'],
  ['Force, right handle', '7 to 12 N, or 27 to 42 N', 'estimated', 'at a friction of 0.3 and of 0.6: it needs grease'],
  ['Force, left handle', 'about 1 N', 'estimated', ''],
]

export const FRAMES = {
  title: 'The same machine for other models',
  head: ['Hidden units / discs', 'Length', 'Parts', 'Plates', 'Plastic'],
  rows: [
    ['7 / 1', '426 mm', '156', '35', '2.8 kg', 'estimated'],
    ['8 / 2, as drawn', '457 mm', '165', '41', '3.0 kg', 'sliced'],
    ['10 / 2, 30 places', '503 mm', '168', '44', '3.3 kg', 'estimated'],
  ],
  note: 'Each hidden unit costs about 22 mm of length. The three sets of drums above all fit the 8 / 2 frame: only the rings, staves and code plates change.',
}

/** [what was checked, result, label] */
export const CHECKS = [
  ['The pegs say what the model says', '0 of about 20,000 words differ', 'solids, simulated'],
  ['Parts running into each other, through 8 words', 'no unwanted contact. This check does not ask what pushes a part to its place, so it missed the faults', 'solids'],
  ['200 machines with print errors, 30 words each', 'none writes a wrong word at the assumed errors. At 1.5 times 0 to 1 do, at 2 times 25 to 46 (the reviewer’s count; the designer had 0 or 1). The faults above are left out', 'simulated'],
]

export const OPEN = [
  'The printer errors are assumed. A test piece of 15 minutes and 2 g would measure them.',
  'The memory rests on a click whose force is an estimate.',
  'Chance depends on the hand: a weak spin, or discs out of balance, favour some rows.',
  'Two handles and a spin are not yet one crank.',
  'An uneven spin makes the tales longer, not wrong. With one side of the drum 2.1 times as likely as the mean, 77 % of the tales with refrains still end within 60 words, and 97 % of the small tales (simulated).',
  'The ring where the word should be read is still blank in the drawing.',
]

/** the three sets of drums. key: the model file src/models/drum-<key>.json */
export const SETS = {
  'tales-refrain': { name: 'Tales with refrains', line: 'The set that is drawn', size: '8 feelers, 2 discs', score: '99.2 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Watch the end: after “who sings” it has to recall which animal sang.' },
  'tales-small': { name: 'Small tales', line: 'No refrains', size: '7 feelers, 1 disc', score: '99.8 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Watch the end: after “who sings” it has to recall which animal sang.' },
  'rhymes-small': { name: 'Real rhymes', line: 'Learned from old rhymes', size: '7 feelers, 1 disc', score: 'Worse than a plain table of word pairs: 3.50 against 3.34 bits a word on rhymes it never saw.', discs: 'Which words ask and store was searched on the rhymes too.', hint: 'Real text is harder. The poems are mostly loose words, and the disc brings almost nothing.' },
}
export const NOT = 'What it is not: a machine for sums, or for weights with many levels. A hidden unit is an AND, and a word’s chance comes from how many of its rows are allowed and where they stand.'

/** the earlier machines, and why each is not the proposal (audit table in docs/proposal.md). open: the tab or design it opens */
export const STUDIES_INTRO = 'An audit found that none of these meets the whole goal: learned from text, looks back, one crank, and margin for a real printer. They still run here, and nobody has printed any of them.'
export const STUDIES = {
  attention: { name: 'Three combs that look back', line: 'Cards with pins on a rack of word strips, worked by hand.', why: 'It learned from text and looks back, but it has no crank, and 14 of its 19 interfaces fail at the worst print errors.' },
  crank: { name: 'The crank with two million poems', line: 'One crank, twenty hidden bars.', why: 'Its grammar was written by hand instead of learned, and it fails at the play its own drawing allows.' },
  physics: { name: 'Four words with springs and friction', line: 'Pull two combs yourself and make the print worse.', why: 'It is a test piece for the combs: four words, worked by hand, with the same weak interfaces.' },
  lock: { name: 'Three combs', line: 'Seven poets, from lost fox to real poems.', why: 'It is worked by hand, and 14 of the 19 interfaces of its combs fail at the worst print errors.' },
  count: { name: 'Star wheels, steel balls and other parts', line: 'A bin of mechanisms that count.', why: 'These are worked by hand, need far more assembly or bought parts, and have no error budget.' },
}
