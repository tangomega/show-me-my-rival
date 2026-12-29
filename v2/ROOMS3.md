# Fourteen more rooms of the fortress: what you want in each, and what each one looks like

The rules are written and tested (`v2/src/rooms/<id>.rule.js`; its header says what the state fields and events mean). This page is for drawing them.
The look is `v2/LOOK.md`, all of it: black soot, bone light, no colour but his red scarf, blood, fire, your brown hood and the flood of a deed. The nine rooms that exist are in `ROOM_LOOKS.md`.
**Nothing in one column may be used twice, neither here nor there.** Taken: tall windows in rows, a furnace mouth, a shaft with a bell, a cut through the earth, a white table, a moon, a mirror in water, a spotlight with giant shadows, a hole full of sky and snow.

| Room | You win by | The page (light and dark) | The one big thing | His outline | How bodies move | Camera |
|---|---|---|---|---|---|---|
| **ice** The Icehouse | sliding him off the sheet | black page, one broken, sharp cornered white floe in black water, at a hard slant (never a round disc: that is the Blood Moon) | the floe: it tips towards the edge you are near, cracks run from every landing, corners break off | long skate blades under both feet, body almost lying forward, a coat tail straight out behind | nobody takes a step: long glides, carved curves, spins; stopping is hard | circles slowly with the sheet |
| **bridge** The Rope Bridge | not breaking the last of 12 planks | two black cliffs left and right, between them a bone coloured gap; far below a thin pale thread of river | the bridge: one sagging line that every blow sends a wave through; planks fall and leave holes that stay | a crouched wide body and a balance pole three men long | on a rope: bounce, crouch, hang by one hand, swing up again | far, from the side; falls after a plank and comes back |
| **bones** The Ossuary | three of your bones in a line | a black wall with nine deep square niches, dimly pale inside, lit when a bone lies in them (yours white, his ash grey with a red thread) | the wall of niches, three by three, as high as the picture | a fan of long bones in a basket on his back, higher than his head (long bones only, never a skull) | builders: grab, throw, wedge, climb the wall and drop from it | square on; tilts up as the wall fills |
| **oath** The Oath Hall | landing exactly as many as you swore | dark hall, and in it one gigantic pale stone hand rising out of the floor | the hand: it holds up one, two or three fingers for his oath; when the hand of cards is over it comes down as judge | one enormous gauntlet arm held up, the other sleeve empty and pinned; narrow body | formal: salute, measured steps, one blow, stop dead. No blow hurts by itself: it is chalked up. The verdict is the violence | still and symmetrical, then breaks loose for the verdict |
| **sundial** The Eclipse | five rays: land by day, be hit by night | by day a WHITE page with black bodies, by night a black page with bone edges: a landed Guard turns the whole picture over | a stone fin, taller than a house; its shadow sweeps over the ground like the hand of a clock. No sun is ever seen, not even half of one (that is the Duel) | a high pointed hood and stiff triangular cloak, like the fin; a half ring for a blade | they always circle; blows travel round, never straight | turns with the shadow |
| **cloister** The Cloister | more of seven candles | a low walk of round arches, rain as bone coloured strokes outside; seven flames at hip height are the only colour | the row of seven stands from edge to edge of the picture. Yours burn as fire, his burn white and smoke black | a wide hood, sleeves down to the ground, a long pole with a snuffer | glides sideways, sleeves follow late; the flames lean with every blow | runs along the row, end to end |
| **scales** The Weigh House | exactly seven in your pan | one slice of a pale dial, cut off by the edges of the picture, with thick black marks 1 to 7 and a pointer (never a whole circle); everything before it black iron | the balance: a beam over the whole picture and two pans on chains. When one goes down the other goes up | short, broad as a bell: an apron of iron weights, a flat hat; a steelyard with a hook | heavy up and down: jump from pan to pan, hang on chains, drop | goes up and down against the pans |
| **auction** The Auction | nine lots, some cursed | rows of black heads in the dark, and over them a flock of pale paddles that go up and down | the lot under its cloth on a chain, swung in from above; the cloth comes off on the blow | a stovepipe hat, thin as a nail, a hammer with a handle as long as he is | quick, pointing, snapping, a showman; never stands still | whips round to whoever takes the lot |
| **organ** The Organ | the last of four notes | pipes in a fan from one lower corner over the whole picture, each lets out a blade of light when it sounds | the floor is a keyboard: keys as wide as a man go down underfoot | a tail coat, a high collar, hands with very long fingers, a baton as thin as a rapier | on the beat: hold, hold, accent. The note played decides the move | cuts on the beat, short and hard |
| **penance** The Penance | being hit by all three kinds, and standing | one broad pale stair that climbs across the whole picture into black | the yoke: each of you carries three stones on chains across the shoulders. A hit of a new kind breaks one off, and it rolls down the stair | the yoke is the outline: a bar as wide as he is tall, three stones swinging under it | bent and dragged by weight; with every stone gone straighter and faster | climbs with the one who has fewer stones |
| **hoist** The Hoist | his rope, five strands, cut first | an open iron frame and one huge spoked wheel; light comes through the turning spokes in wedges | two platforms on one wheel, each on a rope whose strands you can count; a Feint really changes the two | nothing but limbs: long arms and legs, a hook in each hand, like something that lives in ropes | drops and catches: the ground is pulled away, somebody hangs, somebody rides up | falls and rises with a platform |
| **quarry** The Quarry | bringing the whole heap down on him | the one bright page: pale stone cut in giant steps, black cracks and black tools | the leaning wall overhead. What is loosened really hangs there, stone by stone, and comes down in one piece | a cube: shoulders level with the head, a slab strapped to one arm, a pick on the other | braced and low, under something heavy; then everything at once | from below, looks up at what hangs |
| **fever** The Fever Ward | having less health when the door opens | long white bed sheets on lines, one behind the other, they fill the picture and hide the bodies; hands, feet and the scarf come out from under and between them (no shadow play: that is the Stage) | the sheets: they are torn down, wrapped, run through. Ten in all, one falls each exchange; behind the last is the door | wound in strips that trail behind him, one shoulder higher, a crutch | staggers, leans, falls into a blow; too weak and then suddenly far too strong | sways, a little too slow, a little tilted |
| **sleeper** The Sleeper | not being the loud one when it wakes | a hill that breathes. It fills the lower half and rises and sinks; its breath is a pale cloud that comes and goes | the hide: slow folds as thick as walls that rise, sink and close over whoever is loud. No hand (that is the Oath Hall), no face, no eye | feet and blade wound in cloth, one finger to the mask, up on his toes | pantomime: silent, slow, huge gestures; a loud blow is a crack in the quiet | very far and very low; the two are small |

## Seen, not read
The rule must be in the place: whoever looks at a still picture without the strip at the top should be able to say who is ahead. `turn(S, F, r)` and `hit(S, F, r)` in `R.Fort.on` get the rule's state after every exchange; draw from it (the wall's bones, the holes in the bridge, the strands). And what the rule does happens IN the blow (the plank breaks under his heel), not after it.

## What the map needs from each room
One file `v2/src/rooms/<id>_door.js`: `R.Path.room({ id, name, lies, want, hard, likes, late, window: function (p, L, D) {...} })`, guarded with `if (!R.Path || !R.Path.room) return;`. `window` draws the room seen from outside, 42 wide and 40 high, on an `R.Soot` plate (`p.arch/rect/poly/disc/line`; L light, 0 ink, D half lit), like the `IN` functions in `v2/src/night/night_map.js`. The big thing of the table is the picture.

| id | lies | want (at most 27 letters) | hard | likes | late | own tie | hit size counts |
|---|---|---|---|---|---|---|---|
| ice | deep | SLIDE HIM OFF THE ICE (since 2026-12-29 on one line, `F.x`: see ice.rule.js) | 3 | null | | yes | hardly |
| bridge | high | DO NOT BREAK THE LAST PLANK | 4 | G | | | hardly |
| bones | deep | THREE BONES IN A LINE | 3 | null | | | a little |
| oath | hall | KEEP YOUR OWN WORD EXACTLY | 5 | null | true | | no |
| sundial | high | FIVE RAYS, BY DAY AND NIGHT | 4 | G | | | hardly |
| cloister | hall | MORE CANDLES OF SEVEN | 4 | null | | | hardly |
| scales | hall | EXACTLY SEVEN | 4 | null | | | hardly |
| auction | hall | MORE GOOD LOTS THAN HE HAS | 3 | null | | | no |
| organ | high | PLAY THE LAST NOTE | 3 | null | | | yes |
| penance | deep | BE HIT BY ALL THREE KINDS | 4 | null | true | yes | yes |
| hoist | high | CUT HIS ROPE FIRST | 4 | S | | | no |
| quarry | deep | BRING THE HEAP DOWN ON HIM | 3 | G | | | the heap |
| fever | deep | LEAVE WITH LESS THAN HE HAS | 5 | null | true | yes | yes |
| sleeper | deep | LET HIM MAKE THE NOISE | 3 | G | | | hardly |

## The upper row
Each rule still needs `top: function (g, F, y, sc, U)` like the nine old ones: `R.NightRooms.row(g, F, y, sc, U)` draws both healths, the goal has x 64 to 118, 14 high. Put it in `<id>_place.js` with `R.NightRooms.add('<id>', { top: ... })`, not in the rule file.

## Who builds what, and how
A room is `<id>_place.js` and `<id>_body.js` (one agent), `<id>_his.js` (one), `<id>_yours.js` and `<id>_deeds.js` (one), then a fresh harsh critic, then a fixer. The brief for all of them is `v2/ROOMS3_BRIEF.md`.
at most 180 KB of source for a room (the page is one file for all of them) and under 16 ms a picture.
