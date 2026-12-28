# The Duel, read from his body: the concept

Status: being built (Frank kept three main last fights: the Hunt, the Duel, the Liar). Files at the end.

## In one sentence

He never lies to you once. He is simply better than everyone you have met, he is watching you as closely as you watch him, and he will not take a single advantage you do not take first.

## What makes it the ultimate fight scene in its own way

The Hunt is noise that never stops. The Duel is silence, then one stroke, and the whole landscape answers it. The model is the sword duel where two people stand still for a long time and it is over in a blink. Nobody is beaten into the ground here. The spectacle is precision, and its size: plains open, clouds part, a sword as tall as the sky hums when it is struck.

## How it plays

You still read his body: he leans back for a Strike, sinks for a Guard, leans in for a Feint. In the Duel his body always tells the truth. What makes it hard is speed, long stillness before he moves, and that he learns you.

1. **His stroke.** He stands still for one to five seconds. Then he moves, once. You read him and answer. The sooner you answer, the deeper you cut.
2. **Your stroke.** This is new. He lowers his blade and gives you the turn. He shifts from one stance to another, honestly, and you choose the moment to strike. Your blow needs a quarter of a second to arrive, so you strike at where he is about to stand still, not at where he was.
3. **He watches you.** A small paper card shows which blow he expects of you, taken from your own last eight answers. The card never tells you what to press: the blow that beats your habit comes hardly oftener than any other. But when it comes it is faster and hurts more, and answering it right cuts him deeper. A press that comes sooner than anybody can see is a guess, and a guess cuts nothing. So reading only the card, or guessing, loses (bots: 0 to 21 of 100 fights a stage). He also notices when you answer: always too early, and a second stroke follows at once; always waiting for his foot, and his foot and sword come together.
4. **Same terms for both.** Two deep cuts running knock the sword out of his hand. He stands there empty-handed and you decide: cut him for free, or wait while he picks it up. Whatever you do, he does to you when yours is knocked away. If you waited, he waits, and he gives you his hand the first time you fall. If you cut him, he cuts you, and nobody helps you up.

## The four stages: one day

| Stage | Place | What is different to play |
| --- | --- | --- |
| Before day | A black plain of planted swords, one for everybody ever let go here | Mostly single strokes. You learn stillness and speed. |
| Sunrise | A stone bridge over fog, your shadows three times your size on the paving | Strict turns: his stroke, your stroke, his stroke. |
| Noon | On the guard of the great sword, above the clouds. A white page, two black bodies | The long phrase: 3, then 4, up to 7 true strokes on one beat, each a little faster. One miss ends it. |
| Last light | Under the great sword, half the plain white, half black | Five cuts each, no difference between you. Either may begin. Wait and he strikes, or strike first while he stands. |

## The biggest moments

1. **The first stroke.** A long silence in the dark field. One blow. A cut opens across the whole plain, and hundreds of planted swords ring one after another.
2. **His sword lands at your feet.** The music stops. The game waits as long as you like. Nothing on the screen tells you which choice is right.
3. **Seven strokes above the clouds.** Two black figures on a white page, one beat, blades meeting faster and faster, until the last one parts the clouds and the plain is seen far below.
4. **The fall along the blade.** Noon breaks, he salutes, both step off, and you fight falling down the length of the great sword. (Drawn already.)
5. **The last crossing.** Sunset, both on the last cut. You pass each other once. Both stand with their backs turned. Then he kneels, because he chooses to, and the great sword falls behind him without a sound.
6. **If you lose.** He plants your blade beside you and keeps watch over you for a day and a night, then holds out his hand. (Drawn already, the best rated scene of the older version.)

## What it says about the player

You get this fight by letting Rivals live. So it asks the question that is left: were you fair because it was right, or because it was easy? Here being unfair pays. The free cut takes about a quarter of his health. He is the only final Rival who is what you were, and he treats you exactly the way you treat him.

After he kneels there are the three choices, and this is where they weigh most: break the one who was fair to you, let him up, or betray him.

## The honorable player's movement

Light and exact: half a step instead of a leap, one cut instead of five, a blade turned aside with two fingers of steel. Shared with the thread that builds violence and class by karma.

## What could go wrong, said plainly

- **Stillness can be boring.** If a wait has nothing in it to watch, it is dead time. Waits are longest only in the last stage, and he must breathe, shift and look at you.
- **Subtle must not mean unclear.** Frank already finds blows and results hard to tell apart. So he is fast, but his three leans stay as large as in the rooms, and after each stroke both signs are shown, the winner standing and the loser struck through.
- **The free cut can become plain arithmetic.** In the older version players nearly always cut the fallen Rival, because it paid, and never felt it as a choice. Waiting has to be worth about as much, and what he does later must be felt.
- **Your stroke is a new thing to learn** at the very end of a night. It appears once, alone, in the first stage. If it still confuses, it can be taken out and the fight stands without it.

- **The first stage is the closest to an ordinary room.** A player with good eyes who ignores the habit card meets single true strokes there, only faster. The other stages do not have this problem.

## If mercy was mixed with something else

- **Mercy and ruthlessness:** his body still never lies, but the courtesy is gone. If your sword is knocked away he cuts you, nobody holds out a hand, and the silences are half as long.
- **Mercy and lies:** his strokes stay honest and he keeps every courtesy, but on your turn he shows a stance he does not mean to keep.

## Files

`v2/src/duelwatch/`, only in the `--watch` build (`node v2/tools/build_night.js --watch`), at most 300 KB.

| File | What |
| --- | --- |
| `duelw_a.rule.js` | the rule, no drawing. Bots: `node v2/tools/watch/duel_bots.js` |
| `duelw_fight.js` | one hour: what comes after what, and `R.DuelFlow`, the list of scenes with a plain way for each |
| `duelw_run.js` | four hours in a row, the save, the page after each |
| `duelw_z_body.js`, `duelw_z_ui.js` | his three leans in his own coat, his foot, what is on the screen, the rule cards |
| `duelw_z_his.js` | what he does to you |
| `duelw_z_yours.js` | what you do to him, and the sword on the ground |
| `duelw_z_song.js`, `duelw_z_last.js` | the phrases of noon, the last crossing |

The place, his body and the ends of the hours are the older `v2/src/rooms/duel_*.js` (`v2/DUEL-SOOT.md`). Film and sheets: `v2/tools/watch/duel_film.js` (its first lines say how).

## The bar for every scene

1. Which blow it was and who won it is clear in one third of a second, without reading.
2. One idea in one sentence that only this fight can have: stillness, one exact movement, and the landscape answers.
3. Your movement is light and exact: half a step, a turned wrist, one cut. No beating, no screaming speed lines, no pile of sparks.
4. He is courteous in every picture. He never hits you on the ground.
5. No scene twice in a row, and a stroke in the middle of a phrase never longer than 0.24 seconds.
6. Short: 0.6 to 1.6 seconds for an ordinary cut, 2 to 3.5 for a deep one the first time it is seen, 3 to 5 for the sword on the ground, 6 to 10 for the last crossing.

## After the first two critics (28 December)
- What you see when you press is what you fight. His stance no longer changes under your blow, and in the last light his own stroke is announced, with 0.42 s between.
- Two equal blows hurt both alike and kill nobody. Pressing within 0.34 s is a guess: it cuts nothing, and a tie then costs only you.
- Every miss has its word: TOO EARLY, TOO LATE, SAME BLOW, LATE.
- Sunrise is a blow for a blow: you attack first, he answers at once.
- He loses his sword at most once in the night and once at sunrise, never at noon.
- `R.DuelFlow.breath(n)`: the music goes low while he stands and out when his weight moves, until steel lands (`R.Audio.still`). Noon's phrases stay loud.
- The sign comes 0.13 s after the steel, smaller, over their heads (`late`, `small` in `R.Sign.hit`).
- Open: what it costs to cut him while he has no sword; wounds that stay on him; noon's white blades on a white sky; one piece of music for the whole fight.

## In the night, and three weak points (28 December)

- The last door of the `--watch` build opens to the Duel: on the first night for whoever let him up most, later for whoever comes out at the peak. The Liar's door is still closed.
- **Wounds** (`duelw_z_wounds.js`): read off his bar, nothing heals. Two cuts in the first hour, a shorter scarf in the second, a cracked mask from the end of it on, a ragged hem at noon, and at last light a piece of the mask is gone, with nothing behind it.
- **Noon**: a dark edge goes round the blades, and round nothing else (`dark()` in `src/rooms/duel_body.js`).
- **Music** (`src/audio/music_duel.js`): one tune, four ways. A far flute that waits, the slow three, great drums with horns, two strings in a round. The closer the end, for either of you, the more of it plays.
