# SHOW ME MY RIVAL — balance

Measured with `tools/sim.js`, which plays the real `rng`, `brain`, `boons`, `combat`, `trials`, `altar`, `forge` and `run` modules in the game's own call order. Each bot plays chains of sequential runs against one persistent brain and meta. All tables except §6 were measured on commit `994ef92`, with node v22.24.0. Fights 1 to 6 may still be retuned, so their tables are kept short.

Reproduce §3 and §5: `node tools/sim.js --seeds 8 --runs 400 --no-combos --no-timing --bot <name>`, seed 1, natural unlock order, one bot at a time (under a minute each with 2 workers).

**In short: no unpredictable bot reaches its target on these rules.** The mixer wins 6.6% of runs against a target of 30 to 45%, the adaptive bot 25.8% against 50 to 65%. The targets are `DESIGN.md` ruling 1 and are older than the rooms, the seven movements and the Forge. Either the numbers or the targets need a decision.

## 1. The structure

The player's HP is one pool for the whole run: 26 max, 4 back at each bonfire (10 after ending a fight with a new Guard), so a bad fight costs the next ones instead of ending the run on the spot. The Rival's health in the table below is nearly flat, but each room multiplies its slot by its own share (`hp` in `R.Trials.TUNE`) and in every room but the Wake it rallies once when the room turns ([ROOMS.md](ROOMS.md)). What grows across the run is what it knows (`EXPLOIT`), how much it lies (`HONESTY`), its boons, its scars and, from fight 3, its manner ([FORGE.md](FORGE.md)). There is no difficulty setting.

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

- `R.Forge.HEAL` is 6: what the Guard blow adds at the fire. The Patient manner adds 0.06 to `HONESTY`.
- Between two movements of the seventh fight every finisher heals 9 (`BREATH` in `R.Altar.TUNE`); the Guard finisher heals `PHASE2_HEAL` more, 18 in all.
- The seventh fight's own health, exploit and honesty are in `R.Run.MOVEMENTS` (§8c). `RIVAL_HP` for duel 7 and `PHASE2_HP` are only fallbacks: every movement gives its own.
- `src/ai/brain.js`, `R.Brain.K`: `TAU_BASE` 1.2, `TAU_SLOPE` 0.9, `H_TRUST_UP_LATE` 0.75. The `tau()` display helper in `run.js` matches.
- A Rupture deals 1 to both (never lethal), tension stays at 3 and no move is sealed. `HIT_CAP` is 8.
- The weights of the Forge are in `R.Forge.W`.

## 3. Results

8 chains × 400 sequential runs per bot. The target column is the old one (ruling 1).

| Bot | Target | All runs | Runs 1-10 | 11-50 | 51-200 | 201+ | 51+ | Mean duel reached |
|---|---|---|---|---|---|---|---|---|
| guard | 0.5% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.10 |
| cycle | 2% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.24 |
| wsls | 6% or less | 0.0% | 0.0 | 0.0 | 0.1 | 0.0 | 0.0 | 2.56 |
| truster | 20% early, 5% late | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 3.41 |
| habit | 10% or less after run 50 | 2.8% | 10.0 | 3.8 | 3.0 | 2.1 | 2.5 | 4.62 |
| uniform | 15-35% | 3.4% | 6.3 | 3.4 | 3.6 | 3.2 | 3.4 | 3.67 |
| mixer | 30-45% | 6.6% | 10.0 | 9.7 | 6.3 | 6.0 | 6.1 | 4.10 |
| adaptive | 50-65% | 25.8% | 17.5 | 20.0 | 26.8 | 26.6 | 26.7 | 5.94 |
| reader | none set | 30.3% | 23.8 | 26.9 | 31.0 | 30.8 | 30.9 | 6.05 |
| planner | none set | 33.7% | 31.3 | 35.0 | 32.7 | 34.3 | 33.6 | 6.04 |

"Mean duel reached" counts any later movement of the seventh fight as 8. One binomial standard error over 3,200 runs is about 0.4 points for the mixer and 0.8 for the adaptive bot; the runs 1-10 column is 80 runs per bot, so about 3 to 5 points.

Per duel (P2+ = movements two to four, each counted as a fight):

| | d1 | d2 | d3 | d4 | d5 | d6 | d7 | P2+ |
|---|---|---|---|---|---|---|---|---|
| planner duel win % | 99.0 | 95.7 | 90.2 | 84.0 | 84.2 | 80.4 | 88.8 | 92.1 |
| reader duel win % | 99.3 | 96.0 | 91.2 | 83.7 | 83.0 | 79.8 | 85.9 | 90.1 |
| adaptive duel win % | 98.8 | 96.0 | 90.3 | 83.3 | 82.6 | 78.3 | 83.6 | 87.8 |
| mixer duel win % | 92.7 | 79.2 | 71.8 | 67.4 | 71.2 | 66.7 | 80.6 | 79.5 |
| uniform duel win % | 89.4 | 75.5 | 68.0 | 58.7 | 68.8 | 58.9 | 73.7 | 76.2 |
| habit duel win % | 95.8 | 88.2 | 79.8 | 70.1 | 69.8 | 66.0 | 55.7 | 62.4 |
| mean HP entering, adaptive | 26.00 | 24.21 | 23.39 | 20.47 | 20.99 | 20.09 | 18.67 | 24.52 |
| mean HP entering, mixer | 26.00 | 22.36 | 20.61 | 17.57 | 19.60 | 18.60 | 16.72 | 22.80 |
| mean turns, adaptive | 7.91 | 9.56 | 9.74 | 9.46 | 9.64 | 9.63 | 5.71 | 7.49 |
| mean turns, mixer | 9.94 | 11.16 | 9.61 | 8.79 | 9.44 | 9.16 | 5.42 | 8.00 |
| honest stances %, adaptive | 64.0 | 59.4 | 56.0 | 52.5 | 48.4 | 45.5 | 38.0 | 42.9 |
| honest stances %, mixer | 72.1 | 69.6 | 67.2 | 64.0 | 61.1 | 57.3 | 51.1 | 50.7 |
| Rival exchange win %, adaptive | 21.1 | 22.6 | 23.5 | 24.5 | 24.6 | 25.8 | 26.5 | 28.7 |
| Rival exchange win %, mixer | 31.3 | 31.6 | 31.9 | 31.8 | 31.7 | 32.8 | 29.9 | 31.9 |
| Rival exchange win %, habit | 29.4 | 30.9 | 32.6 | 34.2 | 36.3 | 35.7 | 42.0 | 42.9 |
| fights with a 7+ hit %, adaptive | 4.16 | 5.85 | 11.96 | 13.90 | 15.77 | 17.97 | 7.99 | 17.37 |
| fights with a 7+ hit %, mixer | 11.09 | 14.36 | 20.02 | 19.10 | 19.53 | 22.37 | 8.33 | 20.22 |

- **Where runs end:** the mixer and the uniform bot die in fights 2 to 5 (67% and 71%), so few of their runs see the altar. Fights 1 to 6 are where the win rate is lost.
- **Fight 6 is no spike:** the habit bot wins 69.8% of fight 5 and 66.0% of fight 6, the adaptive bot 82.6% and 78.3%.
- **Length:** in fights 1 to 6 a fight is 8 to 11 turns (all fights: p50 / p90 / p99 9 / 16 / 22 for the mixer and 8 / 14 / 19 for the adaptive bot). A winning run is 79 turns for both.
- **Hits of 7 or more**, share of fights: mixer 16.27%, adaptive 11.65%, reader 11.21%, uniform 16.74%, habit 14.54%.
- **Locks** (9+ clashes in a row at three pips): 0.03% or less for every bot from the habit bot up.
- **Predictability score** (the Rival's lifetime rating, 0 to 100): guard 99, truster 85, cycle 84, wsls 42, habit 19, adaptive 15, planner 15, reader 12, mixer 3, uniform 1.

## 4. Targets not met

| Target | Result |
|---|---|
| mixer wins 30-45% of runs, uniform 15-35% | 6.6% and 3.4% |
| adaptive wins 50-65% | 25.8% (reader 30.3%, planner 33.7%) |
| 7+ hits in 3% of fights or fewer | 11% to 17%, 2.5 to 3.4 times the last measurement (commit `8d83085`) |
| combo 1 under 3% | 39% (mixer), 24% (adaptive) |
| combo 3: no more than 5 healed in a fight | above 5 in 2.5% (mixer) and 1.7% (adaptive) of fights |

Met: every predictable bot stays under its ceiling (guard, cycle, truster and wsls about 0%, habit 2.5% after run 50), and a winning run lasts 60 to 100 turns.

## 5. Boons

Conditional uplift is the run win rate of runs that took the boon at a bonfire minus that of runs that reached the same bonfire and took something else, for the adaptive bot in §3 (entries with 100 picks or more). The mixer wins too few runs for its table to say much.

| | adaptive |
|---|---|
| Strongest for the player | paper_cuts +6.3, serrated_edge +5.4, last_candle +4.0, ash_of_forgetting +3.9 |
| Weakest for the player | debt_collector -5.7, resonance -5.0, broken_pattern -4.1, iron_oath -4.1 |
| Rival boons that hurt the player most | sealing_wax -9.4, serrated_edge -6.4, no_encores -5.8, mirror_etiquette -5.3 |
| Wasted Rival picks | resonance +6.5, spare_mask +5.2, headsman +4.6, iron_oath +4.0 |

Nothing passes 12 points either way. The bots do not play to a boon's strength, so a weak figure is a hint, not a verdict.

**Dangerous combos (DESIGN §8).** `node tools/sim.js --seeds 4 --runs 150 --bot guard --no-timing` (4 chains × 150 runs per arm, all unlocks, combo held from fight 1 unless stated). One standard error of a win rate is about 1 point for the mixer and 2 for the adaptive bot. Without a combo they win 7.5% and 27.7%.

| # | Combo | Result | Target |
|---|---|---|---|
| 1 | Rival coiled_riposte + first_blood + deathblow_creed + resonance | 7+ hits in 39% of fights (mixer), 24% (adaptive). Run win 3.8%, 18.7% | under 3%: **not met** |
| 2 | guard bot with stone_patience + thorned_guard + ash_veil + mirror_etiquette | 0.0% run win, reaches duel 3.21 | still loses: met |
| 3 | vampires_curtsy + paper_cuts + carrion_comfort + salt_the_wound | heal per fight mean 1.56 (mixer), 1.25 (adaptive), above 5 in 2.5% and 1.7%. Run win 16.0%, 43.5% | 5 or less: **not met** |
| 4 | long_con + debt_collector + turtle_cracker | net swing per guard break 2.02, 2.42. Run win 7.0%, 32.7% | 4 or less: met |
| 5 | Rival no_encores + sealing_wax | mean legal moves 2.48, 2.56. Run win 0.5%, 7.7% | 2.4 or more: met |
| 6 | Rival hungry_mask + mourning_veil + spare_mask | fight length p99 23, 20 | p99 25 or less: met |
| 7 | coin_of_fools + broken_pattern + three_faces | coin turn edge +0.60 damage for the uniform bot | 1.2 or less: met |
| 8 | adaptive drafts keyhole, truth_candle, ash_of_forgetting at bonfires 1-3 | 33.8% vs 27.7%, +6.2 points | 12 or less: met |
| 9 | mirror_etiquette + resonance | healed by clashes 0.51 per fight, Rupture damage 0.37 (mixer) | see note |

Combo 5 passes its target but takes away most of a run's chances. Combo 9: clash heals exceed Rupture damage in normal play; the heal is capped at 2 per fight, and the forced-mirror check in `test_combat.js` shows Rupture outpacing it when someone farms on purpose. Some of combo 3's healing is the Hungry manner's, which gives the player 1 HP for each exchange won.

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
2. **The finishing blow.** For the bots its gifts are worth half of all wins (§8b). Is choosing it a real question, or is one answer always right?
3. **The manners.** They move no bot's win rate by much (§8b). Does a person notice that the Rival now fights differently, and change how they play?
4. **Hits of 7 or more** come in one fight in six to nine. Do they feel earned, and seen coming?
5. **Early stances.** Fights 1 to 3 are 64, 59 and 56% honest for a player who trusts about two times in three. Check that the tutorial's lesson holds.

## 8. Follow-ups outside this pass

- Decide the targets of §4: ruling 1 still states them.
- Balance changes are checked against the exact sim digest in `tools/baseline.json`: `node tools/test_all.js` replays a short sim cell (2 chains × 60 runs, all unlocks, no combos) and compares it byte for byte, so any change in pure-module behaviour fails the gate unless the same commit re-records the baseline. **The stored baseline is older than 2.0:** it was recorded at src digest `49e893c2b342` with four faces and other arguments, and has to be re-recorded (`node tools/test_all.js --write-baseline`) before the gate can compare again.

## 8b. The Forge

What each part is worth. 8 chains × 400 runs, all unlocks. Each column is the sim's own `runChain` with one part of `R.Forge` replaced first: `arm` does nothing (no scars), `armManner` and `mannerHonesty` do nothing (no manners), `reward` returns null (the blow gives nothing at the fire), `ghostFrom` returns null (no ghost). Seeds differ from §8d, so the first column is not the same figure.

| Run win % | As shipped | No scars | No manners | No gifts | No ghost |
|---|---|---|---|---|---|
| adaptive | 25.8 | 30.8 | 26.4 | 13.2 | 27.6 |
| mixer | 6.3 | 9.5 | 5.2 | 2.4 | 6.3 |
| habit | 3.0 | 4.0 | 3.0 | 1.4 | not measured |

- **The gifts carry the run.** Without them the adaptive bot wins half as often and the mixer less than half. The bots never repeat a blow, and take the least scarred one; a tie goes to a card, or to rest at half health or less.
- **The scars** cost the adaptive bot 5 points and the mixer a third of its wins.
- **Manners and ghost** move no bot by much more than its noise (one standard error of a difference is about 1.1 points for the adaptive bot, 0.6 for the mixer). They change how a fight is played, not how hard it is.

Who gets made, share of the runs that reached the altar:

| | Smiling | Knowing | Hungry | Restless | Patient | Immaculate | The Mirror (`even`) | one-move bodies |
|---|---|---|---|---|---|---|---|---|
| adaptive (1,530) | 34% | 5% | 34% | 6% | 12% | 8% | 83% | 0% |
| mixer (528) | 0% | 9% | 66% | 9% | 14% | 2% | 68% | 0% |
| habit (683) | 8% | 5% | 75% | 3% | 7% | 2% | 69% | 0% |

- A bot that spreads its blows makes the Mirror most of the time. A player who wants another body has to repeat a blow and go without its gift.
- In 400 runs a chain meets about 22 different Rivals with the adaptive bot, 14 with the mixer and 15 with the habit bot, of 66. All 66 can be reached: a search over made-up records finds every one, though no bot makes a one-move body.

## 8c. The seventh fight's movements

There is one seventh fight, made of four movements out of seven: The Altar, two of the five in the middle, Show Me My Rival. `node tools/sim.js --unlocks all --set form=2,5` fixes the middle pair, `wheel=SSGGFF` the blades, `lead=S` the opening, `law=<id>` the law; `--set M.<id>.<field>=n` overrides one number.

Win % of each movement, 8 chains × 400 runs, all unlocks (the runs of §8d):

| Movement (health) | exploit | honesty | planner | reader | adaptive | mixer | habit |
|---|---|---|---|---|---|---|---|
| The Altar (6) | 0.90 | 0.40 | 87 | 87 | 84 | 82 | 61 |
| The Storm (9) | 0.80 | 0.45 | 96 | 94 | 89 | 77 | 63 |
| The Thief (8) | 0.80 | 0.40 | 90 | 90 | 89 | insufficient sample | insufficient sample |
| Show Me My Rival (12) | 0.50 | 0.38 | 91 | 88 | 80 | 68 | 58 |
| The Toll (7) | 0.80 | 0.42 | 90 | 86 | 90 | 87 | insufficient sample |
| The Wager (8) | 0.80 | 0.42 | 88 | 89 | 86 | 86 | 61 |
| The Late Mirror (8) | 0.80 | 0.42 | 94 | 93 | 91 | 92 | 64 |

- Cells with fewer than 100 arrivals are left out. A Feint-led opening lowers the Altar's honesty to 0.30.
- **The middle movements are not called equally often.** The adaptive bot meets the Late Mirror 924 times, the Storm 730, the Wager 490, the Toll 149 and the Thief 142.
- His posture breaks, instead of his health running out, in 5 to 18% of the adaptive bot's movements, least in the last.

## 8d. Noise baseline of the seventh fight

`node tools/sim.js --seeds 8 --runs 400 --unlocks all --no-combos --no-timing --bot <name>`, seed 1, one bot at a time. W = runs won, A = runs that reached duel 7. `node tools/sim_tables.js` prints longer tables of the same kind, but it runs all bots at once and took more than a minute here even with `--runs 200`.

- **Chain SD** is the spread of win given arrival across the 8 chains. **SE** is the binomial √(p(1 − p) / A), as the sim prints it.
- **Acceptance bands** for later balance changes are max(3, 2 × chain SD) points around these values. The bands stay on the chain SD (owner, 2026-11-16): runs in one chain share a learning Rival and are not independent. Compare 400-run chains with 400-run chains only.
- A chain counts only with 30 or more arrivals, a chain SD needs 6 counted chains, a pooled value needs 100 or more arrivals (`SAMPLE` in `tools/sim.js`).

| Bot | W/A | win given arrival % | chain SD | SE | band | run win % |
|---|---|---|---|---|---|---|
| planner | 1036/1534 | 67.5 | 3.26 | 1.20 | 6.5 | 32.4 |
| reader | 995/1537 | 64.7 | 3.28 | 1.22 | 6.6 | 31.1 |
| adaptive | 827/1528 | 54.1 | 5.16 | 1.27 | 10.3 | 25.8 |
| mixer | 255/606 | 42.1 | 1.94 | 2.01 | 3.9 | 8.0 |
| uniform | 88/329 | 26.7 | 6.08 | 2.44 | 12.2 | 2.8 |
| habit | 96/703 | 13.7 | 4.10 | 1.30 | 8.2 | 3.0 |

By position, adaptive bot (turns = p10 / p50 / p90; truth = honest share of shown stances):

| Position | arrive | win % | turns | clash % | 7+ hit % | Rupture % | truth % |
|---|---|---|---|---|---|---|---|
| 1 The Altar | 1528 | 84.4 | 3 / 5 / 10 | 30.2 | 9.8 | 5.7 | 38.0 |
| 2 first middle one | 1289 | 88.9 | 3 / 7 / 12 | 33.8 | 14.6 | 7.8 | 43.0 |
| 3 second middle one | 1146 | 89.8 | 3 / 7 / 12 | 34.7 | 15.1 | 8.8 | 44.1 |
| 4 Show Me My Rival | 1029 | 80.4 | 5 / 8 / 13 | 32.9 | 24.6 | 25.2 | 40.7 |

- A won seventh fight takes 26 exchanges in the middle case, 38 at the 95th percentile.
- The reader beats the adaptive bot by 11 points here and by little before: what the seventh fight gives away is worth reasoning about. Looking one exchange ahead (planner) adds 3 more, less than two standard errors of that difference.

## 9. About the sim

- `node tools/sim.js [--runs N] [--seeds K] [--seed S] [--bot a,b] [--quick] [--jobs J] [--unlocks natural|all] [--no-combos] [--combos] [--no-boons] [--set key=value] [--no-timing] [--json] [--label text] [--trace]`. `--no-timing` drops everything machine-dependent, so the output is byte-identical across runs and `--jobs` values; `--json` prints one canonical JSON document (sorted keys, raw counts per face, bot, duel and final-duel phase, no timing); `--set boss=all` is kept from the days of four faces: there is one now. About 100 to 150 runs per second per worker, 1,300 per second on 11 workers.
- `--set` overrides constants for a sweep without editing files, for example `--set maxhp=24 --set heal=7 --set hp=6,7,8,8,9,10,9 --set K.TAU_BASE=1.5`. `--label` appends the headline to `tools/out/balance_log.md` (local-only, not in the repo; release work never passes `--label`).
- Bots are never handed the sealed commit. Info boons reach them only through the values the scene draws. The mixer and uniform bots use only the Coin of Fools; the adaptive bot uses every active.
- The tutorial is skipped, runs are spaced 10 minutes apart, and unlocks arrive naturally unless `--unlocks all`.
- Bot relic choice is a fixed favourite with 15% exploration. Draft choice is a soft preference by move share (simple bots) or by tag synergy and counter-drafting the Rival's pick (adaptive).
- The adaptive bot was checked for sensitivity before 2.0: changing its best-response share, temperature or memory weighting moved it by about 4 points.
- **The bots do not choose doors or plan which Rival they make.** The sim takes the first of the two doors every time. It ends each fight with the least scarred blow that is not the last one, never by letting it bleed. No bot looks at the manner's card, but the value of an exchange that it is shown includes the Knowing, Hungry, Restless and Immaculate manners.
- `reader` is the adaptive bot that also reasons from what the seventh fight gives away (its law and the shown stances). `planner` is the reader that also looks one exchange ahead there.
