# SHOW ME MY RIVAL — balance

Measured with `tools/sim.js`, which plays the real `rng`, `brain`, `boons`, `combat`, `trials`, `altar`, `forge` and `run` modules in the game's own call order. Each bot plays chains of sequential runs against one persistent brain and meta. §3, §4, §5, §8c and §8d were measured on 2026-12-24, after the nine rooms and the seventh fight were merged and tuned (rules of commit `266ceff`), with node v22.24.0. §6 and §8b are older and say so.

Reproduce §3 and §5: `node tools/sim.js --seeds 8 --runs 400 --no-combos --no-timing`, seed 1, natural unlock order. With `--bot <name>` it plays one bot at a time and gives the same numbers for it. The seventh fight alone: `node tools/balance7.js` (§8c).

**In short: the seventh fight is close to its targets, the whole run is not.** Of the players who reach it, the attentive bots win 49 to 64% (target 45 to 60), uniform random 24%, a creature of habit 10%. Over a whole run the mixer wins 6.4% against a target of 30 to 45%, the adaptive bot 23.2% against 50 to 65%. Those run targets are `DESIGN.md` ruling 1 and are older than the rooms, the seventh fight and the Forge. Either the numbers or the targets need a decision.

## 1. The structure

The player's HP is one pool for the whole run: 26 max, 4 back at each bonfire, so a bad fight costs the next ones instead of ending the run on the spot. The Rival's health in the table below is nearly flat, but each room multiplies its slot by its own share (`hp` in `R.Trials.TUNE`) and in every room but the Wake it rallies once when the room turns ([ROOMS.md](ROOMS.md)). What grows across the run is what it knows (`EXPLOIT`), how much it lies (`HONESTY`), its boons and its scars ([FORGE.md](FORGE.md)). There is no difficulty setting.

## 2. Final constants

`src/game/run.js`, BALANCE CONSTANTS block:

| Constant | Before 2.0 | Final |
|---|---|---|
| `PLAYER_MAX_HP` | 26 | 26 |
| `HEAL` | 6 | 4 |
| `PHASE2_HEAL` | 4 | 9 |
| `RIVAL_HP` (duels 1..7) | 6,7,8,8,9,10,9 | 6,7,7,7,7,7,8 |
| `PHASE2_HP` | 7 | 8 |
| `EXPLOIT` | .30,.50,.65,.75,.85,.95,1.00 | .30,.45,.55,.62,.68,.72,1.00 |
| `PHASE2_EXPLOIT` | 1.00 | 1.00 |
| `HONESTY` | .97,.90,.82,.74,.64,.50,.42 | .95,.90,.83,.76,.69,.62,.36 |
| `PHASE2_HONESTY` | 0.35 | 0.35 |

- Every ending of a movement of the seventh fight gives back 7 (`R.Altar.TUNE.BREATH`); the Guard finisher adds `PHASE2_HEAL`, 16 in all.
- `PHASE2_HP`, `PHASE2_EXPLOIT` and `PHASE2_HONESTY` are only defaults: each movement gives its own (`R.Run.MOVEMENTS`, §8c). So are `RIVAL_HP`, `EXPLOIT` and `HONESTY` of duel 7.
- `src/ai/brain.js`, `R.Brain.K`: `TAU_BASE` 1.2, `TAU_SLOPE` 0.9, `H_TRUST_UP_LATE` 0.75. The `tau()` display helper in `run.js` matches.
- A Rupture deals 1 to both (never lethal), tension stays at 3 and no move is sealed. `HIT_CAP` is 8.
- The weights of the Forge are in `R.Forge.W`.

## 3. Results

8 chains × 400 sequential runs per bot. The target column is the old one (ruling 1). `reader` reasons from what the seventh fight gives away; `planner` is the reader that also looks one exchange ahead (the wheel, the toll, the stake, the late mirror).

| Bot | Target | All runs | Runs 1-10 | 11-50 | 51-200 | 201+ | 51+ | Mean duel reached |
|---|---|---|---|---|---|---|---|---|
| guard | 0.5% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.09 |
| cycle | 2% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.23 |
| wsls | 6% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.1 | 0.0 | 2.55 |
| truster | 20% early, 5% late | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 3.42 |
| habit | 10% or less after run 50 | 2.2% | 2.5 | 2.5 | 2.4 | 1.9 | 2.1 | 4.66 |
| uniform | 15-35% | 2.6% | 3.8 | 1.9 | 3.1 | 2.3 | 2.6 | 3.67 |
| mixer | 30-45% | 6.4% | 6.3 | 3.4 | 5.9 | 7.3 | 6.7 | 4.09 |
| adaptive | 50-65% | 23.2% | 22.5 | 25.6 | 22.9 | 23.0 | 23.0 | 6.03 |
| reader | none set | 28.2% | 30.0 | 25.6 | 27.9 | 28.9 | 28.5 | 6.02 |
| planner | none set | 30.1% | 36.3 | 28.1 | 29.5 | 30.6 | 30.1 | 6.00 |

"Mean duel reached" counts any later movement of the seventh fight as 8. One binomial standard error over 3,200 runs is about 0.4 points for the mixer and 0.8 for the adaptive bot; the runs 1-10 column is 80 runs per bot, so about 5 points.

Per duel (d7 = the altar, P2+ = the other three movements, each counted as a fight; the whole seventh fight is in §8c):

| | d1 | d2 | d3 | d4 | d5 | d6 | d7 | P2+ |
|---|---|---|---|---|---|---|---|---|
| planner duel win % | 99.3 | 96.6 | 90.5 | 82.5 | 82.0 | 79.7 | 87.0 | 90.6 |
| reader duel win % | 99.3 | 95.7 | 90.8 | 83.7 | 83.7 | 79.5 | 85.4 | 88.4 |
| adaptive duel win % | 99.2 | 96.5 | 92.0 | 83.5 | 82.0 | 78.0 | 83.4 | 84.7 |
| mixer duel win % | 91.7 | 79.7 | 73.8 | 66.0 | 70.5 | 66.6 | 77.0 | 79.9 |
| uniform duel win % | 90.2 | 74.7 | 68.2 | 59.8 | 65.7 | 58.7 | 70.5 | 71.0 |
| habit duel win % | 96.4 | 88.4 | 78.7 | 72.5 | 71.1 | 62.6 | 59.2 | 58.5 |
| mean HP entering, adaptive | 26.00 | 24.20 | 23.36 | 20.44 | 21.13 | 20.14 | 18.59 | 23.57 |
| mean HP entering, mixer | 26.00 | 22.36 | 20.58 | 17.53 | 19.55 | 18.59 | 16.66 | 21.10 |
| mean HP entering, habit | 26.00 | 23.99 | 22.91 | 20.10 | 21.85 | 20.63 | 18.99 | 21.15 |
| mean turns, adaptive | 7.88 | 9.52 | 9.71 | 9.37 | 9.69 | 9.58 | 5.81 | 7.56 |
| mean turns, mixer | 9.95 | 11.18 | 9.45 | 8.93 | 9.59 | 9.33 | 5.50 | 7.17 |
| honest stances %, adaptive | 64.5 | 60.0 | 55.7 | 52.1 | 48.8 | 45.4 | 36.9 | 43.2 |
| honest stances %, mixer | 72.3 | 69.4 | 67.1 | 64.0 | 60.8 | 58.4 | 46.5 | 54.1 |
| honest stances %, habit | 66.4 | 63.9 | 60.7 | 56.2 | 52.5 | 48.1 | 38.6 | 42.9 |
| Rival exchange win %, adaptive | 20.3 | 21.9 | 22.7 | 24.1 | 25.4 | 26.1 | 26.7 | 29.2 |
| Rival exchange win %, mixer | 31.8 | 31.5 | 31.8 | 31.5 | 32.2 | 31.6 | 33.0 | 32.0 |
| Rival exchange win %, habit | 29.6 | 30.8 | 32.9 | 33.5 | 34.8 | 36.3 | 41.3 | 45.4 |
| clash %, mixer | 35.3 | 35.7 | 35.7 | 36.0 | 35.3 | 36.2 | 33.8 | 35.8 |

- **Where runs end:** the mixer dies in fights 1 to 4 in 64% of its runs, the uniform bot in 72%. Fights 1 to 6 are where the win rate is lost.
- **No spike at fight 6:** from fight 5 to fight 6 the win rate falls from 82.0 to 78.0% for the adaptive bot, 83.7 to 79.5 for the reader, 70.5 to 66.6 for the mixer and 71.1 to 62.6 for the habit bot. The habit bot's step (8.5 points) is the largest. The seventh fight as a whole is the hardest for every bot (§8c).
- **Length:** a fight is 8.7 turns for the adaptive bot and 9.6 for the mixer (p50 / p90 / p99: 8 / 14 / 19 and 9 / 16 / 21). A winning run is 79 and 78 turns.
- **Hits of 7 or more**, share of fights: mixer 16.40%, adaptive 11.88%, reader 11.23%, uniform 16.50%, habit 14.76%.
- **Locks** (9+ clashes in a row at three pips): 0.02% or less for every bot from the habit bot up.
- **Predictability score** (the Rival's lifetime rating, 0 to 100): guard 99, cycle 86, wsls 43, truster 84, habit 19, uniform 1, mixer 3, adaptive 15, reader 13, planner 15.

## 4. Targets not met

| Target | Result |
|---|---|
| mixer wins 30-45% of runs, uniform 15-35% | 6.4% and 2.6% |
| adaptive wins 50-65% | 23.2% (reader 28.2%, planner 30.1%) |
| 7+ hits in 3% of fights or fewer | mixer 16.40%, adaptive 11.88%, reader 11.23%, uniform 16.50%, habit 14.76% |
| combo 1 under 3% | 40% (mixer), 26% (adaptive) |
| combo 3: no fight heals more than 5 | 2.98% of fights (mixer), 1.73% (adaptive) |

Met: every predictable bot stays under its ceiling (guard, cycle, wsls and truster 0.0%, habit 2.1% after run 50), and a winning run lasts 60 to 100 turns.

## 5. Boons

Conditional uplift is the run win rate of runs that took the boon at a bonfire minus that of runs that reached the same bonfire and took something else, for the adaptive bot in §3. Entries with fewer than 150 picks are left out. The mixer wins too few runs for its table to say much.

| | adaptive |
|---|---|
| Strongest for the player | serrated_edge +7.0, paper_cuts +5.4, keyhole +5.2, deathblow_creed +5.0 |
| Weakest for the player | resonance -7.5, broken_pattern -6.4, long_con -5.2, stone_patience -4.7 |
| Rival boons that hurt the player most | paper_cuts -9.3, serrated_edge -6.8, mirror_etiquette -4.5, no_encores -3.6 |
| Wasted Rival picks | resonance +6.1, debt_collector +4.3, iron_oath +3.9, stone_patience +3.3 |

Nothing with that many picks passes 12 points either way. The bots do not play to a boon's strength, so a weak figure is a hint, not a verdict.

**Dangerous combos (DESIGN §8).** `node tools/sim.js --seeds 4 --runs 150 --bot guard --no-timing` (4 chains × 150 runs per arm, all unlocks, combo held from fight 1 unless stated). One standard error of a win rate is about 1 point for the mixer and 2 for the adaptive bot. Without a combo they win 5.7% and 24.7%.

| # | Combo | Result | Target |
|---|---|---|---|
| 1 | Rival coiled_riposte + first_blood + deathblow_creed + resonance | 7+ hits in 40% of fights (mixer), 26% (adaptive). Run win 3.7%, 15.2% | under 3%: **not met** |
| 2 | guard bot with stone_patience + thorned_guard + ash_veil + mirror_etiquette | 0.0% run win, reaches duel 3.21 | still loses: met |
| 3 | vampires_curtsy + paper_cuts + carrion_comfort + salt_the_wound | heal per fight mean 1.59 (mixer), 1.24 (adaptive), above 5 in 2.98% and 1.73%. Run win 15.3%, 38.7% | 5 or less: **not met** |
| 4 | long_con + debt_collector + turtle_cracker | net swing per guard break 2.34, 2.42. Run win 8.3%, 29.0% | 4 or less: met |
| 5 | Rival no_encores + sealing_wax | mean legal moves 2.50, 2.57. Run win 0.7%, 7.5% | 2.4 or more: met |
| 6 | Rival hungry_mask + mourning_veil + spare_mask | fight length p99 24, 21 | p99 25 or less: met |
| 7 | coin_of_fools + broken_pattern + three_faces | coin turn edge +0.48 damage for the uniform bot | 1.2 or less: met |
| 8 | adaptive drafts keyhole, truth_candle, ash_of_forgetting at bonfires 1-3 | 26.3% vs 24.7%, +1.7 points | 12 or less: met |
| 9 | mirror_etiquette + resonance | healed by clashes 0.48 per fight, Rupture damage 0.36 (mixer) | see note |

Combo 5 passes its target but takes away more than two thirds of a run's chances. Combo 9: clash heals exceed Rupture damage in normal play; the heal is capped at 2 per fight, and the forced-mirror check in `test_combat.js` shows Rupture outpacing it when someone farms on purpose.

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
4. **Early stances.** Fights 1 to 3 are 64, 60 and 56% honest for a player who trusts about two times in three. Check that the tutorial's lesson holds.

## 8. Follow-ups outside this pass

- Decide the targets of §4: ruling 1 still states them.
- Balance changes are checked against the exact sim digest in `tools/baseline.json`: `node tools/test_all.js` replays a short sim cell (2 chains × 60 runs per bot, all unlocks, no combos) and compares it byte for byte, so any change in pure-module behaviour fails the gate unless the same commit re-records the baseline. **The stored baseline is older than 2.0:** it was recorded at src digest `49e893c2b342` with other cells, and has to be re-recorded (`node tools/test_all.js --write-baseline`) before the gate can compare again.

## 8b. The Forge

*Measured on commit `8d83085`, before the merge (heal 6, the older seventh fight); not repeated since, so read the differences, not the levels.* What each part does to a bot that ignores it. 8 chains × 400 runs, all unlocks, The Unmasked. Each column is the sim's own `runChain` with one function of `R.Forge` replaced first: `arm` does nothing (no scars in fights), `ghostFrom` returns null (no ghost), `fresh` returns false (no fourth card).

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

## 8c. The seventh fight

One fight, four of seven movements ([SEVENTH.md](SEVENTH.md)). `node tools/sim.js --set boss=unmasked --set form=3,6 --set wheel=SSGFFB --set lead=G` forces what a run would build; `--set M.<movement>.<key>=n` and `--set T.<key>=n` override one number of `R.Run.MOVEMENTS` and `R.Altar.TUNE`. `node tools/balance7.js` lets each bot play whole runs, keeps the state in which it reaches duel 7, and plays only the seventh fight from there, so a change is measured on the fight and not on who gets there.

Targets (for the whole fight, given arrival): attentive play 45 to 60%, random 20 to 30%, habit about 10%, the hardest fight for everyone; a wheel of one blow harder but never hopeless (15% or more).

| Movement (health) | exploit | honesty | planner | reader | adaptive | mixer | uniform | habit | mean turns |
|---|---|---|---|---|---|---|---|---|---|
| 1 The Altar (6) | 0.90 | 0.40 | 88.4 | 88.8 | 86.2 | 78.0 | 73.5 | 61.9 | 5.3 to 7.3 |
| 2 The Storm (8) | 0.90 | 0.45 | 93.5 | 92.3 | 88.6 | 79.8 | 75.6 | 65.3 | 6.4 to 9.5 |
| 3 The Thief (8) | 0.90 | 0.40 | 90.3 | 91.1 | 86.1 | 86.1 | 78.2 | 48.4 | 6.2 to 7.6 |
| 4 Show Me My Rival (13) | 0.75 | 0.38 | 89.8 | 88.3 | 74.8 | 70.8 | 60.1 | 49.0 | 7.4 to 8.8 |
| 5 The Toll (6) | 0.90 | 0.42 | 90.0 | 87.5 | 86.0 | 82.6 | 77.5 | 62.9 | 6.1 to 7.2 |
| 6 The Wager (7) | 0.90 | 0.42 | 88.7 | 90.5 | 89.1 | 86.6 | 76.8 | 61.0 | 6.4 to 7.3 |
| 7 The Late Mirror (9) | 0.90 | 0.42 | 88.3 | 86.9 | 87.2 | 86.0 | 72.0 | 50.3 | 7.3 to 8.1 |

Movement 4 has 13 health when it brings back the strings, 10 with the toll, 11 with the wager, 12 with the late mirror. The rows are win % of that movement when it is played.

The whole fight, win % given arrival (3 chains × 400 fights per bot; one standard error is about 1.5 points, more for the arrivals they share):

| Fight | planner | reader | adaptive | mixer | uniform | habit |
|---|---|---|---|---|---|---|
| as the run built it | 65.2 | 63.6 | 49.3 | 39.8 | 25.5 | 10.3 |
| middle movements 2,3 | 67.6 | 62.9 | 50.1 | 32.8 | 23.7 | 11.3 |
| middle movements 2,5 | 67.0 | 63.8 | 49.7 | 31.9 | 26.3 | 14.1 |
| middle movements 2,6 | 66.8 | 61.0 | 49.5 | 33.9 | 24.8 | 13.0 |
| middle movements 2,7 | 63.8 | 61.2 | 49.1 | 33.9 | 20.4 | 10.4 |
| middle movements 3,5 | 62.9 | 58.6 | 48.4 | 42.1 | 26.9 | 10.9 |
| middle movements 3,6 | 63.1 | 57.3 | 50.3 | 41.9 | 29.3 | 9.8 |
| middle movements 3,7 | 61.5 | 57.4 | 45.9 | 43.4 | 26.0 | 7.3 |
| middle movements 5,6 | 61.1 | 56.3 | 44.5 | 42.8 | 29.3 | 11.6 |
| middle movements 5,7 | 64.4 | 56.5 | 48.0 | 44.8 | 27.2 | 10.4 |
| middle movements 6,7 | 60.6 | 58.4 | 47.8 | 39.9 | 26.7 | 10.0 |
| wheel SSSSSS | 52.3 | 47.1 | 36.5 | 28.8 | 16.7 | 6.5 |
| wheel GGGGGG | 48.7 | 44.5 | 34.3 | 25.9 | 15.7 | 4.9 |
| wheel FFFFFF | 52.9 | 45.3 | 35.0 | 27.3 | 20.6 | 5.3 |
| wheel BBBBBB | 59.1 | 52.2 | 41.3 | 25.5 | 16.4 | 4.9 |
| wheel SGFSGF | 66.2 | 61.3 | 47.0 | 41.8 | 25.9 | 10.5 |
| wheel SSSSGF | 64.6 | 58.6 | 48.8 | 40.3 | 26.1 | 10.1 |
| wheel BBSSGF | 70.5 | 63.9 | 51.3 | 43.3 | 28.8 | 10.6 |
| opening S | 68.2 | 65.1 | 51.8 | 43.4 | 27.5 | 14.4 |
| opening G | 65.2 | 63.4 | 51.4 | 41.3 | 29.8 | 11.7 |
| opening F | 69.5 | 61.2 | 52.3 | 44.1 | 31.2 | 11.5 |
| opening even | 64.8 | 59.4 | 47.4 | 39.2 | 26.1 | 10.5 |

- **Attentive play:** the adaptive bot (49%) is inside the band; the reader (64%) and the planner (65%), which work out everything the screen gives away, are 4 to 5 points above it. Random play and habit are on target. The mixer (unpredictable, but it ignores every rule of the fight) wins 40%, above the band for random play.
- **A wheel of one blow** costs an attentive bot 6 to 19 points and uniform play 5 to 10. The hardest is six Guards. Only the habit bot falls under 15% (about 5%), as it does with any wheel (10%).
- **The pairs** of middle movements are within 8 points of each other for the three attentive bots. For the mixer the pairs with the Storm are 6 to 13 points harder: strings pay the player who reasons.
- **Length:** 23 turns for the attentive bots, 21 for the mixer, 18 for uniform, 17 for habit.
- **Which movements are drawn** (share of fights, by movement id): planner 2: 65%, 3: 36%, 5: 29%, 6: 28%, 7: 43%; reader 2: 66%, 3: 36%, 5: 27%, 6: 27%, 7: 44%; adaptive 2: 62%, 3: 38%, 5: 33%, 6: 23%, 7: 45%; mixer 2: 11%, 3: 42%, 5: 59%, 6: 48%, 7: 40%; uniform 2: 11%, 3: 34%, 5: 64%, 6: 40%, 7: 52%; habit 2: 38%, 3: 31%, 5: 43%, 6: 61%, 7: 27%. The Storm is called by trusting stances, which attentive play does, so those bots meet it in two fights of three and the random ones in one of ten.

**What was tuned after the merge.** Health between movements (`BREATH`) 10 to 7 and the altar 5 to 6 health: before, planner 72.0, reader 62.8, adaptive 57.0, mixer 48.8, uniform 33.8, habit 13.8 (2 × 300 fights). The usual values of the choice (`AXIS` in `src/game/run.js`): before, the Late Mirror was in 78% of fights and the Thief in 7%.

## 8d. Noise baseline and per-phase tables

From `node tools/sim_tables.js --runs 200`. Its defaults (400 runs) give twice the sample.

- 8 chains × 200 sequential runs per bot, seed 1, all unlocks, no combo checks. W = runs won, A = runs that reached duel 7.
- **Insufficient sample:** a chain counts only with 30 or more duel-7 arrivals, a chain SD needs 6 counted chains, and a pooled value needs 100 or more arrivals (`SAMPLE` in `tools/sim.js`). Such a cell reads "insufficient sample", never a pass.
- **Chain SD** is the spread of win given arrival across the counted chains. **SE = SD / √(counted chains)** is the noise of the pooled number. The binomial SE √(p(1 − p) / A) is shown for reference.
- **Acceptance bands** for later balance changes are max(3, 2 × chain SD) points around these values. The bands stay on the chain SD (owner, 2026-11-16): runs in one chain share a learning Rival and are not independent. These chains are 200 runs long, so compare them with 200-run chains only.
- Stance columns count only turns on which a stance was shown.

**Final-duel win given arrival**

| face | bot | W/A | win given arrival % | chain SD | SE = SD/√chains | binomial SE | band max(3, 2 SD) | run win % | arrivals per chain (min-max) |
|---|---|---|---|---|---|---|---|---|---|
| unmasked | planner | 513/782 | 65.6 | 2.58 | 0.91 | 1.70 | 5.2 | 32.1 | 92-106 |
| unmasked | reader | 481/781 | 61.6 | 4.46 | 1.58 | 1.74 | 8.9 | 30.1 | 90-113 |
| unmasked | adaptive | 389/770 | 50.5 | 7.61 | 2.69 | 1.80 | 15.2 | 24.3 | 83-102 |
| unmasked | mixer | 118/297 | 39.7 | 6.55 | 2.32 | 2.84 | 13.1 | 7.4 | 31-44 |
| unmasked | uniform | 49/187 | 26.2 | insufficient sample (0 of 8 chains) | insufficient sample | 3.22 | insufficient sample | 3.1 | 19-28 |
| unmasked | habit | 38/350 | 10.9 | 4.73 | 1.67 | 1.66 | 9.5 | 2.4 | 37-52 |

Left out, insufficient sample (fewer than 100 arrivals pooled): unmasked cycle (1 arrivals), unmasked guard (0 arrivals), unmasked truster (28 arrivals), unmasked wsls (11 arrivals).

**Final duel by phase** (position 1 to 4; `node tools/sim_tables.js` also prints win rates per movement, returning rule, ordered pair and opening).

turns = p10/p50/p90 (mean); ≤2 dec = phases settled within 2 decisive (non-clash) exchanges; ≤2 t = within 2 turns; clash = clashes / turns;
7+, rupt, lock = share of phases with a 7+ hit on the player, a Rupture, 9+ clashes in a row at 3 pips; bored = escapes (turns / phases);
truth = honest share of the turns on which a stance was shown (shown turns). Rows with fewer than 100 arrivals: insufficient sample.

| bot | phase | exploit | arrive | win % | ±SE | turns | ≤2 dec % | ≤2 t % | clash % | 7+ % | rupt % | lock % | bored | truth % (shown) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| planner | 1 The Altar | 0.9 | 782 | 88.0 | 0.8 | 3/5/10 (5.52) | 28.1 | 8.7 | 30.5 | 7.8 | 4.7 | 0.0 | 0/0 | 37.7 (4047) |
| planner | 2 first middle | 0.9 | 688 | 90.8 | 0.4 | 3/6/11 (6.57) | 21.9 | 4.5 | 34.9 | 12.9 | 8.7 | 0.0 | 0/0 | 43.9 (4067) |
| planner | 3 second middle | 0.9 | 625 | 92.5 | 0.8 | 3/6/11 (6.37) | 27.7 | 6.7 | 36.4 | 13.3 | 9.1 | 0.2 | 1/1 | 45.6 (3680) |
| planner | 4 Still Water | 0.75 | 578 | 88.8 | 1.5 | 5/8/13 (8.33) | 4.2 | 0.3 | 34.7 | 20.1 | 24.9 | 0.0 | 0/0 | 44.7 (4229) |
| reader | 1 The Altar | 0.9 | 781 | 87.6 | 1.5 | 3/5/10 (5.66) | 25.6 | 9.0 | 30.8 | 5.8 | 6.3 | 0.0 | 0/0 | 37.2 (4131) |
| reader | 2 first middle | 0.9 | 684 | 90.8 | 0.8 | 3/7/11 (6.79) | 20.5 | 5.0 | 35.8 | 13.7 | 7.0 | 0.0 | 0/0 | 44.2 (4194) |
| reader | 3 second middle | 0.9 | 621 | 89.2 | 1.2 | 3/7/12 (6.89) | 22.5 | 6.0 | 35.2 | 14.2 | 8.5 | 0.0 | 0/0 | 45.0 (3928) |
| reader | 4 Still Water | 0.75 | 554 | 86.8 | 1.9 | 5/8/14 (8.85) | 2.7 | 0.0 | 36.1 | 24.2 | 32.3 | 0.0 | 0/0 | 42.7 (4247) |
| adaptive | 1 The Altar | 0.9 | 770 | 84.9 | 1.2 | 2/5/11 (5.85) | 24.7 | 10.3 | 30.8 | 8.4 | 6.2 | 0.0 | 0/0 | 37.5 (4257) |
| adaptive | 2 first middle | 0.9 | 654 | 89.9 | 1.1 | 3/6/11 (6.67) | 20.0 | 3.8 | 34.5 | 13.3 | 8.4 | 0.0 | 0/0 | 45.5 (3997) |
| adaptive | 3 second middle | 0.9 | 588 | 86.4 | 1.7 | 3/7/12 (7.03) | 17.7 | 4.6 | 35.4 | 16.5 | 8.2 | 0.0 | 0/0 | 44.1 (3771) |
| adaptive | 4 Still Water | 0.75 | 508 | 76.6 | 2.6 | 5/8/13 (8.55) | 2.4 | 0.6 | 32.7 | 28.0 | 25.6 | 0.0 | 0/0 | 42.5 (3827) |
| mixer | 1 The Altar | 0.9 | 297 | 81.5 | 1.5 | 2/5/9 (5.38) | 30.3 | 11.8 | 33.9 | 8.8 | 7.1 | 0.0 | 0/0 | 50.4 (1469) |
| mixer | 2 first middle | 0.9 | 242 | 83.1 | insufficient sample | 3/7/11 (6.99) | 15.7 | 5.4 | 35.7 | 14.5 | 9.5 | 0.0 | 0/0 | 57.3 (1605) |
| mixer | 3 second middle | 0.9 | 201 | 85.1 | insufficient sample | 3/7/11 (7.17) | 14.9 | 1.5 | 35.4 | 18.4 | 9.0 | 0.0 | 0/0 | 56.4 (1357) |
| mixer | 4 Still Water | 0.75 | 171 | 69.0 | insufficient sample | 4/8/12 (7.87) | 6.4 | 1.2 | 35.8 | 29.8 | 26.3 | 0.0 | 0/0 | 50.8 (1237) |
| uniform | 1 The Altar | 0.9 | 187 | 69.5 | insufficient sample | 2/5/10 (5.58) | 28.9 | 10.2 | 32.5 | 12.3 | 5.3 | 0.0 | 0/0 | 51.9 (964) |
| uniform | 2 first middle | 0.9 | 130 | 80.0 | insufficient sample | 4/7/10 (7.12) | 11.5 | 3.1 | 35.0 | 21.5 | 9.2 | 0.0 | 0/0 | 58.4 (860) |
| uniform | 3 second middle | 0.9 | 104 | 67.3 | insufficient sample | 3/7/12 (7.76) | 10.6 | 3.8 | 34.6 | 18.3 | 10.6 | 0.0 | 0/0 | 60.9 (752) |
| uniform | 4 Still Water | 0.75 | 70 | insufficient sample |  |  |  |  |  |  |  |  |  |  |
| habit | 1 The Altar | 0.9 | 350 | 52.6 | 2.2 | 3/7/12 (7.13) | 11.1 | 1.7 | 29.1 | 20.0 | 3.4 | 0.0 | 0/0 | 39.1 (2361) |
| habit | 2 first middle | 0.9 | 184 | 60.9 | insufficient sample | 4/8/11 (7.66) | 8.7 | 2.2 | 29.0 | 26.6 | 4.3 | 0.0 | 0/0 | 44.4 (1306) |
| habit | 3 second middle | 0.9 | 112 | 61.6 | insufficient sample | 3/7/12 (7.06) | 13.4 | 4.5 | 29.1 | 17.9 | 3.6 | 0.0 | 0/0 | 44.0 (744) |
| habit | 4 Still Water | 0.75 | 69 | insufficient sample |  |  |  |  |  |  |  |  |  |  |

**Length, posture and laws** (win % per law, fights in brackets).

| bot | exchanges p10/p50/p90 | of the wins | act wins by posture I/II/III/IV % | staggers per act | one_lie % | one_truth % | no_repeat % | echo % |
|---|---|---|---|---|---|---|---|---|
| planner | 11/22/34 | 17/24/35 | 14.5 / 8.5 / 11.9 / 2.9 | 0.16 / 0.36 / 0.37 / 0.46 | 74.2 (190) | 63.2 (204) | 64.5 (203) | 60.5 (185) |
| reader | 11/24/34 | 18/26/36 | 12.9 / 7.4 / 9.6 / 2.9 | 0.18 / 0.41 / 0.48 / 0.56 | 58.9 (185) | 61.4 (197) | 65.8 (202) | 59.9 (197) |
| adaptive | 9/23/33 | 18/25/34 | 15.3 / 4.9 / 7.1 / 6.2 | 0.22 / 0.37 / 0.49 / 0.58 | 59.7 (206) | 48.1 (183) | 50.5 (196) | 42.7 (185) |
| mixer | 6/22/31 | 18/26/34 | 4.5 / 9.5 / 10.5 / 7.6 | 0.22 / 0.55 / 0.56 / 0.54 | 45.8 (72) | 37.8 (74) | 39.2 (79) | 36.1 (72) |
| uniform | 5/18/28 | 16/24/34 | 2.3 / 4.8 / 7.1 / 6.1 | 0.25 / 0.56 / 0.69 / 0.46 | 19.1 (47) | 21.1 (38) | 38.2 (55) | 23.4 (47) |
| habit | 6/13/28 | 20/28/34 | 12.5 / 7.1 / 10.1 / 0.0 | 0.49 / 0.82 / 0.79 / 0.72 | 15.6 (96) | 6.4 (94) | 9.2 (76) | 11.9 (84) |

## 9. About the sim

- `node tools/sim.js [--runs N] [--seeds K] [--seed S] [--bot a,b] [--quick] [--jobs J] [--unlocks natural|all] [--no-combos] [--combos] [--no-boons] [--set key=value] [--no-timing] [--json] [--label text] [--trace]`. `--no-timing` drops everything machine-dependent, so the output is byte-identical across runs and `--jobs` values; `--json` prints one canonical JSON document (sorted keys, raw counts per face, bot, duel and final-duel phase, no timing); `--set boss=all` plays every face, one job per face × bot × chain, and implies `--no-combos` unless `--combos` is given. About 100 to 150 runs per second per worker, 1,300 per second on 11 workers.
- `--set` overrides constants for a sweep without editing files, for example `--set maxhp=24 --set heal=7 --set hp=6,7,8,8,9,10,9 --set K.TAU_BASE=1.5`. `--label` appends the headline to `tools/out/balance_log.md` (local-only, not in the repo; release work never passes `--label`).
- Bots are never handed the sealed commit. Info boons reach them only through the values the scene draws. The mixer and uniform bots use only the Coin of Fools; the adaptive bot uses every active.
- The tutorial is skipped, runs are spaced 10 minutes apart, and unlocks arrive naturally unless `--unlocks all`.
- Bot relic choice is a fixed favourite with 15% exploration. Draft choice is a soft preference by move share (simple bots) or by tag synergy and counter-drafting the Rival's pick (adaptive).
- The adaptive bot was checked for sensitivity before 2.0: changing its best-response share, temperature or memory weighting moved it by about 4 points.
- **The bots do not choose doors or plan their blows.** The sim takes the first of the two doors every time and no bot looks at the scars, at what the Rival is becoming, or at the extra card. Figures about the Forge say what it does to a player who ignores it.
- `reader` is the adaptive bot that also reasons from what the seventh fight gives away (its law and the shown stances).
