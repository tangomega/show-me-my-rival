# Show Me My Rival: the Building

A new game in this repository, separate from the first game at the root. You walk into the Building. The Rival is the
record of what you did there, and he bets on what you do next. Play it by opening `building/index.html`.
Moving is point and click: tap or click the floor to walk there, and an opening to go through it.

## The rule

- **The record.** He keeps three lists: the direction you took at each choice, each blow you led with, and the moment
  you answered him. From them he bets on your next act. The record lasts between visits (the title screen can wipe it).
- **Doors.** Where a place has more than one direction, he bets on one. His tune, the only tune in the Building, comes
  from that door. Going his way does nothing. Crossing a bet he is sure of starts a meeting.
- **Meetings.** There are three blows and nothing else: **strike, guard, feint**. Guard beats strike, feint beats guard,
  strike beats feint. There is no health. The floor between his door and yours is a line of steps, and the meeting ends
  when one of you is at a door. When he moves first you read his body (weight back is a strike, sinking is a guard,
  leaning in is a feint) and answer; earlier is worth more, but he is ready for the moment you usually pick. When he
  waits, you move first, and he throws what beats the blow you usually lead with. He only ever leads with blows you
  have led with.
- **After.** Win, and that weight is lighter; he is down, and you can walk on, hit him again, or wait for him to stand.
  Lose, and he carries you through his door. Nobody dies.
- **The end.** The way out is the door you came in by. Outside, the game draws the path you took: red where you went
  his way or were carried, white where you crossed him.

## What is built

Part 1 of the settled map: 22 places from Existence to Climate and seasons, with Person, Love, Nothing and the first
places of outer space, three hidden ways, and the roof. The roof has one unlit way up from Love and leads nowhere.

## Layout

| Path | What it is |
| --- | --- |
| `src/rule/` | The record and the meeting. Pure; no page needed. |
| `src/world/` | The map (`map.js`) and one visit through it (`journey.js`). Pure. |
| `src/art/`, `src/audio/`, `src/game/`, `src/main.js` | Drawing, sound and play in the browser. |
| `plates/` | The paintings of the first four rooms (Existence, Difference, Number space change, Nothing). There you see the place from behind yourself and point at its openings; a meeting is always seen from the side. |
| `tools/build.js` | Writes `index.html`, one page with everything inside it. |
| `tools/test_rule.js` | The three blows, the record, and seven kinds of simulated player against him. |
| `tools/test_walk.js` | The map, the roof, the hidden ways, and simulated walkers. |
| `tools/play.js` | Plays the built page in a real browser (needs Playwright). |

```
node building/tools/build.js     # rebuild the page after changing src/
node building/tools/test.js      # build, then run every check
```

Add `?notes` to the address to see what he knows while you play. The game itself never tells you.
