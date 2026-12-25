// SHOW ME MY RIVAL 2.0 - the Blood Moon's one sentence (pure):
// "Your last hand is his path: on it he hits double, off it 1, and repeating it yourself cannot kill."
// The path is the order the player threw his last hand in. The first hand has no path.
// F.room = { path:null|[six kinds], cur:[kinds thrown this hand], low:n (exchanges with both at 5 or less) }.
(function (R) {
  'use strict';
  function at(F) { var p = F.room.path; return p ? p[F.room.cur.length] || null : null; }
  R.Rule.sentence('moon', {
    text: 'YOUR LAST HAND IS HIS PATH: ON IT HE HITS DOUBLE, OFF IT 1. YOUR REPEAT CANNOT KILL',
    setup: function (F) { F.room.path = null; F.room.cur = []; F.room.low = 0; },
    pathNow: at,
    // His blow on the path weighs double, off it 1. Your own repeat of the path cannot kill: it never weighs more than
    // leaves him at 1 (the tie bonus counted in), so the number on the button is the number that lands.
    weight: function (F, o) {
      var k = at(F); if (!k) return o.w;
      if (o.side === 'r') return o.k === k ? o.w * 2 : 1;
      return o.k === k ? Math.min(o.w, F.r.hp - 1 - F.pot) : o.w;   // below 0 only to cancel a waiting tie bonus
    },
    face: function (F, o) { return at(F) === o.k ? { n: o.w, foot: 'NO KILL' } : null; },      // why this number is held down
    hit: function (F, res) {
      var k = at(F);
      if (k && res.won === 'p' && res.p.k === k && F.r.hp - res.dmg <= 1) res.ev.push({ t: 'room', what: 'repeat' });
      if (k && res.won === 'r') res.ev.push({ t: 'room', what: res.r.k === k ? 'on' : 'off' });
    },
    after: function (F, res) {
      F.room.cur.push(res.p.k);
      if (F.room.cur.length >= F.p.slots.length) { F.room.path = F.room.cur; F.room.cur = []; res.ev.push({ t: 'room', what: 'path', path: F.room.path }); }
      if (F.p.hp <= 5 && F.r.hp <= 5 && F.p.hp > 0 && F.r.hp > 0) F.room.low++;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
