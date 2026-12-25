# Poem Engine

A workshop for a 3D-printable language model. Pick a mechanism for each calculation, watch the machine write a small poem word by word, and download the parts, cut from the trained weights.

Inspired by Ethan Mollick's simulated [Answering Machine](https://www.oneusefulthing.org/p/machines-i-built-in-my-sleep).

**Nobody has printed this yet.** Everything below comes from simulation and geometry checks. Print the test print first.

## Where this stands

An audit found that none of the machines below meets the whole goal: the ones that learned from text are worked by hand, the ones with a crank run on a grammar written by hand, and none has margin for a real printer. Their print times were about half the truth. **The current proposal is one new machine, with the weights as pegs on drums: [docs/proposal.md](docs/proposal.md).** A first whole drawing (264 parts) failed an independent review and should not be printed. A second drawing failed too (a pawl blocked the reads that turn the axle back, and the axle was too heavy for the clicks that dragged it), was reworked against that review, and has now passed a second reading by the same reviewer: as drawn, and turned at no more than one turn a second, it would write correct words, as far as solids and simulation can tell. A sixth round cured what that reading found and rebuilt the look-up drum from flat strips that print lying, after a study of how hard the drums are to print; a third reading asked for three small changes ([docs/drum-review4.md](docs/drum-review4.md)). **A seventh round has drawn those, and a whole machine for each size of model: [docs/drum-variants.md](docs/drum-variants.md).** The one proposed to build has 24 places, 7 feelers and 1 memory disc: 212 parts, 511 x 490 x 378 mm, about 5.5 kg and 324 hours (estimated), ten turns of the right handle a word at one turn a second, no part set by measure, 99.5 % good poems (simulated). The largest, with refrains, has 28 places, 8 feelers and 2 discs: 224 parts, 546 x 503 x 378 mm. **Seven sets of test pieces are drawn and can be printed: [docs/drum-tests.md](docs/drum-tests.md).** Print those before anything whole. **A fourth reading, of the seventh round, found nothing that would make either machine write a wrong word at one turn a second ([docs/drum-review5.md](docs/drum-review5.md)):** print sets 1, 5 and 6 now, the whole machine only after all six. It also found the claimed speed limits too high (1.8 turns a second at 24 places, not 2.1), the handle too heavy at high friction, two parts that rub and five planted faults no check saw. **An eighth round has drawn the cures:** deeper heart levers reckoned honestly (limit 2.75 turns a second at 24 places, 2.0 at 28; simulated), ten turns a word at 24 places too (14 to 22 N at the handle at a friction of 0.6, where eight asked up to 32), the rubs cut away, checks that notice all 12 planted faults, and the fallback of 20 places cured and checked in full. The lead ran its checks again. A fifth reading has read that round: test sets 1, 5 and 6 for 24 places may be printed as they stand and no wrong word is written at one turn a second, but two faults at the slide of the look-up drum, a right handle that needs about 48 N when dry and rough, the stop of that handle and the pressure on the cam rims were to be cured first. **A ninth round has drawn those cures** (broad cam rims, a stronger stop, the slide moved clear); the lead ran its checks again and they pass. The dry handle is not cured: grease is a must. **A sixth reading has read that round ([docs/drum-review7.md](docs/drum-review7.md)): all six test sets for 24 places may be printed as they stand, and the five faults are cured.** It found one older fault: the shaft of the search cannot be put through its own cams (its round ends are 0.34 mm too big for the bores), and it would replace the two measured rings by stepped ones. **A tenth round, the last on paper, has drawn those cures:** the shaft goes through its cams, a new check pushes every part over the ends of what it sits on, one ring of seven is chosen for each row and no caliper is needed, and the dry handle needs 22 N where 47 were (computed). A dry machine still twists on the table from about 10 N, so grease stays a must. The lead ran its checks again on three sizes and they pass. What is left open on purpose, with what each cure would cost, is in [docs/proposal.md](docs/proposal.md#open). **The closing reading ([docs/drum-review8.md](docs/drum-review8.md)) says: all seven test sets for 24 places may be printed as they stand, and on paper nothing is known that stops the machine being put together or makes it write a wrong word at one turn a second.** Drawing ends here; what remains open is what only plastic can say. Nothing is printed.

| | |
| --- | --- |
| [docs/proposal.md](docs/proposal.md) | the one machine, what is checked and what is open |
| [docs/drum.md](docs/drum.md) | the drum machine: reading station, the whole machine, every check and what is not checked |
| [docs/drum-review.md](docs/drum-review.md) | an independent review of the drum machine: what would stop it working as drawn |
| [docs/drum-review2.md](docs/drum-review2.md) | the review of the second drawing: what stops it, what may, and what held |
| [docs/drum-review3.md](docs/drum-review3.md) | the second reading, of the reworked drawing: nothing stops it at up to one turn a second; what to cure and what to print first |
| [docs/drum-review4.md](docs/drum-review4.md) | the third reading, of the sixth round: ready for the test sets after three small changes; what no test set tests |
| [docs/drum-review5.md](docs/drum-review5.md) | the fourth reading, of the seventh round and the machine of 24 places: right words at one turn a second; limits, handle, rubs and blind checks to cure |
| [docs/drum-review6.md](docs/drum-review6.md) | the fifth reading, of the eighth round: sets 1, 5 and 6 may be printed; the slide, the handle, its stop and the cam rims to cure |
| [docs/drum-review7.md](docs/drum-review7.md) | the sixth reading, of the ninth round: all six test sets may be printed; the shaft of the search does not go through its cams; stepped rings instead of measured ones |
| [docs/drum-review8.md](docs/drum-review8.md) | the closing reading, of the tenth round: all seven test sets may be printed; nothing on paper stands between the drawing and the whole machine; what stays open |
| [docs/drum-print.md](docs/drum-print.md) | how hard the drums are to print in filament and resin, other constructions drawn and sliced, and the one recommended |
| [docs/drum-tests.md](docs/drum-tests.md) | the first prints: seven sets of test pieces, how to work them by hand and what passes |
| [docs/drum-variants.md](docs/drum-variants.md) | whole machines side by side, each on its own frame; which to build and why; what one crank would cost |
| [docs/margins.md](docs/margins.md), [docs/size.md](docs/size.md) | the printer error budget, a bar cell with margin, and what it costs in size |
| [docs/coupon.md](docs/coupon.md) | a 15-minute print that measures what the budget assumes |
| [docs/pick.md](docs/pick.md) | picking one of several offered words |
| [docs/precedent.md](docs/precedent.md) | who did this before |
| `tools/train/rhymes/README.md` | real rhymes, scored against counting tables |
| `tools/train/drum/README.md` | models in the drum's form, scored the same way |
| [docs/crank-attention.md](docs/crank-attention.md) | a small crank that looks back, kept as a study |

The app opens on the model options and the drum machine they make, with the handle buttons right under the 3D view; the steps of a word, the state of the design and the figures follow below; the earlier machines are under "Earlier studies".

## The model

| | |
| --- | --- |
| Input | newest word, the word before, and one remembered word, each as a short code of 0s and 1s |
| Attention | "the last word of the kind I ask for": a box with one compartment per kind |
| Layers | inputs → hidden units → 28 words |
| Weights | hole or no hole, tooth or no tooth. The comb machine has three: open, blocked at 1, blocked at 0 |

It writes lines such as *the lost crow calls — no wind fades — the crow dreams of wind.* It carries the crow and the wind across the poem.

The comb machine has seven poets, chosen in the app under "Who is writing?":

- **Looks back** (`attention.json`): a one-block transformer. It learned from poems what to look for in the words so far, and recalls who did what. The look-up is a card with pins on a rack of word strips, with no moving parts. How it works, results and how to write with it: [docs/attention.md](docs/attention.md).
- **Lost fox** (`locks.json`): 10 hidden bars, the smallest board. It offers every word its little grammar allows in 123 situations, and no wrong one.
- **Gloomy, silly, haiku, lullaby** (`voice-*.json`): four voices on one machine. Board, combs A and B and all cards stay; only comb C is swapped (one part, about 108 g). How: `tools/train/voices/`.
- **Real poems** (`real.json`): trained on lines from public-domain books and tested on books it never saw. It beats a printed look-up table of the same size by about 8 %, and drifts after three or four words. Details: [tools/train/real/README.md](tools/train/real/README.md).

Lost fox and the four voices compress grammars that I wrote by hand: they saw every situation in training. On situations held back from it, a network of the lost fox kind offered 78 % legal words.

## The machines

| | Printed parts | Bought | Adds by |
| --- | --- | --- | --- |
| Three combs | a board, 3 combs, 59 word cards | nothing | not adding: a bar slides only if nothing blocks it |
| Star wheels | 159 | nothing | clicking a wheel one step per tooth |
| Steel balls | 133 | about 550 BBs, 4.5 mm | stacking balls |
| Mixed | 138 | BBs | wheels, then balls |

Three combs is the least assembly: springs are printed into the combs, and the layers drop onto the board.

Two further studies:

- **A crank that writes by itself** (Crank tab): a full-size machine with two million poems (41 parts, 21 plates) and a four-word one to print first (13 parts, 3 plates): [docs/crank.md](docs/crank.md).
- **More than three combs** (`src/gen/deep.js`, `tools/check-deep.mjs`): five combs work on paper, but save little bed and need four pulls per word. From seven combs on the guide pillars lean too far. Three combs with a better trainer won.

## What was checked, and how

| Check | Command | Result |
| --- | --- | --- |
| No two parts collide; each reading is right | `npm run check -- "" wheels wheels drums` | all layer combinations, with keys and drums, pass |
| Comb bars slide exactly when the arithmetic says so | `npm run check:locks` | 2,016 bar moves in 42 situations, all right |
| Sloppy combs | `node tools/tolerance-locks.mjs` | right up to 0.25 mm sideways play plus 0.1 mm fat teeth; beyond that bars jam |
| The cards reach the bars | part of `npm run check:locks` | yes since 22 December 2026. Files made before that had cards 3 mm too short, and spines that caught: do not print them |
| Four voices on one machine | `node tools/check-voices.mjs` | board, comb A, comb B and cards are identical solids; every comb C fits |
| Combs with friction, every bar loose | `python3 tools/physics_locks.py cycle` | the four-word machine: 6 of 6 words; lost fox, all bars: 2 of 2 words tried, about 6 N to pull comb B and 21 N for comb C. The spines must be pushed home by hand. What to measure on a real one: [docs/test-print.md](docs/test-print.md) |
| The live Physics tab | `node tools/check-physics.mjs` | compared with the full-contact simulation, word by word. It is too kind when the combs are only let go |
| Comb springs | `python3 tools/spring.py` | 1.3 % strain at full pull; PLA yields near 2 %, PETG near 4 % |
| Comb guide posts | `node tools/posts-locks.mjs` | about a third of the strength between layers |
| Balls drop, roll and stack | `node tools/physics.mjs` | exact at the design slope of 12.4°; a ball stuck at 6° |
| Filling the ball plate | `python3 tools/physics_fill.py` | full within three strokes |
| Star wheel clicks | `python3 tools/physics_wheel.py` | exact with the axle 0.4 mm too low to 0.5 mm too high |
| Samples in the parts bin | `node tools/check-cells.mjs` | nothing touches |

The other mechanisms (beam, cord, whiffletree, gears, siphon, magnets) are single samples with estimated errors.

## Print files from the command line

```bash
npm run generate -- src/models/locks.json combs.zip
npm run generate -- src/models/starter.json wheels.zip --layers wheels,wheels --entry drums
npm run generate -- src/models/starter.json balls.zip --layers balls,balls --set ball=4.5,gap=0.3
```

## Your own poems

`tools/train/train.py` trains the comb machine from a list of poems, up to about 30 different words. Its last line of output should say `stuck 0`: every situation has a next word. If not, train longer or add hidden units.

```bash
python3 tools/train/train.py tools/train/poems.json my-model.json
npm run generate -- my-model.json my-machine.zip
```

The app also takes `my-model.json` under Print, "Load weights".
