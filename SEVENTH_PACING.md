# The seventh fight, twenty minutes: play, not watching

The goal: about twenty minutes, scenes of up to twenty seconds, and at no point a player who only watches. The rules of the fight are in SEVENTH.md; this is its shape in time.

## The law

1. **Hands on it every eight seconds.** On average a choice that matters comes every 8 s, and none is ever more than 12 s away. Six set pieces may break this, each once, each paid for by something the player did.
2. **Length is won, not given.** A long scene is long because the player keeps going. Nobody has to sit through one.
3. **Time waits for the player, never the other way round.** Where a choice comes the picture all but stops, blades a hair apart. No timer, ever.
4. **What you chose is what the body does.** Each choice changes the next movement of both bodies from the exact pose they are in. If two choices would look the same, it is not a choice.
5. **Nobody knows who wins before the blade arrives.** The first two thirds of a scene look alike for a win and a loss.

## Press on, or break off

The recommended answer to "watching". It stands on the three moves and adds one question.

- You win an exchange. The blow is not struck home yet: the picture stops in the middle of it, and its damage is **held**, shown in gold on the Rival's bar.
- **Break off:** the held damage lands, and you shed posture. The scene ends there, about 2.5 s later.
- **Press on:** choose Strike, Guard or Feint again, from that pose. Win: more is held (+4, then +5, then +6), and the scene climbs to its next, wilder part. Clash: nothing changes, you are asked again. Lose: half of what was held lands, he turns it round, and you take the blow.
- The fourth link is the peak of the scene: one of the big finishes, 6 to 8 s, whole.
- It works the other way too. When he wins, he may press. You choose from the ground, from the wall, from the air.

So a twenty-second scene is four choices, and it exists because the player dared. The sign on his body can be read in the frozen pose; that is what a press is decided on.

Is it a real decision? Worked out exactly for a player who can read half of the links (62% won, 18% lost) and guesses the others (36% / 34%), in health points against breaking off:

| Held | Press with a read | Press blind |
|---|---|---|
| 4 | +3.2 | +0.4 |
| 9 | +3.8 | 0.0 |
| 16 | +3.7 | -1.2 |

Pressing every time earns 6.8 for a good player and 1.7 for a weak one, who does better with 4.0 by breaking off. With smaller rises (+3 +4 +6) or with nothing kept on a loss, breaking off is nearly always right, and the long scenes would never be seen. So the numbers are +5 +7 +10 and half kept, until the sim has played them.

## The twenty minutes

| Time | What | It feels like | Choices |
|---|---|---|---|
| 0:00 | He stands up. Your first choice comes within 15 s, before his name does | dread | 1 |
| 0:20 to 4:30 | **The Altar.** Short scenes, one rule. Chains stop at two links. At 2:30 the wheel turns under you: the blow you trusted is dead. First long scene at about 3:00 | learning, then losing it | 24 |
| 4:30 | The floor goes. Set piece 1: you fall, fighting, and choose once on the way down | shock | 1 |
| 5:00 | Kneel. Rain. Cut deep, breathe or unbalance | the first breath | 1 |
| 5:20 to 9:30 | **Second place.** Fast. Chains to three links, he begins to press too. Half-way the place itself turns against you | climbing | 28 |
| 9:30 | Set piece 2, the false ending: another one every run | relief, taken away | 1 |
| 10:00 to 14:00 | **Third place.** Slow. Few sounds, long stillness, each choice worth twice as much. The lowest point: something of yours is taken | fear | 18 |
| 14:00 | Set piece 3. No music. Nothing to choose for the only time, 15 s | silence | 0 |
| 14:20 to 18:30 | **Show me my rival.** Your own six fights come back as his moves, one after another. The places cut into each other inside a chain. Chains to four links | everything at once | 30 |
| 18:30 | The last exchange. One choice, 20 to 25 s, no skipping the first time | the peak | 1 |
| 19:15 | End it, lower the blade, or take the mask | after | 1 |

About 105 choices in twenty minutes; 75 to 80 of them are exchanges, the rest press or break off. A rule that belongs to a place happens at least twice before the place can end.

## The second time

- Scenes the player knows start near their landing (`R.Scenes7`): a known fight is nearer 12 minutes than 20, and what is new in it plays whole.
- The two middle places, the false ending, the opening, his temper and the scenes that quote the six fights differ from run to run.
- Dying at minute 18 must not cost 18 known minutes. The fight gets shorter by itself where it was seen; nothing is unlocked and nothing is skipped that is new.

## How we find out

`node tools/pace7.js` plays the fight in the real build and prints where the player waits: every stretch without a choice, the longest ones, choices per minute, by movement.

The fight as it is today (f49218b, four fights): 13 to 22 choices, one about every 4 s, 1 to 1.4 minutes of picture and 2 to 3 minutes in all; the false ending and the Thief's theft are one wait of 23 s. The choices must stay as close together while the fight grows tenfold.

Testers play each prototype and the present fight, in a different order each. They note, at the moment it happens: *I was watching*, *I wanted to skip*, *I forgot the rules and just fought*. A prototype wins when it has the fewest of the first two and the scene its testers retell afterwards. Scripted testers can judge choices, clarity and pictures; only a person at a screen can judge the wait.

## Proposed: what you took

Every room of fights 1 to 6 holds one thing. Win the room its own way (`R.Trials` `ways[0]`) and you carry it off; win by force and he has it. Nothing explains this. In the seventh fight a fourth slot opens beside the three moves, and each thing works once, for whoever has it. The first run is a surprise; in the second the player looks at every room differently. No unlocks: it starts from nothing in every run.

| Room | Thing | What it does, once |
|---|---|---|
| Nave | the door | this exchange does not happen |
| Vespers | the bell | the next hit to land, whoever's, deals 4 more |
| Leak | the reflection | its owner plays two moves, the better one counts |
| Draught | the wind | all three pips light at once |
| Wake | the ghost | takes the next blow whole |
| Moon | the eye | yours: his next stance is no lie. His: it is hidden |
| Kiln | the coal | the owner's next hit deals 3 more |
| Feast | the cup | the next hit gives back the last one taken, at most 5 |
| Stage | the curtain | the last exchange never happened, not even a death |

Rules: `src/game/things7.js` (in the build, called by nothing yet), checked by `tools/test_things7.js`. In a copy of the sim (400 runs, 2 seeds; the winner of the seventh fight, for a stance reader who knows the sign / the adaptive bot / the habit bot):

| | reader | adaptive | habit |
|---|---|---|---|
| no things | 75% | 69% | 11% |
| all six yours | 88% | 82% | 18% |
| all six his | 60% | 57% | 8% |
| as the bots won the rooms | 77% | 67% | 7% |

So it matters and decides nothing alone. The rooms are not ready for it: bots win the Wake its own way nine times in ten and Vespers three in four, but the Nave, the Leak, the Stage and the Moon one time in five or fewer. Those have to move towards one in two.
