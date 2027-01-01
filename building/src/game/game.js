// The visit as it is played: walking, taking doors, travelling between places.
(function (B) {
  'use strict';
  var A = B.Art, Snd = B.Sound;
  var G = B.G = { mode: 'title', x: 200, face: 1, vx: 0, walk: 0, t: 0, fade: 1, travel: null, meet: null, him: null, shake: 0, flash: 0, stop: 0, dust: [], pose: null, outT: 0, hint: 6 };
  B.rec = new B.Record(); B.hadRecord = B.Save.load(B.rec);
  B.world = new B.World(B.Map);
  B.random = B.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  B.jour = new B.Journey(B.world, B.rec, B.random);
  var J = B.jour, W = B.world;

  B.blowsBar = function (on) { document.getElementById('blows').style.display = on ? 'flex' : 'none'; };

  // You come into a place, a little inside the door you came by.
  B.enter = function (k, from) {
    var back = J.arrive(k, from), w = W.width[k];
    G.x = back ? back.x + (back.x < w / 2 ? 70 : -70) : 200; G.face = back && back.x > w / 2 ? -1 : 1; G.him = null; G.pose = null;
    if (k === B.ROOF) G.him = { x: w * 0.62, face: -1, pose: 'idle', roof: true };          // on the roof he is simply there
    else if (J.heWaits()) { var d = J.bet.door; G.him = { x: d.x + (d.x < w / 2 ? 60 : -60), face: d.x < G.x ? 1 : -1, pose: 'idle', waits: true }; }
    A.snap('him'); Snd.place(W.P[k].y, k === B.OUT || k === B.ROOF); B.Save.store(B.rec);
  };
  B.near = function () {
    if (G.mode !== 'walk' && G.mode !== 'down') return null; var best = null;
    J.doors().forEach(function (d) { var dx = Math.abs(d.x - G.x); if (dx < 58 && (!best || dx < Math.abs(best.x - G.x))) best = d; });
    return best;
  };
  // Up, or a tap on the opening: go through the door you stand in.
  B.act = function () {
    var d = B.near(); if (!d) return;
    if (G.mode === 'down') { var stood = G.him && G.him.pose === 'idle'; J.leaveDown(d, stood); B.blowsBar(false); G.meet = null; B.travel(d); return; }
    var res = J.take(d);
    if (res.kind === 'meet') B.Meet.start(res); else B.travel(d);
  };
  B.travel = function (d, carried) {
    var from = J.at, dy = W.P[d.to].y - W.P[from].y, out = d.to === B.OUT || from === B.OUT;
    G.mode = 'travel'; G.travel = { d: d, t: 0, dur: out ? 1.2 : dy < 0 ? 3.2 + 1.2 * Math.abs(dy) : dy > 0 ? 2.2 + 0.7 * dy : 1.3, dy: dy, from: from, carried: !!carried };
    if (dy < 0) Snd.fall(G.travel.dur); Snd.hush(0.4);
  };
  B.step = function (dt) {
    G.dust.forEach(function (p) { p.t += dt; }); if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 1.4);
    if (G.stop > 0) { G.stop -= dt; return; }                    // a landed blow holds the world still for a moment
    if (G.mode === 'walk' || G.mode === 'down') {
      var d = B.Input.dir(), w = W.width[J.at];
      G.vx = d * 235; G.x = Math.max(60, Math.min(w - 60, G.x + G.vx * dt)); if (d) { G.face = d; G.walk += dt; if (J.at === B.OUT) G.hint -= dt; }
      var h = G.him;
      if (G.mode === 'down' && h) { h.downT += dt; if (h.pose === 'down' && h.downT > 3.6 && Math.abs(G.x - h.x) < 130 && !d) { h.pose = 'idle'; h.face = G.x > h.x ? 1 : -1; } }   // stay by him and he gets up
      if (h && (h.roof || h.waits)) h.face = G.x > h.x ? 1 : -1;
      if (G.mode === 'walk' && J.bet && J.quiet <= 0 && J.bet.sure > 0.12 && !J.shown) Snd.tune(J.bet.sure, J.bet.door.x - G.x); else Snd.hush();
    } else if (G.mode === 'meet') B.Meet.step(dt);
    else if (G.mode === 'travel') {
      var T = G.travel; T.t += dt;
      if (T.t >= T.dur) { G.mode = 'walk'; G.fade = 1; G.travel = null; B.enter(T.d.to, T.from); if (J.at === B.OUT && J.path.length > 1) { G.mode = 'outro'; G.outT = 0; G.x = 900; G.face = -1; } }
    } else if (G.mode === 'outro') G.outT += dt;
  };
  B.begin = function () { document.getElementById('card').style.display = 'none'; G.mode = 'walk'; Snd.on(); B.enter(B.OUT); };
  B.forget = function () { B.Save.forget(); B.rec = new B.Record(); B.jour.rec = B.rec; };
})(window.B = window.B || {});
