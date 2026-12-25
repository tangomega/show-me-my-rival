// SHOW ME MY RIVAL 2.0 - R.Stage0: the plain stage. It has the interface of the move library (R.Beats.stage) and
// stands in until that library is in the build. One exchange is four drawings held on a stepped clock: a wind-up,
// a smear, the contact and the recoil. The heavier the blow, the longer the wind-up and the longer the hit holds.
//   place = { bg:[far, mid, near] palette numbers, accent, floor (0..1 of H), you:{body,inner,blade,dark},
//             he:{body,inner,blade,mask,scarf,dark,spent}, back(g, x, y, W, H, t, st), front(g, x, y, W, H, t, st), shadows:bool }
(function (R) {
  'use strict';
  var STEP = 1 / 12;
  var YOU = { body: 11, inner: 12, blade: 23, dark: 1 }, HE = { body: 1, inner: 2, blade: 23, mask: 10, scarf: 18, dark: 1, spent: 5 };
  var WIND = { S: 'windS', G: 'windG', F: 'windF' }, HIT = { S: 'hitS', G: 'hitG', F: 'hitF' };

  function stage(o) {
    var W = o.W, H = o.H, place = o.place || {}, bg = place.bg || [1, 2, 3], t = 0;
    var floorY = Math.round(H * (place.floor || 0.8));
    var you = { who: 'p', pose: 'idle', x: 52, home: 52, cols: place.you || YOU, flash: 0 };
    var he = { who: 'r', pose: 'idle', x: W - 52, home: W - 52, cols: place.he || HE, flash: 0, flip: true, hand: null, far: 1 };
    var seq = null, seqT = 0, shake = 0, cut = null, num = null;
    var st = { W: W, H: H, you: you, he: he, floorY: floorY, far: 1, t: 0 };

    function key(tm, fn) { seq.push({ t: tm, fn: fn, done: false }); }
    function play(x) {
      var w = Math.max(1, x.weight || 1), heavy = Math.min(1, (w - 1) / 10), wind = 0.30 + heavy * 0.45, hold = 0.14 + heavy * 0.30;
      var yw = x.won === 'you', hw = x.won === 'he', mid = W / 2, cues = [];
      seq = []; seqT = 0;
      var tHit = wind + 0.09, tEnd = tHit + hold + 0.42;
      key(0, function () { you.pose = WIND[x.you]; he.pose = WIND[x.he]; you.x = you.home - (yw ? 6 : 2); he.x = he.home + (hw ? 6 : 2); });
      key(wind, function () {   // the smear: one drawing, bodies jump to contact
        you.pose = HIT[x.you]; he.pose = HIT[x.he]; you.x = mid - 17; he.x = mid + 17;
        cut = { t: 0.09, k: yw ? x.you : hw ? x.he : null, dir: yw ? 1 : -1 };
      });
      key(tHit, function () {
        if (yw) { he.pose = 'recoil'; he.flash = 0.09; he.x = mid + 22 + heavy * 10; shake = 2 + heavy * 5; }
        else if (hw) { you.pose = 'recoil'; you.flash = 0.09; you.x = mid - 22 - heavy * 10; shake = 2 + heavy * 5; }
        else { shake = 2; you.x = mid - 20; he.x = mid + 20; }
        if (x.shown) num = { n: x.shown, x: yw ? he.x : you.x, y: floorY - 62, t: 0.9, c: yw ? 23 : 19 };
      });
      key(tHit + hold, function () { if (yw) he.pose = 'stagger'; else if (hw) you.pose = 'stagger'; });
      key(tEnd - 0.12, function () { you.pose = 'ready'; he.pose = 'ready'; you.x = you.home; he.x = he.home; });
      key(tEnd, function () { you.pose = 'idle'; he.pose = 'idle'; seq = null; });
      cues.push({ t: 0, name: 'windup' }, { t: tHit, name: 'hit' }, { t: tEnd - 0.12, name: 'land' });
      return { sec: tEnd, cues: cues };
    }
    function update(dt) {
      t += dt; st.t = t;
      if (shake > 0) shake = Math.max(0, shake - dt * 22);
      if (you.flash > 0) you.flash -= dt; if (he.flash > 0) he.flash -= dt;
      if (cut) { cut.t -= dt; if (cut.t <= 0) cut = null; }
      if (num) { num.t -= dt; if (num.t <= 0) num = null; }
      if (!seq) return;
      seqT += dt;
      for (var i = 0; seq && i < seq.length; i++) if (!seq[i].done && seqT >= seq[i].t) { seq[i].done = true; seq[i].fn(); }
    }
    function body(g, f, x, y, x0, y0, s, flat) {
      return R.Fig.draw(g, { who: f.who, pose: f.pose, x: x0 + x, y: y0 + y, s: s, flip: f.flip, t: Math.floor(t / STEP) * STEP, cols: f.cols, hand: f.hand, flat: flat });
    }
    function draw(g, x, y) {
      var D = R.D, sx = shake > 0 ? Math.round((Math.floor(t / 0.04) % 2 ? 1 : -1) * shake) : 0;
      g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip();
      D.rect(g, x, y, W, H, bg[0]);
      if (place.back) place.back(g, x + sx, y, W, H, t, st);
      if (place.shadows) {            // the fighters' own shapes, huge, on the back wall
        body(g, you, (you.x - W / 2) * 1.9 + W / 2 - 14, floorY + 6, x + sx, y, 2.6, bg[1]);
        body(g, he, (he.x - W / 2) * 1.9 + W / 2 + 14, floorY + 6, x + sx, y, 2.6, bg[1]);
      }
      D.rect(g, x, y + floorY, W, H - floorY, bg[2]);
      if (place.mid) place.mid(g, x + sx, y, W, H, t, st);
      var far = st.far, hs = far, hy = floorY - (1 - far) * (floorY - H * 0.52), hx = he.x + (1 - far) * (W * 0.62 - he.x) * (seq ? 0 : 1);
      if (seq) { hs = 1; hy = floorY; hx = he.x; }
      body(g, he, hx, hy, x + sx, y, hs, he.flash > 0 ? 23 : 0);
      var yo = body(g, you, you.x, floorY, x + sx, y, 1, you.flash > 0 ? 23 : 0);
      if (cut && cut.k) {             // the one impact drawing: a wedge of white along the blow
        var cx = x + W / 2, cy = y + floorY - 26, d = cut.dir;
        D.poly(g, [cx - 44 * d, cy + 12, cx + 40 * d, cy - 10, cx + 46 * d, cy - 4, cx - 40 * d, cy + 16], 23);
        D.poly(g, [cx - 30 * d, cy + 22, cx + 34 * d, cy + 2, cx + 36 * d, cy + 5, cx - 28 * d, cy + 24], place.accent || 20);
      }
      if (place.front) place.front(g, x + sx, y, W, H, t, st);
      if (num) R.Font.draw(g, String(num.n), x + Math.round(num.x), y + Math.round(num.y - (0.9 - num.t) * 14), num.c, { align: 'center', scale: 3 });
      g.restore();
      st.youAt = yo;
    }
    return {
      st: st, play: play, update: update, draw: draw,
      idle: function () { seq = null; you.pose = 'idle'; he.pose = 'idle'; you.x = you.home; he.x = he.home; },
      skip: function () { if (seq) { for (var i = 0; i < seq.length; i++) if (!seq[i].done) { seq[i].done = true; seq[i].fn(); } } },
      pose: function (who, name) { (who === 'r' || who === 'he' ? he : you).pose = name; },
      setHand: function (slots) { he.hand = slots; },          // the Rival's six blades (plain stage only)
      setFar: function (f) { st.far = f; },                    // 1 = at arm's length, smaller = further up the road
      busy: function () { return !!seq; }
    };
  }
  R.Stage0 = { stage: stage };
})(globalThis.RIVAL = globalThis.RIVAL || {});
