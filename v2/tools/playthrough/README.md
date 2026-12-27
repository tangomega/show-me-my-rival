# A whole night as a film

One night of the fortress, from the title to the first doors of the second night: 720 x 1280, 60 pictures a second, with the game's own sound. The player follows only what the screen shows, nobody's health is touched, and a fall stays in.

    node v2/tools/build_night.js
    node v2/tools/playthrough/play.js out=/tmp/pt/6 seed=6 quick=1            look for a good night (about a minute each, three or four at a time)
    node v2/tools/playthrough/play.js out=/tmp/pt/all seed=6                  the same night drawn, for its times and sound calls
    node v2/tools/playthrough/play.js out=/tmp/pt/p1 seed=6 film=1 from=0 to=33000      and so on for each part, side by side (15 to 20 minutes for 26 minutes of film)
    python3 v2/tools/playthrough/cut.py plan /tmp/pt/all.json /tmp/pt/cut.json
    node v2/tools/playthrough/sound.js /tmp/pt/cut.json /tmp/pt/out.wav
    CRF=35 PRESET=fast python3 v2/tools/playthrough/cut.py film /tmp/pt/cut.json /tmp/pt/out.wav film.mp4 /tmp/pt/p1.mkv /tmp/pt/p2.mkv ...

- `deeds=` is what is done to him in the six rooms, `doors=` takes u or d for each room (else by chance). Only the Hunt is played as the last fight; the Duel, the Liar and the Cruel need a hand of their own in `ask()`.
- The film of 2026-12-27 is seed 6 on commit b5e0ecc. Any change to the game changes the night a seed gives.
- The Hunt's grain is heavy: 25 minutes at CRF=26 are 650 MB, so the film to hand over is made at 35.
- `quick=1` leaves out the drawing. Some rooms move on while they are drawn (the Quarry waits for ever without), so its times are a little off.
