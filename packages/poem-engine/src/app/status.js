// Every sentence and number about the state of the project that the app shows. Source: docs/proposal.md. After the review, change it here and nowhere else.
// Labels: sliced (a slicer worked it out), simulated, computed, estimated.

export const STATUS = {
  head: 'Proposed and drawn whole. Its third independent reading says: ready for the test pieces after three small changes, and not to be printed whole before a sixth set with feelers has passed too.',
  lines: [
    'Nothing here has been printed. Friction, stiffness and printer errors are assumed.',
    'Two drawings failed an independent review. The second was reworked and passed its next reading for slow turning; what that reading found is cured, and the third reading found nothing that makes it write a wrong word at one turn of the handle a second.',
    'The logic and the pegs have held every time: 0 of about 60,000 words differ between the solids and the model.',
  ],
  ask: 'What the third reading found',
  why: [
    'Cured, by the reviewer\'s own tools: the lock closes 5 degrees after a read has come to rest, the keys come out 0.98 of their way, the look-up drum refuses three wrong places, and the place to set the discs is marked.',
    'The fault about the left handle never was one: the reviewer had the direction wrong and says so.',
    'To change before printing: keys 0.7 mm wider. A key that carries alone is sheared between its layers with 16 N/mm² at one turn a second and 24 at 1.5, where PLA holds about 26 (computed). Wider keys give 12 and 18.',
    'To change: a strip of the look-up drum does not go into a wrong slot, but turned end for end it goes into every one. A stop for the middle ring cures it.',
    'To change: the bench of test sets 3 and 4 must be clamped to the table, and set 4 should be turned faster until it fails, so the pace can be half of that.',
    'No test set has feelers in it, and the feelers choose the word. A sixth set is being drawn.',
  ],
  next: 'The three changes are not drawn yet; the designer has them. The pace is one turn a second. Eight rings and the strips are set with paper rings by measure (at twice the allowed error the margins are 1.45 and 1.44, computed), and two rings swapped write wrong words; only dots tell.',
}
/** said wherever the drawn machine or its numbers are shown */
export const DRAWING = 'Second drawing; test pieces first'
export const PICTURE = 'This is the second drawing as it stands after three rounds of review. The picture shows every part where the plan wants it.'

/** [what, value, label, note] */
export const FACTS = [
  ['Size', '522 × 562 × 381 mm', 'from the solids', 'along the axles, deep, high'],
  ['Parts', '218, all printed', 'counted', 'and two setting pins; nothing to buy'],
  ['Plates', '52', 'counted', 'on a 256 mm bed: 15 printed solid, 37 light'],
  ['Plastic', 'about 5.4 kg', 'estimated', 'the drawing before was sliced; this one only in part (both drums: 1.14 kg, no support, no warning)'],
  ['Printing', 'about 430 hours', 'estimated', 'at ordinary speeds; the tallest part is 198 mm and takes 20 hours'],
  ['Right handle', '10 turns a word', 'by design', 'it looks up the words and sets the feelers'],
  ['Left handle', '7.5 turns a word on average', 'simulated', 'tales with refrains; 4.3 for small tales, 2.0 for rhymes; 27 at most'],
  ['Force, right handle', '3 to 5 N, or 13 to 20 N', 'estimated', 'at a friction of 0.3 and of 0.6'],
  ['Force, left handle', 'about 1 N', 'estimated', ''],
]

export const FRAMES = {
  title: 'The same machine for other models',
  head: ['Hidden units / discs', 'Length', 'Parts', 'Plates', 'Plastic'],
  rows: [
    ['8 / 2, 28 places, as drawn', '522 mm', '218', '52', '5.4 kg', 'estimated'],
  ],
  note: 'Only this frame is drawn at present. It takes any model with up to 8 hidden units, 2 discs and 28 places: only the rings, strips and code plates change, and the three sets of drums above all fit it. Each hidden unit costs about 22 mm of length, and the number of places sets the diameters: with 24 places the word drum would be 136 mm across instead of 164 (computed). Models for smaller drums are trained (simulated): 24 places with 7 hidden units give 99.5 % good poems, 20 places with 6 give 99.9 % from 18 words instead of 26; at 16 places the poems stay right but get dull. Frames for them are being drawn and compared now.',
}

/** [what was checked, result, label] */
export const CHECKS = [
  ['The pegs say what the model says', '0 of about 20,000 words differ', 'solids, simulated'],
  ['Parts running into each other, through 6 words', 'no unwanted contact', 'solids'],
  ['What holds each moving part', '173 moving parts and bearings pushed a little at about 3,300 moments of a word: each is stopped by the part the plan names. All planted faults are noticed, the six of the reviewer that had passed before among them', 'solids'],
  ['200 machines with print errors, 30 words each', 'none writes a wrong word at the assumed errors or at 1.5 times them. At 2 times about 3 to 5 do, by the reviewer’s stricter count over 1,000 machines (the round before: 6 to 8)', 'simulated'],
  ['A read at speed', 'up to 1.5 turns of the right handle a second the discs do not slip and the lock finds the right notch (the axle is at most 0.3 of a row beside it, with room for 0.4); at 2 turns a row can be lost. Without the keys the discs slip 14 rows', 'simulated, from estimated stiffness'],
]

export const OPEN = [
  'The printer errors are assumed. A test piece of 15 minutes and 2 g would measure them.',
  'Friction and the stiffness of printed arms are estimates. The returns that fall by their own weight have ten times the friction against them only if friction is 0.3; at 0.6 some have 5.5 times.',
  'Chance depends on the hand. A brake evens it out: the likeliest side of the drum comes 1.07 to 1.37 times as often as the mean (simulated). The discs are still out of balance.',
  'Nothing notices a forgotten spin, or a new poem begun without setting the discs back.',
  'One turn of the right handle a second is the pace, so a word takes about ten seconds of it. At 1.5 the lock still finds its notch, but a key that carries alone has nothing in hand between its layers until the keys are drawn wider.',
  'Eight rings of the word drum and the strips of the look-up drum are set by measure with paper rings. Two rings swapped write wrong words, and only their dots tell.',
  'The hub of the word drum is one print of 198 mm and 20 hours. Split in two it would lose margin (1.40 to 1.43).',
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
