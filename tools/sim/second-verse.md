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

| Start (5 Heartstones) | Lap | Hall district | All songs | Districts full (lap ends) | Payout |
|---|---|---|---|---|---|
| Strong (depth 105, 40 soundings, 104 Echoes) | 1 | 14 min | 28 min | 55 min | 93 |
| | 2 | 7 min | 17 min | 27 min | 93 |
| | 3 | 5 min | 14 min | 19 min | 93 |
| | 4 | 4 min | 11 min | 15 min | 93 |
| Weak (depth 50, 36 soundings, 50 Echoes) | 1 | 31 min | 49 min | 2.1 h | 93 |
| | 2 | 11 min | 24 min | 45 min | 93 |
| | 3 | 6 min | 16 min | 25 min | 93 |

Findings:

- **The Hall is far too short.** Earlier figures here (all songs at 1.4 hours) came from a bot that never bought an engine. With engines, a strong start finishes everything in under an hour against a target of several.
- **Laps shrink quickly and the payout does not.** Costs are the same every lap while the Echo bonus grows, so lap 4 takes 15 minutes. Costs that rise per lap, a softer Echo bonus or lap goals are needed.
- **Ending laps early is competitive.** Rushing pays about 2.4 Echoes a minute on a strong first lap against 1.7 for finishing it; by lap 4 finishing is ahead (6.3 against 4.2). Tune this with the Festival.
- **Echoes drive the first lap,** so the first reset's payout is the main pacing lever and should be tuned with the Hall.
- **Cadence runs out of things to buy** once the two songbooks are known, until the Festival (step 3).
