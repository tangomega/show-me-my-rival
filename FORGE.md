# The Forge

Why a run is never only a run: the first six fights build the Rival you meet in the seventh. Rules: `src/game/forge.js` (`R.Forge`) and `src/game/run.js`. Words: `src/text/forge.js`. Drawing: `src/scenes/_forge.js`. Checks: `node tools/test_forge.js`. The rooms themselves are in [ROOMS.md](ROOMS.md), the seventh fight in [SEVENTH.md](SEVENTH.md).

## 1. Scars

Winning any of fights 1 to 6 leaves one scar on the Rival for the rest of the run: the blow that ended the fight.

| Scar | It died to | What it does in later fights |
|---|---|---|
| Strike (`S`), Guard (`G`), Feint (`F`) | that move | takes 1 damage off that move when it lands, once per scar in each fight |
| Blood (`B`) | bleeding, not a blow | closes 1 turn of bleeding, once per scar in each fight |

- Two Strike scars mean your first two Strikes that land in each fight deal 1 less. All charges come back at the start of the next fight.
- The marks stand next to the ledger button. One goes dim when its charge is spent.
- Scars are not boons: they cannot be drafted and are not in `R.Boons.list`, only in `R.Boons.byId` (`scar_S`, `scar_G`, `scar_F`, `scar_B`). `R.Forge.arm` hands them to the Rival's fighter.
- In the seventh fight they are not armed this way. A lost fight and the seventh fight leave no scar.

## 2. The carried scar

The blow that wins a seventh fight is kept (`meta.forge.carry`), and the next run's Rival starts with that scar already on it, from fight 1. Losing or abandoning a run clears it. The title and the relic screen say what it was reborn from.

## 3. A new blow earns a fourth card

End a fight with a different blow than the fight before, and the fire offers one card more (four instead of three). Blood counts as a blow. After fight 1 the comparison is with the carried scar; without one there is nothing to compare, so no extra card. Four is the most a fire ever shows, so with Dealer's Thumb, which already gives four, a new blow adds nothing.

## 4. Two doors

After fights 1 to 4 you choose the room of the next fight from two doors (`run.freeRoad`). After fight 5 only one room is left. Every room comes up once per run, in an order shuffled from the run seed; the door you leave stays on the road and can come up again.

- Each door shows the room, its own way of winning (gold until you have won that way once, counted at the end of a run), and the boon the Rival takes if you go through it.
- The Rival makes two drafts, one per door. You get the one behind the door you take; the other is dropped.
- Your cards are the same behind both doors, and neither draft is ever among them. Order at the fire: heal, doors, the Rival's pick, your card.
- The first run has no doors and walks the classic order (Nave, Vespers, Leak, Draught, Wake, Blood Moon). So does every run until the tutorial has been seen.

## 5. The ghost in fight 4

If your last run reached the altar (six scars, won or lost), that Rival comes back in the fourth fight, whatever room it is in. There it fights with its own six scars instead of the ones from this run, and without the carried one. Beating it leaves a normal scar on the new Rival. If your last run ended before the altar there is no ghost.

It looks and moves like nobody else (`src/scenes/_ghost.js`, `src/art/ghost.js`): it arrives in the dark, its six wounds light up in the order you made them, they open again as its health falls, and it comes apart along them in the same order. It wears its own body in every room, the wake included.

## 6. Who it becomes

A Rival is a body and a temper: `S.trust` is "The Smiling Butcher". 11 bodies x 6 tempers make 66. From the second scar on, every fire says what it is becoming. From the second to the fifth, until you tap a door or a card, it also shows where one more fight with each move would take it.

**Body: which moves made it.** Each move collects weight (`R.Forge.W`), then the three are turned into shares:

| Source | Weight |
|---|---|
| Moves you played in a fight, shared by how often | 1.75 per fight |
| Moves you won exchanges with, shared the same way | 0.5 per fight |
| The blow that ended the fight (Blood adds nothing) | 1.25 per fight |
| The carried scar (Blood adds nothing) | 0.75 once |

The first rule that fits decides:
1. Three or more Blood scars, the carried one included: `B`, the Martyr.
2. The leading move has 62% or more: `S` Butcher, `G` Bulwark, `F` Liar.
3. The first and last move are 13 points apart or less: `even`, the Mirror.
4. Otherwise the two leading moves in order: `SG` Headsman, `SF` Duelist, `GS` Jailer, `GF` Confessor, `FS` Assassin, `FG` Thief.

**Temper: how you fought.** Four traits from 0 to 1 are compared with an ordinary run. The one furthest above ordinary, counted in steps, wins if it is more than 0.45 of a step above it.

| Temper | Trait | Ordinary | Step |
|---|---|---|---|
| `trust` Smiling | share of shown stances you answered with the move that beats them | 0.52 | 0.15 |
| `read` Knowing | 4 x (exchanges lost on a move it gave over 60%) / turns | 0.04 | 0.10 |
| `blood` Hungry | health lost per fight / 10 | 0.60 | 0.20 |
| `haste` Restless | (11 - turns per fight) / 8 | 0.36 | 0.15 |
| `cold` Patient | nothing stands out | | |
| `clean` Immaculate | meant for two or more fights, and at least half of them, won without losing health; checked first | | |

**Known defect:** `clean` cannot happen in this build. It reads `how` on each scar, and in `R.Forge.scar` the fields `lean` and `how` sit behind a `//` comment on the `blow` line, so they are never stored. 55 of the 66 Rivals can be met.

## 7. What the seventh fight reads

`R.Forge.of(run)` returns the whole record as plain JSON, complete once `done` is true:
- `scars` in order (`blow`, `room`, `way`, `used`, `won`, `turns`, `lost`, `told`, `trust`, `read`), `carry`, `counts` per blow (carried included), `ways` `{ room: way }`
- `weight` (shares), `lead`, `second`, `shape` (`pure`, `split`, `even`), `axes` (the four traits), `temper`, `body`, `key`
- `pairs`: your three most common two-move habits, `seed`, and with a second argument `meta` also `past` (earlier wins and Rivals)

In this build the fires, the end screens and `src/main.js` read the record; the rules of the seventh fight do not yet. `SEVENTH.md` says what they are meant to do with it.

## 8. What is saved

| Where | Field | Holds |
|---|---|---|
| run | `scars`, `carry` | the scars so far, the blow it was reborn from |
| run | `seg`, `pairs` | notes on the fight in progress, counts of two-move habits |
| run | `rooms`, `freeRoad` | the rooms of fights 1 to 6 in order, whether doors are offered |
| run | `ghost` | `null` or `{ key, scars }`, fixed when the run starts |
| run | `offer.fresh`, `offer.doors`, `offer.other` | the extra card, the two rooms, what the Rival takes behind the second; the last two are `null` once a door is taken |
| meta | `forge.last` | the last run's Rival: `{ key, won, run, done, scars, carry }` |
| meta | `forge.carry` | the scar the next run starts with |
| meta | `forge.made` | per `key`, `{ n: met at the altar, won: beaten, run: first met }` |
| meta | `forge.ways` | per `room.way`, fights won that way |

A door and a card are saved the moment they are taken. A Rival enters `forge.made` when a run with six scars ends in the seventh fight, won or lost; the unlocks screen shows the gallery and the ways.

## 9. Old saves

- A meta without `forge` starts with an empty one. Broken entries are repaired, not fatal.
- A run from before the Forge goes on: no scars yet, no ghost, no doors, the classic order. The fights it still wins leave scars. With fewer than six its Rival is not entered in the gallery and does not return as a ghost.
- A fight that was in progress has no notes: if it ends before the next exchange, its last winning move counts as the blow.
- `run.stake` from older builds is dropped on load; `meta.vigil` stays stored and nothing reads it.
- Runs are stamped `run.req` 1. A build with lower `R.Run.RULES` that knows about parking keeps such a run aside instead of playing it.
