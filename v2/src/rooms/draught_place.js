// SHOW ME MY RIVAL 2.0 - the Draught: its name, words and options, and its place.
// Options (S.o), kept in line with the rule (draught.rule.js) by start / hit / turn below. Every value that ends in T is where its partner is going; the place eases it in p.back by p.t.
//   left, right  world x of the two broken ends of the wall (what lies outside is air).  leftT, rightT  where they will be. A stone is STONE wide.  R.Fort.edgeMid(o) is the place for the middle of the two
//   edge   'p' or 'r': whose heels are over the drop.  wind -1..1, eased: it always blows TOWARD the one at the edge (-1 to the left, where you are).  windT
//   stones 3..0  how many may still break     still 0..1  wind and sound are gone (the third stone)     shut 0..1 a shutter nailed over the gap     snow 0..1
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H;
  var STONE = 22, L0 = 96, R0 = 264, HEEL = 3;
  // where the middle of the two stands so that the one at the edge has his heels over it (they stand 66 apart)
  F.edgeMid = function (o) { return o.edge === 'p' ? o.leftT + HEEL + 33 : o.rightT - HEEL - 33; };
  function lean(S) { var o = S.o; o.windT = o.edge === 'p' ? -1 : 1; S.go(F.edgeMid(o)); }
  var place = R.Grit.place({
    id: 'draught', bounds: [-60, 420], flakes: 30, wind: 0,
    build: function (K) { return { floor: K.sheets(300, 110, function (x, y, v) { var s = K.st(M.round(x * 0.6) + v * 31, y * 5 + v * 13); return y < 2 ? (s > 0.4 ? 4 : 0) : s > 0.8 + y / 400 ? (y < 30 ? 4 : 2) : 0; }) }; },
    back: function (p) { p.K.fill(p.g, p.m[5], 0, 0, 180, p.fy); },
    floor: function (p) { p.K.fill(p.g, p.m[0], 0, p.fy, 180, 220); p.g.drawImage(p.q.floor[p.v].get(p.hue), -60 - M.round(p.K.md(p.cx, 60)), p.fy); }
  });
  F.room('draught', { name: 'THE DRAUGHT', arena: place, span: [90, 270], mid: 132, options: function () { return { left: L0, right: R0, leftT: L0, rightT: R0, edge: 'p', wind: -1, windT: -1, stones: 3, still: 0, shut: 0, snow: 1 }; }, music: 'room_draught', text: {
    look: 'HE HANGS BY ONE HAND. HE LOOKS AT YOURS.', says: '"IT IS A LONG WAY."',
    break: { act: 'YOU LIFT HIS FINGERS, ONE BY ONE.', after: ['THE WIND TAKES HIM.', 'HIS SWORD STAYS IN THE WALL.'] },
    letup: { act: 'YOU PULL HIM BACK OVER THE EDGE.', after: ['HE NAILS A SHUTTER OVER THE GAP.', 'IT IS WARMER IN HERE NOW.'] },
    betray: { act: 'HE TAKES YOUR HAND. YOU OPEN IT.', after: ['HE NEVER LOOKED DOWN.', 'HE LOOKED AT YOUR HAND.'] } } });
  F.on('draught', {
    start: function (S, F0) { var o = S.o; o.edge = F0.edge; o.stones = F0.stones; lean(S); o.wind = o.windT; S.st && R.NightSets.place(S, S.mid, 33); },
    hit: function (S, F0, r) { var o = S.o; o.stones = F0.stones; if (r.ev.indexOf('stone') >= 0) { if (o.edge === 'p') o.leftT += STONE; else o.rightT -= STONE; } if (r.ev.indexOf('turn') >= 0) o.edge = F0.edge; lean(S); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
