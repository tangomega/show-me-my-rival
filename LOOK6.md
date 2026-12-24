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
3. **Fine pixels.** The layer has two pixels to a game unit: bake at double size and draw with `g.drawImage(cv, x, y, w / 2, h / 2)`. No checkerboard dither: use the ramps of `R.Pal.R7` with clean steps, as the places do (`R.Art.paint7`, brushes explained in `src/art/paint7.js`). Paint unlit but shaped; what should glow stands in the top one or two tones of its ramp, everything else stays below.
4. **Three depths** (soft and pale, sharp, near and dark) and **something always alive** that answers the fight.
5. **The rule is the biggest thing in the room.** Whatever shows the state (paces, the bell, the tide, wind, trust, eyes, heat, cups, lamps) must be read in half a second and must not change its meaning, position on screen or timing.
6. The mood is strange and quiet, not gore: no skulls, no blood on walls.

## Limits
Pictures are built in the game's idle time: a build is made of steps of 8 ms or less where it can be (generators), nothing is allocated in a frame, at most about 3 MB of canvas a room, and what a turning point needs is baked by `prime` before it is needed. Without WebGL the layers are only stacked: the room must still read.
