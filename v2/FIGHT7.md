# Fight 7 in 2.0: how it is put together, and what a form or a room hands in

Code: `v2/src/fights/_seven.rule.js` (`R.Seven`, pure). Test: `node v2/tools/test_seven.js`. Whole fights by bots: `node v2/tools/lab_seven.js`.
The Cruel: rule and form `v2/src/fights/cruel.rule.js`, screen `v2/src/fights/cruel.js`, test `node v2/tools/test_cruel.js`, bots `node v2/tools/lab_cruel.js`, stills `node v2/tools/film_cruel.js <dir>`. The unmasking all forms share: `R.Unmask.play` in `v2/src/fights/_unmask.js`; the body under every mask: `R.Under` in `v2/src/art/under.js` (stills: `node v2/tools/render_under.js`).
Design text for Frank: https://claude.ai/artifact/PD7jHqAp3YV9smZjF7b8ja . This file is the contract for builders and adds to `INTERFACES.md`.

## The plan

`R.Seven.of(['S','S','S','S','G','S'])` takes the six endings of fights 1 to 6 (`'S'` a kill, `'G'` a mercy, `'F'` a betrayal) and returns

```
{ form:'hunt'|'duel'|'liar'|'cruel', kind:'S'|'G'|'F', pure, steps, slips, endings, echo:{S,G,F},
  stages:[ { n, room, ending, kind:'form'|'slip'|'last'|'beyond', step, place, faded } ] }
```

1. The form is what was done most (hunt for kills, duel for mercies, liar for betrayals). Tied kinds: the later one wins. The Cruel: never spared, at least two kills and two betrayals.
2. Stages 1 to 5 follow fights 1 to 5. An ending of the form's kind is a stage of the form, one `step` harder each time. Any other ending is a slip: that room's own sentence.
3. At most three slips. If more endings differ, the oldest fade and are fought as the form (`faded`).
4. Stage 6 (`last`) is always the form at its highest step. A sixth ending of another kind only sets `place`.
5. Six endings of one kind: no slips and a seventh stage (`beyond`). In a pure duel it stays shut if the player cut him at one of his falls (`run.duelCuts`).

Over all 729 orders: hunt 218, duel 243, liar 218, Cruel 50. A form is asked for 3 or 4 steps in most orders, 6 (and the seventh) only in a pure run, the Cruel for 5 at most.

## What a form hands in

```
R.Seven.form('duel', { steps: [
  { sentence:'duel.1', room:{...}, cfg:{...}, hpR:14, sloppy:0, depth:3, fight:'duel1' },   // step 1
  ...                                                                                        // up to step 6, a pure form a 7th
] });
```
- `sentence` is an id registered with `R.Rule.sentence`. One form, one sentence in words; the steps make it harder through `room` and `cfg`, never by adding a second sentence.
- **A stage may change one thing about the form's rule, said in one short line.** Players of the duel and the hunt scored "stages feel different" 2 to 3 of 10 when a form had one sentence for all stages. So a step may carry `line:'TONIGHT HE THROWS IT BACK AT ONCE'` (capitals, one line of 28 letters, two at most) and make it true through `room` or `cfg` alone. The frame shows the form's sentence once in a fight 7 and the step's line at the start of that stage, every time. The line must be a fact for the whole stage. No second system: one number or one switch of the same rule.
- A form may also give `won(sc, over)` and `lost(sc, over)`, generators the frame plays after every won or lost stage of the form (the duel's are `R.Duel.won` and `R.Duel.lost`).
- `fight` is the id given to `R.Fights.add` for the screen side (place, intro, `on`, outro).
- `hpR`, `sloppy`, `depth` are optional. Left out: his health by stage is `R.Seven.TUNE.HPR` = 14, 16, 18, 20, 22, 24, 26 and he never plays sloppily.
- A step that is missing falls back to the highest step that exists, then to the shared rule alone, so the whole fight can be played from the first day.

A form with a secret that runs through the whole fight (the liar's one lie) adds hooks to the same call: `begin(plan, rng) -> state` (plain JSON, saved with the run), `arm(st, state) -> st` before each stage, `after(state, F)` after each stage or fall, `choose(F, rng, opts)` for his choice and `view(F)` for everything the player's side may see. Fight 7 calls them as `R.Seven.begin / stage(plan, n, carry, state) / after / choose / view`.

`_seven.rule.js` loads first in `fights/`, so a form or a room can register in its own rule file.

On the screen (`v2/src/fights/seven.js`, the fight `'seven'`, opened alone with `?fight=seven&endings=SSSSGS&stage=5`) a stage borrows place, music, `draw`, `on` and `update` from the fight named in `fight`.

## What a room hands in

```
R.Seven.slip('feast', { sentence:'feast', room:{...}, cfg:{...}, hpR, fight:'feast7' });
```
The same sentence as an hour earlier, word for word, at fight 7's numbers. The room's own break at two thirds does not replay. The Blood Moon never returns as a slip; the Kiln, the Wake and the Feast return in 354 of 729 orders each, the Bell Tower in 336, the Nave in 282.

## A stage

```
st = R.Seven.stage(plan, n, carry)     // carry: { hp, max, marks, tears } of the player now
F  = R.Rule.newFight(st.opts)          // st.sloppy, st.depth for R.Mind; st.fight for the screen; st.stage; st.missing
carry = R.Seven.rest(F)                // the stage is won
a = R.Seven.again(entry, falls)        // the player fell: a.carry (what he gets up with), a.pages, a.short, a.lifted
```
- Every stage is a checkpoint. You get up where the stage began.
- Every stage starts at full health. Getting up mends the tears of the lost try; a won stage mends one tear (rule sheet v7). Marks stay.
- A fall never makes the stage you fell in harder. It is paid later: each fall gives him 1 more health in every later stage, 3 at most from falls inside fight 7, beside 3 at most from the deaths of fights 1 to 6, which fight 7 reads from `R.Game.run.deaths` (rule sheet v8; `carry.deaths`, `carry.before`; pass the old carry to `R.Seven.rest(F, entry)`).
- He keeps what he learned: `a.pages` (one page a fall, two a stage at most) is for the book. `a.short` says his finishing blow has been seen in full in this stage and plays as a cut.
- In the last stage (and the seventh) his blows carry the six endings: every second ending of a kind, rounded up, adds 1 to both of his blows of that kind (`slots[].bonus`, so it shows in the weight on his blows). His hand stays two of each.

## Numbers (bots on the real rule, shared rule alone in every stage, 30 fights a line)

| Player | Falls in one fight 7 | Exchanges |
| --- | --- | --- |
| Random buttons | 8 to 10 | 160 to 180 |
| Plans 3 blows ahead | 4 to 5 (pure run 5.5) | 110 to 145 |
| Plans 4 blows ahead | 3.5 to 4 | 100 to 115 |

With the forms joined and the death rule of sheet v7 (16 fights a line, planner 3 ahead): Cruel SFSSFS 3.7 falls in 88 exchanges, duel GGSGFG 4.6 in 130, liar FFGFSF 6.3 in 137, pure duel GGGGGG 9.9 in 223.

Target for a form's step, so that these hold with the sentence on: a player who plans 3 blows ahead wins a step about 2 times in 3 early and 1 in 2 at the last stage. Check with `node v2/tools/lab_seven.js endings=GGGGFG only=1 n=100`.

What failed, so nobody tries it again:
- His hand made of the six endings themselves (six Strikes, five and one, three and three): a hand that lacks a kind is solved, perfect play wins every time.
- One point of echo for every ending: the last stage is won 3 times in 10 by a planner and a pure run costs 11 falls.
- Carrying health and tears from stage to stage with a small rest: 13 to 34 falls, because he starts each stage whole and you do not.
- `hunt.steps` at his health 14 and no sloppiness: a planner wins 7 to 13 in 100. It needs its own numbers before it can be a stage.

## A form with fewer stages of its own

A form may say how many stages of its own it has: `R.Seven.form('duel', { count: 4, steps: [four steps], ... })`.
Then a pure run is those four stages and nothing beyond. Every returning room still comes back as a stage of its own
between them (three at most), so a run has 4 to 6 stages (with three returning rooms the form plays its first, its last and one between; `skip: [2]` says stage 2 goes first): `GGSGFG` is duel 1, duel 2, Kiln, duel 3, Feast, duel 4.
The form's first stage is always played first among its own and its last stage is always the last of the fight.
Without `count` nothing changes: six stages, and a seventh beyond in a pure run.

## What the six endings do in the last stage

By default each second ending of a kind makes his blows of that kind hit 1 harder there, and a card says so. A form whose
blows do no damage says it its own way: `R.Seven.form('hunt', { echo: function (plan, out) { ...change out.opts.room...;
return ['BEING CAUGHT COSTS 3 MORE.']; } })`. The lines returned are the ones on the card, so they are true.

## What stays yours across the stages

A page you turned stays turned until fight 7 is over, also after a fall (`run.seven.mine`, `R.Book.keep`). A returning
room says why it is back: its name, then YOU KILLED / SPARED / BETRAYED HIM HERE.

## Every won stage pays

A won stage plays one scene before the next one begins. The frame passes `won = { n, of, size, form, step, room, ending, blow }`:
`n` of `of` stages, `size` 0..1 (0 the first stage, 1 the last), `blow` the kind that put him down. Use `size` so that every
scene is bigger than the one before it.

- A form draws its own: `R.Seven.form(id, { won: function* (sc, over, won) {...} })`, or as held drawings
  `R.Beats.moments.win_<form> = function (won) { return shots; }` (won also has W and H). `won` hook first, then the drawings,
  then the plain `R.Beats.moments.win`.
- A returning room closes with `R.Beats.moments.shut_<room>` (nave, tower, kiln, wake, feast), then the tear shuts.
- The last stage has the form's own last scene (`outro`), and that is the biggest of all.
- Drawings are full screen, 3 to 7 seconds, cues `break land ring cut hush`; a tap skips after a third. After it the place
  should show that it happened (your look can read `R.Game.run.seven.n`).

### What happens in them, in what order, how long (settled 25 Dec; the drawings are drafts until the look is judged)

Order at every won stage: the last blow lands, he goes to his knees (0.9 s), the scene, the tear shuts if it was a room,
one hard cut, the next stage. No card and no button in between.

| who | what happens | last blow S / G / F | seconds, first to last stage |
|---|---|---|---|
| Nave | a church stood on its face; your blow decides what its doors do | both open, the pews fall / they hold, it comes down on them / only his drops | 4 to 6 |
| Bell Tower | the bell is destroyed by its own sound | it splits like a nut / you stop the clapper and the bell swings round it / he rings it himself | 4 to 6 |
| Kiln | the fire goes dark, and the flames were his masks, cooling | one cut slides it apart / your shadow swallows the light / the fire leans after your empty blade | 4 to 6 |
| Wake | the boards of the wall are mourners; every head comes up at you, then the ground shuts over him | you cut the strap / you let him down yourself / he falls head first | 4 to 6.5 |
| Feast | every guest is him, and they go over in a row until the real one | you split the board from below / you hold the table and heave it off / you pull the cloth | 4 to 6 |
| a form | its own thread's scene (`won`, `win_<form>`) | must differ | 4 to 7, the last stage's own ending longest |

What each room leaves behind: a scar in the arena, one step further broken each time (places7 `broken`).
