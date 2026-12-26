// SHOW ME MY RIVAL 2.0 - the Leak: its name, words and options, and its place.
// Options (S.o), kept in line with the rule (leak.rule.js) by start / hit / turn below. Every value that ends in T is where its partner is going; the place eases it in p.back by p.t.
//   sinkP, sinkR  0..3, eased: how deep each stands (thirds).  sinkPT, sinkRT  the goal
//   right, wrong  true while the blow that runs was called and was right / was wrong
//   lagP, lagR    0..1 how far a reflection no longer follows its body (0 a true mirror, 1 it stands still or does as it likes)
//   over   0..1  the whole picture turned over along the waterline (his third step, your loss)
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H;
  function sync(o, F0) { o.sinkPT = F0.sink ? F0.sink.p : 0; o.sinkRT = F0.sink ? F0.sink.r : 0; }
  var place = R.Grit.place({
    id: 'leak', bounds: [0, 360], flakes: 0, wind: 0,
    build: function (K) { return { floor: K.sheets(300, 110, function (x, y, v) { var s = K.st(M.round(x * 0.6) + v * 31, y * 5 + v * 13); return y < 2 ? (s > 0.4 ? 4 : 0) : s > 0.8 + y / 400 ? (y < 30 ? 4 : 2) : 0; }) }; },
    back: function (p) { p.K.fill(p.g, p.m[0], 0, 0, 180, p.fy); },
    floor: function (p) { p.K.fill(p.g, p.m[0], 0, p.fy, 180, 220); p.g.drawImage(p.q.floor[p.v].get(p.hue), -60 - M.round(p.K.md(p.cx, 60)), p.fy); }
  });
  F.room('leak', { name: 'THE LEAK', arena: place, options: function () { return { sinkP: 0, sinkR: 0, sinkPT: 0, sinkRT: 0, right: false, wrong: false, lagP: 0, lagR: 0, over: 0 }; }, music: 'room_leak', text: {
    look: 'HE KNEELS IN THE WATER. HE LOOKS PAST YOU, AT YOUR REFLECTION.', says: 'HE SAYS NOTHING.',
    break: { act: 'YOU WAIT, AND DO NOT LIFT HIM.', after: ['THE BUBBLES STOP.', 'HIS REFLECTION STAYS WHERE IT IS.'] },
    letup: { act: 'YOU REACH DOWN AND PULL HIM OUT.', after: ['THE WATER DRAINS AWAY.', 'FOR THE FIRST TIME THERE IS ONE OF HIM.'] },
    betray: { act: 'YOU GIVE HIM YOUR HAND. THEN YOU OPEN IT.', after: ['HE GOES DOWN LOOKING AT YOUR FINGERS.', 'YOUR REFLECTION STILL HOLDS HIS.'] } } });
  F.on('leak', {
    start: function (S, F0) { sync(S.o, F0); S.o.sinkP = S.o.sinkPT; S.o.sinkR = S.o.sinkRT; },
    before: function (S, F0, r) { S.o.right = r.ev.indexOf('right') >= 0; S.o.wrong = r.ev.indexOf('wrong') >= 0; },
    hit: function (S, F0, r) { sync(S.o, F0); },
    turn: function (S, F0, r) { sync(S.o, F0); S.o.right = S.o.wrong = false; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
