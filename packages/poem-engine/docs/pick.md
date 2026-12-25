# The picker: one word out of a set, by chance

A model trained on text ends each step with a *set* of words that may come next. By hand you point at one. A crank cannot, and until now that kept the learned machines off the crank. This is a mechanism that takes any set and leaves exactly one of its words. **Nothing here has been printed.** The logic is exact, motion and shapes are simulated, forces are estimates.

**If the machine reads its words one after another from a drum, do not build this. See "A drum does it with almost no parts" below.** The leaf picker is for a machine that offers all words at once.

| | |
| --- | --- |
| Generator and simulation | `src/gen/pick.js` |
| Never two, never none | `node tools/check-pick.mjs logic full` (5 minutes, without `full` half a minute) |
| Badly printed machines | `node tools/check-pick.mjs motion 200` |
| Solids: nothing overlaps, what should touch touches | `node tools/check-pick.mjs shapes 14 2`, `... shapes 28 4` |
| What it does to the poems | `node tools/check-pick.mjs poems` |
| Orders of the rows on a word drum | `node tools/pick-layout.mjs search`, `... why`, `... other`, `... text` |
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

| attention.json (27 words and the full stop) | good | wrong recall | form broken | different poems |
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
- **"The first offered word after a random start" fails with the words in the order of the list:** 74 % good poems instead of 96. Words behind a long gap win far too often. An earlier version of this page concluded that this rules out every picker that sweeps along the words. **That was wrong.** It is the order that fails, not the rule; see the next section.
- Good codes help a little. `codesFor` shuffles them so that words often offered together sit far apart in the tree.

## A drum does it with almost no parts

A machine that keeps its weights as pegs on drums reads one word after another. Its word drum has a row for every word. Start it at a row chosen by chance and stop at the first allowed row: that is a picker, and all it adds is the chance start and the stop. In the order of the list it writes 74 % good poems. **In a better order it is as good as an even draw.** Rows are fixed pegs, so the order costs nothing.

All of this is computed. "Good" is 3 x 20,000 poems with seeds that the search never saw, and the three runs mostly differ by less than half a point. "Uneven" is the share of the picks that an even draw would have made otherwise, exact for each situation, averaged over the situations of 3,000 other poems.

### Why the order of the list fails

One situation does it. In one step of five the model offers *and, while, but, still, who*. *And* stands behind 22 rows that are not offered, so it gets 82 % instead of 20, and *who* and *still*, the only two that lead to an end, get 11 % together instead of 40. The poem goes on and on: 36 words on average instead of 16. 25.6 of the 25.7 % broken poems had simply not ended after 60 words. When only this one situation is drawn evenly, 98 % are good.

The full stop is innocent. In 99 of 100 cases this model offers it alone. *Old* and *fox* win four to five times too often as well, for the same reason, but that spoils no poem. **So the share of good poems is a blunt judge.** With a chance direction in the order of the list, 99 % are good, and there are half as many different ones. Unevenness and the number of different poems have to be read with it.

### The layouts

| 28 words | rows | good, attention.json | different of 20,000 | uneven | locks.json: of its 972 | uneven |
| --- | --- | --- | --- | --- | --- | --- |
| even draw | | 95.9 % | 14,862 | 0 | 972 | 0 |
| leaf picker, fair coins | | 95.6 % | 13,116 | 17 % | 971 | |
| order of the list | 28 | 74.3 % | 16,137 | 64 % | 278 | 54 % |
| 20 orders thrown at random | 28 | 57 to 97 %, middle 95.8 | | 23 to 38 % | | 21 to 35 % |
| each kind of word spread evenly, no search | 28 | 95.7 % | 15,584 | 10 % | 850 | 26 % |
| a. best single order | 28 | 95.7 % | 15,193 | 5.2 % | 929 | 8.2 % |
| **b. some words in two rows** | **35** | **95.8 %** | **14,858** | **2.1 %** | **972** | **3.3 %** |
| b. the same | 42 | 95.8 % | 14,632 | 1.9 % | 972 | 2.7 % |
| b. the same | 56 | 96.0 % | 14,981 | 1.9 % | 972 | 1.5 % |
| b. the same | 84 | 95.9 % | 15,054 | 0.9 % | 972 | 0.8 % |
| c. two whole lists in different order | 56 | 96.0 % | 15,002 | 2.1 % | 972 | 2.0 % |
| c. three whole lists | 84 | 95.9 % | 14,843 | 1.2 % | 972 | 1.5 % |
| **d. chance start and chance direction** | **28** | **95.8 %** | 14,768 | **2.7 %** | **972** | **2.3 %** |
| d. second allowed row instead of the first | 28 | 96.0 % | 14,764 | 5.2 % | 915 | 8.1 % |
| d. a coin: first or second allowed row | 28 | 95.8 % | 15,186 | 2.7 % | 972 | 2.3 % |
| d. two drums, a coin chooses | 56 | 96.1 % | 14,896 | 2.1 % | 972 | 2.0 % |

(The 17 % of the leaf picker comes from `check-pick.mjs poems`; the numbers of different poems are means of three runs.)

**I would build 35 rows.** The rule stays the simplest one, one direction and the first allowed row. By the paper sum of the size study (`docs/size.md`, another branch) the word drum grows from 79 to 96 mm. 28 rows with a chance direction are as good and smaller, but the drum has to run and stop both ways. Beyond 35 rows the poems do not get better. The second allowed row alone brings nothing, and costs up to two turns of the drum.

The 35 rows for attention.json: *frog waits while burns old moth who frog sings who lost . wolf fades still sleeps pale fox but drifts owl but gray still calls hare waits owl small burns and the crow falls quiet*

The 35 rows for locks.json: *pale wind small frog sings ghost burns falls snow the of gray cat waits calls rain fox cat sings — lost dreams moon moth fades falls small crow fox star sleeps calls . no dreams*

### Where the start comes from

This matters more than the order.

| 35 rows | attention.json: good, different | locks.json: of 972 |
| --- | --- | --- |
| chance wheel of 67 / 36 / 34 places | 96.0 / 96.0 / 95.8 %, 14,777 / 14,942 / 14,684 | 972 / 971 / 971 |
| 13 / 9 / 5 / 3 places | 95.6 / 95.8 / 96.4 / 99.9 %, 16,192 / 14,062 / 14,023 / 9,116 | 971 / 961 / 971 / 342 |
| on from the last stop by 1 to 9 steps of 4 rows | 95.8 %, 14,975 | 970 |
| on by 1 to 5 steps of 6 rows | 95.7 %, 14,514 | 672 |
| on by 1 to 18 rows | 96.0 %, 14,323 | 581 |
| on by 1 to 9 rows | 95.9 %, 10,675 | 100 |
| no chance, always 11 rows on from the last stop | 0 or 100 %, 2 to 133 | 1 |

- **A drum that is only nudged on from where it stopped is not enough.** The kick must carry it anywhere round the whole turn. Nine steps of four rows do that, nine steps of one row do not.
- A wheel with no common factor with the rows brings nothing of its own. What counts is how many different starts there are: 9 or more, spread round the drum, do. With three or five places some words are never picked in some situations. The high share of good poems at 3 places is the blunt judge again.
- Without chance the machine writes the same few poems for ever.

### Is it real, or found for this one model?

**The method is robust, one particular drum is not.** Four more models of the same words and the same kind, trained from other seeds, and what they lose against their own even draw, in points:

| model (even draw) | its own 28 rows | its own 35 rows | its own order, chance direction | the 28 rows of attention.json | the 35 rows of attention.json |
| --- | --- | --- | --- | --- | --- |
| second (94.3 %) | -0.2 | -0.3 | +0.3 | -0.2 | -1.7 |
| third (94.1 %) | +0.1 | 0.0 | -0.3 | -0.3 | -0.7 |
| fourth (87.4 %) | +1.5 | -0.6 | +0.3 | **-3.6** | **-4.0** |
| fifth (87.5 %) | -0.4 | +0.6 | -0.4 | +0.5 | -1.9 |

With its own 35 rows every model stays within 0.6 points of its even draw, and its unevenness is 2.1 to 2.3 %. With a drum made for another model it is 3 to 4 %, and the poems lose up to 4 points. A new voice needs new pegs anyway, so it gets its own order too. The search takes less than a minute.

(These four models are training runs that are not in the repository. `other` takes any models with the same words.)

Real rhymes (models of another branch) have no judge, so only unevenness and variety can be compared: 14 words 7.5 % with 14 rows, 5.4 % with 18, 2.3 % with 28 rows, 1.9 % with a chance direction. 28 words: 7.9 / 7.1 / 4.6 / 3.4 % with 28 / 35 / 56 rows / direction. There 35 rows are hardly better than 28, because more different sets of words are offered; a chance direction or 56 rows are. In the order of the list 32 and 55 % of these texts never end. With the found orders it is about as many as with an even draw.

### Not looked at

- The start and the stop as parts. The drum must stop *on* the first allowed row. One row late is a word that was not offered.
- A drum that starts between two rows, or some places of which come more often.
- The search makes the average small, not the worst case. Single words in rare situations still get from 0.5 to 1.5 times their share (35 rows, attention.json).
- In a situation without any allowed word the drum would run for ever. It needs an end after one turn.

## How small can the leaf picker get?

For a machine that offers all its words at once. 14 words. **Nothing in the lower rows is drawn or checked**: they are counted from the parts list, plates by the same packing sum. Grams are the formula times 0.86, which is how it compares with the slicer for the version as built.

| | pieces | plates | kg |
| --- | --- | --- | --- |
| as built | 113 | 31 | 3.6 |
| without the level for the full stop: no leaf down means *stop* | 107 | 29 | 3.5 |
| and one coin drum of 16 places instead of four discs | 98 | 27 | 3.3 |
| **and bail and rails only over the leaves, not over the coins** | **90** | **26** | **3.2** |
| and four coins set by hand, no discs, rings, carriage or table | 72 | 18 | 2.4 |

**The smallest I would defend is about 90 pieces, 26 plates and 3.2 kg.** The last row is no longer driven by the crank alone, and its four sliders are not counted.

Where the 4.2 kg of the formula go:

| | share |
| --- | --- |
| coins: discs, pawls, carriage, rings, table | 24 % |
| leaves, solid because they must sink by weight | 19 % |
| walls, end walls, rails | 14 % |
| trays, covers, feet | 14 % |
| pushers with their trays and disc | 13 % |
| bail and its cams | 8 % |
| gates | 6 % |
| shaft and crank | 3 % |

What drives it:

- **The pitch.** A leaf is 3 mm, needs 2 mm of air on each side of its notch, and the gate has to move it 10 mm. A notch of 7 mm, the way of 10 and a wall of 1.6 make the pitch of 18.6 mm. Of the 2.0 mm the worst sum of errors uses 1.9. There is nothing to take away here; the width of 213 mm stays.
- **The levels.** Every question costs a tray, a push tray, two gates, a pusher and 10.4 mm of height, for 2 words as for 16. That does not pay at 14 words.
- **Weight as a spring.** 43 g per leaf keep it from sticking after a gate has squeezed it. Lighter leaves would have to be driven down, which means more parts.
- **Chance as a machine of its own.** It is a quarter of the plastic and stands beside the picker. One drum instead of four discs needs a good kick: with locks.json and 32 patterns it reaches 958 of the 972 poems when kicked anywhere, 856 when kicked by 1 to 5 places, 707 by 1 to 3 (20,000 poems each, one run, measured on the side).

None of this brings it near the drum, whose picker is seven more rows of pegs, a chance start and a stop.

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
| **Pawl or token carried past the bars**, drops into the first one stepped back | one token, so never two | It picks the first word after a start. In a good order that is as good as an even draw (next section), so that is no reason against it. The speed is. To see all of 28 words from any start it travels there and back, about 1,040 mm at this pitch. In 200 degrees of a four-second turn that is 470 mm/s, and a pawl that falls 4 mm needs 29 ms, in which it runs on 13 mm |
| **Lockout**: all offered bars push at once, a row of slugs has room for one (the Answering Machine; `precedent.md`) | few parts, nothing to sequence | The play of the slugs adds up. 28 slugs with two faces each 0.2 mm off: up to 11 mm, 2.6 mm at three sigma. The row must have room for one bar and not for two, so with a 4 mm wedge the sum has to stay inside a 4 mm window. Two bars that start together also jam half way in. A random head start helps against that, not against the sum |
| **One selector disc with a window** at a random place | one part | The window may stand over a word that is not offered. It then has to move on to the next one, which is the sweep again, with the same speeds |
| **All questions at once**: a tree of bars in the crossings we already have | only four moves, no gravity | Needs two bars for every fork: 54 for 28 words, 118 for 60. The questions one after another need 11 and 13 gates |
| **A drum that stops at the first allowed row** after a chance start | hardly any parts | Did not lose: it is the better picker for a machine that reads word by word (see above). It cannot serve one that offers all words at once |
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
