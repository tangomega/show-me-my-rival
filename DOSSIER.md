# The dossier

The Rival keeps a book about you. It is a screen to read, and it is part of every run: what it wrote is used against you, and can be used against it.

## 1. The loop

1. **You fight.** It counts what you do on the first turn, after you are hurt, after a hit of yours, after a clash, and after each of your own moves.
2. **At the fire** (after fights 1, 3 and 5; in the first run, which has no doors, after 2 to 5) it lays out two or three pages. A page is one habit: a moment, a move, and 1 to 3 drops of ink. You burn one. It keeps the others, two at most. The pages take the place of the doors at that fire, so there are never more than two choices between fights: pages and a card, or doors and a card. At a fire with doors it only writes: if it holds fewer than two pages, it fills them up by itself.
3. **In fights 2 to 6** a page opens on every turn it is about. A label under the fighters shows the habit, the ink, and what the Rival may do about it.
4. **You choose.** With m the move that is written, a the move that beats it, and b the move that beats a:

| You play | It plays | What happens |
|---|---|---|
| m, as written | a | It hits for the ink more. Ink +1. |
| m, as written | anything else | Ink +1. |
| b, the lie | a | You hit for the ink more, and the page is torn up. |
| anything else | | Ink -1. At none left the page is crossed out as wrong. |

So a page with one drop is a small risk, and a page you have fed to three drops is a certainty: it answers every time, and the lie always lands. Feeding costs you, because each time you do as written it may be right.

| Ink | How often it plays a |
|---|---|
| 1 | 1 time in 3 |
| 2 | 1 time in 2 |
| 3 | every time |

When it does not play a, it plays one of the other two. Everything except the sealed move itself is on the screen before you choose.

## 2. Where the book stays shut

Fight 7, the first lesson, the very first fire of a new player, the Leak and the Wake (both already have a rule about what it plays), the bell of Vespers, a strong wind, under an open eye, the turn it hides its stance, any turn on which a move is locked, and the turn its heavy blow is about to fall. One page at most is open: the one with the most ink.

## 3. From run to run

The page with the most ink goes along into the next run, with two drops at most. It is the only page that can be open in fight 1.

## 4. The book itself

Five leaves, from the title and from the fire: **you** (its sketch, the pages it holds, the ones it lost and how), **habits** (what the brain has learned over all runs), **it** (its mask, its signs and whether each was seen without a lie, lies caught, Rivals you made), **map** (where your endings lead) and **past** (the record, lies it believed, pages burnt).

The hand follows your endings (`R.Karma.mood`): plain at first, an autopsy for the ruthless, letters for the merciful, entries that take themselves back for the deceitful. Only the words change, never the rule.

Karma is not touched: burning, feeding and lying to the book give no character. Only the six endings do.

## 5. Code

Rules `src/game/pages.js` (constants in `TUNE`), words `src/text/pages.js`, drawing `src/scenes/_pages.js`, the fire `src/scenes/bonfire.js` (step 6), the fight `src/scenes/_trials.js`, the book `src/scenes/dossier.js`. Tests: `node tools/test_pages.js`. In the sim `--set A.PAGES=0` turns the rule off and `--set A.FEED=0.7` makes the adaptive bots plant lies.
