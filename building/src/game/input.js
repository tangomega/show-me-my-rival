// Keys, mouse and touch. Walking, going through a door, and the three blows. Nothing else.
(function (B) {
  'use strict';
  var keys = {}, hold = 0, G = B.G, cv = document.getElementById('c'), I = B.Input = {};
  var BLOW = { j: 'S', k: 'G', l: 'F', J: 'S', K: 'G', L: 'F', 1: 'S', 2: 'G', 3: 'F' };
  I.dir = function () { return ((keys.ArrowRight || keys.d) ? 1 : 0) - ((keys.ArrowLeft || keys.a) ? 1 : 0) || hold; };
  function leaveOutro() { if (G.mode === 'outro' && G.outT > 2) { G.mode = 'walk'; G.fade = 1; return true; } return false; }
  addEventListener('keydown', function (e) {
    if (G.mode === 'title') { if (e.key === 'Enter' || e.key === ' ') B.begin(); return; }
    keys[e.key] = 1; B.Sound.on(); if (leaveOutro()) return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'Enter' || e.key === ' ') B.act();
    if (BLOW[e.key]) B.Meet.blow(BLOW[e.key]);
  });
  addEventListener('keyup', function (e) { keys[e.key] = 0; });
  addEventListener('blur', function () { keys = {}; hold = 0; });
  Array.prototype.forEach.call(document.querySelectorAll('#blows button'), function (b) {
    function f(e) { e.preventDefault(); e.stopPropagation(); B.Sound.on(); B.Meet.blow(b.dataset.b); }
    b.addEventListener('touchstart', f, { passive: false }); b.addEventListener('mousedown', f);
  });
  function press(e) {
    var t = e.touches ? e.touches[0] : e; if (!t || G.mode === 'title') return; B.Sound.on(); if (leaveOutro()) return;
    var fx = t.clientX / innerWidth, fy = t.clientY / innerHeight, d = B.near(), cam = B.Art.cam;
    if (d && fy < 0.8) { var sx = (d.x - cam.x) * cam.z + I.vw / 2; if (Math.abs(fx * I.vw - sx) < 90) { B.act(); return; } }     // tap the opening you stand in
    hold = fx < 0.5 ? -1 : 1;
  }
  cv.addEventListener('touchstart', function (e) { e.preventDefault(); press(e); }, { passive: false });
  cv.addEventListener('touchend', function (e) { e.preventDefault(); hold = 0; }, { passive: false });
  cv.addEventListener('mousedown', press); addEventListener('mouseup', function () { hold = 0; });
  document.getElementById('go').onclick = function () { B.begin(); };
  var fg = document.getElementById('forget');
  if (B.hadRecord) { fg.style.display = 'inline-block'; fg.onclick = function () { B.forget(); fg.style.display = 'none'; }; }
})(window.B = window.B || {});
