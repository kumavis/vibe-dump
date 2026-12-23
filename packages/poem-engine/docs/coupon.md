# The coupon

One plate of about 27 x 40 mm. Sliced with the settings of the other plates (0.4 mm nozzle, 0.2 mm layers, 40/60/100 mm/s) it takes 14 min 35 s and 2.0 g. It has not been printed.

    node tools/coupon.mjs coupon.stl

Print it in the plastic and with the profile meant for the machine. Do not sand it. Remove the bar when cold.

The board has four lanes. Dots at the closed end count them: 1 to 4. The loose bar fits all of them; its square end goes towards the open side, its knob up.

| lane | play each side | how much the nose at the front catches |
| --- | --- | --- |
| 1 dot | 0.2 mm | 0.2 mm |
| 2 dots | 0.3 mm | 0.4 mm |
| 3 dots | 0.4 mm | 0.6 mm |
| 4 dots | 0.5 mm | 0.8 mm |

## 1. Which play slides?

Lay the bar in each lane, tilt the board steeply and tap once. Note the first lane where it slides by its own weight.

| first lane that slides | what to do |
| --- | --- |
| 1 | as the budget assumes, or better |
| 2 | walls are roughly 0.05 to 0.1 mm fat. Set the slicer's X-Y compensation to -0.05 and print again |
| 3 | roughly 0.1 to 0.15 mm fat. Try -0.1 |
| 4 or none | check flow and first layer before anything else |

The new cell uses the play of lane 3. It should be reached with one lane to spare: **lane 2 must slide**. The corrections are estimates.

## 2. How far does a bar miss home?

Push the bar gently to the closed end and press it against the side with the marks. Marks on bar and board are 2.1 and 2.0 mm apart. Find the pair that lines up best.

- the middle pair: the bar is home
- each pair nearer the dots: the bar stops 0.1 mm short
- each pair nearer the open end: 0.1 mm too far (the bar came out short, or the stop thin)

It reads to 0.3 mm either way. The budget allows 0.2 mm (two walls and a crumb). **More than two pairs off is a fail.** Do it in all four lanes: the spread between lanes is the part no compensation removes.

## 3. Does a block hold?

Press the bar against the side with the marks and push it out against the nose, about as hard as a doorbell. Note every lane where it slips past.

- holds in all four: total loss of overlap is under 0.2 mm, as assumed
- slips in lane 1 only: between 0.2 and 0.4 mm. The new cell still works, with less to spare
- slips in lane 2 as well: do not print the machine yet

## What it cannot tell

Creep, wear, springs, shrinkage over 250 mm, bow of long bars and the joint between tiles. Those need the small machine.
