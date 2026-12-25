// SHOW ME MY RIVAL 2.0 - the Bell Tower's one sentence (pure):
// "The bell keeps one landed blow two exchanges, then lands it again, or on its thrower if it is beaten."
// F.room = { bell: null | { side (whose blow), k, dmg (what it landed for), at (the exchange it landed in), due (the exchange it falls in) },
//            delay, hung:{p,r}, rang:{p,r} (that side's hanging blows that landed again), turned:{p,r} (that side's hanging blows that fell on their thrower) }.
// What follows from the sentence and is in the code:
// - ONE blow hangs at a time. While it hangs, no other blow goes into the bell. In the exchange it falls the bell is free again:
//   a blow thrown by hand that lands in that exchange is the next to hang.
// - It falls for exactly what it landed for the first time, whatever else happens in that exchange. "Beaten" is the shared rule's
//   word: only the one kind that beats it turns it (a hanging Strike: the Guard of the one it hit). Thrown in that exchange,
//   that kind sends the bell's blow onto the one who hung it. Any other blow, the same kind too, and it lands again.
// - The thrown blows of that exchange meet as always, first. A blow of the bell tears nothing and never hangs itself.
// - If the bell and a thrown blow put both down in one exchange, the shared rule holds: the player has won.
(function (R) {
  'use strict';
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  R.Rule.sentence('bell', {
    text: 'THE BELL KEEPS ONE LANDED BLOW TWO EXCHANGES, THEN LANDS IT AGAIN, OR ON ITS THROWER IF IT IS BEATEN',
    setup: function (F) { var r = F.room; r.bell = null; r.delay = r.delay || 2; r.hung = { p: 0, r: 0 }; r.rang = { p: 0, r: 0 }; r.turned = { p: 0, r: 0 }; },
    after: function (F, res) {
      var r = F.room, b = r.bell, v, n;
      if (b && b.due <= F.turn) {
        v = other(b.side); r.bell = null;
        if (F.p.hp > 0 && F.r.hp > 0) {
          if (R.BEATS[res[v].k] === b.k) {
            n = R.Rule.hurt(F, b.side, b.dmg, res.ev, 'bell'); r.turned[b.side]++;
            res.ev.push({ t: 'room', what: 'turned', side: b.side, k: b.k, by: res[v].k, dmg: n });
          } else {
            n = R.Rule.hurt(F, v, b.dmg, res.ev, 'bell'); r.rang[b.side]++;
            res.ev.push({ t: 'room', what: 'rang', side: b.side, k: b.k, on: res[v].k, dmg: n, n: r.rang[b.side] });
          }
        }
      }
      if (!r.bell && res.won && res.dmg > 0 && F.p.hp > 0 && F.r.hp > 0) {
        r.bell = { side: res.won, k: res[res.won].k, dmg: res.dmg, at: F.turn, due: F.turn + r.delay }; r.hung[res.won]++;
        res.ev.push({ t: 'room', what: 'hung', side: res.won, k: r.bell.k, dmg: res.dmg, due: r.bell.due });
      }
    },
    // for the mind, where its looking ahead stops: a hanging blow is worth most of its weight to the one who hung it if the
    // other holds nothing that turns it, and is a debt if he does and the thrower holds nothing that beats that answer
    value: function (F, side) {
      var b = F.room.bell; if (!b) return 0;
      var v = other(b.side), ans = R.LOSES_TO[b.k], has = R.Rule.left(F, v, ans) > 0, fork = R.Rule.left(F, b.side, R.LOSES_TO[ans]) > 0;
      var x = b.dmg / F[v].max * 0.8 * (has ? (fork ? 0 : -0.4) : 0.8);
      return b.side === side ? x : -x;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
