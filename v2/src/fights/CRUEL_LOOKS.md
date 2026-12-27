# The Cruel's looks

1 stands too still. 2 has lost its legs. 3 hangs from the ceiling. 4 is seen only against one open door. 5 stands over you.
Which stage has which is `looksOf` in `cruel.js`: the first stage turns from 1 into 2 at half its health, the last is always 5,
and 3 and 4 share what lies between (two stages, or one that turns at half). A `become` plays in full once, then quicker.

`R.CruelLooks[n] = look` (n from 1 to 5), one file a look: `v2/src/fights/cruel_look_<n>.js`. The stage in `cruel.js` calls it. Every field is optional.

```
look = {
  back(g, x, y, W, H, t, st),        // draws the dark behind the fighters instead of the small doors (the place is already black)
  noFloor: true,                     // do not draw the stock floor line and floor
  body(g, o, st, t) -> false|void,   // o is what R.Under.draw gets: change it (x, y, s, flip, pose, up, lag, hung, cols, flat),
                                     // or draw the thing yourself and return false (then set o.hand, o.chest, o.head: screen points)
  front(g, x, y, W, H, t, st, o),    // over the fighters, under the numbers: darkness in front of things
  move(st, phase, x),                // phases of one exchange: 'wind', 'strike', 'hit', 'after', 'home', 'rest'. x = { you, he, won:'you'|'he'|'none', weight }
                                     // change st.he.x, st.he.pose, st.he.fx (yours to use) to move it your way
  update(st, dt),                    // every frame
  become: function* (sc, st)         // played when the stage before is won and it has folded: it turns into this look. yield seconds, or 0 for one frame
}
st = { W, H, floorY, t, step, rec, big, busy, you:{x, home, pose}, he:{x, home, pose, up, lag, flash, fx:{}}, youAt (the player as drawn: head, chest), riv }
```

Draw it without a browser: `node v2/tools/render_look.js <n> out.png` (text is a bar there). In the page: `?fight=seven&endings=SFSSFS&stage=<n>`.

## Moving it

- `st.under(g, rec, o)` draws the thing with eased place, scale, lean, crouch and reach, so no pose ever jumps. Set `st.tau` (seconds) for a slower
  or faster pace, `st.snap = true` for one hard cut.
- `st.chips(x, y, n, dir, c)` throws chips of bone that stay on the floor. `st.edge` is where the player's blade lands: bring the body to it.
- `st.apart(n, to)` lets it fall to pieces, its head rolling to `to`; `st.gone` hides the body, `st.pull` drags the pieces off into the dark.
- `st.threat` is true while its next blow can kill you and nobody can carry it (last stage): the head hangs in.
