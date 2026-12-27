// SHOW ME MY RIVAL 2.0 - the Cruel's own rule (cruel.js, cruel.rule.js) played on its place and body in soot and bone (src/rooms/cruel_*.js).
// R.CruelSoot.stage(sc, rec, look) gives cruel.js a stage with the words it uses (rival, hang, pose, idle, shake), and the scenes: intro, turnInto, won, end, lost.
(function (R) {
  'use strict';
  var A = R.CruelSoot = {}, D = { S: 'break', G: 'letup', F: 'betray' }, first = 'cruelSoot';
  A.ready = function () { if (R.Pale && R.Pale.moves) R.Pale.moves(1); return !!(R.Pale && R.Grit && R.Fort && R.Fort.rooms.cruel && R.Classic && R.Classic.ready('f_cruel') && !R.Game.plain); };
  function E() { return R.Engine; }
  function nothing() { /* the scene is over: the picture stays clear of the bars */ }
  function bare(sc, on) { sc.hud = !on; sc.cover = on ? nothing : null; sc.stage.scene = on; if (on) sc.line = null; }      // nothing else is in the picture
  function most(e) { var n = { S: 0, G: 0, F: 0 }, i; for (i = 0; i < e.length; i++) n[e[i]]++; return n.S >= n.G && n.S >= n.F ? 'S' : n.G >= n.F ? 'G' : 'F'; }

  A.stage = function (sc, rec, look) {
    var O = R.Art.pale7, e = (rec.endings || []).join('') || 'SFSSFS', S, k, riv = 'cling', pin = null, hang = 0;
    A.watch(); if (R.Hud.late) R.Hud.late(); R.Pale.rec = function () { return e; }; R.Pale.of = function () { return sc.lookNow || 1; }; O.most = most(e);
    R.Grit.stain.set('', 0); R.Grit.use('pale'); S = R.Fort.make(R.Classic.stage(sc, 'f_cruel'), 'f_cruel'); k = S.kit; S.soot = true; sc.stage = S;
    if (look > 1) R.Pale.form(S, look); S.pale.i = 1;
    // the words of the flat stage
    S.rival = function (m, q) { riv = m; pin = m === 'hold' ? q : null; O.riv = m === 'cling' || m === 'hold' ? m : 'none'; };
    S.hang = function (n) { hang = n || 0; if (S.o.form !== 5) k.play(S.P, n ? 'kneel' : 'rise', 0.3); };
    S.pose = function (who, n) { if (who !== 'he' && n === 'recoil') { S.P.white = 40; k.play(S.P, 'hit', 0.4); } };
    S.idle = function () { k.play(S.P, 'idle', 0.3); };
    S.flashRival = function () { k.shake(3); }; S.shake = function (n) { k.shake(n); }; S.setLook = nothing;
    S.st.threat = false;
    S.frame = function () { if (S.scene) sc.wideK = 1; };
    // over the place: which kind he holds back, the wound that waits, and his mask where it is just now
    S.marks = function (g) {
      var x = S.st.screenX(S.P), y = Math.max(44, S.st.headY(S.P));
      if (S.scene || S.busy) return;
      if (hang) { x = Math.max(24, Math.min(156, x)); R.Font.draw(g, String(hang), x, y - 14, 19, { align: 'center', scale: 3 }); R.MaskSmall(g, x + 18, y - 9, 1); }
      else if (pin) { R.D.rect(g, 3, 32, 46, 13, 1); R.D.icon(g, pin, 11, 33, 18); R.Font.draw(g, 'HELD', 22, 35, 18); }
      else if (riv === 'dark') R.MaskSmall(g, 170, S.floor - 3, 0);
    };
    function* scene(f, keep) { if (S.scene) return; bare(sc, true); S.busy = true; S.st.breathe(false); yield* f; if (!keep) { S.busy = false; S.st.breathe(true); bare(sc, false); } }
    S.intro = function* () {
      var seen = R.Save.data.seen; if (look > 1) return; if (seen[first]) { yield 0.6; return; } seen[first] = true;      // in full once: after a fall it simply stands there
      yield* scene(S.fort.enter(S)); yield* R.Pale.stance(S);
    };
    S.turnInto = function* (n) { var f = S.o.form; if (n <= f) return; yield* scene((function* () { while (S.o.form < n) { if (S.o.form < n - 1) { R.Pale.form(S, n - 1); } if (R.Pale.turns[n]) yield* R.Pale.turns[n](S); else R.Pale.form(S, n); } yield* R.Pale.stance(S); })()); };
    S.won = function* (n) { S.over = null; if (n && n > S.o.form) { sc.lookNow = n; yield* S.turnInto(n); } else { yield* R.Pale.stance(S); yield 0.4; } sc.hud = false; sc.cover = nothing; };
    // beaten: it kneels, it holds the mask out, and the blow that put it down is what you do
    S.end = function* (kind) { yield* scene((function* () { yield* S.fort.kneel(S); var w = S.fort.wait ? S.fort.wait(S) : null, t = 0, r; while (w && t < 1.6) { r = w.next(); if (r.done) break; yield r.value; t += typeof r.value === 'number' && r.value > 0 ? r.value : 1 / 60; } yield* S.fort[D[kind] || 'break'](S); })(), true); yield 1.6; };      // the last picture stays until the page after the fight
    S.lost = function* () {
      var it = scene(S.fort.lost(S), true), r, again = R.Save.data.seen.cruelLost, t = E().time; R.Save.data.seen.cruelLost = true; sc.taps = 0;
      while (!(r = it.next()).done) { yield r.value; if (sc.taps > 0 && E().time - t > (again ? 0.5 : 3)) return; }      // seen before: a tap ends it
      yield 1;
    };
    return S;
  };
  // his mask, small, nobody in it. how 1: upright, 0: lying on the floor
  R.MaskSmall = function (g, x, y, how) { var q = R.D, w = how ? 7 : 8, h = how ? 9 : 4; q.rect(g, x - 1, y - 1, w + 2, h + 2, 1); q.rect(g, x, y, w, h - 1, 10); q.rect(g, x + 1, y + h - 1, w - 2, 1, 10); if (how) { q.rect(g, x + 1, y + 3, 2, 1, 1); q.rect(g, x + 4, y + 3, 2, 1, 1); } };
  // the next fight has its own hand
  function clean() { if (R.Grit && R.Grit.style === 'pale') { R.Grit.use(''); R.Grit.stain.set('', 0); } if (R.Pale) R.Pale.of = R.Pale.rec = null; }
  A.watch = function () { var s = R.Scenes && R.Scenes.fight, f; if (!s || s.sootWatch) return; s.sootWatch = 1; f = s.enter; s.enter = function (a) { clean(); return f.call(this, a); }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
