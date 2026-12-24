# The Forge

Why a run is never only a run: the first six fights build the Rival you meet in the seventh. Rules: `src/game/forge.js` (`R.Forge`), `src/game/run.js` and the scars and manners at the end of `src/game/boons.js`. Words: `src/text/forge.js`. Drawing: `src/scenes/_forge.js`, `src/scenes/_ghost.js`. Checks: `node tools/test_forge.js`. The rooms are in [ROOMS.md](ROOMS.md), the seventh fight in [SEVENTH.md](SEVENTH.md).

## 1. You choose the last blow

When you win one of fights 1 to 6 the Rival goes down on its knees and waits. You end it with a move of your choice, whatever move really won. Nothing hurries you. That blow does two things: it leaves a scar (§2) and it gives you something at the fire.

| Blow | What you get at the next fire |
|---|---|
| Strike | one card more (four instead of three). If four are already on the table (Dealer's Thumb): 6 HP instead |
| Guard | 6 HP on top of the ordinary 4 |
| Feint | the Rival takes no boon at this fire |
| The same blow as last time | nothing |
| Let it bleed (only if it bled to death) | nothing, but it learns no move either |

- "Last time" is the fight before, or for fight 1 the carried scar (§3). With neither, every move pays.
- Each button shows what it gives, what the scar will cost, and the body of the Rival it would become (§7).
- Close the page at the kneel and the choice is still waiting when you come back.

## 2. Scars

The chosen blow stays on the Rival for the rest of the run.

| Scar | What it does in later fights |
|---|---|
| Strike (`S`), Guard (`G`), Feint (`F`) | takes 1 damage off that move when it lands, once per scar in each fight |
| Blood (`B`) | closes 1 turn of bleeding, once per scar in each fight |

- Two Strike scars mean two of your Strikes in each fight deal 1 less. All charges come back in the next fight.
- **A hit is cut once at most**, by a manner (§4) or by a scar, never by both. It is never cut with three tension pips lit, and never below 1. A scar that did not cut keeps its charge.
- The marks stand next to the ledger button. One goes dim when its charge is spent.
- Scars and manners cannot be drafted: they are in `R.Boons.byId`, not in `R.Boons.list`.
- In the seventh fight the scars become its wheel. A lost fight and the seventh fight leave no scar.

## 3. The carried scar

The blow that wins a seventh fight is kept (`meta.forge.carry`), and the next run's Rival starts with that scar, from fight 1. Losing or abandoning a run clears it.

## 4. Manners: it answers how you fight

From fight 3 to fight 6 the Rival fights in the temper your run has given it so far (§7). It is looked at again before every fight. A card says so whenever the manner, or the habit it knows, has changed.

| Manner | Your play so far | What changes |
|---|---|---|
| Smiling (`trust`) | you believe its stances | win by answering the stance: 1 less. Win any other way: 1 more. Lose by answering: 1 more |
| Knowing (`read`) | you are easy to read | it names your commonest two-move habit. Follow it and lose: 1 more. Break it and win: 1 more |
| Hungry (`blood`) | you win, but bleed for it | every hit deals 1 more, yours and its. Each exchange you win heals you 1 |
| Restless (`haste`) | you finish fights fast | the second win in a row, and each after it, deals 2 less. A win after a clash or a loss deals 1 more |
| Immaculate (`clean`) | you win without a scratch | a clash costs you 1 HP (never the last one) and lights two pips |
| Patient (`cold`) | none of these | its stances are true a little more often (+0.06). Lose to a true one: 1 more |

- Smiling does nothing on a turn without a stance. In the Leak, which shows two, it goes by the one likelier to be true, if there is one (`R.Trials.believed`).
- The seventh fight has no manner. Its answer to you is the wheel and the movements it is made of.

## 5. Nine rooms, two doors

There are nine rooms and a run holds six. After fights 1 to 5 you choose the room of the next fight from two doors.

- **New rooms first.** Rooms you have never fought in are spread to the front of the road, so that doors keep showing them.
- **A refused door goes to the end of the road.** With nine rooms the first four fires never show the same room twice; the fifth offers two you refused before. No room is fought in twice in a run.
- Each door shows the room, its own way of winning (gold until you have won that way once, counted at the end of a run), and the boon the Rival takes if you go through it. It drafts once per door; the other draft is dropped. After a Feint it takes nothing behind either.
- Your cards are the same behind both doors. **Cards you leave lying stay away for the next two fires**, as long as at least eight others are left to draw from.
- The first run has no doors and walks the classic order (Nave, Vespers, Leak, Draught, Wake, Blood Moon), as does every run until the tutorial has been seen.

## 6. The ghost in fight 4

The Rival of your last run comes back in the fourth fight, whatever the room and whether you beat it or not. It needs only one scar. It fights with the scars it had then (one to six) instead of this run's, without the carried one, and in the manner of its own temper. Its card says "You beat it last run." or "It ended your last run." Beating it leaves a normal scar on the new Rival.

There is no ghost in your first run, or when the last run ended before its first scar.

It arrives in the dark, its wounds light up in the order you made them, they open again as its health falls, and it comes apart along them. A ghost with fewer than six scars shows the same wounds again to fill six; its rules use only the real ones.

## 7. Who it becomes

A Rival is a body and a temper: `S.trust` is "The Smiling Butcher". 11 bodies x 6 tempers make 66, and all can be reached. From the second scar on every fire says what it is becoming.

**Body: which moves made it.** Each move collects weight (`R.Forge.W`), then the three become shares:

| Source | Weight |
|---|---|
| Moves you played in a fight, shared by how often | 1.75 per fight |
| Moves you won exchanges with, shared the same way | 0.5 per fight |
| The blow you ended the fight with (Blood adds nothing) | 1.25 per fight |
| The carried scar (Blood adds nothing) | 0.75 once |

The first rule that fits decides:
1. Three or more Blood scars, the carried one included: `B`, the Martyr.
2. The leading move has 62% or more: `S` Butcher, `G` Bulwark, `F` Liar.
3. The first and last move are 13 points apart or less: `even`, the Mirror.
4. Otherwise the two leading moves in order: `SG` Headsman, `SF` Duelist, `GS` Jailer, `GF` Confessor, `FS` Assassin, `FG` Thief.

**Temper: how you fought.** `clean` comes first: two or more fights, and at least half of them, won without losing health. Otherwise four traits from 0 to 1 are compared with an ordinary run. The one furthest above ordinary, counted in steps, wins if it is more than 0.45 of a step above it. If none is, the temper is `cold`.

| Temper | Trait | Ordinary | Step |
|---|---|---|---|
| `trust` | share of shown stances you answered with the move that beats them | 0.52 | 0.15 |
| `read` | 4 x (exchanges lost on a move it gave over 60%) / turns | 0.04 | 0.10 |
| `blood` | health lost per fight / 10 | 0.60 | 0.20 |
| `haste` | (11 - turns per fight) / 8 | 0.36 | 0.15 |

## 8. What the seventh fight reads

`R.Forge.of(run)` returns the whole record as plain JSON (fields in [INTERFACES.md](INTERFACES.md)); `done` is true once six scars are in. When the seventh fight starts, `R.Run.build7` fixes three things from it:
- `run.wheel7`: the six blows in order, the blades of its wheel.
- `run.form7`: the altar, two of the five middle movements, chosen by your habits, and the still water.
- `run.lead7`: how it opens, by your leading move, or `even`.

## 9. What is saved

| Where | Field | Holds |
|---|---|---|
| run | `scars`, `carry` | the scars so far, the blow it was reborn from |
| run | `seg`, `pairs` | notes on the fight in progress (the chosen blow too), counts of two-move habits |
| run | `rooms`, `freeRoad` | all nine rooms in order, whether doors are offered |
| run | `ghost` | `null` or `{ key, scars, won }`, fixed when the run starts |
| run | `passed`, `mannerWas` | per card left lying, the fire it lay at; the manner last announced |
| run | `offer.gift`, `offer.doors`, `offer.other` | `card`, `heal`, `deny` or `null`; the two rooms; what the Rival takes behind the second |
| meta | `forge.last` | the last run's Rival: `{ key, won, run, done, scars, carry }` |
| meta | `forge.carry` | the scar the next run starts with |
| meta | `forge.made` | per `key`, `{ n: met at the altar, won: beaten, run: first met }` |
| meta | `forge.ways` | per `room.way`, fights won that way |
| meta | `rooms`, `manners` | how often each room was fought in and each manner announced |

A blow, a door and a card are saved the moment they are taken. A Rival enters `forge.made` when a run with six scars ends in the seventh fight, won or lost; the unlocks screen shows the gallery.

**Old saves.** A meta without `forge` starts with an empty one; broken entries are repaired. A run from before the Forge goes on without ghost or doors, in the classic order, and collects scars from the fights it still wins. Runs are stamped `run.req` 1: a build with a lower `R.Run.RULES` keeps such a run aside instead of playing it.
