// A meeting as it is played. He stands between you and the door you chose; his own door is behind him.
// When he leads you read his body: the wind-up, then his foot, then the blow. When he waits, you lead.
(function (B) {
  'use strict';
  var G = B.G, J = B.jour, Snd = B.Sound, M = null, Meet = B.Meet = {};
  var GAP = 74;

  Meet.start = function (res) {
    var a = res.his.x, b = res.yours.x, m = res.meeting;
    if (Math.abs(b - a) < 640) { var mid = (a + b) / 2, s = b >= a ? 1 : -1; a = mid - s * 320; b = mid + s * 320; }
    M = G.meet = { m: m, res0: res, his: res.his, yours: res.yours, a: a, b: b, L: m.L, ph: 'come', t: 0, res: null, press: null, sig: Math.sign(b - a) || 1 };
    G.him = { x: res.yours.x, face: res.yours.x < G.x ? 1 : -1, pose: 'walk' }; G.mode = 'meet'; G.goal = null;      // he steps out of the door you chose
    Snd.hush(0.08); Snd.stop(); B.blowsBar(true);
  };
  function tx(pos) { return M.a + (M.b - M.a) * pos / M.L; }
  function land(r) {
    M.res = r; M.ph = 'res'; M.t = 0; M.from = [G.x, G.him.x];
    var big = Math.abs(r.by), i;
    if (r.k === 'clash') { Snd.clash(); G.shake = 6; G.stop = 0.07; }
    else { Snd.hit(big); G.shake = 6 + big * 4; G.flash = 0.12 + 0.05 * big; G.stop = 0.06 + 0.035 * big; }
    for (i = 0; i < 8 + big * 4; i++) G.dust.push({ x: (G.x + G.him.x) / 2, vx: (B.random() - 0.5) * 300, vy: -B.random() * 240, t: 0 });
  }
  // One of the three blows. When he leads it is your answer, and when you press is part of it.
  Meet.blow = function (b) {
    if (G.mode === 'down') { Meet.strikeDown(); return; }
    if (G.mode !== 'meet' || !M) return;
    if (M.ph === 'his' && !M.press) M.press = { b: b, t: M.t };
    else if (M.ph === 'yours') { var r = M.m.yours(b); M.you = b; M.he = r.h; Snd.swing(); land(r); }
  };
  function next() {
    var m = M.m; M.t = 0; M.press = null; M.done = false; M.footed = false; M.hold = null; G.pose = 'ready';
    if (m.mode === 'HIS') { M.ph = 'his'; M.shown = m.hisBlow(); M.bet = m.hisBet(); var f = B.world.P[J.at].y > 0 ? 0.9 : 1; M.T = { e: 0.62 * f, foot: 0.8 * f, l: 0.98 * f, blow: 1.25 * f }; }
    else M.ph = 'yours';
  }
  Meet.step = function (dt) {
    var m = M.m, h = G.him, T = M.T, px, gap = -GAP * M.sig, r;
    M.t += dt; px = tx(m.pos);
    if (M.ph === 'come') {
      var tgt = px - gap; G.x += (px - G.x) * Math.min(1, dt * 3.2); h.x += (tgt - h.x) * Math.min(1, dt * 3.2); h.face = -M.sig; G.face = M.sig; h.pose = 'walk';
      if (Math.abs(h.x - tgt) < 6 && Math.abs(G.x - px) < 6) next();
    } else if (M.ph === 'his') {
      if (M.t >= T.foot && !M.footed) { M.footed = true; Snd.foot(); G.dust.push({ x: h.x - M.sig * 20, vx: 0, vy: -60, t: 0 }); }
      h.pose = 'tell' + M.shown; h.lift = M.t < T.foot ? Math.min(1, M.t / 0.3) : 0;
      if (M.press && !M.done) {
        var t = M.press.t, tau = t < T.e ? 'E' : t < T.l ? 'F' : 'L', caught = (M.bet === 'E' && tau === 'E') || (M.bet === 'L' && tau === 'L');
        M.done = true; if (caught && M.bet === 'E') M.shown = B.BEAT[M.press.b];         // ready for the early answer, he changes his blow
        M.you = M.press.b; M.he = M.shown; r = m.his(tau, M.press.b, M.shown, caught);
        if (caught && M.bet === 'L') { M.hold = 0.45; M.pend = r; } else land(r);          // ready for the late answer, he holds his blow back
      } else if (M.hold != null) { M.hold -= dt; if (M.hold <= 0) { M.hold = null; land(M.pend); } }
      else if (!M.done && M.bet === 'F' && M.t >= T.foot) { M.done = true; M.you = null; M.he = M.shown; land(m.his('F', null, M.shown, true)); }   // ready for his own foot, he does not wait
      else if (!M.done && M.t >= (M.bet === 'L' ? T.blow + 0.45 : T.blow)) { M.done = true; M.you = null; M.he = M.shown; land(m.his('L', null, M.shown, M.bet === 'L')); }
    } else if (M.ph === 'yours') { h.pose = 'ready'; h.lift = 0; if (M.t > 4.5) { m.mode = 'HIS'; next(); } }     // wait too long and he takes the lead
    else if (M.ph === 'res') {
      r = M.res; var k = Math.min(1, M.t / 0.3), e = 1 - Math.pow(1 - k, 3), npx = tx(m.pos);
      G.x = M.from[0] + (npx - M.from[0]) * e; h.x = M.from[1] + (npx - gap - M.from[1]) * e; h.lift = 0;
      h.pose = M.t < 0.46 ? (r.by > 0 ? 'reel' : 'blow' + (M.he || 'S')) : 'ready'; G.pose = M.t < 0.46 ? (r.by < 0 ? 'reel' : M.you ? 'blow' + M.you : 'reel') : 'ready';
      if (r.k === 'clash') { h.pose = 'blow' + (M.he || 'G'); G.pose = 'blow' + (M.you || 'G'); if (M.t > 0.5) h.pose = G.pose = 'ready'; }
      if (M.t > 0.95) { G.pose = null; if (m.over) end(); else next(); }
    }
  };
  function end() {
    var out = J.settle(M.res0); B.blowsBar(false); G.pose = null; Snd.body();
    if (out === 'down') { G.mode = 'down'; G.him.pose = 'down'; G.him.downT = 0; G.shake = 14; B.blowsBar(true); }
    else { G.meet = null; G.x = M.his.x; B.travel(M.his, true); }
    B.Save.store(B.rec);
  }
  // He is down. Any of the three blows, close to him, hits a man on the floor. The record keeps it.
  Meet.strikeDown = function () {
    var h = G.him; if (!h || h.pose !== 'down' || Math.abs(G.x - h.x) > 90) return;
    J.strikeDown(); Snd.hit(3); G.shake = 14; G.flash = 0.2; G.stop = 0.12; h.downT = -3; G.face = h.x > G.x ? 1 : -1; G.pose = 'blowS';
    setTimeout(function () { if (G.pose === 'blowS') G.pose = null; }, 320); B.Save.store(B.rec);
  };
})(window.B = window.B || {});
