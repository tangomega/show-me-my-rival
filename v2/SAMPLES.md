# Recorded sounds in the 2.0 page

The hunt's music (`src/audio/hunt_music.js`) plays a recorded drum kit and a recorded guitar string. They are in `v2/src/audio/samples.js`, 134 KB, written by `node v2/tools/make_samples.js`. Everything else the game sounds is made by the game itself.

Both libraries are released under CC0 1.0 (public domain dedication): they may be used, changed and sold as part of the game without payment and without naming anyone. The licence was read in the `LICENSE` file of each repository on 2026-12-25; the guitar library's `readme.txt` adds "Royalty-free for all commercial and non-commercial use."

| In the game | Taken from | Library and source | Licence |
|---|---|---|---|
| kick | `Samples/kick_24/kick/{kick,oh}/k_vl14_rr1.flac` | Karoryfer Samples, Big Rusty Drums, https://github.com/sfzinstruments/karoryfer.big-rusty-drums (branch main) | CC0 1.0 |
| snare, 2 takes | `Samples/snare_14/center/{top,btm,oh}/sn_center_vl10_rr1.flac`, `..._rr2.flac` | same | CC0 1.0 |
| tom | `Samples/tom_18/center/{cl,oh}/t18_vl8_rr1.flac` | same | CC0 1.0 |
| closed hi-hat, 2 takes | `Samples/hihat_14/cl/{cl,oh}/ht_cl_vl6_rr1.flac`, `..._rr2.flac` | same | CC0 1.0 |
| china | `Samples/china_18/cn/{oh,cl}/cn_vl5_rr1.flac` | same | CC0 1.0 |
| crash | `Samples/crash_17/cr/{oh,cl}/cr_vl5_rr1.flac` | same | CC0 1.0 |
| guitar, palm on the strings, 6 takes | `Samples/{green,black}/stac/staccato_e3_rr1.wav` to `_rr3.wav` | Karoryfer Samples, Black And Green Guitars, https://github.com/sfzinstruments/karoryfer.black-and-green-guitars (branch main) | CC0 1.0 |
| guitar, let ring, 2 takes | `Samples/{green,black}/ord/twang_e3_f_rr1.wav` | same | CC0 1.0 |

What was done to them: the microphones of one stroke are mixed to mono, the start is cut to the stroke, an equaliser and a fade are applied, and the result is stored as MP3 at 32 kHz (`v2/tools/make_samples.js` holds every setting). In the game the drums are pressed a little, and the guitar, a clean low E, is read slower to reach the low D and put through the game's own amplifier.

If `samples.js` is left out of a build, or a browser cannot read it, the hunt plays the kit that the game makes itself.
