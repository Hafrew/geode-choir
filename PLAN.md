# Versioned plan: Geode Choir progression and finale

This replaces the earlier phase-only roadmap and conflicting Sea drafts. It combines the original phases with the added horn, Sea, seashell, and finale passes. Future versions are proposed release slots, not implemented features. A documentation change does not bump the runtime version.

Current source version: **1.11.0 beta** (The Last Chorus). Everything through 1.10.8 (Polish) is merged; 1.11.0 is implemented on its branch. The game is labelled **beta** in the version chip, credits, and page title until the 1.11.0 finale lands and the beta hardening is done; the label is presentation only, and saves and version checks use the plain version number. Natural simulations finish in a mean **6.535 hours**, exactly matching 1.10.5 across seeds 1–5 (see [Patient Verses validation](tools/sim/patient-verses.md)); a real save suggests humans can be faster than the bot. Implementation status does not imply deployment. Check merge/deployment status before starting each release.

## Principles

- Refactors preserve seeded behavior and progression (±2% finish-time check). Intentional balance changes report their effect; there is no blanket unchanged-completion-time requirement.
- Every challenge has an accessible Auto/finish path. Poor standard performance loses bonus, never progress. Only explicitly selected Risky Descent can move depth backward.
- Pending challenges persist and never fail because a tab is hidden. Production/settling clocks follow the existing offline policy; interactive challenge clocks pause when inactive.
- Preserve earned balances, items, paid levels, actual counters, and completed finales. Back up before migration. Outcomes and payments are once-only and cannot reroll on reload.
- UI, automation, and simulations use the same rules and purchase functions. No duplicate eligibility or reward formulas.
- Keep static hosting build-free. Extract rules and state boundaries as features need them; do not make a full canvas/audio/UI rewrite a prerequisite.
- Each gameplay release updates the runtime version, CHANGELOG, and What's new, with relevant rule/browser checks. A version bump also bumps `seenVer` in the browser-test save fixtures, or the What's-new dialog opens and blocks clicks. Costs and difficulty marked proposed remain tunable.
- Pacing is judged against both the simulator (seeds 1–5) and real player saves. The bot is a baseline, not a person: real saves have reached Heartstones faster than the bot, so measure and calibrate before locking numbers.
- Do not use a currency that grows exponentially with depth (lumen) as the main pacing gate: any lumen price converts to only a few depth levels. Pace with depth, time-gated Sea requirements, or timers.

## Release map

| Version | Pass | Status / dependency |
|---|---|---|
| 1.5.1 | Sinking Stone multiplier control | Delivered |
| 1.6.0 · original Phase 1 | Status strip, popovers, lifetime/best stats | Delivered |
| 1.7.0 · original Phase 2 | Horn inventory, deterministic SVG visuals, Collection | Delivered |
| 1.8.0 · original Phase 3 | Horn sounding minigame and Auto | Delivered |
| 1.9.0 · original Phase 4 | Floor identities, Sunvein, Gilt, biomes | Delivered |
| 1.9.1–1.9.2 | Module boundaries, rarity upgrade, Primordial traits/slots/sounding | Implemented; historical release details in CHANGELOG |
| 1.9.3 | Ivory income and Ivory Echo | Delivered |
| 1.9.4 | Horn auto-equip and automatic spare salvage | Delivered |
| 1.9.5 | Live horn screen, Sea Fuse/Crush, Patient Choir | Delivered |
| 1.9.6 | Faster Tick scales horn timer and displayed countdowns | Delivered |
| 1.9.7 | Seashell rules/save foundations, isolated harsher fathom curve | Delivered |
| 1.9.8 | Sea settling, cumulative Heartstone gates, tide curve, Ceiling cap, 50k finale offering | Delivered |
| **1.10.0** | Playable seashell discovery, minigame, equipment, purchases | Delivered; manual tuning pending |
| **1.10.1** | Stable 2D shell art in inventory and sounding | Delivered; released as **beta** |
| **1.10.2** | The Longer Road: five-Heartstone finale (36 soundings), lumen cost ×25 per Heartstone, Plumb Line ×1.2 | Delivered; measured mean 6.56 h to finale readiness |
| Unreleased | Fossil and fathom gains follow the number format setting | Delivered (#31); audit for other raw numbers is in 1.10.5 |
| **1.10.3** | Luck Evens Out: Sunvein pity (+1 point per dry descent up to +5, guaranteed on the 30th) | Delivered (#33); the per-descent step is an assumption to confirm |
| **1.10.4** | Pearl Case: pearl items that feel like horns (rarities, art, three-slot strand, grind to pearl dust) | Delivered in #35 (draft pending pacing check) |
| **1.10.5** | Beta hardening: safe save import, save-failure warning, inventory render cost, test command and CI, number-format audit | Delivered (#39); no balance changes |
| **1.10.6** | Variety pass, part 2: batched descents and cave events | Combined into 1.10.7; no separate release |
| **1.10.7** | Cave dives, milestone events, shopping horn rack and staged Patient Choir | Implemented together; see release validation below |
| 1.10.8 | Polish: title screen, icon rail, Look sliders, motion pass, top-bar fixes | Delivered; no balance changes |
| **1.11.0** | The Last Chorus finale expedition | Implemented; entry price kept at 50,000 pending tuning (see 1.11.0 below) |
| **Proposed: Second Verse** | Foundations and the Choir Hall: post-finale prestige layer (draft spec below) | Needs sign-off on the open choices; if adopted it takes 1.12.0 and the rows below shift one minor version |
| **1.12.0** · original Phase 5 | Standard descent minigame and Risky Descent | Independent of finale; follows the newly approved delivery order |
| **1.13.0** | Pearlbright Sea | Optional release reservation; skip if unconfirmed |
| **1.14.0** · original Phase 6, part 1 | Chronicle drip and richer offline return report | Reuses actual progression and away accounting |
| **1.15.0** · original Phase 6, part 2 | Horn sets and cosmetic session goals | Collection integration; passive rewards remain undecided |
| **1.16.0** · original Phase 6, part 3 | Broader horn/bell procedural music | Reuses finale audio work; respects sound/accessibility settings |
| **1.17.0** · original Phase 7 | Optional 3D horn presentation | SVG fallback, lazy loading, no progression changes |
| Unreleased | Offline horn arrivals capped at five | Implemented in this change; manual/Auto, hidden-tab, and reload checks |
| Ongoing | Split `src/main.js` into modules | Changelog and browser save management extracted in this change; horn UI remains |

Versions formerly suggested for original Phases 5–7 are superseded by this table. Optional reserved releases do not block later work and may be omitted without renumbering the other reservations.

## Existing baseline to preserve

### Presentation, floors, and Sunvein

Status chips/popovers and lifetime/best statistics remain available across tabs/worlds, including mobile keyboard/focus handling. Horn visuals use stable saved seeds and Collection identities; migration does not reroll old horns. Existing floor identities and their normalized income modifiers remain authoritative in the runtime tables.

Sunvein arrival chance is 5% plus two percentage points per owned Gilded horn, capped at 15% before a future Risky Descent bonus. Base effects: 25% slower freshness decay, 10% more fossils, and 50% Gilded horn soundings. Rich Vein raises fossils to 30%; Gilded Breath raises Gilded chance to 100%. Gilded stat quality gets ×1.25. Golden upgrades and unspent Gilt persist; Gilt accrues on Sunvein with freshness-based income and a bounded arrival grant. Biomes change visually every four depths; Sunvein overrides the appearance. No new golden currency or alternative fossil-funded shop is planned.

### Horn progression and automation

- Rarity Weaving: ten levels, odds interpolate from **58/27/10/4/1** to **5/25/30/25/15** for Common/Rare/Epic/Legendary/Mythic. Prices `ceil(25 * 1.65^level)`, 5,720 ivory total. Display current/next odds; retain Epic-or-better pity separately from base odds.
- Max Weaving reveals Awaken the First Voice; before max, Primordial has no shop teaser, odds row, filter, or Collection entry. The separate **2,500-ivory** unlock gives 2% Primordial, taking Epic from 30% to 28%.
- Primordials use two dedicated slots; **4,000 ivory** adds a third. They have Mythic-strength stats plus Deep Memory (10% slower freshness decay), Resonance (other horns' stats +10%), Golden Echo (Sunvein arrival Gilt +25%), or Undertow (tide +15%). Strongest duplicate trait wins; Resonance cannot recursively amplify traits.
- Primordial sounding has 6–8-second lead-ins, narrower/faster timing, trait strength `0.5 + quality` (50%–150%), and trait choice at quality ≥0.9. Auto gives quality 0.5 and a random trait. No miss deadline.
- Horn discoveries give **5 ivory**, including kept/salvaged horns. Ivory Echo adds 5 per level to 30, costing 25/50/100/200/400. Salvage gives **3/10/35/75/250/500**. Discovery and salvage grants are independently once-only; no retrospective payout.
- Auto-equip supports Balanced/Cave/Sea scoring and independent racks. Automatic salvage applies only to new spares; equipped/Gilded protection stays in force. Inventory cap remains 30 horns.
- Faster Tick advances horn work and scales all displayed horn countdowns consistently. Offline horn arrivals are implemented by the unnumbered pass below.
- Patient Choir costs **100,000 fathoms** after two Heartstones, supports nine cave purchase categories and currency reserves, defaults off, persists through resets, and operates only in the active cave. No offline shop simulation or automatic horn-call purchase.

### Sea balance implemented in 1.9.8

- Tide threshold: `50,000 * 3^actualSoundings`.
- Sea settling starts at 600 work seconds; completed milestones **2/5/10/20** each remove 120, with a 120-second minimum. Sounding requires both sufficient tide and an expired lock.
- Faster Tick applies once to elapsed work. Timer advances in both worlds and through existing offline efficiency/cap; offline advancement does not itself grant soundings or rewards.
- Fathom ratio bend: `r^0.25` through `r=10,000`; above that, the lower of `r^0.25` and `10 * (1 + log10(r/10,000))`. Keep the existing reward factors and Plumb Line. Cave fossil exponent **0.3662** stays unchanged.
- Heartstone depth: `max(1, 12 + 22*h + omenDepth - equippedShellDepth)`.
- Heartstone sounding baseline: **0 for the first Heartstone**, then **20/24/28/...** cumulative actual soundings. Subtract equipped fixed shell reductions; clamp later requirements to at least one. Discounts affect eligibility only.
- Open the Ceiling: new purchases cap at **15**, cost `ceil(1,500 * 3.5^level)`. Legacy higher levels retain their full bonuses and cannot purchase further.
- Finale as of 1.9.8: **25 actual soundings, three Heartstones, 20 feats, 50,000 fathoms** (1.10.2 raised it to 36 soundings and five Heartstones). Shells never discount its actual-sounding requirement.
- Legacy saves start with no new cooldown or retrospective shells. If the old Sea requirement for their pending Heartstone was met, persist that one-use old requirement until kindling, then adopt the new gate. Never fabricate actual soundings.

Five natural no-shell seeds reached finale readiness in **4.609–4.792 hours**, averaging **4.667 hours**, an intentional **31.68%** increase over the comparison baseline. Fathom balances at readiness ranged from **52,183 to 4,147,683**. This is reachable, but not evidence of a uniform economy or balanced shell prices. See [Sea pacing results](tools/sim/sea-pacing.md) and [foundation results](tools/sim/sea-foundations.md).

## 1.10.0 — Playable seashells

### Rules

| Rarity, conditional on discovery | Chance | Depth reduction | Fixed sounding reduction |
|---|---:|---:|---:|
| Common | 75% | 1 | 0 |
| Epic | 20% | 2–4 | 1 |
| Mythic | 5% | 5–10 | 3 |

- A successful actual Sea sounding triggers exactly one discovery decision. Base **20% yes / 80% no**; six discovery upgrades add five percentage points each to **50%**. Rarity is rolled only on success. The spinner presents the saved outcome and cannot reroll it.
- Quality `q` in [0,1]: Epic depth `2 + round(2*q)`, Mythic `5 + round(5*q)`; Common always 1. Auto at q=0.5 gives **1/3/8 depth** and **0/1/3 soundings**. Item potency cannot be upgraded or amplified by horn traits.
- One dedicated equip slot; permanent fathom purchase unlocks a second. Distinct identical shells can both equip. Two perfect Mythics provide at most **20 depth / 6 soundings**. Spare ownership gives no effects.
- Persist items, equipped IDs, upgrades, saved discovery outcomes, and pending quality challenges through all resets/reloads. Completing a shell grants only that item, never another sounding, horn, or fathom payout.
- Normal sounding rewards and the next lock happen immediately; a pending shell challenge does not block production or future soundings. Finish with Auto is always available.

### Delivery and open choices

Implemented in 1.10.0: discovery/result spinner in The Deep, direct Common claim, three timing notes for Epic/Mythic (one-second lead-in, narrower Mythic target), saved partial notes that pause off-screen, Auto, inventory/equipment, and upgrades. Discovery costs **25/50/100/200/400/800 fathoms**; second slot costs **500**. Inventory is uncapped with no forced salvage or duplicate restrictions; Collection integration is deferred. Manual feel and prices remain tuning targets. Natural simulations use actual drops/purchases with a 100k finale reserve; see [playable shell validation](tools/sim/playable-seashells.md).

Original delivery intent: wire existing `src/seashells.js` rules into the real sounding path, then add spinner/minigame, inventory/equip controls, and chance/slot purchases. Minigame shape/difficulty, purchase prices, inventory management, and Collection presentation need a concrete first-pass design. Do not silently reuse the horn cap, impose duplicate restrictions, or invent a salvage currency.

Validate natural discovery and purchases, first Epic/Mythic timing, both slots, effective Heartstone gates, reload/reset behavior, and desktop/mobile interaction. Run the bot using actual drops, Auto quality, real purchase prices, and a **proposed 100,000-fathom finale reserve**. Include Patient Choir and Deep purchases as competing sinks; shell upgrades must be optional to reaching the finale.

## 1.10.2 results and findings

Measured on seeds 1–3 (details in [tools/sim/longer-road.md](tools/sim/longer-road.md)):

| Seed | Heartstone 1 | 2 | 3 | 4 | 5 (finale ready) |
|---:|---:|---:|---:|---:|---:|
| 1 | 1.37h | 3.50h | 4.28h | 5.21h | 6.26h |
| 2 | 1.39h | 3.67h | 4.74h | 5.76h | 6.87h |
| 3 | 1.36h | 3.50h | 4.46h | 5.43h | 6.54h |

Mean **6.56h**, up from **4.25h**. Findings that shape the next passes:

- **Depth is the gate.** After Heartstone 1, each Heartstone takes about 0.8–1.1h. Depth needed is `12 + 22h + omen - shell`; the omen swings it from -6 (Generous) to +8 (Stubborn).
- **Lumen is not a gate and cannot be made one.** Lumen income grows with depth, so costs in the trillions only add minutes; see the principle above. The ×25 growth stays as a mild check.
- **The 36 soundings are done 1.6–2.2h early**, so the Sea side does not pace the run. The Sea settling timer cost about 0.77h per run.
- **Sea gates do not pace the run.** Tested on seeds 1–3: cumulative sounding gates 20/28/36/44 with a 52-sounding finale finished in a mean 6.39h, and 20/30/40/50 with 60 soundings in 6.45h, against 6.56h for the 1.10.2 balance. The bot finishes the soundings 0.5–1.5h before Heartstone 5 even then, so the extra soundings never bind; making them bind would need about 80+ identical soundings. Not shipped.
- **A bigger depth step lengthens the run only slightly and adds the repetition players already feel** (see player feedback below). Depth steps of 24 and 26 were simulated (seeds 1–3): means of 6.77h and 7.09h against 6.56h, so each +2 on the step adds only about 0.2–0.3h, much less than the extra levels suggest, because deeper levels take less time each as income grows with depth. A weak lever; see [tools/sim/longer-road.md](tools/sim/longer-road.md).
- **Player feedback: the cave depth leg is repetitive** ("flat clicking", no events), and a real run had 65 descents with no Sunvein. The response is variety, not length: see the variety pass (1.10.3 and 1.10.6).
- **Real saves are faster than the bot early.** One save had two Heartstones at 2.6h played, against 3.5–3.7h for the bot. Expect real finishes below 6.5h; calibrate with player saves.
- **Fathoms have little to spend on.** Typical income is about 150,000 per sounding; a large held balance in one save was a single old windfall, not income. Staged Patient Choir prices (1.10.7) are the planned sink.
- **Sunveins work as designed.** A save with a recorded 9.02 arrival lump but a 2.64 balance was explained by gilt spent on Sunvein upgrades (Rich Vein and Gilded Breath), not a bug. Forced-descent testing gave 7.4% with one Gilded horn (expected 7%); a 0-in-65 dry spell is about a 4% event. The system has no bad-luck protection and no way to raise the 5% base other than Gilded horns, which only Sunveins produce.

## 1.10.4 — Pearl Case

Pearls become collectible items, like horns. Decisions (agreed): items **persist** through Soundings and Heartstones while the pearl currency still resets with each Sounding; item stats are **Sea-only, small and capped**; the old currency is renamed **pearl dust** with balances unchanged, and the case starts empty.

- **Discovery:** a pearl forms after two minutes spent in the Sea and the next oyster to open reveals it (a per-opening chance was rejected: the bot opens about 40,000 oysters an hour). Open: tune the two-minute interval, and whether offline time or the Pearl Beds upgrade should affect it.
- **Items:** five rarities (Common 62%, Rare 26%, Epic 9%, Legendary 2.5%, Mythic 0.5%) with 1/1/2/2/3 lines drawn from tide, bell value, crossing bonus, fathoms and pearl dust yield. Per-line size: Common +2–5%, Rare +5–9%, Epic +9–15%, Legendary +15–22%, Mythic +22–32% (a horn line is ×2.5–5 at the top, so pearls are far weaker).
- **Strand:** three slots; bonuses multiply and any one stat is capped at +60%. New pearls are worn automatically while a slot is free. Grinding returns 5/15/45/120/400 pearl dust (like ivory from horns).
- **Saves:** names come from the saved seed, lines are range-checked on load, ids are unique, and older saves get an empty case.
- **Validation:** unit tests for odds, determinism, caps, grinding, reset persistence and tampered saves; a browser test for wearing, oyster reveal, Sounding persistence, grinding and reload at 1100px and 390px; a sim run confirming the pearl count and that the finish time is unchanged within noise.
- **Open follow-ups:** a Collection view for pearls (like the horn Collection), more strand slots from Heartstones or a Deep upgrade, pearl traits or sets, and a pity rule if rare pearls turn out too scarce.

## 1.10.5 — Beta hardening

Implemented from the post-merge review of 1.10.1. No balance or progression changes.

- **Safe save import:** merged in #37; the hardening browser suite now verifies a hostile horn name creates no markup or script execution.
- **Save-failure warning:** one toast per session for failed save, backup, or imported-save writes. Retry behavior and save-code export remain available.
- **Inventory render cost:** view-local content revision counters gate horn, shell, and pearl card rebuilding. Resource, timing, pending-note, and formation updates do not replace unchanged inventory cards or focused buttons. Diagnostic 300-horn and 300-shell fixtures cover desktop/mobile, with content/equipment changes still refreshing correctly. Snapshot comparison remains linear in inventory size; no persistent save schema change.
- **One test command and CI:** `npm test` discovers every unit/browser suite; Node 24, pinned Playwright, and lockfile. Actions runs units for PRs/pushes to main. A separate integration check flags parent-target PRs and merged commits not reachable from main; a local Git fixture tests the parent-only merge case.
- **Number-format audit:** offerings, horn ivory/replacement/salvage messages, vein rewards, unbounded counts, Chronicle stats, and Deep/Cave upgrade descriptions use the selected format. Bounded levels, item IDs, timings and percentages keep exact displays. Large-value browser checks cover short and scientific formats.
- **Validation:** all unit and browser suites plus a short seed-1 parity comparison. Full-game pacing and a developer-toolbar unlock run remain outside this pass. Optional bulk source formatting stays a separate future PR.

The beta label is removed when 1.11.0 lands and this hardening is complete.

## 1.10.3 (pity) and 1.10.6 (skips, events) — Variety pass

Why: the cave depth leg is the pacing gate (see findings) and is also the repetitive part: a run has roughly 250–280 descents of the same sing, wait, descend, rebuy loop, with no events, and one real run reached 65 descents without a single Sunvein. Making the run longer would add more of the same, so this pass keeps the length near **6.5 hours** and adds variety and fairness. Order: Sunvein pity first (small, testable), then skippable descents, then cave events.

### Sunvein pity (delivered in 1.10.3, #33)
- A saved counter of consecutive eligible descents (depth 3 or deeper) without a Sunvein. It resets when a Sunvein arrives and is kept in the save with the stats; it is not reset by Heartstones.
- **Pity bonus:** each dry descent adds **+1 percentage point**, up to a maximum of **+5 points** (the +5 maximum was agreed; the +1 step is an assumption to confirm).
- **Hard guarantee:** the **30th** consecutive dry eligible descent is a Sunvein.
- Base chance stays 5% plus 2 points per Gilded horn, capped at 15%; pity is added on top of that cap. How it stacks with a future Risky Descent bonus (1.12.0) is open.
- Saves from before 1.10.3 start the counter at zero; it is clamped to 0–29 on load.
- Validation: unit tests for the counter, the maximum bonus, the guarantee, and migration; a forced-descent check of rates with and without pity; the longest dry streak never exceeds 29; sim finish times unchanged within noise (Sunvein effects are modest: 25% slower decay, 10% more fossils).

### Dives and cave events (delivered together in 1.10.7)

The agreed implementation batches **1–3 ordinary descents**. Every landing pays its full normal settling lock, earns its ordinary reward, rolls its own floor/fall/Sunvein, and checks every crossed fifth-depth milestone. This supersedes the earlier landing-only reward/roll proposal: there are no skipped or duplicated rewards. Queues persist through reloads, pause in the Sea, can be cancelled, and stop for a ready Heartstone. Kindling clears the remaining queue.

Every fifth depth queues one of three short themed events, including milestones crossed by a shaft fall. The 15-second listening period runs during ordinary settling, only while the cave is visible and active. Saved choices are irreversible and resolved once. Neutral Auto keeps the normal haul; fossils adds 10% of that haul and 30 work seconds to settling; freshness spends up to 10% of the haul to remove up to 60 seconds of floor age, scaling down if the fossils have already been spent. The explicit Finish with Auto button completes listening immediately, retaining a choice already made. Dives and ordinary auto-descent select the neutral choice. Unchosen manual events and trades block further descents; committed neutral/Auto events resolve when an ordinary descent is ready, so returning from the Sea adds no event wait; a ready Heartstone resolves committed neutral/Auto events immediately, while an unchosen manual event or a trade must be resolved first; the status chip points to the choice panel. Events and shopping do not advance offline.

## 1.10.7 — Shopping horns and staged automation

The dedicated shopping rack holds up to **3 spare Epic, Legendary or Mythic horns**. It adds no worn stat bonuses and does not change normal horn call timing. Ownership-based gilded Sunvein luck remains unchanged. Slot one opens with Patient Choir at two Heartstones, slot two at three, slot three at four. Gilded counts one rarity higher for eligibility and interval; Primordial horns remain ineligible. The base 0.5-second shopping round is multiplied by 0.90 per Epic, 0.80 per Legendary, and 0.65 per Mythic or higher effective rarity, with a 0.1-second floor. Rack horns cannot be worn or salvaged, and auto-equip and overflow cleanup protect them. Load migration drops duplicate, worn, missing or ineligible ids.

| Stage | Opens | Gate | Price |
|---|---|---|---|
| Patient Choir | Voices, Tuning, Crystals | Heartstone 2 | 100,000 fathoms |
| Second Verse | Wonders, Attunement | Heartstone 2 | 3,000,000 fathoms |
| Deep Verse | Strata, Illuminations | Heartstone 3 | 15,000,000 fathoms |
| Final Verse | Horn upgrades, Sunvein upgrades | Heartstone 4 | 25,000,000 fathoms |

Verses must be bought in order; newly opened categories start off. Existing saves that already paid for Patient Choir are migrated to **all four verses**, preserving their toggles and reserves, with no refund or extra charge. Resets keep ownership, settings and the rack.

The earlier 60M Final Verse proposal was reduced to 25M based on seeded late-run hauls and Faster Tick settling intervals. The target is roughly 30–60 minutes of **active Sea income**, not elapsed time spent mostly in the cave; player strategy, horn rolls and Deep purchases still vary substantially. These optional stages never become a finale requirement. Full results and limits are recorded in [combined release validation](tools/sim/patient-verses.md).

## 1.11.0 — The Last Chorus

Replace immediate first-time finale completion with a **roughly 30-minute interactive expedition** after paying the entry offering. Proposed cost **100,000 fathoms**, subject to 1.10.0 natural-economy checks; current cost remains 50,000 until a gameplay release changes it. No further mandatory payments. Entry requires **36 actual soundings, five Heartstones** (set in 1.10.2; unchanged by 1.10.5), and 20 feats. The 100,000-fathom entry price is trivial at measured mid-run balances and is rescaled with the staged automation prices.

| Chapter, about six minutes each | Interaction |
|---|---|
| Find the First Voice | Follow musical clues between cave and Sea. |
| Wake the Choir | Answer three horn phrases; equipped horns shape sound and visuals. |
| Cross the Quiet Sea | Choose a steady route, timing challenge, or listening puzzle. |
| Mend the Fracture | Charge two sides of a broken Heartstone across both worlds; align pulses. |
| Sound the Last Chorus | Combine earlier interactions into the final performance and scene. |

- Short interactions every **60–90 seconds**, with ordinary production between them. Reuse horn timing and Sea mechanics; add one pulse-alignment interaction. Avoid repeated resource checklists.
- Performance earns **harmony**, changing musical richness and a cosmetic ending distinction. Poor performance advances; route choices never block completion. Exact harmony thresholds/reward presentation remain open.
- Auto assistance gives average quality and may take longer than active play. Listening clues have visual/text equivalents; sound is never required. Reduced motion must preserve all cues.
- Expedition duration uses active real time, **not Faster Tick**, and pauses when the expedition is left/hidden. Existing production/settling retain their own clocks. Save partial chapter progress and every resolved encounter.
- Ordinary resources or cooldowns must not become extra expedition prerequisites: dedicated encounter progress prevents weak production, shells, prestige resets, or automation from stranding the player. Once an encounter opens, waiting does not worsen its result.
- Ordinary horn/Sea rewards and queues stay separate from quest phrases/encounters. Expedition interactions do not secretly grant repeat horn or shell rewards. Existing automation may continue without completing, consuming, or skipping quest encounters.
- Track entry-paid, chapter/encounter progress, harmony, and completed state separately from ordinary progression resets. Payment and completion rewards occur once, including across reloads. Old completed finales remain completed; replay is cosmetic and pays nothing again.
- No game pause should be required to maintain progress: leaving the expedition pauses it while ordinary gameplay remains available. Confirm reset/re-entry UI during implementation.

### Delivered in 1.11.0

- **Rules** live in `src/chorus.js` (no DOM, audio, storage or imports); the stage card is `src/chorus-ui.js`. State is `S.chorus = { paid, underway, step, clock, open, results, assist, done, legacy }`, kept by Heartstone resets and normalized on load. `S.finale` is set only at completion.
- **Shape:** five chapters × four encounters. Gaps (active seconds before each opens) are 15/85/80/90 in chapter I and 70/85/80/90 after: 1,570 s of waiting, about 26 minutes, plus play time. Encounter kinds: `clue` (shown 3 s as bars, words and notes, then pick one of three; 100/50/25% by tries), `phrase` (three timed notes on the shell-style needle), `route` (steady 60% / timing / listening), `pulse` (two pulses with 1.5 s and 2.5 s periods; aligned every 3.75 s). Chapter I alternates Sea/Cave, chapter III is from the Sea, chapter IV alternates Cave/Sea; Auto works anywhere.
- **Auto:** Finish with Auto gives 50% (unplayed notes count as 50%). Auto assistance resolves any encounter left open 25 active seconds, so an assisted expedition takes 2,070 s (34.5 min) against roughly 28–30 min of active play.
- **Harmony** is the mean result. Endings: Quiet below 55%, Full from 55%, Radiant from 80%; the final chord gains voices with harmony. Credits and the Chronicle show both.
- **Clock:** advances only when underway, the page is visible, and no cutscene, kindling, away report, What's-new, menu or credits is open. Faster Tick and offline time never apply. Open encounters keep elapsed time, notes and wrong answers across reloads; a malformed one reopens fresh immediately.
- **Entry price stays 50,000 fathoms.** The proposed 100,000 is still unadopted. In [The Last Chorus](tools/sim/last-chorus.md) runs the bot held 0.5–4.9M fathoms when the requirements were met, so either price is small and the price is not a pacing lever. Seeds 1–3 reach completion at a mean 6.70 h (readiness 6.13 h, unchanged from 1.10.8); an assisted expedition adds 0.57–0.58 h.
- **Still open:** harmony thresholds and the 25 s assist wait need real-player tuning; the clue is short-term memory (free replay) rather than a hard puzzle; whether to drop the beta label now that the finale has landed.

Measure **eligibility**, **entry**, and **expedition completion** separately. Current simulation “finished” means readiness, not paid completion; extend it to exercise actual payment and every chapter. Record held/lifetime fathoms and post-payment balance. Compare active/assisted completion, interruptions/reloads, disabled sound, and mobile controls.

## Proposed: Second Verse — Foundations and the Choir Hall (draft)

Draft for discussion; nothing here is implemented, and all names and numbers are placeholders until simulated. Finishing the Last Chorus opens an opt-in reset. The Cave and the Sea become compact **Foundations** that run themselves and feed a new third world, **the Choir Hall**, where most play happens.

### Reset (everything)

Hum, shards, lumen, fathoms, depth, Heartstones, soundings, floors, cave and Sea upgrades, shells, horns, pearl items and dust, the Collection, Patient Choir settings and the Chorus expedition state all reset (Chorus replay stays cosmetic and pays nothing). Only meta survives: Settings, lifetime and best stats, the finale's completed flag and ending, and the new layer's currency (**Echoes**) and unlocks. The confirmation lists what is lost. Opt-in; saves that already finished the Chorus get the layer unlocked without being reset. Whether the Collection survives as a read-only record is open.

### Foundations (Cave and Sea, simplified)

- Each world becomes one panel: a rate, a few upgrades, and a toggle. No live minigames, no sounding or horn calls, no tick-by-tick simulation.
- **Cave Foundation** produces **Stone**; **Sea Foundation** produces **Tide**. Rate is a closed-form formula of the Foundation's upgrades, the player's best-ever depth and Heartstone count (lifetime stats survive), and Echoes. Because the output is a formula of time, catch-up is exact and cheap.
- Foundations start from a baseline each lap, scaled by best-ever stats, so a lap is always faster than the last without being skippable.
- The three requested unlocks are built into this structure: **Keep Time** (the game applies elapsed time on return at 100% efficiency; a browser cannot run a closed tab, so it is catch-up by timestamp, applied once and saved at once), **cave auto descend** (a Foundation upgrade that raises Stone yield; there is no longer a descent to perform), and **Sea automation** (a Foundation upgrade ladder for Tide, bought with Echoes in tiers).

### The Choir Hall (third world)

Hollowmere rebuilt as a choir. A new tab beside Cave and Sea.

- **Districts** (Quarry Steps, Harbor Stairs, Belfry, Hall, Gardens) are built and upgraded with Stone and Tide. Each houses **Singers**; singers are recruited with a mix of Stone and Tide and trained over time.
- **Parts:** Singers are assigned to choir parts (bass, tenor, alto, treble, descant). A balanced choir beats a lopsided one, so assignment is the main decision.
- **Rehearsal:** each assigned part produces **Cadence** over time. Cadence is spent on **Repertoire**, songs that boost the Foundations (so the old worlds stay relevant) and the Hall itself.
- **Festival:** every 20–30 minutes a Festival opens, reusing the Last Chorus encounter machinery (timed phrases, pulses). Good play earns **Renown**, the Hall's score currency; Auto gives an average result and is always available. Renown unlocks new districts and Repertoire tiers and raises the Echoes paid on the next reset.
- **Pacing target (to be reworded):** the Hall carries several hours of play per lap. After the reset there is no old-style Chorus target to time, so lap length is defined by the Hall's own goals and Echoes payout; set it when the Hall is specified.

### Echoes

The first reset pays for the finished game: harmony, feats, best depth, Heartstones and soundings. Later laps pay only for what that lap built in the Hall (one Echo a district level, four a song, half a singer) plus `2 × √Renown`; lifetime records never pay twice. Both are capped at 200. A lap can end once its Hall district stands. Every Echo ever earned strengthens the Foundations, so spending never weakens them. Echoes buy permanent Foundation multipliers, Keep Time, the Foundation upgrade ladders and Hall unlocks. They persist through later Second Verse resets.

### Decisions (agreed)

1. The Collection survives the reset as a **read-only record**; the items themselves reset.
2. Foundations start from a **baseline each lap**, scaled by best-ever stats and Echoes.
3. Keep Time catch-up is **capped per return**.
4. The Last Chorus stays a **one-time ending**; it does not repeat per lap.
5. Names and theme (Choir Hall, Stone, Tide, Cadence, Renown, Echoes, Foundations) are accepted for now.

**World switch:** three-way (Cave, Sea, Hall). After the reset the Cave and Sea tabs keep their backdrops but show the compact Foundation panel instead of the full game; the Hall is the default landing tab.

### Build order

1. Foundation formulas and the reset (no Hall). **Delivered:** the rules (`src/foundations.js`, `resetSecondVerse`, save normalization, `tools/foundations.test.mjs`) and the in-game flow in `main.js`: the offer and confirmation (with an automatic backup) after the Last Chorus, the Foundations tab and headline, tapping and the old tabs and chips stepping aside, live and away ticking with the per-return cap, and `tools/verse-smoke.js`. Numbers are placeholders ([Second Verse model](tools/sim/second-verse.md)). **Not yet:** the Hall (step 2), a full simulated game into lap two, and a version bump and changelog entry (this work is unreleased).
2. Hall core. **Delivered (rules and screens):** `src/hall.js` (districts, singers, parts, Cadence, Repertoire), the Hall tab and third world-switch button, the Hall as the landing tab after a reset, and `tools/hall.test.mjs`. The Hall resets each lap, and its `renown` field is reserved for step 3. Engine costs were retuned after the pacing model ([Choir Hall model](tools/sim/second-verse.md)). The lap reset is included: it needs the Hall district and pays Echoes from Hall progress. **Open:** the Hall holds under an hour of content for a strong start and laps shrink fast after that; the third songbook in step 3 answers what Cadence buys.
3. Festival, Renown and the Echoes payout. **Prototype:** `src/festival.js` (rules) and `src/festival-ui.js` (stage card), sharing the challenge code with the Last Chorus. After 10 active minutes of rehearsal, then every 20, the player may hold a Festival of four challenges (phrase, clue, pulse, phrase); it waits until begun, and Auto gives 50%. Renown is choir size × balance × (0.5 + quality), opens a third songbook at 25/60/100, and adds `2 × √Renown` Echoes. **Open:** whether it is fun, ending laps early beats finishing them, Renown does not open districts, and the card reuses the cave backdrop.
4. Migration and hardening. Each step is its own reviewable release.

### Validation

Extend `tools/sim` to play a full lap, reset and a second lap, recording time to the next Chorus target, Echoes earned and how many laps until the Foundation ladders stop mattering. Check migration of finished saves, reload mid-reset (reset once, pay once), the Chorus `legacy` flag, that a reset really clears shells, horns, pearls and the Collection (if Q1 says so) but keeps Settings and the new unlocks, and that Keep Time catch-up cannot double-apply after a reload or clock change.

## 1.12.0 — Descent minigame and Risky Descent (original Phase 5)

Standard Descend opens a short controlled-drop timing/steering challenge. Poor performance still completes an ordinary descent. Good performance adds a bounded fossil bonus and/or explicitly bounded freshness extension. Auto/Sinking Stone use ordinary baseline with no skill bonus; normal settling and quest rules stay intact.

Risky Descent is opt-in with the exact penalty shown before starting:

- Success: larger capped bonus and **+10 percentage points** to that arrival's Sunvein chance, atop the normal 15% cap, for at most **25%**.
- Failure: `max(0, depth - 1)`, retain earned balances/upgrades, carry freshness decay, and apply **twice the normal settling work**, with Faster Tick once. No success fossils, horn, shell, Gilt arrival payout, or other success grant.
- Specify failed-landing identity/object placement and reset run accounting before implementation; revisiting a depth must not replay consumed rewards. Never use negative floor age or freshness above its defined cap.
- Snapshot pending attempts, settle once, and provide a saved safe Auto path. Risky Auto should not silently guarantee the superior success result; its probability/quality contract must be specified before release.

Tune so a roughly 70%-successful risky player is modestly ahead, while poor performance is behind. Simulate Auto/no-risk and several success rates, including failures at depth zero and Sunvein interactions. Keep quest expedition progress independent.

## 1.13.0 — Pearlbright Sea (optional reservation)

Rare arrival layer with pearlescent artwork and a bounded fathom bonus. Chance/multiplier and whether to include it remain **unconfirmed**. No fourth shell rarity, potency increase, or discovery beyond 50%.

The departing layer determines the payout; roll/save the arriving layer afterward. Reload cannot reroll or pay a visit twice. Preserve layers across saves and specify reset semantics before implementation. Compare its income separately, since it may counteract the harsher fathom curve. Skip this reservation if not adopted.

## 1.14.0 — Chronicle and offline return report (original Phase 6, part 1)

- Lore unlocks over settling progress, with a new-page indicator. Flavor only; no rewards or prerequisites for reading.
- Extend the existing away report with actual earned hum, fading floors, queued horns, and completed eligible tasks. Reuse the existing away calculation; displaying the report never awards resources again.
- Persist unlocks, respect reduced motion, and accurately distinguish paused challenges/expedition progress from offline production. Do not imply offline shopping or horn generation exists.

## 1.15.0 — Horn sets and session goals (original Phase 6, part 2)

- Three related horn designs form a set. Use stable Collection identities; final set definitions and whether rewards are cosmetic or capped flat passives remain open. Do not introduce an uncapped multiplier or Primordial reveal before its gate.
- Three small goals per local calendar day, cosmetic rewards only: horn skins, cave tints, strip themes. No requirement to claim at a particular hour and no loss of ordinary progression.
- Persist once-only claims and completed sets; clock/date changes or resets cannot duplicate rewards. Reconcile any passive proposal with progression simulations before adopting it.

## 1.16.0 — Broader procedural music (original Phase 6, part 3)

Equipped horns and rung bells contribute layers to the procedural song. Reuse existing audio scale (minor pentatonic) and Sound setting. The finale release includes the audio it needs; this later pass expands everyday music rather than delaying the finale.

Avoid stacking duplicate audio loops on world changes/reloads. Respect mute, browser audio activation, and accessible visual cues. No stat effects from volume or sound settings.

## 1.17.0 — Optional 3D horns (original Phase 7)

Derive tube/lathe geometry from existing seeds, rarity, and stats. Lazy-load a pinned three.js dependency when Inventory/Collection opens. Keep deterministic SVG as the fallback for load failure or absent WebGL. Support slow idle rotation and drag controls, pause rendering while hidden, and respect reduced motion. No item rerolls or progression changes; static hosting remains build-free.

## Unreleased — Offline horn arrivals

Implemented at the user's request without assigning a release number. After the existing 20-second minimum absence, the unlocked horn timer advances using away efficiency, Faster Tick, and Keen Ear. Each return grants at most **five new arrivals**. Manual calls preserve existing calls and pending notes, using the existing nine-call save capacity (including a pending sounding). Auto discovers only new arrivals through normal horn acquisition, ivory, equip, and salvage rules. Excess time is consumed; a capped Auto batch starts a fresh interval, while a full manual queue holds its timer as in active play. No retroactive inventory sweep.

Hidden frames pause while away accounting owns the clock. Hidden saves retain the departure timestamp; return accounting saves the new timer, queue, and rewards immediately. Return reports show the arrivals even when resource rates are zero. Unit tests and desktop/mobile browser checks cover the cap, partial work, full/legacy queues, pending notes, Auto rewards, hidden returns, and reload without duplicate grants.

## Ongoing — `main.js` module split

`src/main.js` holds about 3,800 lines in one closure. Continue the incremental extraction already used for shells, automation, progression, and saves, one reviewable PR each, with the smoke suites as the guard:

1. **Extracted in this change:** changelog data (`CHANGES`) to `src/changes.js`.
2. Horn Sounding minigame and inventory UI (around lines 2280–2640) to a `horn-ui.js`, matching `shell-ui.js`.
3. **Extracted:** state restoration/migration in `saves.js`; browser storage, backup, GC1 codes, and import write protection now in `save-store.js`. `main.js` retains state/UI wiring.
4. **Already extracted:** reward/cost formulas and Heartstone eligibility in `progression.js`; `main.js` and the simulator share these rules.

Extraction never blocks a feature release, and the canvas/audio rewrite stays out of scope.

## Conflict review

| Conflict / ambiguity | Resolution or remaining decision |
|---|---|
| Old goal banned duration changes and Sea cooldowns | Superseded: intentional pacing changes are measured; only refactors require parity |
| Old backlog still listed implemented Sea gates/prices as unfinished | Baseline above records 1.9.8 behavior separately from future tuning |
| Original Phases 5–7 used versions now needed by added passes | New release map reserves 1.10–1.17 and retains original phase references |
| Newly approved finale order versus original descent-first order | Seashells → Last Chorus → descent; neither finale nor descent depends on the other |
| 100k offering discussed as though already implemented | Proposed, pending natural shell-budget checks; runtime remains 50k |
| First Heartstone required Sea before unlocking it | First Sea gate stays zero |
| Shell discounts could fake milestones/finale soundings | Eligibility only; finale still needs its full count of actual sounds (36 since 1.10.2) |
| Shell quality previously changed sounding discounts | Only depth varies; sound reductions stay 0/1/3 |
| Two identical Mythics might be blocked by deduplication | Distinct IDs can equip together; no rarity/value deduplication |
| Sea timer and Faster Tick might double-scale work | Apply speed once; HUD derives remaining real time from shared rules |
| Thirty-minute finale could shrink under Faster Tick or run while absent | Separate active real-time expedition clock; pause inactive challenges |
| Expedition world switching could depend on production/reset resources | Dedicated quest progress; ordinary gameplay/reset state cannot strand it |
| Auto purchases/descent could consume quest objectives | Encounter state/rewards stay independent from normal automation |
| Listening puzzles require sound | Visual/text clues and average-quality assistance |
| Normal horn/Sea actions overlap quest phrases and could pay twice | Quest performance has separate state; no implicit normal reward calls |
| New finale invalidates old completion or charges twice | Preserve completed saves; persisted once-only payment, cosmetic replay |
| Current simulator finishes at eligibility | Done in 1.11.0: the bot pays and completes with Auto assistance and reports eligibility, entry and completion marks |
| Optional Sea bonus might erase fathom nerf | Separate bounded-income validation; chance/multiplier unconfirmed |
| Offline report implies offline horn gains/shop automation | Report implemented accounting only; horn arrivals handled separately by the capped unnumbered pass |
| Freshness reward starts from an already fresh floor | Bounded extension/offset, no negative age or over-cap freshness |
| Risky failure could replay arrival/depth rewards | Explicit failed-landing rules and consumed reward accounting required |
| Old scope excluded puzzles/events | Ordinary cave events, choose-three arrival choices, rhythm shouts, resonance puzzles, and settling tasks remain excluded. Approved Last Chorus encounters/pulse alignment are a finale-specific exception |
| Raising the lumen cost to trillions looked like an easy way to lengthen the run | Lumen grows exponentially with depth; the cost converts to a few depth levels, so pacing uses depth and Sea gates instead |
| A real save and the bot disagree on early pace | Measure against both; calibrate with player saves before locking numbers |
| The 36-sounding finale requirement stopped mattering | Tested raising the Sea gates (finale 52 and 60): no change in finish time, so it is not used for pacing |
| Sunveins have no bad-luck protection and Gilded horns only come from Sunveins | 1.10.3: pity (+ up to 5 points) with a guarantee on the 30th dry descent, delivered; base rates verified by forced-descent testing |
| Dropping several levels per descent could break pacing because fossils and lumen grow with depth | Skips charge the descent lock per level skipped and pay landing rewards only; verify finish time stays within about ±2% |
| Lengthening the run with a larger depth step adds repetition | Not used; the variety pass (1.10.3 and 1.10.6) adds variety and keeps the length near 6.5h |
| A version bump opens the What's-new dialog in browser tests | Bump `seenVer` in smoke fixtures with each release |
| Full module refactor blocks feature delivery | Extract necessary boundaries incrementally; canvas/audio/UI split remains ongoing work |

The dependency order is consistent with these resolutions. **Balance and manual feel remain open**: shell price/manual-feel tuning, final entry price, assistance duration, harmony thresholds, risky rewards/failure placement/Auto, optional Sea layer, and set rewards require concrete tuning. No speculative number is a shipped promise.

## Validation and delivery

For each gameplay slice, run relevant existing rule/browser suites plus targeted new coverage, with desktop and mobile, old saves, all reset paths, hidden tabs, Auto, disabled sound, and reduced motion where relevant. Documentation-only edits need link/consistency and diff checks, not gameplay simulations.

Natural progression comparisons use seeds 1–5 with real currency generation, purchases, discovery, and average Auto; diagnostic best-item fixtures must be labelled separately. Compare several Cave/Sea shares and Patient Choir reserves. Record timer/tide stalls, Heartstone timing, actual sounds, shell outcomes/upgrades, Plumb Line, total/held fathoms, and final entry budgets. Extend horizons only when necessary and distinguish slow completion from an unreachable prerequisite.

Simulator tools: `tools/sim/run.js` (finale runs through paid Last Chorus completion; `--expedition 0` stops at readiness; `--save` starts from an exported save; `--stopAtSunvein 1` for a Sunvein sanity check; the final output includes Sunvein and gilt counts) and `tools/sim/make-saves.js` (writes importable Heartstone 1–4 saves to `tools/saves/` for manual testing). Run long sims on an otherwise idle machine; browser suites time out when CPU is shared.

Existing reports: [The Longer Road](tools/sim/longer-road.md), [horn first pass](tools/sim/horn-first-pass.md), [ivory income](tools/sim/ivory-income.md), [QOL](tools/sim/qol.md), [Sea foundations](tools/sim/sea-foundations.md), [Sea pacing](tools/sim/sea-pacing.md). Natural shell results are recorded in [playable shell validation](tools/sim/playable-seashells.md). Expedition results are in [The Last Chorus](tools/sim/last-chorus.md). The earlier no-shell readiness results do not validate expedition duration.

Deliver reviewable PRs in release order, keeping the existing stacked branch dependencies until merged. Planning edits do not claim gameplay implementation. Update this roadmap's status as each release actually lands.
