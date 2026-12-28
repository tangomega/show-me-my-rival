# The Forge

Why a run is never only a run: the first six fights build the Rival you meet in the seventh. Rules: `src/game/forge.js` (`R.Forge`), `src/game/run.js`, and in `src/game/boons.js` the keystones, scars and manners. Words: `src/text/forge.js`. Drawing: `src/scenes/_forge.js`, `src/scenes/_ghost.js`. Checks: `node tools/test_forge.js`. The rooms are in [ROOMS.md](ROOMS.md), the seventh fight in [SEVENTH.md](SEVENTH.md).

## 1. You choose the last blow

When you win one of fights 1 to 6 the Rival goes down on its knees and waits. You end it with a move of your choice, whatever move really won. Nothing hurries you. That blow does two things: it leaves a scar (§2) and it gives you something at the fire.

| Blow | What you get at the next fire |
|---|---|
| Strike | one card more (four instead of three). If four are already on the table (Dealer's Thumb): one of them is a keystone (§10) |
| Guard | 6 HP on top of the ordinary 3. If you are missing 3 HP or less: +2 maximum HP, and 2 HP on top of the 3 |
| Feint | the Rival takes no boon at this fire |
| The same blow as last time | nothing |
| Let it bleed (only if it bled to death) | nothing, but it learns no move either |

- "Last time" is the fight before, or for fight 1 the carried scar (§3). With neither, every move pays.
- Each button shows what it gives, what the scar will cost, and the body of the Rival it would become (§7). In the sixth fight NEW marks a Rival you have never met at the altar.
- Close the page at the kneel and the choice is still waiting when you come back.

## 2. Scars

The chosen blow stays on the Rival for the rest of the run.

| Scar | What it does in later fights |
|---|---|
| Strike (`S`), Guard (`G`), Feint (`F`) | takes 1 damage off that move when it lands, once per scar in each fight |
| Blood (`B`) | closes 1 turn of bleeding, once per scar in each fight |

- Two Strike scars mean two of your Strikes in each fight deal 1 less. All charges come back in the next fight.
- **A hit is cut once at most.** If a manner (§4), another scar or a boon has already taken something from it, a scar takes nothing and keeps its charge.
- **A big hit lands whole.** In the six rooms nothing lessens your hit when three tension pips are lit or when the room itself adds 2 or more: no scar, manner, boon or fortify. An exchange you win there always deals at least 1.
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

There are nine rooms and a run holds six. After fights 2 and 4 you choose the room of the next fight from two doors. After fights 1, 3 and 5 the pages lie in their place (`DOSSIER.md`), unless it has written none.

- **New rooms first.** Rooms you have never fought in are spread to the front of the road, so that doors keep showing them.
- **A refused door goes to the end of the road.** With nine rooms the first four fires never show the same room twice; the fifth offers two you refused before. No room is fought in twice in a run.
- Each door shows the room, its own way of winning (gold until you have won that way once, counted at the end of a run), and the boon the Rival takes if you go through it. It drafts once per door; the other draft is dropped. After a Feint it takes nothing behind either.
- Your cards are the same behind both doors. **Cards you leave lying stay away for the next two fires**, as long as at least eight others are left to draw from.
- The first run has no doors and walks the classic order (Nave, Vespers, Leak, Draught, Wake, Blood Moon), as does every run until the tutorial has been seen.

## 6. The ghost in fight 4

The Rival of your last run comes back in the fourth fight, whatever the room and whether you beat it or not. It needs only one scar. If a run ends before its fourth fight, the ghost it held waits for the next run, ahead of the newer Rival (`meta.forge.wait`). It fights with the scars it had then (one to six) instead of this run's, without the carried one, and in the manner of its own temper. The doors before it say "Behind both, an old face waits.", its card "You beat it once." or "It outlived you." Beating it leaves a normal scar on the new Rival.

There is no ghost in your first run, or when none is waiting and the last run ended before its first scar.

It arrives in the dark, its wounds light up in the order you made them, they open again as its health falls, and it comes apart along them. A ghost with fewer than six scars shows the same wounds again to fill six; its rules use only the real ones.

## 7. Who it becomes

A Rival is a body and a temper: `S.trust` is "The Smiling Butcher". 11 bodies x 6 tempers make 66, and all can be reached. From the second scar on every fire says what it is becoming.

**Body: which moves made it.** Each move collects weight (`R.Forge.W`), then the three become shares:

| Source | Weight |
|---|---|
| Moves you played in a fight, shared by how often | 1.75 per fight |
| Moves you won exchanges with, shared the same way | 0.5 per fight |
| The blow you ended the fight with (Blood adds nothing) | 1.25 per fight, 2.5 for the sixth |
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
| run | `slip` | its two signs and their counts: `{ a, b, n: { sign: [lies, times seen] } }` (§11) |
| run | `rooms`, `freeRoad` | all nine rooms in order, whether doors are offered |
| run | `ghost` | `null` or `{ key, scars, won }`, fixed when the run starts |
| run | `passed`, `mannerWas` | per card left lying, the fire it lay at; the manner last announced |
| run | `pMaxHp` | your maximum HP: 26, and 2 more for each such Guard gift |
| run | `offer.gift`, `offer.doors`, `offer.other` | `card`, `rare`, `heal`, `vigor`, `deny` or `null`; the two rooms; what the Rival takes behind the second |
| meta | `forge.last` | the last run's Rival: `{ key, won, run, done, scars, carry }` |
| meta | `forge.wait` | the ghost a run never reached, `{ key, scars, won }` or `null` |
| meta | `forge.carry` | the scar the next run starts with |
| meta | `forge.made` | per `key`, `{ n: met at the altar, won: beaten, run: first met }` |
| meta | `forge.ways` | per `room.way`, fights won that way |
| meta | `rooms`, `manners` | how often each room was fought in and each manner announced |

A blow, a door and a card are saved the moment they are taken. A Rival enters `forge.made` when a run with six scars ends in the seventh fight, won or lost; the unlocks screen shows the gallery.

**Old saves.** A meta without `forge` starts with an empty one; broken entries are repaired. A run from before the Forge goes on without ghost or doors, in the classic order, and collects scars from the fights it still wins. Runs are stamped `run.req` 1: a build with a lower `R.Run.RULES` keeps such a run aside instead of playing it.

## 10. Keystones: cards to build a run on

Eight rare cards only you can hold (`key: true` in `R.Boons.list`). They never turn up among the ordinary cards and need no unlock. One lies among the cards at fires 2 and 4 (`KEY_FIRES` in `src/game/run.js`), and at any fire where a Strike finish buys a rare card (§1). It takes the place of an ordinary card. One you leave lying stays away for the next two fires.

| Card | What it does |
|---|---|
| Oath of Steel, Stone, Smoke (`oath_S`, `oath_G`, `oath_F`) | your Strike, Guard or Feint deals 1 more for each fight of this run you ended with it, at most 4. No scar cuts that move |
| Open Vein (`open_vein`) | your first hit each duel makes it bleed, and it never stops |
| Glass Heart (`glass_heart`) | your hits deal 2 more, hits on you 1 more |
| Held Breath (`held_breath`) | a clash lights all three pips at once and costs you 1 HP (never the last one). At three pips it does nothing |
| The Long Fall (`long_fall`) | each win in a row deals 1 more than the last, up to 3 more |
| Restless Hands (`restless_hands`) | a move you did not play last turn hits for 2 more |

An oath grows with every such ending, also when the same blow as last time gives nothing else. The carried scar does not count for it.

## 11. The slip: a lie you can learn to spot

Every run's Rival has two small signs on its body while it stands: a puff of breath, a flare of the eye, a drop, a falling feather or dust at its heel. One of them (`run.slip.a`) gives away a false stance. The other (`run.slip.b`) comes with any stance (`SLIP.IDLE`) and means nothing. The game never says which is which. After the exchange it only counts: "ITS BREATH: 2 LIES OF 3", also on the Rival's page of the boon ledger. The next run always has another telling sign.

How often the telling sign comes (`R.Forge.slipOdds(duel)`):

| Fight | with a lie | with a truth |
|---|---|---|
| 2 and 3 | 0.5 (`LIE`) | 0 |
| 4 to 6 | 0.5 (`LIE`) | 0.1 (`BLUFF`) |
| 7 | 0.75 (`LIE7`) | 0.35 (`BLUFF7`) |
| 7, last act | 0.95 (`LAST`) | 0.6 (`FAKE`) |

In fight 7 most lies carry the sign, because testers found an unsigned lie there unfair; the bluffs keep the sign from deciding the fight. In the last act the sign itself is worth little, and a still body can nearly always be believed. The Rival says once that it knows you watch, if you have caught it at least twice.

A sign never says which of the other two moves is coming. There is none where the stance is not one plain claim: two stances in the water, the bell's three, a string, an unshown stance, and the first fight ever.

`R.Forge.slip(run, duel, turn, sealed)` is read off the seal and the run without any dice, so a reload shows the same sign. `src/scenes/_forge.js` draws it (`slipSign`). It stays until the player chooses, in pale colours edged in black, at the eyes the stage reports (`st.face(actor)`, optional) or at a fixed offset per stance. In the sim `--set A.WATCH=1` gives the adaptive bots a player who knows the sign and its odds from the first turn, so it is an upper bound: `--quick`, two chains of 400 runs, adaptive 54% and reader 56% of runs, 75% and 80% of arrivals at fight 7, against 22% and 32% of runs without it.

## 12. The omen: what your fighting calls

From the fire after fight 4 on, the Rival says which middle movement of the seventh fight your fighting is calling, and why (`omen_<id>`; at the last fire `omen_last_<id>`). `R.Run.omen(run)` is the louder of the two movements that would come if the seventh fight began now. It is null, and the Rival says something else, when that movement owes little to how you fought (a score under `OMEN`), so that the reason it gives is true. After fight 6 nothing changes any more, so the last omen always comes.

Under the cards the fire names the place itself: THE LAST FIGHT, IF YOU GO ON (at the last fire: THE LAST FIGHT HOLDS) and the movement's name (`omenHead`).
