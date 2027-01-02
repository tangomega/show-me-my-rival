// Bodies. You are black with the floor's ink on your edge. He is black with a red edge. Nothing else tells you apart.
// A blow is read from the body: weight back is a strike, sinking is a guard, leaning in is a feint.
(function (B) {
  'use strict';
  var A = B.Art;
  // lean = torso angle, cr = crouch, aF/aB = front and back arm, st = stance width
  var POSE = A.POSE = {
    idle: { lean: .04, cr: .04, aF: .25, aB: -.2, st: 9 }, ready: { lean: .16, cr: .24, aF: 1.15, aB: .5, st: 22 }, walk: { lean: .1, cr: .05, aF: .5, aB: -.5, st: 18 },
    tellS: { lean: -.34, cr: .1, aF: -2.6, aB: .7, st: 24 }, tellG: { lean: .02, cr: .74, aF: 1.5, aB: 1.35, st: 30 }, tellF: { lean: .48, cr: .25, aF: .75, aB: -.9, st: 36 },
    blowS: { lean: .68, cr: .3, aF: 1.45, aB: -.5, st: 44 }, blowG: { lean: -.04, cr: .56, aF: 2.0, aB: 1.8, st: 28 }, blowF: { lean: .36, cr: .34, aF: .2, aB: 1.75, st: 34 },
    reel: { lean: -.72, cr: .36, aF: -1.1, aB: -1.6, st: 28 }, carried: { lean: -1.2, cr: .5, aF: -1.9, aB: -2.2, st: 10 }
  };
  var cur = {};
  A.snap = function (who) { delete cur[who]; };
  A.fig = function (g, who, x, face, pose, col, rim, phase, lift) {
    var F = A.FLOOR, p = POSE[pose] || POSE.idle, c = cur[who], k;
    if (!c) { c = cur[who] = {}; for (k in p) c[k] = p[k]; }
    var quick = pose.indexOf('blow') === 0 || pose === 'reel' ? 0.55 : 0.26;    // blows snap, everything else settles
    for (k in p) c[k] += (p[k] - c[k]) * quick;
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (pose === 'down') {
      g.save(); g.translate(x, F);
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 14; g.beginPath(); g.moveTo(-36 * face, -8); g.lineTo(20 * face, -8); g.stroke();
      g.lineWidth = 8; g.beginPath(); g.moveTo(-36 * face, -8); g.lineTo(-58 * face, -4); g.moveTo(6 * face, -8); g.lineTo(18 * face, -22); g.lineTo(34 * face, -6); g.stroke();
      g.beginPath(); g.arc(33 * face, -10, 9.5, 0, 7); g.fill();
      if (rim) { g.strokeStyle = rim; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-36 * face, -15.5); g.lineTo(20 * face, -15.5); g.stroke(); g.beginPath(); g.arc(33 * face, -10, 9.5, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
      g.restore(); return;
    }
    var kn = who !== 'him' && who !== 'c1';
    var sw = pose === 'walk' ? Math.sin(phase * 9) : 0, leg = 46 * (1 - 0.4 * c.cr), hipY = F - leg, tor = 40;
    var sx = x + Math.sin(c.lean) * tor * face, sy = hipY - Math.cos(c.lean) * tor, hx = sx + Math.sin(c.lean) * 13 * face, hy = sy - Math.cos(c.lean) * 13;
    function limb(x1, y1, x2, y2, w) { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    function draw(style, off, wk) {
      g.strokeStyle = style; g.fillStyle = style;
      if (kn) {        // the cloak hangs from the shoulders behind you, torn at the hem, and swings as you move
        var bx = x - face * (20 + 26 * Math.max(0, c.lean) + 5 * sw), by = F - 5;
        g.beginPath(); g.moveTo(sx + off + face * 4, sy - 4); g.lineTo(sx + off - face * 12, sy - 1); g.quadraticCurveTo(x + off - face * (24 + 10 * c.lean), hipY, bx + off, by);
        g.lineTo(bx + off + face * 6, by - 9); g.lineTo(bx + off + face * 11, by - 1); g.lineTo(bx + off + face * 16, by - 11); g.lineTo(bx + off + face * 21, by - 3); g.lineTo(x + off - face * 2, hipY + 6); g.closePath(); g.fill();
        g.lineWidth = 2.4 * wk; g.beginPath(); g.moveTo(x + off - face * 15, hipY - 12); g.lineTo(x + off - face * 30, F - 20); g.stroke();      // the sword at your side
      }
      var f1 = x + face * (c.st * (0.5 + 0.5 * sw)), f2 = x - face * (c.st * (0.5 - 0.5 * sw));
      limb(x + off, hipY, f2 + off, F, 10 * wk); limb(x + off, hipY, f1 + off, F - (lift ? 10 * lift : 0), 10 * wk);
      limb(x + off, hipY, sx + off, sy, 15 * wk);
      function arm(a, len) {
        var ex = sx + Math.sin(a) * len * 0.55 * face, ey = sy + Math.cos(a) * len * 0.55, fx = ex + Math.sin(a + 0.7) * len * 0.5 * face, fy = ey + Math.cos(a + 0.7) * len * 0.5;
        limb(sx + off, sy, ex + off, ey, 8 * wk); limb(ex + off, ey, fx + off, fy, 7 * wk);
        g.beginPath(); g.arc(fx + off, fy, 5.2 * wk, 0, 7); g.fill();     // the fist
      }
      arm(c.aB + sw * 0.5, 40); arm(c.aF - sw * 0.5, 40);
      g.beginPath(); g.arc(hx + off, hy - 3, 9.8 * wk, 0, 7); g.fill();
      if (kn) {        // closed helm, drawn to a point, with a crest of iron thorns; plates on the shoulder
        g.beginPath(); g.moveTo(hx + off - 9 * wk, hy - 6); g.lineTo(hx + off + face * 1, hy - 22 * wk); g.lineTo(hx + off + 9 * wk, hy - 6); g.closePath(); g.fill(); g.fillRect(hx + off - 8 * wk, hy + 2, 16 * wk, 7 * wk);
        g.lineWidth = 1.5; for (var ti = -2; ti <= 2; ti++) { g.beginPath(); g.moveTo(hx + off + ti * 3.6, hy - 9); g.lineTo(hx + off + ti * 6.2, hy - 24 - (2 - Math.abs(ti)) * 2); g.stroke(); }
        g.beginPath(); g.ellipse(sx + off, sy + 1, 11 * wk, 7 * wk, 0, 0, 7); g.fill();
      }
    }
    if (rim) draw(rim, -1.7 * face, 1.0);
    draw(col, 0, rim ? 0.93 : 1);
  };
})(window.B = window.B || {});
