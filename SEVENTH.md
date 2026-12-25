# The seventh fight (2.0)

What duel 7 is and how its modules talk, as built. It overrides `DESIGN.md` §12, rulings 3 and 13, and `INTERFACES.md` wherever they disagree about duel 7. Measured numbers: `BALANCE.md` §8c.

## 0. The bar

The owner's words: "something that could be analyzed, something very premium", "a very dynamic, emotionally pulling experience, not through story, but just through the action and choreography", "not just adding a single mechanic", and it must stay worth fighting after the first win. The reference is Isshin, the Sword Saint: a fight that keeps becoming a different fight, that rewards aggression, that you win by learning it. And, after Mahoraga: "everything you throw at it, it adapts to it"; "maybe everything in every run builds to the last fight".

So fights 1 to 6 build the seventh. The blows that ended them are the wheel he carries, how they were fought chooses which movements he plays, and what did most of the work decides how he opens.

### Feel: the held breath

No timers (ruling 20 stands: the owner decided no fight depends on a clock). The fight *looks* real-time. Exchanges chain into each other with no return to a neutral pose. When the player's window opens, the world does not stop: time slows to a crawl (`BREATH` 0.12) with both bodies mid-motion, cloaks and rain hanging, camera drifting in. A fast player gets one unbroken sword fight. A slow one gets a held breath. Either is safe.

## 1. Rules (pure: `src/game/altar.js`, `R.Altar`)

All of it lives on `duel.altar` (plain JSON). A duel without `duel.altar` behaves exactly as before. Every number of the rules is in `R.Altar.TUNE`; health, exploit and honesty are in `R.Run.MOVEMENTS`. Every rule sits inside the resolve, so the payoff matrix and the AI price it.

### Four of eight movements
A fight is `run.form7 = [O, A, B, 4]`: an opening (the altar, 1, or the Six, 8), two middle movements, and the still water. `altar.act` is the movement id; `duel.phase` is the position 1..4.

| id | Movement | Health | Rule | Called up by | He cannot fall until (`OWED`) |
|---|---|---|---|---|---|
| 1 | The Altar | 11 | posture and the wheel | the opening of a first fight, then every other one | four exchanges |
| 2 | The Storm | 14 | three blows sealed at once, under a law | you answer the stance he shows | three blows of strings |
| 3 | The Thief | 11 | he takes the move you win with | one blow does most of the work | you tore a move back twice |
| 4 | Show Me My Rival (the still water) | 18 or less | what he expects of you is shown; a middle rule returns | always last | the rule that returned has happened (`OWED_4`) |
| 5 | The Toll | 12 | a count 2, 1, then the bell | quick fights that cost blood | the bell has fallen |
| 6 | The Wager | 11 | he bets that you repeat your last move | you repeat yourself, and he reads it | a bet was settled |
| 7 | The Late Mirror | 12 | your previous move strikes too, one beat late | you win with Feint, or never settle on one blow | three late blows |
| 11 | The Scale | 12 | a beam on a needle: Strike weighs 2, Guard 1, Feint 0, the heavier move sinks; in a tie the lower one sinks a step, but not off; three steps low and you fall, every fall 1 deeper than the last (up to 2). STAND or LEAP, LET GO or DRAG IT DOWN | an ending of fights 2 to 5 (KARMA.md) | somebody fell, or seven exchanges |
| 12 | The Page | 11 | every stroke of a move cuts 2 and nothing you own adds to it: played, it is rubbed out to 1, unplayed it grows to 3. The question of a hit with three: deeper, or close the last wound you took here | an ending of fights 2 to 5 | a hit with three strokes, or five exchanges |
| 8 | The Six | 6 (one per ghost) | the six Rivals of this run come back; none falls to the blow that ended it, the first time | opens every other fight, never the first | it does not hold: a break fells two |

**The choice** (`R.Run.build7`, once, when duel 7 starts; never recomputed). `scores7` measures each middle movement against the usual value and spread of its axis (`AXIS` in `src/game/run.js`), adds a small seeded jitter, and takes the two loudest. Never the pair of the last fight (`meta.altar.pair`). The order is seeded. The very first seventh fight always has the Thief third.

**The opening** (`OPENINGS` in `src/game/run.js`). `meta.altar.open` stores the last one, written when duel 7 starts, beside `pair`. The first fight opens at the altar; after that the opening is always the other one. A save without the field counts as the altar.

**The returning rule.** The still water examines one middle rule again (`altar.rule`): the Storm's strings if the fight had them, else the rule of the last middle movement that is not the Thief (his rule needs his hand). Strings pay a player who reasons, so with them he has 18 health; with the toll 14, with the wager 15, with the late mirror 16 (`R.Run.RETURNS`).

### Posture
Losing an exchange strains the loser by the winning move: Strike 1, Feint 2, Guard 3. **A clash strains you by 2 and him by 1**; inside a string it strains only you, by 2. Winning sheds 1 of your own. The player's posture is 8 in every movement; his is 6 at the altar, 9 in the still water and 7 elsewhere.
- *His* breaks: the movement ends at once, whatever health he has (`duel.over = 'p'`, `res.finish = 'poise'`).
- *Yours* breaks: 2 damage that cannot kill, strain back to 0 (`res.stagger`). Nothing else: no guard is broken. The scene says when a clash did it. Your strain follows you into the next movement unless you end this one with Guard.
- If both would break, his breaks first.
- **He cannot fall before the rule of the place has happened** (`altar.owed`, the last column above), neither by balance nor by blood: his strain stops one short, or he stays at 1 health, and the scene says so (`hold_poise`, `res.held`). So no movement ends before it has shown what it is.

### Blows
- What one exchange can take from the player is capped at 6 (`HIT_P`): blow, tension, edge, stake, bell, late blow and stagger together. His own cap stays 8. His winning blows have 1 less base damage than in fights 1 to 6 (`SOFT`, at least 1), because there are twice as many of them.
- **The buttons say it first.** `R.Altar.forecast(duel, tell, m, r)` is the exact outcome of a pair of moves, by the resolve itself. Each button prints the most you can lose with that move over all the moves he may still make, and is tagged when the rule adds something (`HALVED`, `ITS BEST +n`, `CLASH ENDS`, `IT HOLDS ON`). It never reads the seal.
- Nothing heals between movements but the Guard finisher (4). A player who reaches the altar with less than 16 health starts with 16 (`REST_P`). Max health above 26 is only ever room: what you bring is what you have.

### The habits (`R.Altar.habit`)
The one signal that never lies, until you have used it. He has six reflexes, in an order drawn per run (`R.Altar.habits(seed)`), one at a time:

| id | After | He |
|---|---|---|
| `cs` `cc` | a clash | repeats that move / plays what beats it |
| `rs` `rf` | his own hit | repeats it / feints |
| `pg` `pc` | your hit | guards / plays what beats your move |

- **He shows it before it is named.** The first time it happens the scene names it (event `habit`); from then on it stands on a line of its own and lights up in every turn in which it decides his blow. In such a turn it is true without exception, even when his stance says otherwise: the stance may still lie.
- **He adapts.** Beat him once through a named habit and he has noticed (`habit_saw`). The next time it would come (`R.Altar.wary`) the line says MAYBE, and two times in three (`HABIT_TURN`) he plays what beats the answer to it instead. After that he drops it either way (`habit_drop`), and the next one starts, unseen. Habits run on through all four movements.
- It rests inside strings, and when the move is not open to him. Then nothing is lit.
- Clashing or trading into it on purpose is a real plan, and it is spent by being used, so no rule of thumb solves the fight.

### What a place leaves behind (`R.Altar.left`, `src/scenes/scene7_left.js`)
Only in a mixed fight of six stages, from its third to its fifth: one thing of the place before comes along and holds on top of the rule of this one. Numbers: `TUNE.LEFT`. `node tools/play_left7.js --id N` plays it.
- **The Storm (2):** every tie brings lightning, both lose 1.
- **The Thief (3):** one of paper stands before him. The first blow you land only cuts it: no damage, twice the strain. In the last part of the finale it only takes half of it.
- **The Toll (5):** the bell counts on. Every third exchange all hits are doubled; the stance is shown as ever.
- **The Wager (6):** 3 health hang there. Whoever wins two exchanges running takes them.
- **The Late Mirror (7):** a pane with you in it. Your move of two turns ago comes again and wins or loses 1. It ends nobody.

**What the screen says he expects of you** (`mind`, or the Stolen Ledger) is worth something: `EYE` (0.45) of these turns he plays what beats that move, whatever else he had in mind, about every second time altogether.

**A stance marked as a lie** leaves one answer that wins or ties, so in a mixed fight that tie costs you 2 (`SIGN_TIE`, altar.sign, stored with his seal; down to the last health: nearly dead must not be the safest place), and 1 more for every time in a row that you gave it (`altar.safe`, `signTie`). Of the two moves such a lie leaves him, he plays the one that ties 42 to 80 times in 100 (`TIES`): more for every time you gave the safe answer, and two steps fewer as soon as you give another, so neither answer stays the sure one. **Ties in a row.** In a mixed fight every tie after the first in a row costs you 1 more, 2 from the third on (`TIE_ROW`), never your last health and never more than an exchange may take. **Bleeding** never takes his last health: the last blow is yours.

### The Scale and the Page (`src/game/weigh7.js`, `altar.tilt`, `altar.ink`, `altar.pick`)
Both ask one question now and then; nothing is sealed there, and the two buttons say all of what each answer does (`_pick7.js`).
- **The Scale.** It falls (4 damage): STAND, and the beam is level, or LEAP AFTER IT for 2 more and hang two steps low yourself. You fall (3 damage): LET GO, or DRAG IT DOWN: you lose 5, it loses 3. A fierce Scale takes 1 more from you. Left behind: whoever loses two exchanges running slides, and the next hit on that side takes 1 more.
- **The Page.** You win with three strokes while you are hurt: one lands, and the other two go INTO IT (2 more damage) or ONTO YOU (2 health). At full health all three land. Left behind: the last move each of you drew hits for 2 at most.
- KEEP the strokes for later was tried as the answer: a solver found it worse in every state.

### How long a stage lasts at least
In the first three exchanges of a middle stage (four on the Scale and the Page) no hit takes him under half his health or fills his bar, and nothing is said; when they are over and that has happened, he is caught (`early`, `altar.kept`). In a mixed fight of six stages he is caught once in every stage (`caught`, `altar.brink`, event `brink`): the first hit that would take him under a third of his health, or break his bar, in the first `LEAST` - `LAST` (4) exchanges or before the rule of the place has happened, stops there, and what was too much of it is lost. That is announced, and from then on every hit lands in full and any of them can end the stage. The same holds for the last stage: once in all of it, and in its last part he stands up at 1 health if he has not been caught before. A held blow can end a stage too, so none opens in those first exchanges unless he has been caught (`soon`). In the Toll a pass of the house in which you had nothing to choose never takes your last health, and an even last push brings the house down on both, half of it for each (nobody dies of it). The Wager's strings show his stance with other odds in every run, and in half of the runs his fourth string is not his habit.

### The last stage of a mixed fight (`altar.places`, `node tools/play_last7.js`)
1. **Six endings.** The replay (KARMA.md), without a stance: you have to remember. Beat an ending and its blade is yours, lose to it and it is his, tie and it breaks. One of every three (in your first seventh fight one of them all) comes TURNED: it plays what beats your answer to that ending, the line says so, and you have to answer that. One whose challenge was met is worth two. A blade adds `BLADE` (2) once, to the next hit of its own move (`altar.blades`, the small swords on the buttons); one that would cut nothing is kept. Beating a Strike takes 2, a Guard heals you 2, a Feint shakes him 3.
2. **The rule that returns**, for at least `MID` (3) exchanges, his health held above a third.
3. **Everything comes back** (`altar.all`), from half his health on: the things of all four places of this run, one more after every exchange, and all of them stay. Nothing in this part heals him, and in a mixed fight an old wound never takes your last health: a button decides it. All other rules rest. He cannot fall before the last is there. Breaking his balance takes 6 and never the last health, and so does every third Guard of a mostly merciful run: only a blow you land ends it.
   **The last question** (`src/game/weigh7.js`, `altar.pick` = `{ id: 4 }`). When he has been caught there and stands up again, you say how it goes on. ONE MORE BLOW: whoever wins an exchange next has won the fight, you or he (`altar.now`; ties go on). BREATHE: you get 6 health back and he 8, and the next hit on you loses 2 (`REST_P`, `REST_R`, `BLOCK`). Both stand up with their guard whole. For bots both answers win about as often; it depends on who is worse off.
4. **The sixfold blow** (`src/scenes/scene7_sixfold.js`): the six endings strike once more, then you choose how it ends.

### What it kept (`R.Lesson7`, `src/game/lesson7.js`)
Over a whole seventh fight it is counted what the player leans on: twelve patterns, nine of "after its Guard you Strike" (`GS`), and `tb`, `tc`, `tl`: you beat, copy or play below the stance it shows. When the fight is over, won or lost, the strongest one (at least 5 times, in half of its chances) goes to `meta.altar.lesson`; `'-'` means it looked and found none.

- **The next run's Rival has exactly one counter.** It names it in its first sentence. While the situation holds (its last move, or the stance on the screen), a white line says IT COUNTERS YOUR STRIKE NOW and that button says COUNTERED.
- **That move wins nothing then**, and a win with it costs 2 health (never the last of it). Every other move is worth what it always was, and its own table knows all this.
- **The first time it happens** a wall of 24 panes fills up over the fight, you in every one of them doing that move, and breaks when it hits you (`src/scenes/scene7_lesson.js`).
- **Do something else twice in that situation, won or not, and it forgets**, for the rest of the run.
- Not on the pure routes, inside a string, among the six or in the recital.

### The wheel of six blades
Six blades in the order he died, coloured by the blow that ended each of fights 1 to 6 (`R.Forge` scars; red Strike, blue Guard, violet Feint, dark Bleed). It is carried from movement to movement. **The top blade is the blow he is adapted to right now.**
- **He resists it:** winning with the top blow does half damage (rounded down, at least 1) and no strain.
- **He covers it:** a clash with the top blade's move costs you 1 health (`COVER`) and strains him not at all. A move that can only win or clash is not free.
- **It turns when he loses an exchange,** by the blow that landed: Strike 1 blade on, Feint 2 on, Guard 1 back. `wheel().next` says where each would stop, so an exchange is also a move toward or away from a good blade.
- **It learns:** a blow that is on no blade deals +1, once. It is then engraved over the top blade (before the wheel turns), and from there on he knows it.
- **Edge:** he has also learned to use your blows. When he wins with the top blade's move he deals extra damage by how many blades of that kind the wheel has: 1 with three to five, 2 with six.
- **Scars:** a one-sided wheel also gives him fortify at the start of every movement: 1 with five blades of one kind, 2 with six (bleeding counts here).
- **It hones you too** (`HAND`, `R.Altar.handOf`): three or more blades of one kind and you have learned that blow as well. Red: your Strike deals 1 more. Blue: a won Guard heals you 1. Violet: a won Feint strains him by 2 more, on the top blade too. Dark: he starts each movement 1 health down. The Forge says so when the third such scar is cut, and a wheel of 3 + 3 gives two.
- **A bleed blade on top:** bleeding does not hurt him that turn, blows are not halved and strain him not at all, and nothing counts as unlearned.

Six kills by one blow build a rival that blow cannot beat: harder for everyone, hopeless for nobody (`BALANCE.md` §8c).

### The Six
The altar stands empty. The six Rivals of this run come back in the order of the fights, one at a time, each in the coat, mask and manner of the room it died in (`run.scars`). **None of them falls to the blow that ended it, the first time.** His health is the number still standing.
- **A win fells one,** whatever the damage. With the blow it died of: `NO HIT`. Nothing falls, he takes 1 strain and you keep the pip. The button says so before you press it. It holds once: after that any blow fells this ghost (`bare`), and the line under the strip says so.
- **A ghost that bled out** falls to any blow, but cannot bleed.
- **Three damage or more** (`SWEEP`: tension, boons) carries into the next one and fells it too, unless the next died of that same blow.
- **Breaking the posture** they share (5) fells two, and the second may be one your blow cannot hurt.
- **The last falls alone.** No sweep or break takes it along with another.
- **A ghost that cuts you leaves.** It deals half damage (`SHADE`, rounded down, at least 1), its place in the strip shows a cut, it lends 1 health, 3 at most, to the next movement, and **the ghosts after it hit 2 harder** (`GRUDGE`; no blow takes more than `HIT_P`, 6). The last one stays until it falls.
- He knows which blow is useless: the payoff matrix prices it. The ghosts get harder one by one (`ramp`).
- Tension carries from ghost to ghost. There is no wheel yet, so no scars and no opening string: after an ending with Strike you start with 1 tension instead.
- His habits rest here, and nothing is owed.
- Each ghost stands in a body and colours of its own (`LOOK.body`, `LOOK.dye`), so the six are told apart by outline.
- When the last is down the Rival walks in and the six blades they left go to his back. This is where the wheel is armed. His bar is hidden until he has them. A tap hurries the entrances, the gathering and the way on.

### The Storm: strings
He seals three blows at once. You answer one at a time and see each result before the next. The law of the run (`run.law`) says what may be deduced:

| Law | Truth | Stances shown |
|---|---|---|
| `one_lie` | exactly one stance is a lie | all three |
| `one_truth` | exactly one stance is true | all three |
| `no_repeat` | no two blows alike | none |
| `echo` | the third repeats one of the first two, which differ | the first two, at normal honesty |

The third blow deals +1 to whoever loses it. One single exchange (three in the finale) separates strings. A guard broken inside a string opens when the string ends; nothing changes a sealed blow. A certain last blow is a designed opening, the reward for surviving the first two; it is this fight's answer to ruling 14. **A second tie in a row** (outside a string) brings lightning: both lose `BOLT` 2, you never your last, and he can fall by it. The first law is `one_lie`, each win earns the next in table order, and the same law is never drawn twice running when there is another.

### The Thief
On entry he takes your favourite move and holds it. You cannot play it, and he cannot play its answer, so both choose between two. Win any exchange, or clash (that wrenches it loose and costs him 2), and it comes back **burning**: the next win with that move deals +2 and ignores the top blade. After two free turns he takes the move you last won with, and a flame still on that move goes out. While his hand is full he sheds no strain, no guard can be broken, and boon seals are cleared, so there are always two legal moves each.

### The Toll
The count (2, 1) falls by one at each decided exchange; a clash holds it. At 0 the bell falls: he shows no stance, and damage and strain are doubled for both. Then it starts again from 2.

### The Wager
He openly bets that you will repeat your last move. The stake starts at 1 and grows by 1 (at most 3) each time you repeat and do not win. Lose with that move and you take the stake on top; win with another and he does; win with the same move and he takes it twice. Either way the stake returns to 1 (2 when the challenge of that fight was met). No bet stands on a move you cannot make.

### The Late Mirror
After each exchange your previous move also meets his blow. If it beats it he takes 1; if it loses to it you take 1 (never lethal to you). One clue stands under the picture: IT LEANS TO GUARD, the move his own best mix favours on this board (`R.Altar.lean`). He plays it 4 to 5 times in 10; when his stance says the same, 6 in 10.

### The open mind (the still water)
His actual prediction for the current blow is shown as three bars: `R.Altar.mind`, the very numbers his seal was drawn from. He plays against it with probability `exploit` (0.75 here), otherwise near equilibrium.

### How he opens (`run.lead7`)
By the blow that did most of the work in fights 1 to 6: **Strike**, the altar opens with a string; **Guard**, he has 1 fortify and 2 more posture; **Feint**, honesty 0.30 and the Painted Smile; **even**, he holds a copy of your boons.

### Finishers and the ending
Ending a movement is a choice. `R.Altar.finish(duel, move)` stores it, `R.Run.nextPhase(run, { finish })` applies it. No other healing exists, so the wound is carried. The screen shows the exact numbers of each.
- **S, cut deep:** his next movement starts with 5 less health.
- **G, catch your breath:** in a mixed fight 10 health (`BREATH_MIX`), 1 less for every stage behind you and 1 less for every time you have done it before, never under 2 (`R.Run.breath`); in a pure one 11 (`PHASE2_HEAL`), and your strain is gone. What it could not heal becomes a block: 1 for each 2 (`breathe`).
- **F, take his balance:** his next movement starts with strain 4.
- **Not twice:** the finisher used at each position is closed there in the next seventh fight (`meta.altar.fin`). At least two are always open. A missing choice counts as G if open, else S.

The last choice is the ending, and the next seventh fight remembers it (`meta.altar.end`, `run.memory7`): **S**, he comes back furious and the altar opens with a string; **G**, he bows, and his first stance is true; **F**, the bodies are swapped for the first movement (`run.swap`), and he fights the way the model says you fight (`mimic`).

### Telling the rules
Three cards at most open the fight: `balance`, `wheel`, and the one the first pick needs most. The others wait for their moment (`R.Run.tell`, `R.Altar.happened`), are shown while the player already holds the turn, one a turn, never as a wait, and once per fight (`run.told7`, so a reload does not repeat them).

### Fairness
Every blow is sealed before the first button lights, never changed, and saved with the run in `run.pending`; a reload plays the same blow. A string is sealed and saved whole. The scene draws from the public readers only (`wheel`, `known`, `mind`, `betOn`, `tolls`). The tests that hold this: `tools/test_flow.js` (sections `blind`, `sealtrace`, `parity`) for every movement, `tools/test_rules.js` (what the scenes read and write around the seal), and `tools/test_fight7.js` (whole fights in a real browser, reloaded and replayed by the sim).

## 2. Module API

```
duel.altar = {
  act: 1..8, rule: null|2|5|6|7,                  // movement id; the rule movement 4 brings back
  owed: int,                                      // times the rule must still happen before his posture can break
  habit: null | { ids: [id x6], i, seen: 0|1, hit: 0..1 },   // his reflexes: which one, was it named, how often you beat it
  poise: { p, r }, max: { p, r },                 // strain, and where posture breaks
  wheel: null | { spokes: ['S'|'G'|'F'|'B' x6], i },
  toll: null|0..2, bet: null|{ on: move|null, stake: 1..3 }, late: move|null,
  law: id|null, str: null | { beats: [{ move, tell, honest, pred, top, confidence, mode } x3], i: 0..2, law }, rest: int,
  stolen: move|null, grab: int, last: move|null, burn: move|null,   // the thief
  six: null | { blows: [x6], i: 0..5, past: [null|'f'|'c' x6] },   // the Six: 'f' felled, 'c' cut you and left. bare: 1 once the blow that ended this ghost has failed
  open: bool, first: 'S'|'G'|null, shut: move|null, fin: move|null
}
```

```
R.Altar.LAWS -> [{ id }]                       R.Altar.TUNE            R.Altar.SHOWN[law] -> [bool x3]
R.Altar.make(o) -> altar                       // o: { act, law, stolen, pP, rP, maxR, open, first, shut, wheel, late, rule, habit }
R.Altar.sane(altar) -> bool                    // can a stored one be played?
R.Altar.onTurn(duel) -> event[]                // called by R.Combat.beginTurn: the theft
R.Altar.stringDue(duel) -> bool                // a new string must be sealed now
R.Altar.seal(duel, brain, q) -> sealed         // q as for brain.commit. Seals a string if due. Returns this turn's blow plus { beat: null|0..2, shown: bool }
R.Altar.after(duel, res, extra)                // called inside the resolve; runs on clones too (payoff)
R.Altar.finishers(meta, duelOrPosition) -> { S, G, F }      R.Altar.finish(duel, m) -> the one that counts      R.Altar.choose(m, shut)
R.Altar.happened(when, duel, res) -> bool      // the moment of a waiting card
R.Altar.holds(altar, id) -> bool               // is the rule of movement id live here (there, or returned in the finale)?
```

Public readers, computed from what is on the screen only:

```
R.Altar.wheel(duel) -> { spokes, i, top, edge, next: { S, G, F }, never: [move], fresh: [move] } | null
R.Altar.known(duel) -> { law, i, n, tells: [move|null x3], shown: [bool x3], past: [{ move, honest }], sure: move|null, out: [move], bow }
                                               // out: the blows still possible now, from the law, the stances and the blows already played
R.Altar.mind(duel, sealed) -> { S, G, F } | null
R.Altar.habit(duel) -> { id, left, move|null } | null       // null until it has been named; move: what it makes him play this turn
R.Altar.forecast(duel, tell, m, r) -> { p, r, over, poise, held }   // the exact outcome of a pair; tell is what the screen shows. (Broken Pattern can add to r: it depends on his prediction)
R.Altar.handOf(wheel) -> [move|'B']                          // what the wheel honed in you
R.Altar.breathe(fighter, n) -> { heal, block }               // the Guard finisher, for the screen and the rules
R.Altar.six(duel) -> { blows, past, i, left, blow, no: move|null, last, lent, cuts } | null      // no: the blow that cannot fell this one yet
R.Altar.tolls(duel) -> bool                    R.Altar.betOn(duel) -> move|null
```

Result additions: `finish`, `stagger`, `held`, `poiseP`, `poiseR`, `beat` (0..2 or null), `heavy`, `resisted`, `unlearned`, `burned`, `edge`, `bet { on, stake, won }`, `doubled`, `habit` (the id that decided his blow), `late { move, result }`. Events: `poise`, `poise_break`, `hold_poise`, `heavy`, `edge`, `unlearned`, `learn`, `turn`, `burned`, `burn`, `steal`, `return`, `bet`, `toll`, `late`, `string_end`, `habit`, `habit_drop`, `none`, `six`, `lent`. `res.six = { from, to, hit, felled, broke, none, cut }`.

`brain.commit(q)` accepts `q.honest` (true/false) to fix the honesty of one blow. `brain.observe(ctx, tell, pm, rm, legalP?)`. On the run: `form7`, `wheel7`, `lead7`, `pair7`, `first7`, `law`, `memory7`, `swap`, `shut7`, `fin7`, `told7`, `open7`, `lent7`. In the meta: `meta.altar = { law, last, fin: { 1, 2, 3 }, end, seen, pair, pair2, open, tricks }` (`tricks`: which false moments were shown and in which seventh fight; `src/scenes/_false7.js`).

## 3. Presentation API

```
R.Art.arena7(g, act, t, cam, o)      // back layers of an act. cam: { x, y, z } world offset (px), o: { floorY, k (0..1 transition), souls:int, held:move, flash:0..1, top, bottom }
R.Art.arena7fg(g, act, t, cam, o)    // front layers (rain, foreground beams, ash)
R.Stage.create(o) -> st              // o: { S, L, play, fx, sfx, floatText }  see src/scenes/_stage7.js
```
World space: x grows right, the floor is y = floorY, the arena's centre is x = 90 at cam.x = 0. Worlds are about 480 px wide (x from -150 to 330).

`R.Art.arena7(g, id, ...)` and `R.Stage` take ids 1..7. `R.Stage` also serves duels 1 to 6 of the other build: `st.setArena({ back(g,t,cam,o), front(g,t,cam,o), style: 1..7, bounds:[x0,x1] })`.

The Six use the altar's arena (style 1) and live in `src/scenes/_six7.js`: `R.Six7.create({ S, st, run })` gives the ghosts' looks (`LOOK`) and entrances per room, the ring of those who wait, the blades in the floor and `gather`, where he takes them. It draws through two hooks of the stage: `st.aux = { step(dt, rdt), draw(g, layer, ...) }` (layer 0 behind the bodies, 1 the second body, 2 in front, 3 the impact frames) and `actor.paint`. The displayed count (`sixv` in `_altar.js`) changes only when the blow lands, so nothing tells the result early.
