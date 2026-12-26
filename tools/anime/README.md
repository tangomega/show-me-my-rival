# One exchange, three times larger

A 45-second film that tests whether a fight can be staged like the best anime fights in this game's own pixels. It is a proof, not part of the built game.

- `src/gfx/cam7.js` draws simple bodies in space from any camera angle into a small picture of palette colours, with hard edges and outlines.
- `src/art/fig7.js` is the player and the Rival as such bodies: poses, cloth, faces, the mask, its crack and the light under it.
- `duel.js` holds the shots: camera, poses and effects. `field.js` is the place, `ui.js` the stance and the three buttons, `sound.js` the list of sounds.

Neither source file is in the build order of `tools/build.js`: `index.html` is close to the size limit in `tools/check.js`.

    node film.js times                              when each shot starts
    node film.js sheet out.png 4 five,light 14 1    every 4th picture of two shots, 14 in a row
    node film.js raw out.rgb                        all pictures, 180 x 390, rgb24, 24 a second
    node sound.js calls.json                        sounds for the offline recorder of the game's synth
    python3 mix.py in.wav out.wav 32.29 32.96       wind, the silence before the last blow, limiter

To film: scale the raw pictures by 4 with nearest neighbour.
