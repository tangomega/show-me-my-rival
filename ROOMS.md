# The six rooms (2.0)

Design and module contract for duels 1 to 6. It overrides `DESIGN.md` §5, §13.4 and `INTERFACES.md` wherever they disagree about duels 1 to 6. The seventh fight is `SEVENTH.md`.

## 0. The bar

The old duels 1 to 6 were one fight with bigger numbers. Now each is a room with its own rule, its own ground, its own turning point and two different ways to win. The way you win each one is remembered by the seventh fight.

Every room obeys the same five laws:
1. **One rule, one card, two lines.** A player can say the rule back after reading it once.
2. **Something carries.** What you do this turn changes what the next turn is worth.
3. **The room shows the rule.** Ground, bell, water, wind, ghosts and eyes are drawn in the world, not in a meter.
4. **It turns.** When the Rival falls to half its health the room changes and the rule sharpens, with no pause in play.
5. **Two ways to win.** A *signature* way (you used the room) and plain *force*. `duel.trial.way` records which.

No timers (ruling 20). No clue may hand the player a move that can never lose (ruling 14).

## 1. The rules

| # | id | Card | Carries | The turn (half health) | Signature way |
|---|---|---|---|---|---|
| 1 | `nave` | WIN AND IT GIVES GROUND. STRIKE DRIVES IT TWICE AS FAR. | paces to the doors; pillars you pass are yours | the doors blow open: every win drives it one pace more | `doors`: thrown out, whatever health it has |
| 2 | `vespers` | EVERY THIRD TURN THE BELL RINGS. ORDER ALL THREE MOVES: ONE FLURRY. | the count; tension built in the silence lands in the flurry | the bell comes every second turn | `bell`: killed inside a flurry |
| 3 | `leak` | ITS BODY AND ITS REFLECTION DISAGREE. ONE IS TRUE. A CLASH STIRS THE WATER. | which of the two has been telling the truth | the world turns over: you fight in the reflection | `drowned`: killed with the water full |
| 4 | `draught` | THE LAST TO WIN HAS THE WIND. EVERY THIRD TURN IT GUSTS: THEIR HIT DOUBLES. | who holds the wind; the count | the wall goes: the gust comes every second turn | `gust`: killed by a doubled hit |
| 5 | `wake` | THREE OF YOU LIE IN WAKE. EACH KEEPS ONE OF YOUR HABITS. | your last move or result decides its next | the last ghost does what you just did | `habit`: the last falls while obeying its habit |
| 6 | `moon` | IT BETS YOU WILL REPEAT. EACH REPEAT OPENS AN EYE. BREAK THE PATTERN AND HIT HARDER. | eyes open, 0 to 3 | eclipse: an eye never closes | `betrayal`: killed by a broken pattern |

A rule belongs to an id, not to a duel number. Health, honesty and exploit come from the slot, so a room can sit in any of slots 1 to 6 (`run.rooms`).

## 2. Rules module: `src/game/trials.js`, `R.Trials`

State on `duel.trial` (plain JSON). A duel without it behaves exactly as before.

```
R.Trials.IDS, R.Trials.TUNE                       // all numbers in one block
R.Trials.make(id, hp, brain) -> trial             // { id, turned:false, way:null, ... }
R.Trials.view(duel) -> public view                // what may be on screen; never derived from the seal
R.Trials.seal(duel, brain, q) -> sealed           // q as for brain.commit
R.Trials.bonus(duel, winner, move, moveL) -> n    // damage added, called in the damage step (after boons, before focus, fortify and the cap)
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
| `moon` | `eyes` 0..3 (float) lids open, `look` -1..1 | a graveyard under a moon that fills the sky. The moon has three lidded eyes |

## 4. Sound module: `src/audio/rooms.js`

Six music cues, `room_nave` ... `room_moon`, and sfx listed there. Each cue takes a live intensity: `R.Audio.intensity(0..1)`.
