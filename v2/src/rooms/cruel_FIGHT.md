# The Cruel, in soot and bone

Read `v2/LOOK.md` first (sections 1, 3 and 5 are the bar), then the heads of `cruel_0_body.js`, `cruel_0_place.js`, `cruel_1_core.js`, `_fort.js`. `cruel_2_ground.js`, move `lamps`, is the measure of tone: light goes away, a long nothing, then it has already happened.

## What it is
The Rival's mask held it in. It is a cage of bone with nothing in it, twice your height, a head that is only the rim round a hole in the shape of the mask, put together out of the player's six endings. It is not a man and not a skeleton in a hood: most of it is black and only some of it is lit (the ring, one forearm and hand, the tips of its ribs, a shin). The red scarf and the small white mask still hang on it. He is what it wears.

## The owner's words, which rule here
- "I imagined it being much darker, not just in tone but the arena as well ... similar to the game FAITH's demons"; frightening is "mainly how they look and transform, just super uncanny".
- "I really like how it kinda walks in a different dimension that just left in right, kinda eerie".
- Torture and gore are "immature and a cheap way to do it. Yet still I want it to be unsettling and shock the user". Violent is right; blood is a few drops.
- "No matter what, it shouldn't be an actual human." "Truly cruel and monstrous, sinister."
- "I want each to have its own unique choreography ... incredibly dynamic and ambitious"; "anime levels of presentation and choreography"; zooming out is welcome.
- The finishing blow: "20 to 30 second beautifully animated finishing blow that's perfectly representing their character".

## How it is frightening
1. **Stillness.** It does nothing, for longer than is comfortable. Then it is finished.
2. **One wrong thing in a picture**, never three. The head turns all the way round and nothing else moves. The legs step backwards while it comes nearer.
3. **Nothing in it gives.** Struck, it is knocked askew, and stays askew, and then it is not.
4. **It is careful with you.** It picks you up like something it wants to keep. Cruel is patience, not rage. No roaring, no charging about.
5. **What is missing.** The light goes, the arm is not there, the shadow has legs and it has none.
6. Between held stillness the movement is very fast and fully animated: long before, nothing in between, long after. No clichés: no skulls, no eyes in the dark, no blood writing, no jump into the lens.

## The five forms (R.Pale.form). Each travels another way and reads at the size of a thumbnail
| | place | it | how its blows come |
| --- | --- | --- | --- |
| 1 | six far doors of light | too still, one hand flat on the floor | through the light: doors go out, and it is nearer |
| 2 | no walls, a white bank of light at the ground | no legs: a spine that thins out into nothing; it hangs from its own neck | from below and through: it sinks into the white ground and comes up where you are |
| 3 | a vault of ribs | upside down on the ceiling (`V.over`, `V.y = -S.o.ceil`) | downwards: it reaches, lifts you up, the vault closes; you hang on it, fall, are dropped |
| 4 | one great door, all else black | black, only seen in front of the light. What leaves the light is not seen, until it is bone (`O.dark = 0` for the hand's moment, or `O.lone = 'arm'`) | from the dark beside the light: you lose sight of it. The door narrows |
| 5 | the pillars were its legs; the ring hangs in from above | too large to be seen whole (`O.lone = 'none'`; `S.o.limbs`, `S.o.head`) | you are tiny (camera 1): it steps, it closes its hand round the picture, it looks |

## How to write a move
`R.Pale.add('1', 'S', 'lamps', 'r', '', function* (c, A, L, d, S) {...})`: forms, cell (S G F: that kind won; SS GG FF: the same from both), id, who wins it (`'p'` you, `'r'` it, `'x'` either), flags (`z` last blow of the fight). **S beats F, F beats G, G beats S.** A wins, L loses, d is the way from A to L. In a tie the winner may be either (`c.won` 'p', 'r' or null): write it with `'x'` and let A win.
- The blow must land exactly once: `H.land(c, S, d)` (or `c.fire()` when you stage the fall yourself). Then `k.halt(L)` and move L yourself.
- It lasts 1.6 to 4 s. Contact at 0.7 to 2.4 s. Then an after-beat of its own.
- Its poses: `R.Rig7.clip` as in `cruel_0_body.js` (`clip(name, ms per pose, {contact, loop, loopFrom, quiet: true, fast}, poses)`); put new ones at the top of **your own file** (copy the small helper `p(...)`; poses must be registered for the body: see how `over[n] = poses` and `G.clip` go together; `R.Art.pale7.clip(name, ms, opts, poses)` does both, and `R.Art.pale7.p`, `.mv`, `.STILL` are its helpers). The player's body is `ash7`: its clips are the first game's (tell_S/G/F, strike, guard, feint, slash2, thrust, spin, parry, dash, roll, leap, air, fall, land, flip, slam, launch, tumble, skid, kneel, crouchland, flung, stagger, hit, death ...: `R.Art.anim('ash7', name)` tells).
- Extra limbs, hands coming out of the ground, a second ring: draw them in `S.fx.back` / `S.fx.front` with sheets from `R.Grit.kit` (see `DEF` and `turned` in the place, `R.PalePlace.put(g, name, x, y, angle, scale, ax, ay)`), three drawings changing 6 times a second (`R.Grit.beat()`).
- `O = R.Art.pale7` may change in the middle of a move (`legs, dark, lone, riv, up, add`), and `S.o` (`lit, mist, ceil, breath, door, open, limbs, head, black, scars, marks`). **Put back what is not meant to stay** at the end (try/finally); `R.Pale.body(S.o.form)` resets the body.
- `R.Art.paleAt7(V, 'hand' | 'handF' | 'head' | 'cage')` is a point in the world, for contact and for holding you.
- No body may pop: if it goes from one place to another, the light, the ground or the camera hides it. At contact the bodies do not merge. Every recovery is different. End with both in the picture; `R.Pale.stance` walks them home.
- No shouting effects: sparks and rings are for steel on bone. No smear blackout more than once in 5 s.
- Use only the tones and `R.Pal`; colour is only the scarf, blood, your hood.

## Filming
`bash /tmp/f.sh <yourname> '["F>S lamps","S>F mymove"]' '"hp":[20,20]'` builds `/tmp/c/<yourname>.html` and makes `/tmp/c/<yourname>/blowN_*.png` (24 pictures of each blow) and jpg frames. The script line is **your kind > its kind, then the id**. Its health chooses the form: hp `[20,20]` form 1, `[20,15]` 2, `[20,11]` 3, `[20,7]` 4, `[20,3]` 5 (with `"lab":true` hands refill; a blow of yours takes 1 or 2, so keep scripts short or the next form begins). Stills of poses: `bash /tmp/bs.sh "idle:0,strike:3" '{"rec":"SFSSFS"}'` writes /tmp/s1.png (copy the script to another output name). **Look at every sheet you make**, fix, film again. Only one film at a time: four cores are shared.
