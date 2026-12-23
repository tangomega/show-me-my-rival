# The seventh fight (2.0)

Design and module contract for duel 7. It overrides `DESIGN.md` §12, rulings 3 and 13, and `INTERFACES.md` wherever they disagree about duel 7. Duels 1 to 6 are untouched by it.

## 0. The bar

The owner's words: "something that could be analyzed, something very premium", "a very dynamic, emotionally pulling experience, not through story, but just through the action and choreography", "not just adding a single mechanic", and it must stay worth fighting after the first win. The reference is Isshin, the Sword Saint: a fight that keeps becoming a different fight, that rewards aggression, that you win by learning it.

The old fight was fight 6 with one more rule. The new one is four acts. Each act takes something the player has trusted for six duels and turns it into a weapon: first against them, then for them.

| Act | Name | What it turns | Where |
|---|---|---|---|
| I | The Altar | **Balance.** Clashes and parries now break posture, not only bodies | cathedral, altar end |
| II | The Unmasked | **The stance.** Three blows sealed at once under a law the player can reason about | through the rose window: the roof, storm |
| (false ending) | "IT IS OVER" | **The victory screen.** He cuts it in half | black, then the cut |
| III | The Thief | **The buttons.** He cuts a move off your screen and holds it | the void behind the screen: ash, torn HUD |
| IV | Show Me My Rival | **The mind.** Under the mask is you, and you can see what he thinks you will do | still water, huge moon, everyone you have been standing behind you |

### Feel: the held breath

No timers (ruling 20 stands: the owner decided no fight depends on a clock). The fight *looks* real-time. Exchanges chain into each other with no return to a neutral pose. When the player's window opens, the world does not stop: time slows to a crawl (`BREATH` 0.12) with both bodies mid-motion, cloaks and rain hanging, camera drifting in. A fast player gets one unbroken sword fight. A slow one gets a held breath. Either is safe.

## 1. Rules (pure: `src/game/altar.js`, `R.Altar`)

All of it lives on `duel.altar` (plain JSON). A duel without `duel.altar` behaves exactly as before.

```
duel.altar = {
  act: 1..4,
  poise: { p:0, r:0 }, max: { p:int, r:int },     // current strain; at max the posture breaks
  law: 'one_lie'|'one_truth'|'no_repeat'|'echo'|null,   // the string law of this fight (acts II and IV)
  str: null | { beats:[{ move, tell, honest, pred, top, confidence, mode }...3], i:0..2, law:id },   // i = beat about to be played
  rest: int,                 // single exchanges left before the next string
  stolen: null|move, grab: int,   // act III: the move he holds; turns until he takes another
  last: null|move,           // the move the player last won with (what he takes next)
  open: bool                 // act IV: his read of you is shown
}
```

**Balance (all acts).** Losing an exchange strains the loser's posture by the winning move: Strike 1, Feint 2, Guard 3 (a parry). A clash strains both by 1. Winning an exchange recovers 1 of your own. At max:
- *His* posture breaks: the act ends at once, whatever health he has (`duel.over = 'p'`, `result.finish = 'poise'`). This is the second way to win: blood (Strike) or balance (Guard).
- *Yours* breaks: you are staggered. 3 damage that cannot kill (stops at 1), Guard broken next turn, strain back to 0. `result.stagger = true`.

**Strings (acts II and IV).** He seals three blows at once. All three stances are shown. The player answers one blow at a time, seeing each result before the next. The law says what may be deduced:

| Law | On screen | Truth |
|---|---|---|
| `one_lie` | THREE STANCES. ONE IS A LIE. | exactly one tell ≠ move |
| `one_truth` | THREE STANCES. ONE IS TRUE. | exactly one tell = move |
| `no_repeat` | THREE BLOWS. NO TWO ALIKE. | moves are a permutation of S, G, F; no stances shown |
| `echo` | THE THIRD REPEATS ONE OF THE FIRST TWO. | moves[2] ∈ {moves[0], moves[1]}, moves[0] ≠ moves[1]; stances shown at normal honesty for beats 1 and 2, none for beat 3 |

The third blow of a string deals +1 to whoever loses it. Breaking the Rival's guard inside a string cuts it short. `rest` single exchanges follow each string (normal rules). A string is a wager against a reader: the early blows are risky, the last is where a player who has reasoned gets paid. A certain last blow is a designed opening, like the broken guard (it is the reward for surviving the first two), and it is the answer to ruling 14 for this fight.

Every blow is sealed before the first button lights, never changed, and saved with the run. Statuses may not change it: he cannot be guard-broken into another move, the string just ends.

**The Thief (act III).** On entry he cuts off the player's favourite move and holds it in his off hand. While he holds move m the player cannot play m, and he cannot play the move that beats m (he does not need it; both sides choose between two, and neither has a safe one). Win any exchange and it comes back. Two turns later he takes the move the player last won with. Guard cannot be broken while a move is held (it strains 1 instead), and seals from boons are cleared when he takes one, so there are always two legal moves each.

**The open mind (act IV).** Everything at once but the theft: strings, balance, a tension floor of 1, and his actual prediction for the current blow shown as three bars. He plays against it with probability `exploit`, otherwise near equilibrium. His greatest weapon becomes readable. This is the lightning reversal.

**The finisher.** Ending an act is a choice, not a cutscene. `R.Altar.finish(duel, move)` stores it and `R.Run.nextPhase(run, { finish: m })` applies it to the next act:
- **S, cut deep:** his next act starts with 2 less health.
- **G, catch your breath:** the phase heal (nothing else gives it). With no heal available: 1 fortify.
- **F, take his balance:** his next act starts with strain 3.
- He learns: the finisher used on each act is remembered in `meta.altar.fin[act]`, and **the next time you fight him that finisher is closed for that act** ("not twice"). A missing finish counts as G if open, else the first open one.

**The ending (act IV).** The last choice is the ending, and the next seventh fight remembers it (`meta.altar.end`):
- **S, end it.** Next time he comes back furious: act I opens with a string.
- **G, lower the blade.** Next time he bows, and shows his true first stance.
- **F, take the mask.** Next time you are the one waiting at the altar: for the whole of act I the player wears the Rival's body, and the thing climbing the steps is the Ashen, fighting the way the model says the player fights (`mimic`).

**What changes from run to run.** The law is drawn per run from those earned (the first fight is always `one_lie`; each win adds the next in table order, never the same twice running): `run.law`. The face (`run.boss`) now decides act I only: The Unmasked = plain; The Three-Faced = Jester (lies often, painted_smile); The Hours = floor 1; The Reflection = Borrower (copies boons). Acts II to IV are shared. The four closed finishers, four laws, four first acts and three remembered endings are what a second, fifth and tenth fight are made of.

## 2. Module API

```
R.Altar.LAWS -> [{ id }]                       R.Altar.TUNE  (all numbers, one block at the top of the file)
R.Altar.make(o) -> altar                       // o: { act, law, stolen, rP, open, first }
R.Altar.onTurn(duel) -> event[]                // called by R.Combat.beginTurn: theft countdown. {t:'steal', move}
R.Altar.stringDue(duel) -> bool                // a new string must be sealed now
R.Altar.seal(duel, brain, q) -> sealed         // q as for brain.commit. Seals a string if due; returns the sealed blow for THIS turn (from str, or a single brain.commit)
R.Altar.known(duel) -> { law, i, n, tells:[move|null x3], shown:[bool], past:[{move, honest}], sure: move|null, out:[moves still possible for the current blow] }
                                               // PUBLIC information only: what a player may deduce. `out` is derived from the law, the stances and the past blows, never from the seal.
R.Altar.mind(duel, sealed) -> {S,G,F}|null     // act IV: sealed.pred, else null
R.Altar.after(duel, res)                       // called inside R.Combat resolve: poise, string advance, steal return. Must run on clones (payoff)
R.Altar.finishers(meta, act) -> { S:bool, G:bool, F:bool }   // open ones (at least two always)
```
Result additions: `res.finish`, `res.stagger`, `res.poiseP`, `res.poiseR` (strain added), `res.beat` (0..2 or null), `res.heavy`. Events: `{t:'poise',side,n}`, `{t:'poise_break',side}`, `{t:'steal',move}`, `{t:'return',move}`, `{t:'string_cut'}`, `{t:'string_end'}`.

`brain.commit(q)` accepts `q.honest` (true/false) to fix honesty of one blow, and `q.legalR/legalP` as usual. `brain.observe(ctx, tell, pm, rm, legalP?)`.

`R.Run.RULES` becomes 1. Phase rows gain `act`. `run.law`, `meta.altar = { law:n, last, fin:{1:m,2:m,3:m}, end:null|m, seen:n }`.

## 3. Presentation API

```
R.Art.arena7(g, act, t, cam, o)      // back layers of an act. cam: { x, y, z } world offset (px), o: { floorY, k (0..1 transition), souls:int, held:move, flash:0..1, top, bottom }
R.Art.arena7fg(g, act, t, cam, o)    // front layers (rain, foreground beams, ash)
R.Stage.create(o) -> st              // o: { S, L, play, fx, sfx, floatText }  see src/scenes/_stage7.js
```
World space: x grows right, the floor is y = floorY, the arena's centre is x = 90 at cam.x = 0. Worlds are about 480 px wide (x from -150 to 330).

## 4. It adapts (added 2026-12-23, after the owner's second steer)

The owner: "maybe everything in every run builds to the last fight ... it can determine what the experience of the last fight is", after Mahoraga: "everything you throw at it, it adapts to it". Picking one of four variants "is a simple and lazier answer". So fights 1 to 6 now build the seventh. This section overrides §0-§2 where they differ (fixed act order, faces deciding act I).

### The wheel of six blades
Every way you killed him in fights 1 to 6 is a blade he carries. Six blades stand behind him in a wheel, in the order he died, coloured by the blow that killed him (red Strike, blue Guard, violet Feint, dark Bleed). **The top blade is the blow he is adapted to right now.**
- Winning with that blow does half damage (rounded down, at least 1) and no strain.
- Every time he loses an exchange the wheel turns one blade, with a clank. The player always sees what comes next, so an exchange is also a move toward or away from a good blade.
- A blow that is nowhere on the wheel was never learned: it deals +1.
- A bleed blade at the top: bleeding does not hurt him that turn, all blows are normal.
Six kills by Strike build a wheel Strike cannot turn. That is a player-made boss, and it makes fights 1 to 6 a question: how do you want to have won?
State: `altar.wheel = { spokes:[6 of 'S'|'G'|'F'|'B'], i }`, carried from act to act. Public: `R.Altar.wheel(duel) -> { spokes, i, top, never:[moves not on it] }`. Events `{t:'turn', i, top}`, `{t:'resist', move}`, `{t:'unlearned', move}`; `res.resisted`, `res.unlearned`.
Source: `R.Forge.of(run).scars[k].blow` (built by the run-to-run thread). While it is missing: derived from `run.stats.moves` proportions, deterministically from the run seed.

### Seven movements, four per fight
A fight is `run.form7 = [1, A, B, 4]`: the altar, two middle movements chosen by how you fought, and the still water. `altar.act` is the movement id; `duel.phase` is still the position 1..4.

| id | Movement | Rule | Called up by | Fourth-wall break on arrival |
|---|---|---|---|---|
| 1 | The Altar | balance, the wheel | always | |
| 2 | The Storm | three sealed blows under a law | you trust his stances (axes.trust) | he goes through the back wall of the stage |
| 3 | The Thief | he takes the move you win with | one blow did most of the work (shape pure) | he cuts the victory screen |
| 4 | The Still Water | open mind, strings, tension floor 1 | always | |
| 5 | The Toll | a visible count 3-2-1. On 0 no stance is shown, damage and strain are doubled for both. A clash holds the bell: the count does not move | you kill fast and with blood (axes.blood, haste) | the bell knocks the HUD's words off |
| 6 | The Wager | he openly bets you will repeat your last move. The stake starts at 1 and grows by 1 (max 3) each time you do repeat. Lose with the move he bet on: +stake to you. Win with another: +stake to him, and the stake returns to 1 | you have habits (axes.read) | your buttons are on strings; the hand presses one |
| 7 | The Late Mirror | your reflection plays your previous move one beat late: after each exchange it also meets his blow. If it beats it he takes 1, if it loses to it you take 1 (never lethal to you) | you deceive (lead F) or never settle (shape even) | the title screen, and the mask on it looks at you |

Choice: score each middle movement from the forge record, take the best two with a small seeded jitter, never the same pair as the last time (`meta.altar.pair`), order by seed. The first seventh fight ever always has 3 as B.
Every rule sits inside the resolve, so the payoff matrix and the AI price it.

### Stage and arena ids
`R.Art.arena7(g, id, ...)` and `R.Stage` take ids 1..7. `R.Stage` also serves duels 1 to 6 of the other build: `st.setArena({ back(g,t,cam,o), front(g,t,cam,o), style: 1..7, bounds:[x0,x1] })`.
