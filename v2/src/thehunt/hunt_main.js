// SHOW ME MY RIVAL 2.0 - the Hunt as a game of its own: R.HuntGame, and the start of the page v2/hunt.html.
//   ?stage=3 begins at the third stage, ?seed=7 fixes every draw, ?fps shows the frames a second. What must outlive a reload is in R.Save.data.hunt.
(function (R) {
  'use strict';
  var E, N, G = R.HuntGame = {}, S;
  function fresh() { return { v: 3, i: 0, falls: 0, again: 0, turns: 0, habits: N.habits(G.rng), seen: {}, F: null, end: null, played: 0, films: {}, you: {}, log: [0, 0, 0, 0, 0].map(function () { return { blows: 0, falls: 0, runs: 0, cost: 0 }; }) }; }
  function save() { R.Save.data.hunt = S; R.Save.commit(); }
  G.state = function () { return S; };
  G.keep = function (F) { S.F = F; S.seen = F.seen; S.you = F.you; save(); };
  G.start = function (i) { var o = {}, d = R.HuntStages[i].rule, k; for (k in d) o[k] = d[k]; o.stage = i + 1; o.habits = S.habits; o.you = S.you; o.seen = S.seen; o.trap = i > 1; return N.start(o, G.rng); };
  G.go = function (i, F) {
    S.i = i; if (!F) { S.F = null; F = G.start(i); }
    E.go('hfight', { i: i, F: F, again: S.again, log: function (r) { var l = S.log[i]; l.blows++; if (r.run) l.runs++; l.cost += r.dmg; if (G.log) G.log(r); }, done: function (q) {
      S.turns += q.F.turn; S.F = null;
      if (!q.won) { S.falls++; S.again++; S.log[i].falls++; save(); G.go(i); return; }
      S.again = 0; if (i < 4) { G.learn(); save(); G.go(i + 1); return; } S.end = q.end; S.played++; save(); E.go('hend', {}, 0.5);
    } }, 0.3);
  };
  // He notices which of his habits you have used: after every stage the one you know best is gone, and another takes its place.
  G.learn = function () {
    var h = S.habits, all = N.known({ habits: h, seen: S.seen }).sort(function (a, b) { return b.of - a.of; })[0], i, s, ks; if (!all) return;
    for (i = 0; i < h.length; i++) if (h[i][0] === all.sit) { s = ['open', 'hurt', 'hit'].filter(function (q) { return !h.some(function (z) { return z[0] === q; }); })[0]; ks = N.KS.filter(function (k) { return !h.some(function (z) { return z[1] === k; }); }); delete S.seen[all.sit]; delete S.seen[s]; h[i] = [s, ks[Math.floor(G.rng.next() * ks.length)]]; break; }
  };
  // Which beating now: the one of the list that has been on the screen least in this hunt, the first of the list if there are several
  G.film = function (l) { var f = S.films, b = l[0], i; for (i = 1; i < l.length; i++) if ((f[l[i]] || 0) < (f[b] || 0)) b = l[i]; if (b !== undefined) f[b] = (f[b] || 0) + 1; return b; };
  G.fresh = function (i) { S = fresh(); save(); G.go(i || 0); };

  // The first page and the last one: a name, a line, one place to press
  function page(draw, tap) { return { t: 0, enter: function (o) { this.t = 0; this.o = o; }, update: function (dt) { this.t += dt; }, draw: function (g) { R.D.rect(g, 0, 0, E.W, E.H, 1); draw.call(this, g); }, up: function (x, y) { if (this.t > 0.5) tap.call(this, x, y); }, key: function () { if (this.t > 0.5) tap.call(this, 90, E.H); } }; }
  function T(g, s, y, c, k) { R.Font.draw(g, s, 90, Math.round(y), c, { align: 'center', scale: k || 1 }); }
  R.Scenes.htitle = page(function (g) { var H = E.H, on = S && (S.F || S.i > 0) && !S.end; T(g, 'THE HUNT', H * 0.3, 10, 3); R.D.rect(g, 40, Math.round(H * 0.3) + 32, 100, 2, 18); T(g, 'STRIKE BEATS FEINT', H * 0.5, 7); T(g, 'FEINT BEATS GUARD', H * 0.5 + 12, 7); T(g, 'GUARD BEATS STRIKE', H * 0.5 + 24, 7); T(g, on ? 'GO ON: ' + R.HuntStages[S.i].name : 'HE IS COMING', H * 0.7, 21, 1); T(g, 'TAP', H * 0.7 + 16, 23); if (on) T(g, 'START AGAIN', H - 24, 6); },
    function (x, y) { var on = S && (S.F || S.i > 0) && !S.end; if (on && y < E.H - 40) G.go(S.i, S.F); else G.fresh(0); });
  function T2(g, y, q) { R.Font.draw(g, q.falls ? q.falls === 1 ? 'FELL ONCE' : 'FELL ' + q.falls + ' TIMES' : q.blows ? 'STOOD' : 'NOT PLAYED', 172, y, q.falls ? 18 : q.blows ? 10 : 5, { align: 'right' }); }
  // The last page: what you did at the end, and the whole hunt as marks, one row a stage: a mark for every blow, and how often you fell there
  var LAST = { S: ['NOTHING WAS BEHIND IT.', 'YOU WANTED TO SEE HIS FACE.'], G: ['ONLY YOU ARE PANTING.', 'YOU STOPPED BEFORE HE DID.'], F: ['SOMETHING STARTS TO WALK.', 'YOU TURNED YOUR BACK ON HIM.'] };
  R.Scenes.hend = page(function (g) {
    var H = E.H, y = Math.round(H * 0.14), l = LAST[S.end] || ['', ''], i, j, q, n, t = this.t * 260, runs = 0; T(g, l[0], y, 10); T(g, l[1], y + 14, 7); y += 38;
    for (i = 0; i < 5; i++) { q = S.log[i]; runs += q.runs; R.Font.draw(g, R.HuntStages[i].name, 8, y, 7, {}); n = Math.min(54, q.blows - q.runs); for (j = 0; j < n && t > 0; j++, t--) R.D.rect(g, 8 + j * 3, y + 10, 2, 8, 10); T2(g, y, q); y += 27; }
    T(g, (S.turns - runs) + ' BLOWS, ' + (S.falls === 1 ? '1 FALL' : S.falls + ' FALLS') + (runs ? ', RAN ' + (runs === 1 ? 'ONCE' : runs + ' TIMES') : ''), y + 6, 10); T(g, 'EACH MARK IS ONE BLOW', y + 18, 7); T(g, 'AGAIN', Math.max(y + 40, H * 0.82), 21, 2);
  }, function () { G.fresh(0); });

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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', G.boot); else G.boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
