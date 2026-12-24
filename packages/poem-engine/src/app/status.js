// Every sentence and number about the state of the project that the app shows. Source: docs/proposal.md. After the review, change it here and nowhere else.
// Labels: sliced (a slicer worked it out), simulated, computed, estimated.

/** the one sentence under the title */
export const LEAD = 'Choose a model and turn the handle: the machine writes a poem, one word at a time. A proposal, drawn and simulated: nothing here has been printed.'

export const STATUS = {
  head: 'Proposed and drawn whole, now in several sizes. The size proposed to build has 24 places, 7 feelers and 1 disc: 199 parts, eight turns a word, and no part that is set by measure. Print the six sets of test pieces first.',
  lines: [
    'Nothing here has been printed. Friction, stiffness and printer errors are assumed.',
    'Two drawings failed an independent review. The second was reworked and has been read twice more: the reviewer found nothing that makes it write a wrong word at one turn of the handle a second, and asked for three small changes. Those are drawn now.',
    'The round that made those changes also redrew rings, strips and frame. A fourth reading of that round found nothing that makes the machine of 24 places, or that of 28, write a wrong word at one turn a second (solids, simulated). It says: test sets 1, 5 and 6 now, the whole machine only after all six.',
    'It also found the claimed speed limits too high, the handle too heavy at high friction, two parts that rub, and five planted faults that no check saw. A round on those is under way.',
    'The logic and the pegs have held every time: 0 of about 60,000 words differ between the solids and the model.',
  ],
  ask: 'What changed in the last round',
  why: [
    'A machine for each size of model, each on a frame of its own. With 24 places instead of 28, and one disc, the axle carries 2.8 g m² instead of 4.9, so eight turns of the handle do for a word (simulated).',
    'Every ring of the word drum stands on three stops of its own on the hub. Nothing is set with paper any more, and two rings cannot change places.',
    'The strips of the look-up drum click into their pockets and a sprung cap holds them. A strip turned end for end is refused in all 784 cases (solids).',
    'Keys 0.7 mm wider, and two of them carry in every row: 16 to 17 N/mm² between their layers at 1.5 turns a second (computed), where PLA holds about 26.',
    'A sixth set of test pieces: two feelers over two rings. It tests the part that chooses the word.',
    'The price: the core of the look-up drum is one print of 206 mm and 19 hours again, and with eight turns the handle is heavier.',
  ],
  next: 'One turn of the handle a second is the pace, until test set 4 has shown more; if that set fails under 1.5 turns a second, the reviewer would build the machine of 20 places instead. The machine of 24 places gives up the refrains and four words.',
}
/** said wherever the drawn machine or its numbers are shown */
export const DRAWING = 'Second drawing; test pieces first'
export const PICTURE = 'This is the second drawing after its seventh round, the one the reviewer read last. The picture shows every part where the plan wants it, for the set of drums chosen above.'

/** [what, value, label, note] */
export const FACTS = [
  ['Size', '522 × 501 × 376 mm', 'from the solids', 'along the axles, deep, high. With 24 places: 489 × 483 × 360'],
  ['Parts', '211, all printed', 'counted', 'and two setting pins; nothing to buy. With 24 places: 199'],
  ['Plates', '53', 'counted', 'on a 256 mm bed: 16 printed solid, 37 light. With 24 places: 44'],
  ['Plastic', 'about 5.7 kg', 'estimated', 'from eleven parts sliced one by one. With 24 places: about 5.0 kg'],
  ['Printing', 'about 350 hours', 'estimated', 'the same way; the tallest parts are 206 and 198 mm and take 19 and 20 hours. With 24 places: about 300'],
  ['Right handle', '10 turns a word', 'by design', 'it looks up the words and sets the feelers. With 24 places: 8'],
  ['Left handle', '7.5 turns a word on average', 'simulated', 'tales with refrains; 4.3 for small tales, 2.0 for rhymes; 27 at most. With 24 places: 4.0'],
  ['Force, right handle', '4 to 6 N, or 14 to 22 N', 'estimated', 'at a friction of 0.3 and of 0.6. With 24 places and eight turns: 6 to 9 N, or 21 to 32 N. The reviewer: 32 N is too much, since 23 N at the grip lifts that machine off the table and 15 N slides it (computed). Grease, a clamp, or ten turns'],
  ['Force, left handle', 'about 1 N', 'estimated', ''],
]

export const FRAMES = {
  title: 'Whole machines side by side',
  head: ['Places / feelers / discs', 'Size, mm', 'Parts, plates', 'Turns a word', 'Plastic, printing'],
  rows: [
    ['28 / 8 / 2, with refrains', '522 × 501 × 376', '211, 53', '10', '5.7 kg, 350 h', 'estimated'],
    ['28 / 7 / 1', '489 × 501 × 376', '203, 44', '10', '5.3 kg, 325 h', 'estimated'],
    ['24 / 7 / 1, proposed', '489 × 483 × 360', '199, 44', '8', '5.0 kg, 300 h', 'estimated'],
    ['20 / 6 / 1', '466 × 483 × 360', '193, 36', '8', '4.6 kg, 273 h', 'estimated'],
  ],
  note: 'Each machine stands on a frame worked out for its own drums. The first and the third have been through every check of the designer (run again by the lead); the second through most; the one of 20 places still has four small faults. Below 24 places the machine hardly gets smaller, because sleeve and keys need their room, and the poems lose words: 165 different statements at 24 places, 96 at 20, 45 at 16 (simulated). So 24 places are proposed: 12 parts and 9 plates fewer than the largest, an axle little more than half as heavy, the same margins. It gives up the refrains.',
}

/** [what was checked, result, label] */
export const CHECKS = [
  ['The pegs say what the model says', '0 of about 20,000 words differ', 'solids, simulated'],
  ['Parts running into each other, through 3 words', 'no unwanted contact, in the largest machine and in the one of 24 places', 'solids'],
  ['What holds each moving part', 'every moving part and bearing pushed a little at some 3,000 moments of a word: each is stopped by the part the plan names. The faults planted before are all noticed. Of 12 new ones the reviewer planted in the last round the checks together notice 7: a missing spring of the cap, a missing cap, a missing collar of the axle and thin roller pins get past all', 'solids'],
  ['200 machines with print errors, 30 words each', 'none writes a wrong word at the assumed errors or at 1.5 times them. At 2 times: 1 of 200 in the largest machine and none with 24 places by the designer’s count; by the reviewer’s own sums 2 and 1, or 4 and 8 with its extra terms', 'simulated'],
  ['A read at speed', 'the lock finds the right notch up to 1.7 turns of the handle a second in the largest machine and 1.8 with 24 places at the worst friction tried, and 1.3 and 1.4 if the lock comes 4 degrees early (the reviewer; the designer’s 1.95 and 2.1 left out part of the bending of the lever). That is a limit of the simulation, not a pace: plan with one turn a second', 'simulated, from estimated stiffness'],
]

export const OPEN = [
  'The printer errors are assumed. A test piece of 15 minutes and 2 g would measure them.',
  'Friction and the stiffness of printed arms are estimates. The returns that fall by their own weight have ten times the friction against them only if friction is 0.3; at 0.6 some have 5.5 times.',
  'What the fourth reading asked for is not drawn yet: two parts of the 24-place machine rub (0.5 mm to cut away), the handle is too heavy at high friction, and no check sees a missing cap, spring or collar.',
  'Test set 6 shows that the feelers choose the right row, not how much room they have: it notices a ring one row round, but not one 8 mm aside. No set has the look-up drum pushing a feeler over.',
  'The stops of the rings stand on a hub 198 mm high. If one prints 0.2 mm off, the margin under the feelers is 1.39 instead of 1.51; at 0.3 mm 1.34 (computed).',
  'The springs of the cap that holds the strips stay bent for good. Whether printed springs keep their force over years is not in any sum; nor is a strip that warps.',
  'Two tall prints: the core of the look-up drum (206 mm, 19 hours) and the hub of the word drum (198 mm, 20 hours). Versions in two halves exist, with more parts and a seam.',
  'Chance depends on the hand. A brake evens it out; the spin check is clear with 24 places and just at its line with 28. The discs are still out of balance.',
  'Nothing notices a forgotten spin, or a new poem begun without setting the discs back.',
  'Two handles and a spin are not yet one crank. A sketch says: about 16 to 20 more parts, 4 cm, and 12 turns a word; the spin would stay by hand. Better after a first print.',
  'An uneven spin makes the tales longer, not wrong. With one side of the drum 1.4 times as likely as the mean, 98 % of the tales on 24 places still keep their form; at 2.1 times 92 % (simulated).',
]

/** the sets of drums. key: the model file src/models/drum-<key>.json */
export const SETS = {
  'tales-refrain': { name: 'Tales with refrains', line: 'The largest machine: 28 places', size: '8 feelers, 2 discs', score: '99.2 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Watch the end: after “who sings” it has to recall which animal sang.' },
  'tales-24': { name: 'Small tales, 24 places', line: 'The size proposed to build', size: '7 feelers, 1 disc', score: '99.5 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Five adjectives, six creatures, seven verbs. Eight turns of the right handle a word instead of ten.' },
  'tales-small': { name: 'Small tales, 28 places', line: 'No refrains', size: '7 feelers, 1 disc', score: '99.8 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Watch the end: after “who sings” it has to recall which animal sang.' },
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
