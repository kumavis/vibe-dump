# Procession: the rules as built

A first playable of "Procession" from the game-ideas shortlist: one small hall, fixed by
its seed, played again and again. Every run is recorded as a list of commands. Before a run
starts you may invite up to three earlier runs back; their echoes replay those commands
beside you, inside the present run, under the same rules as you. All rules live in
`src/sim.js` (pure, deterministic, seeded); `src/main.js` only draws and reads input.
Rules the design left open, or that I changed, are marked **(decided)**.

## The hall

- 13 × 19 tiles, three rooms stacked bottom to top, generated from the URL seed:
  - **Room 1**: the stairs you arrive on (`<`) and a **plate** (the square).
  - a **portcullis** in the wall between rooms 1 and 2;
  - **Room 2, the kennel**: a hound, the **key** (within 2 tiles of the hound), 1 to 3
    pillar blocks;
  - a locked **gate** in the wall between rooms 2 and 3;
  - **Room 3**: the **bell** and a second hound.
- The same seed always gives the same hall, so the hall stays fixed for the whole cycle.
- **(decided)** Any number of bodies may stand on the stairs together (everyone arrives
  there). Hounds never enter the stairs or the bell.

## Goal, runs and the budget

- Ring the bell (walk into it) to clear the hall. The score is the number of runs used.
- A cycle has **6 runs**. A run ends when you ring the bell, die (0 HP), the **lamp** runs
  out (70 turns), or you end it yourself. If 6 runs end without the bell, the hall is lost;
  start it over (forgets its runs) or take a new hall.
- What is irreversible: a run, once spent, is gone from the budget; within a run a taken
  key, an opened gate, a killed hound and your death all stand.
- **(decided)** Only you can ring the bell. An echo never rings it (a run that rang it
  ended the cycle, so it is never invited).

## Turn order **(decided)**

1. You act.
2. Echoes act, **newest run first**. (Each echo keeps the priority it had over older
   echoes when it was you, so an undisturbed echo replays its run exactly.)
3. Hounds act.
4. The portcullis settles: it is up if anything stands on the plate, or if it was up and
   something stands under it (it never drops on a body).
5. The lamp burns one turn.

## Your actions (each one turn)

- **Move** to any of the 8 neighbours that is floor, plate, stairs, an open portcullis or an
  open gate. Picking up the key is automatic when you step on it (first to arrive gets it).
- **Bump**: walking into a hound or an echo hits it for 1. Walking into the gate while you
  carry the key opens it for good (the key is used up). Walking into the bell rings it.
- **Wait**: always legal; costs a turn of lamp. Standing still is the safe action: hounds
  never bite a body that did not move or act this turn.
- **End run here**: X twice (or the button twice). Not recorded as a command; it marks the
  run as one that *stays* (see Echoes). **(decided: this verb is not in the design.)** It
  makes "a run spent as an instrument" quick to play: walk to the plate, end, done.

## Echoes: the heart of the game

- A run is stored as its command string, one character per turn: a move, a bump-attack, a
  gate-open, or a wait. Invites are chosen before your first move and lock once you move.
- Each echo has a cursor into its commands. Each turn it tries the command at the cursor:
  - **move**: if the tile is walkable and nobody stands there, it moves and the cursor
    advances. Otherwise it **holds and retries the same move next turn** (the cursor does
    not advance).
  - **attack**: it swings at that tile, hitting whatever stands there now (a hound, another
    echo, or you), or nothing. The cursor always advances: an echo never waits for a target.
  - **open the gate**: if the gate is already open, nothing happens and the cursor
    advances. If the echo carries the key, it opens the gate. If not, it holds and retries
    (so an echo whose key you took stands at the gate until someone opens it).
  - **wait**: the cursor advances.
- **(decided) Why hold-and-retry rather than hold-and-skip.** With retry, an echo is always
  on the exact path its run walked, only possibly later. Its whole path can be drawn before
  the run starts and is always right; divergence only ever costs it time, never sends it
  somewhere new. The design text ("holds in place for that turn") allowed either reading;
  skipping turned divergence into drift into walls, which is the chaos the design feared.
  The fuzz asserts this every step: every echo stands on its recorded path.
- **(decided)** An echo that tries a move and is blocked still counts as having moved for
  the hounds (it made the attempt), so a stuck echo still draws a hound.
- **When its commands run out (decided):**
  - a run you **ended yourself** leaves an echo that **stays** where it stopped, for the
    rest of the run (this is how a plate is held);
  - a run that **died or ran out of lamp** leaves an echo that **fades** when its commands
    run out, at the point the run ended. It can die sooner (the world killed it again), but
    never outlives its run. "Dying where it died", without scripting a death: if you save
    it from what killed it, it still fades there.
- Echoes have 3 HP, carry and drop the key like you (a body that dies or fades drops the
  key on its tile), can be bitten, and are hit by your bumps. They hit whatever stands
  where their old targets stood, including you.

## The hound

- 3 HP. Each turn it picks the **nearest body that moved or acted this turn** (you or an
  echo; walking distance, at most 5 steps; shut gates and walls block). Ties keep its
  previous target, then the lowest-numbered body (you first). With no such body it stays
  where it is.
- It runs **up to 2 steps** toward that body along the shortest walk, then **bites once**
  (1 damage) if it is next to it.
- So, alone: anything you do within its reach gets you bitten, and it is never beaten
  one-on-one (it always bites first; 3 bites kill you before your third hit lands). Stand
  still and it ignores you. With an echo closer to it and moving, it chases the echo.

## Teaching (the first runs)

- **Run 1 cannot be finished.** The plate is never next to the portcullis, and the
  portcullis drops the turn nothing is on the plate, so one body cannot hold it and pass.
  The prompt says so as soon as you step off the plate, and tells you to stand on the
  plate and end the run there. That run is short (about 4 to 10 turns) and its echo holds
  the plate in every later run.
- **Run 2**: the prompt points at run 1 in the list and the invite key. Past the
  portcullis, the hound kills a lone player; the death card says this run is now a decoy
  and how to use it (stand still while its echo draws the hound, hit the hound while it is
  busy).
- **Run 3 and on**: the decoy charges again, the hound goes for it, and two bodies beat
  the hound. The bell-room hound repeats the lesson one gate further on.
- Prompts are one line at a time, chosen from the state (in `main.js`, `prompt()`).

## Every hall is checked clearable

`witness()` in `sim.js` plays the hall by the real rules before you see it: run 1 walks to
the plate and ends; each later run invites run 1 plus the two latest runs, waits while
echoes draw the hounds, hits a hound that is busy with an echo, walks key, gate, bell only
on turns no hound would bite, and charges the nearest hound when it is stuck with no echo
left to help (so the next run has a decoy). Five variants of its timing are tried; a hall
passes if any clears it within 6 runs. The generator retries (up to 120 layouts), then falls
back to a hand-made hall that passes the same check.

## On screen

- Every threat is drawn a turn ahead: each neighbouring tile where a move would get you
  hurt is red with the damage, worked out by running the rules on that move; each hound's
  reach (5 steps) is tinted; a hound with a target has a red dot; where each hound goes if
  you wait is an arrow.
- Each echo: its colour and run number, its next step as a bold arrow and the two after as
  faint arrows, a cross on a tile it is about to swing at, `z` when it waits this turn, `!`
  when it is blocked and retrying, a solid ring when it has stopped and stays, a dashed ring
  when it is about to fade, a short trail. Before your first move the whole path of every
  invited echo is drawn; hovering a past run in the list draws its path.
- The list of past runs says what each did that its echo will do again ("took the key t18,
  hit a hound 2x, bitten down t24", "stays on the plate from t4").
- The end card says what ended the run and what would have saved it.

## Controls

- Move / bump: arrows or WASD; Q E Z C diagonals (also vi keys h j k l y u b; n is New hall); or click /
  tap a tile (a neighbour: that action; farther: one step along the shortest walk there).
- Wait: Space, `.`, `5`, the Wait button, or tap yourself.
- End run here: X twice, or the button twice.
- Invite: 1 to 9 toggles that past run (before your first move), or tap it in the list.
- Next run: Enter or R, or the card button. New hall (new seed): N. Start this hall over
  (forget its runs): Shift+C twice, or the button.
- The seed is in the URL (`?seed=`). Runs are saved in `localStorage` under
  `procession.hall.<seed>` (commands, a few events, end tile), and the list of halls under
  `procession.halls`. At most 12 halls are kept (oldest dropped); a hall never holds more
  than its 6 runs, and a save over 24 KB is refused.

## Cut from the design

- Floors 2 and 3, the brazier, the pit bridge: one floor of three rooms.
- The bell-ringer, the mimic and the warden: one monster, the hound, used twice.
- The death replay of the last ten turns with every body's arrows; the card says it in words.
- Sound (the chord of footsteps), URL run codes for sharing a whole cycle, the invite strip
  as a separate between-runs screen (the list beside the board does the same job before
  your first move).
- New cycles reseeding the hall: a new hall is simply a new seed (N).

## Decided against the design

- **The design says the hall is always solvable without echoes ("echoes are never
  required"). Here it is not**: the plate makes run 1 unfinishable alone, and the hound
  cannot be passed by one body. That was the lead's instruction for this build (the first
  run must not finish alone), and the hound is what makes later runs need the troupe.
- Echoes fade at the end of a run that died, rather than standing; a run you end yourself
  stays (see Echoes). The End-run verb is new.
- The design draws three moves of each echo; here the next one is bold, the next two faint.

## Known shortfalls

- With the witness policy known, the hall plays out in the same shape almost every time:
  plate (run 1), charge the kennel hound (run 2), finish it with the decoy and charge the
  bell hound (run 3), finish that one (run 4). The skilled bot and the witness share that
  policy, so the skilled bot's clear rate is partly by construction (see the playtest).
  More room for different plans would need the cut monsters or a second plate.
- The hound's reach tint covers most of a room, which is accurate but busy.
- Lamp, HP and hound numbers were tuned only by bots, not by people.
