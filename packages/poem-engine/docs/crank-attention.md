# A crank for the attention head

## What a mechanism may do to the look-up

In the hand-operated machine a person lays the strips, moves the card and picks one of the places where it falls. A mechanism would like an easier rule. The weights stay the same, the rule changes, and the test is the one of `tools/check-attend.mjs`: 20,000 poems written alone, a poem is good if it keeps its form and recalls only true things (`node tools/attend-rules.mjs`).

| which match is taken | good | recalls something false | loses its form | different poems |
| --- | --- | --- | --- | --- |
| any, evenly (a person) | 95.8 % | 0.9 % | 3.2 % | 14,882 |
| the newest | 96.9 % | 0.0 % | 3.1 % | 15,095 |
| the oldest | 99.1 % | 0.0 % | 0.9 % | 15,637 |
| the first after a chance starting line | 97.1 % | 0.7 % | 2.2 % | 15,625 |
| any among the last 20 words | 95.8 % | 0.8 % | 3.4 % | 14,821 |
| last 16 | 96.0 % | 0.6 % | 3.3 % | 14,800 |
| last 12 | 96.0 % | 0.4 % | 3.5 % | 14,748 |
| last 10 | 89.5 % | 1.1 % | 9.3 % | 14,769 |
| last 8 | 95.7 % | 0.5 % | 3.7 % | 14,729 |
| last 6 | 73.0 % | 5.1 % | 21.8 % | 15,052 |
| last 4 | 95.5 % | 3.5 % | 1.0 % | 14,037 |

So a mechanism may keep only the newest word for every key, and a memory of four places is enough. A window that ends in the middle of a phrase (10, 6) is worse than a shorter one.
