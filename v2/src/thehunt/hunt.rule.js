// SHOW ME MY RIVAL 2.0 - R.Hunt: the rules of the whole Hunt (pure, plain-JSON state, no DOM, no clock).
// He is the hunter, you are hunted. Both hold six blows, two of each kind, seen by both.
//   The hunter's blow that lands takes health, 1, 2, 3, 4, 5 through a hand, and OPENS its kind.
//   The hunted can hurt the hunter only with an open kind: that pulls one sword out of his back and closes the kind again.
//   Any other blow the hunted lands stops the hunter: his next hit takes 1. If it takes 1 already, the hunted gets 1 health, up to 4 more than he began with.
//   New hands: his first hit takes 2.
//   The same blow from both: an open kind is the hunted's, a closed one the hunter's. So nobody is ever left standing.
//   One of the two has one kind left: both hold new hands, and hits start at 1 again.
// What the stages add (each is one sentence on the screen):
//   road n   RUN, n times: his blow hits air and both hold new hands. But every open kind is closed, and his hits do not start again.
//   arm n    he learns from you: a kind of yours that lands is red in his hand, too. His red blow takes n more, and is white again once it has landed.
//   grip     bare hands: an open kind only throws the hunter down. The sword comes out if he does not land his next blow; if he does, the kind that threw him is open again.
//   only     just the kind that hit you last is open; a hit with another kind closes the one before.
//   dark     he holds six blows, one to three of each kind, and two of them you do not see.
//   both     the rule binds the two of you: he, too, hurts only with a kind you have hit him with. No health; a hit is a sword, in him or in you.
//            You both begin with every kind open. A blow that lands with an open kind puts its sword in and closes it; every blow that lands opens its kind for the other one.
//            The same blow from both: both land. If both fall in one blow, he is the one who gets up.
//   learn    he remembers what you throw in the same moment (see sit): twice the same, and he mostly brings what beats it. The screen says when.
//   Waiting: wait(F) is called by the scene when you take too long. From the city on a red blow of yours turns white. If you hold none, his next hit takes 1 more; in the last stage a kind of his turns red.
// The Rival seals his blow before the player may choose. Every draw comes from the rng handed in (next() or a function).
(function (R) {
  'use strict';
  var KS = ['S', 'G', 'F'], BEATS = { S: 'F', F: 'G', G: 'S' }, ANS = { F: 'S', G: 'F', S: 'G' };      // BEATS[k] is what k beats, ANS[k] what beats k
  var W = [1, 2, 3, 4, 5, 6];
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function rnd(g) { return g && g.next ? g.next() : g ? g() : Math.random(); }
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function count(h) { return h.S + h.G + h.F; }
  function kinds(h) { return KS.filter(function (k) { return h[k] > 0; }); }

  function vis(F) { var h = clone(F.r.hand), i; for (i = 0; F.hid && i < F.hid.length; i++) h[F.hid[i]]--; return h; }
  function deal(F, g) {
    var a, i; F.p.hand = { S: 2, G: 2, F: 2 }; F.r.hand = { S: 2, G: 2, F: 2 }; F.hid = null; F.t = 0; F.up = 1;
if (F.dark) { a = KS.slice(); i = Math.floor(rnd(g) * 4); if (i < 3) { a = a.splice(i, 1).concat(a.splice(Math.floor(rnd(g) * a.length), 1)); F.r.hand[a[0]]++; F.r.hand[a[1]]--; } F.hid = []; for (i = 0; i < 2; i++) { a = kinds(vis(F)); F.hid.push(a[Math.floor(rnd(g) * a.length)]); } }
  }
  // o: { stage, hp (yours), swords, road, grip, dark, both: n (swords you can take), habits: [[moment, kind]], hold, seen }
  function start(o, g) {
    var F = { v: 1, stage: o.stage || 1, turn: 0, t: 0, hands: 0, over: null, now: null, res: null,
      p: { hand: null }, r: { hand: null },
      hp: o.hp || 12, max: o.hp || 12, swords: o.swords || 3, all: o.swords || 3, open: clone(o.open || (o.both ? KS : [])), both: !!o.both, his: clone(o.his || (o.both ? KS : [])), late: 0, arm: o.arm || 0, learn: !!o.learn, you: clone(o.you || {}), mine: o.both || 0, mineAll: o.both || 0, grip: !!o.grip, only: !!o.only, held: null, dark: !!o.dark, hid: null,
      road: o.road || 0, roadMax: o.road || 0, habits: clone(o.habits || []), hold: o.hold === undefined ? 0.55 : o.hold, trap: o.trap !== false, seen: clone(o.seen || {}), shy: null };
    deal(F, g); return F;
  }
  // His hand as you see it: { S, G, F, q } (q: how many are unseen)
  function seen(F) { var h = vis(F); h.q = F.hid ? F.hid.length : 0; return h; }
  function weight(F, k) { return W[Math.min(F.up || 0, 5)] + (F.late || 0) + (F.arm && k && F.his.indexOf(k) >= 0 ? F.arm : 0); }      // k: with this kind of his; without it, with one that is not red
  // The red blow of yours that fades next while you think, if there is one
  function fades(F) { return F.over || F.held || !F.arm && !F.both ? null : kinds(F.p.hand).filter(function (q) { return F.open.indexOf(q) >= 0; })[0] || null; }
  function wait(F) {
    var k; if (F.over || F.held) return false;
    if ((k = fades(F))) { F.open = F.open.filter(function (q) { return q !== k; }); return { dulls: k }; }
    if (F.both) { k = kinds(F.r.hand).filter(function (q) { return F.his.indexOf(q) < 0; })[0]; if (!k) return false; F.his.push(k); return { arms: k }; }
    if (F.late >= 3) return false; F.late++; return true;
  }
  function isOpen(F, k) { return F.open.indexOf(k) >= 0; }
  function tie(F, k) { return F.both ? 'x' : isOpen(F, k) ? 'p' : 'r'; }
  function winner(F, a, b) { return a === b ? F.both ? 'x' : tie(F, a) : BEATS[a] === b ? 'p' : 'r'; }
  function mayRun(F, side) { return side === 'p' && F.road > 0 && !F.held; }

  // What landing k now is worth to a side, about 0.5 to 4: his own thinking, and the bots'
  function worth(F, side, k) {
    if (F.both) return (side === 'p' ? F.open : F.his).indexOf(k) >= 0 ? ((side === 'p' ? F.swords : F.mine) <= 1 ? 5 : 3) : -0.7;
    if (side === 'r') { var w = weight(F, k), c = isOpen(F, k) ? 0 : 0.5; if (F.held) return w >= F.hp ? 5 : 2.6 + w / 4; return w >= F.hp ? 5 : Math.max(0.1, w / 2 + 0.4 - c); }
    if (F.held) return F.swords <= 1 ? 5 : 2.6;
    return isOpen(F, k) ? (F.swords <= 1 && !F.grip ? 5 : F.grip ? 2.2 : 3) : 0.3 + Math.min(4, F.up || 0) * 0.15;
  }
  function value(F, a, b) { if (F.both && a === b) return worth(F, 'p', a) - worth(F, 'r', b); return winner(F, a, b) === 'p' ? worth(F, 'p', a) : -worth(F, 'r', b); }

  // What the moment is for him: a new hand, he was just beaten, he just landed one (or you ran from it)
  function sit(F) { return F.t === 0 ? 'open' : F.res === 'r' ? 'hit' : F.res === 'p' ? 'hurt' : 'miss'; }
  function habitNow(F) { var s = sit(F), i, h; for (i = 0; i < F.habits.length; i++) { h = F.habits[i]; if (h[0] === s && F.r.hand[h[1]] > 0) return h; } return null; }
  // The mix with which he gives least away if you think as far as he does (one turn, 60 rounds of answering each other)
  function mix(F) {
    var hs = kinds(F.r.hand), ps = kinds(F.p.hand), A = ps.map(function () { return 0; }), B = hs.map(function () { return 0; }), nA = A.slice(), nB = B.slice(), i, j, n, x, y;
    for (n = 0; n < 60; n++) {
      x = 0; for (i = 1; i < ps.length; i++) if (A[i] > A[x]) x = i; y = 0; for (j = 1; j < hs.length; j++) if (B[j] > B[y]) y = j; nA[x]++; nB[y]++;
      for (i = 0; i < ps.length; i++) A[i] += value(F, ps[i], hs[y]); for (j = 0; j < hs.length; j++) B[j] -= value(F, ps[x], hs[j]);
    }
    return { ks: hs, w: nB.map(function (q) { return q / 60; }), v: -B.reduce(function (m, q) { return Math.max(m, q); }, -1e9) / 60 };
  }
  // The first four stages, three exchanges ahead: what this one is worth plus what it leads to. So he does not guard himself against a red blow in the same way every time.
  function think(F, n) {
    var hs = kinds(F.r.hand), ps = kinds(F.p.hand), M = [], i, j, s; if (!hs.length || !ps.length) return { ks: hs, w: [], v: 0 };
    for (i = 0; i < ps.length; i++) for (j = 0; j < hs.length; j++) M.push(value(F, ps[i], hs[j]) + (n > 1 ? 0.9 * then(F, ps[i], hs[j], n - 1) : 0));
    s = solve(M, ps.length, hs.length); return { ks: hs, w: s.y, v: s.v };
  }
  // A blow of yours that lands turns its kind red in his hand, too (arm); a red one of his that lands takes that much more and is white again.
  function armed(F, k) { if (!F.arm || F.his.indexOf(k) >= 0) return false; F.his.push(k); return true; }
  function spent(F, k) { if (F.arm) F.his = F.his.filter(function (z) { return z !== k; }); }
  function then(F, a, b, n) {
    var w = winner(F, a, b), G = { p: { hand: { S: F.p.hand.S, G: F.p.hand.G, F: F.p.hand.F } }, r: { hand: { S: F.r.hand.S, G: F.r.hand.G, F: F.r.hand.F } }, open: F.open.slice(), his: F.his.slice(), arm: F.arm, hp: F.hp, swords: F.swords, held: F.held, grip: F.grip, only: F.only, both: false, t: F.t + 1, up: F.up + 1, late: 0 }, o = isOpen(F, a);
    G.p.hand[a]--; G.r.hand[b]--;
    if (w === 'p') { if (o) G.open.splice(G.open.indexOf(a), 1); if (F.held) { G.swords--; G.held = o ? a : null; } else if (o) { if (F.grip) G.held = a; else G.swords--; } else G.up = 0; if (G.swords <= 0) return 0; armed(G, a); }
    else { G.hp -= weight(F, b); spent(G, b); if (G.hp <= 0) return 0; if (F.held) { G.held = null; if (G.open.indexOf(F.held) < 0) G.open.push(F.held); } if (F.only) G.open = []; if (G.open.indexOf(b) < 0) G.open.push(b); }
    if (kinds(G.p.hand).length < 2 || kinds(G.r.hand).length < 2) { G.p.hand = { S: 2, G: 2, F: 2 }; G.r.hand = { S: 2, G: 2, F: 2 }; G.t = 0; G.up = 1; }
    return think(G, n).v;
  }
  // The last stage thought through to its end, once: what every position is worth to you (0..1). About half a second of work, so it can be asked for in slices:
  // brain(ms) works that long and says whether it is done.
  var BR = { v: null, list: null, i: 0, round: 0 };
  function no(h) { return h.S * 9 + h.G * 3 + h.F; }
  function bits(l) { return (l.indexOf('S') >= 0 ? 1 : 0) + (l.indexOf('G') >= 0 ? 2 : 0) + (l.indexOf('F') >= 0 ? 4 : 0); }
  function key(F) { return ((((no(F.p.hand) * 27 + no(F.r.hand)) * 8 + bits(F.open)) * 8 + bits(F.his)) * 7 + F.mine) * 7 + F.swords; }
  function light(F) { return { p: { hand: { S: F.p.hand.S, G: F.p.hand.G, F: F.p.hand.F } }, r: { hand: { S: F.r.hand.S, G: F.r.hand.G, F: F.r.hand.F } }, open: F.open.slice(), his: F.his.slice(), mine: F.mine, swords: F.swords, both: true, t: 0 }; }
  // The last stage's exchange on a state: who puts a sword in whom, and what that opens. Returns { w, stab: he is hit, hurt: you are }
  function land(F, a, b) {
    var w = winner(F, a, b), o = { w: w, stab: false, hurt: false };
    if (w !== 'r' && F.open.indexOf(a) >= 0) { o.stab = true; F.swords--; F.open = F.open.filter(function (z) { return z !== a; }); }
    if (w !== 'p' && F.his.indexOf(b) >= 0) { o.hurt = true; F.mine--; F.his = F.his.filter(function (z) { return z !== b; }); }
    if (w !== 'r' && F.his.indexOf(a) < 0) { F.his.push(a); o.arm = true; } if (w !== 'p' && F.open.indexOf(b) < 0) { F.open.push(b); o.open = true; }
    return o;
  }
  function after(F, a, b) {
    var n = light(F); land(n, a, b);
    n.p.hand[a]--; n.r.hand[b]--; if (kinds(n.p.hand).length < 2 || kinds(n.r.hand).length < 2) { n.p.hand = { S: 2, G: 2, F: 2 }; n.r.hand = { S: 2, G: 2, F: 2 }; } return n;
  }
  function future(F, a, b) { var n = after(F, a, b), v; if (n.mine <= 0) return 0; if (n.swords <= 0) return 1; v = BR.v && BR.v[key(n)]; return v === undefined || v === null ? 0.5 : v; }
  function brain(ms) {
    var t = Date.now(), q, n, i, j, seenK, ps, hs, f, m;
    if (BR.round >= 10) return true;
    if (!BR.list) {
      BR.v = {}; BR.list = []; q = [{ p: { hand: { S: 2, G: 2, F: 2 } }, r: { hand: { S: 2, G: 2, F: 2 } }, open: KS.slice(), his: KS.slice(), mine: 6, swords: 6, both: true, t: 0 }]; seenK = {}; seenK[key(q[0])] = 1;
      while (q.length) { f = q.pop(); BR.list.push(f); ps = kinds(f.p.hand); hs = kinds(f.r.hand); f.to = []; for (i = 0; i < ps.length; i++) for (j = 0; j < hs.length; j++) { n = after(f, ps[i], hs[j]); if (n.swords <= 0 || n.mine <= 0) { f.to.push(n.mine > 0 ? -1 : -2); continue; } m = key(n); f.to.push(m); if (!seenK[m]) { seenK[m] = 1; q.push(n); } } f.key = key(f); f.np = ps.length; f.nr = hs.length; }
      BR.list.sort(function (a, b) { return (a.mine + a.swords) - (b.mine + b.swords) || count(a.p.hand) - count(b.p.hand); });
    }
    while (BR.round < 10) { f = BR.list[BR.i]; BR.v[f.key] = solve(f.to.map(function (z) { return z === -1 ? 1 : z === -2 ? 0 : BR.v[z] === undefined ? 0.5 : BR.v[z]; }), f.np, f.nr).v; if (++BR.i >= BR.list.length) { BR.i = 0; BR.round++; } if (ms && (BR.i & 63) === 0 && Date.now() - t > ms) return false; }
    BR.list = null; return true;
  }
  function solve(M, n, m) {
    var A = [0, 0, 0], B = [0, 0, 0], y = [0, 0, 0], t, i, j, q; for (t = 0; t < 60; t++) { i = 0; j = 0; for (q = 1; q < n; q++) if (A[q] > A[i]) i = q; for (q = 1; q < m; q++) if (B[q] < B[j]) j = q; y[j]++; for (q = 0; q < n; q++) A[q] += M[q * m + j]; for (q = 0; q < m; q++) B[q] += M[i * m + q]; }
    A.length = n; B.length = m; return { v: (Math.max.apply(null, A) + Math.min.apply(null, B)) / 120, y: y.slice(0, m).map(function (z) { return z / 60; }) };
  }
  function deep(F) { var hs = kinds(F.r.hand), ps = kinds(F.p.hand), M = [], i, j, s; for (i = 0; i < ps.length; i++) for (j = 0; j < hs.length; j++) M.push(future(F, ps[i], hs[j])); s = solve(M, ps.length, hs.length); return { ks: hs, w: s.y, v: 1 - s.v }; }
  function draw(m, g) { var x = rnd(g), i; for (i = 0; i < m.ks.length; i++) { x -= m.w[i]; if (x <= 0) return m.ks[i]; } return m.ks[m.ks.length - 1]; }
  // What he has learnt about you for this moment: the kind you threw the last two times or more, if you can throw it now and he holds what beats it
  function knows(F) { var q = F.learn && F.you[sit(F)]; return q && q[1] >= 2 && F.p.hand[q[0]] > 0 && F.r.hand[ANS[q[0]]] > 0 ? { sit: sit(F), k: q[0], n: q[1] } : null; }
  function watch(F, k) { var s = sit(F), q = F.you[s]; if (F.held) return; if (q && q[0] === k) q[1]++; else F.you[s] = [k, 1]; }
  function seal(F, g) {
    var y = knows(F); if (y) { var x = rnd(g); if (x < 0.65) return F.now = { k: ANS[y.k], by: 'learnt', habit: null }; if (x < 0.8 && F.r.hand[y.k] > 0) return F.now = { k: y.k, by: 'learnt', habit: null }; }      // he brings the answer, or the answer to yours to that
    var h = y ? null : habitNow(F), m = F.both && brain() ? deep(F) : think(F, 3), k = null, by = 'mind';
    if (h && F.shy === h[0]) { F.shy = null; if (rnd(g) < 0.5) { k = ANS[ANS[h[1]]]; by = 'trap'; if (!F.r.hand[k]) k = null; } }      // you made him pay for this one: once he lays a trap for it, or thinks
    else if (h && rnd(g) < (known(F).some(function (z) { return z.sit === h[0]; }) ? Math.max(F.hold, 0.75) : F.hold)) { k = h[1]; by = 'habit'; }
    if (!k) { k = draw(m, g); by = by === 'trap' ? 'mind' : by; }
    F.now = { k: k, by: by, habit: h ? h[0] : null }; return F.now;
  }
  function note(F, k, h) { if (!h || F.now.by === 'trap' || F.now.by === 'learnt' || knows(F)) return; var q = F.seen[h[0]] || (F.seen[h[0]] = [0, 0]); q[1]++; if (k === h[1]) q[0]++; }
  // Your file on him: a habit seen in 3 moments, and true three times in five
  function known(F) { return F.habits.filter(function (h) { var q = F.seen[h[0]]; return q && q[1] >= 3 && q[0] * 5 >= q[1] * 3; }).map(function (h) { return { sit: h[0], k: h[1], n: F.seen[h[0]][0], of: F.seen[h[0]][1] }; }); }
  function habits(g) { var s = ['open', 'hurt', 'hit'], ks = KS.slice(), out = [], i; for (i = 0; i < 2; i++) out.push([s.splice(Math.floor(rnd(g) * s.length), 1)[0], ks.splice(Math.floor(rnd(g) * ks.length), 1)[0]]); return out; }
  function spend(F, side, k) { F[side].hand[k]--; var i; if (side === 'r' && F.hid && (i = F.hid.indexOf(k)) >= 0 && F.hid.filter(function (z) { return z === k; }).length > F.r.hand[k]) F.hid.splice(i, 1); }
  function next(F, res, g) {
    F.t++; F.up++; F.now = null; F.late = 0;
    if (!F.over && (kinds(F.p.hand).length < 2 || kinds(F.r.hand).length < 2)) { deal(F, g); F.hands++; res.ev.push('hand'); }
    return res;
  }
  // You are not there when the blow falls.
  function run(F, g) {
    var k = F.now.k, h = habitNow(F), res = { turn: ++F.turn, run: true, k: k, p: null, r: k, won: null, w: weight(F, k), dmg: 0, ev: ['run'], over: null };
    note(F, k, h); F.road--; spend(F, 'r', k); F.res = null; F.last = { p: null, r: k, won: null, run: true };
    if (F.open.length) { F.open = []; res.ev.push('forgot'); }
    if (F.road <= 0) res.ev.push('end');
    F.now = null; F.late = 0; h = F.up; deal(F, g); F.up = Math.max(1, h); F.hands++; res.ev.push('hand'); return res;
  }
  // One exchange. a: the player's kind.
  function resolve(F, a, g) {
    var h = habitNow(F), b = F.now.k, w = winner(F, a, b), k = w === 'p' ? a : b, res = { turn: ++F.turn, p: a, r: b, k: k, won: w, same: a === b, dmg: 0, back: 0, w: weight(F, w === 'r' ? b : null), ev: [], over: null };
    function pull() { F.swords--; res.ev.push('sword'); if (F.swords <= 0) F.over = { winner: 'p', by: 'swords' }; }
    note(F, b, h); watch(F, a);
    if (F.both) {
      var q = land(F, a, b); k = a === b ? a : k; if (q.stab) res.ev.push('sword'); else if (w !== 'r') res.ev.push('dull'); if (q.hurt) { res.ev.push('stab'); res.dmg = 1; } if (q.arm) res.ev.push('arm'); if (q.open) res.ev.push('open');
      if (F.mine <= 0) F.over = { winner: 'r', by: 'swords', both: F.swords <= 0 }; else if (F.swords <= 0) F.over = { winner: 'p', by: 'swords' };
    } else if (w === 'p') {
      if (F.held) { F.held = null; pull(); if (!F.over && isOpen(F, k)) { close(k); F.held = k; res.ev.push('hold'); } }
      else if (isOpen(F, k)) { close(k); if (F.grip) { F.held = k; res.ev.push('hold'); } else pull(); }
      else { res.back = F.up; if (!F.up && F.hp < F.max + 4) { F.hp++; res.heal = 1; } F.up = -1; res.ev.push('dull'); }
      if (!F.over && armed(F, k)) res.ev.push('arm');
    } else {
      res.dmg = Math.min(F.hp, weight(F, b)); F.hp -= res.dmg; if (F.arm && F.his.indexOf(b) >= 0) { spent(F, b); res.ev.push('red'); } if (F.held) { if (!isOpen(F, F.held)) F.open.push(F.held); F.held = null; res.ev.push('loose'); }
      if (F.only && F.open.length && !isOpen(F, k)) { F.open = []; res.ev.push('forgot'); }
      if (!isOpen(F, k)) { F.open.push(k); res.ev.push('open'); }
      if (F.hp <= 0) F.over = { winner: 'r', by: 'hp' };
    }
    function close(q) { F.open = F.open.filter(function (z) { return z !== q; }); }
    spend(F, 'p', a); spend(F, 'r', b); F.res = w; F.last = { p: a, r: b, won: w };
    if (h && w === 'p' && b === h[1] && F.trap) F.shy = h[0];
    if (F.over) { F.over.k = k; res.over = F.over; }
    return next(F, res, g);
  }

  R.Hunt = { KS: KS, BEATS: BEATS, ANS: ANS, W: W, start: start, clone: clone, seen: seen, weight: weight, wait: wait, fades: fades, knows: knows, isOpen: isOpen, tie: tie, winner: winner, mayRun: mayRun, worth: worth, value: value, sit: sit, habitNow: habitNow, habits: habits, known: known, mix: mix, brain: brain, future: future, deep: deep, think: think, seal: seal, run: run, resolve: resolve, kinds: kinds, count: count, other: other };
})(globalThis.RIVAL = globalThis.RIVAL || {});
