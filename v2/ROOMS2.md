# Fights 1, 2, 4, 5 and 6 on the 2.0 rule

Five rooms, each one sentence on the shared rule (`fights/<id>.rule.js`, pure) and one place in the one look (`fights/_rooms.js` and `fights/<id>.js`). The Kiln (fight 3) is the core's. Open one with `?fight=nave`, `bell`, `wake`, `feast` or `moon`. They are not in the run's order yet (`main.js` is the core's).

| Fight | Sentence | Shape | His health, sloppy |
| --- | --- | --- | --- |
| 1 Nave | The loser steps back one stone and gets his whole hand back. No stone left behind him: out the door. | ground | 18, 0.6 |
| 2 Bell Tower | Every blow that lands comes back to its thrower's hand two exchanges later. | time | 28, 0.6 |
| 4 Wake | Without the coffin a winning blow deals only 1; land a blow with the coffin and he carries it. | a burden one carries | 22, 0.1 |
| 5 Feast | Land a Strike, a Guard and a Feint. The first to all three wins. | which kind of blow lands | 20 (you 20 too), 0.15 |
| 6 Blood Moon | Your last hand is his path: on it he hits double, off it 1, and repeating it yourself cannot kill. | your own past | 30, 0.05 |

Details that follow from each sentence and are in the code:
- Nave: two free stones behind each at the start; the winner gains the stone the loser gives up. An even tie goes to the one with fewer stones behind him, not to the one with less health (with the shared tie-break one point of his health flipped the whole fight).
- Bell Tower: a blow that came back is `slot.bronze`. It makes the next hit one smaller. If the whole hand came back first, the hanging blow is lost.
- Wake: he carries the coffin first. A carrier who loses takes 1 and keeps it.
- Feast: three marks for each fighter. A won tie counts as landing that kind. Health stays, so a fighter at 0 falls too. The blow that brings the third kind is also the ending, so the order in which you land your kinds decides what you do to him.
- Blood Moon: the first hand has no path. His weights on the screen already show double and 1.

## Bots on the real rule code (`node v2/tools/lab.js sentence=<id> n=300 skill=<1 - sloppy> hpR=<n>`, the Nave with `stones0=2`)

Wins in 100 against the game's own Rival (looks three ahead, thinks in `skill` of his turns), player health 30.

| Fight | Random buttons | Strike when he can | One turn ahead | Plans three ahead | Exchanges | Health left on a win |
| --- | --- | --- | --- | --- | --- | --- |
| 1 Nave | 48 | 67 | 72 | 82 | 11 to 15 | 19 to 22 |
| 2 Bell Tower | 38 | 35 | 68 | 80 | 13 to 14 | 9 to 11 |
| 4 Wake | 18 | 16 | 15 | 62 | 20 to 25 | 5 |
| 5 Feast | 16 | 14 | 36 | 61 | 16 to 19 | 7 to 10 |
| 6 Blood Moon | 25 | 8 | 22 | 59 | 15 to 19 | 9 |

The exact models of the six designers (the Rival at his best mix, lazy policies, dropped candidates) are in `/mnt/project-files/fights-1-to-6-2.0/<room>/rule.md`.

## What is weak or missing
- Bots only. No person and no fresh player has played a room.
- The Wake runs 20 to 25 exchanges, mostly hits of 1, and the right play is often to lose early in a hand on purpose.
- In the Feast and in the designers' Kiln candidate, being beaten is sometimes the better result. Players may feel robbed.
- The Nave teaches "your hand comes back when you are pushed" before the player has seen a hand run out. "Strike when he can" wins 67 there.
- The Moon's sentence carries three effects. One lazy policy ("beat the path") came within 10 points of perfect play in the exact model.
- He has one body in all five. The six bodies of the proposal (door bar, rope, hammer, horns, ladle, long sword) need the move library to draw another body, which it cannot yet.
- The place breaks open once per fight (at half his health or at the room's own moment). The last ending changes only small things in that picture, and only in the Bell Tower does it change the whole backdrop. The big moments are a line of text, a shake and a changed place, not yet staged scenes.
- Not registered for fight 7 (`R.Seven.slip`), and not checked at fight 7's health numbers.

`node v2/tools/test_rooms.js` checks each sentence against its own words.

## Fight 7
The Nave, the Bell Tower, the Wake and the Feast are registered as slips (`R.Seven.slip`), word for word. Against a Rival who never plays a random blow, a planner wins 77, 81, 86, 79 at his health 14 and 55, 61, 53, 45 at 26; random buttons 39, 43, 66, 36 and 22, 17, 4, 10. The Wake at 14 is too easy for random buttons: one point of his health is a cliff there.

## State on rule sheet 8 (25 December, after the first fresh players)
- The Bell Tower is reworked: "The bell keeps one landed blow two exchanges, then lands it again, or on its thrower if it is beaten." Designer's notes, played fights and dropped candidates: /mnt/project-files/fights-1-to-6-2.0/bell/v2/rework.md. `node v2/tools/lab_bell.js` has its own bots.
- The Wake and the Blood Moon change what a blow hits for only in the weight hook now, so the buttons are true (`test_shown.js` is clean for all five rooms). In the Moon a repeat of your own path weighs at most what leaves him at 1.
- One core line changed: `slotOf` starts from -1e9, so a weight below 0 (the Moon cancelling a waiting tie bonus) still finds its slot.
- Sheet 8 (LET GO, ties no longer by health) moved every number; about 20% of exchanges are now even ties in every room. Rough retune, 200 fights a line, random / Strike when he can / planner: Nave 18 and 0.6: 50, 68, 67 (broken: one button equals the planner). Bell Tower 24 and 0.5: 40, 39, 79. Wake 26 and 0.1: 39, 22, 69, still 24 to 26 exchanges. Feast 30 and 0.15: 15, 15, 55. Blood Moon 34 and 0: 18, 10, 57.
- Reworks of the Kiln, the Feast and the Nave exist as designers' candidates, not built in: /mnt/project-files/fights-1-to-6-2.0/<room>/v2/rework.md. The Nave's leaned on ties by health, which sheet 8 removed. The Kiln and the Feast wait for a goal about which kind of blow lands.
- No fresh player has played any reworked room.
- The Wake is cut to about half its length: both come to it with less health (you 16, he 14, sloppy 0.1). 200 fights a line: random 35, Strike when he can 22, one turn ahead 35, planner 66, 13 to 14 exchanges (before: 24 to 26). The coffin now stands over the grave, because the fighters change sides.
- First staged moments (`R.Rooms.scene`, a few seconds without bars and buttons, a tap skips): the bell tearing loose and falling with both on it, the coffin swung round out of the grave onto him, two specks crossing the moon and one shadow landing. They are flat drawings of my own, not yet in the move library's look, and none shows his body of that room.
- The Feast has a new goal (the rule thread's THREE KINDS, tested there with three text players: changed what I wanted 8, 7, 6; fun 7, 7, 7). The old sentence about beaten blows crossing the table is gone; every older Feast number in this file belongs to it. 300 fights at 20 against 20, sloppy 0.15: random 31, Strike when he can 27, one turn ahead 44, planner 54, 7 to 9 exchanges. Weak spots: random is a little above half a planner, the fight is short, and health sometimes ends it before the goal does. No player has seen it on the screen.

## Goals (25 December, later): the Nave, the Kiln and the Feast
These three no longer change numbers, they change how you win. Everything above about their old sentences is history. The goals come from the rule thread (/mnt/project-files/2.0-rules/GOALS.md). Health stays in all three; who loses by the goal keeps it on the bar (`R.Rooms.keepHp`).

| Fight | Sentence | Health you, he; sloppy | random / Strike when he can / planner | Exchanges (short, middle, long) | Ends by the goal |
|---|---|---|---|---|---|
| 1 Nave | A Strike does not hurt, it pushes one step (two if it would hit for 4 or more). A landed Guard takes one step back. No step left: out of the door | 16, 16; 0.6 (measured at 0.4) | 38 / 25 / 64 | 6, 11, 14 | 51% |
| 3 Kiln | Two heavy blows of one kind in a row win. Heavy is 3 or more | 20, 20; 0.45 | 35 / 31 / 60 | 6, 10, 14 | 52% |
| 5 Feast | A landed blow of 3 or more takes the dish of its kind. All three dishes win | 22, 22; 0.15 | 25 / 22 / 58 | 7, 12, 16 | 43 to 58% |

The first Feast of this family (each collects his own three kinds) was played on the screen by three fresh Claude players: changed what I wanted 8, 8, 7, fun 5, 6, 5, and two of three fights were over in 4 or 5 exchanges with no way back. With shared dishes a planner who is a dish or more behind still wins about 4 in 10.
A Strike in the Nave shows PUSH and the steps in place of its hit (`face` in the sentence, read by `R.Hud.hand`).

Three fresh Claude players on the screen, one sitting each, Nave, Kiln, Feast (before the last changes below): changed what I wanted 9 9 5, 8 7 8, 7 8 8; fun 8 8 5, 6 6 6, 4 4 7; fair 7 8 6, 6 4 4, 6 3 6. Changed after that, not played again: the Feast's dishes go only to blows of 3 or more (it was over in 4 or 5 exchanges in five of seven fights), the Kiln's card and threats (players read "in a row" as "without a hit in between"; it threatened with kinds already spent), the Nave shows the one who is out going through the door.
What two or three of them said about every room: underneath it is still the same counting, "see what he has run out of, press what cannot lose".

Second evening round. The Kiln: every heat stays (another kind used to cool it, and two of three players then never used the rule); 22 and 22, sloppy 0.45: 38 / 28 / 70, 4, 9, 12 exchanges, 95% end by the rule. The Feast with "3 or more": changed what I wanted 9 8 8, fun 8 7 6; its card now says a dish can be taken from him. The Blood Moon: the clause about your own repeat is gone (five of five players read the card backwards), 22 and 24, sloppy 0: 28 / 20 / 62, 12, 17, 22 exchanges for a planner (before 18, 26, 33). The Wake: bare hands do half instead of 1, no coffin blow passes 9 (a 15 once ended a fight), 18 and 16, sloppy 0.1: 31 / 18 / 68, 11, 13, 16 exchanges.

The Blood Moon's own goal (05:58Z on 25 December): the moon shows the five blows that ended your five fights, one at a time; who lands the shown kind takes it, three win. It stays until taken. 24 and 26, sloppy 0: 18 / 7 / 48, 8, 14, 18 exchanges, 40 to 68% end by the rule. If all five endings were Strikes: 15 / 28 / 35, the hardest path; five Guards 25 / 2 / 50. A short played scene shows the rule once before the first fight there. The copying rule before it was scored by three players: changed what I wanted 5 7 4, clear 4 5 2, fun 5 7 4. Same players: Kiln 8 9 9, fun 7 8 9; Wake 9 8 8, fun 7 5 7.

Three fresh Claude players on that Moon, two fights each: all three said the moon rule back right before their first press, two missed that health still ends the fight. Changed what I wanted 8, 8, and 7 then 5; fun 7, 7, and 7 then 3; clear 6, 5, 5. Three of the six fights ended by moons, three by health. Open: a won tie also takes the moon and no card says so; an untaken moon can hang for ten exchanges; being behind in health usually means being behind in moons.
Every rate in this file was measured before letting go cost 3 health (core baf858cd). Building is on hold until the plan of the full game is seen.
