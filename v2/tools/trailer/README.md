# The trailer

87 seconds, 1080 x 1920, 60 pictures a second, all of it filmed from the game, with the game's own sound code.

    node v2/tools/build.js; node v2/tools/build_night.js; node v2/tools/build_hunt.js
    export TAKES=/tmp/trailer/takes WORK=/tmp/trailer/work PAGE=/tmp/trailer/takes/clean.html
    python3 v2/tools/trailer/takes.py              films the takes (about 8 GB, half an hour or more)
    python3 v2/tools/trailer/cut.py stills s.jpg   the whole cut as a sheet of numbered pictures
    python3 v2/tools/trailer/cut.py sound          music, rooms and hunt as three tracks, then the mix
    python3 v2/tools/trailer/cut.py film out.mp4   about two minutes

- `cut.py` is the edit: one line for each shot, with its take, its first frame and its length. Words, music and gains stand beside them.
- After a change of colours only, run `takes.py` and `cut.py` again; the frame numbers stay the same.
- The quick parts are cut to the Hunt's own band, which plays 132 beats a minute in `hunt2` and `hunt5` (27.27 frames a beat). `hunt1` begins without guitars.
- The cues differ in loudness by about 9 dB (the title is louder than the hunt), which is what `GAIN` is for. Measure the peak in the finished mp4, since AAC raises it.
- The Cruel is cut out of the film of its whole fight, sound and all, so it needs that film (`CRUEL=`).
- The last seconds of the hunt change picture up to 4.4 times a second, some of it red.
