# The nine rooms (2.0)

Design and module contract for duels 1 to 6. It overrides `DESIGN.md` §5, §13.4 and `INTERFACES.md` wherever they disagree about duels 1 to 6. The seventh fight is `SEVENTH.md`.

## 0. The bar

The old duels 1 to 6 were one fight with bigger numbers. Now each is one of nine rooms (a run holds six of them) with its own rule, its own ground, its own turning point and two different ways to win. The way you win each one is remembered by the seventh fight.

Every room obeys the same five laws:
1. **One rule, one card, two lines.** A player can say the rule back after reading it once.
2. **Something carries.** What you do this turn changes what the next turn is worth.
3. **The room shows the rule.** Ground, bell, water, wind, ghosts and eyes are drawn in the world, not in a meter.
4. **It turns.** When the Rival falls to half its health the room changes and the rule sharpens, with no pause in play.
5. **Two ways to win.** A *signature* way (you used the room) and plain *force*. `duel.trial.way` records which.

No timers (ruling 20). No clue may hand the player a move that can never lose (ruling 14).

## 1. The rules

The words on the cards are `line`, `turn` and `goal` in `R.Trials.LIST`; every number is in `R.Trials.TUNE`.

| # | id | Rule | What makes it a choice | The turn | Signature way |
|---|---|---|---|---|---|
| 1 | `nave` | THE CHARGE. Strikes that win in a row drive it 2, 3, then 4 paces and cut 1 less. PILLARS: each of the three it is driven past adds 1 to every hit of yours | a loss costs one pace and the row, and hurts 1 more for each Strike in it (at most 2). A clash keeps the row | the doors open: every win drives it one pace more, and a Strike that kills throws it out: throwing it out or cutting it down is your choice. Until then the doors are shut: it stops at the last pace | `doors`: driven out, whatever health it has |
| 2 | `vespers` | every third turn both sides order all three moves as one flurry | a quiet win lets you hear its true second blow, and a second quiet win makes its first stance likely (`sure`). Its third is always hidden. Each blow deals 1 less; the last of a sweep deals 2 more | the bell comes every second turn | `bell`: killed inside a flurry |
| 3 | `leak` | body and reflection show different stances; one of the two is always true and leans to staying true. THE TIDE: each clash raises it (it is the tension, at most 3) and the next hit to land, whoever's, deals 2 more per level | one answer beats one image and clashes with the other. So a clash costs 2 health, 1 more for each one right before it (it can kill), and the Rival counts how often you give that answer (`meek`): the more careful you are, the more often the truth is the image that only clashes. Its hits deal 1 more | the world turns over: the truth leans to changing sides | `drowned`: killed by a hit with the tide at 2 or more |
| 4 | `draught` | SPEND IT OR HOLD IT. Winning takes the wind, which grows by 1 an exchange (at most 6). A won Strike adds all of it and spends it; Guard and Feint hold it | a loss hands it over whole. From 3 on it shows no stance, only what it wants: to Strike when it holds the wind, to Guard when you do, to Feint after that failed. How often it gives in is one of three tempers, drawn per fight and worded on its label (may, wants to, aches to) | the wind grows by 2 | `gust`: killed by a Strike that spends 3 or more |
| 5 | `wake` | three ghosts; each turn the one before you says the move it will make. Copy it (a clash) and it trusts you more, up to 2: the button says TRUST +1. BETRAY it (the move that beats it) and each trust adds 3. In here a clash builds trust and no tension. If it expected the betrayal, the copy wins: it earns trust, cuts for only 1 and never kills. The third move, CATCH A LIE, beats a ghost that breaks its word first. The ghost chooses between the same three (`R.Trials.oath`) | breaking spends all trust; a hit of its costs one. THE DEAD TALK: at the trust at which you last broke faith every ghost is wary and doubts you more, so no recipe works twice. Keep faith again and again (`tired`) and it lies more. Its hits deal 2 more for each trust when it breaks its word. While you choose, the screen names the sign that gives a lie away and how often it lied | the last ghost gives your own last move as its word | `habit`: two of the three killed by breaking a trust they gave you |
| 6 | `moon` | eyes shut, it shows a stance. Each repeat opens an eye: no stance, but it bets you repeat again. Breaking the pattern deals +2, +4 or +6; being caught repeating costs 1 or 2 more | once betrayed it expects the break, until that fails too. Under two eyes a clash changes nothing. During the eclipse a clash burns both for 1, but never kills. A move you cannot make is no bet | eclipse: one eye never closes, but under that one eye alone it shows a stance. It stands at 1 health until a first eye has opened, for two exchanges at most | `betrayal`: killed by a break under two or three eyes |
| - | `kiln` | every move left alone heats up by 1 (at most 3) and deals -1, 0, 1 or 3 more by its heat (its own white-hot move 2 more); used, it goes cold. Both sides | the hottest move is the best and the most obvious | moves heat up twice as fast | `white`: killed by a white-hot move |
| - | `feast` | a win deals 1 less and pours 2 into the loser's cup. A clash swaps the cups. From 5 in both together a toast is called: its loser drinks its own cup as damage | a full cup makes you want a clash, and it knows | the host pours 1 into both cups every turn | `toast`: killed on a toast, drinking 3 or more |
| - | `stage` | a win with a move whose lamp is out lights it; a loss puts out the last one. Three lamps end the act | the lamp you need is known to both | act two (also at half health): with two lamps lit every hit deals 2 more | `curtain`: all three lit again, whatever health it has |

For all rooms:
- **No plain blow ends a fight before it turns.** It leaves it standing (`hold`). The room's own way of killing does end it, except in the leak and at the feast. At the turn it gets back half of what it is short of `RALLY` of its health, and the player's next hit gets that much extra (`trial.owed`), and its stances are less honest by `COOL`. The scripted first fight does not turn until its fourth beat (`R.Trials.lesson`).
- **A payoff lands whole.** Nothing on the Rival's side lessens a player's hit with three pips, or one to which the room (`bonus`) adds 2 or more. An exchange the player wins always deals at least 1.
- After two true stances in a row each further one is less likely to be true (`BAIT`).
- Damage a hit had beyond what the half-health hold let through is owed too, up to 8 in all.
- **With its guard broken the Rival can still risk a Guard** (`CRACK`), or Strike would be an answer that never loses. A Feint that beats that Guard deals 4 more. The sharp bot meets Strike, Guard and Feint there in about 45, 20 and 35% of cases. In the wake its word is the question, so there it can only Strike or Feint, and `BROKEN` of the Strikes become Feints.
- **Cornered** (`CORNER`). After two player wins in a row it hides its stance for one turn, and in `REVENGE` of those turns it goes straight for the move that beats the player's last one (the label says IT OFTEN BEATS YOUR ...). And until it lands one or the blades clash its hit deals 3 more and yours 2 more. Not in the wake, not on the bell, not in the very first fight.
- **A broken guard** (`LUNGE`). While one side's guard is broken, Strike against Strike costs the other side 2, but never its last health.
- After the first run (`run.freeRoad`) the early rooms are less honest and the sixth has 1 more health (`AGAIN` in `src/game/run.js`).
- What a killing blow leaves behind (bleed, a broken guard) does not follow to the next ghost, nor to a Rival that stood up again.
- A wound that ends the fight counts for the blow that left it (`trial.sig`).
- `No Encores` is not carried into the moon: the eyes need repeats.
- `R.Trials.info` decides what the insight boons may say in a room; the scene and the sim both use it.

- **One you spared yields only after the turn.** Two of its three Guards can be won before, the last one cannot.
- **The body sign** (`R.Forge.SLIP`) comes with a truth about one time in five in these fights. A sign that never fails leaves two moves, and one answer to two moves cannot lose. In the seventh fight it still never fails.
- **The fires** (`R.Run.FIRE`). Nobody leaves one with less than 11 health.

`tools/test_trials.js` also plays fixed scripts in five rooms (always charge, spend at once, who was true, always beat the label...). None of them may win 80% (nave: 85%) at 12 health without boons.

A rule belongs to an id, not to a duel number. Health, honesty and exploit come from the slot, so a room can sit in any of slots 1 to 6 (`run.rooms`).

## 1b. The heavy blow (`R.Trials.ART`)

Before it, the six fights were won by asking one question each turn: which move cannot lose here? A tie cost nothing, so that answer was free. Now waiting has a price.

- In every room the Rival **gathers a heavy blow**: after two exchanges, and again two exchanges after the last one ended. A badge under the room's line shows what it deals, in how many exchanges, and which move breaks it. All of it is public.
- It asks for **the move you used least in this fight**, so a habit is what makes it hard. **Win with that move** before the count ends and it breaks: your next hit deals 3 more.
- Every exchange counts it down, a clash too. The bell counts as one exchange.
- Before the room turns: one move, three exchanges. After: two moves, four exchanges, 2 more damage; each of the two takes half of it away. The turn ends what was being gathered.
- It deals 2, 3, 3, 4, 5, 5 by fight, 1 less in the leak and 2 less in the wake. It never kills in an exchange you won, nor in the first fight. There is none while the first lesson lasts.
- In the wake your dead wait: a kept word does not count down. A betrayed trust breaks it with any move.

| Room | Name | What it leaves behind |
|---|---|---|
| `nave` | The Procession | it drives you back 3 paces |
| `vespers` | The Hour | the bell rings at once |
| `leak` | The Undertow | the tide is in: the next hit deals 4 more |
| `draught` | The Long Breath | the wind is its, and 3 stronger |
| `wake` | The Last Rites | all trust is gone |
| `moon` | The Third Lid | two eyes open on your last move |
| `kiln` | The Pour | all its moves are white hot |
| `feast` | The Last Serving | 3 more in your cup |
| `stage` | The Blackout | every lamp goes out |

The falls are drawn in `src/scenes/_falls.js`. State: `trial.art = { locks, open, left, hit }`, `trial.rest`; `R.Trials.view(duel).art` is what may be shown. A result carries `lock`, `broken` or `fell`.

Rival health in fights 1 to 6 is 8, 9, 10, 11, 11, 12. The sim's sharp bot (200 chains of 2 runs) wins them 98, 95, 87, 85, 68 and 78%, and 37% of its runs reach the seventh fight; before, 50%.

## 2. Rules module: `src/game/trials.js`, `R.Trials`

State on `duel.trial` (plain JSON). A duel without it behaves exactly as before.

```
R.Trials.IDS, R.Trials.TUNE                       // all numbers in one block
R.Trials.make(id, hp, brain, seed) -> trial             // { id, turned:false, way:null, ... }
R.Trials.info(duel, info) -> info                 // R.Combat.info, less what means nothing in this room
R.Trials.view(duel) -> public view                // what may be on screen; never derived from the seal
R.Trials.seal(duel, brain, q) -> sealed           // q as for brain.commit
R.Trials.bonus(duel, winner, move, moveL) -> n    // damage added, called in the damage step (after boons, before focus, fortify and the cap)
R.Trials.rise(duel, ev) -> bool                   // it is at 0: does it stay up (hold), or does the next ghost stand up?
R.Trials.after(duel, res)                         // called at the end of doResolve; safe on clones
R.Trials.flurryDue(duel) -> bool                  // vespers: this turn takes an order of three moves
```

## 3. Picture module: `R.Art.room` / `R.Art.roomfg`

```
R.Art.ROOMS[id] = { bg(g, t, cam, o), fg(g, t, cam, o) }
```
- `cam` = `{ x, y }`, world offset in px (0,0 = neutral). Far layers move by a fraction of `cam.x`. Draw for `cam.x` from -60 to 60 (nave: -20 to 260).
- `o` common: `floorY` (feet line, screen px before `cam.y`), `top`, `bottom` (first and last arena rows; everything between must be covered, arena height 118 to 210, so anchor to `floorY`), `turn` 0..1 (the turning point, eased by the scene), `flash` 0..1, `end` 0..1 (finisher).
- 180 px wide, 32-colour palette only (`R.Pal`), hand-placed pixels and 2x2 ordered dither like `backgrounds.js`. No smooth gradients, no `globalAlpha` fades, no shadows, no anti-aliasing.
- Bake static layers lazily into canvases, once per layer. Per frame: a few `drawImage` and `fillRect` calls, nothing allocated.
- The fighters are 48 px tall silhouettes in dark cloaks at about x = 60 and 120 on screen; keep the middle band behind them (from `floorY - 50` to `floorY`) calm and lighter or cooler than they are, so they read.
- UI text sits at `floorY - 96` to `floorY - 60` over the right half: keep it low contrast there.

Per room `o` extras:

| id | extras | place |
|---|---|---|
| `nave` | `doors` 0..1 how open; doors stand at world x = `o.doorX`; `passed` = pillars already passed (their candles are lit) | a long dusk nave: pillars, pews, rose light, great doors at the right end |
| `vespers` | `ring` 0..1 swing of the bell, `count` 0..2 lit windows/counters | up in the belfry: one enormous bell over the fighters, ropes, louvres, violet moonlight |
| `leak` | `water` 0..3 (float) level, ripples; mirror surface from `floorY` down | the drowned crypt: arches standing in black water, drips, cold teal light |
| `draught` | `wind` -1..1 (positive blows right), `count` 0..2, `gust` 0..1 | a high gallery with its wall torn open to the night: banners, chains and candles that all lean with the wind |
| `wake` | `laid` 0..3 ghosts laid to rest, `habit` 0..1 | a funeral: catafalque, rows of candles, lilies, kneeling mourners with the player's hood, crows |
| `moon` | `eyes` 0..3 (float) lids open, `look` -1..1 | a field of white flowers under a stone moon that fills the sky. It has three lidded eyes; flowers open with them |

The Kiln, the Feast and the Stage are drawn in `src/art/room_<id>.js` and move in `src/scenes/_moves_<id>.js`. Extras: `heatP`, `heatR` {S,G,F} 0..3; `cupP`, `cupR` 0..7, `toast` 0..1; `lamp` {S,G,F} 0..1, `act` 0 or 1.

## 4. Sound modules: `src/audio/rooms.js`, `rooms2.js`

Six music cues, `room_nave` ... `room_moon`, and sfx listed there. Each cue takes a live intensity: `R.Audio.intensity(0..1)`.

### What the scene hands to a room's phrases

- `st.exchange(res, x)`, besides `heavy`, `fatal` and `beat`: `x.push` (paces, below 0 when you are driven back), `x.charge` (1 to 3, which Strike of the charge this is, else 0), `x.undone` (Strikes lost with it), `x.tide` (level spent), `x.pot` (wind spent), `x.trusted`, `x.broke` (the ghost broke its habit).
- `o` for the arena: `o.charge` 0..3, `o.tide` 0..3, `o.pot` 0..6 eased, `o.trust` 0..1 eased, next to those in §3. In the draught `o.count` follows the wind.
- `M.dress()`, when a room has it, is called when the fight is set up or resumed: put on whatever `C.view()` says is standing there.
- Words of the room use `word()`: a lane under the strip, cleared before the stances show.
