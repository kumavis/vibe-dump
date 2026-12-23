// Every sentence and number about the state of the project that the app shows. Source: docs/proposal.md. After the review, change it here and nowhere else.
// Labels: sliced (a slicer worked it out), simulated, computed, estimated.

export const STATUS = {
  head: 'Proposed and drawn whole. It has passed an independent reading for slow turning; two small faults are being cured before test pieces. Do not print it whole yet.',
  lines: [
    'Nothing here has been printed. Friction, stiffness and printer errors are assumed.',
    'Two drawings failed an independent review. The second was reworked, and the same reviewer now finds nothing that stops it at up to one turn of the handle a second.',
    'The logic and the pegs have held every time: 0 of about 60,000 words differ between the solids and the model.',
  ],
  ask: 'What the reviewer still found',
  why: [
    'The lock starts to close a little before a read has settled. At one turn a second that is fine; at 1.5 the wedge can meet the wrong notch and jam. Cure: close it 6 degrees later.',
    'The comb pushes the new keys out only to about three quarters of their way. They still couple, on less face. Cure: ledges 1 mm longer.',
    'The look-up drum can be put on in three wrong places, and some rings, plates, cams and levers can be swapped. Only marks tell.',
    'The check of what holds each part can be fooled: it saw none of six new planted faults.',
    'At twice the assumed printer errors 6 to 8 of 200 simulated machines write a wrong word; at 1 and 1.5 times, none of 300.',
  ],
  next: 'These are being cured, and five sets of test pieces are being exported: fits, a disc with its keys, the brake, the lock with a flywheel, and feelers.',
}
/** said wherever the drawn machine or its numbers are shown */
export const DRAWING = 'Second drawing, reworked; two cures pending'
export const PICTURE = 'This is the second drawing as reworked after its review. The picture shows every part where the plan wants it.'

/** [what, value, label, note] */
export const FACTS = [
  ['Size', '519 × 562 × 381 mm', 'from the solids', 'along the axles, deep, high'],
  ['Parts', '190, all printed', 'counted', 'nothing to buy'],
  ['Plates', '48', 'sliced', 'on a 256 mm bed; the slicer warns on 16, and four parts need a little support'],
  ['Plastic', '3.6 kg', 'sliced', '15 % fill, 0.2 mm layers; about 5.5 kg if the 82 parts that carry load are printed solid (estimated)'],
  ['Printing', '325 hours', 'sliced', 'at ordinary speeds; about 420 with those parts solid (estimated)'],
  ['Right handle', '10 turns a word', 'by design', 'it looks up the words and sets the feelers'],
  ['Left handle', '7.5 turns a word on average', 'simulated', 'tales with refrains; 4.3 for small tales, 2.0 for rhymes; 27 at most'],
  ['Force, right handle', '3 to 5 N, or 13 to 20 N', 'estimated', 'at a friction of 0.3 and of 0.6; about 10 N for a moment when turned fast'],
  ['Force, left handle', 'about 1 N', 'estimated', ''],
]

export const FRAMES = {
  title: 'The same machine for other models',
  head: ['Hidden units / discs', 'Length', 'Parts', 'Plates', 'Plastic'],
  rows: [
    ['7 / 1', '488 mm', '181', '42', '3.4 kg', 'estimated'],
    ['8 / 2, as drawn', '519 mm', '190', '48', '3.6 kg', 'sliced'],
    ['10 / 2, 30 places', '565 mm', '193', '51', '3.9 kg', 'estimated'],
  ],
  note: 'The other two rows are the figures from before the rework with its 62 mm, 25 parts, 7 plates and 0.6 kg added; they were not drawn again. Each hidden unit costs about 22 mm of length. The three sets of drums above all fit the 8 / 2 frame: only the rings, staves and code plates change.',
}

/** [what was checked, result, label] */
export const CHECKS = [
  ['The pegs say what the model says', '0 of about 20,000 words differ', 'solids, simulated'],
  ['Parts running into each other, through 6 words', 'no unwanted contact', 'solids'],
  ['What holds each moving part', '72 parts pushed a little at about 2,400 moments of a word: each is stopped by the part the plan names. Eleven planted faults are caught, but none of six new ones of the reviewer', 'solids'],
  ['200 machines with print errors, 30 words each', 'none writes a wrong word at the assumed errors or at 1.5 times them. At 2 times 6 to 8 do, by the reviewer’s stricter count over 1,000 machines (before the rework: 25 to 46)', 'simulated'],
  ['A read at speed', 'the discs do not slip up to 1.5 turns of the right handle a second; without the keys they slip 14 rows. The lock comes in too early for 1.5, so the limit is 1 turn a second', 'simulated, from estimated stiffness'],
]

export const OPEN = [
  'The printer errors are assumed. A test piece of 15 minutes and 2 g would measure them.',
  'Friction and the stiffness of printed arms are estimates. The returns that fall by their own weight have ten times the friction against them only if friction is 0.3; at 0.6 some have 5.5 times.',
  'Chance depends on the hand. A brake evens it out: the likeliest side of the drum comes 1.07 to 1.37 times as often as the mean (simulated). The discs are still out of balance.',
  'Nothing notices a forgotten spin, or a new poem begun without setting the discs back.',
  'One turn of the right handle a second is the limit, so a word takes at least ten seconds of it.',
  'The keys print upright, 116 mm high on a small foot, and 82 parts must be set solid by hand.',
  'Two handles and a spin are not yet one crank.',
  'An uneven spin makes the tales longer, not wrong. With one side of the drum 1.4 times as likely as the mean, 95.5 % of the tales with refrains still keep their form; at 2.1 times 77 %, and 97 % of the small tales (simulated).',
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
