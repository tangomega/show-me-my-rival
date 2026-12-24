# The look of the seventh fight

One art direction for everybody who draws for duel 7. Rules, timing and choreography are in `SEVENTH.md` and are not changed by anything here. Fights 1 to 6 keep their own look.

## The bar
The owner: "absolutely pristine", "visual design as if it came from a AAA studio", "worth a $60 price", "something that can be sold on Steam". Judge everything in the running fight, in motion, at phone size. If a screenshot of it would not sell the game, it is not finished.

## The idea: he is mended with what you did to him
He is a saint of your own making. Six ways you killed him stand behind him as a halo of blades. **Every break is filled with gold.** Each movement breaks him further and mends him brighter: a hairline of gold in a porcelain mask at the altar, and at the still water a figure that is mostly gold seams, with you underneath. Gold is the only thing that runs through all seven movements. It is never decoration: gold on him marks where he was broken.

## Five laws
1. **One lamp, one accent.** Every place has one key light with a source you can see, a dark that is a colour (never grey, never black mush), and one accent. Everything else stays quiet.
2. **The bodies win.** Behind the fighters (from 80 units above the floor down to it) the place stays in the lower half of its values with soft contrast. Detail and brightness go above that band, to the sides and to the floor. Squint: you must see two silhouettes, the lamp, the wheel, in that order.
3. **Three depths.** Far = soft and pale into the haze colour. Middle = sharp. Near = big, dark, out of focus, moving faster than the camera, never over a face or a blade for more than a moment.
4. **Shape before detail.** Big shape, then one medium rhythm, then small detail in clusters with rest between. No even noise. No checkerboard dither at this density: use the ramps of `R.Pal.R7` through `Z.tone`. Hue shifts along the ramp: shadows go cold, lights go warm.
5. **Everything is alive.** Cloth, flame, dust, rain, chains and water never stop, and they answer the fight: wind from a dash, a flare on a hit. Holds are held, hits are one frame of nothing but shape.

Reserved colours: red `S`, steel blue `G`, violet `F` mean the three moves. Large areas may use them darkly, but a small bright spot of them always means the move.

## The seven
| id | Place | Key light, dark, accent | His body | Silhouette in one line |
|---|---|---|---|---|
| 1 | The Altar: a cathedral that was built for him, a colossal rose window, a hooded colossus holding a sword, a sea of candles | cold shaft from the rose; candle gold below; dark = indigo; accent = blood red | **The Penitent.** Whole porcelain mask, one gold hairline. Floor-length layered red mantle over black mail, high stiff collar, tall and narrow | a closed bell of cloth with a white face |
| 2 | The Storm: on the cathedral's broken roof, spires, a sky that turns, the nave burning through the hole | lightning and a cold sky; ember from the hole; dark = slate blue; accent = witch green | **The Torn Saint.** Mask broken open over one burning eye, collar grown into a crown of window lead, the mantle torn into two long streamers, no feet | a cross with two banners in the wind |
| 3 | The Thief: behind the victory screen, a void of torn frames and huge broken letters, ash falling upwards | the slit of light in the cut screen; dark = warm black; accent = bone white | **The Hollow.** Chest opened to an empty dark, one arm far too long with a gilded gauntlet that holds your move, edges crumbling into ash and square pixels | a scarecrow with one giant hand |
| 5 | The Toll: inside the bell tower, a bell as big as a house, wheels, furnace below | furnace from under the boards; dark = oxblood; accent = verdigris | **The Bellringer.** Bronze ribcage with a small bell where the heart was, chains from the shoulders, molten seams | a heavy triangle, wide shoulders, chains swinging |
| 6 | The Wager: a puppet theatre, footlights, painted sea, a giant hand | footlights from below; dark = plum; accent = gilt | **The Marionette.** Jointed lacquered limbs, ruff, split grin mask, strings that go up out of the picture, coins | all elbows and knees, hung not standing |
| 7 | The Late Mirror: an endless hall of mirrors | cold light from the end of the hall; dark = bottle green; accent = white edge | **The Glazier.** Cut from panes of glass, light passes through, facets flash as he turns, a crack of gold through the middle | sharp facets, a kite |
| 4 | The Still Water: black water, a moon that fills the sky, everyone who died here standing in it | the moon, behind everything; dark = deep teal; accent = gold | **You.** Your own hood and cloak, life-size, black, the whole body veined with burning gold; the halo behind him | your silhouette, crowned |

## How it is built
Picture: `src/gfx/lens7.js` lights three layers (back, bodies, front) on the graphics chip: lamps, rim light, glow, beams cut by the bodies, mist, bent air, grading. The layers are 360 pixels wide, two to a game unit. Code draws in game units; the finer pixel is 0.5.
Colours: `src/art/pal7.js` (`R.Pal.R7`). Do not type other colours.
Places: `src/art/paint7.js` explains `R.Art.PLACE7[id]` and the brushes; one file each, `src/art/place7_<id>.js`. Light: `R.Art.LOOK7[id]`, defined at the end of the same file (it replaces the first draft in `look7.js`).
Paint things **unlit but shaped**: local colour with soft form shadow. The lens adds the lamps. What should glow is painted in the top one or two tones of its ramp; what must not glow stays below that.
Without WebGL the three layers are simply stacked, so they must read without light too.
Bodies: `src/art/rig7.js` + `src/art/body7_*.js`. Effects: `src/art/fx7.js`.

## Limits
- Phone first: 60 frames a second on a three year old phone. In a frame: no allocation, no getImageData, no canvas creation, under 150 drawImage and 600 fillRect calls for a place, back and front together.
- `build()` of a place under 400 ms on this machine, layers under 6 million fine pixels in all.
- Original work only. Nothing copied from a game, a film or a painting.
- Reduced picture must still be fair: stance silhouettes readable at 100 px height.

## Tools
`node tools/film7.js stills 1` / `strip 1 SF,GS 4 2` / `bench 1`. Set `OUT=/tmp/<you>` when several people work at once.
