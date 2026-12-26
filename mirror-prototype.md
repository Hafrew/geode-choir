# The Answering Mountains: Mirror prototype

A test of one idea for play after the Last Chorus: instead of resetting the finished game, travel to another mountain where the physics differ, answer it, and bring home an ability. This is an alternative to the reset layer in the Second Verse pull request.

**Try it:** open the game with `?mountain=mirror`. The preview works on any save and saves nothing.

## What is in it
| Part | Rule |
|---|---|
| The Law | A wall hands an echo to the opposite wall. Until an echo has crossed, it rings at 20%. |
| The climb | A small fresh cave: up to 10 stones that fuse, three upgrades, 30,000 hum to finish. |
| The Answer | One shout must ring five stones in order; closeness to the rhythm is scored. Echoes stop at the first stone they ring. A simple Answer (50%) is always available. |
| The Voice | At home, echoes reaching the right wall come back in from the left with no loss. Can be switched off. |

The expedition is paused while its screen is closed. Home keeps playing either way.

## The two reasons to drop it
Measured with `node tools/sim/mirror-model.mjs`. These are simulated players, not people.

**1. Does the Law change where stones go?** Yes, with the 20% rule. Wrap-around walls alone did not do it.

| Six Quartz, hum per shout | Ordinary walls | Wrap only | The Law |
|---|---|---|---|
| Stones around the shout | 10.0 | 11.1 | 3.8 |
| Stones opposite the shout | 2.5 | 6.9 | 6.7 |

**2. Does the Answer feel random?** Not in simulation. The same shout always gives the same result, few random layouts get the order right, and most correct ones survive a small nudge. No random layout got the order right with ordinary walls.

## Not known yet
- Whether people find it fun, or work out the Law unaided.
- Real climb length: the bot takes about 5 minutes stacking stones opposite its shout and 11 scattering them.
- Whether a second mountain would feel different enough. There is no sea here, and only one Answer.
