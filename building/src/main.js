// The loop. Add ?notes to the address to see what he knows (for testing; the game itself never tells you).
// ?fast shortens the travel between places, for the automatic play-through only.
(function (B) {
  'use strict';
  var cv = document.getElementById('c'), g = cv.getContext('2d'), VW = 960, VH = 540, G = B.G, J = B.jour, A = B.Art, last = performance.now();
  var notesOn = /[?&]notes/.test(location.search), fast = /[?&]fast/.test(location.search), notesEl = document.getElementById('notes'), NAME = { F: 'forward', B: 'back', U: 'up', D: 'down' };
  var FULL = 540, OY = 0;
  // The side view is 540 high and at least 560 wide. On a tall screen it keeps its shape and sits in the middle.
  function fit() { var dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; VH = 540; VW = Math.max(560, Math.round(540 * w / h)); FULL = Math.max(540, VW * h / w); OY = (FULL - 540) / 2;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); A.size(g, VW, VH); B.Paint.size(g, VW, FULL); B.Input.vw = VW; B.Input.vh = FULL; B.Input.oy = OY; }
  addEventListener('resize', fit); fit();
  if (notesOn) notesEl.style.display = 'block';
  function notes() {
    var pl = B.world.P[J.at], s = pl.n + '  (' + (J.at === B.OUT ? 'outside' : pl.x + ', ' + pl.y) + ')\n', rec = B.rec;
    if (J.bet) { s += 'he bets you go ' + NAME[J.bet.dir] + ', to ' + B.world.P[J.bet.door.to].n + '\nhow sure: ' + J.bet.sure.toFixed(2) + (J.bet.sure >= B.SURE ? '  (he comes if you cross it)' : '  (too light, he stays away)') + '\n';
      s += 'your weights here: ' + Object.keys(J.bet.dist).map(function (k) { return NAME[k] + ' ' + J.bet.dist[k].toFixed(2); }).join('  ') + '\n'; }
    if (J.quiet > 0) s += 'he stays away for ' + J.quiet + ' more places\n';
    if (G.meet && G.mode === 'meet') { var m = G.meet.m, l = rec.leads.dist(B.BLOWS), t = rec.times.dist(B.MOMENTS);
      s += 'meeting: ' + m.pos + ' of ' + m.L + ' steps from his door, ' + (m.mode === 'HIS' ? 'he moves first' : 'you move first') + (m.lock ? ', lock ' + m.lock : '') + '\n';
      s += 'your blows as he knows them: strike ' + l.S.toFixed(2) + ' guard ' + l.G.toFixed(2) + ' feint ' + l.F.toFixed(2) + '\nwhen you answer: early ' + t.E.toFixed(2) + ' on his foot ' + t.F.toFixed(2) + ' late ' + t.L.toFixed(2) + '\n'; }
    s += 'visits ' + rec.visits + ', meetings ' + rec.meets + ', times you hit him when he was down ' + rec.struckDown; notesEl.textContent = s;
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000), sx = 0, sy = 0; last = now; G.t += dt;
    if (G.mode !== 'title') B.step(dt);
    if (fast && G.mode === 'travel' && G.travel) G.travel.t += dt * 6;
    g.setTransform(cv.width / VW, 0, 0, cv.height / FULL, 0, 0); g.fillStyle = '#040404'; g.fillRect(0, 0, VW, FULL);
    var painted = G.mode !== 'travel' && G.mode !== 'title' && B.painted(), oy = painted ? 0 : OY;
    if (G.shake > 0.3) { sx = (Math.random() - 0.5) * G.shake; sy = (Math.random() - 0.5) * G.shake; G.shake *= 0.86; } g.translate(sx, sy + oy);
    if (G.mode === 'travel') A.travel();
    else { if (painted) B.Paint.draw(); else A.place(); if (G.fade > 0 && G.mode !== 'title') { g.fillStyle = 'rgba(0,0,0,' + G.fade + ')'; g.fillRect(0, -oy, VW, FULL); G.fade = Math.max(0, G.fade - dt * 1.2); } }
    if (G.mode === 'outro') A.path();
    if (notesOn) notes();
    requestAnimationFrame(frame);
  }
  B.jour.arrive(B.OUT); G.x = 420;
  requestAnimationFrame(frame);
})(window.B = window.B || {});
