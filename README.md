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

- **Same move = a clash.** No damage, but a tension pip lights. The next hit that lands deals +1 per pip. At three pips the duel is in *Deathblow*; clash again there and both fighters take 1, never below 1 HP (a *Rupture*).
- **The Rival always commits first.** Its sealed sigil drops before your buttons light up, and both sigils crack open at the same instant. Nothing you tap can change or read its choice.
- **Read the stance.** Before you pick, the Rival takes a stance that hints at its move, and the game names it for you. Early in a run the stance is honest. Later it lies, and it lies more the more you believe it.
- **A run is seven duels** with a bonfire between each. Your health is one pool for the whole run (26, with a small heal at each fire). At the bonfire the Rival drafts a boon *first*, you see what it took, then you pick one of three (four after a new blow, see the Forge below).
- **The seventh duel is made by the first six.** It has four movements, chosen by how you fought, and the Rival carries the six blows you killed it with (see below).
- Tap the small ledger button under the tension pips to read both fighters' boons mid-duel, and to toggle sound.

The first duel teaches all of this in under 30 seconds, with the Rival doing the teaching.

## How the Rival learns

- **An ensemble of habit trackers.** Thirteen small predictors each watch one thing: your overall favourite move, what you play after a given move or pair of moves, what you do after winning, losing or clashing, at low health, on the first turn of a duel, in response to its last move, at each tension level, with your guard broken, and how you respond to its stance. Each keeps decaying counts, so a habit you break fades within a couple of dozen turns.
- **The predictors compete.** Those that have recently predicted you well get more say (multiplicative weights). The result is a probability for each of your moves.
- **It plays the best response, sometimes.** With a probability that rises across the run (30% in duel 1, 100% by duel 7) it picks the move and stance with the best expected result against that prediction. Otherwise it plays a near-equilibrium random mix, so it is never perfectly predictable itself.
- **Stances are part of the model.** It tracks whether you counter the stance, mirror it or defy it, and lowers its honesty the more you trust it.
- **Everything persists** in `localStorage`: the model, your lifetime record, unlocks, settings, and the run in progress (including the Rival's sealed choice for the current turn, so reloading cannot reroll it).
- **The Dossier** shows what it has learned, in its own voice, with real numbers from the model. To win consistently you have to break the habits listed there.

## Balance

Measured by `tools/sim.js`: bot players, 8 chains of 400 sequential runs each, one persistent Rival per chain. The bots ignore the Forge: they always take the first door and do not plan their last blow. Full tables are in [BALANCE.md](BALANCE.md).

| Player | Run win rate |
|---|---|
| Always Guard | 0.0% |
| Fixed Strike → Guard → Feint cycle | 0.0% |
| Win-stay / lose-shift | 0.0% |
| Always trusts the stance | 0.0% |
| A realistic creature of habit | 2.2% |
| Uniform random | 2.6% |
| Equilibrium mixer (unpredictable, ignores stances) | 6.4% |
| Adaptive stance-reader | 23.2% |
| The same, and it reasons from the rules of the seventh fight | 28.2% |

These rules are harder than the targets the project set itself (30 to 45% for the mixer, 50 to 65% for the adaptive bot); that is an open decision. Fights last about nine turns; a winning run is about eighty.

## The Forge (why the next run is different)

The blow that ends a fight is the blow the Rival learns. Winning any of the first six fights leaves a scar on it for the rest of the run, and together the six decide which Rival waits in the seventh.

- **Scars.** A Strike, Guard or Feint scar takes 1 off that move, once per scar in each later fight. If it bled to death, a Blood scar closes one turn of bleeding instead.
- **A new blow pays.** End a fight with a different blow than the last one and the fire offers a fourth card.
- **Two doors.** From your second run on, the fires after fights 1 to 4 offer two rooms for the next fight and show what the Rival drafts behind each.
- **66 Rivals.** What you played and what you ended fights with give it a body, how you fought gives it a temper: The Smiling Butcher, The Patient Thief. The unlocks screen keeps the ones you made. (A known defect keeps one of the six tempers, Immaculate, from appearing in this build.)
- **It comes back.** Win the seventh fight, and the next Rival begins with the scar of your last blow. Reach the altar, and that Rival returns once in the fourth fight of your next run.

All the rules, with numbers, are in [FORGE.md](FORGE.md); the six rooms are in [ROOMS.md](ROOMS.md).

## The seventh fight

It is always the same duelist, and never quite the same fight: what you did in the first six decides it.

- **The wheel.** The six blows that ended the first six fights stand behind the Rival as blades. The top one is the blow it is adapted to: it halves the damage and strains nothing. Every exchange it loses turns the wheel (Strike one blade on, Feint two, Guard one back). A blow it has never died of hits harder, once; then it has learned it.
- **Posture.** Lost exchanges strain you both, a parry most of all. Break its posture and the movement ends, whatever health it has.
- **Four movements of seven.** The altar first and the still water last. Between them two of five, called up by your habits:

| Movement | What changes |
|---|---|
| **The Storm** | Three blows sealed at once, under a law you can reason from |
| **The Thief** | It takes the move you win with. Win it back and it burns |
| **The Toll** | A count to a bell. On the bell it shows nothing, and everything is doubled |
| **The Wager** | It bets, openly, that you will repeat yourself |
| **The Late Mirror** | Your previous move strikes again, one beat late |

- **The still water** shows you what it expects of you, and brings one of the middle rules back.
- **You choose how each movement ends,** and it remembers: next time that finisher is closed, and the last blow of all decides how it greets you.

Chance of winning the seventh fight once you reach it (8 chains of 400 runs per bot):

| Player | Wins |
|---|---|
| Adaptive stance-reader | 49% |
| The same, and it reasons from the rules of the fight | 59% |
| Equilibrium mixer | 38% |
| Uniform random | 24% |
| Creature of habit | 10% |

It still seals every move before your buttons light up. The rules in full are in [SEVENTH.md](SEVENTH.md).

## Design highlights

- **Fair by construction.** The sealed commit lives where the input code cannot reach it, and an automated test replays hundreds of mid-turn reloads to confirm the committed move never changes.
- **36 boons and 6 starting relics** across eight archetypes (riposte, tension, bleed, trickster, gambler, information, chaos, executioner), several of which reward playing unpredictably or punish repeating yourself.
- **Counter-drafting.** The Rival picks its boon to punish your most-used move and says why.
- **Meta-progression adds options, not stats:** new boons, relics, four alternate masks and two arena palettes, unlocked by feats (and by failures).
- **386 taunt lines** tagged by context, plus a dossier written in the Rival's hand.
- **Pixel art drawn in code.** A 32-colour palette, sprites stored as palette-indexed rows, fighters composited from parts into frame-by-frame animations, rendered at 180 px wide and integer-scaled with nearest-neighbour.
- **Procedural audio** through the Web Audio API: 26 sound effects and 7 music cues, including a boss theme that escalates for phase two.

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
| `node tools/check.js` | Fails if the build could make any external request, lacks the exact credit, names anything else or exceeds 1,000,000 bytes; `--docs` runs the same name check over every tracked `.md` file |
| `node tools/check_docs.js` | Checks the docs against the code: a FAIL line fails the gate, a WARN line is prose drift to fix |
| `node tools/test_brain.js` | Rival AI tests and learning benchmark |
| `node tools/test_combat.js` | Rules, all 42 boons/relics, and a 3,000-run smoke sim |
| `node tools/test_flow.js` | Plays 200 full runs through the real scenes with random reloads |
| `node tools/test_audio.js` | Audio graph tests against a mock Web Audio context |
| `node tools/test_scenes.js`, `node tools/check_text.js` | Menu scenes in a headless harness; every line of text, its length, wrap and variables |
| `node tools/test_rules.js`, `node tools/lint_pure.js` | Rule lint over every face and phase; purity lint for the modules the sim shares with the game |
| `node tools/test_forge.js`, `node tools/test_trials.js` | The Forge (scars, names, doors, old saves); the rules of the six rooms |
| `node tools/test_sim.js` | The balance sim's command line, determinism and JSON shape |
| `node tools/sim.js --seeds 8` | The balance sim |
| `node tools/sim_tables.js` | The noise baseline and per-phase tables in `BALANCE.md` §8d |
| `node tools/playtest/play.js selftest --quick` | The persona text client's self-test (see `tools/playtest/README.md`) |

**Ship rule.** Run `node tools/test_all.js` before every push, and `node tools/test_all.js --full` (about 5 minutes more) before a milestone push. It tests the last commit, not the working tree, and exits 0 only when no step fails; a known-open defect registered in `tools/known.json` shows as a KNOWN row instead of a FAIL. The gate is a habit: nothing runs it automatically, and a pre-push hook or CI is the owner's call. Each milestone ships on one yes from the owner. The one exception is Milestone 1's first two pushes, which go out ahead of the rest, each on its own and each on its own yes: first the gate with its tools, the credit fix and the docs pass, then the save fix, so the save fix is live before anything else changes the save. Each release is tagged in git so there is a fixed point to roll back to.

Source layout, module contract and design are in [INTERFACES.md](INTERFACES.md), [DESIGN.md](DESIGN.md), [ROOMS.md](ROOMS.md), [SEVENTH.md](SEVENTH.md), [FORGE.md](FORGE.md) and [PROGRESS.md](PROGRESS.md).

## Not yet verified on a real device

Built and tested in a desktop browser at phone sizes. Still to check on actual hardware: the iOS audio unlock and mute, haptics, notch and home-bar insets, pinch and double-tap zoom suppression in Safari, and frame rate on a mid-range phone. The audio mix has passed automated graph tests but has not been listened to.
