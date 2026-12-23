# Precedent: who did this before, and what it taught them

Our machines exist as files only. **Most machines below were built, and that is the first difference to keep in mind.** Everything said about ours is simulated, computed or estimated.

How far to trust an entry:

- **[text]**: we read the source's own text.
- **[page]**: we read it through a tool that summarises web pages. Numbers were taken over, not checked against the original wording.
- **[search]**: only a search result says so. Weak.

Sources were collected on 23 December 2026.

## The short answer

- **Poems from a machine: done in 1845, with more variety than ours.** The Eureka makes 26,265,600 different Latin lines by itself, about one a minute. Our big crank machine would make 2,097,152 poems. The Eureka's words do not depend on each other. Ours do.
- **Bars that move unless blocked, with memory, stepped by a lever: sold as a toy in 1963.** The Digi-Comp I has our principle: three bits of state and six AND rods. Zuse did binary logic with sliding plates in 1938.
- **A small trained language model worked by hand: exists.** The Perceptron Apparatus (Canberra, 2024) lists predicting the next letter among its tasks. Its operator does the arithmetic with a slide rule; in ours the parts would do it.
- **Attention with moving or printed parts: we found nobody who built it.** One design exists as an animation. This is where ours would be new, if printed.
- **The closest relatives to our crank were unreliable** (Z1, Turbo Entabulator). Those that worked let a light part decide and a separate drive do the work, or used gravity instead of springs.

## 1. Computing with sliding and blocking parts

### Zuse Z1 (1936-38) and its rebuild (1984-89)

- **What:** a binary floating-point computer of steel plates, about 30,000 parts [[text](https://zuse-z1.zib.de/)].
- **A bit:** a small steel pin. A control plate moves the pin sideways; then an actor plate either catches the pin and takes the output plate along, or misses it. So a *driven* plate does the work and the control plate only aims [[text](https://arxiv.org/abs/1603.02396)].
- **Memory:** the pin ends up left or right of a fixed nose, trapped by the cell plate once that has gone back. Shape holds it. No spring, no friction [[text](https://electrickery.hosting.philpem.me.uk/mechanics/zuseGates/doc/GDM321_ZuseZ1.pdf), a 1988 report on the memory of the rebuild, in German].
- **Sizes in the rebuild** (same report): stroke 8 mm on a 15 x 15 mm grid; plates 0.5 mm chrome-vanadium steel; pins 5 mm, in the memory 4 mm; 0.2 mm of air above the pins. The memory has 1,536 bits. We found no figure for the sideways clearance.
- **Drive:** a crank or a motor. One turn is four steps, one in each direction. Sources give about 4 turns a second [[text](https://arxiv.org/abs/1406.1886)] and 5 [[text](https://arxiv.org/abs/1603.02396)]; the rebuild's drive ran at 47 a minute (the 1988 report).
- **Did it work?** Not for long. It failed at its own inauguration and was never restarted after 1995. Rojas blames plates that bend under stress. Zuse called the mechanical processor a dead end. **The memory was good enough to be used again in the Z4, in service in Zurich from 1950 to 1955** [[text](https://arxiv.org/abs/1406.1886)].
- **What the builders wrote down** (1988 report):
  - guide a plate at two points and no more, or it jams;
  - put thin still sheets between moving plates, so that one does not drag the next by friction;
  - push a pin from both sides of its middle, or it tips, loses stroke and hits the cover;
  - let edges that meet slide past each other like scissors, never square on;
  - keep the plates free of grease, oil the lever bearings;
  - make the *position* of each stroke adjustable.

**Printed copies of its gates** exist: AND, OR, XOR, memory cell, 3-to-8 decoder, by F. Kraan, with a still bottom and top plate added to keep them together [[text](https://electrickery.hosting.philpem.me.uk/mechanics/zuseGates/)]. We could not open the pages with his print notes. [Sliding Logic](https://github.com/jmacarthur/slidinglogic) is a gate in laser-cut acrylic. Its author notes that the output is not locked and can be pushed back [page].

### Digi-Comp I (E.S.R., 1963)

- **What:** a polystyrene toy, a state machine with three bits.
- **How:** three sliders are the bits. A logic rod moves only if no peg stands in its way: a mechanical AND of up to three bits. A rod that moved drops into a notch of the clock plate, and *the plate*, pushed by hand, moves the slider. Set and reset at once jams it [[text](https://retrocmp.com/articles/digi-comp-1/303-digi-comp-1-detailed-function)].
- **Did it work?** It sold, and a restored one runs, with rubber bands and some printed parts. Several people remember never getting theirs to work, and blame the instructions [[page](https://hackaday.com/2026/08/17/looking-at-an-old-toy-computer/)].
- **Remakes:** a 2005-06 kit in card. Its prototype was too flimsy: the board had to be about twice as thick, and hand cutting was not precise enough [[page](https://makezine.com/article/maker-news/digi-comp-redux/)]. M. Gardi's printed version of 2019 uses magnets, reed switches, solenoids and an Arduino. He says the version without it "proved unfeasible" [[page](https://hackaday.com/2019/11/10/3d-print-your-very-own-mechanical-computer)]. We could not find out why.

### Turbo Entabulator and PixelWeaver (C. Fenton, 2013 and after)

- **What:** a nearly all-printed, hand-cranked computer with three decimal counters and a printed punch-card reader with ten hooks, plus bought springs, rubber bands, bolts and bearings [[text](https://www.chrisfenton.com/?p=421)].
- **Did it work?** Barely. The counter took about 20 designs and then worked "most-of-the-time". Two opposite commands at once jam it until something breaks. He later called its card reader "incredibly unreliable".
- **What he changed for the next machine** [[text](https://www.chrisfenton.com/?p=530)]:
  - each motion gets its own drive from the main shaft instead of one motion driving another, which cut the accumulated slop;
  - the hooks no longer do work: they only lift an arm out of the way of a strong driven bar;
  - he left out return springs, because 30 of them bent the drive bar. Arms then shook loose and gave wrong pixels. His verdict: very weak springs would help.

### GateRodders (University of Kentucky, 2017)

A NOR gate printed in one piece. Stroke **5 mm**. Four files that differ only in clearance, because fractions of a millimetre decide between fused and too loose. A nozzle worn from 0.35 to 0.38 mm was enough to spoil prints. Printed springs "didn't work well at this tiny scale", and gravity often lost against friction, so it is reset by hand [[text](https://aggregate.org/MAKE/GATERODDERS/)].

### Lego noughts and crosses (J. van Velzen, 2026)

- **What:** 52 AND and OR gates and 204 bits on a plate that moves one step per turn [[page](https://hackaday.com/2026/03/16/lego-machine-plays-tic-tac-toe-without-electronics/)]. It plays, and he reports no lock-ups inside the logic [[text](https://www.eurobricks.com/forum/forums/topic/212477-moc-tic-tac-toe-playing-machine-no-electronics/)].
- **Why it works, by his account:** gravity returns every gate; everything runs on rollers; and the key press only triggers. Each output has *its own small weight*, let go by a light trigger, because little force is left after the gates.
- **What failed:** three ways of moving the memory: too heavy, a bending axle, too much friction.

### Others

- **Jevons's logic piano** (built by a clockmaker, late 1860s): 21 keys, 16 combinations of four terms. Keys strike out the ones that contradict what was typed; rods and pulleys show the rest. A first machine was not satisfactory [[text](https://computerhistory.org/blog/logical-piano-lessons/)]. "Everything is allowed until something blocks it" is also how our word bars work. We could not reach a description of its insides.
- **Rod logic** (Drexler; Merkle): a design at the scale of atoms, never built. The later version drops sliding parts, springs and clutches for links and pivots that always stay connected, and names printed links on bolts and pegboard as a demonstration only [[text](https://arxiv.org/abs/1801.03534)].
- **Flexure logic** (UCLA and Livermore, 2019): gates with snapping flexures, so nothing slides or wears; about 250 mm in ABS for one large NAND gate. No lifetime given [[page](https://pmc.ncbi.nlm.nih.gov/articles/PMC6382908/)].

## 2. Machines that write

### Eureka (John Clark, shown in London in 1845)

All from Sharples [[text](https://arxiv.org/abs/2301.05570)] unless marked.

- **What:** a line of Latin hexameter in six windows. A cabinet the size of a washing machine, about 86 wheels, driven by a falling weight.
- **Choosing:** six drums, one per place in the line, carry 15 to 20 words each. A pawl driven by a weight gives each drum a kick; then **a sprung roller drops into a star wheel and stops the drum exactly on a word**.
- **Grammar:** always adjective, noun, adverb, verb, noun, adjective, and every word on a drum fits the metre and the grammar of its place. So any mixture is correct. Nothing is remembered from drum to drum.
- **Showing:** each letter is a wire on the drum. 47 wooden staves with the alphabet fall under their own weight until they rest on a wire. The wire's length is the letter.
- **Speed:** about one minute a line, five lines per winding.
- **Does it run?** Repaired in 1950 and 1970-71, out of order by 1996, conserved in 2015 "to a gentle working order". Clark himself wrote that it was subject to derangement of its parts [[page](https://poetrybynumbers.exeter.ac.uk/eureka/)].
- **A critic in 1845** said a schoolboy could do the same with slips of paper in six piles. That will be said about any machine without memory.

### Before and after

- John Peter's tables of 1677 let anyone count out 531,441 Latin verses with a pencil (Sharples).
- Harsdoerffer's five paper rings (1651) combine syllables into German words, 97,209,600 by one count [[search](https://directory.eliterature.org/individual-work/574)].
- Later "poetry machines" we found are software, or, like Clifford Wagner's, a crank that runs through one fixed poem [search].

## 3. Machines that learn or carry learned weights

- **MENACE** (Donald Michie, 1960-61): 304 matchboxes of beads that learn noughts and crosses. Shake the box, and the bead that rolls into the corner is the move. Beads are added after wins and draws, removed after losses. Runs; copies exist [[page](https://www.mscroggs.co.uk/menace), [page](https://en.wikipedia.org/wiki/Matchbox_Educable_Noughts_and_Crosses_Engine)]. It *learns* in hardware. None of ours does.
- **Mark I Perceptron** (shown 1960): weights are potentiometers turned by motors; 400 photocells, 512 hidden units, 8 outputs. Electric [[page](https://en.wikipedia.org/wiki/Perceptron)].
- **Mechanical Neural Network** (Schaffland, 2022): wooden levers, strings and pulleys, 2-4-2 units. Clamps are the weights, counterweights bring the levers home. Works, used in teaching [[text](https://arxiv.org/abs/2207.07482)].
- **Printed kirigami network** (2024): 100 weights of 0 or 1 in snapping TPU cells, tells handwritten 0 from 1: 10 of 10 and 9 of 10 in the physical test [[page](https://pmc.ncbi.nlm.nih.gov/articles/PMC10933649/)]. Hard yes-or-no weights in printed parts have been done.
- **Perceptron Apparatus** (Ben Swift, Australian National University, 2024): a 1.2 m wooden disc with 328 sliders for a trained network of 36-6-10 units. People move the sliders and multiply with a built-in slide rule, about ten seconds each. **One task is a language model:** the next letter from the last three, over nine letters and a space, 58.8 % right (that figure is computed) [[page](https://cybernetics.anu.edu.au/projects/perceptron-apparatus/), [page](https://github.com/ANUcybernetics/perceptron-apparatus)]. Its notes show how badly analogue weights take error: on digits, 5 % slider error drops it from 63.5 to 25.8 % right. Teeth and holes avoid that.
- **LLMs Unplugged** (same university): word-pair models made by hand with paper, dice or a cup of counters [[page](https://www.llmsunplugged.org/)]. No machine.
- **Transformer-in-Paper** (2026): one attention-like sum worked out with a pencil [[text](https://arxiv.org/abs/2612.17593)]. No machine.
- **The Answering Machine** (the one our README names): a brass transformer with 24 words, one attention head and 732 learned numbers as lengths and pulley positions. "Modelled and filmed, never built", with no weight, friction, stretch or backlash in the model [[page](https://github.com/emollick/yeoldetransformer), [page](https://www.oneusefulthing.org/p/machines-i-built-in-my-sleep)]. One fault its checks found is one of ours too: the bar that picks the winner pulled two or three words at once. The cure was a row of slugs that leaves room for one.

**How hard we looked for a built one.** About ten searches in English and one in German, with words such as mechanical, printed, wooden, Lego, marble, hand-cranked, language model, Markov chain, transformer, attention, next word. We found no built machine whose moving parts run a Markov chain over words, a language model or attention. Videos, forums and other languages were hardly searched. So say "we found none", not "the first".

## 4. What makers learned about tolerance

- **Turing Tumble** (moulded, so more exact than printing). Ramps fell off their pins because a bump of about **1 mm** let them rock. The cure for that made a hole too small, and 16 mould pins had to be replaced. Friction was too *low*: two linked gears bounced back until a rubber washer was added. A thin wedge of extra plastic in one of eight cavities stopped ramps. The board had to be pressed flat after moulding [[page](https://turingtumble.backerkit.com/hosted_preorders/project_updates?page=2)].
- **Prusa:** printers hold about **0.2 mm**; start moving parts at **0.3 mm** clearance or more; one line is 0.45 mm [[page](https://help.prusa3d.com/article/modeling-with-3d-printing-in-mind_164135)].
- **University of Zurich workshop** (filament): clearance **0.5 mm**, walls **1.0 mm**, features **2.0 mm**, pins **3.0 mm** thick at least [[text](https://www.amf.uzh.ch/dam/jcr:fd1ee024-1a98-488b-89ec-ffd85befa786/Design-Guideline-FDM.pdf)]. More careful than most; many printers do better.
- **Creep:** printed PLA under steady bending below 1 % strain had, after 170 hours, only about **56 %** of its data-sheet stiffness, and was still giving way [[text](https://arxiv.org/abs/2302.11240)].
- **Loss of force** in stretched printed PLA: 11 to 14 % in the first **500 seconds** [[page](https://www.mdpi.com/1996-1944/15/10/3509)].
- **Fatigue:** a design curve for printed PLA. The stress to stay under is **10 % of breaking strength** at two million cycles, with slope 5.5 [[text](https://eprints.whiterose.ac.uk/142395/1/AM%20PLA_Design_Paper_LS_Accepted.pdf)]. By that curve (our sum): 45 % of strength lasts about 500 cycles, 30 % about 5,000, 20 % about 44,000. It is meant to be cautious: 95 % or more should survive.
- PETG: we found no trustworthy creep or fatigue numbers at room temperature.

## Side by side

"Error" is what the machine is meant to survive, per side. For the others we give what is published; nobody published a full error budget.

| | Computes | Stroke against error | State held by | Parts, assembly | Chance | Exists? Runs? |
| --- | --- | --- | --- | --- | --- | --- |
| **Ours: three combs, attention, by hand** | next word from learned weights and one look-up | 2.8 mm; drawn play 0.25, fails in simulation beyond 0.25 + 0.1 | printed springs; the user holds the combs; strips on a rack | 5 to put together, about 120 loose | the user picks | files only |
| **Ours: big crank** | next word from a hand-written grammar, 10 bits of memory | 2.8 mm; safe in simulation to 0.20 + 0.1 | printed springs plus bars that latch | 41, on 21 plates | disc with 8 places, spun by hand | files only |
| **Ours: small crank** | the same, 4 words, 2 poems | the same | the same | 13, on 3 plates | the same | files only |
| Zuse Z1, rebuild | arithmetic | 8 mm; vertical 0.2, sideways not found | shape: a pin behind a nose | about 30,000 (count for the Z1), steel | none | yes; unreliable, stopped. Memory good |
| Digi-Comp I | any small state machine, 3 bits, 6 ANDs | not found | sliders that stay put (how: not found) | a kit | none | yes; runs |
| Turbo Entabulator | counting | not found | sprung notch per digit | nearly all printed, plus bought parts | none | yes; runs with luck |
| GateRodders | one NOR | 5 mm; four clearances on offer | friction, reset by hand | 1, printed whole | none | yes; rough |
| Lego noughts and crosses | fixed replies, 52 gates | not found | gravity | Lego | none | yes; runs |
| Eureka | six independent words | not found | sprung roller in a star wheel; gravity | about 86 wheels, 47 staves | drums kicked by a weight | yes; gentle use |
| MENACE | learned moves | none needed | beads in boxes | 304 boxes | shaken beads | yes; runs |
| Perceptron Apparatus | learned network, next letter too | 110 mm slots; 5 % error ruins it | friction (our guess) | 328 sliders | the user picks | yes; slow |
| Answering Machine | learned transformer | no error in the model | modelled only | hundreds, brass | noise cams | animation only |

### Already done by others

- Unattended random verse, with more different results than our two million (1845).
- Sliding bars as ANDs, with state and a clock: coupled by pins (1938), blocked by pegs as ours are (1963).
- Learned weights in physical parts (1960 on), hard 0-or-1 weights in printed parts (2024), and a small learned language model worked by hand (2024).
- A printed machine that a crank drives through a program (2013).

### Would be new, as far as we found

- Learned attention done by the shape of parts instead of by arithmetic.
- A machine without electricity that writes, *remembers* what it wrote, and is held to it. The Eureka cannot bring its crow back.
- No bought parts. The printed machines above that run a program all use some.

Not yet true of any of ours: learned **and** cranked. The learned one is worked by hand, the cranked one was written by hand. The Eureka's grammar was written by hand too.

### What the others suggest will go wrong with ours

1. **Bars stop short of home.** Our springs move the bar *and* overcome all friction. In the Lego machine little force is left after the gates; GateRodders could not get printed springs to do it; Fenton's drive bar bent under 30 of them.
2. **Springs go soft.** About 1 % strain for as long as a bar holds a 1 is where printed PLA creeps, and by our sum roughly half its breaking strength.
3. **Long thin parts bend.** That is what stopped the Z1, in steel. Ours are plastic and up to 300 mm long.
4. **Slop adds up through the drive.** Fenton cured it by driving each motion straight from the shaft. Our own simulation failed 40 of 40 times for this reason before the grooves were lengthened.
5. **One bad edge stops everything.** A thin wedge of plastic did it to Turing Tumble. We have thousands of crossings.

## What precedent tells us to change

In order of value. "Theirs" is from a source, "ours" is a sum or a judgement and has to be tested.

| # | Rule | Number | From |
| --- | --- | --- | --- |
| 1 | **Let a light part decide and a driven part do the work.** A free bar should be *caught and carried* by a bar from the crank, out and back. The spring only has to hold the bar lightly against its tooth | driven both ways; the spring moves one bar and nothing else | Z1, Digi-Comp I, PixelWeaver, Lego machine |
| 2 | **Make the crossing bigger.** Keep its shape and scale it by about 1.7 | stroke 2.8 to about **4.7-5 mm**, tooth 1.3 to 2.2, pitch 7.3 to about 12.4, posts 0.9 to 1.5. Error it survives: 0.30 to about 0.5 mm per side. (Ours: scaling only, not simulated) | theirs: stroke 5 mm (GateRodders), 8 mm (Z1); clearance 0.3 (Prusa) to 0.5 (Zurich); feature 2.0 (Zurich) |
| 3 | **Hold a bit by shape, not by a bent spring.** Put the bar behind a nose and lock it; leave every spring relaxed | strain while holding: **0**. While moving: 0.4 % or less, which the cautious curve gives about 28,000 cycles; at 1 % it gives under 200 (ours: stiffness 3,000 MPa, breaking near 55 MPa) | Z1 memory; creep and fatigue papers |
| 4 | **Give "home" a hard stop**, and let the drive push the bar onto it | none published | [Digi-Comp II patent](https://patents.google.com/patent/US3390471) (gravity against fixed blocks) [page], Mechanical Neural Network (counterweight against the base) |
| 5 | **Guide each bar at two places only**, and relieve it between them | two | Z1 report |
| 6 | **Never let two moving layers rub.** A still sheet between them, or a gap | sheet two layers or more thick; gap 0.3 mm or more (ours) | Z1 report |
| 7 | **No posts under 1.5 mm.** Join posts into walls | walls 1.0, free pins 3.0 | Zurich |
| 8 | **Kick the chance disc from the crank and stop it with a sprung roller in a star wheel** | 8 teeth for 8 places | Eureka |
| 9 | **Drive every comb straight from the shaft**, no motion taken from another | position of each stroke adjustable | PixelWeaver, Z1 report |
| 10 | **Two opposite commands must be impossible, or slip** | none | Digi-Comp I and Turbo Entabulator jam |
| 11 | **Print one crossing in several clearances first** | four steps; ours: 0.2, 0.3, 0.4, 0.5 mm | GateRodders |
| 12 | **Do not trust gravity alone in small parts** | none | GateRodders against the Lego machine, which has rollers and weights |

**What rule 2 costs.** At 12.4 mm pitch, 20 hidden bars take 248 mm and 37 words 459 mm: two boards or more. Print time does not matter and splitting is allowed, but the Z1 warns that long parts bend. Two layers of words may be better than one long board. The new error limit holds only if springs, stiffness and friction scale too, so simulate it before believing it.

**For the unsolved choice of one word out of a set.** Two leads. MENACE and LLMs Unplugged draw a token from a cup that holds only what is allowed. The Answering Machine gives each word a random head start from a noise cam and then lets a row of slugs admit one. The second is closer to our bars, but exists only as an animation, and the play of all the slugs adds up in one row: 28 slugs, each 0.1 mm out, are 2.8 mm.

## Not verified

- Sideways clearance of the Z1 and of the printed Zuse gates; strokes and clearances of the Digi-Comp I.
- Why the all-mechanical printed Digi-Comp was given up.
- Inside of the logic piano: neither Jevons's 1870 paper nor the Rutherford Journal article could be opened.
- Whether anyone ran the next-letter task on the wooden Perceptron Apparatus from start to finish. Its page lists the task; the score is computed.
- That the plates' bending is the whole reason the Z1 stopped. That is Rojas's judgement.
- The size of the Eureka in millimetres and how often it is run today.
