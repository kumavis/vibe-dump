# The picker: one word out of a set, by chance

A model trained on text ends each step with a *set* of words that may come next. By hand you point at one. A crank cannot, and until now that kept the learned machines off the crank. This is a mechanism that takes any set and leaves exactly one of its words. **Nothing here has been printed.** The logic is exact, motion and shapes are simulated, forces are estimates.

| | |
| --- | --- |
| Generator and simulation | `src/gen/pick.js` |
| Never two, never none | `node tools/check-pick.mjs logic full` (5 minutes, without `full` half a minute) |
| Badly printed machines | `node tools/check-pick.mjs motion 200` |
| Solids: nothing overlaps, what should touch touches | `node tools/check-pick.mjs shapes 14 2`, `... shapes 28 4` |
| What it does to the poems | `node tools/check-pick.mjs poems` |
| Pieces and plates; with a folder it also writes STL files | `node tools/check-pick.mjs plates 14 [folder]` |

## How it works

**Twenty questions with a coin.** Every word has a number, its code: four bits for up to 16 words, five for 32, six for 64. The machine asks one question per bit: *zeros or ones?* A coin answers. Only if no word on the coin's side is left does the other side win. After the last bit one word remains. It cannot be two, because no two words have the same code, and it cannot be none, because a side is only thrown away while the other one is occupied.

**Leaves.** Each word has a *leaf*, a flat plate that hangs by its head on a bail. The bail sinks 10.4 mm at a time and the leaves sink with it by their own weight. A word that is not offered has its bar under its leaf, and its leaf stays up.

**Gates.** For each bit there are two sliding gates. Gate 0 carries the leaves with a 0 until it is open, gate 1 those with a 1. The same gates have plain notches for all the *other* leaves. A leaf that is still in play stands 3.6 mm deep in such a notch and blocks the gate. A leaf that is already out hangs 10 mm higher and blocks nothing.

**The coin** has opened its own gate before the leaves come down. Then both gates are pushed. The coin's gate is open already. The other one opens only if nobody on the coin's side stands in its way.

**The full stop** has a leaf without a bar and a question of its own before all others: its gate opens only if no word at all has come down. If nothing is offered, that leaf is the one that goes through.

A light part decides and a driven part does the work, as the machines in `precedent.md` that ran reliably do it: a gate is only ever *stopped* by a leaf, while the crank pushes the gates and lifts the leaves.

## One turn

One shaft lies along the words under the machine, and everything is driven straight from it: two cams for the bail, a disc with one ring per level for the gates, a drum for the coin discs. 28 words, in degrees:

| | move |
| --- | --- |
| 0-21 | the coin discs come in and shut every gate, except the ones the coins want |
| 16-52 | all gates are pushed; the coins' gates open |
| 52-73 | the coin discs go back and turn by one place |
| 52-64 | the leaves sink; words not offered stay on their bars |
| 64-252 | six times: push the gates of one level, let go, sink by one level (level 0 is the full stop's) |
| 260-266 | one leaf is down |
| 266-360 | the bail lifts all leaves |

**It fills a whole turn of its own shaft.** With 14 words the answer stands still from 234 to 262 degrees, with 28 only from 260 to 266, with 60 from 284 to 290. The other moves of the machine do not fit into that. The picker's shaft therefore has to be geared: it makes its turn during a part of the main turn, or it stands still while the word is used. That gearing is not designed.

**What it waits for.** The word bars must have stepped back by 52 degrees. They must stay where they are until 360: a bar that comes home earlier slides in over a lug, and the rising leaf runs into it.

## The two interfaces

**In.** Word bars at 9.3 mm pitch, every second one long. They step back by 4.0 mm towards +y. Under a leaf at home they overlap its lug by 2.2 mm, stepped back they clear it by 1.8 mm. At home each carries 0.5 N. They need a hard home and must not be pulled while the leaves are down. (The combs of today have 7.3 mm pitch and 2.8 mm stroke. That is too little.)

**Out.** One leaf of V + 1. Its foot is **12.0 mm** lower than any other foot, and its head as much lower than any other head. The foot is 12 x 3 mm, straight below its own column; the columns stand in two rows, 46 mm apart, at 18.6 mm pitch. The down stroke is only the leaf's weight, 0.5 N. So the foot should *aim* something that the crank then drives. The up stroke is driven. The code of the leaf need not be the code of the word in the network: the foot can carry any pattern of teeth.

## Where chance comes from

A crank has none. Two sources, from the same discs:

1. **The discs alone.** One coin disc per question, with 11, 15, 17, 19 and 23 places. Each turn moves each by one place. Together they repeat after 1,225,785 words (14 words: 111,435; 60 words: 8,580,495). Same start, same poems. Turning the discs by hand sets the seed.
2. **Discs that are kicked.** If a disc runs on by a place or two when it is moved, by an amount nobody controls, the draw is true chance. This is what Eureka did in 1845 with kicked drums and a sprung roller in a star wheel (`precedent.md`). Each disc has exactly one bump per place, so *any* whole place is a legal coin. Overrunning cannot cause a wrong pick, only a different one.

We **estimate** that discs of 130 g coast by up to about three places when the crank is turned once in four seconds, and not at all when it is turned slowly. That is a sum from guessed friction, not a simulation. A disc that stops between two places should be dragged back onto its pawl on the way in, by the pawl that pulls it on the way out. That is also not simulated. If a print shows that they do not coast, a stronger kick has to be designed.

## What it does to the poems

20,000 poems each, judged with the rules of `check-attend.mjs`; the second model is judged by the 972 poems it was trained on.

| attention.json (27 words) | good | wrong recall | form broken | different poems |
| --- | --- | --- | --- | --- |
| even draw | 95.8 % | 0.9 % | 3.2 % | 14,882 |
| **this picker, fair coins** | 95.7 % | 0.9 % | 3.3 % | 12,993 |
| this picker, discs kicked 1 to 5 places | 95.5 % | 0.9 % | 3.6 % | 12,515 |
| this picker, discs alone, three sets of discs | 93.4 / 94.0 / 94.6 % | 1.5 / 1.9 / 1.3 % | 5.1 / 4.1 / 4.1 % | 13,021 / 9,678 / 14,678 |
| first offered word after a random start | 74.1 % | 0.2 % | 25.7 % | 16,173 |
| the same, start moves 11 places each turn | 77.1 % | 0.0 % | 22.9 % | 174 |

With locks.json (28 words) every picker writes only good poems. What differs is how many of the 972 appear in 20,000, and how often the commonest one does:

| locks.json | different | commonest |
| --- | --- | --- |
| even draw | 972 | 99 times |
| **this picker, fair coins** | 972 | 103 |
| discs kicked 1 to 5 places | 971 | 108 |
| discs alone, three sets | 425 / 386 / 402 | 1,010 / 324 / 568 |
| first offered word after a random start | 274 | 8,713 |
| the same, start moves 11 places each turn | 2 | 10,000 |

- **With fair coins the poems are as good as with an even draw.** The draw is not even: a word whose neighbours in the code tree are not offered comes more often. With attention.json 17 % of the picks would have come out differently from an even draw. It costs variety, about 13 % fewer different poems, and no quality.
- **The discs alone are worse.** One to two and a half points fewer good poems, and with locks.json well under half of its 972 poems. The reason is that the coins of one poem hang together: a disc with 11 places can only write 11 different strings of coins.
- **Kicked discs bring almost all of it back.** Even if a disc runs on in only three turns of ten, 945 to 955 of the 972 poems appeared in 10,000 (measured on the side, not part of the check).
- **"The first offered word after a random start" is not good enough,** although it looks harmless. 74 % good poems instead of 96: words that stand behind a long gap in the list win far too often. This rules out every picker that sweeps along the bars, however well it is built.
- Good codes help a little. `codesFor` shuffles them so that words often offered together sit far apart in the tree.

## Margins

Error model: any surface 0.2 mm off, any part 0.3 mm sideways and 0.5 degrees tilted, friction 0.15 to 0.6. "Worst sum" adds every error at its limit in the bad direction, 28 words.

| what decides | designed | worst sum of errors | left |
| --- | --- | --- | --- |
| lug finds its notch, gate shut | 2.0 mm each side | 1.9 | **0.1** |
| lug finds its notch, gate open | 2.0 mm each side | 1.6 | 0.4 |
| a gate that was pressed against a leaf still carries the others | 3.0 mm | 2.4 | 0.6 |
| leaf stands in the notch deep enough to block | 3.6 mm | 2.2 | 1.4 |
| a leaf that is out stays clear of the next gate | 4.8 mm | 2.4 | 2.4 |
| word bar carries its leaf / lets it go | 2.2 / 1.8 mm | 0.7 | 1.5 / 1.1 |
| lug hangs free above the floor of its pocket while the gate slides | 2.0 mm | 2.4 | -0.4: it rubs, which costs force and not the pick |
| spring still pushes at the end of its way | 0.58 N | 0.37 N friction at 0.6 | 1.6 times |
| a leaf sinks although a gate has just squeezed it | 0.51 N weight | 0.44 N at friction 0.6 | **1.15 times** |

Sloppy machines, 40 picks each. All errors drawn at random up to the limit, then multiplied:

| errors x | 1 | 1.25 | 1.5 | 1.75 | 2 |
| --- | --- | --- | --- | --- | --- |
| 14 words, machines that mis-pick | 0 of 200 | 0 | 0 | 11 | 41 |
| 28 words | 0 of 200 | 0 | 3 | 16 | 87 |
| 60 words | 0 of 100 | 0 | 1 | 16 | 58 |

With *every* error at its limit, only the direction drawn at random: none of 500 machines at x 1, 57 of 200, 79 of 200 and 67 of 100 at x 1.25. Most mis-picks are harmless, an offered word that the coins did not mean. The rest are no word or two words; a word that was not offered is picked from x 2 on.

**Friction is the thin side.** Up to 0.6 nothing fails. At 0.7 every machine with 28 or 60 words fails, at 0.8 every one with 14. The first version had leaves of about 0.1 N, and a sum showed that they would have stuck. Now each head is a solid block of about 43 g.

As a control two wrong orders were simulated. A question asked one level early and coin discs that leave before the gates are pushed each fail in 20 of 20 machines.

**Holding.** Gates stay put by friction while no leaf is in them, and by the leaves standing in them after that. The leaves hang by their weight. Springs are bent only while a gate is pushed, 0.5 % at most, and relaxed again before the leaves sink. The rule in `precedent.md` asks for 0.4 %, so this is slightly too much.

## Shapes

Two whole turns with every part as a solid: 14 words every 2 degrees, 394 positions; 28 words every 4 degrees, 220 positions. Nothing overlaps. In the same runs parts were moved on by hand to see whether they meet, 1,725 and 1,031 times: a gate runs into a leaf exactly when the arithmetic says it is blocked, every leaf that is held lies on something, every roller has its cam, and a coin disc stops exactly the gate it should. The error model is not part of this; the solids are perfect.

This check found faults that the simulation could not see: arms of the gates that ran into the neighbouring bump, pushers that hit their own tray, a cam whose top was too short for its roller. The last one is not quite cured: the pushers stop up to 0.8 mm short of their 16 mm. The error model counts that.

Printed features: thinnest wall 1.6 mm (between two notches), springs 2.9 mm, pawls 2 mm, floors 2 mm. Moving parts have 0.4 mm clearance or more, except rollers on their pins (0.35 to 0.4 mm on the radius).

## Parts

| | 14 words | 28 words |
| --- | --- | --- |
| levels / gates | 5 / 9 | 6 / 11 |
| leaves | 15 | 29 |
| different parts | 65 | 71 |
| printed pieces | 113 | 164 |
| plates | 31 | 68 |
| plastic | 3.6 kg by the slicer | about 6 kg by a formula |
| printing time at ordinary speeds | 285 hours by the slicer | not sliced |

Without the word bars, which belong to the comb. All parts of the 14-word machine went through the slicer without supports; its last run gave no warning. **The heads of the leaves must be printed solid**, everything else at 15 %. (The slicer was run at 15 % throughout; half a kilogram was added for solid leaves, and no time.) The gates came out at 18 and 32 g, a little lighter than the simulation assumes.

There are no bought parts. The bail, the rails, the two end walls and, with 28 words, trays and gates are longer than the bed. They are cut and joined with T-shaped keys. **The joints are drawn and not tested.** The 60-word machine was checked for logic and motion only; its frame would be about 0.9 m long, and lifting its leaves takes about 5 J a turn, which is too much for a pleasant crank.

## Mechanisms compared

| | how | why it lost |
| --- | --- | --- |
| **Pawl or token carried past the bars**, drops into the first one stepped back | one token, so never two | It picks the first word after a start: 74 % good poems, see above. It also depends on speed. To see all of 28 words from any start it travels there and back, about 1,040 mm at this pitch. In 200 degrees of a four-second turn that is 470 mm/s, and a pawl that falls 4 mm needs 29 ms, in which it runs on 13 mm |
| **Lockout**: all offered bars push at once, a row of slugs has room for one (the Answering Machine; `precedent.md`) | few parts, nothing to sequence | The play of the slugs adds up. 28 slugs with two faces each 0.2 mm off: up to 11 mm, 2.6 mm at three sigma. The row must have room for one bar and not for two, so with a 4 mm wedge the sum has to stay inside a 4 mm window. Two bars that start together also jam half way in. A random head start helps against that, not against the sum |
| **One selector disc with a window** at a random place | one part | The window may stand over a word that is not offered. It then has to move on to the next one, which is the sweep again |
| **All questions at once**: a tree of bars in the crossings we already have | only four moves, no gravity | Needs two bars for every fork: 54 for 28 words, 118 for 60. The questions one after another need 11 and 13 gates |
| **Weights trained so that one word is left** (today's crank) | no picker | Works for a hand-written grammar. Weights learned from text offer sets |
| **Questions one after another, with leaves** | built here | most moves, needs gravity, tall |

`crank.md` lists three choosers that were dropped earlier, and the reasons still hold. The shuttle needed a slipping friction drive weaker than its own catch. The interlock let two bars in together. The drum that tries the words in turn worked on paper but was 197 mm long with 27 lobes.

## Still a guess

- **That leaves sink.** The simulation lets a leaf fall unless something carries it or a gate has squeezed it. Dust, a string of plastic or a warped plate is in no test. `precedent.md` warns against gravity in small parts. These weigh 43 g and more, but it stays the first thing to try.
- How far the coin discs coast, and whether they always come to rest on a whole place.
- Friction itself, and how evenly 15 % filled gates weigh what the formula says.
- Warping of 340 mm trays, bending of the bail and twist of the shaft are not calculated. Neither are the joints.
- The word names on the leaves: `leafPart` can cut them in, the check does not use it.

**Print first:** one tray, one pair of gates, one pusher and three leaves. By hand, that already shows whether a leaf blocks, whether it sinks after a squeeze, and at what clearance.
