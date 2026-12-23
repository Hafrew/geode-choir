# Second Verse: Foundation model (placeholder numbers)

`node tools/sim/foundations-model.mjs [depth] [soundings] [harmony]` prints the rates and Echoes for a typical finished run
(five Heartstones, depth 105, 40 soundings, 20 feats, harmony 0.7). Output at the defaults:

| Lap | Lifetime Echoes | Stone/s | Tide/s | 1 h away, no Keep Time | 1 h away, Keep Time |
|---|---|---|---|---|---|
| 1 | 104 | 668 | 120 | 8.4e5 | 2.4e6 |
| 2 | 197 | 1,214 | 217 | 1.5e6 | 4.4e6 |
| 3 | 290 | 1,759 | 315 | 2.2e6 | 6.3e6 |
| 5 | 476 | 2,849 | 510 | 3.6e6 | 1.0e7 |

Later laps assume a full Hall (93 Echoes a lap).

Findings, and why nothing here is final:

- **One lap's Echoes (104) buy most of the unlocks** (Keep Time 10, Cave auto 25, Sea automation 15/40/90). That is probably too generous for a first reset; either the unlock costs rise or the payout falls.
- **Keep Time is worth about 2.9× the unaided away share** (0.35 → 1.0), as designed. The 8-hour per-return cap (`CATCHUP_CAP`) bounds the windfall.
- **The rate bonus follows lifetime Echoes** (`1 + 0.1 × echoesLife`), so buying an unlock never lowers a rate. When it followed Echoes held, buying everything affordable cut Stone from 668 to 211 a second and Tide from 120 to 38.
- The bonus is unbounded, so a later pass needs a soft cap or diminishing step.
- The first reset pays for the finished game. Later laps pay only for Hall progress, and need the Hall district, so an immediate second reset is refused and an untouched Hall is worth nothing.
- This model covers the rules only; no full simulated game has been played into lap two.

## Choir Hall model (step 2, placeholder numbers)

`node tools/sim/hall-model.mjs [depth] [hearts] [soundings] [hours per lap] [first-lap echoes] [laps] [rush]` plays a greedy player through the Hall using the real rules.
It buys songs first, then engines that pay back within 10 minutes, then the cheapest Hall purchase, and keeps the choir balanced. A lap ends when everything but singers is bought; `rush` 1 ends it as soon as the rules allow.
It is a crude bot, so treat the timings as a rough shape, not a forecast.

A lap now ends when all nine songs and all district levels are bought. The last argument is Festival quality (0.5 is Auto).

| Start (5 Heartstones) | Lap | Districts full | All songs (lap ends) | Festivals | Renown | Payout |
|---|---|---|---|---|---|---|
| Strong, Auto Festivals | 1 | 53 min | 1.2 h | 4 | 118 | 134 |
| | 2 | 23 min | 51 min | 3 | 124 | 139 |
| | 4 | 11 min | 50 min | 3 | 164 | 146 |
| Strong, perfect Festivals | 1 | 53 min | 1.2 h | 4 | 176 | 139 |
| | 2 | 23 min | 51 min | 3 | 186 | 144 |
| | 4 | 11 min | 30 min | 2 | 140 | 138 |
| Weak, Auto Festivals | 1 | 1.75 h | 1.9 h | 6 | 129 | 130 |
| | 2 | 32 min | 1.2 h | 4 | 159 | 141 |
| | 3 | 19 min | 51 min | 3 | 133 | 141 |

Strong is depth 105, 40 soundings, 104 Echoes; weak is depth 50, 36 soundings, 50 Echoes.

Findings:

- **The Festival puts a floor under lap length.** Before it, lap 4 was over in 15 minutes. The rehearsal clock cannot be bought off, so laps settle near 50 minutes with Auto. Still short of the several hours intended.
- **Skill shows up late.** Perfect play changes nothing in laps 1 and 2 but saves a whole Festival (20 minutes) from lap 3, because choir size dominates Renown and `2 × √Renown` flattens the payout.
- **Ending laps early is the best Echo rate.** Stopping as soon as the Hall district stands pays 2.8 Echoes a minute on lap 1 against 1.9 for finishing, and 4.4 against 2.9 on lap 4, mostly without holding a Festival. Requiring a Festival before a lap can end, or paying more for late progress, would fix that.
- **Late in a lap there is dead time:** from lap 2 the districts are full about halfway through and the player waits on rehearsals.
- **Echoes drive the first lap,** so the first reset's payout is the main pacing lever and should be tuned with the Hall.
