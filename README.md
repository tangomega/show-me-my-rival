# Show Me My Rival

**Developed by tangoSHELL · 2026**

A turn-based, dark-fantasy roguelite duel in animated pixel art, made for a phone held upright. Every run you fight the same masked duelist. It remembers how you play, across every run you have ever started, and it tells you so.

The whole game is one self-contained file, `index.html`: code, pixel art and procedural audio are all inline. It makes no network requests and plays offline.

## How to play

Each turn you and the Rival secretly pick one of three moves.

| Move | Beats | Effect when it wins |
|---|---|---|
| **Strike** | Feint | 3 damage |
| **Guard** | Strike | 2 damage (a riposte) |
| **Feint** | Guard | 2 damage and a **guard break**: the loser cannot Guard next turn |

- **Same move = a clash.** No damage, but a tension pip lights. The next hit that lands deals +1 per pip. At three pips the duel is in *Deathblow*; clash again there and both fighters take 1, or neither does if one of them is at 1 HP (a *Rupture*).
- **The Rival always commits first.** Its sealed sigil drops before your buttons light up, and both sigils crack open at the same instant. Nothing you tap can change or read its choice.
- **Read the stance.** Before you pick, the Rival takes a stance that hints at its move, and the game names it for you. Early in a run the stance is honest. Later it lies, and it lies more the more you believe it.
- **A run is seven duels** with a bonfire between each. Your health is one pool for the whole run (26, with a small heal at each fire). When you win one of the first six you choose the blow that ends it. At the bonfire the Rival drafts a boon *first*, you see what it took, then you pick one of three; at the second and fourth fire one of them is a keystone, a rare card to build a run on. What the last blow changes there is under the Forge below.
- **The seventh duel is four fights in one**, and how you fought the first six decides what it is made of (see below).
- Tap the **?** under the tension pips, or the line of words under the health bars, to read the rules of this fight again, then both fighters' boons, and to toggle sound.

The first duel teaches all of this in under 30 seconds, with the Rival doing the teaching.

## How the Rival learns

- **An ensemble of habit trackers.** Thirteen small predictors each watch one thing: your overall favourite move, what you play after a given move or pair of moves, what you do after winning, losing or clashing, at low health, on the first turn of a duel, in response to its last move, at each tension level, with your guard broken, and how you respond to its stance. Each keeps decaying counts, so a habit you break fades within a couple of dozen turns.
- **The predictors compete.** Those that have recently predicted you well get more say (multiplicative weights). The result is a probability for each of your moves.
- **It plays the best response, sometimes.** With a probability that rises across the run (30% in duel 1, 72% by duel 6, 50 to 90% in the seventh) it picks the move and stance with the best expected result against that prediction. Otherwise it plays a near-equilibrium random mix, so it is never perfectly predictable itself.
- **Stances are part of the model.** It tracks whether you counter the stance, mirror it or defy it, and lowers its honesty the more you trust it.
- **Everything persists** in `localStorage`: the model, your lifetime record, unlocks, settings, and the run in progress (including the Rival's sealed choice for the current turn, so reloading cannot reroll it).
- **The Dossier** shows what it has learned, in its own voice, with real numbers from the model. To win consistently you have to break the habits listed there.

## Balance

Measured by `tools/sim.js`: bot players, 8 chains of 400 sequential runs each, one persistent Rival per chain. The bots always take the first door, and end each fight with the least scarred blow that is not the last one; they do not plan which Rival they make. Full tables are in [BALANCE.md](BALANCE.md).

| Player | Run win rate |
|---|---|
| Always Guard | 0.0% |
| Fixed Strike → Guard → Feint cycle | 0.0% |
| Win-stay / lose-shift | 0.1% |
| Always trusts the stance | 0.0% |
| A realistic creature of habit | 3.3% |
| Uniform random | 4.2% |
| Equilibrium mixer (unpredictable, ignores stances) | 8.1% |
| Adaptive stance-reader | 29.5% |
| The same, and it reasons from the rules of the seventh fight | 33.2% |
| The same, and it looks one exchange ahead there | 35.1% |

These rules are harder than the targets the project set itself (30 to 45% for the mixer, 50 to 65% for the adaptive bot); that is an open decision. Fights 1 to 6 last eight to eleven turns; a winning run is about seventy-five.

## The Forge (why the next run is different)

Win one of the first six fights and the Rival kneels. You choose the blow that ends it, and it learns that blow. Together the six decide which Rival waits in the seventh.

- **The last blow pays.** Strike: the fire offers a card more. Guard: you heal 6 more, or gain 2 maximum HP if you are nearly unhurt. Feint: the Rival takes no boon. The same blow as last time gives nothing.
- **Scars.** A Strike, Guard or Feint scar takes 1 off that move, once per scar in each later fight, but in the first six fights never off a hit with three pips or a big bonus from the room. If it bled to death you may leave it at that: no gain, but a Blood scar that only closes one turn of bleeding.
- **Manners.** From the third fight to the sixth it answers how you have fought: believe its stances and it punishes trust, rush and your second win in a row counts for less. A card tells you when this changes.
- **Nine rooms, two doors.** A run holds six rooms, each with its own rule. From your second run on, the fires after fights 2 and 4 offer two for the next fight, new ones first, and show what the Rival drafts behind each.
- **66 Rivals.** What you played and what you ended fights with give it a body, how you fought gives it a temper, and the sixth blow counts double: The Smiling Butcher, The Patient Thief. The unlocks screen keeps the ones you made.
- **It comes back.** Win the seventh fight, and the next Rival begins with the scar of your last blow. Win or lose, the Rival of your last run returns once in the fourth fight, with the scars you gave it. If you never get that far, it waits.

All the rules, with numbers, are in [FORGE.md](FORGE.md); the rooms are in [ROOMS.md](ROOMS.md).

## The dossier (what it wrote about you)

At the fires after fights 1, 3 and 5 (in your first run from the second on) the Rival lays out what it has noticed: two or three pages, each one real habit of yours, such as "when hurt: Guard". You burn one. It keeps the others and plays against them in fights 2 to 6. Do as a page says and it grows surer of it; do the one thing that beats its answer and your hit deals up to 3 more and the page is torn up. So you can teach it a lie, and cash it later. The dossier itself is a book of five leaves: you, your habits, the Rival, the map of endings, and the record. Rules and numbers: [DOSSIER.md](DOSSIER.md).

## The seventh fight

It is always the same duelist, but not the same fight. It has four movements out of seven: it begins at the altar, ends on still water, and the two in between are called up by your habits, never the same pair twice running. The six blows that ended the earlier fights stand behind it as the blades of a wheel, and it shrugs off the one on top. You can win each movement by blood or by breaking its posture, and you choose how to finish it.

| Movement | What it does |
|---|---|
| **The Altar** | always first; opens in the style of the move you leaned on |
| **The Storm** | three blows sealed at once, under a law you can reason about |
| **The Thief** | it takes a move off your screen until you win it back or clash |
| **The Toll** | a count to a bell; the exchange it falls on counts double |
| **The Wager** | it bets, for a rising stake, that you will repeat yourself |
| **The Late Mirror** | your last move strikes again, one beat late |
| **Show Me My Rival** | always last; you can see what it thinks you will do |

Chance of winning the seventh fight once you reach it (8 chains of 400 runs per bot, all unlocks): 57% for the adaptive stance-reader, 68% when it also reasons from the fight's rules, 47% for the equilibrium mixer, 33% for uniform random, 17% for the creature of habit. The rules are in [SEVENTH.md](SEVENTH.md).

Every blow is still sealed before your buttons light up.

## Design highlights

- **Fair by construction.** The sealed commit lives where the input code cannot reach it, and an automated test replays hundreds of mid-turn reloads to confirm the committed move never changes.
- **44 boons, eight of them keystones, and 6 starting relics** across eight archetypes (riposte, tension, bleed, trickster, gambler, information, chaos, executioner), several of which reward playing unpredictably or punish repeating yourself.
- **Counter-drafting.** The Rival picks its boon to punish your most-used move and says why.
- **Meta-progression adds options, not stats:** new boons, relics, four alternate masks and two arena palettes, unlocked by feats (and by failures).
- **About a thousand taunt lines** tagged by context, plus a dossier written in the Rival's hand.
- **Pixel art drawn in code.** A 32-colour palette, sprites stored as palette-indexed rows, fighters composited from parts into frame-by-frame animations, rendered at 180 px wide and integer-scaled with nearest-neighbour.
- **Procedural audio** through the Web Audio API: 85 sound effects and 23 music cues, one for each room and each movement of the seventh fight among them.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
node tools/serve.js
```

then visit http://localhost:4173 (use your browser's phone emulation for the intended layout).

## Put it on your phone with GitHub Pages

The code lives at https://github.com/tangomega/show-me-my-rival and is meant to be played at **https://tangomega.github.io/show-me-my-rival/** (on the phone, use "Add to Home Screen" for a full-screen icon).

To host your own copy:

1. Create a new **public** repository on github.com (no README, no licence) and push this folder's `main` branch to it.
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, folder `/ (root)` → Save.**
3. After a minute the game is at `https://YOUR-NAME.github.io/REPO-NAME/`.

## Develop

| Command | What it does |
|---|---|
| `node tools/build.js` | Inlines `src/` into `index.html` |
| `node tools/test_all.js` | The release gate: exports the last commit and runs on it the build and docs checks, the tests below (`test_flow` in its quick and corrupt-save passes), the text client's self-test and a short exact sim digest, in about 90 s on 12 threads; `--worktree` checks uncommitted work |
| `node tools/check.js` | Fails if the build could make any external request, lacks the exact credit, names anything else or exceeds 1,500,000 bytes (it warns above 1,400,000); `--docs` runs the same name check over every tracked `.md` file |
| `node tools/check_docs.js` | Checks the docs against the code: a FAIL line fails the gate, a WARN line is prose drift to fix |
| `node tools/test_brain.js` | Rival AI tests and learning benchmark |
| `node tools/test_combat.js` | Rules, all 50 boons/relics, and a 3,000-run smoke sim |
| `node tools/test_flow.js` | Plays 200 full runs through the real scenes, finishing blows and seventh fight included, with random reloads |
| `node tools/test_audio.js` | Audio graph tests against a mock Web Audio context |
| `node tools/test_scenes.js`, `node tools/check_text.js` | Menu scenes in a headless harness; every line of text, its length, wrap and variables |
| `node tools/test_rules.js`, `node tools/lint_pure.js` | Rule lint over the seventh fight's movements; purity lint for the modules the sim shares with the game |
| `node tools/test_forge.js`, `node tools/test_trials.js` | The Forge (scars, names, doors, old saves); the rules of the nine rooms |
| `node tools/test_sim.js` | The balance sim's command line, determinism and JSON shape |
| `node tools/sim.js --seeds 8` | The balance sim |
| `node tools/sim_tables.js` | The noise baseline and per-phase tables in `BALANCE.md` §8d |
| `node tools/playtest/play.js selftest --quick` | The persona text client's self-test (see `tools/playtest/README.md`) |

**Ship rule.** Run `node tools/test_all.js` before every push, and `node tools/test_all.js --full` (about 5 minutes more) before a milestone push. It tests the last commit, not the working tree, and exits 0 only when no step fails; a known-open defect registered in `tools/known.json` shows as a KNOWN row instead of a FAIL. The gate is a habit: nothing runs it automatically, and a pre-push hook or CI is the owner's call. Each milestone ships on one yes from the owner. The one exception is Milestone 1's first two pushes, which go out ahead of the rest, each on its own and each on its own yes: first the gate with its tools, the credit fix and the docs pass, then the save fix, so the save fix is live before anything else changes the save. Each release is tagged in git so there is a fixed point to roll back to.

Source layout, module contract and design are in [INTERFACES.md](INTERFACES.md), [DESIGN.md](DESIGN.md), [ROOMS.md](ROOMS.md), [SEVENTH.md](SEVENTH.md), [SEVENTH_PACING.md](SEVENTH_PACING.md), [FORGE.md](FORGE.md), [DOSSIER.md](DOSSIER.md) and [PROGRESS.md](PROGRESS.md).

## Not yet verified on a real device

Built and tested in a desktop browser at phone sizes. Still to check on actual hardware: the iOS audio unlock and mute, haptics, notch and home-bar insets, pinch and double-tap zoom suppression in Safari, and frame rate on a mid-range phone. The audio mix has passed automated graph tests but has not been listened to.
