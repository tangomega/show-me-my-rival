# The look of the seventh fight

One art direction for everybody who draws for duel 7. Rules, timing and choreography are in `SEVENTH.md` and are not changed by anything here. Fights 1 to 6 keep their own look.

## The bar
The owner: "absolutely pristine", "visual design as if it came from a AAA studio", "worth a $60 price", "something that can be sold on Steam". Judge everything in the running fight, in motion, at phone size. If a screenshot of it would not sell the game, it is not finished.

## The idea: he is mended with what you did to him
He is a saint of your own making. Six ways you killed him hang in the air round him as six swords. **Every break is filled with gold.** Each movement breaks him further and mends him brighter: a hairline of gold in a porcelain mask at the altar, and at the still water a figure that is mostly gold seams, with you underneath. Gold is the only thing that runs through all seven movements. It is never decoration: gold on him marks where he was broken.

## The classic pixel (from the owner on 24 December; it outranks every older line in this file)
The owner on the lit, finer picture: "It looks a tad ai generated", and: "I do want it to keep that pixel look, not necessarily modern". What gave it away: two pixel sizes in one picture, soft glow and gradients, texture everywhere, a hundred tiny details of the same importance. So fight 7 is drawn the way a small team drew by hand for an old machine, and it is brave with big plain shapes.

1. **One pixel.** The finished picture is 180 pixels wide, the same pixels as the letters and the buttons. `lens7.js` samples the layers onto that grid at any zoom. The layers keep two fine pixels to a unit so that a zoomed picture stays sharp, but **nothing may be thinner than one unit** (2 fine pixels), and no detail may need a finer look. Lines, outlines, gold seams, strings, blade edges: one whole unit, or two.
2. **Few colours.** The last pass gives every pixel the nearest colour of the palette. A place names its own in `LOOK7` with `q.pal = PAL` (a constant list of 20 to 28 indices out of `R.Pal` and `R.Pal.R7`, the bodies' colours included). A form has three tones, at most four: light, middle, dark, and one accent of light. Tones meet at a hard edge.
3. **Shapes, not texture.** Pixels stand in clusters: no single stray pixel, no speckle, no noise, no wood grain or cloth weave by formula, no rows of ever smaller things. Say brick with five bricks, not with five hundred. Large areas are one flat colour. Dither only as a deliberate pattern on one or two large surfaces of a place (a sky, water), never on bodies.
4. **Light is drawn.** Light and shadow are flat shapes with a hard edge, chosen by hand: a beam is a pale slanted shape, a lamp's reach is a ring or a patch of the next tone. No bloom, no haze, no vignette, no grain, no blur: `lens7.js` no longer has them. Near things are plain dark shapes, not blurred ones.
5. **Edges are drawn too.** Curves without jagged doubles, a dark outline where a body needs it, a broken one where light falls. Diagonals in even steps (1:1, 2:1, 3:1).
6. **One thing to look at.** Every picture has one focus and large quiet areas around it. If something can go, it goes.
7. **Animation stays rich.** Everything saved on surface goes into poses, timing, smears of one or two flat colours, cloth.

## The wrongness (the mood, from the owner on 24 December; it outranks "handsome")
The owner: "go deep into the idea of surrealism", "existential dread", "the most surreal, most abstract, most interesting, compelling, yet alien, whatever the opposite of benevolent is", "unique throughout", and "I don't want you to go a horror route, because that would be cringe". It stays in this pixel style.

**So: never** skulls, blood on walls, monsters, eyes in the dark, reaching hands, reapers, gravestones, screaming faces, jump scares, static, glitch text. If it could hang in a haunted house, cut it. **Instead: something ordinary or beautiful, painted clearly and calmly, that cannot be so.** The dread is that it is quiet, exact, patient, and was arranged for you. It never threatens. It is not interested in how you feel.

Four rules for every place:
1. **One impossible fact**, large, readable in a second at phone size with the sound off. Not five odd props.
2. **It is a fact about you**: your number, your shape, your size, your time, your life, your will, your face. The seven facts add up; none repeats another.
3. **It moves only when you are not looking at it.** While the player chooses, the place waits: perfectly still, turned a little further towards you than before. It changes on the blow, behind the impact drawing, in the cut. `k` (0 to 1) is how far the fact has come true; between k 0 and k 1 the picture must be a different picture.
4. **Fair.** The wrongness never touches what is needed to choose: the two bodies, the stance, the sign at the mask, the numbers.

| id | The fact | What is seen | From k 0 to k 1 |
|---|---|---|---|
| 1 Altar | **The service is for you.** (your number) | An endless nave without walls: hundreds of hooded backs in rows, every one of them your own hood, seated, facing away towards the altar, on to the horizon. The one place that is empty is an aisle seat, lit. | On each blow some have turned round. Nobody is ever seen turning. In the hoods there is no face: the same cathedral, very small, lit, full. At k 1 all face you and the lit seat is behind you |
| 2 Storm | **It has already happened.** (your time) | The sea stands upright around the roof, a wall of dark water miles high, stopped in the act of falling; moonlight comes through it, a drowned city hangs in it with its windows still lit. The rain has stopped in the air, each drop hanging. It moves only while the two of you move. | The wall leans further over the roof; at k 1 there is no sky, the sea is the ceiling, and a small boat with a lamp crosses it upside down |
| 3 Thief | **There is a place cut out for you.** (your shape) | Things have been taken out of the world and the holes stay: a tree, a door, a chair, a bell, a moon, exact paper-sharp holes in a warm dark, white light and nothing behind them. The cut victory screen is one of them. Among them, one hole with your hood, your cloak, your sword, standing as you stand. | It is far away, then it is nearer, each time in the stance you took last. At k 1 it is your size, beside you, and the dark is mostly holes |
| 5 Toll | **Someone lives in it.** (your size) | You stand inside the bell, under a bronze sky. The clapper is a house: an ordinary small house with a pitched roof, a garden fence and one lit window, hung upside down by its foundations from the crown, swinging slowly. When it touches the bronze, the bell speaks. | At each toll a light goes on in another window, and a table is being laid. At k 1 the front door is open, and the light falls on you like a lamp |
| 6 Wager | **It goes all the way up.** (your will) | The hand that holds your strings has strings. They run up to a larger hand, and that one to a larger: three hands, each paler, up out of the world. On the painted stage behind you a tiny pair fights your fight, and its strings are held by you. | The theatre comes away until only hands and strings are left in an open sky. The last hand, as large as weather, wears your bandages |
| 7 Late Mirror | **It went well without you.** (your life) | The mirrors do not show the hall. Each shows a warm room in daylight where the one with your hood never took up the sword: asleep in a chair, setting a table for two, older, teaching a child to tie a knot, an empty chair by a window. The only warm light in the whole fight, and it is behind glass. | One after another they notice, put down what they are holding, come to the glass, look, and draw the curtain. At k 1 every mirror is curtained but one, and in it the room is empty and the door stands open |
| 4 Still Water | **It was looking away.** (your face) | The moon that fills the sky is not a moon: it is the back of a head, a pale hood of someone kneeling with their back to you, so large that the horizon is their shoulder. The water shows him, and does not show you. | It turns, never while you look. At k 1 it is three quarters round; inside the hood is black water, very small, with two figures on it, fighting |

The Rival follows the same law. He is not cruel. He behaves like something that has read a description of a person: his head stays level and exactly still in space while the body moves under it; he starts and stops without easing when he is alone; nothing on him breathes until you do.

## Five laws
1. **One lamp, one accent.** Every place has one key light with a source you can see, a dark that is a colour (never grey, never black mush), and one accent. Everything else stays quiet.
2. **The bodies win.** Behind the fighters (from 80 units above the floor down to it) the place stays in the lower half of its values with soft contrast. Detail and brightness go above that band, to the sides and to the floor. Squint: you must see two silhouettes, the lamp, the six swords, in that order.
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

### Two more middle places (ids 11 and 12)
Rules: `altar.tilt`, `altar.ink` (SEVENTH.md). In `scenes7.js` their letters are `b` and `c`, because `acts` is one letter a place. Scenes, ways in and out and kills: `scene7_scale.js`, `scene7_page.js`. What the screen says of them: `scene7_rule.js`.

- **11, the Scale** (`place7_11.js`, body `k11`, the Weigher). The impossible fact: the world lies on a needle, and your weight tips it. The picture is painted level and the lens slips its columns (`VO.roll = -st.tip`); the place undoes the same slip for sky, stone and sea, so only the beam and who stands on it lean. `st.opts.tilt` is the rule's tilt, `st.opts.tipx` a scene's own, `st.tipBy(v)` a knock. Whoever falls into the water falls out of the sky (`R.Fell11`). The kill is one step back.
- **12, the Page** (`place7_12.js`, body `k12`, the Figure). The impossible fact: you are a drawing, and earlier tries at you lie rubbed out under this one. `R.Art.page12` is the pencil over the bodies: `lines`, `fill`, `blank` (rubbed patches), `under` (rubbed behind the bodies), `slit`, `pen` (`up`: turned to its rubber end; `off`: it leaves by itself). `clear()` after every scene. The kill rubs him out from the feet, the smile last.
- **Held moments.** The Scale: `R.Slide11(st, who, hang)` until somebody hangs under the wood by one hand, then the question, then `R.Drop11(st, who, hurt, both)`. The Page: `R.Held12(st, move)` draws the three strokes, `R.Done12(st, all)` sends the last two on, or over to you. `src/scenes/_pick7.js` asks.
- **Your death there** is the place's own: `R.Dies7[11]` (you let go, and he alone brings the beam to rest), `R.Dies7[12]` (you are rubbed out, the sword last).

## How it is built
Picture: `src/gfx/lens7.js` joins three layers (back, bodies, front) on the graphics chip at 180 pixels wide, one pixel to a game unit, and gives every pixel the nearest colour of the place's own list (`q.pal`). No glow, mist or blur.
Colours: `src/art/pal7.js` (`R.Pal.R7`). Do not type other colours.
Places: `src/art/paint7.js` explains `R.Art.PLACE7[id]` and the brushes; one file each, `src/art/place7_<id>.js`. Light: `R.Art.LOOK7[id]`, defined at the end of the same file (it replaces the first draft in `look7.js`).
Paint things **unlit but shaped**: local colour with soft form shadow. The lens adds the lamps. What should glow is painted in the top one or two tones of its ramp; what must not glow stays below that.
Without WebGL the three layers are simply stacked, so they must read without light too.
Bodies: `src/art/rig7.js` + `src/art/body7_*.js`. Effects: `src/art/fx7.js`.

## Effects
`src/art/fx7.js` paints everything that flies, the wheel of blades, scars and blood on the floor, the ghosts. The test for all of it: would a pixel artist believe that a person placed these pixels?
- **Key drawings, not particles.** Every effect is 3 to 5 drawings in 2 or 3 flat colours, set by hand as outlines (`STAR`, `SPLASH`, `PUFF`, `TORN`, `CROWN`, `CHIP`, `PANE`, `LEAF`), first the biggest, then broken, then gone. No alpha, no fade, no thread, no ring in the air (a ring lies on the floor). What flies moves on twos (`on2`). No sparks. Dust is at most 3 large puffs, a body's width apart, in 3 drawings: it swells, it is large, it is torn. Act 10 (`clean`): nothing small flies or lies about. A new effect is a new outline, not a formula.
- **On the finished pixels.** Bodies and things are painted into layers, but effects in front of the bodies are painted straight onto the 180 grid, after the camera has been set: `L.over` = `{ px, on, cover, top, paint, sc }`. So one of their pixels is always one pixel, at any zoom. `sheet()` opens that picture, `open()` a layer; the pen is the same: `pt` and `fill`, `key`, `seg`, `disc`, `box`, `band`, `crescent`.
- **Two clocks.** Shapes (cuts, stars) go on through a hit stop, so none stays on a face; loose things hang in the air and creep. An event keeps a seed and its birth, so a skipped frame changes nothing. New event: `add()` in fx7, one guarded line in `_stage7.js`.
- **Colour is the move**: S red, G steel blue, F violet (`TONE`). Steel on steel is bone and ember. White is only the core of the first drawing. Gold is rare: a chip of him, never a cloud.
- **Every moment has its own shape, and only one.** A cut or thrust is one brush stroke: strips along the path of the point, broad where it was fast, a dark inner edge, a dry tail (`stroke`; `BROAD` heavy, `FINE` light, `POINT` thrust). Clash: a star. Guard break: a pane in facets. Posture: a pillar and cracked ground. Beside a star there is no stroke. Dust, rings and slivers wait until the bodies part (`since`, `WAIT`, `LATE`); no sparks, no loose white squares.
- **The six swords** (`wheel` in fx7; the stage still calls it the wheel). No ring, no halo, nothing turns: they hang point down in one fixed arc over his head and down behind him (`PLACE`), one clear group, always all six or none. The one that counts now is larger, in its colour, and a little forward. The others are small: plain steel before a dark place (`FAR`), dark before a pale one (`FARP`). Set pixel by pixel in three sizes (`HANG`), never turned or scaled. While they fight all six are gone; when he resists a blow they come back together for that moment, with one spark behind the one that knew it (`known`). Only a thrown, falling or returning sword is an outline in one of 16 directions (`BLADE`). S a sabre, G a slab, F lightning, B a hook.
- **Light on a blow** is one palette step with a hard edge: the bodies' lamps have two steps, the place gets one flat patch on the floor (`look.pop`, `popX`, `popY`, `popR`). `light(..., place)`: the 7th argument is how much of a lamp the place gets; blows say 0.
- **Speed is drawn** (`look.drag`, `dragX`, `dragY`): in a dash, a chase or a fall the whole place turns into flat bars, each one true colour of that place. The four tones of each third are real pixels of that place in its overall colour (`FS_TONE`; no rare red or gold, no lamps on them). In the tall picture the bars also cover the floor and the near things, half as many and twice as long. It is all of the background or none of it, for at least four frames: `drag` is 1 or 0, never between, so no bar cuts a hand or a face. Three drawings in turn, 13 a second; a hit stop holds the drawing.
- **The camera works in whole pixels.** `lens7.js` puts zoom on a ladder of ten sizes and the view on whole pixels of the world; shake and tilt go in steps. Standing still, nothing swims. Do not add a zoom between two steps.
- **Never an empty stage**: when both have vanished (Feint against Feint) `shades()` keeps two black shapes with one lit edge that run through each other.
- **Without WebGL** `plain` makes the same picture on the same grid and palette; it only lacks lamps and speed bars.

## Bodies
One file per body, `src/art/body7_<id>.js`, ending in one call: `R.Rig7.body('k2', { ... })`. Ids: `k1`..`k7` by act (`k4` = you), `ash7` = the player. Nothing else needs to change: `_stage7.js` asks `R.Art.body7('k' + act, oldId)`, so a body is used as soon as it exists and the old sprite stands in until then. `body7_1.js` is the model to copy.

### The hand-set pixel: how to redo a body (k1 and ash7 are done, k2 .. k7 wait)
Put `px: true` in the definition. Without it a body is still drawn the old way, at two pixels a unit, and thinned out by the lens. Copy `body7_1.js`.

**The rig then does by itself**
- It draws on the grid that is shown: 1 pixel a unit while the picture is wide, up to 2 when it is near (`C.D`, read it when you draw, never write `* 2`). A standing body is about 36 (you) or 55 (he) pixels high. Every pixel of it is one pixel of the screen.
- Joints, limb widths, cloth knots and the head stand on whole pixels; a knot of cloth moves only when it is well on its way to the next one.
- `C.cap` has three flat planes: light above and ahead, body colour, shade. `C.mat([dark, middle, light], 0, 3)` is all a material needs. In `col` of a cloth the light is one value for a whole fold.
- Steel (`C.blade`, `bladeu` its width in units) lies only on slopes with even steps, white edge, one tone. Your own weapon: walk `K.bn : K.bm` as `sword()` in body7_ash.js does.
- Last: no spur, no pit, no lone pixel; a dark line where parts overlap; a black outline that turns into a dark tone of the thing on its upper edge. What `C.px`, `C.line`, `C.set`, `C.stamp` put down is never tidied away.
- The pose clock: 15 drawings a second, cloth and position too, in idle, tells, taunts, bows, kneeling, death and held tails (`CALM` in rig7.js), every frame in blows, leaps and falls. New key poses are never late. Each key of a tell is held for a third of its frame.

**The body file must**
- Use 12 to 15 colours, listed at the top, the same in all clips; three tones a form. Every one of them must also be in the `PAL` of the places the body stands in, or the lens swaps it (missing wood 4 turns the player's linen gold).
- Cloth: `C.folds([from U, tone, ...])`, four to six stripes on the side you see, each at least 0.05 of U wide; a hem of one flat band or a few big teeth. No sine, no noise, no weave, nothing by `X`, `Y`.
- Face: set it down in a small array and place it with `C.stamp` (it slides rows and columns, so a line stays a line). 8 x 11 at `C.D` 1. Lids: two lines, one pixel thick, 3 long; shade of the nose; mouth 3; one crack. Past 20 degrees of tilt leave out nose and mouth. Tilts go in steps (`C.step(K.r, 12)`). A hood is flat polygons: shape, shade, light, opening (body7_ash.js).
- Nothing thinner than a unit, no part under 2 x 2 pixels, hands 3 x 3. If a detail needs a second look at 1:1, take it out. Glass, chains and strings are lines and whole panes, no dots.
- Remove code that reads or writes the buffer at a fixed `* 2` (k2, k3, k4, k6, k7 have some, `C.calm` too).
- Look at it with `film7.js strip` at 180 pixels first, enlarged second.

Outside the rig nothing changes: `s.ix`, stills and `frameImg` are always handed out at 2 a unit.

**Nothing is a sprite sheet.** Each frame: pose (in between two key poses) -> skeleton `K` -> live cloth -> pixels in one indexed buffer -> outline -> one drawImage. Silhouette, reflection, impact frame and white flash are the same pixels in other colours, so they need no work. Budget: under 2 ms a frame in `bench`, no allocation in `draw` (no array or function literals: put them outside).

**Space.** Game units, x forward (authored facing right), **y up from the floor**, z towards the viewer. Two fine pixels a unit (px bodies: `C.D`). The picture reaches 74 units to each side, 106 up and 11 down; longer things are cut off.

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
`src/art/hit7.js`, more drawings in `src/art/hit7b.js`. In a phrase: `kit.hit.<call>`, outside `st.hit`. Every argument may be left out: place, move colour, direction and weight then come from the blow of this exchange. Any call may be made in any act; it does nothing in fast-forward.

You get these without a call: an impact drawing if it is time for one (below), chips, crack or slabs or dust wall (once the bodies part), lamp and gust on a heavy blow (S cracks the floor, G lifts slabs, F rolls dust; `how: 'slam'` does all of it); the place going dark in steps before a heavy; limb smears in one or two flat colours, stretch, squash after a fall of 34 units; speed bars behind a dash. Small blows get a few chips. `c.nopeak = true` on the exchange keeps the drawings away.

| Call | What |
|---|---|
| `peak()`, `peak('lock')`, `peak({ w, m, x, y, d })` | asks for an impact drawing; it may be refused, so the phrase must also work without one. `'lock'`: steel on steel. Any other name is a wish that is not kept: which drawing comes is decided by the move and by what was seen last. `w` 0 light, 1 heavy, 2 fatal; `m` `S G F X`. Call it at the contact, before or in the same frame as the hold |
| `slabs(x, d, pw)` | floor plates jump along the blow and stay broken |
| `chips(x, y, d, pw)` | splinters of the act's floor or of him |
| `dust(x, d, pw)` | a rolling front; no `d` = both ways. Water in acts 2 and 4 |
| `gash(x, d, n)` | a hot crack n units long, cools in 1.5 s |
| `after(x, d, pw)` | shreds of cloth, grit from above |
| `lamp(x, y, pw, m)` | the blow lights the bodies, one step |
| `hush(sec, k)` | the place darkens before it, k 0..1 |
| `hot(x, y, pw)` | a hot edge where steel met, two drawings; only if you ask |
| `speed(sec, d, down)` | speed bars behind whole bodies |
| `gust(d, pw)` | cloth, candles and rain lean away |

**Rare.** There are 25 drawings. A clash: `close`, `eyes`, `low`. Any blow that lands: `cut`, `thrust`, `flung`. One move only: `sa` (from above, corner to corner), `sb` (it comes down at us), `ga` (his sword breaks), `gb` (the eye behind the guard), `fa` (he strikes the empty cloak), `fb` (from the edge of the page). One for each place, `st1` .. `st10`: over the rows of hoods; head down before the hole in the wave; a white hole in his shape; the water shows it the other way round; under the house in the bell; a great hand and a cut string; five panes; six hilts and one hand; a hand that does not strike back; he smiles, and below it is otherwise. After a kill: `enda` (two shapes, one line), `endb` (an open hand), `endc` (the mask alone).
- Four exchanges or more lie between two drawings (`FAR0`); only a kill does not wait. A blow asks from weight 1.2, steel from 1.4.
- The drawing of the place comes first, once a visit. After that the one seen longest ago; none again before eight others (`AGAIN`) or another place. If none is free, the scene itself is shown.
- A kill (`st.finisher`, `R.KarmaScene.finish`, `c.fatal`) is two drawings, the blow and the silence after it; one if the flash limit or reduced motion says so. Act 9 never has a drawing (three players saw flat paper in that field as a break in the picture), act 4 only its own and those of the kill, dim.
- What was seen is kept in the page (`MEM`), across fights, never saved, and uses `Math.random`, not the game's own chance.

**How a drawing is made.** By hand, like cut paper: outlines with straight cuts, nothing is read off the live bodies. Every body has its own row in each table, by its id (`you`, `k1`..`k10`): `HEAD` (behind the head, the head, the shoulders), `BODY` (seen from the ground: behind, the body, over it), `ARM` (the sleeve or bandage under the shared `FISTS`), and by act `CLOTH` (his cloth, page, light, gold) and `OWN` (the paper of 8 to 10). A new body is one row in each. A blow has the colours of its move (`PAL`), a clash those of the place. Each has two states, the instant and a breath later, (those after a kill and `st9` one), and is cut ahead in small steps (`prime`): only the few that can come next (`ahead`). The tools for a new one are in `R.Art.hit7.kit`; `hit7b.js` shows how: one function for both formats, every part through one of the tools, and its name in `SEQ`. Rules: head, hands and blade clear (in `eyes` only faces and steel); ink never runs into ink (`laid`: a rim of the page); no crumbs.

**Square and tall.** `PLATE` is the page of 180 by 180. Higher than 260, on the phone's whole screen, `HIGH` has the same six for 180 by 390: heads at 1.5 to 2.7, one low, one high, the steel across the page. Keep faces out of the cross of the blades and look at every new one with all ten bodies, from both sides. There none comes within 0.6 s of the last, 0.3 s for a fatal blow.

**The hit pose.** For two pictures at most, however long the hold, the struck body is the same drawing in two tones (`struck`, `twoTone` in rig7.js; `a.white` starts it): one dark shape, in it the face, the steel and at most three large pieces of light. No white flash.

`pw` is 0.35 (nothing) to 1.6 (the last blow); from 1.05 it counts as heavy.

Limits: at most three changes in and out of a drawing in a second (one too many is not drawn), and only the first lamp in a second is full. With the system's reduced motion on (or `settings.calm`) every sequence is one held dim drawing. When the player's turn comes, `st.breathe(true)` clears whatever flies; slabs and cracks lie still. One big thing per exchange: do not stack `peak` calls.

## Limits
- Phone first: 60 frames a second on a three year old phone. In a frame: no allocation, no getImageData, no canvas creation, under 150 drawImage and 600 fillRect calls for a place, back and front together.
- `build()` of a place under 400 ms on this machine, layers under 6 million fine pixels in all.
- Original work only. Nothing copied from a game, a film or a painting.
- Reduced picture must still be fair: stance silhouettes readable at 100 px height.

## Tools
`TALL=390` before any command films the whole phone screen instead of the square. `film7.js scene <id> 6 1` is one long scene as a contact sheet (no id: their names).
`node tools/film7.js stills 1` / `strip 1 SF,GS 4 2` / `bench 1`. Set `OUT=/tmp/<you>` when several people work at once.

Place 9, hand in hand: `yield* R.Meet9(k, st, 'he')` from `offer` and `bare`, `'you'` from `stand` and the last drawing of `laydown` (clips `doubt9`, `come9`, `given9`/`taken9`, `raise9`/`raised9`). `node tools/film7.js key 9 meet` or `meetyou` films it and measures hands, feet and his sword; `flip`, `far`, `slow` or a number (every nth frame) in the name; `poster`, `posteryou` the held end.
