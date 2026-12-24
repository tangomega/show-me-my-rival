# Karma

How fights 1 to 6 are ended decides the seventh. Code: `src/game/karma.js` (pure; every number in `R.Karma.TUNE`), `src/game/altar.js` (the rules of the pure routes, `altar.soul`), `src/scenes/_karma.js` (the endings), `_soul7.js` (screens and finales), `_company.js` (the fires), `where.js` (the map), `src/text/karma.js` (every word).

## The three characters

| ending | character | next fight | cards at the fire |
|---|---|---|---|
| Strike | ruthless: don't stop | its Strikes +1 | EXE, BLD |
| Guard | merciful: let it live | your first 3 hits -1, but 3 won Guards make it yield | RIP, TEN |
| Feint | deceitful: say it is over | it lies more | TRK, CHA, INF |

There is no neutral button: neutral is what mixing gives. The challenge of a room is its own way of being won (`ways[0]`); a Rival that yielded counts too. Met: +2 max HP, and the stage that ending calls is fiercer.

## What each ending sets (`PIECE`)

| fight | piece of the seventh |
|---|---|
| 1 | how it opens: Strike the Six you killed, Guard he stands firm, Feint he lies at first |
| 2 | second stage: Strike the Toll, Guard the Wager, Feint the Late Mirror |
| 3 | what he brings |
| 4 | what you carry |
| 5 | third stage, as fight 2; the same ending twice: the Storm (Feint: the Thief) |
| 6 | the rule his last stage brings back |

729 combinations. `tools/test_karma.js` checks that no two make the same fight, so changing any one ending changes it. A mixed run's last stage begins with the recital: your six endings, in order.

## The pure routes (six of a kind)

No wheel, no habits, no rule of a place. Four stages each, a place and a body of their own (ART7.md, stages 8 to 10).

- **Ruthless.** Every hit in a row deals 1 more, his and yours. Every exchange you do not win costs a breath, a win gives one back, and without breath it costs 2 HP. The blow that has just hit you mostly comes again (`AGAIN`): answering it is the skill of the fight. In stages 3 and 4 he shows no stance after two hits in a row. There is no clock (DESIGN.md, ruling 20). **The row** (`src/game/red7.js`, once in each of stages 2 to 4): the second hit in a row, yours or his, does not land. It hangs over the one it was meant for, every exchange adds to it, and a win makes it yours. After four exchanges it falls on whoever is under it; before that you can let yours fall, or give way under his and take half. State: `duel.altar.red` and `reds`; the scene is `scene7_red.js` (your move picks one of three ways through each exchange), the screen `_red7.js`.
- **Merciful.** You give your word before he moves, then keep it or not. A kept word earns trust, double if it cost health. A broken one costs all trust and 2 HP, unless it spared him a hit. Full trust ends the stage. Killing him ends the route (`run.broke7`).
- **Deceitful.** Half of his stances or more are lies. One of the signs on his body never comes with a true one; a sign seen with the truth is crossed out. His first death in every stage is pretended, and then the signs change.

## What stays

The fires show whom you spared and whom you did not. `R.Forge.landing` puts every finished run on a map of 28 places between the three corners; corners stay dark until reached. A finished pure route is remembered in the next run (`run.after`), and after a ruthless one the last merciful stage wants more trust (`STAIN`).

## Balance

`node tools/sim_karma.js` (`--set` tries another number). Bots, not people; a good bot weighs everything on the screen, `first` ignores the rule of the route. 400 runs each, 24 HP on entry, one random card per fire:

| route | good | first |
|---|---|---|
| ruthless | 45% | 12% |
| merciful | 50% (34% without killing him) | 21% (1%) |
| deceitful | 42% (74% for one that weighs every sign seen so far exactly) | 7% |
| mixed (SGFSGF) | 42% | |
