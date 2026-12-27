# The look: soot and bone

How every place, fight, map and screen of Show Me My Rival looks, and how to build one. The reference is the film of fight 1: `/mnt/project-files/nave-film/fight-1-full.mp4`. Watch it, or its `stills.png`, before you draw.
The person who owns the game chose this look on 26 December ("I REALLY rock with this film", "This visual style I mean") after calling an earlier one "too polished" and another "far too minimal": the same fluid movement, but grittier, and abstract without being empty.

## 1. What is fixed

1. **Black stays black; the light has the room's colour.** Everything is still drawn in seven tones (`m[0]` ink to `m[6]` near-white) with the same strokes and the same steps of light, but each room draws them in **its own two or three inks** (`v2/src/art/place7_grit_color.js`: `R.Grit.color(id, { back, floor, front, sheets, rim })`, inks in `INKS`). The darkest tone is nearly black and the lightest nearly bone in every ink. Neighbouring rooms on the path should not share a main ink. An ink `'night/rose'` takes its four dark tones from the first and its three light ones from the second. The last fights change ink with their place: the Duel by the hour of its day, the Liar by the set he stands in, the Cruel by its form (all in `place7_grit_color.js`, `by(o)`), and the Hunt in `hunt_brush.js` (`TINT` a place, `PAGE` a big picture). The Hunt's inks reach the place and never the two bodies; the Cruel's inks keep soot-black darks, so that fight stays the darkest. A place must still be told apart by its **shapes, its light and its movement** with the colour taken away.
2. **Nothing in a room may compete with these:** his red scarf, blood, fire (candles, embers, a forge), and the worn brown of your hood. No room uses pure red, and brown or sand never stands right behind the player. So the red scarf is always the easiest thing to find.
3. **Colour is what you do.** When he kneels, break pours red, let up gold, betray cold violet over the whole picture, out of the exact spot where it happens (`R.Grit.stain.pour`). Never use those floods for anything else: no red room because a room is dangerous.
4. **One light shape, black shapes before it.** Each place has one big, simple, pale thing (window, moon, furnace mouth, tablecloth, water) and the bodies are read against it. At arm's length you must see three values: black, middle, bone.
5. **Made by hand.** Torn edges, dry brush strokes, three drawings of everything that change 6 times a second. No smooth gradient, glow, blur, transparency or fine even texture. One pixel size in the whole picture (180 wide).
6. **Movement stays full rate.** Bodies are rebuilt for every picture. Never hold poses to look "drawn". Roughness lies on the surface, not in the timing.
7. **One Rival.** White mask, black body, red scarf, in every fight. He is never a human with a face. A room may change his build, posture and weapon.
8. **Not horror.** No gore, jump scares or skulls. Uncanny, heavy, sad, grand.
9. **Paper and brush for every text.** Cards, buttons, headings: `R.Soot` in `v2/src/night/a_soot.js`. No new fonts or boxes.

## 2. What each place decides for itself

Make these five as different from the other fights as you can. Two fights that share three of them will be sent back.

| | Question |
| --- | --- |
| Light | Where does it come from, and what shape is it? What happens to it as you win? |
| Space | Which way does the fight travel: along, up, down, round, in and out? |
| His body | Which outline do you know him by at the size of a thumbnail? |
| One big thing | What in the room takes part in the fight (a bell, a table, a coffin)? |
| Rhythm | Heavy and slow, quick and mean, falling, waiting? |

A start for each, change it if you have better. The staging ideas (entrance, big moment, what he says on his knees, sounds) are in `/mnt/project-files/fortress-plan/work/final-*.md`; the rules there are proposals, the look here wins.

| Fight | Light | Space | Him |
| --- | --- | --- | --- |
| Nave (done) | tall windows in rows; the gate bursts white | along, towards his gate | tall, long sword, cloak |
| Kiln | from one low mouth of fire; all else nearly black. the vault is dark petrol, so the fire is the only warm thing | on the spot, round the anvil | hunched smith, square hammer |
| Bell Tower | a shaft from high above, cut by the swinging bell | up and down the ropes | head down on a rope, two short blades |
| Wake | a few candles at floor height; huge low ceiling | narrow, the coffin changes sides | bent under a box taller than he is |
| Feast | the tablecloth is the light: a white floor in a black hall | along the table top, plates and cups in the air | towering seated host, knife and long fork |
| Blood Moon | one moon, larger than the picture is wide | silhouettes on a roof ridge; the shadows fight too | thin, very long sword behind him |
| Leak | from under the water, moving | the reflection below is half the picture; it turns over | thin, joined to his reflection at the feet |
| Stage | footlights from below, giant shadows on painted sets that drop | the scene changes behind you | one arm flung back, rapier |
| Draught | a torn hole full of white sky, snow going sideways | to the edge, and over | leaning, everything on him streams |
| Hunt | an open plain and a low sun | far, always onwards | the swords in his back |
| Duel | morning that grows from step to step | wide and calm, great distances | upright, the long blade |
| Liar | light that is wrong: shadows do not match | the picture itself cheats | too friendly, too near |
| Cruel | almost none: what you see is what is missing | he comes from where the light ends | the thing under the mask (`R.Under`) |

## 3. Choreography: the bar

What a harsh critic marked down in the first cut of the Nave, so nobody has to learn it again:
- **Each blow is one idea you can say in a sentence**, and uses this room: "he drops off the rope onto your Guard with both knees". If it would work in any room, it is not finished.
- **At contact the bodies must not merge.** Leave a gap, cross one limb or blade over it, or cut the camera in. Put the winner on top (`S.st.top`).
- **Every recovery is different.** No shared stagger and walk back.
- **The camera takes part**: far for a throw or a fall, near for a grip, a cut on the beat. But always both bodies in the picture at the end. Zooming out is welcome.
- **The picture gives way to brush strokes rarely** (at most once in 4 to 5 seconds; the code already limits it).
- Wind-up, one fast drawing, contact, a held instant, then weight. Nobody pops from one place to another without a visible reason.
- Sounds: different ones for each blow; use the pitch and layering of `k.sfx`. Silence before the big one.

**A complete fight has:** an entrance (6 to 10 s); at least 12 different moves, two or more for each way to win and lose (S, G, F, for you and for him) and one for each tie (SS, GG, FF); three last blows of yours, one for each kind (flag `z`); how he gets to his knees; break, let up, betray, each 7 to 10 s; how you lose; and the place changing at least twice on the way.

## 4. How to build it

One fight is only its own files: `v2/src/rooms/<id>_place.js`, `<id>_his.js`, `<id>_yours.js`, `<id>_deeds.js` (and `<id>_body.js`). The build picks them up. Ids: kiln, bell, wake, feast, moon, leak, stage, draught, hunt, duel, liar, cruel.

- **Start** by copying `v2/tools/night/example_room.js`: a complete small room with a place, an entrance, a move, the kneeling and the three deeds.
- **Place:** `R.Grit.place({...})` in `v2/src/art/place7_grit_kit.js` (its header is the manual). You draw tones; the deeds' colours, the smear behind a dash and the flakes come by themselves. The Nave (`place7_grit_nave.js`) is the rich example.
- **Room, moves, hooks:** `R.Fort.room`, `.on`, `.add`, tools in `R.Fort.H`, all in `v2/src/rooms/_fort.js`. `S.o` are the room's options (what is broken, lit, open): moves change them, the place draws them. `S.go(x)` moves the fight through the room. `turn(S, F, r)` runs after every exchange: let the place answer the state of the fight there.
- **Stage words** (`S.kit`): play, pose, cut, go, hop, lift, halt, blow, hold, shake, punch, spark, ring, blood, ghost, dark ... in `v2/show/scenes/_stage7.js`. Best examples: `v2/src/night/nave_his.js`, `nave_yours.js`, `nave_deeds.js`, `v2/src/beats/kiln_*.js`. New poses: `R.Rig7.clip`, as at the top of `nave_deeds.js`.
- **His body:** `who: 'r1'` is the Nave's Rival. For another build copy `v2/show/art/body7_r1.js`; `v2/src/art/body7_smith.js` is a very different one; the rules are in `ART7.md`, "Bodies". The ink is laid over any body by itself. Steel, bone, cloth, wood and black are told apart by palette row, so use those rows: scarf in `cloth`, mask in `bone`, blade in `steel`, everything else of him in `night` or `stone`.
- **An ink of your own** (only if 'ash' really does not carry your place): `R.Grit.INKS.<name>`, `.TEAR`, `.PLAIN` and `ink: '<name>'` in `R.Fort.room`.
- **Film and look:** `node v2/tools/build_night.js --out /tmp/<you>/night.html`, then `node v2/tools/night/script.js '{"page":"/tmp/<you>/night.html","out":"/tmp/<you>/a","room":"<id>","intro":true,"hp":[20,20],"lab":true,"view":"360x640","blows":["S>F mymove","G>S"],"deed":"break","after":12,"sheets":true}'`. `sheets` makes a contact sheet of each blow. The header of `script.js` explains the rest. In a browser: `night.html?room=<id>`.
- **Rules of play:** a room runs on the plain rule (health only) until its own goal is built. Keep the drawing apart from the rule: moves get who won, with what, and how hard.

**Shared files belong to the look's thread:** `grit7.js`, `place7_grit_kit.js`, `a_soot.js`, `_fort.js`, `classic.js`, `_stage7.js`, `v2/src/night/*`, the build and `script.js`. If you need a change, send the exact lines. Do not commit `v2/night.html` or `v2/index.html`; the look's thread builds them when it joins the fights.
**Size and speed:** at most 220 KB of source for a fight; under 16 ms a picture on the test machine (`node v2/tools/night/speed.js`), sheets made once in `build`.
**Branch:** start from, or merge, `claude/project-thread-20z182`.

## 5. Before you hand it in

1. Contact sheets of every move, looked at one by one, and the whole fight once at full rate.
2. Shrink one still of the place to 90 pixels wide beside the Nave: is it plainly another place, and are both bodies found at once?
3. Does any ink hide the scarf, blood, fire or your hood, or look like one of the three deed colours?
4. A fresh, harsh critic (another agent, given only the film and this page) scores look, readability, variety, impact, camera, pacing, wow. Fix what is under 7.
5. No page error in a scripted fight with each of the three deeds, and in one you lose.
Then send the look's thread the commit and one film or a set of sheets in `/mnt/project-files/<your directory>/`. It checks the fight against this page and the other fights and answers with what has to change.

## 6. A shortcut for films and beatings that already exist

The Hunt's thread put a dry brush into the lens (`R.Lens7.hand` in `v2/show/gfx/lens7.js`, example `v2/src/thehunt/hunt_brush.js`, both on `claude/project-thread-uqjigp`). It turns flat drawn scenes into strokes of this look without repainting them. Use it for scenes that exist already, not instead of drawing a place: the shapes and the light of a place still have to be made for it.
