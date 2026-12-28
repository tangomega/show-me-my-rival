// SHOW ME MY RIVAL 2.0 - the Hunt as a game of its own: R.HuntGame, and the start of the page v2/hunt.html.
//   ?stage=3 begins at the third stage, ?seed=7 fixes every draw, ?fps shows the frames a second. What must outlive a reload is in R.Save.data.hunt.
(function (R) {
  'use strict';
  var E, N, G = R.HuntGame = {}, S;
  function fresh() { return { v: 3, i: 0, falls: 0, again: 0, turns: 0, habits: N.habits(G.rng), seen: {}, F: null, end: null, played: 0, films: {}, you: {}, log: [0, 0, 0, 0, 0].map(function () { return { blows: 0, falls: 0, runs: 0, cost: 0 }; }) }; }
  // At the end of a night he comes with the habits he had in the sixth room, and what you have seen of them. R.HuntGame.given: { habits: [[moment, kind]], seen: { moment: [n, of] } }
  function bring(q) { if (!q) return; q.habits.slice(0, 2).forEach(function (h, i) { var j; if (q.habits.length < 2) for (j = 0; j < S.habits.length; j++) if (S.habits[j][0] === h[0]) i = j; S.habits[i] = [h[0], h[1]]; if (q.seen[h[0]]) S.seen[h[0]] = q.seen[h[0]]; }); }
  function save() { R.Save.data.hunt = S; R.Save.commit(); }
  G.state = function () { return S; };
  G.keep = function (F) { S.F = F; if (!F.watch) { S.seen = F.seen; S.you = F.you; } save(); };
  // S.o, from the fortress: less: swords he comes without, more: health you lack, breath: the first fall leaves the swords you had pulled out of him
  G.draw = function () { return G.rng.next(); };
  G.start = function (i) {
    var o = {}, d = R.HuntStages[i].rule, k, x = S.o || {}, w; if (R.HuntWatch && R.HuntWatch.on) { w = R.HuntWatch.STAGES[i]; if (w.turn) return R.HuntWatch.start(i); o = { swords: Math.max(1, w.swords - (x.less || 0)), hp: Math.max(6, w.hp - (x.more || 0)) }; if (S.left) { o.swords = Math.min(o.swords, S.left); S.left = 0; } o.all = w.swords; return R.HuntWatch.start(i, o); }
    for (k in d) o[k] = d[k]; if (x.less) { o.swords = Math.max(1, o.swords - x.less); } if (x.more && o.hp) o.hp = Math.max(6, o.hp - x.more); if (S.left) { o.swords = Math.min(o.swords, S.left); S.left = 0; } o.stage = i + 1; o.habits = S.habits; o.you = S.you; o.seen = S.seen; o.trap = i > 3; return N.start(o, G.rng);
  };
  G.go = function (i, F) {
    S.i = i; if (!F) { S.F = null; F = G.start(i); }
    E.go('hfight', { i: i, F: F, again: S.again, log: function (r) { var l = S.log[i]; l.blows++; var t = r.p || r.b && r.k; if (t) { S.thrown = S.thrown || {}; S.thrown[t] = (S.thrown[t] || 0) + 1; } if (r.run) l.runs++; l.cost += r.dmg; if (G.log) G.log(r); }, done: function (q) {
      S.turns += q.F.turn; S.F = null;
      if (!q.won) { S.falls++; S.again++; S.log[i].falls++; if (S.o && S.o.breath) { S.o.breath = false; S.left = Math.max(1, q.F.swords); } save(); G.go(i); return; }
      S.again = 0; if (G.page && S.guest) G.page(i + 1, S.log[i], S.falls, i < 4 ? function () { G.go(i + 1); } : null); if (i < 4) { G.learn(); S.i = i + 1; save(); if (!G.page || !S.guest) G.go(i + 1); return; } S.end = q.end; S.played++; save(); E.go('hend', {}, 0.5);
    } }, 0.3);
  };
  // He notices which of his habits you have used: after every stage the one you know best is gone, and another takes its place.
  G.learn = function () {
    if (R.HuntWatch && R.HuntWatch.on) return; var h = S.habits, all = N.known({ habits: h, seen: S.seen }).sort(function (a, b) { return b.of - a.of; })[0], i, s, ks; if (!all) return;
    for (i = 0; i < h.length; i++) if (h[i][0] === all.sit) { s = ['open', 'hurt', 'hit'].filter(function (q) { return !h.some(function (z) { return z[0] === q; }); })[0]; ks = N.KS.filter(function (k) { return !h.some(function (z) { return z[1] === k; }); }); delete S.seen[all.sit]; delete S.seen[s]; h[i] = [s, ks[Math.floor(G.rng.next() * ks.length)]]; break; }
  };
  // Which beating now: the one of the list that has been on the screen least in this hunt, the first of the list if there are several, and not the same twice running
  G.film = function (l) { var f = S.films, b = l[0], i; function n(k) { return (f[k] || 0) + (k === f.last ? 1.5 : 0); } for (i = 1; i < l.length; i++) if (n(l[i]) < n(b)) b = l[i]; if (b !== undefined) { f[b] = (f[b] || 0) + 1; f.last = b; } return b; };
  G.fresh = function (i) { S = fresh(); save(); G.go(i || 0); };

  // The first page and the last one: a name, a line, one place to press
  function page(draw, tap) { return { t: 0, enter: function (o) { this.t = 0; this.o = o; }, update: function (dt) { this.t += dt; }, draw: function (g) { R.D.rect(g, 0, 0, E.W, E.H, 1); draw.call(this, g); }, up: function (x, y) { if (this.t > 0.5) tap.call(this, x, y); }, key: function () { if (this.t > 0.5) tap.call(this, 90, E.H); } }; }
  function T(g, s, y, c) { R.Font.draw(g, s, 90, Math.round(y), c, { align: 'center' }); }
  function begun() { return S && (S.F || S.i > 0) && !S.end; }
  function button(g, s, y, h, id, dark) { R.Soot.paper(g, 3, y, 174, h, id, { kind: dark ? 3 : 0, deep: 2.4 }); T(g, s, y + (h >> 1) - 4, dark ? R.Soot.BONE : R.Soot.INK); }
  // Behind the title, painted once: bone light over a black plain full of swords, and he, too large for it, bent, with the swords in his back
  function plain(g, H) {
    var o = R.Soot, y = Math.round(H * 0.56), c = o.keep('htitle' + H, function () {
      var p = o.plate(180, y + 14), r = o.plate(180, y + 14), i, x, a, q, cv = document.createElement('canvas'), k, h = R.Grit.h;
      p.rect(0, 0, 180, y + 14, 5); for (i = 0; i < 16; i++) { x = h(i, 1, 3) * 240 - 20; a = 5 + h(i, 2, 3) * 16; p.poly([x, 0, x + a, 0, x + a - 60, y, x - 60, y], i % 3 ? 6 : 4); }
      for (i = 0; i < 26; i++) { x = i * 7 + h(i, 3, 3) * 5; a = 8 + h(i, 4, 3) * 16; q = (h(i, 5, 3) - 0.5) * 7; p.line(x, y, x + q, y - a, i % 4 ? 3 : 2, 1.4); p.line(x + q * 0.7 - 3, y - a * 0.72, x + q * 0.7 + 3, y - a * 0.72, i % 4 ? 3 : 2, 1.4); }
      q = [[62, -62, 5], [84, -80, 5], [104, -84, 5.5], [124, -72, 5], [140, -50, 5], [150, -26, 4.5]]; for (i = 0; i < q.length; i++) { a = q[i]; p.line(96, y - 44, a[0] + 10, y + a[1] - 12, 0, a[2] - 1.6); k = [a[0] + 10 - 96, a[1] + 32]; x = Math.sqrt(k[0] * k[0] + k[1] * k[1]); k[0] /= x; k[1] /= x; x = [a[0] + 10 - k[0] * 13, y + a[1] - 12 - k[1] * 13]; p.line(x[0] - k[1] * 8, x[1] + k[0] * 8, x[0] + k[1] * 8, x[1] - k[0] * 8, 0, 3); }
      p.poly([44, y + 14, 58, y - 22, 54, y - 40, 66, y - 58, 88, y - 66, 112, y - 60, 130, y - 38, 136, y - 12, 150, y + 14], 0); p.poly([60, y - 30, 44, y - 14, 30, y + 4, 36, y + 6, 54, y - 6, 72, y - 18], 0); p.line(34, y + 4, 4, y - 20, 0, 5, 2); p.line(34, y + 3, 6, y - 19, 6, 1.6, 1);
      for (i = 0; i < 9; i++) p.line(78 + i * 7, y - 50 + h(i, 6, 3) * 14, 84 + i * 7, y - 8 + h(i, 7, 3) * 14, 1, 1.6);
      p.disc(60, y - 40, 12, 0, 14); p.disc(58, y - 40, 8.5, 6, 11); p.poly([50, y - 44, 56, y - 42, 55, y - 38, 50, y - 40], 0); p.poly([60, y - 42, 66, y - 45, 66, y - 40, 61, y - 38], 0); p.line(54, y - 33, 62, y - 33, 3, 1);
      p.rect(0, y, 180, 14, 0); for (i = 0; i < 20; i++) p.rect(h(i, 8, 3) * 180, y + 1 + h(i, 9, 3) * 9, 6 + h(i, 10, 3) * 26, 1, 2);
      r.poly([62, y - 29, 84, y - 36, 108, y - 30, 138, y - 38, 166, y - 28, 180, y - 34, 180, y - 22, 160, y - 17, 136, y - 26, 106, y - 18, 84, y - 22, 66, y - 21], 4); r.poly([84, y - 26, 110, y - 16, 134, y - 10, 152, y - 14, 130, y - 3, 104, y - 9, 80, y - 18], 3);
      cv.width = 180; cv.height = y + 14; k = cv.getContext('2d'); k.drawImage(p.ink(0, { warp: 1.2 }).get(0), 0, 0); k.drawImage(r.ink(1, { warp: 1.2 }).get(1), 0, 0); return cv;
    });
    g.drawImage(c, 0, 0); o.you(g, 20, y + 8, 0, true); o.slab(g, y + 13, H, true); return y;
  }
  R.Scenes.htitle = page(function (g) {
    var H = E.H, o = R.Soot, is = begun(), b = H - Math.min(10, E.safe.bottom || 0), y = plain(g, H); o.big(g, 'THE HUNT', 90, (E.safe.top || 0) + 8, 27, o.INK, { align: 'center' });
    R.HuntUI.ring(g, 90, Math.round((y + 14 + b - (is ? 52 : 34) - 58) / 2) + 2, o.BONE, o.GREY);
    if (is) { button(g, 'GO ON: ' + R.HuntStages[S.i].name, b - 50, 24, 71); button(g, 'START AGAIN', b - 24, 20, 72, true); } else button(g, 'HE IS COMING', b - 32, 27, 71);
  }, function (x, y) { if (begun() && y < E.H - Math.min(10, E.safe.bottom || 0) - 25) G.go(S.i, S.F); else G.fresh(0); });
  // The last page: what you did at the end, then the five stages: the swords that moved there, and how often you fell
  var LAST = { S: ['NOTHING WAS BEHIND IT.', 'YOU WANTED TO SEE HIS FACE.'], G: ['ONLY YOU ARE PANTING.', 'YOU STOPPED BEFORE HE DID.'], F: ['SOMETHING STARTS TO WALK.', 'YOU GAVE HIM THE LAST SWORD.'] };
  function times(n) { return n === 1 ? 'ONCE' : n === 2 ? 'TWICE' : n + ' TIMES'; }
  R.Scenes.hend = page(function (g) {
    var H = E.H, o = R.Soot, P = R.Pal.R7, top = (E.safe.top || 0) + Math.round(H * 0.05), b = H - Math.min(10, E.safe.bottom || 0), l = LAST[S.end] || ['', ''], h = Math.min(50, Math.floor((b - 34 - top - 58 - 38) / 5)), y = top + 52, i, j, q, runs = 0, n;
    o.stroke(g, -4, top - 5, 188, 46, 1, 4, 41, true); o.big(g, l[0], 90, top + 5, o.fit(l[0], 16, 164), o.WHITE, { align: 'center' }); T(g, l[1], top + 26, o.WHITE);
    o.paper(g, 3, y, 174, h * 5 + 12, 73, { deep: 4 }); y += 7;
    for (i = 0; i < 5; i++, y += h) {
      q = S.log[i]; runs += q.runs; n = R.HuntWatch && R.HuntWatch.on ? R.HuntWatch.STAGES[i].swords || 6 : R.HuntStages[i].rule.swords; o.big(g, R.HuntStages[i].name, 14, y + 4, 11, q.blows ? o.INK : o.ASH);
      for (j = 0; j < n && h > 23; j++) { R.D.rect(g, 15 + j * 7, y + h - 18, 1, 11, q.blows ? P.cloth[4] : o.ASH); R.D.rect(g, 14 + j * 7, y + h - 11, 3, 1, q.blows ? P.cloth[4] : o.ASH); }
      R.Font.draw(g, q.falls ? 'FELL ' + times(q.falls) : q.blows ? 'NEVER FELL' : 'NOT PLAYED', 166, y + (h > 23 ? h - 16 : 4), q.falls ? P.cloth[3] : q.blows ? o.INK : o.GREY, { align: 'right' }); if (i < 4) R.D.rect(g, 10, y + h - 2, 158, 1, o.ASH);
    }
    n = S.turns - runs; T(g, n + (n === 1 ? ' BLOW' : ' BLOWS') + (S.falls ? ', ' + S.falls + (S.falls === 1 ? ' FALL' : ' FALLS') : ', NO FALL') + (runs ? ', RAN ' + times(runs) : ''), y + 11, o.BONE); q = S.thrown || {}; i = N.KS.slice().sort(function (a, b) { return (q[b] || 0) - (q[a] || 0); })[0]; if (q[i]) T(g, 'YOU TRUSTED YOUR ' + R.HuntUI.NAME[i] + ': ' + q[i] + ' OF ' + n, y + 23, o.BONE); button(g, G.after ? 'GO ON' : 'AGAIN', b - 29, 26, 71);
  }, function () { if (G.after) { var f = G.after, n = S.falls; G.after = null; B(false); f({ falls: n }); } else G.fresh(0); });
  function B(on) { if (R.HuntBrush) R.HuntBrush.use(on); if (!on) R.Grit.use('ash'); }
  // The Hunt behind the last door of the fortress (v2/src/night): the page and its scenes are there already. after({ falls }): when its last page has been read
  G.join = function (rng, after, o) { E = R.Engine; N = R.Hunt; G.rng = rng; G.after = after; B(true); S = R.Save.data.hunt; if (S && S.v === 3 && !S.end && S.guest && (S.i > 0 || S.F)) { G.go(S.i, S.F); return; } S = fresh(); bring(G.given); G.given = null; S.guest = true; S.o = o || null; save(); G.go(0); };

  G.boot = function () {
    var st = null, q = '', m, name; E = R.Engine; N = R.Hunt; try { st = window.localStorage; st.getItem('x'); } catch (e) { st = null; }
    R.Save.init(st); try { q = window.location.search || ''; } catch (e2) { q = ''; }
    m = /[?&]seed=(\d+)/.exec(q); G.rng = R.RNG.create(m ? +m[1] : ((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0x100000000)) >>> 0);
    E.init(document.getElementById('game')); for (name in R.Scenes) if (/^h(fight|title|end)$/.test(name)) E.scene(name, R.Scenes[name]);
    try { R.Audio.setMuted(!!R.Save.data.settings.muted); } catch (e3) { /* silent */ }
    S = R.Save.data.hunt; if (!S || S.v !== 3) S = fresh(); m = /[?&]stage=([1-5])/.exec(q); if (m) { S = fresh(); G.go(+m[1] - 1); } else E.go('htitle', {}, 0);
    E.start(); if (/[?&]fps\b/.test(q)) E.debug = true;
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
  };
  if (R.NightMap) return;                                             // a guest in the fortress's page: that one starts itself
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', G.boot); else G.boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
