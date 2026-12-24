// Every sentence and number about the state of the project that the app shows. Source: docs/proposal.md. After the review, change it here and nowhere else.
// Labels: sliced (a slicer worked it out), simulated, computed, estimated.

/** the one sentence under the title */
export const LEAD = 'Choose a model and turn the handle: the machine writes a poem, one word at a time. A proposal, drawn and simulated: nothing here has been printed.'

export const STATUS = {
  head: 'Proposed and drawn whole, in several sizes. The size proposed to build has 24 places, 7 feelers and 1 disc: 199 parts, ten turns a word, and no part that is set by measure. Print the six sets of test pieces first.',
  lines: [
    'Nothing here has been printed. Friction, stiffness and printer errors are assumed.',
    'Two drawings failed an independent review. The second was reworked and has been read four more times. The last reading, of the eighth round, found nothing that makes the machines of 24, 28 or 20 places write a wrong word at one turn of the handle a second (solids, simulated). It says: test sets 1, 5 and 6 for 24 places may be printed as they stand; the whole machine only after all six sets and five cures.',
    'The cures it asks for: with 24 places the guard of the handles passes the lever of the slide at a hair, and the fork of the slide holds the look-up drum by 1 mm only (solids). Dry and rough, the right handle needs about 48 N, so grease is a must. The stop of that handle and the rims of the cams carry more than was reckoned (computed). A ninth round is at work on these; the lead ran the trials again and they agree.',
    'The logic and the pegs have held every time: 0 of about 60,000 words differ between the solids and the model.',
  ],
  ask: 'What the last reading found',
  why: [
    'Confirmed: the deeper heart levers. The reviewer’s own sum agrees within 5 %, and its limit with 24 places is 3.0 turns of the handle a second, so the designer’s 2.75 is on the careful side. The levers clear their discs by at least 1.46 mm in every place they can take (solids).',
    'Confirmed: about 52,000 words read off the solids of the three machines at one turn a second, none wrong. The machine of 20 places is cured on paper.',
    'To cure: the guard of the handles and the lever of the slide stand 0.00 to 0.06 mm apart at one moment of a word with 24 places. The check of near parts could not see it, because its list excuses the slide against everything.',
    'To cure: the fork of the slide holds the look-up drum by 1.02 mm with 24 places. The same fault was cured with 20 places only.',
    'To cure: with the bearings reckoned the right handle needs up to 7.5 N at a friction of 0.3, but 19 to 48 N at 0.6. The machine slides from 16 N and lifts at 23 N (computed). Grease is a must; the clamp is for the first turns.',
    'To cure: the stop of the right handle takes 371 N for 20 N on the handle, not 185; the check still reckoned five turns a word.',
    'To watch: the rims of the cams carry 69 to 79 N/mm² under their rollers at one turn a second and 102 at 1.5, where PLA may begin to flow at 85 to 100 (computed, limit estimated). Look at cam A after test set 4.',
    'Six faults the reviewer planted were seen by no check, among them a cam of the wrong thickness and a tie drawn too thick.',
    'The largest machine can still be built, but not first, and only at one turn a second.',
  ],
  next: 'One turn of the handle a second is the pace, until test set 4 has shown more. If that set fails under 2 turns a second, run the machine at half of what it showed; under 1.5, the reviewer would build the machine of 20 places instead. Keep grease off the collar and pads of the word axle: there it would make the chance uneven. The machine of 24 places gives up the refrains and four words.',
}
/** said wherever the drawn machine or its numbers are shown */
export const DRAWING = 'Second drawing; test pieces first'
export const PICTURE = 'This is the second drawing after its eighth round, as the reviewer read it. A ninth round is curing what that reading found. The picture shows every part where the plan wants it, for the set of drums chosen above.'

/** [what, value, label, note] */
export const FACTS = [
  ['Size', '532 × 503 × 378 mm', 'from the solids', 'along the axles, deep, high. With 24 places: 497 × 490 × 378'],
  ['Parts', '211, all printed', 'counted', 'and two setting pins; nothing to buy. With 24 places: 199'],
  ['Plates', '55', 'counted', 'on a 256 mm bed: 17 printed solid, 38 light. With 24 places: 46'],
  ['Plastic', 'about 5.9 kg', 'estimated', 'from eleven parts sliced one by one. With 24 places: about 5.2 kg'],
  ['Printing', 'about 360 hours', 'estimated', 'the same way; the tallest parts are 216 and 207 mm. With 24 places: about 310 hours, tallest parts 192 and 184 mm, 16 hours each (sliced)'],
  ['Right handle', '10 turns a word', 'by design', 'it looks up the words and sets the feelers. The same in every size'],
  ['Left handle', '7.5 turns a word on average', 'simulated', 'tales with refrains; 4.3 for small tales, 2.0 for rhymes; 27 at most. With 24 places: 4.0'],
  ['Force, right handle', '3 to 7.5 N greased; 19 to 48 N dry', 'computed', 'at a friction of 0.3 and of 0.6, with 24 places and the bearings reckoned (the reviewer’s sum; the designer’s shorter one gave 14 to 22 N dry). 16 N at the grip slides that machine on the table and 23 N lifts it: grease is a must, and a clamp on the foot for the first turns'],
  ['Force, left handle', 'about 1 N', 'estimated', ''],
]

export const FRAMES = {
  title: 'Whole machines side by side',
  head: ['Places / feelers / discs', 'Size, mm', 'Parts, plates', 'Turns a word', 'Plastic, printing'],
  rows: [
    ['28 / 8 / 2, with refrains', '532 × 503 × 378', '211, 55', '10', '5.9 kg, 357 h', 'estimated'],
    ['28 / 7 / 1', '497 × 503 × 378', '203, 49', '10', '5.4 kg, 332 h', 'estimated'],
    ['24 / 7 / 1, proposed', '497 × 490 × 378', '199, 46', '10', '5.2 kg, 312 h', 'estimated'],
    ['20 / 6 / 1', '473 × 490 × 378', '193, 36', '10', '4.8 kg, 284 h', 'estimated'],
  ],
  note: 'Each machine stands on a frame worked out for its own drums. The first, the third and the fourth have been through every check of the designer (run again by the lead); the second through most. Below 24 places the machine hardly gets smaller, because sleeve and keys need their room, and the poems lose words: 165 different statements at 24 places, 96 at 20, 45 at 16 (simulated). So 24 places are proposed: 12 parts and 9 plates fewer than the largest, an axle little more than half as heavy, a higher limit of speed, the same margins. It gives up the refrains.',
}

/** [what was checked, result, label] */
export const CHECKS = [
  ['The pegs say what the model says', '0 of about 20,000 words differ', 'solids, simulated'],
  ['Parts running into each other, through 3 words', 'no unwanted contact, in the machines of 28, 24 and 20 places', 'solids'],
  ['What holds each moving part', 'every moving part and bearing pushed a little at some 3,000 moments of a word: each is stopped by the part the plan names. The check now also asks what must press and bear. All 12 faults the reviewer planted in its fourth reading are noticed. Of those planted in the fifth, six were seen by no check', 'solids'],
  ['200 machines with print errors, 30 words each', 'none writes a wrong word at the assumed errors or at 1.5 times them. At 2 times: 1 of 200 in the largest machine and none with 24 places by the designer’s throw; 5 in each with the extra terms the reviewer adds', 'simulated'],
  ['A read at speed', 'the lock finds the right notch up to 2.0 turns of the handle a second in the largest machine and 2.75 with 24 places at the worst friction tried; by the reviewer’s tool 2.0 and 3.0, and 1.5 and 2.3 if the lock comes 4 degrees early. That is a limit of the simulation, not a pace: plan with one turn a second', 'simulated, from estimated stiffness'],
]

export const OPEN = [
  'The printer errors are assumed. A test piece of 15 minutes and 2 g would measure them.',
  'Friction and the stiffness of printed arms are estimates. The returns that fall by their own weight have ten times the friction against them only if friction is 0.3; at 0.6 some have 5.5 times.',
  'Five findings of the last reading are not cured yet: guard and fork at the slide of the look-up drum, the force at the right handle when dry, the stop of that handle, and the pressure on the rims of the cams. A ninth round is at work on them.',
  'Test set 6 shows that the feelers choose the right row, not how much room they have: three measures with a caliper now say how much is left, and the height of the carriage at its three steps shows pegs that printed short. No set has the look-up drum pushing a feeler over.',
  'The stops of the rings stand on a hub up to 207 mm high. If one prints 0.2 mm off, the margin under the feelers is 1.39 instead of 1.50; at 0.3 mm 1.34 (computed).',
  'The springs of the cap that holds the strips stay bent for good. Whether printed springs keep their force over years is not in any sum; nor is a strip that warps.',
  'Two tall prints: the core of the look-up drum (216 mm; 192 with 24 places) and the hub of the word drum (207 and 184 mm), 16 to 20 hours each. The slicer has to be told the height of the printer. Versions in two halves exist, with more parts and a seam.',
  'Chance depends on the hand. A brake evens it out; the spin check is clear with 24 places (1.21, where 1.4 is allowed) and on its line with 28 (1.39). The discs are still out of balance.',
  'Nothing notices a forgotten spin, or a new poem begun without setting the discs back.',
  'Two handles and a spin are not yet one crank. A sketch says: about 16 to 20 more parts, 4 cm, and 12 turns a word; the spin would stay by hand. Better after a first print.',
  'An uneven spin makes the tales longer, not wrong. With one side of the drum 1.4 times as likely as the mean, 98 % of the tales on 24 places still keep their form; at 2.1 times 92 % (simulated).',
]

/** the sets of drums. key: the model file src/models/drum-<key>.json */
export const SETS = {
  'tales-refrain': { name: 'Tales with refrains', line: 'The largest machine: 28 places', size: '8 feelers, 2 discs', score: '99.2 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Watch the end: after “who sings” it has to recall which animal sang.' },
  'tales-24': { name: 'Small tales, 24 places', line: 'The size proposed to build', size: '7 feelers, 1 disc', score: '99.5 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Five adjectives, six creatures, seven verbs: four words fewer than the largest machine.' },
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
