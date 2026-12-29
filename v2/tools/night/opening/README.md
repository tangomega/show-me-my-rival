# The opening and the title picture

What the game plays is `v2/src/night/night_opening.js` (pictures, letters, the list of shots `R.Opening.SHOTS`), `night_opening_sound.js` (the whole sound, made by code) and `night_title.js` (the scene). The film is drawn from the same list of shots and has the same sound.

It begins close behind the player on a bridge: `R.Opening.walk(t)` says where they, the gate and our eye are, `R.Opening.walker` draws them; the film marches the gate anew for every frame, the game shows the plates `w1` to `w9` one into the other. Whoever has seen it to the gate (`R.Opening.walked`) begins the first night inside (`night_enter.js`), so nobody walks in twice.

All tools need a built `v2/watch-night.html` (`node v2/tools/build_night.js --watch`).

1. `node rooms.js <frames> nave:0:66 kiln:0:55 ...` takes real frames of the rooms as he comes in (room : where the entrance begins : how many frames).
2. `node bake.js <frames> [name ...]` writes `v2/src/night/night_opening_art.js`. Only what is named, else everything. Bake `title` and `w1` to `w9` again after a change in `city.js`.
3. `node wav.js open.wav` writes the sound. Do it again after every change of the shots.
4. `FRAMES=<frames> node film.js <out> all` draws the film frame by frame (about 4 minutes on 4 cores; `800-900` or `mid` for parts).
5. `python3 flash.py <out>` measures how much of the picture flashes more than three times a second. It has to stay at .25 or below (WCAG 2.3.1), for the film and for the game's own drawing. White rooms next to dark halls in the fast part are what breaks it.
6. `ffmpeg -framerate 60 -i <out>/%05d.png -i open.wav -vf "scale=1080:2340:flags=neighbor,format=yuv420p" -c:v libx264 -crf 19 -af "alimiter=limit=0.6:level=0" -c:a aac -b:a 320k -movflags +faststart -shortest film.mp4`

`node shoot.js city.js,cloth.js,names.js <out> cityN:180x390:3:6 cityN:480x270:3:4 cloth:180x390:3:6` draws the stills (scene : size : rays a dot : how much larger). `city.js` is the title picture, `names.js` puts the name on it, `cloth.js` is the picture that came second.
