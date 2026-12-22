# Poem Engine

A workshop for a 3D-printable language model. Pick a mechanism for each calculation, watch the machine write a small poem word by word, and download the parts, cut from the trained weights.

Inspired by Ethan Mollick's simulated [Answering Machine](https://www.oneusefulthing.org/p/machines-i-built-in-my-sleep).

**Nobody has printed this yet.** Everything below comes from simulation and geometry checks. Print the test print first.

## The model

| | |
| --- | --- |
| Input | newest word, the word before, and one remembered word, each as a short code of 0s and 1s |
| Attention | "the last word of the kind I ask for": a box with one compartment per kind |
| Layers | inputs → hidden units → 28 words |
| Weights | hole or no hole, tooth or no tooth. The comb machine has three: open, blocked at 1, blocked at 0 |

It writes lines such as *the lost crow calls — no wind fades — the crow dreams of wind.* It carries the crow and the wind across the poem.

## The machines

| | Printed parts | Bought | Adds by |
| --- | --- | --- | --- |
| Three combs | a board, 3 combs, 59 word cards | nothing | not adding: a bar slides only if nothing blocks it |
| Star wheels | 159 | nothing | clicking a wheel one step per tooth |
| Steel balls | 133 | about 550 BBs, 4.5 mm | stacking balls |
| Mixed | 138 | BBs | wheels, then balls |

Three combs is the least assembly: springs are printed into the combs, and the layers drop onto the board.

## What was checked, and how

| Check | Command | Result |
| --- | --- | --- |
| No two parts collide; each reading is right | `npm run check -- "" wheels wheels drums` | all layer combinations, with keys and drums, pass |
| Comb bars slide exactly when the arithmetic says so | `npm run check:locks` | 2,016 bar moves in 42 situations, all right |
| Sloppy combs | `node tools/tolerance-locks.mjs` | right up to 0.25 mm sideways play plus 0.1 mm fat teeth; beyond that bars jam |
| The cards reach the bars | part of `npm run check:locks` | yes since 22 December 2026. Files made before that had cards 3 mm too short, and spines that caught: do not print them |
| Combs with friction, every bar loose | `python3 tools/physics_locks.py cycle` | the four-word machine: 6 of 6 words. The spines must be pushed home by hand. What to measure on a real one: [docs/test-print.md](docs/test-print.md) |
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
