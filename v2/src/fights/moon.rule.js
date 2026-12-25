// SHOW ME MY RIVAL 2.0 - the Blood Moon's one sentence (pure):
// "The moon remembers your last hand. If he now throws what you threw at this place, he hits double. Anything else of his hits for 1."
// Until 25 December your own repeat could not kill either; five of five players then read the whole card backwards.
// The path is the order the player threw his last hand in. The first hand has no path.
// F.room = { path:null|[six kinds], cur:[kinds thrown this hand], low:n (exchanges with both at 5 or less) }.
(function (R) {
  'use strict';
  function at(F) { var p = F.room.path; return p ? p[F.room.cur.length] || null : null; }
  R.Rule.sentence('moon', {
    text: 'HE COPIES YOUR LAST HAND. A BLOW OF HIS THAT COPIES YOURS HITS DOUBLE. ANY OTHER OF HIS HITS FOR 1',
    setup: function (F) { F.room.path = null; F.room.cur = []; F.room.low = 0; },
    pathNow: at,
    // His blow on the path weighs double, off it 1. Yours are as everywhere.
    weight: function (F, o) { var k = at(F); return !k || o.side === 'p' ? o.w : o.k === k ? o.w * 2 : 1; },
    hit: function (F, res) { var k = at(F); if (k && res.won === 'r') res.ev.push({ t: 'room', what: res.r.k === k ? 'on' : 'off' }); },
    after: function (F, res) {
      F.room.cur.push(res.p.k);
      if (F.room.cur.length >= F.p.slots.length) { F.room.path = F.room.cur; F.room.cur = []; res.ev.push({ t: 'room', what: 'path', path: F.room.path }); }
      if (F.p.hp <= 5 && F.r.hp <= 5 && F.p.hp > 0 && F.r.hp > 0) F.room.low++;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
