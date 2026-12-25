# SHOW ME MY RIVAL — balance

Measured with `tools/sim.js`, which plays the real `rng`, `brain`, `boons`, `combat`, `trials`, `altar`, `forge` and `run` modules in the game's own call order. Each bot plays chains of sequential runs against one persistent brain and meta. All tables except §6 were measured on commit `9b4e268`, with node v22.24.0. Fights 1 to 6 may still be retuned, so their tables are kept short.

Reproduce §3 and §5: `node tools/sim.js --seeds 8 --runs 400 --no-combos --no-timing --bot <name>`, seed 1, natural unlock order, one bot at a time (under a minute each with 2 workers).

**In short: no unpredictable bot reaches its target on these rules.** The mixer wins 8.1% of runs against a target of 30 to 45%, the adaptive bot 29.5% against 50 to 65%. The targets are `DESIGN.md` ruling 1 and are older than the rooms, the seven movements and the Forge. Either the numbers or the targets need a decision.

## 1. The structure

The player's HP is one pool for the whole run: 26 max, 4 back at each bonfire (10 after ending a fight with a new Guard, or 6 and +2 maximum HP if 4 or less are missing), so a bad fight costs the next ones instead of ending the run on the spot. The Rival's health in the table below is nearly flat, but each room multiplies its slot by its own share (`hp` in `R.Trials.TUNE`) and in every room but the Wake it rallies once when the room turns ([ROOMS.md](ROOMS.md)). What grows across the run is what it knows (`EXPLOIT`), how much it lies (`HONESTY`), its boons, its scars and, from fight 3, its manner ([FORGE.md](FORGE.md)). There is no difficulty setting.

## 2. Final constants

`src/game/run.js`, BALANCE CONSTANTS block:

| Constant | Before 2.0 | Final |
|---|---|---|
| `PLAYER_MAX_HP` | 26 | 26 |
| `HEAL` | 6 | 3 |
| `PHASE2_HEAL` | 11 | 11 |
| `RIVAL_HP` (duels 1..7) | 6,7,8,8,9,10,9 | 6,7,7,7,7,7,8 |
| `PHASE2_HP` | 7 | 8 |
| `EXPLOIT` | .30,.50,.65,.75,.85,.95,1.00 | .30,.45,.55,.62,.68,.72,1.00 |
| `PHASE2_EXPLOIT` | 1.00 | 1.00 |
| `HONESTY` | .97,.90,.82,.74,.64,.50,.42 | .95,.90,.83,.76,.69,.62,.36 |
| `PHASE2_HONESTY` | 0.35 | 0.35 |

- `R.Forge.HEAL` is 6: what the Guard blow adds at the fire. `R.Forge.VIGOR` is 2: the maximum HP it gives instead to a player missing `HEAL` or less, who then rests for 2 more. Keystones lie at fires 2 and 4 (`KEY_FIRES`). The Patient manner adds 0.06 to `HONESTY`.
- Between two movements of the seventh fight only 2 health comes back by itself (`MIX_REST`); the Guard finisher heals 10, less 1 for every stage behind you and 1 for every time you rested before (`BREATH_MIX`, `breath`). Who arrives with less than 16 health starts with 16 (`REST_P`). In the seventh fight one exchange takes at most 6 from the player (`HIT_P`).
- The seventh fight's own health, exploit and honesty are in `R.Run.MOVEMENTS` (§8c). `RIVAL_HP` for duel 7 and `PHASE2_HP` are only fallbacks: every movement gives its own.
- `src/ai/brain.js`, `R.Brain.K`: `TAU_BASE` 1.2, `TAU_SLOPE` 0.9, `H_TRUST_UP_LATE` 0.75. The `tau()` display helper in `run.js` matches.
- A Rupture deals 1 to both, or to neither if one of them is at 1 HP; tension stays at 3 and no move is sealed. `HIT_CAP` is 8.
- The weights of the Forge are in `R.Forge.W`; the sixth blow counts `LAST` (2) times.
- In the rooms nothing lessens a player's hit with three pips or a room bonus of 2 or more, and an exchange the player wins deals at least 1.

## 3. Results

**Older than the longer seventh fight** (§8c, §8d): the run win rates below are about 9 points too high for the thinking bots, 7 for the mixer. Fights 1 to 6 did not change.

8 chains × 400 sequential runs per bot. The target column is the old one (ruling 1).

| Bot | Target | All runs | Runs 1-10 | 11-50 | 51-200 | 201+ | 51+ | Mean duel reached |
|---|---|---|---|---|---|---|---|---|
| guard | 0.5% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.13 |
| cycle | 2% or less | 0.0% | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.24 |
| wsls | 6% or less | 0.1% | 0.0 | 0.0 | 0.1 | 0.1 | 0.1 | 2.56 |
| truster | 20% early, 5% late | 0.0% | 0.0 | 0.0 | 0.0 | 0.1 | 0.0 | 3.52 |
| habit | 10% or less after run 50 | 3.3% | 0.0 | 3.1 | 3.3 | 3.4 | 3.4 | 4.76 |
| uniform | 15-35% | 4.2% | 3.8 | 4.4 | 3.3 | 4.9 | 4.2 | 3.73 |
| mixer | 30-45% | 8.1% | 6.3 | 9.4 | 7.6 | 8.4 | 8.0 | 4.06 |
| adaptive | 50-65% | 29.5% | 25.0 | 26.9 | 28.8 | 30.8 | 29.9 | 6.12 |
| reader | none set | 33.2% | 28.8 | 28.8 | 32.3 | 35.0 | 33.9 | 6.08 |
| planner | none set | 35.1% | 31.3 | 35.6 | 34.6 | 35.6 | 35.1 | 6.07 |

"Mean duel reached" counts any later movement of the seventh fight as 8. One binomial standard error over 3,200 runs is about 0.5 points for the mixer and 0.8 for the adaptive bot; the runs 1-10 column is 80 runs per bot, so about 3 to 5 points.

Per duel (P2+ = movements two to four, each counted as a fight):

| | d1 | d2 | d3 | d4 | d5 | d6 | d7 | P2+ |
|---|---|---|---|---|---|---|---|---|
| planner duel win % | 99.0 | 95.9 | 90.9 | 84.4 | 82.9 | 80.8 | 92.4 | 92.1 |
| reader duel win % | 99.2 | 96.6 | 90.3 | 84.0 | 83.4 | 80.8 | 90.2 | 91.0 |
| adaptive duel win % | 99.0 | 96.7 | 90.9 | 85.1 | 82.9 | 80.9 | 90.8 | 87.2 |
| mixer duel win % | 91.7 | 80.3 | 72.2 | 62.8 | 71.0 | 70.2 | 86.7 | 83.4 |
| uniform duel win % | 90.2 | 75.7 | 65.8 | 61.0 | 70.9 | 65.0 | 79.7 | 75.2 |
| habit duel win % | 96.2 | 89.0 | 80.1 | 71.9 | 72.1 | 67.4 | 70.9 | 60.3 |
| mean HP entering, adaptive | 26.00 | 24.38 | 24.19 | 21.10 | 21.78 | 21.12 | 19.91 | 25.94 |
| mean HP entering, mixer | 26.00 | 22.25 | 20.67 | 17.65 | 19.98 | 18.82 | 17.70 | 23.86 |
| mean turns, adaptive | 7.81 | 9.31 | 9.35 | 8.94 | 8.58 | 8.50 | 4.46 | 7.38 |
| mean turns, mixer | 10.14 | 11.08 | 9.29 | 8.50 | 8.82 | 8.22 | 4.71 | 7.45 |
| honest stances %, adaptive | 64.9 | 60.5 | 56.4 | 52.4 | 48.6 | 44.2 | 38.4 | 42.2 |
| honest stances %, mixer | 72.4 | 69.7 | 67.1 | 63.9 | 61.1 | 57.1 | 51.9 | 53.9 |
| Rival exchange win %, adaptive | 20.2 | 21.7 | 24.0 | 24.0 | 25.5 | 25.7 | 24.5 | 28.8 |
| Rival exchange win %, mixer | 32.0 | 31.4 | 32.0 | 32.8 | 32.8 | 31.1 | 30.9 | 29.6 |
| Rival exchange win %, habit | 29.3 | 30.3 | 32.7 | 33.8 | 35.6 | 37.4 | 40.6 | 45.5 |
| fights with a 7+ hit %, adaptive | 4.00 | 5.84 | 13.12 | 13.72 | 16.89 | 19.26 | 7.49 | 20.77 |
| fights with a 7+ hit %, mixer | 10.47 | 14.69 | 20.43 | 21.12 | 24.63 | 25.20 | 9.77 | 23.45 |

- **Where runs end:** the mixer and the uniform bot die in fights 2 to 5 (68% and 71%), so few of their runs see the altar. Fights 1 to 6 are where the win rate is lost.
- **Fight 6 is no spike:** the habit bot wins 72.1% of fight 5 and 67.4% of fight 6, the adaptive bot 82.9% and 80.9%.
- **Length:** in fights 1 to 6 a fight is 8 to 11 turns (all fights: p50 / p90 / p99 9 / 15 / 21 for the mixer and 8 / 13 / 19 for the adaptive bot). A winning run is 76 turns for the mixer and 74 for the adaptive bot.
- **Hits of 7 or more**, share of fights: mixer 17.42%, adaptive 12.73%, reader 12.02%, uniform 17.61%, habit 15.88%.
- **Locks** (9+ clashes in a row at three pips): 0.06% or less for every bot from the habit bot up.
- **Predictability score** (the Rival's lifetime rating, 0 to 100): guard 100, cycle 84, truster 78, wsls 42, habit 17, adaptive 14, reader 13, planner 10, mixer 3, uniform 0.

## 4. Targets not met

| Target | Result |
|---|---|
| mixer wins 30-45% of runs, uniform 15-35% | 8.1% and 4.2% |
| adaptive wins 50-65% | 29.5% (reader 33.2%, planner 35.1%) |
| 7+ hits in 3% of fights or fewer | 12% to 18% |
| combo 1 under 3% | 40% (mixer), 27% (adaptive) |
| combo 3: no more than 5 healed in a fight | above 5 in 2.3% (mixer) and 1.3% (adaptive) of fights |

Met: every predictable bot stays under its ceiling (guard, cycle, truster and wsls about 0%, habit 3.4% after run 50), and a winning run lasts 60 to 100 turns.

## 5. Boons

Conditional uplift is the run win rate of runs that took the boon at a bonfire minus that of runs that reached the same bonfire and took something else, for the adaptive bot in §3 (entries with 100 picks or more). The mixer wins too few runs for its table to say much.

| | adaptive |
|---|---|
| Strongest for the player | open_vein +18.3, serrated_edge +9.3, keyhole +8.2, paper_cuts +7.2 |
| Weakest for the player | restless_hands -34.4, held_breath -12.0, coin_of_fools -6.4, iron_oath -6.3 |
| Rival boons that hurt the player most | sealing_wax -10.8, serrated_edge -8.7, no_encores -7.1, paper_cuts -5.5 |
| Wasted Rival picks | vampires_curtsy +5.6, cornered +4.7, resonance +4.4, first_blood +4.0 |

The ordinary boons stay within 12 points either way. Of the keystones Open Vein is far above that and Restless Hands far below; the other six are between -12.0 (Held Breath) and +2.7 (Oath of Stone). The bots do not play to a boon's strength, so a weak figure is a hint, not a verdict: none of them builds a run on a keystone, picks its finishing blows for an oath or goes looking for a clash.

**Dangerous combos (DESIGN §8).** `node tools/sim.js --seeds 4 --runs 150 --bot guard --no-timing` (4 chains × 150 runs per arm, all unlocks, combo held from fight 1 unless stated). One standard error of a win rate is about 1 point for the mixer and 2 for the adaptive bot. Without a combo they win 7.8% and 29.0%.

| # | Combo | Result | Target |
|---|---|---|---|
| 1 | Rival coiled_riposte + first_blood + deathblow_creed + resonance | 7+ hits in 40% of fights (mixer), 27% (adaptive). Run win 3.5%, 19.3% | under 3%: **not met** |
| 2 | guard bot with stone_patience + thorned_guard + ash_veil + mirror_etiquette | 0.0% run win, reaches duel 3.21 | still loses: met |
| 3 | vampires_curtsy + paper_cuts + carrion_comfort + salt_the_wound | heal per fight mean 1.52 (mixer), 1.18 (adaptive), above 5 in 2.3% and 1.3%. Run win 15.2%, 49.5% | 5 or less: **not met** |
| 4 | long_con + debt_collector + turtle_cracker | net swing per guard break 2.20, 2.52. Run win 9.7%, 31.8% | 4 or less: met |
| 5 | Rival no_encores + sealing_wax | mean legal moves 2.49, 2.56. Run win 0.7%, 11.2% | 2.4 or more: met |
| 6 | Rival hungry_mask + mourning_veil + spare_mask | fight length p99 24, 20 | p99 25 or less: met |
| 7 | coin_of_fools + broken_pattern + three_faces | coin turn edge +0.64 damage for the uniform bot | 1.2 or less: met |
| 8 | adaptive drafts keyhole, truth_candle, ash_of_forgetting at bonfires 1-3 | 34.5% vs 29.0%, +5.5 points | 12 or less: met |
| 9 | mirror_etiquette + resonance | healed by clashes 0.50 per fight, Rupture damage 0.33 (mixer) | see note |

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
2. **The finishing blow.** For the bots its gifts are worth nearly half of all wins (§8b). Is choosing it a real question, or is one answer always right?
3. **The manners.** They move no bot's win rate by much (§8b). Does a person notice that the Rival now fights differently, and change how they play?
4. **Hits of 7 or more** come in one fight in six to eight. Do they feel earned, and seen coming?
5. **Early stances.** Fights 1 to 3 are 65, 60 and 56% honest for a player who trusts about two times in three. Check that the tutorial's lesson holds.

## 8. Follow-ups outside this pass

- Decide the targets of §4: ruling 1 still states them.
- Balance changes are checked against the exact sim digest in `tools/baseline.json`: `node tools/test_all.js` replays a short sim cell (2 chains × 60 runs, all unlocks, no combos) and compares it byte for byte, so any change in pure-module behaviour fails the gate unless the same commit re-records the baseline. **The stored baseline is older than 2.0:** it was recorded at src digest `49e893c2b342` with four faces and other arguments, and has to be re-recorded (`node tools/test_all.js --write-baseline`) before the gate can compare again. It was last recorded over src `dd3cb89ce1dd` (its `srcSha256`).

## 8b. The Forge

What each part is worth. 8 chains × 400 runs, all unlocks. Each column is the sim's own `runChain` with one part of `R.Forge` replaced first: `arm` does nothing (no scars), `armManner` and `mannerHonesty` do nothing (no manners), `reward` returns null (the blow gives nothing at the fire), `ghostFrom` returns null (no ghost); in the last column the eight keystones are taken out of `R.Boons.list`. Seeds differ from §8d, so the first column is not the same figure.

| Run win % | As shipped | No scars | No manners | No gifts | No ghost | No keystones |
|---|---|---|---|---|---|---|
| adaptive | 27.7 | 33.7 | 30.0 | 15.4 | 29.9 | 29.9 |
| mixer | 8.2 | 10.4 | 7.2 | 3.5 | 9.0 | 8.9 |
| habit | 4.2 | 4.4 | 4.0 | 1.5 | 4.0 | 2.9 |

- **The gifts carry the run.** Without them the adaptive bot wins little more than half as often and the mixer less than half. The bots never repeat a blow, and take the least scarred one; a tie goes to a card, or to rest at half health or less. Of its Guard gifts one in four is the +2 maximum HP for the adaptive bot, one in nine for the mixer.
- **The scars** cost the adaptive bot 6 points and the mixer a fifth of its wins.
- **Manners, ghost and keystones** move no bot by more than two to three standard errors (one standard error of a difference is about 1.1 points for the adaptive bot, 0.7 for the mixer, 0.5 for the habit bot). They change how a fight is played, not how hard it is.

Who gets made, share of the runs that reached the altar:

| | Smiling | Knowing | Hungry | Restless | Patient | Immaculate | The Mirror (`even`) | one-move bodies |
|---|---|---|---|---|---|---|---|---|
| adaptive (1,562) | 36% | 6% | 26% | 13% | 7% | 12% | 76% | 0% |
| mixer (562) | 0% | 9% | 61% | 13% | 16% | 2% | 78% | 0% |
| habit (776) | 9% | 4% | 68% | 10% | 7% | 2% | 76% | 0% |

- A bot that spreads its blows makes the Mirror most of the time. A player who wants another body has to repeat a blow and go without its gift.
- In 400 runs a chain meets about 29 different Rivals with the adaptive bot, 14 with the mixer and 19 with the habit bot, of 66. All 66 can be reached: a search over made-up records finds every one, though no bot makes a one-move body.

## 8c. The seventh fight's movements

There is one seventh fight, made of four movements out of eight: an opening (The Altar or The Six), two of the five in the middle, Show Me My Rival. `node tools/sim.js --unlocks all --set form=2,5` fixes the middle pair, `wheel=SSGGFF` the blades, `lead=S` the opening, `law=<id>` the law; `--set M.<id>.<field>=n` overrides one number.

Win % of each movement, 8 chains × 400 runs, all unlocks (the runs of §8d; "few": under 100 arrivals):

| Movement (health) | exploit | honesty | planner | reader | adaptive | mixer | habit |
|---|---|---|---|---|---|---|---|
| The Altar (11) | 0.90 | 0.40 | 96 | 95 | 94 | 77 | 59 |
| The Storm (14) | 0.90 | 0.45 | 84 | 85 | 73 | few | 42 |
| The Thief (11) | 0.90 | 0.40 | 83 | 81 | 80 | 64 | 30 |
| Show Me My Rival (18) | 0.75 | 0.38 | 75 | 74 | 63 | 40 | 28 |
| The Toll (12) | 0.90 | 0.42 | 89 | 80 | 84 | 56 | 40 |
| The Wager (11) | 0.90 | 0.42 | 87 | 84 | 85 | 59 | 46 |
| The Late Mirror (12) | 0.90 | 0.42 | 84 | 83 | 80 | 65 | 41 |
| The Six (6) | 0.80 | 0.55 | 93 | 88 | 91 | 81 | 62 |

- **The Six against the Altar,** from the same arrivals and with the same three movements after it (`balance7 --only open --n 400`, planner / reader / adaptive / mixer / uniform / habit; one standard error is 0.7 to 1.8 points):

| | The Altar | The Six |
|---|---|---|
| movement won % | 95 / 94 / 93 / 77 / 72 / 53 | 91 / 90 / 90 / 79 / 75 / 57 |
| exchanges, mean | 7.0 / 7.1 / 7.4 / 8.5 / 8.2 / 9.6 | 8.1 / 8.2 / 8.3 / 8.3 / 8.2 / 9.1 |
| health it costs | 5.1 / 5.2 / 5.9 / 9.4 / 9.8 / 13.3 | 6.7 / 7.4 / 7.5 / 10.3 / 10.5 / 14.2 |
| wins by a broken posture % | 22 / 23 / 21 / 12 / 14 / 13 | 39 / 39 / 41 / 50 / 43 / 60 |
| the whole fight won % | 62 / 60 / 52 / 12 / 8 / 2 | 53 / 50 / 46 / 12 / 8 / 1 |

  The Six ask more of a good player (his fight is 6 to 10 points harder with them) and a little less of a bad one. Not met: the habit bot takes 60% of its wins there by posture; half was the limit.
- **The ghosts' numbers:** `SWEEP` 3, `SHADE` 0.5, `GRUDGE` 2, `LEND` 3, posture 5, six health, nothing owed.
- **The held blow** (`src/game/press7.js`, the Storm only) is played by the sim. A bot breaks off when what it holds ends him or when a lost link would kill it; otherwise it presses on while its own record of exchanges makes the next link worth more than it risks. It does not weigh what pressing wins later.
- **The strings of the Wager** (`src/game/knot7.js`): the blow that settles a bet does not land; both hang from the hand by four strings, one for each move and one more of the move each has played most. What you play snaps, what he plays snaps, every exchange adds 2, 3, then 4 to what hangs there, and after three choices the last string of each plays itself (before the last choice the screen says how each way ends). Whoever has won fewer exchanges falls with all of it; even, both fall with half each, he first. It ends as soon as no string left can change who is behind. A bot that weighs the whole tree wins the Wager 90% of the time with it and 90% without it, in 5.5 turns instead of 7.1.
- **The same second again, in the Late Mirror** (`src/game/echo7.js`): once in that movement a clean hit does not arrive. The second it was struck in comes again up to three times, and every move you made in it is made again beside you: one that beats his adds 2 to what is on its way, one he beats is broken for good. Your new move is worth 2, 2, 3 if it wins and costs 4, 5, 6 if it loses; unless it lost, it stands there too from then on. Then it arrives, on him or on you; or you let it come before that. Going on and letting it come are worth about the same to two who play it perfectly (tools/test_echo7.js). The same bot wins that movement 84% of the time with it and 87% without it, in 7.7 turns either way (about 350 stages each).
- **The house, in the Toll** (`src/game/heave7.js`): the first time the bell falls on one of the two, its clapper comes down between them and goes by four times. Each time both push, with one, two or three of the breath they have (10 for whoever struck when the bell fell, 9 for the other; one must be left for every pass still to come), and see what the other has left. Whoever pushed harder sends the house into the other: 3, 3, 4 and 5 health (`HITS`); as hard as each other and the next pass is worth as much more. The last pass takes all that is left, so whoever saved more has it. A pass that can kill is worth 8 more to him, so he pushes hard when one of you is low. Nobody can break it off. He plays the numbers there and learns nothing from it, because how much breath somebody takes says nothing about how he strikes. The breath more is worth about 3 health to two who play it perfectly, and no push is always right. The same bot wins that movement 88% of the time with it and 91% without it, in 5.5 turns instead of 7.0 (about 330 stages each; it opened in 65% of them). While the first push counted double, pushing with all you had was as good as any plan (3.9 of 4.0 health); now it loses 0.4 where a plan gains 3.5.
- **The shapes, in the Thief** (`src/game/shape7.js`): once in the movement, when the stolen move is torn back, the light goes out and three paper shapes stand in the window, the door and on the stairs. First it hides in one of them and you have two cuts; then you hide and it has them. Every place has a number, 2 the window, 3 the door, 5 the stairs. The right shape cut: its number to whoever hid. Paper cut: that place is gone, and whoever hides may step over into the other one that is left; if it does, you hear a step. Not found after two cuts, whoever hid comes out and does the number of the place to the other one. What it shows (where it will hide, where it will cut) is true five times in ten at the first cut and seven at the second. It plays the numbers and learns nothing from it. It cannot come before the third turn. The adaptive bot wins the Thief 76.5% with the shapes and 75.9% without, in 6.0 turns instead of 7.0.
- A Feint-led opening lowers the Altar's honesty to 0.30. Show Me My Rival has 18 health when it brings back the Storm, 14, 15 or 16 with the Toll, the Wager or the Late Mirror (`RETURNS`).
- `tools/balance7.js` plays only the seventh fight, from arrivals it caches (240 a bot; 900 fights a bot are played from them): `--cache <file>`, `--only own,form,wheel,lead`, `--bots`, `--set`. The tables below are its own. `cover` is a bot that only plays moves that cannot lose; it is there to see that this does not pay.

Exchanges of the movements won, p10 / p50 / p90 (`balance7 --only own --n 400`), and how often the bell of the Toll fell:

| Movement | adaptive | planner | mixer |
|---|---|---|---|
| 1 The Altar | 4 / 6 / 11 | 4 / 6 / 11 | 4 / 8 / 13 |
| 2 The Storm | 4 / 7 / 12 | 3 / 7 / 12 | 5 / 10 / 16 |
| 3 The Thief | 4 / 6 / 9 | 3 / 5 / 9 | 3 / 7 / 11 |
| 4 Show Me My Rival | 5 / 8 / 12 | 5 / 8 / 13 | 5 / 8 / 14 |
| 5 The Toll | 3 / 5 / 9, bell 98% | 3 / 6 / 10, bell 95% | 4 / 7 / 11, bell 87% |
| 6 The Wager | 3 / 6 / 10 | 3 / 6 / 9 | 4 / 7 / 11 |
| 7 The Late Mirror | 3 / 6 / 11 | 3 / 6 / 10 | 4 / 7 / 12 |
| 8 The Six | 6 / 8 / 11 | 5 / 8 / 11 | 6 / 8 / 11 |

Health when each movement starts, mean (p10 / p50 / p90). Nothing gives it back but the Guard finisher:

| Place | planner | adaptive | mixer |
|---|---|---|---|
| 1 | 19.4 (16/17/26) | 19.4 (16/18/25) | 18.2 (16/16/25) |
| 2 | 15.9 (8/16/24) | 15.5 (7/16/23) | 12.6 (4/13/22) |
| 3 | 13.1 (5/13/21) | 12.6 (5/12/21) | 9.9 (1/9/19) |
| 4 | 11.3 (4/11/19) | 10.4 (2/10/19) | 8.1 (1/6/17) |

- **One exchange** takes 0 from the adaptive bot in 61% of them, 1 in 17%, 2 in 10%, 3 in 6%, 4 in 3%, 5 in 2%, 6 in 1%, never more.
- **Balance** ends 12% of its movements. He is held up by his debt (`OWED`) in 7%; most often in the Toll and the Storm.
- **Habits:** it sees 5.0 in a fight, 3.0 get a name, and it wins 2.9 exchanges through them; the mixer, which does not look, 1.2.
- **The three finishers,** the same one after every movement (planner / reader / adaptive): cut deep 60 / 51 / 45, catch your breath 60 / 57 / 46, take his balance 56 / 53 / 42. One standard error is about 3.
- **The sign that comes with a lie** (`--set A.WATCH=1`: the bot reads `R.Forge.slip`): planner 72, reader 70, adaptive 59.

The wheels, forms, leads and finishers below were measured before the Storm had 14 health, before the Six and before the sim played the held blow; read them against each other, not against the tables above.

| Fight won %, by wheel | planner | reader | adaptive | mixer |
|---|---|---|---|---|
| as the run made it | 57 | 56 | 47 | 10 |
| SSSSSS | 58 | 52 | 42 | 12 |
| GGGGGG | 64 | 57 | 50 | 11 |
| FFFFFF | 62 | 58 | 47 | 10 |
| BBBBBB | 66 | 63 | 55 | 12 |
| SGFSGF | 60 | 54 | 43 | 9 |
| SSSSGF | 60 | 56 | 50 | 10 |
| BBSSGF | 62 | 58 | 48 | 12 |

By form the adaptive bot wins 40% (2,3) to 57% (5,6), the reader 47% (3,7) to 62% (2,6); by lead every bot stays within 4 points.

## 8d. Noise baseline of the seventh fight

`node tools/sim.js --seeds 8 --runs 400 --unlocks all --no-combos --no-timing --bot <name>`, seed 1, one bot at a time. W = runs won, A = runs that reached duel 7.

- **Chain SD** is the spread of win given arrival across the 8 chains. **SE** is the binomial √(p(1 − p) / A), as the sim prints it.
- **Acceptance bands** for later balance changes are max(3, 2 × chain SD) points around these values. The bands stay on the chain SD (owner, 2026-11-16): runs in one chain share a learning Rival and are not independent. Compare 400-run chains with 400-run chains only.
- A chain counts only with 30 or more arrivals, a chain SD needs 6 counted chains, a pooled value needs 100 or more arrivals (`SAMPLE` in `tools/sim.js`).

| Bot | W/A | win given arrival % | chain SD | SE | band | run win % | before the longer movements |
|---|---|---|---|---|---|---|---|
| planner | 707/1373 | 51.5 | 2.82 | 1.35 | 5.6 | 22.1 | 72.9 |
| reader | 601/1312 | 45.8 | 2.30 | 1.38 | 4.6 | 18.8 | 67.8 |
| adaptive | 502/1356 | 37.0 | 3.46 | 1.31 | 6.9 | 15.7 | 56.5 |
| mixer | 48/458 | 10.5 | 4.05 | 1.43 | 8.1 | 1.5 | 47.5 |
| uniform | 17/335 | 5.1 | 2.09 | 1.20 | 4.2 | 0.5 | 33.1 |
| habit | 16/653 | 2.5 | 2.24 | 0.61 | 4.5 | 0.5 | 16.8 |

By position, adaptive bot (turns = p10 / p50 / p90; truth = honest share of shown stances):

| Position | arrive | win % | turns | clash % | 7+ hit % | Rupture % | truth % |
|---|---|---|---|---|---|---|---|
| 1 The Altar or the Six | 1356 | 92.8 | 4 / 8 / 11 | 28.3 | 0 | 11.0 | 39.7 |
| 2 first middle one | 1258 | 82.9 | 3 / 7 / 11 | 28.8 | 0 | 6.0 | 42.1 |
| 3 second middle one | 1043 | 76.0 | 3 / 6 / 10 | 28.5 | 0 | 5.4 | 43.0 |
| 4 Show Me My Rival | 793 | 63.3 | 4 / 8 / 12 | 27.3 | 0 | 6.2 | 40.6 |

- A won seventh fight takes 27 exchanges in the middle case, 20 at the 10th percentile, 39 at the 95th.
- **Target not met: a player who does not look.** 15 to 25% was asked for bots that ignore everything; the mixer wins 10% and the uniform bot 4%. Twice as many exchanges and no healing let skill decide more. Putting everyone back on 7 health at the start of each movement was tried: mixer 15, uniform 9, but the planner and the reader 62, and the wound no longer counts.

## 9. About the sim

- `node tools/sim.js [--runs N] [--seeds K] [--seed S] [--bot a,b] [--quick] [--jobs J] [--unlocks natural|all] [--no-combos] [--combos] [--no-boons] [--set key=value] [--no-timing] [--json] [--label text] [--trace]`. `--no-timing` drops everything machine-dependent, so the output is byte-identical across runs and `--jobs` values; `--json` prints one canonical JSON document (sorted keys, raw counts per face, bot, duel and final-duel phase, no timing); `--set boss=all` is kept from the days of four faces: there is one now. About 100 to 150 runs per second per worker, 1,300 per second on 11 workers.
- `--set` overrides constants for a sweep without editing files, for example `--set maxhp=24 --set heal=7 --set hp=6,7,8,8,9,10,9 --set K.TAU_BASE=1.5`. `--label` appends the headline to `tools/out/balance_log.md` (local-only, not in the repo; release work never passes `--label`).
- Bots are never handed the sealed commit. Info boons reach them only through the values the scene draws. The mixer and uniform bots use only the Coin of Fools; the adaptive bot uses every active.
- The tutorial is skipped, runs are spaced 10 minutes apart, and unlocks arrive naturally unless `--unlocks all`.
- Bot relic choice is a fixed favourite with 15% exploration. Draft choice is a soft preference by move share (simple bots) or by tag synergy and counter-drafting the Rival's pick (adaptive).
- The adaptive bot was checked for sensitivity before 2.0: changing its best-response share, temperature or memory weighting moved it by about 4 points.
- **The bots do not choose doors or plan which Rival they make.** The sim takes the first of the two doors every time. It ends each fight with the least scarred blow that is not the last one, never by letting it bleed. It counts the rooms fought in (`meta.rooms`) as the scene does, so each run opens with rooms never seen, and a recorded run holds its finishing blows. No bot looks at the manner's card, but the value of an exchange that it is shown includes the Knowing, Hungry, Restless and Immaculate manners.
- `reader` is the adaptive bot that also reasons from what the seventh fight gives away (its law and the shown stances). `planner` is the reader that also looks one exchange ahead there.

## Which movements the seventh fight has

`R.Run.AXIS` compares a run with a usual one, so it goes stale when fights 1 to 6 change. It had: the Late Mirror came in 65 to 85% of seventh fights and the Thief in 2 to 20%, by bot. Measured again on 24 December (`--quick`, seven bots; the "form" line of the sim), every movement now comes in 16 to 58%. `FORM_AGAIN` makes the two movements of the last seventh fight quieter in the next, `FORM_PRIOR` those of the fight before it, and neither pair can come back at once.

## Six stages in the mixed fight (24 December)

Whole seventh fights of real runs (3 chains x 320 runs a bot, all unlocks, one standard error 3 points). Before: five stages, `MIX_REST` 1 and 2.

| | adaptive wins | reader wins | exchanges in a won fight |
|---|---:|---:|---:|
| five stages | 31% | 33% | 36 |
| six stages, things left behind, a tie against a marked lie costs 2 | 27% | 32% | 42 |

With the new last stage and at least 5 exchanges a place (500 runs a chain): adaptive 27%, reader 29%, 48 exchanges in a won fight, 10 to 23 of them in the last stage; about half of those who reach it win it. That took `MIX_REST` 9, 9, 9, 8, 8 and `MIX_HP` 1.15 to 1.35.

Before that `MIX_REST` was 4, then 5 health before each stage, and his hits gain 1 only from stage 4 on. With the old rest of 1 and 2 the longer fight fell to 7% and 18%. The mixer wins none in either.

## Seven middle places, and danger between the stages (24 December, evening)

Players came out of every stage nearly whole: 9 health came back by itself before each, and BREATHE gave 4 more. Since then 2 come back (`MIX_REST`), BREATHE gives 10 at the most and 6 or less late in a fight (`R.Run.breath`), CUT DEEP takes 5 and SHAKE IT 4. The adaptive bot spends 45 to 55% of its turns in stages 2 to 6 under half its health (28 to 38% before). To pay for it his hits gain 1 only in stage 5 (`MIX_HIT`). A tie costs 2 also where one of his moves is shut, because the answer to the other two can only win or tie.

| 3 chains x 900 runs, one standard error 2 points | adaptive | reader | exchanges in a won fight |
|---|---:|---:|---:|
| five middle places | 26% | 30% | 47 |
| seven, before this change | 24% | 30% | 51 |
| now | 23% | 30% | 48 |

**The bot that obeys the screen** (`lines` in `tools/sim.js`): it answers the gold habit line, the law of a string and the sign of a lie, else it beats the stance, and breathes when it is hurt. On a build where eight of ten fights of fresh players were won it won 18% and `reader` 29%, so its number is a scale, not a forecast: people do far better than any bot. Now it wins about 15%.
