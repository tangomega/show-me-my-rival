# SHOW ME MY RIVAL — progress

Developed by tangoSHELL · 2026

A new session can continue from this file plus `DESIGN.md` (what the game is; section 0 holds the lead's rulings that override the rest), `INTERFACES.md` (how modules talk) `BALANCE.md` (the numbers and how they were measured), and for 2.0 `ROOMS.md` (fights 1 to 6), `SEVENTH.md` (the seventh fight) and `FORGE.md` (what ties them together from run to run).

## How to build and run

- `node tools/build.js` writes the single-file game to `index.html`.
- `node tools/serve.js` serves the folder on http://localhost:4173 for local preview. `POST /shot/<name>` on that server saves a PNG to `tools/out/` (used to review frames).
- `node tools/check.js` verifies the build has no external requests, carries the exact credit, names nothing else and stays under 1,000,000 bytes (WARN above 900,000). `node tools/check.js --docs` runs the same name check over every tracked `.md` file; the code host the game is served from may be named there, never in the game.
- **Release gate:** `node tools/test_all.js` exports HEAD and runs the checks and tests below on it, plus a short sim digest cell (several minutes; it does not run the full balance sim, the sim tables or the art sheets). Run it before asking for any push, and with `--full` (about 5 minutes more) before a milestone push; `--worktree` checks uncommitted work; `--write-baseline` re-records `tools/baseline.json` and is only for a commit that changes behaviour on purpose. Known-open defects are registered in `tools/known.json`.
- Tests: `tools/test_brain.js`, `tools/test_combat.js`, `tools/test_flow.js` (`--quick` for a short pass; `FLOW_SECTIONS=corrupt node tools/test_flow.js 200 <seed>` for the full corrupt-save section), `tools/test_audio.js`, `tools/test_scenes.js`, `tools/check_text.js`, `tools/test_rules.js`, `tools/test_forge.js`, `tools/test_trials.js`, `tools/test_altar.js`, `tools/test_fight7.js` (whole seventh fights in Chromium, needs playwright, about a minute), `tools/test_sim.js`, `tools/lint_pure.js`, and the text client's `node tools/playtest/play.js selftest --quick`.
- Balance: `node tools/sim.js --seeds 8`; `--json` (implies `--no-timing`) prints raw counts per face, bot, duel and final-duel phase; `node tools/balance7.js` measures the seventh fight alone; `node tools/sim_tables.js` prints the noise baseline and per-phase tables. Never pass `--label`.
- Playtesting: `tools/playtest/` (see its README). Every scene-logic change is mirrored into `tools/playtest/play.js`; its self-test fails until it is.
- Art review sheets: `node tools/render_fighters.js`, `node tools/render_world.js` (write PNGs to `tools/out/`, which is git-ignored).

## Status

| Phase | State |
|---|---|
| 1. Design (`DESIGN.md`, `INTERFACES.md`) | done |
| 2. Core (engine, Rival AI, combat/run, duel scene, flow controller) | done |
| 3. Content and art (writing, audio, menus, fighter sprites, world/UI/icons) | done |
| 4. Balance sim and QA audit | done (`BALANCE.md`; QA fixes and patches applied) |
| 5. Polish | two passes done (see below) |
| 6. README, final build | done |
| 7. Deploy to GitHub Pages | done — live at https://tangomega.github.io/show-me-my-rival/, served from `main` / root of https://github.com/tangomega/show-me-my-rival. Pushing to `main` redeploys. |
| 8. Milestone 1, the truth pass | in progress: see the handoff below |

## Milestone 1 handoff (2026-11-16)

**Landed (live on `main`, 2026-11-16, each on its own owner yes and tagged in git):**
- P1.0, tag `m1-p1.0`, ending at `6055d4d`: P1.0's tools in seven commits (the release gate `tools/test_all.js` with `tools/known.json` and `tools/baseline.json`, the deterministic sim, `lint_pure`, the `check.js` size, credit and name lint, the fairness tests, the rule lint, the moved scene and text checks, the persona text client), then the exact credit in `src/shell.html` with the docs name check (`check.js --docs`), then the docs pass (`DESIGN.md` section 0 and rulings 14, 19 and 20, the fairness contract, `tools/check_docs.js`, `BALANCE.md` §8d), then a gate fix that runs `test_combat`, like `test_brain`, alone after the pool because of its wall-clock assertion, then the review fixes (exact-case credit check, no pointers into the unpublished plan). `index.html` changes only by the credit line.
- P1.1, tag `m1-p1.1`, stacked on the above: save train 0 (`ec07a73`), then this handoff. It makes the brain reload-exact and adds the stale-tab guard (a tab that finds itself stale reboots before it shows any Rival information it could not save: a stance, a resolve, a Keyhole glimpse), the high-water keys, parked runs, the unknown-face redraw, the old duel-7 rebuild and golden saves from three commits. The sim baseline is re-recorded under BASELINE CHANGED; the paired tables are in the `BALANCE.md` of that tag, §8e (headline run win moves by at most 2.3 points, 7+ hit duels by at most 0.24, lock stays at or under 0.02%, every final-duel figure that has a band inside it; combo 8's uplift moves from +12.3 to +16.2).
- **Never revert the live game past train 0** (the P1.1 commit). From there on, saves carry a generation key and `run.req`, and the brain is rounded on every write.

**Left:**
- Every later Milestone 1 push ships with the milestone, on one owner yes (O1), after `node tools/test_all.js --full`, and is tagged in git after it lands.
- Next train: P1.2, rules that lied. Its checkpoint needs six owner decisions (O5, O6, O8 to O11): the coin contract, the single read definition with its read_25 timing, how far The Hours may move, the dominance invariant in test_combat, The Reflection's health, and the Mirror Rule.

**Red:** nothing at either tag. Rows that print KNOWN now, each with its fixing push in `tools/known.json`:

| Known row | Fixed in |
|---|---|
| Liar's Coin stamps every final-duel phase | P1.2 |
| Fresh-profile plural and history lines | P1.3 |
| Pause-ending tap picks a move, pointer and key (two rows) | P1.6 |

The owner's Milestone 1 decisions and sign-offs are in the decisions log below.

## After ship

- **The Forge** (2.0): the reason to play again; it replaced the seven candles, which were removed with their stakes. The blow that ends each of fights 1 to 6 leaves a scar, the six make one of 66 named Rivals, a new blow earns a fourth card, two doors choose the next room, and the last Rival and the last winning blow carry into the next run. Rules in `src/game/forge.js` and `src/game/run.js`, text in `R.Text.forge`, drawing in `src/scenes/_forge.js`, everything explained in `FORGE.md`, numbers in `BALANCE.md` §8b, ruling 12 in `DESIGN.md`.
- **Open after the Forge:** the temper Immaculate cannot occur (`FORGE.md` §6); win rates of whole runs are far below the targets of ruling 1 (`BALANCE.md` §4).
- **The seventh fight** (2.0): four of seven movements, made by how fights 1 to 6 were fought; it replaced the four faces. The wheel of the six finishing blows that turns and learns, posture, the finishers, the rule that returns in the finale. Rules in `src/game/altar.js` and `src/game/run.js`, scene in `src/scenes/_altar.js` and `src/scenes/_stage7.js`, everything explained in `SEVENTH.md`, numbers in `BALANCE.md` §8c, ruling 13 in `DESIGN.md`.
- **The text client is broken since 2.0:** `tools/playtest/play.js` mirrors the scene of 1.x. It loads neither `trials.js` nor `altar.js` and crashes on `new`, so the `playtest` step of the gate fails until it is ported to the rooms and the seventh fight.
- **Open after the seventh fight** (both registered in `tools/known.json` until fixed): a manner redrawn after a reload is not saved (`manner-resume-unsaved`, `src/scenes/_trials.js`); a later movement rebuilt from an old-shape save plays the entrance of the whole fight again (`rebuilt-phase-intro`, `src/scenes/duel.js`). A page closed after a movement is won but before its finisher is chosen takes the default one without asking (`resume()` in `src/main.js`).

## Polish passes

1. Duel: the arena dims during the pre-reveal hold; move names pop in their colour when the sigils crack; fighters close the distance so blades meet; hit effects follow the fighters; the stance is named on screen; the guard-break banner sits clear of the sigils.
2. Flow: death goes straight into the next run; the death screen shows a run recap, the nearest locked unlock as a goal, and the mask watching; sound can be toggled mid-duel from the boon ledger; first-duel intro lines no longer assume a rest came first.

## Not verified

- Nothing has run on a real phone: iOS audio unlock, haptics, safe-area insets, Safari zoom suppression and frame rate are unchecked.
- The audio mix has only been tested against a mock audio graph; nobody has listened to it.
- Motion and timing were judged from still frames and code, not from watching the game at speed.
- The seventh fight was tuned against bots only. Whether a person reads the wheel, the laws and the returning rule at speed is untested.

## Ideas for another session

- Small extensions that keep the game simple: share your Rival as a code (the model is a few kilobytes), a date-seeded daily duel, letting the player show a stance too, a three-duel sprint run, titles the Rival gives you for how you play.

- Listen to the audio and remix; the clang, the boss lead and the phase-two theme were flagged as most in need of an ear.
- Art second pass: the Rival's Strike stance could be taller, its kneel is cramped, the bonfire bell and seated figures are serviceable rather than characterful.
- Balance: hits of 7+ land in 11 to 17% of fights (target 3%, `BALANCE.md` §4); a Rival holding `coiled_riposte` + `first_blood` + `deathblow_creed` + `resonance` spikes that; `no_encores` + `sealing_wax` together take away more than two thirds of a run's chances.
- Boon cards in the menus use a flat frame rather than the brass bevel the buttons have.
- Settings (beyond the sound toggle) are only reachable from the title.

## Decisions log

- **Owner decisions for Milestone 1 (2026-11-16).**
  - O1: one yes per milestone. Milestone 1's gate (P1.0) and save fix (P1.1) ship first, each on its own, so the save fix is live before anything else changes the save. Each release is tagged in git.
  - O2: section 0 of `DESIGN.md` keeps rulings 1-13 under their numbers, and 14-25 are reserved.
  - O3: the credit reads exactly "Developed by tangoSHELL · 2026" everywhere. `check.js` checks `index.html`; `check.js --docs` checks every tracked `.md`.
  - O18: no mandatory timers (ruling 20). O22: seeded or chosen tables earn nothing (ruling 19).
  - O28: the gate is a habit; there is no hook or CI.
  - Size: FAIL above 700,000 bytes, WARN above 650,000. `test_all --full` is opt-in day to day and required before a milestone push.
  - Signed off: the two pause-tap KNOWN rows until P1.6 (fixed since, rows removed); the exploit mode's 0.5% dominated-move tolerance (revisit after P1.2); The Reflection's dominated moves as INFO until P1.2; degeneracy bounds on final-duel phases only (duels 1-6 reported); ruling 19 names no section outside this repo; acceptance bands from the chain SD (`BALANCE.md` §8d).

- The game is titled **Show Me My Rival** (renamed by the owner from the working title "THE RIVAL"). The opponent is still "the Rival" in-fiction; the `RIVAL` code namespace and save key are unchanged.
- Source is split into `src/` plain scripts on one `globalThis.RIVAL` namespace; `tools/build.js` inlines them into `index.html`.
- Logic modules (`core/rng.js`, `ai/`, `game/`) are DOM-free so the sim and tests run the real game code.
- Player health is a run-long pool (26, heal 6 per bonfire) rather than 12 with near-full heals: with the smaller pool an unpredictable player could only reach a ~30% win rate if every Rival had 5 HP, which made duels two hits long.
- Rupture (a clash at three pips) no longer seals a move: the seal could trap a duel in an endless loop.
- Phase 2 has two rules (Embers, Called Shot); a third (Twin Stance) was cut for readability.
- The stance is named on screen. The skill is deciding whether to believe it, not parsing a sprite.
