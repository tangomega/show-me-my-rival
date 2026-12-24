# SHOW ME MY RIVAL — balance

Measured with `tools/sim.js`, which plays the real `rng`, `brain`, `boons`, `combat`, `trials`, `altar`, `forge` and `run` modules in the game's own call order. Each bot plays chains of sequential runs against one persistent brain and meta. All tables except §6 were measured on commit `8d83085` (`sim_tables.js` src digest `d6959758d7e1`), with node v22.24.0.

Reproduce §3 and §5: `node tools/sim.js --seeds 8 --runs 400 --no-combos --no-timing`, seed 1, natural unlock order. With `--bot <name>` it plays one bot at a time and gives the same numbers for it (8 to 15 s each with 3 workers).

**In short: no unpredictable bot reaches its target on these rules.** The mixer wins 4.5% of runs against a target of 30 to 45%, the adaptive bot 28.3% against 50 to 65%. The targets are `DESIGN.md` ruling 1 and are older than the rooms, the four acts and the Forge. Either the numbers or the targets need a decision.

## 1. The structure

The player's HP is one pool for the whole run: 26 max, 6 back at each bonfire, so a bad fight costs the next ones instead of ending the run on the spot. The Rival's health in the table below is nearly flat, but each room multiplies its slot by its own share (`hp` in `R.Trials.TUNE`) and in every room but the Wake it rallies once when the room turns ([ROOMS.md](ROOMS.md)). What grows across the run is what it knows (`EXPLOIT`), how much it lies (`HONESTY`), its boons and its scars ([FORGE.md](FORGE.md)). There is no difficulty setting.

## 2. Final constants

`src/game/run.js`, BALANCE CONSTANTS block:

| Constant | Before 2.0 | Final |
|---|---|---|
| `PLAYER_MAX_HP` | 26 | 26 |
| `HEAL` | 6 | 6 |
| `PHASE2_HEAL` | 4 | 9 |
| `RIVAL_HP` (duels 1..7) | 6,7,8,8,9,10,9 | 6,7,7,7,7,7,8 |
| `PHASE2_HP` | 7 | 8 |
| `EXPLOIT` | .30,.50,.65,.75,.85,.95,1.00 | .30,.45,.55,.62,.68,.72,1.00 |
| `PHASE2_EXPLOIT` | 1.00 | 1.00 |
| `HONESTY` | .97,.90,.82,.74,.64,.50,.42 | .95,.90,.83,.76,.69,.62,.36 |
| `PHASE2_HONESTY` | 0.35 | 0.35 |

- `PHASE2_HEAL` is what the Guard finisher heals between two acts of the seventh fight; the other finishers heal nothing.
- `PHASE2_HP` is act II. Acts III and IV give their own (6 and 11, in `ACTS`).
- `src/ai/brain.js`, `R.Brain.K`: `TAU_BASE` 1.2, `TAU_SLOPE` 0.9, `H_TRUST_UP_LATE` 0.75. The `tau()` display helper in `run.js` matches.
- A Rupture deals 1 to both (never lethal), tension stays at 3 and no move is sealed. `HIT_CAP` is 8.
- The weights of the Forge are in `R.Forge.W`.

## 3. Results

8 chains × 400 sequential runs per bot. The target column is the old one (ruling 1).

| Bot | Target | All runs | Runs 1-10 | 11-50 | 51-200 | 201+ | 51+ | Mean duel reached |
|---|---|---|---|---|---|---|---|---|
| guard | 0.5% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 1.89 |
| cycle | 2% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.18 |
| wsls | 6% or less | 0.1% | 0.0 | 0.0 | 0.0 | 0.1 | 0.1 | 2.46 |
| truster | 20% early, 5% late | 0.0% | 0.0 | 0.0 | 0.0 | 0.1 | 0.0 | 3.96 |
| habit | 10% or less after run 50 | 2.1% | 1.3 | 2.5 | 2.1 | 2.0 | 2.0 | 4.65 |
| uniform | 15-35% | 1.7% | 0.0 | 1.3 | 1.6 | 1.9 | 1.8 | 3.69 |
| mixer | 30-45% | 4.5% | 8.8 | 5.6 | 4.9 | 3.7 | 4.2 | 4.10 |
| adaptive | 50-65% | 28.3% | 35.0 | 27.8 | 28.2 | 28.2 | 28.2 | 6.52 |
| reader | none set | 38.0% | 41.3 | 41.3 | 35.7 | 39.0 | 37.6 | 6.56 |

"Mean duel reached" counts any later act of the seventh fight as 8. One binomial standard error over 3,200 runs is about 0.4 points for the mixer and 0.8 for the adaptive bot; the runs 1-10 column is 80 runs per bot, so about 5 points.

Per duel (P2+ = acts II to IV, each counted as a fight):

| | d1 | d2 | d3 | d4 | d5 | d6 | d7 | P2+ |
|---|---|---|---|---|---|---|---|---|
| mixer duel win % | 92.6 | 81.0 | 71.9 | 69.0 | 64.4 | 62.0 | 84.2 | 72.8 |
| reader duel win % | 99.6 | 98.0 | 94.3 | 90.3 | 86.3 | 80.8 | 93.9 | 89.1 |
| adaptive duel win % | 99.4 | 97.6 | 95.5 | 90.3 | 84.3 | 80.3 | 92.2 | 82.4 |
| uniform duel win % | 92.8 | 77.6 | 65.6 | 58.9 | 54.9 | 51.9 | 73.2 | 68.2 |
| habit duel win % | 96.7 | 88.7 | 80.4 | 74.0 | 64.4 | 57.1 | 57.4 | 58.5 |
| mean HP entering, mixer | 26.00 | 22.32 | 19.42 | 18.21 | 17.23 | 16.64 | 16.72 | 15.31 |
| mean HP entering, adaptive | 26.00 | 24.78 | 23.46 | 22.18 | 20.73 | 20.06 | 19.35 | 18.37 |
| mean HP entering, habit | 26.00 | 23.89 | 22.15 | 20.93 | 20.09 | 19.54 | 18.71 | 15.24 |
| mean turns, mixer | 9.17 | 10.40 | 9.89 | 9.89 | 9.57 | 9.55 | 5.21 | 5.21 |
| mean turns, adaptive | 6.96 | 8.47 | 9.00 | 9.89 | 9.61 | 9.89 | 4.78 | 5.43 |
| honest stances %, adaptive | 68.7 | 64.2 | 61.0 | 56.3 | 52.5 | 49.7 | 35.8 | 42.2 |
| honest stances %, habit | 68.2 | 65.9 | 61.6 | 58.8 | 53.2 | 50.1 | 39.7 | 45.4 |
| honest stances %, mixer | 76.4 | 73.4 | 70.0 | 66.8 | 63.2 | 59.3 | 49.1 | 51.7 |
| Rival exchange win %, mixer | 32.1 | 32.0 | 31.7 | 31.0 | 31.8 | 31.4 | 31.9 | 34.9 |
| Rival exchange win %, adaptive | 19.4 | 20.5 | 21.5 | 22.8 | 24.2 | 25.6 | 26.0 | 30.1 |
| Rival exchange win %, habit | 29.2 | 30.6 | 32.1 | 33.1 | 35.1 | 37.3 | 48.3 | 48.1 |
| clash %, mixer | 35.3 | 34.9 | 34.6 | 35.4 | 35.0 | 35.2 | 36.0 | 36.8 |

- **Where runs end:** the mixer and the uniform bot die in fights 2 to 5 (69% and 78%), so few of their runs see the altar. Fights 1 to 6 are where the win rate is lost.
- **Fight 6 is no longer a spike:** the habit bot wins 64.4% of fight 5 and 57.1% of fight 6; the adaptive bot 84.3% and 80.3%.
- **Length:** a fight is 9.3 turns for the mixer and 7.9 for the adaptive bot (p50 / p90 / p99: 9 / 15 / 21 and 7 / 13 / 19). A winning run is 72 and 70 turns.
- **Hits of 7 or more**, share of fights: mixer 6.36%, adaptive 4.66%, reader 3.85%, uniform 5.64%, habit 4.30%.
- **Locks** (9+ clashes in a row at three pips): 0.03% or less for every bot from the habit bot up.
- **Predictability score** (the Rival's lifetime rating, 0 to 100): guard 100, truster 82, cycle 78, wsls 39, habit 17, adaptive 9, reader 8, mixer 1, uniform 1.

## 4. Targets not met

| Target | Result |
|---|---|
| mixer wins 30-45% of runs, uniform 15-35% | 4.5% and 1.7% |
| adaptive wins 50-65% | 28.3% (the reader 38.0%) |
| 7+ hits in 3% of fights or fewer | mixer 6.36%, adaptive 4.66%, reader 3.85%, uniform 5.64%, habit 4.30% |
| combo 1 under 3% | 31% (mixer), 18% (adaptive) |

Met: every predictable bot stays under its ceiling (guard, cycle and truster 0.0%, wsls 0.1%, habit 2.0% after run 50), a winning run lasts 60 to 100 turns, and combo 8 (§5) is back under its limit of 12 points.

## 5. Boons

Conditional uplift is the run win rate of runs that took the boon at a bonfire minus that of runs that reached the same bonfire and took something else, for the adaptive bot in §3 (172 to 1,169 picks per entry). The mixer wins too few runs for its table to say much.

| | adaptive |
|---|---|
| Strongest for the player | ash_veil +5.5, mirror_etiquette +5.1, paper_cuts +4.9, keyhole +4.5 |
| Weakest for the player | resonance -7.1, first_blood -4.5, liars_tally -4.2, headsman -3.7 |
| Rival boons that hurt the player most | paper_cuts -8.7, serrated_edge -6.2, sealing_wax -5.6, mirror_etiquette -5.6 |
| Wasted Rival picks | carrion_comfort +5.6, salt_the_wound +5.0, iron_oath +4.5, resonance +4.3 |

Nothing passes 12 points either way. The bots do not play to a boon's strength, so a weak figure is a hint, not a verdict.

**Dangerous combos (DESIGN §8).** `node tools/sim.js --seeds 4 --runs 150 --bot guard --no-timing` (4 chains × 150 runs per arm, all unlocks, combo held from fight 1 unless stated). One standard error of a win rate is about 1 point for the mixer and 2 for the adaptive bot. Without a combo they win 5.5% and 28.3%.

| # | Combo | Result | Target |
|---|---|---|---|
| 1 | Rival coiled_riposte + first_blood + deathblow_creed + resonance | 7+ hits in 31% of fights (mixer), 18% (adaptive). Run win 2.5%, 17.2% | under 3%: **not met** |
| 2 | guard bot with stone_patience + thorned_guard + ash_veil + mirror_etiquette | 0.0% run win, reaches duel 2.75 | still loses: met |
| 3 | vampires_curtsy + paper_cuts + carrion_comfort + salt_the_wound | heal per fight mean 1.06 (mixer), 0.92 (adaptive), above 5 in 0.10%. Run win 9.7%, 43.2% | 5 or less: met |
| 4 | long_con + debt_collector + turtle_cracker | net swing per guard break 1.97, 2.17. Run win 7.7%, 33.2% | 4 or less: met |
| 5 | Rival no_encores + sealing_wax | mean legal moves 2.45, 2.55. Run win 2.3%, 14.3% | 2.4 or more: met |
| 6 | Rival hungry_mask + mourning_veil + spare_mask | fight length p99 23, 20 | p99 25 or less: met |
| 7 | coin_of_fools + broken_pattern + three_faces | coin turn edge +0.65 damage for the uniform bot | 1.2 or less: met |
| 8 | adaptive drafts keyhole, truth_candle, ash_of_forgetting at bonfires 1-3 | 36.0% vs 28.3%, +7.7 points | 12 or less: met |
| 9 | mirror_etiquette + resonance | healed by clashes 0.53 per fight, Rupture damage 0.32 (mixer) | see note |

Combo 5 passes its target but halves a run's chances. Combo 9: clash heals exceed Rupture damage in normal play; the heal is capped at 2 per fight, and the forced-mirror check in `test_combat.js` shows Rupture outpacing it when someone farms on purpose.

## 6. What we tried before 2.0

Measured on the rules before the rooms, the four acts and the Forge. The win rates do not compare with the tables above; the reasons for a pooled 26 HP still hold.

- **Starting numbers (12 HP, heal 5):** mixer 1 to 3%, adaptive about 6%, with or without the Rupture fix.
- **12 HP with a flat 5 HP Rival, heal 8:** mixer 29.3%, adaptive 51.3%, but duels of 4.3 turns ending in two hits and a 28-turn clear. Rejected: it removes the mind game. The cause is that 12 HP is about four hits, bonfires refill it, and each duel becomes an independent gamble that must be won 88% of the time.
- **Hit cap 6:** removed every 7+ hit but made Deathblow Creed add nothing to a Strike. Reverted to 8 with the pooled HP.
- **Pooled HP, coarse sweep** (Rival 6,7,8,8,9,10,9 / 7):

| Max HP | Heal / P2 heal | mixer | adaptive | habit |
|---|---|---|---|---|
| 20 | 6 / 4 | 20.6% | 43.3% | 6.8% |
| 24 | 4 / 2 | 17.7% | 43.4% | 5.3% |
| 24 | 6 / 4 | 29.1% | 49.6% | 9.1% |
| 24 | 7 / 5 | 36.3% | 55.8% | 9.5% |
| 26 | 5 / 3 | 28.9% | 51.7% | 8.1% |
| **26** | **6 / 4** | **34.8%** | **54.8%** | **9.8%** |
| 28 | 5 / 3 | 30.9% | 55.1% | 10.1% |

The first, second and last rows were measured with the hit cap at 6 and before the two boon trims; the cap moved results by about a point. 24 with heal 7/5 scores the same as 26 with 6/4. I took 26 because the bar drains further (26 to 17 against 24 to 18) and the heals sit mid-range.

## 7. What a playtester should feel-check

1. **Fights 2 to 4.** This is where a player who ignores what a room teaches now loses the run. Does it read as "I have not learned this room yet" or as a wall?
2. **The scars.** They cost the adaptive bot 8.5 points (§8b). Does a player notice the dim mark and change blows, or only feel that hits got weaker?
3. **The fourth card.** For the bots it is worth nothing measurable. Is wanting it enough to change how a person ends a fight?
4. **Early stances.** Fights 1 to 3 are 69, 64 and 61% honest for a player who trusts about two times in three. Check that the tutorial's lesson holds.

## 8. Follow-ups outside this pass

- Decide the targets of §4: ruling 1 still states them.
- Balance changes are checked against the exact sim digest in `tools/baseline.json`: `node tools/test_all.js` replays 4 short sim cells (one per face, 2 chains × 60 runs, all unlocks, no combos) and compares them byte for byte, so any change in pure-module behaviour fails the gate unless the same commit re-records the baseline. **The stored baseline is older than 2.0:** it was recorded at src digest `49e893c2b342` with other cells, and has to be re-recorded (`node tools/test_all.js --write-baseline`) before the gate can compare again.

## 8b. The Forge

What each part does to a bot that ignores it. 8 chains × 400 runs, all unlocks, The Unmasked. Each column is the sim's own `runChain` with one function of `R.Forge` replaced first: `arm` does nothing (no scars in fights), `ghostFrom` returns null (no ghost), `fresh` returns false (no fourth card).

| Run win % | As shipped | No scars | No ghost in fight 4 | No fourth card |
|---|---|---|---|---|
| adaptive | 29.1 | 37.6 | 28.9 | 28.3 |
| mixer | 4.6 | 7.0 | 4.3 | 4.8 |
| habit | 1.5 | 3.3 | not measured | not measured |

- **The scars are the difficulty curve.** They cost the adaptive bot 8.5 points and take away a third or more of what the mixer and the habit bot would win.
- **The ghost and the fourth card move no bot** by more than its noise (one standard error of a difference is about 1.1 points for the adaptive bot, 0.5 for the mixer). They change what a run asks for, not how hard it is.
- A fire gives a fourth card in 61% of cases for the adaptive bot and about half for the others, without trying.
- 58% of the adaptive bot's runs carry a ghost, 14% of the mixer's: it needs a last run that reached the altar.

Who gets made, share of the runs that reached the altar:

| | Smiling | Knowing | Hungry | Restless | Patient | Immaculate | The Mirror (`even`) | one-move bodies |
|---|---|---|---|---|---|---|---|---|
| adaptive (1,858) | 34% | 5% | 21% | 15% | 24% | 0% | 32% | 0.2% |
| mixer (455) | 0% | 14% | 50% | 12% | 24% | 0% | 29% | 0.7% |
| habit (649) | 13% | 5% | 67% | 3% | 11% | 0% | 27% | 0.5% |

- Immaculate is 0% because of a defect, not of balance: see `FORGE.md` §6.
- In 400 runs a chain meets about 35 different Rivals with the adaptive bot and 22 with the mixer and the habit bot, of 66.

## 8c. The faces (final bosses)

`node tools/sim.js --unlocks all --set boss=<id>` forces one face; `--set B.<id>.<phase>.<key>=n` overrides one number in the table. The face decides act I; acts II to IV are the same for all four. Only the Guard finisher heals between acts (9).

Final-duel win % given arrival (run win % in brackets), 8 chains × 200 runs, from §8d:

| Face (health per act) | Act I | reader | adaptive | mixer | uniform | habit |
|---|---|---|---|---|---|---|
| The Unmasked (8 / 8 / 6 / 11) | plain | 68 (40) | 49 (29) | 32 (4) | 23 (2) | 8 (2) |
| The Three-Faced (8 / 8 / 6 / 11) | base honesty 0.30, holds the Painted Smile | 65 (38) | 49 (29) | 33 (5) | 19 (2) | 10 (2) |
| The Hours (8 / 8 / 6 / 11) | tension floor 1 | 67 (38) | 47 (28) | 28 (4) | 19 (2) | 7 (1) |
| The Reflection (8 / 8 / 6 / 11) | holds a copy of your boons | 65 (39) | 50 (28) | 33 (5) | 22 (2) | 8 (2) |

- The four faces are within 5 points of each other for the reader, the adaptive bot and the habit bot; the mixer and uniform columns rest on 121 to 244 arrivals each.
- The reader beats the adaptive bot by 15 to 20 points here and by nothing before: what the seventh fight gives away is worth reasoning about.

## 8d. Noise baseline and per-phase tables

From `node tools/sim_tables.js --runs 200 --faces <id>`, one face at a time (33 to 40 s each with 3 workers). Its defaults (400 runs, all faces) give twice the sample.

- 8 chains × 200 sequential runs per bot, seed 1, all unlocks, no combo checks. W = runs won, A = runs that reached duel 7.
- **Insufficient sample:** a chain counts only with 30 or more duel-7 arrivals, a chain SD needs 6 counted chains, and a pooled value needs 100 or more arrivals (`SAMPLE` in `tools/sim.js`). Such a cell reads "insufficient sample", never a pass.
- **Chain SD** is the spread of win given arrival across the counted chains. **SE = SD / √(counted chains)** is the noise of the pooled number. The binomial SE √(p(1 − p) / A) is shown for reference.
- **Acceptance bands** for later balance changes are max(3, 2 × chain SD) points around these values. The bands stay on the chain SD (owner, 2026-11-16): runs in one chain share a learning Rival and are not independent. These chains are 200 runs long, so compare them with 200-run chains only.
- Stance columns count only turns on which a stance was shown.

**Final-duel win given arrival**

| face | bot | W/A | win given arrival % | chain SD | SE = SD/√chains | binomial SE | band max(3, 2 SD) | run win % | arrivals per chain (min-max) |
|---|---|---|---|---|---|---|---|---|---|
| unmasked | reader | 634/932 | 68.0 | 4.98 | 1.76 | 1.53 | 10.0 | 39.6 | 106-125 |
| unmasked | adaptive | 464/942 | 49.3 | 6.36 | 2.25 | 1.63 | 12.7 | 29.0 | 107-131 |
| unmasked | mixer | 72/228 | 31.6 | insufficient sample (3 of 8 chains) | insufficient sample | 3.08 | insufficient sample | 4.5 | 20-39 |
| unmasked | uniform | 28/123 | 22.8 | insufficient sample (0 of 8 chains) | insufficient sample | 3.78 | insufficient sample | 1.8 | 9-21 |
| unmasked | habit | 26/306 | 8.5 | 5.39 | 2.04 | 1.59 | 10.8 | 1.6 | 24-46 |
| three_faced | reader | 602/927 | 64.9 | 4.74 | 1.68 | 1.57 | 9.5 | 37.6 | 107-123 |
| three_faced | adaptive | 470/955 | 49.2 | 3.05 | 1.08 | 1.62 | 6.1 | 29.4 | 108-132 |
| three_faced | mixer | 77/231 | 33.3 | insufficient sample (4 of 8 chains) | insufficient sample | 3.10 | insufficient sample | 4.8 | 17-37 |
| three_faced | uniform | 26/134 | 19.4 | insufficient sample (0 of 8 chains) | insufficient sample | 3.42 | insufficient sample | 1.6 | 13-20 |
| three_faced | habit | 31/312 | 9.9 | 4.76 | 1.68 | 1.69 | 9.5 | 1.9 | 32-46 |
| hours | reader | 616/914 | 67.4 | 4.73 | 1.67 | 1.55 | 9.5 | 38.5 | 95-129 |
| hours | adaptive | 447/951 | 47.0 | 3.74 | 1.32 | 1.62 | 7.5 | 27.9 | 104-125 |
| hours | mixer | 67/244 | 27.5 | 8.80 | 3.59 | 2.86 | 17.6 | 4.2 | 22-39 |
| hours | uniform | 28/146 | 19.2 | insufficient sample (0 of 8 chains) | insufficient sample | 3.26 | insufficient sample | 1.8 | 10-23 |
| hours | habit | 23/337 | 6.8 | 3.93 | 1.39 | 1.37 | 7.9 | 1.4 | 34-50 |
| reflection | reader | 627/971 | 64.6 | 3.25 | 1.15 | 1.53 | 6.5 | 39.2 | 112-132 |
| reflection | adaptive | 450/902 | 49.9 | 4.56 | 1.61 | 1.66 | 9.1 | 28.1 | 99-126 |
| reflection | mixer | 79/240 | 32.9 | insufficient sample (5 of 8 chains) | insufficient sample | 3.03 | insufficient sample | 4.9 | 21-37 |
| reflection | uniform | 27/121 | 22.3 | insufficient sample (0 of 8 chains) | insufficient sample | 3.79 | insufficient sample | 1.7 | 9-20 |
| reflection | habit | 27/343 | 7.9 | 4.17 | 1.47 | 1.45 | 8.3 | 1.7 | 33-52 |

Left out, insufficient sample (fewer than 100 arrivals pooled): unmasked cycle (0 arrivals), unmasked guard (0 arrivals), unmasked truster (78 arrivals), unmasked wsls (6 arrivals), three_faced cycle (0 arrivals), three_faced guard (0 arrivals), three_faced truster (78 arrivals), three_faced wsls (6 arrivals), hours cycle (0 arrivals), hours guard (0 arrivals), hours truster (91 arrivals), hours wsls (7 arrivals), reflection cycle (0 arrivals), reflection guard (0 arrivals), reflection truster (83 arrivals), reflection wsls (7 arrivals).

**Final duel by phase.** Condensed to the reader, adaptive and mixer rows; `node tools/sim_tables.js` also prints the uniform and habit rows, the length of the whole fight and the win rate per law.

turns = p10/p50/p90 (mean); ≤2 dec = phases settled within 2 decisive (non-clash) exchanges; ≤2 t = within 2 turns; clash = clashes / turns;
7+, rupt, lock = share of phases with a 7+ hit on the player, a Rupture, 9+ clashes in a row at 3 pips; bored = escapes (turns / phases);
truth = honest share of the turns on which a stance was shown (shown turns).

| face | bot | phase | exploit | arrive | win % | ±SE | turns | ≤2 dec % | ≤2 t % | clash % | 7+ % | rupt % | lock % | bored | truth % (shown) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| unmasked | reader | 1 The Altar | 1 | 932 | 93.0 | 1.0 | 2/4/8 (4.58) | 41.0 | 12.9 | 28.7 | 3.2 | 3.5 | 0.0 | 0/0 | 35.7 (4017) |
| unmasked | reader | 2 The Unmasked | 1 | 867 | 95.8 | 0.5 | 2/3/8 (4.35) | 49.1 | 16.0 | 33.1 | 2.8 | 4.2 | 0.0 | 0/0 | 43.9 (2875) |
| unmasked | reader | 3 The Thief | 0.75 | 831 | 83.4 | 0.9 | 2/5/10 (5.49) | 54.4 | 17.6 | 47.2 | 7.5 | 10.7 | 0.0 | 0/0 | 42.4 (4561) |
| unmasked | reader | 4 Show Me My Rival | 0.5 | 693 | 91.5 | 1.3 | 3/5/9 (5.44) | 26.4 | 3.2 | 35.0 | 9.5 | 19.2 | 0.0 | 0/0 | 39.2 (3103) |
| unmasked | adaptive | 1 The Altar | 1 | 942 | 91.6 | 0.9 | 2/4/8 (4.79) | 38.6 | 12.3 | 30.0 | 3.4 | 3.3 | 0.0 | 0/0 | 35.5 (4228) |
| unmasked | adaptive | 2 The Unmasked | 1 | 863 | 85.9 | 1.0 | 2/4/9 (5.07) | 41.8 | 16.1 | 33.4 | 8.2 | 5.7 | 0.0 | 0/0 | 43.6 (3392) |
| unmasked | adaptive | 3 The Thief | 0.75 | 741 | 81.2 | 2.3 | 2/5/10 (5.60) | 51.8 | 13.9 | 48.0 | 6.9 | 12.6 | 0.0 | 0/0 | 44.2 (4146) |
| unmasked | adaptive | 4 Show Me My Rival | 0.5 | 602 | 77.1 | 2.0 | 3/5/9 (5.83) | 18.3 | 3.2 | 33.6 | 16.1 | 21.1 | 0.0 | 0/0 | 40.0 (2987) |
| unmasked | mixer | 1 The Altar | 1 | 228 | 82.0 | insufficient sample | 3/5/9 (5.25) | 38.2 | 9.2 | 35.5 | 3.5 | 6.1 | 0.0 | 0/0 | 48.7 (1124) |
| unmasked | mixer | 2 The Unmasked | 1 | 187 | 82.9 | insufficient sample | 2/4/9 (5.09) | 39.0 | 14.4 | 37.7 | 6.4 | 4.8 | 0.0 | 0/0 | 51.6 (760) |
| unmasked | mixer | 3 The Thief | 0.75 | 155 | 71.0 | insufficient sample | 2/5/10 (5.32) | 50.3 | 12.9 | 44.0 | 9.7 | 9.7 | 0.0 | 0/0 | 56.0 (825) |
| unmasked | mixer | 4 Show Me My Rival | 0.5 | 110 | 65.5 | insufficient sample | 3/5/9 (5.63) | 40.9 | 8.2 | 42.8 | 12.7 | 27.3 | 0.0 | 0/0 | 43.3 (533) |
| three_faced | reader | 1 The Jester | 1 | 927 | 92.6 | 0.9 | 2/3/7 (4.20) | 42.5 | 15.4 | 27.7 | 4.1 | 3.0 | 0.0 | 0/0 | 32.7 (3650) |
| three_faced | reader | 2 The Unmasked | 1 | 858 | 95.9 | 0.9 | 2/3/8 (4.30) | 51.0 | 15.3 | 33.3 | 2.7 | 2.7 | 0.0 | 0/0 | 46.1 (2838) |
| three_faced | reader | 3 The Thief | 0.75 | 823 | 82.5 | 0.9 | 2/5/10 (5.39) | 53.2 | 16.6 | 46.5 | 10.1 | 9.8 | 0.0 | 0/0 | 43.2 (4437) |
| three_faced | reader | 4 Show Me My Rival | 0.5 | 679 | 88.7 | 1.5 | 3/5/8 (5.21) | 28.0 | 4.7 | 34.2 | 8.1 | 21.5 | 0.0 | 0/0 | 40.3 (2974) |
| three_faced | adaptive | 1 The Jester | 1 | 955 | 90.9 | 0.8 | 2/4/8 (4.48) | 42.3 | 16.4 | 30.1 | 6.5 | 3.0 | 0.0 | 0/0 | 31.9 (4054) |
| three_faced | adaptive | 2 The Unmasked | 1 | 868 | 88.2 | 1.3 | 2/4/9 (5.02) | 39.3 | 14.2 | 32.8 | 6.6 | 5.0 | 0.0 | 0/0 | 44.7 (3355) |
| three_faced | adaptive | 3 The Thief | 0.75 | 766 | 79.6 | 0.5 | 2/5/10 (5.56) | 51.0 | 15.0 | 46.4 | 9.7 | 10.6 | 0.0 | 0/0 | 43.8 (4260) |
| three_faced | adaptive | 4 Show Me My Rival | 0.5 | 610 | 77.0 | 0.9 | 3/5/9 (5.84) | 22.1 | 3.9 | 34.9 | 16.4 | 23.6 | 0.0 | 0/0 | 40.3 (2997) |
| three_faced | mixer | 1 The Jester | 1 | 231 | 79.2 | insufficient sample | 3/5/9 (5.06) | 40.3 | 9.1 | 37.4 | 11.7 | 5.2 | 0.0 | 0/0 | 43.7 (1146) |
| three_faced | mixer | 2 The Unmasked | 1 | 183 | 81.4 | insufficient sample | 2/4/8 (4.80) | 37.7 | 10.9 | 36.0 | 4.4 | 4.4 | 0.0 | 0/0 | 50.7 (698) |
| three_faced | mixer | 3 The Thief | 0.75 | 149 | 73.2 | insufficient sample | 2/5/10 (5.24) | 49.0 | 11.4 | 44.4 | 3.4 | 12.1 | 0.0 | 0/0 | 57.6 (781) |
| three_faced | mixer | 4 Show Me My Rival | 0.5 | 109 | 70.6 | insufficient sample | 3/5/9 (5.64) | 30.3 | 6.4 | 37.1 | 11.9 | 21.1 | 0.0 | 0/0 | 39.9 (536) |
| hours | reader | 1 Vespers | 1 | 914 | 93.1 | 1.0 | 2/3/7 (4.02) | 49.9 | 23.4 | 28.5 | 6.5 | 11.9 | 0.0 | 0/0 | 36.3 (3453) |
| hours | reader | 2 The Unmasked | 1 | 851 | 95.1 | 0.7 | 2/4/8 (4.37) | 52.8 | 14.8 | 35.5 | 3.4 | 4.8 | 0.0 | 0/0 | 43.6 (2775) |
| hours | reader | 3 The Thief | 0.75 | 809 | 84.2 | 1.4 | 2/5/10 (5.56) | 51.3 | 15.5 | 46.4 | 7.4 | 10.9 | 0.0 | 0/0 | 42.1 (4501) |
| hours | reader | 4 Show Me My Rival | 0.5 | 681 | 90.5 | 1.7 | 3/5/9 (5.40) | 25.1 | 3.7 | 34.4 | 9.0 | 22.0 | 0.0 | 0/0 | 39.3 (3062) |
| hours | adaptive | 1 Vespers | 1 | 951 | 91.1 | 0.7 | 2/3/8 (4.24) | 45.2 | 21.1 | 27.5 | 7.3 | 11.0 | 0.0 | 0/0 | 36.1 (3801) |
| hours | adaptive | 2 The Unmasked | 1 | 866 | 86.1 | 1.2 | 2/4/9 (5.03) | 41.6 | 14.8 | 33.9 | 6.0 | 6.7 | 0.0 | 0/0 | 43.4 (3431) |
| hours | adaptive | 3 The Thief | 0.75 | 746 | 79.6 | 1.1 | 2/5/10 (5.69) | 49.6 | 15.1 | 46.3 | 9.8 | 12.2 | 0.0 | 0/0 | 42.3 (4247) |
| hours | adaptive | 4 Show Me My Rival | 0.5 | 594 | 75.3 | 2.3 | 3/5/9 (5.90) | 22.2 | 3.5 | 35.1 | 17.5 | 24.7 | 0.0 | 0/0 | 39.5 (2971) |
| hours | mixer | 1 Vespers | 1 | 244 | 81.6 | 3.1 | 2/4/7 (4.49) | 45.1 | 13.5 | 38.4 | 11.5 | 21.7 | 0.0 | 0/0 | 52.3 (1050) |
| hours | mixer | 2 The Unmasked | 1 | 199 | 79.9 | insufficient sample | 2/5/9 (5.19) | 39.2 | 13.6 | 36.9 | 9.0 | 7.5 | 0.0 | 0/0 | 54.4 (763) |
| hours | mixer | 3 The Thief | 0.75 | 159 | 72.3 | insufficient sample | 2/5/10 (5.26) | 45.3 | 13.8 | 41.2 | 6.3 | 5.0 | 0.0 | 0/0 | 57.8 (837) |
| hours | mixer | 4 Show Me My Rival | 0.5 | 115 | 58.3 | insufficient sample | 2/5/9 (5.49) | 32.2 | 11.3 | 34.7 | 16.5 | 23.5 | 0.0 | 0/0 | 40.9 (509) |
| reflection | reader | 1 The Borrower | 1 | 971 | 90.3 | 0.8 | 2/4/8 (4.47) | 42.6 | 12.7 | 28.0 | 4.9 | 2.6 | 0.0 | 0/0 | 34.6 (4060) |
| reflection | reader | 2 The Unmasked | 1 | 877 | 95.6 | 0.7 | 2/3/7 (4.22) | 53.8 | 17.4 | 34.8 | 3.2 | 5.2 | 0.0 | 0/0 | 43.7 (2837) |
| reflection | reader | 3 The Thief | 0.75 | 838 | 83.4 | 1.4 | 2/5/10 (5.51) | 52.1 | 15.5 | 47.6 | 8.1 | 10.3 | 0.0 | 0/0 | 42.3 (4619) |
| reflection | reader | 4 Show Me My Rival | 0.5 | 699 | 89.7 | 1.1 | 3/5/9 (5.47) | 24.9 | 5.3 | 34.2 | 8.9 | 18.7 | 0.0 | 0/0 | 39.1 (3201) |
| reflection | adaptive | 1 The Borrower | 1 | 902 | 87.3 | 1.6 | 2/4/8 (4.69) | 36.5 | 12.3 | 28.4 | 8.2 | 2.8 | 0.0 | 0/0 | 36.7 (4009) |
| reflection | adaptive | 2 The Unmasked | 1 | 787 | 88.7 | 1.6 | 2/4/9 (5.01) | 40.9 | 11.6 | 34.4 | 5.8 | 5.2 | 0.0 | 0/0 | 44.1 (3081) |
| reflection | adaptive | 3 The Thief | 0.75 | 698 | 80.5 | 1.4 | 2/5/10 (5.36) | 54.9 | 17.3 | 46.3 | 6.9 | 11.2 | 0.0 | 0/0 | 43.1 (3741) |
| reflection | adaptive | 4 Show Me My Rival | 0.5 | 562 | 80.1 | 1.1 | 3/6/9 (5.85) | 19.0 | 3.0 | 34.1 | 13.7 | 22.1 | 0.0 | 0/0 | 40.6 (2817) |
| reflection | mixer | 1 The Borrower | 1 | 240 | 78.3 | insufficient sample | 3/5/8 (4.97) | 35.8 | 8.3 | 34.1 | 9.2 | 5.0 | 0.0 | 0/0 | 50.7 (1141) |
| reflection | mixer | 2 The Unmasked | 1 | 188 | 84.0 | insufficient sample | 2/4/8 (4.78) | 43.1 | 18.6 | 33.3 | 4.8 | 4.3 | 0.0 | 0/0 | 51.9 (693) |
| reflection | mixer | 3 The Thief | 0.75 | 158 | 75.3 | insufficient sample | 2/5/9 (5.42) | 46.2 | 11.4 | 45.6 | 3.8 | 9.5 | 0.0 | 0/0 | 53.5 (856) |
| reflection | mixer | 4 Show Me My Rival | 0.5 | 119 | 66.4 | insufficient sample | 3/5/10 (5.70) | 27.7 | 7.6 | 35.8 | 16.0 | 21.8 | 0.0 | 0/0 | 41.2 (551) |

## 9. About the sim

- `node tools/sim.js [--runs N] [--seeds K] [--seed S] [--bot a,b] [--quick] [--jobs J] [--unlocks natural|all] [--no-combos] [--combos] [--no-boons] [--set key=value] [--no-timing] [--json] [--label text] [--trace]`. `--no-timing` drops everything machine-dependent, so the output is byte-identical across runs and `--jobs` values; `--json` prints one canonical JSON document (sorted keys, raw counts per face, bot, duel and final-duel phase, no timing); `--set boss=all` plays every face, one job per face × bot × chain, and implies `--no-combos` unless `--combos` is given. About 100 to 150 runs per second per worker, 1,300 per second on 11 workers.
- `--set` overrides constants for a sweep without editing files, for example `--set maxhp=24 --set heal=7 --set hp=6,7,8,8,9,10,9 --set K.TAU_BASE=1.5`. `--label` appends the headline to `tools/out/balance_log.md` (local-only, not in the repo; release work never passes `--label`).
- Bots are never handed the sealed commit. Info boons reach them only through the values the scene draws. The mixer and uniform bots use only the Coin of Fools; the adaptive bot uses every active.
- The tutorial is skipped, runs are spaced 10 minutes apart, and unlocks arrive naturally unless `--unlocks all`.
- Bot relic choice is a fixed favourite with 15% exploration. Draft choice is a soft preference by move share (simple bots) or by tag synergy and counter-drafting the Rival's pick (adaptive).
- The adaptive bot was checked for sensitivity before 2.0: changing its best-response share, temperature or memory weighting moved it by about 4 points.
- **The bots do not choose doors or plan their blows.** The sim takes the first of the two doors every time and no bot looks at the scars, at what the Rival is becoming, or at the extra card. Figures about the Forge say what it does to a player who ignores it.
- `reader` is the adaptive bot that also reasons from what the seventh fight gives away (its law and the shown stances).
