# Recorded sounds in the 2.0 page

The hunt's music (`src/audio/hunt_music.js`) plays a recorded drum kit and a recorded guitar string. They are in `v2/src/audio/samples.js`, 134 KB, written by `node v2/tools/make_samples.js`. The night's music plays a recorded orchestra (last part of this page). Everything else the game sounds is made by the game itself.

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

## The orchestra of the night

The music of the rooms, the map, the title, the Duel, the Liar and the horns and strings over the Hunt (`v2/src/audio/night_score.js`, `night_score_finals.js`) play a recorded orchestra. It is in `v2/src/audio/orchestra.js`, 348 KB, written by `python3 -I v2/tools/make_orchestra.py <folder of the library>`.

All of it is taken from the VSCO 2 Community Edition, https://github.com/sgossner/VSCO-2-CE, released under CC0 1.0 (public domain dedication): it may be used, changed and sold as part of the game without payment and without naming anyone. The licence was read in the `LICENSE` file of the repository on 2026-12-29. The theme and every piece are written for this game.

What was done to them: one note each, mixed to mono, cut to the stroke, long notes given a loop with its swells evened out, stored as MP3 (`v2/tools/make_orchestra.py` holds every setting). If `orchestra.js` is left out of a build, or a browser cannot read it, the older pieces play that the game makes itself.

Files used:

- `Brass/F Horn/sus/MOHorn_sus_A#1_v3_1.wav`
- `Brass/F Horn/sus/MOHorn_sus_C3_v3_1.wav`
- `Brass/F Horn/sus/MOHorn_sus_F2_v3_1.wav`
- `Brass/Tenor Trombone/sus/tenortbn_sus_D2_v3_1.wav`
- `Brass/Tenor Trombone/sus/tenortbn_sus_F1_v3_1.wav`
- `Brass/Trumpet/sus/Sum_SHTrumpet_sus_D4_v3_rr1.wav`
- `Brass/Trumpet/sus/Sum_SHTrumpet_sus_G3_v3_rr1.wav`
- `Brass/Tuba/sus/Tuba3_sus_D2_v3_rr1_Mid.wav`
- `Brass/Tuba/sus/Tuba3_sus_F1_v3_rr1_Mid.wav`
- `Percussion/Timpani/Timpani3_Hit_v4_rr1_Sum.wav`
- `Strings/Cello Section/spic/spic_A2_v2_RR1.wav`
- `Strings/Cello Section/spic/spic_D2_v2_RR1.wav`
- `Strings/Cello Section/spic/spic_D2_v2_RR2.wav`
- `Strings/Cello Section/spic/spic_G1_v2_RR1.wav`
- `Strings/Cello Section/spic/spic_G1_v2_RR2.wav`
- `Strings/Cello Section/susvib/susvib_A2_v3_1.wav`
- `Strings/Cello Section/susvib/susvib_B1_v3_1.wav`
- `Strings/Cello Section/susvib/susvib_C1_v3_1.wav`
- `Strings/Cello Section/susvib/susvib_D2_v3_1.wav`
- `Strings/Harp/KSHarp_C3_mf.wav`
- `Strings/Harp/KSHarp_C5_mf.wav`
- `Strings/Harp/KSHarp_D4_mf.wav`
- `Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_A1_v3_rr1.wav`
- `Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_D1_v3_rr1.wav`
- `Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_A4_p.wav`
- `Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_E4_p.wav`
- `Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_E5_p.wav`
- `Strings/Viola Section/spic/Violas_spic_B2_v2_rr1.wav`
- `Strings/Viola Section/spic/Violas_spic_C4_v2_rr1.wav`
- `Strings/Viola Section/spic/Violas_spic_F3_v2_rr1.wav`
- `Strings/Viola Section/susvib/ViolaEns_susvib_A3_v2_1.wav`
- `Strings/Viola Section/susvib/ViolaEns_susvib_B2_v2_1.wav`
- `Strings/Viola Section/susvib/ViolaEns_susvib_C4_v2_1.wav`
- `Strings/Viola Section/susvib/ViolaEns_susvib_D2_v2_1.wav`
- `Strings/Viola Section/susvib/ViolaEns_susvib_D3_v2_1.wav`
- `Strings/Viola Section/susvib/ViolaEns_susvib_E4_v2_1.wav`
- `Strings/Violin Section/Spic/VlnEns_Spic_C4_v2_rr1.wav`
- `Strings/Violin Section/Spic/VlnEns_Spic_D3_v2_rr1.wav`
- `Strings/Violin Section/susVib/VlnEns_susVib_C4_v2.wav`
- `Strings/Violin Section/susVib/VlnEns_susVib_D3_v2.wav`
- `Strings/Violin Section/susVib/VlnEns_susVib_E4_v2.wav`
- `Strings/Violin Section/susVib/VlnEns_susVib_F#3_v2.wav`
- `VSCO 1 Percussion/drums/bass/bdrum_fff_1.wav`
- `VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_f_1.wav`
- `VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav`
- `VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_f_1.wav`
- `VSCO 1 Percussion/drums/other/ethnic/giant/sticks/EthnicLargeSticks_hit_mf_1.wav`
- `VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_fff_loose.wav`
- `VSCO 1 Percussion/varMetal/Gong/gong_hit_mp.wav`
- `Woodwinds/Flute/susNV/LDFlute_susNV_A3_v3_1.wav`
- `Woodwinds/Flute/susNV/LDFlute_susNV_E4_v3_1.wav`
