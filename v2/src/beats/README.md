# The move library (R.Beats)

One look for every fight and the moves of an ordinary turn. Needs nothing else of the game.

- `a_stage.js`: the flat fighters (`body`), places (`R.Beats.places`: `kiln`, `steps`, `paper`), stances, camera, `R.Beats.stage(o)`.
- `moves_sf.js`, `moves_fg.js`, `moves_gs.js`, `moves_tie.js`: twelve moves, three for each result (Strike over Feint, Feint over Guard, Guard over Strike, the same blow from both), one from each stance: A apart, B in the bind, C past each other. A move ends in another stance than it began in, and the next move starts there.

```
st = R.Beats.stage({ W: 180, H: 200..280, place: 'kiln' | 'steps' | { look: 'kiln' } | { pal, back(d, cam) }, seed })
st.play({ you, he, won: 'you' | 'he' | 'none', weight, last, hitAt: seconds until the music's accent, chain: true | false })
   -> { sec, cues: [{ t, name: 'windup' | 'hit' | 'land' | 'end' }], moves: [ids] }
st.update(dt); st.draw(g, x, y); st.skip(); st.pose('you' | 'he', 'down' | 'kneel' | 'rise'); st.busy()
```
- `st.dress(who, { ink: 'paper', mask: 'ink' })` draws one fighter in other colours of the place; `st.lock({ size, gap })` keeps the camera still and the two further apart (blows then no longer touch: meant for fights at a distance); `st.show(dr)` holds a drawing of your own; pose fields `b: null` (no blade) and `prop: 'gun'`.
- `st.give('you' | 'he')` plays a hand-over: that fighter walks in, holds his blade out hilt first, it is taken, and he stands with an empty hand (cues `offer`, `taken`, `end`). `st.hands(who, 0 | 1 | 2)` sets how many blades a fighter holds in every drawing after that, moves included.
- His six bodies: `R.Beats.stage({ body: 'nave' | 'bell' | 'kiln' | 'wake' | 'feast' | 'moon' })` or `st.form(name)`. Each is the same mask on another build with its own weapon (door bar, rope, hammer, spade, ladle, a sword too long), its own rhythm (how long wind-up, hit and recoil are held) and the camera size its hits like. `st.wound({ at: 'side' | 'chest' | 'back' | 'head' | 'arm', k: 'gash' | 'hole', size, c })` leaves a mark on him in every drawing; `st.where()` gives those places in picture pixels (the mask is at `head`).
- After a move that takes them past each other, both wheel round and go through once more, so each fighter always rests on his own side (the player left). `swaps: true` in the stage options lets them stay changed over, for a stage that wants it.
- A small mark stands over the player's head whenever the two are at rest, at the start of a move and when they land, because moves can change their sides (`tag: false` in the options turns it off).
- His heavy blows (weight 5 or more, or `last`, or `signature: true`) play his body's own move: `bellSig`, `naveSig`, `kilnSig`, `wakeSig`, `feastSig`, `moonSig` in `moves_sig_*.js`.
- The mask is `R.Mask` (`v2/src/art/mask.js`): one blank outline for title, fire, fights and endings.
- The same blow from both with a winner plays a tie move and then the winner's move. Every third win running of one side is two moves (`chain` overrides).
- The camera has three sizes, takes another one at every smear, and never comes so near that a fighter leaves the picture.
- `weight` (capped at 9 for timing) holds the wind-up and the hit longer; from 5, and on `last`, one drawing has paper and ink changed over.
- A place is `{ pal: { paper, mid, ink, blade, mask, red, accent, edge }, back(d, cam) }`; `d` has `fill, box, disc, tri, poly, floor`, the last argument of each is depth (0.25 far .. 1 with the fighters).

Tools: `node v2/tools/beats/sheet.js out.png <move id | stances> paper 2 you|he` (every drawing of one move), `node v2/tools/beats/play.js out.png|out.rgb kiln 240` (a played sequence as the game cuts it, with times).

Writing a move: see the pose format at `body()` and any move file. A move is written with the winner starting on the left.

## The big moments (moment_bell.js, moment_wake.js, moment_moon.js)

`R.Beats.moments.<room>({ ending, W, H })` returns a list of drawings for `stage.reel(shots)`, which gives `{ sec, cues }`; the cues
are `break`, `land` and `end`. They are composed for a whole phone screen (180 wide, 276 to 400 high). In a fight they are played by
`yield* R.Rooms.moment(S, sc, id, sec, oldDraw)`: over the whole screen, on a stage of their own; a tap skips after a third.
`R.Beats.after.<room>` draws the place a moment leaves behind. The room's look calls it while `S.after` is true, so it stays for the
rest of the fight (in the Wake the coffin is on the back of whoever carries it).

A drawing may have `back/under/over(D, cam, dr)` of its own, `hide: { you, he }`, and poses with `s` (size) and `form`.

Look: `node v2/tools/beats/moment.js out.png bell G`. In the built page: `node v2/tools/beats/room.js bell /tmp/out G`.
