# The look of fights 1 to 6

The nine rooms are drawn with the means of the seventh fight (`ART7.md`), one step quieter. Rules and choreography: `ROOMS.md`.

## The bar
Judge it in the running fight, in motion, at phone size. A stranger who sees a room and then the seventh fight must take them for the same expensive game, and still be struck by the seventh. If a still of the room would not sell the game, it is not finished.

## What the rooms have now
- **The lens** (`src/gfx/lens7.js`): three layers of 360 pixels, two to a game unit, lit on the graphics chip. A room has it as soon as `R.Art.LIGHT6[id]` exists. `(q, t, cx, fy, o, st)` fills `q = R.Lens7.look`, exactly as `R.Art.LOOK7[id]` does (`src/art/look7.js` for simple ones, the end of `src/art/place7_1.js` for a rich one). `R.Art.light6 = { lamp, flick, mix }` helps. Each room defines its own light at the end of its art file. `o` = the room's live options, `st` = the stage.
- **The bodies**: the player is `ash7`, the Rival `r1` (`src/art/body7_r1.js`), a younger, plainer Penitent. No gold on him.
- **Effects** `fx7` and `hit7`: chips, slabs, dust, lamps on the blow, afterimages, all by themselves. In a phrase `kit.hit.<call>` works as described in ART7.md, "Blows".

## Kept for the seventh fight
Gold in the breaks, the wheel, the seven places and their impossible facts (ART7.md, "The wrongness"), full-screen impact drawings (`peak`), the long held follow-through (`iaidraw`), the pairs `catch / caught` and `hurl / flung`.

## How a room is painted
1. **One lamp, one dark that is a colour, one accent.** The lamp must be a thing you can see, and the light in LIGHT6 sits exactly on it (mind parallax: a thing at world x with parallax p stands at x - cx * p).
2. **The bodies win.** Behind them (from the floor to 80 units above it) the picture stays in its lower half of values with soft contrast. Squint: two silhouettes, the lamp, the room's rule, in that order.
3. **Classic pixels** (ART7.md, "The classic pixel"). The picture that is shown is 180 pixels wide. Nothing thinner than one unit, three flat tones a form, big plain shapes, hard edges, no texture by formula, no speckle. Every room gives `q.pal` in its LIGHT6: 20 to 32 palette indices, the bodies' colours included, or the lens swaps them.
4. **Three depths** (soft and pale, sharp, near and dark) and **something always alive** that answers the fight.
5. **The rule is the biggest thing in the room.** Whatever shows the state (paces, the bell, the tide, wind, trust, eyes, heat, cups, lamps) must be read in half a second and must not change its meaning, position on screen or timing.
6. The mood is strange and quiet, not gore: no skulls, no blood on walls.

## Limits
A room is painted by a generator in short steps. `ROOMS[id].warm(ms)` does a few, `prime()` the rest. `R.Art.room6idle(id)` (light6.js) is called every frame by the title, the relic and the fire, for the next room or for both rooms behind the doors; the picture on a door appears once its room is painted. Nothing is allocated in a frame, about 5 MB of canvas a room at most, and what a turning point needs is painted before it is needed. Without WebGL the layers are only stacked: the room must still read.

`node tools/perf6.js speed` times every room on a slowed-down processor, `node tools/perf6.js flash` counts light/dark swaps in a second (no more than three pairs).

## How each fight opens and turns
| Room | Opening | Turning point |
|---|---|---|
| Nave | He shuts the great doors and runs the whole church, the candles dying behind him; his first blow drives you back | A clash blows out the candles, silence, the doors burst open and daylight comes down the aisle |
| Vespers | One lamp, two lamps, the bell: he drops out of its mouth and lands three blows, one per move | Struck from both sides the bell cracks, the slat wall falls, the moon fills the room |
| Leak | Only the reflection walks in, and it strikes you; then the body rises in another stance | Both blades enter the water, every drop stops, the world flips |
| Draught | He crouches in the window, six candles die, one Strike spends them | You throw the wind at the arch, the wall falls, the sun is enormous |
| Wake | Tapers light, a shadow rises on the wall, you copy it | The second ghost cuts the light; darkness, moonlight, everyone stands |
| Blood Moon | You repeat one cut and an eye opens; the third time he is there with your blade in his hand | A cut in mid-air crosses the face, the eyes shut, the eclipse, one burning eye |
| Kiln | The iron door and his sword heat together through the four heats; he cuts the door in half from inside | He strikes the anvil, the fire goes out, the wall splits up to the vault |
| Feast | The host fills your cup, the cups swap, the wine is poured over a covered dish: under it is the Rival | He crashes into the china; black, only lenses and cups; the host leans in, candles out, cloth red |
| Stage | The curtain opens on black; he rehearses the three moves and each lights its lamp | Both blades cut the moon's ropes, the night falls down, the house lights go up |

A tap skips an opening. The finishing blows belong to `room.outro` in `_trials.js`.
