// Every sentence and number about the state of the project that the app shows. Source: docs/proposal.md. After the review, change it here and nowhere else.
// Labels: sliced (a slicer worked it out), simulated, computed, estimated.

/** the one sentence under the title */
export const LEAD = 'Choose a model and turn the handle: the machine writes a poem, one word at a time. A proposal, drawn and simulated: nothing here has been printed.'

export const STATUS = {
  head: 'Proposed and drawn whole, in several sizes. The size proposed to build has 24 places, 7 feelers and 1 disc: 212 parts, ten turns a word, no part set by measure. Drawing has ended with the tenth round; seven sets of test pieces are the next step.',
  lines: [
    'Nothing here has been printed. Friction, stiffness and printer errors are assumed.',
    'Two drawings failed an independent review. The second was reworked and has been read six more times; each reading found something, and each round cured it.',
    'The closing reading, of the tenth and last round, says: all seven test sets for 24 places may be printed as they stand. On paper nothing is known that stops the machine being put together or makes it write a wrong word at one turn of the handle a second, in the machines of 24, 28 and 20 places (solids, simulated). The lead ran the designer’s checks again on three sizes and they pass.',
    'Drawing ends here. What remains open is what only plastic can say: friction, the pressure on the cams, and whether parts print true.',
    'The logic and the pegs have held every time: 0 of about 60,000 words differ between the solids and the model.',
  ],
  ask: 'What the last round changed, and what it left open',
  why: [
    'The shaft of the search goes through its cams: its round ends are 4.5 mm in radius instead of 5. A new check pushes every part over the ends of what it sits on and counts 0.04 mm as in the way: none fails in 186 pairs with 24 places (solids). It found two more parts that did not pass; both are cured.',
    'No part is set by measure. Seven thin rings are printed for each of two rows; the thickest that lets a ruler touch both shoulders is the right one.',
    'The tooth that stops the right handle is 12.5 mm wide instead of 7.5: 22 N/mm² with bending at a push of 30 N, where 42 were (computed).',
    'The right handle when dry: 22 N at a friction of 0.6, where 47 were, by a gentler write and ten printed rollers under the pinion (computed). The rollers’ own friction is a guess; if they stick it is 36 N, and a plain bush is drawn as well.',
    'Left open: a dry machine twists on the table from about 10 N at the grip (computed), so it wants grease, a clamp or a hand on the frame.',
    'Left open: what plastic bears under a cam roller. 72 N/mm² at one turn a second and 85 at 1.5 with 24 places, against an estimated 85 to 100.',
    'Left open: nothing notices a forgotten spin or discs that were not set back; the spin favours one side of the drum 1.05 to 1.2 times; two gears can go in half a turn round.',
    'Left open, from the closing reading: writing dry presses two cam rims with 91 to 100 N/mm², more than any read (computed); greased 49 to 54. And the spin may begin only 17 degrees of the handle after a lever has left its disc: an early hand stops the drum.',
    'The price of the round: eleven parts more, 1 mm of length, and a seventh test set with the shaft, the rollers and the rings.',
  ],
  next: 'Print set 1 first and stop if it fails; then set 7, then 5 and 6, then 2, 3 and 4. One turn of the handle a second is the pace, until test set 4 has shown more: run the machine at half the speed at which that set fails. Grease the two bearings of the right handle first, and spin the word drum only in its window. Keep grease off the collar and pads of the word axle: there it would make the chance uneven. The machine of 24 places gives up the refrains and four words.',
}
/** said wherever the drawn machine or its numbers are shown */
export const DRAWING = 'Second drawing; test pieces first'
export const PICTURE = 'This is the second drawing after its tenth and last round. The picture shows every part where the plan wants it, for the set of drums chosen above.'

/** [what, value, label, note] */
export const FACTS = [
  ['Size', '511 × 490 × 378 mm', 'from the solids', 'along the axles, deep, high, for the machine of 24 places. The largest: 546 × 503 × 378'],
  ['Parts', '212, all printed', 'counted', 'and two setting pins; nothing to buy. The largest: 224'],
  ['Plates', '46', 'counted', 'on a 256 mm bed. The largest: 55'],
  ['Plastic', 'about 5.5 kg', 'estimated', 'from eleven parts sliced one by one. The largest: about 6.1 kg'],
  ['Printing', 'about 320 hours', 'estimated', 'the same way; the tallest parts are 192 and 184 mm, 16 hours each (sliced). The largest: about 370 hours, tallest parts 216 and 207 mm'],
  ['Right handle', '10 turns a word', 'by design', 'it looks up the words and sets the feelers. The same in every size'],
  ['Left handle', '4.0 turns a word on average', 'simulated', 'with 24 places. Tales with refrains 7.5; small tales on 28 places 4.3; rhymes 2.0; 27 at most'],
  ['Force, right handle', '2 to 5 N greased; up to 22 N dry', 'computed', 'at a friction of 0.3 and of 0.6, with 24 places, bearings and rollers reckoned. The machine twists on the table from about 10 N at the grip (17 on a rubber mat): grease is a must, and a clamp on the foot or a hand on the frame when dry'],
  ['Force, left handle', 'about 1 N', 'estimated', ''],
]

export const FRAMES = {
  title: 'Whole machines side by side',
  head: ['Places / feelers / discs', 'Size, mm', 'Parts, plates', 'Turns a word', 'Plastic, printing'],
  rows: [
    ['28 / 8 / 2, with refrains', '546 × 503 × 378', '224, 55', '10', '6.1 kg, 369 h', 'estimated'],
    ['28 / 7 / 1', '511 × 503 × 378', '216, 49', '10', '5.7 kg, 344 h', 'estimated'],
    ['24 / 7 / 1, proposed', '511 × 490 × 378', '212, 46', '10', '5.5 kg, 324 h', 'estimated'],
    ['20 / 6 / 1', '487 × 490 × 378', '206, 35', '10', '5.1 kg, 296 h', 'estimated'],
  ],
  note: 'Each machine stands on a frame worked out for its own drums. The first, the third and the fourth have been through every check of the designer (run again by the lead); the second through most. Below 24 places the machine hardly gets smaller, because sleeve and keys need their room, and the poems lose words: 165 different statements at 24 places, 96 at 20, 45 at 16 (simulated). So 24 places are proposed: 12 parts and 9 plates fewer than the largest, an axle little more than half as heavy, a higher limit of speed, the same margins. It gives up the refrains.',
}

/** [what was checked, result, label] */
export const CHECKS = [
  ['The pegs say what the model says', '0 of about 20,000 words differ', 'solids, simulated'],
  ['Parts running into each other, through 3 words', 'no unwanted contact, in the machines of 28, 24 and 20 places', 'solids'],
  ['Can it be put together', 'every part that sits on another passes over an end of it: 186 pairs with 24 places, 215 with 28, 171 with 20, none fails. In the round before, the shaft of the search did not pass', 'solids'],
  ['What holds each moving part', 'every moving part and bearing pushed a little at some 3,000 moments of a word: each is stopped by the part the plan names. The check now also asks what must press and bear. All 12 faults the reviewer planted in its fourth reading are noticed. Of those planted in the fifth, six were seen by no check; after the ninth round all are, by the designer’s run. Of 13 planted in the sixth, five were seen by no check; after the tenth round all are, by the designer’s run', 'solids'],
  ['200 machines with print errors, 30 words each', 'none writes a wrong word at the assumed errors or at 1.5 times them. At 2 times: 1 of 200 in the largest machine and none with 24 places by the designer’s throw; 5 in each with the extra terms the reviewer adds', 'simulated'],
  ['Words read off the solids, by the reviewer', '17,740 with 24 places, 19,281 with 28, 15,145 with 20: none wrong, in the closing reading', 'solids'],
  ['A read at speed', 'the lock finds the right notch up to 2.0 turns of the handle a second in the largest machine and 2.75 with 24 places at the worst friction tried; by the reviewer’s tool 2.0 and 3.0, and 1.6 and 2.4 if the lock comes 4 degrees early. That is a limit of the simulation, not a pace: plan with one turn a second', 'simulated, from estimated stiffness'],
]

export const OPEN = [
  'The printer errors are assumed. A test piece of 15 minutes and 2 g would measure them.',
  'Friction and the stiffness of printed arms are estimates. The returns that fall by their own weight have ten times the friction against them only if friction is 0.3; at 0.6 some have 5.5 times.',
  'Writing dry and stiff presses the rims of two cams with 91 to 100 N/mm², more than the 85 at which plastic may begin to flow (estimated). Greased: 49 to 54.',
  'Wear and creep of the sprung parts over a thousand words, and whether a hand reaches in during some two hundred steps of assembly: nobody knows before a first build.',
  'A dry machine of stiff, rough plastic twists on the table: 22 N at the handle, and it holds to about 10. Grease, a clamp, or a hand on the frame. A longer crank, a weaker click or a slower store would lower it; each costs strength, a margin or speed, and none is drawn.',
  'The rollers under the right handle are reckoned at a friction of 0.1, which is a guess. Test set 7 asks the plastic; a plain bush lies ready.',
  'What plastic bears under a cam roller is an estimate. Rims twice as broad would press a third less and cost 12 mm of length.',
  'Where a cam lets go, its roller hangs 0.7 to 2.4 mm off it for a few degrees and comes down with a tap.',
  'Two gears of the drums can go in half a turn round; only the setting pins tell.',
  'Test set 3 measures friction times stiffness. For friction alone, tilt one printed face on another until it slides: under 20 degrees the machine may be turned dry.',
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
  'tales-24': { name: 'Small tales, 24 places', line: 'The size proposed to build', size: '7 feelers, 1 disc', score: '99.5 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Five adjectives, six creatures, seven verbs: four words fewer than the largest machine.' },
  'tales-refrain': { name: 'Tales with refrains', line: 'The largest machine: 28 places', size: '8 feelers, 2 discs', score: '99.2 % of 20,000 poems keep the form and recall the right animal (simulated).', discs: 'Which words ask and store was set by hand here; the pegs were learned.', hint: 'Watch the end: after “who sings” it has to recall which animal sang.' },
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
