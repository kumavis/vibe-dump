# Learned attention, printed

A language model with one transformer block, made of printed parts and used by hand. It is the three-comb machine plus a rack for the poem. **Nobody has printed it yet**; everything below comes from calculation and from checks on the solid shapes.

```bash
npm run generate -- src/models/attention.json lookup-test.zip --test   # print this first: a short rack, 8 strips, 4 cards
npm run generate -- src/models/attention.json attention.zip
```

## How it works

| In a transformer | Here |
| --- | --- |
| key of an earlier word | five bits, spelled by holes in the word's strip. Each bit has two lanes, one for 0 and one for 1, and is open in one of them |
| query of the newest word | pins under its card: this bit must be 0, must be 1, or no pin if it does not matter. The card covers three lines at a time, so a question can be about a line, the line before it and the line after it |
| match | the card lies flat. One wrong bit and it stands on its pins |
| softmax and sampling | the card may lie flat on several lines. The writer picks one of them |
| value | the word on that line. Its card goes into the third seat of the comb machine |
| MLP | the hidden bars of comb B and the word bars of comb C |
| sampling the next word | several names step back. The writer picks one |

There is one head and one layer, no position numbers, and no residual path except that the newest word and the one before have seats of their own.

There are no moving parts or springs in the attention, and a wrong match is hard to make: a pin that should stop the card lands on solid plastic with most of its face.

## Writing with it

1. Put START in all three seats, pull comb B, hold it, pull comb C. The names that step back may come first. Pick one and lay its strip on line 1.
2. Take the card of the newest word. No pins: it asks nothing, so START goes in the third seat. Pins: set it on the rack with its arrow at the line above the newest and step it up. Pick any line where it lies flat, and take the card of that word.
3. Seats from left to right: newest word, word before, word found.
4. Pull B, pull C, pick a name, lay its strip on the next line. From line 18 on, pick the full stop, *who* or *still* if one is offered, in that order.

## What it learned

Five bits per word, 75 pins in all. Every creature asks about the line before (*is it me?*), which finds what that creature did. Every verb asks whether the line is a creature and the next line is itself, which finds who did it. To make that question possible the model gave all seven creatures a 1 in the fourth bit. Some other words have it too, but not *who*, the word a verb has to tell apart from a creature. Three more runs from other starting points also ended with a bit that all creatures share and verbs ask for.

The six adjectives, the three joining words and the full stop have no pins, so no look-up is needed after them.

## Results

1,000 poems the trainer never saw, and 1,000 "new pair" poems in which the machine must recall a creature with a verb it never met together in training. All three machines have 20 hidden bars, 7 input bits per card and the same search time.

| recalls exactly the right word | new poems | new pairs |
| --- | --- | --- |
| no looking back (best of 2 runs) | 0 % | 0 % |
| memory picked by hand: last creature, last verb (best of 2) | 18 % | 0 % |
| **learned attention** (the model here) | **94.6 %** | **81.2 %** |

Surprise per word on new poems is 1.34 nats, against 1.70 without looking back and 1.74 with the memory picked by hand. On new pairs it is 2.07, against 2.89 and 2.58.

Of 20,000 poems it wrote alone, 95.8 % keep the form and recall only true things, 0.9 % recall something false, 3.2 % break the form and fewer than 1 in 1,000 get stuck. With the rule for a nearly full rack, 98 % end within 24 lines.

**Runs differ a lot.** The search for the combs is luck to a degree: with the same keys, ten runs gave between 17 % and 96 % good poems. The model here is the best of them, chosen by the poems it writes, not by the tests above. Pins of five adjectives were then removed because they changed nothing.

## Printing it

| | pieces | plastic | time |
| --- | --- | --- | --- |
| comb machine: board and three combs | 4 | 530 g | 13 h |
| rack | 1 | 40 g | 1 h |
| word cards | 53 | 185 g | 5 h |
| word strips | 68 | 100 g | 2.5 h |

Seven plates, about 680 g and 46 hours in all on a fast printer, 82 hours at ordinary speeds (sliced; an earlier text here said 860 g and 21 hours, from a volume formula), nothing to buy, no glue. Only five pieces are put together; the rest is loose, like a small printer's case, and has to be sorted. The app's own figures still come from the volume formula.

Checked on the solid shapes (`node tools/check-attend.mjs shapes`): each row of pins on each word's strip, 9,396 cases with sideways play. Every wrong bit stops the card, with at least 8 mm3 of plastic in the way. A card that fits still lies flat when pins and holes are both 0.15 mm too fat per side, whichever way the strips have slid. A stopped card stands 1.9 mm higher. The combs were tried in four situations, 192 bars, and moved exactly as calculated.

Not checked: how clearly 1.9 mm shows and feels in the hand, warping of the rack, and wear.

## How it learned

`tools/train/attention/`: four steps, on a processor, in minutes.

1. `corpus.py` writes 1,500 poems in which refrains and questions are true of what came before. A fifth of the creature-verb pairs is kept out of them. The learner sees the poems and nothing else: no list of creatures, no rule about where to look.
2. `attend.py` first trains an ordinary block with softmax attention and free numbers. For every step of every poem it then writes down how likely the true next word would be after finding each possible word.
3. `keys.c` searches for keys and questions, whole bits only, that make those numbers as good as they can be. The network is refitted to what the keys find, and the two take turns.
4. `combs.py` trains the two weight combs on what the keys find.

```bash
cd tools/train/attention
python3 corpus.py > poems.json
python3 attend.py poems.json keys.json --seed 2 --teach 1500 --seconds 18 --turns 9      # needs torch and a C compiler, about 6 minutes
python3 combs.py poems.json combs.json --look keys.json --seconds 170 --seed 6             # try several seeds
cd ../../.. && node tools/make-attend.mjs tools/train/attention/combs.json my-model.json
node tools/check-attend.mjs my-model.json logic shapes                                       # judges the poems it writes alone
```

The searches run against the clock, so the same seed gives a different result each time.

Gradients alone did not get there: trained directly, the bits settled on shallow habits such as "the word three back".

## Limits

- The poems are written by a small program, not by people. The model has to discover their structure, but the structure is simple.
- The keys tell words apart; they do not measure how alike two words are. There is no partial match.
- One look per word. A second head would be a second card and a fourth seat.
