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

| id | Movement | Health | Rule | Called up by | His posture holds until |
|---|---|---|---|---|---|
| 1 | The Altar | 6 | posture and the wheel | the opening of a first fight, then every other one | his third turn |
| 2 | The Storm | 8 | three blows sealed at once, under a law | you answer the stance he shows | one string has ended |
| 3 | The Thief | 8 | he takes the move you win with | one blow does most of the work | you tore the move back, or his third turn |
| 4 | Show Me My Rival (the still water) | 13, 10, 11 or 12 | what he expects of you is shown; tension never falls below 1; a middle rule returns | always last | the rule that returned has happened |
| 5 | The Toll | 6 | a count 3, 2, 1, then the bell | quick fights that cost blood | the bell has fallen |
| 6 | The Wager | 7 | he bets that you repeat your last move | you repeat yourself, and he reads it | a bet was settled |
| 7 | The Late Mirror | 9 | your previous move strikes too, one beat late | you win with Feint, or never settle on one blow | two late blows |
| 8 | The Six | 6 (one per ghost) | the six Rivals of this run come back; none falls to the blow that ended it | opens every other fight, never the first | it does not hold: a break fells two |

**The choice** (`R.Run.build7`, once, when duel 7 starts; never recomputed). `scores7` measures each middle movement against the usual value and spread of its axis (`AXIS` in `src/game/run.js`), adds a small seeded jitter, and takes the two loudest. Never the pair of the last fight (`meta.altar.pair`). The order is seeded. The very first seventh fight always has the Thief third.

**The opening** (`OPENINGS` in `src/game/run.js`). `meta.altar.open` stores the last one, written when duel 7 starts, beside `pair`. The first fight opens at the altar; after that the opening is always the other one. A save without the field counts as the altar.

**The returning rule.** The still water examines one middle rule again (`altar.rule`): the Storm's strings if the fight had them, else the rule of the last middle movement that is not the Thief (his rule needs his hand). Strings pay a player who reasons, so with them he has 13 health; with the toll 10, with the wager 11, with the late mirror 12 (`R.Run.RETURNS`).

### Posture
Losing an exchange strains the loser by the winning move: Strike 1, Feint 2, Guard 3. A clash strains both by 1; inside a string it strains only you, by 2. Winning sheds 1 of your own. The player's posture is 8 in every movement; his is 6 at the altar, 9 in the still water and 7 elsewhere.
- *His* breaks: the movement ends at once, whatever health he has (`duel.over = 'p'`, `res.finish = 'poise'`). It cannot break before the rule of the movement has happened (the last column above, `altar.owed`): until then his strain stops one short and the scene says so (`hold_poise`).
- *Yours* breaks: 3 damage that cannot kill, Guard broken next turn, strain back to 0 (`res.stagger`). Your strain follows you into the next movement unless you end this one with Guard.
- If both would break, his breaks first.

### The wheel of six blades
Six blades in the order he died, coloured by the blow that ended each of fights 1 to 6 (`R.Forge` scars; red Strike, blue Guard, violet Feint, dark Bleed). It is carried from movement to movement. **The top blade is the blow he is adapted to right now.**
- **He resists it:** winning with the top blow does half damage (rounded down, at least 1) and no strain.
- **It turns when he loses an exchange,** by the blow that landed: Strike 1 blade on, Feint 2 on, Guard 1 back. `wheel().next` says where each would stop, so an exchange is also a move toward or away from a good blade.
- **It learns:** a blow that is on no blade deals +1, once. It is then engraved over the top blade (before the wheel turns), and from there on he knows it.
- **Edge:** he has also learned to use your blows. When he wins with the top blade's move he deals extra damage by how many blades of that kind the wheel has: 1 with three or four, 2 with five, 3 with six.
- **Scars:** a one-sided wheel also gives him fortify at the start of every movement: 1 with five blades of one kind, 3 with six (bleeding counts here).
- **A bleed blade on top:** bleeding does not hurt him that turn, blows are not halved and strain him not at all, and nothing counts as unlearned.

Six kills by one blow build a rival that blow cannot beat: harder for everyone, hopeless for nobody (`BALANCE.md` §8c).

### The Six
The altar stands empty. The six Rivals of this run come back in the order of the fights, one at a time, each in the coat, mask and manner of the room it died in (`run.scars`). **None of them falls to the blow that ended it.** His health is the number still standing.
- **A win fells one,** whatever the damage. With the blow it died of: `NO HIT`. Nothing falls, he takes 1 strain and you keep the pip. The button says so before you press it.
- **A ghost that bled out** falls to any blow, but cannot bleed.
- **Four damage or more** (`SWEEP`: tension, boons) carries into the next one and fells it too, unless the next died of that same blow.
- **Breaking the posture** they share (8) fells two, and the second may be one your blow cannot hurt.
- **The last falls alone.** No sweep or break takes it along with another.
- **A ghost that cuts you leaves.** It deals half damage (rounded down, at least 1), its place in the strip shows a cut, and it lends 1 health, 3 at most, to the next movement. The last one stays until it falls.
- He knows which blow is useless: the payoff matrix prices it. The ghosts get harder one by one (`ramp`).
- Tension carries from ghost to ghost. There is no wheel yet, so no scars and no opening string: after an ending with Strike you start with 1 tension instead.
- When the last is down the Rival walks in and the six blades they left go to his back. This is where the wheel is armed. If the Thief is next, he cuts the false ending first and then gathers them.

### The Storm: strings
He seals three blows at once. You answer one at a time and see each result before the next. The law of the run (`run.law`) says what may be deduced:

| Law | Truth | Stances shown |
|---|---|---|
| `one_lie` | exactly one stance is a lie | all three |
| `one_truth` | exactly one stance is true | all three |
| `no_repeat` | no two blows alike | none |
| `echo` | the third repeats one of the first two, which differ | the first two, at normal honesty |

The third blow deals +1 to whoever loses it. Three single exchanges (two before the first string of the finale) separate strings. A guard broken inside a string opens when the string ends; nothing changes a sealed blow. A certain last blow is a designed opening, the reward for surviving the first two; it is this fight's answer to ruling 14. The first law is `one_lie`, each win earns the next in table order, and the same law is never drawn twice running when there is another.

### The Thief
On entry he takes your favourite move and holds it. You cannot play it, and he cannot play its answer, so both choose between two. Win any exchange, or clash (that wrenches it loose and costs him 2), and it comes back **burning**: the next win with that move deals +2 and ignores the top blade. After two free turns he takes the move you last won with, and a flame still on that move goes out. While his hand is full he sheds no strain, no guard can be broken, and boon seals are cleared, so there are always two legal moves each.

### The Toll
The count (3, 2, 1) falls by one at each decided exchange; a clash holds it. At 0 the bell falls: he shows no stance, and damage and strain are doubled for both. Then it starts again from 3.

### The Wager
He openly bets that you will repeat your last move. The stake starts at 1 and grows by 1 (at most 3) each time you do repeat. Lose with that move and you take the stake on top; win with another and he does, and the stake returns to 1. No bet stands on a move you cannot make.

### The Late Mirror
After each exchange your previous move also meets his blow. If it beats it he takes 1; if it loses to it you take 1 (never lethal to you).

### The open mind (the still water)
His actual prediction for the current blow is shown as three bars: `R.Altar.mind`, the very numbers his seal was drawn from. He plays against it with probability `exploit` (0.75 here), otherwise near equilibrium.

### How he opens (`run.lead7`)
By the blow that did most of the work in fights 1 to 6: **Strike**, the altar opens with a string; **Guard**, he has 1 fortify and 2 more posture; **Feint**, honesty 0.30 and the Painted Smile; **even**, he holds a copy of your boons.

### Finishers and the ending
Ending a movement is a choice. `R.Altar.finish(duel, move)` stores it, `R.Run.nextPhase(run, { finish })` applies it. Every ending gives back 7 health (`BREATH`).
- **S, cut deep:** his next movement starts with 2 less health.
- **G, catch your breath:** 9 more health (`PHASE2_HEAL`), and your strain is gone. With nothing more to heal: 1 fortify.
- **F, take his balance:** his next movement starts with strain 2.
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
  poise: { p, r }, max: { p, r },                 // strain, and where posture breaks
  wheel: null | { spokes: ['S'|'G'|'F'|'B' x6], i },
  toll: null|0..3, bet: null|{ on: move|null, stake: 1..3 }, late: move|null,
  law: id|null, str: null | { beats: [{ move, tell, honest, pred, top, confidence, mode } x3], i: 0..2, law }, rest: int,
  stolen: move|null, grab: int, last: move|null, burn: move|null,   // the thief
  six: null | { blows: [x6], i: 0..5, past: [null|'f'|'c' x6] },   // the Six: 'f' felled, 'c' cut you and left
  open: bool, first: 'S'|'G'|null, shut: move|null, fin: move|null
}
```

```
R.Altar.LAWS -> [{ id }]                       R.Altar.TUNE            R.Altar.SHOWN[law] -> [bool x3]
R.Altar.make(o) -> altar                       // o: { act, law, stolen, pP, rP, maxR, open, first, shut, wheel, late, rule }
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
R.Altar.six(duel) -> { blows, past, i, left, blow, no: move|null, last, lent } | null      // no: the blow that cannot fell this one
R.Altar.tolls(duel) -> bool                    R.Altar.betOn(duel) -> move|null
```

Result additions: `finish`, `stagger`, `held`, `poiseP`, `poiseR`, `beat` (0..2 or null), `heavy`, `resisted`, `unlearned`, `burned`, `edge`, `bet { on, stake, won }`, `doubled`, `late { move, result }`. Events: `poise`, `poise_break`, `hold_poise`, `heavy`, `edge`, `unlearned`, `learn`, `turn`, `burned`, `burn`, `steal`, `return`, `bet`, `toll`, `late`, `string_end`, `none`, `six`, `lent`. `res.six = { from, to, hit, felled, broke, none, cut }`.

`brain.commit(q)` accepts `q.honest` (true/false) to fix the honesty of one blow. `brain.observe(ctx, tell, pm, rm, legalP?)`. On the run: `form7`, `wheel7`, `lead7`, `pair7`, `first7`, `law`, `memory7`, `swap`, `shut7`, `fin7`, `told7`, `open7`, `lent7`. In the meta: `meta.altar = { law, last, fin: { 1, 2, 3 }, end, seen, pair, pair2, open }`.

## 3. Presentation API

```
R.Art.arena7(g, act, t, cam, o)      // back layers of an act. cam: { x, y, z } world offset (px), o: { floorY, k (0..1 transition), souls:int, held:move, flash:0..1, top, bottom }
R.Art.arena7fg(g, act, t, cam, o)    // front layers (rain, foreground beams, ash)
R.Stage.create(o) -> st              // o: { S, L, play, fx, sfx, floatText }  see src/scenes/_stage7.js
```
World space: x grows right, the floor is y = floorY, the arena's centre is x = 90 at cam.x = 0. Worlds are about 480 px wide (x from -150 to 330).

`R.Art.arena7(g, id, ...)` and `R.Stage` take ids 1..7. `R.Stage` also serves duels 1 to 6 of the other build: `st.setArena({ back(g,t,cam,o), front(g,t,cam,o), style: 1..7, bounds:[x0,x1] })`.

The Six use the altar's arena (style 1) and live in `src/scenes/_six7.js`: `R.Six7.create({ S, st, run })` gives the ghosts' looks (`LOOK`) and entrances per room, the ring of those who wait, the blades in the floor and `gather`, where he takes them. It draws through two hooks of the stage: `st.aux = { step(dt, rdt), draw(g, layer, ...) }` (layer 0 behind the bodies, 1 the second body, 2 in front, 3 the impact frames) and `actor.paint`. The displayed count (`sixv` in `_altar.js`) changes only when the blow lands, so nothing tells the result early.
