// Pointer and keys. Moving is point and click: the floor to walk, an opening to go through. A meeting has the three blows. Nothing else.
(function (B) {
  'use strict';
  var G = B.G, cv = document.getElementById('c'), I = B.Input = {};
  var BLOW = { j: 'S', k: 'G', l: 'F', J: 'S', K: 'G', L: 'F', 1: 'S', 2: 'G', 3: 'F' };
  function leaveOutro() { if (G.mode === 'outro' && G.outT > 2) { G.mode = 'walk'; G.fade = 1; return true; } return false; }
  // A point on the screen, as a point in the place.
  I.world = function (cx, cy) {
    var cam = B.Art.cam, F = B.Art.FLOOR, sx = cx / innerWidth * I.vw, sy = cy / innerHeight * I.vh;
    return { x: (sx - I.vw / 2) / cam.z + cam.x, y: (sy - I.oy - F) / cam.z + F, sx: sx, sy: sy };
  };
  addEventListener('keydown', function (e) {
    if (G.mode === 'title') { if (e.key === 'Enter' || e.key === ' ') B.begin(); return; }
    B.Sound.on(); if (leaveOutro()) return;
    if (BLOW[e.key]) B.Meet.blow(BLOW[e.key]);
  });
  Array.prototype.forEach.call(document.querySelectorAll('#blows button'), function (b) {
    function f(e) { e.preventDefault(); e.stopPropagation(); B.Sound.on(); B.Meet.blow(b.dataset.b); }
    b.addEventListener('touchstart', f, { passive: false }); b.addEventListener('mousedown', f);
  });
  function press(e) {
    var t = e.touches ? e.touches[0] : e; if (!t || G.mode === 'title') return; B.Sound.on(); if (leaveOutro()) return;
    var p = I.world(t.clientX, t.clientY); if (B.painted()) B.pointPainted(p.sx, p.sy); else B.point(p.x, p.y);
  }
  cv.addEventListener('touchstart', function (e) { e.preventDefault(); press(e); }, { passive: false });
  cv.addEventListener('touchend', function (e) { e.preventDefault(); }, { passive: false });
  cv.addEventListener('mousedown', press);
  cv.addEventListener('mousemove', function (e) {
    if (G.mode !== 'walk' && G.mode !== 'down') { B.hover = null; cv.style.cursor = 'default'; return; }
    var p = I.world(e.clientX, e.clientY), pk; if (B.painted()) { pk = G.mode === 'walk' && B.Paint.pick(p.sx, p.sy); B.hover = pk ? pk.door : null; } else B.hover = B.doorAt(p.x, p.y); cv.style.cursor = B.hover ? 'pointer' : 'default';
  });
  document.getElementById('go').onclick = function () { B.begin(); };
  var fg = document.getElementById('forget');
  if (B.hadRecord) { fg.style.display = 'inline-block'; fg.onclick = function () { B.forget(); fg.style.display = 'none'; }; }
})(window.B = window.B || {});
