// The visit as it is played: walking, taking doors, travelling between places.
(function (B) {
  'use strict';
  var A = B.Art, Snd = B.Sound;
  var G = B.G = { mode: 'title', x: 200, face: 1, vx: 0, walk: 0, t: 0, fade: 1, travel: null, meet: null, him: null, shake: 0, flash: 0, stop: 0, dust: [], pose: null, outT: 0, goal: null, side: false, w: [0, 6] };
  B.rec = new B.Record(); B.hadRecord = B.Save.load(B.rec);
  B.world = new B.World(B.Map);
  B.random = B.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  B.jour = new B.Journey(B.world, B.rec, B.random);
  var J = B.jour, W = B.world;

  B.blowsBar = function (on) { document.getElementById('blows').style.display = on ? 'flex' : 'none'; };

  // You come into a place, a little inside the door you came by.
  B.enter = function (k, from) {
    var back = J.arrive(k, from), w = W.width[k];
    G.x = back ? back.x + (back.x < w / 2 ? 70 : -70) : 200; G.face = back && back.x > w / 2 ? -1 : 1; G.him = null; G.pose = null; G.goal = null; B.hover = null;
    if (k === B.ROOF) G.him = { x: w * 0.62, face: -1, pose: 'idle', roof: true };          // on the roof he is simply there
    else if (J.heWaits()) { var d = J.bet.door; G.him = { x: d.x + (d.x < w / 2 ? 60 : -60), face: d.x < G.x ? 1 : -1, pose: 'idle', waits: true }; }
    G.side = false; G.vx = 0;
    if (B.painted()) {        // a painted room: you come in where its opening is and walk to where the painting has you stand
      var R = B.Paint.ROOM[k], st = from != null && B.Paint.stand(k, from); G.w = (st || R.home).slice(); if (st) G.goal = { w: R.home.slice(), door: null };
    }
    A.snap('him'); Snd.place(W.P[k].y, k === B.OUT || k === B.ROOF); B.Save.store(B.rec);
  };
  // Moving is point and click. Point at the floor and you walk there. Point at an opening and you walk to it and go through.
  B.hover = null;
  B.doorAt = function (wx, wy) {
    var F = B.Art.FLOOR, best = null;
    J.doors().forEach(function (d) {
      var hole = d.dir === 'D', dx = Math.abs(d.x - wx), hit = hole ? (dx < 70 && wy > F - 40 && wy < F + 50) : (dx < 46 && wy > F - 125 && wy < F + 34);
      if (hit && (!best || dx < Math.abs(best.x - wx))) best = d;
    });
    return best;
  };
  // The opening that is lit up: the one you are walking to, or the one under the pointer.
  B.near = function () { if (G.mode !== 'walk' && G.mode !== 'down') return null; return (G.goal && G.goal.door) || B.hover || null; };
  // A painted room is shown as its painting, until a meeting starts in it: a meeting is always seen from the side.
  B.painted = function () { return !G.side && B.Paint.has(J.at); };
  B.pointPainted = function (sx, sy) { if (G.mode !== 'walk') return; var p = B.Paint.pick(sx, sy); if (p) G.goal = { w: p.stand.slice(), door: p.door }; };
  B.point = function (wx, wy) {
    if (G.mode !== 'walk' && G.mode !== 'down') return;
    var d = B.doorAt(wx, wy), w = W.width[J.at], h = G.him;
    if (d) { G.goal = { x: d.x, door: d }; return; }
    if (G.mode === 'down' && h && Math.abs(wx - h.x) < 60) wx = h.x + (G.x < h.x ? -48 : 48);      // point at him and you walk up to him
    G.goal = { x: Math.max(60, Math.min(w - 60, wx)), door: null };
  };
  // You are standing in the opening you pointed at: go through.
  B.act = function (d) {
    if (!d || (G.mode !== 'walk' && G.mode !== 'down')) return;
    if (G.mode === 'down') { var stood = G.him && G.him.pose === 'idle'; J.leaveDown(d, stood); B.blowsBar(false); G.meet = null; B.travel(d); return; }
    var res = J.take(d);
    if (res.kind === 'meet') { if (B.painted()) { G.side = true; var w = W.width[J.at]; G.x = Math.max(80, Math.min(w - 80, d.x + (d.x > w / 2 ? -220 : 220))); } B.Meet.start(res); } else B.travel(d);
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
      if (B.painted()) {
        var R = B.Paint.ROOM[J.at], pg = G.goal; G.vx = 0;
        if (pg) { var ax = pg.w[0] - G.w[0], az = pg.w[1] - G.w[1], al = Math.hypot(ax, az), stp = R.speed * dt;
          if (al <= stp) { G.w = pg.w; G.goal = null; if (pg.door) { B.act(pg.door); return; } } else { G.w = [G.w[0] + ax / al * stp, G.w[1] + az / al * stp]; G.vx = 1; G.walk += dt; } }
        if (J.bet && J.quiet <= 0 && J.bet.sure > 0.12 && !J.shown) Snd.tune(J.bet.sure, B.Paint.doorX(J.at, J.bet.door.to, G.w)); else Snd.hush();
        return;
      }
      var goal = G.goal, d = 0, w = W.width[J.at];
      if (goal) { var gx = goal.x - G.x; if (Math.abs(gx) <= 235 * dt + 1) { G.x = goal.x; G.goal = null; G.vx = 0; if (goal.door) { B.act(goal.door); return; } } else d = gx > 0 ? 1 : -1; }
      G.vx = d * 235; G.x = Math.max(60, Math.min(w - 60, G.x + G.vx * dt)); if (d) { G.face = d; G.walk += dt; }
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
  // For the automatic play-through: take the opening to a place, whichever kind of room you are in.
  B.goTo = function (to) {
    var d = J.doors().filter(function (q) { return q.to === to; })[0]; if (!d) return false;
    if (B.painted()) { var st = B.Paint.stand(J.at, to); if (!st) return false; G.w = [st[0], st[1] - 0.3]; G.goal = { w: st.slice(), door: d }; }
    else { G.x = d.x + (d.x > 200 ? -30 : 30); B.point(d.x, A.FLOOR + (d.dir === 'D' ? 5 : -40)); }
    return true;
  };
  B.begin = function () { document.getElementById('card').style.display = 'none'; G.mode = 'walk'; Snd.on(); B.enter(B.OUT); };
  B.forget = function () { B.Save.forget(); B.rec = new B.Record(); B.jour.rec = B.rec; };
})(window.B = window.B || {});
