// SHOW ME MY RIVAL 2.0 - the Stage: its name, words and options, and its place.
// Options (S.o), kept in line with the rule (stage.rule.js) by start / hit / turn below. Every value that ends in T is where its partner is going; the place eases it in p.back by p.t.
//   set    '' 'S' 'G' 'F'  which painted set hangs now: storm sea, city gate, night wood ('' the bare black stage of the beginning).  setT the next one, setK 0..1 its fall from the flies
//   acts   how many kinds have been played by either (0..5): the scenery gets fuller of what was
//   bare   0..1  the sets are gone: brick wall, house lights, rows of empty seats
//   curtain 0..1 how far the curtain is down     spotX (world x, null: between the two)  spotR its radius     house 0..1 the lights of the hall     clap 0..1
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H;
  var place = R.Grit.place({
    id: 'stage', bounds: [0, 360], flakes: 6, wind: 0,
    build: function (K) { return { floor: K.sheets(300, 110, function (x, y, v) { var s = K.st(M.round(x * 0.6) + v * 31, y * 5 + v * 13); return y < 2 ? (s > 0.4 ? 4 : 0) : s > 0.8 + y / 400 ? (y < 30 ? 4 : 2) : 0; }) }; },
    back: function (p) { p.K.fill(p.g, p.m[0], 0, 0, 180, p.fy); },
    floor: function (p) { p.K.fill(p.g, p.m[0], 0, p.fy, 180, 220); p.g.drawImage(p.q.floor[p.v].get(p.hue), -60 - M.round(p.K.md(p.cx, 60)), p.fy); }
  });
  F.room('stage', { name: 'THE STAGE', arena: place, options: function () { return { set: '', setT: '', setK: 1, acts: 0, bare: 0, curtain: 0, spotX: null, spotR: 74, house: 0, clap: 0 }; }, music: 'room_stage', text: {
    look: 'HE BOWS TO THE EMPTY SEATS. NOBODY CLAPS.', says: '"WAS I GOOD?"',
    break: { act: 'YOU LET THE CURTAIN DOWN ON HIM.', after: ['IT DOES NOT GO UP AGAIN.', 'SOMEBODY SWEEPS THE STAGE.'] },
    letup: { act: 'YOU CLAP. ALONE, IN ALL THOSE SEATS.', after: ['HE TAKES OFF HIS HAT.', 'HE DOES NOT KNOW WHERE TO PUT IT.'] },
    betray: { act: 'YOU CLAP UNTIL HE BOWS. THEN THE BLADE.', after: ['HE HELD THE BOW FOR A LONG TIME.', 'THE SEATS ARE STILL EMPTY.'] } } });
  F.on('stage', {
    start: function (S, F0) { var a = F0.acts; S.o.acts = a.p.length + a.r.length; S.o.set = S.o.setT = a.p[a.p.length - 1] || a.r[a.r.length - 1] || ''; S.o.setK = 1; },
    turn: function (S, F0, r) { S.o.acts = F0.acts.p.length + F0.acts.r.length; if (r.ev.indexOf('act') >= 0) { S.o.setT = r.won === 'p' ? r.p : r.r; S.o.setK = 0; } }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
