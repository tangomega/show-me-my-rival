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

## Effects
`src/art/fx7.js` paints everything that flies, the halo of blades, the scars and blood on the floor, the afterimages and the impact frame. It paints spans into one buffer of fine pixels and puts that on the layer with one drawImage; six canvases in all, nothing allocated in a frame.
- **Two clocks.** Shapes (cuts, stars, shock) go on through a hit stop, so none stays on a face; loose things (blood, chips, hot steel) hang in the air and creep. An event keeps a seed and its birth, and each frame works out where every piece is, so a skipped frame changes nothing. New event: `add()` in fx7, one guarded line in `_stage7.js`.
- **Colour is the move**: S red, G steel blue, F violet, through `TONE` (white, hot, light, main, deep, dark). Steel on steel is gold. White is only the edge and the first two frames.
- **Every moment has its own shape.** Heavy cut: a wide crescent with threads of air. Light cut: a thin one. Thrust: a lance, thickest near its point. Clash: a cross and a disc of sparks. Parry: one long glint, sparks to one side. Hit: a thorn through the body along the blow. Guard break: a pane that bursts into facets. Posture: a pillar of light and cracked ground. Resist: six rays out of his halo.
- **He bleeds gold as well**: flecks of it, chips of what he is made of and threads of his cloth, a row for each act in `ACT` with its dust. The player bleeds only blood.
- **The impact frame**: one flat colour, one brush stroke behind, two silhouettes, a hairline round the one in front. You win: black on the colour of your blow. He wins: white on black, the stroke is red.
- Lamps and bent air for all of it: `lights()`. The glow is turned down in the first frames of a hit: that frame is a shape, not a glare.

## Bodies
One file per body, `src/art/body7_<id>.js`, ending in one call: `R.Rig7.body('k2', { ... })`. Ids: `k1`..`k7` by act (`k4` = you), `ash7` = the player. Nothing else needs to change: `_stage7.js` asks `R.Art.body7('k' + act, oldId)`, so a body is used as soon as it exists and the old sprite stands in until then. `body7_1.js` is the model to copy.

**Nothing is a sprite sheet.** Each frame: pose (in between two key poses) -> skeleton `K` -> live cloth -> pixels in one indexed buffer -> outline -> one drawImage. Silhouette, reflection, impact frame and white flash are the same pixels in other colours, so they need no work. Budget: under 2 ms a frame in `bench`, no allocation in `draw` (no array or function literals: put them outside).

**Space.** Game units, x forward (authored facing right), **y up from the floor**, z towards the viewer. Two fine pixels a unit. The picture reaches 74 units to each side, 106 up and 11 down; longer things are cut off.

### The definition (everything has a default)
| Field | What |
|---|---|
| `from` | whose clips, frame counts and timings: `'rival'` (act 1), `'rival2'` (2, 3, 5, 6, 7), `'player'` (`ash7`, `k4`). It must match the old id it replaces |
| `poses` | whose key poses: `'rival'` or `'player'` |
| `scale: [x, y]` | pose units to game units. The rival's poses have the hip at 16 and the neck at 27, the player's 11 and 20. k1 is `[1.45, 1.66]` |
| `shoulder`, `hipw`, `drop` | half widths of shoulders and hips; how far the shoulders sit below the neck |
| `arm`, `leg` `[upper, lower]`, `ankle` | bone lengths. Legs: upper + lower = idle hip height x scale y - ankle, plus 5 percent. Longer legs squat in every pose |
| `blade`, `head: [up, forward]` | length of the steel; the middle of the head from the neck |
| `armw`, `legw` `[a, b, c]` | radii at shoulder / elbow / wrist, hip / knee / ankle |
| `face` | how far he turns towards the viewer when standing, 38 degrees |
| `mat` | `arm glove leg boot` and the far ones `armF gloveF legF bootF`, each `C.mat(...)`. The far ones darker |
| `steel`, `hilt`, `bladew`, `quillon` | ramps of blade and hilt; width at hilt and point in fine pixels; half width of the guard |
| `guard(C, K)` | draws your own hilt instead. `foot`: your own foot polygon. `cuff: false`: no steel cuff |
| `solid: [chest, belly, thigh]` | radii that cloth cannot pass |
| `hub: [x, y]` | moves the centre of the wheel (default: behind the head) |
| `smear: false`, `smearCol` (4 colours, light to dark), `smearW` | the crescent behind a blow |
| `cloth`, `draw(C, K)` | below |
| `live(P, s, a)` | change the pose before it is solved, each frame (`P` = 36 numbers, indices in `CH` in rig7.js; `s.time` seconds; `a` the actor). For trembling, hovering: `P[1] += 3` lifts the hip |
| `after(C, K)` | light on top, after the outline: `C.glow(X, Y, colour, over)` in buffer pixels |

### Poses
All 33 clips exist for both skeletons. Change them for one body in two ways:
- `tweak: { tell_S: [null, { r: 12 }, { s: 150 }] }`: per frame, only the named channels.
- `over: { idle: [ {...}, {...} ] }`: a whole new list. Fewer poses than the clip has frames is fine, the list is stretched; **where the clip has a contact frame, write all frames**.

Channels, in pose units: `h` hip, `n` neck, `b` bow of the spine, `f` / `g` near and far foot, `k: [near, far]` knee side, `a` sword hand, `e` its elbow side, `s` blade angle (0 ahead, 90 up, 180 back), `l` blade length (rival 20 = whole, player 17), `o` off hand, `oe` its elbow, `of: 1` off arm in front, `fg: 1` fingers spread, `sb: 1` blade behind the body, `w: [x, y]` the grip when it is planted and not held, `r` head tilt (+ = chin up), `q` head nudge, `y` the whole body turned about its axis (180 = his back; up to 360 for a spin), `t` the head turned against the body, `gl` a glint at the point, `u: [4]` four numbers of your own, which arrive as `K.u`.
Every channel is a number and is interpolated; a blow is held whole for the first 45 percent of its frame. Reach: blades cross at 42 units between the feet, a cut lands at 30, a thrust at 26. Do not lengthen `a` in contact poses without filming it.

### What `draw(C, K)` gets
`K` (game units): `hip mid neck head`, `U` up the spine, `F` forward of it, `sh el hand` near and `shF elF handF` far, `kn ft knF ftF`, `grip tip s L` blade, `r` head tilt, `look` (use yaw `C.near(0, 29 + K.look)` for a face), `cos sin` of his turn (cos > 0: we see his front side), `swN` 1 if the sword arm is the nearer one, `sb`, `off`, `fg`, `u`, `t` seconds, `vx` speed, `clip`, `mask`, and every piece of cloth under its id. Do not keep references, `K` is reused.

Brushes, all lit from above and ahead:
- `C.next()` starts a new part. A part draws a dark contact line where it covers an older one; two shapes without it melt together.
- `C.mat(ramp, a, b, f)`: tone = a + b x light, an index into the ramp (`'gold'` or your own array of R7 colours). `f(tone, along, side, X, Y)` changes it (mail, rivets); below -50 is a hole.
- `C.cap(x0, y0, r0, x1, y1, r1, mat)` a limb. `C.poly(points, colour or fn(x, y, X, Y), fx, fy, degrees, sx, sy)` a flat shape, at most 32 corners. `C.line(x0, y0, x1, y1, colour, width)`. `C.px(x, y, colour)` one pixel.
- `C.egg(x, y, tilt, yaw, rx, ry, half(v), sh(lon, v, light, X, Y, s))` a head that can turn: `lon` degrees from the middle of the face, `v` -1 chin to 1 crown, `half` the width at `v`. Return 0 for a hole. Paint features by `lon` and `v` and they turn with it.
- `C.sheet(q, side, z0)` cloth: 1 the near half, -1 the far half, 2 the band between z0 and the middle, 0 all. `C.grid(columns, rows, { col, sub })` makes one that you place yourself each frame (k1's collar), with `C.ringPt`.
- Ready parts: `C.arm(K, this, far, what)` (0 all, 1 upper, 2 forearm and hand), `C.leg(K, this, far)`, `C.hand(x, y, degrees, mat, open, fist)`, `C.blade(K, this)`.

Order, from the back: ribbons, far cloth, blade and near arm if `!K.swN || K.sb`, far arm, legs, torso, near cloth, head, front of the collar, far forearm if `K.off`, blade, near forearm if `K.swN && !K.sb`.

### Cloth
`{ id, C columns, N rows, th: [from, to], pin: 'neck' | 'hip', top: [front, side], drop, yoke: [front, side, drop, extra], hem: [front, side], len, mem, air, col, sub: 2 }`. `th` runs around the body: 0 in front, 90 the near side, 180 the back. `top` is the ring it hangs from, `yoke` a second fixed ring (shoulders), `follow` how much that lifts with the elbows. `len` may be a function of the angle: that is how a hem is cut. `mem` 0..0.1: how much it remembers its cut (0.03 heavy wool, 0.004 a ribbon). `air` 2..4: how much the wind has of it. `weight` 260, `flutter` 1, `solid: false` passes through the body (cheaper: use it on capes and ribbons). At most 26 columns and 40 rows after `sub`; 15 x 9 is plenty.
`col(U, V, light, inner, X, Y)` returns a colour, U across, V down, `inner` = the lining. Folds: `sin(U * 50)` times something that grows with V. **Return 0 for a hole**: torn hems, burnt edges, missing panes.
A ribbon or a chain: `{ id, chain: true, at(K, o) { o[0] = x; o[1] = y; o[2] = z }, N, len, w, wid(v), ph }`. Draw it as a sheet, or for iron links walk `K.id.x / .y` (two columns a row) and put a link on every row.
Wind for all: `R.Art.wind7`, units a second.

### Recipes
- **No legs** (k2): leave out `C.leg`, let the robe's `len` pass the floor or tear its hem with `col`, lift him with `live`. Keep the feet in the poses: the thighs still carry the cloth.
- **One huge arm** (k3): draw your own from `K.shF` to `K.handF` with `C.cap` at other radii. Bones longer than `arm` for one side only: work out your own elbow between the two. Hand scale: your own polygons, turned by the angle of the forearm.
- **Extra limbs, strings, a small bell**: hang them from `K.sh`, `K.mid`, `K.head`; swing them with `K.t` and `K.vx`, or give them a chain so that they have weight.
- **Glass** (k7): flat facets with `C.poly`, one tone each from the angle and `K.yaw`, light edges with `C.line`. There is one buffer and no alpha: see-through means returning 0 for a third of the pixels in long slanted bands, never a checkerboard. The whole actor can fade with `a.alpha`.
- **A chest with nothing in it**: a `C.poly` in `night[0]`, then ribs over it, with `C.next()` between.
- **Gold seams**: lines in `gold[4]` and `gold[5]`, one fine pixel, with a darker pixel beside them on light ground. On a head use a list of `[lon, v]` as `seam()` in body7_1.js does. Molten: `ember` 4 and 5.
- **Masks**: `K.mask` is `a.mask` (`'porcelain'`, ...). Branch in the face; ignoring it is allowed.
- **Recolour one actor**: `a.map7`, 256 colours to colours.
- Colours for `ghost7` and the solid modes must be under 32: the stage packs them into a key.

### Check it
`node tools/render_bodies7.js k2 stand 3` (also `acro`, `all`, `tell_S,strike`), `k2 live strike+idle` (cloth in time), `k2 sil` (stances at 100 px), `k2 bench`. Then with light: `OUT=/tmp/you node tools/film7.js strip 2 SF,GS,FG,SS 3 2`; `WHO=k2` puts him in any act. Look at the contact frames first: does the steel touch, does the face read, is the stance clear without colour.

## Blows
`src/art/hit7.js`. In a phrase: `kit.hit.<call>`, outside `st.hit`. Every argument may be left out: place, move colour, direction and weight then come from the blow of this exchange. Any call may be made in any act; it does nothing in fast-forward.

You get these without a call: ink drawings, chips, crack or slabs or dust wall, lamp and gust on a heavy blow (S cracks the floor, G lifts slabs, F rolls dust; `how: 'slam'` does all of it); hot edges after steel; the place going dark before a heavy; limb smears, stretch, squash after a fall of 34 units; speed streaks behind a dash. Small blows get a few chips. `c.nopeak = true` on the exchange keeps the drawings away.

| Call | What |
|---|---|
| `peak('burst')`, `peak({ kind, w, m, x, y, d, ang })` | 2 to 5 ink drawings. Kinds: `ink close burst lines cut pane blades hole`; no kind = by move and weight, never the last one again. `w` 0 light, 1 heavy, 2 fatal; `m` `S G F X`. Call it at the contact, before or in the same frame as the hold |
| `slabs(x, d, pw)` | floor plates jump along the blow and stay broken |
| `chips(x, y, d, pw)` | splinters of the act's floor or of him |
| `dust(x, d, pw)` | a rolling front; no `d` = both ways. Water in acts 2 and 4 |
| `gash(x, d, n)` | a glowing crack n units long, cools in 1.5 s |
| `after(x, d, pw)` | shreds of cloth, grit from above |
| `lamp(x, y, pw, m)` | the blow lights bodies and place |
| `hush(sec, k)` | the place darkens before it, k 0..1 |
| `hot(x, y, pw)` | edges glow where steel met |
| `speed(sec, d, down)` | streaks behind sharp bodies |
| `gust(d, pw)` | cloth, candles and rain lean away |

`pw` is 0.35 (nothing) to 1.6 (the last blow); from 1.05 it counts as heavy.

Limits: at most three changes between dark and light drawings in a second (a fourth is drawn dark), and only the first lamp in a second is full. Act 4 keeps the moon: no automatic drawings, one dim one if you ask. With the system's reduced motion on (or `settings.calm`) every sequence is one held dim drawing. When the player's turn comes, `st.breathe(true)` clears whatever flies; slabs and cracks lie still. One big thing per exchange: do not stack `peak` calls.

## Limits
- Phone first: 60 frames a second on a three year old phone. In a frame: no allocation, no getImageData, no canvas creation, under 150 drawImage and 600 fillRect calls for a place, back and front together.
- `build()` of a place under 400 ms on this machine, layers under 6 million fine pixels in all.
- Original work only. Nothing copied from a game, a film or a painting.
- Reduced picture must still be fair: stance silhouettes readable at 100 px height.

## Tools
`node tools/film7.js stills 1` / `strip 1 SF,GS 4 2` / `bench 1`. Set `OUT=/tmp/<you>` when several people work at once.
