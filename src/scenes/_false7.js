// SHOW ME MY RIVAL - the moments between two movements of the seventh fight that pretend it is over (R.False7).
// Each one is a screen the player knows, the real scene wherever there is one, true for a breath or two; then he breaks
// it, and what he broke is the way into the next movement. _altar.js asks which one it is (choose), plays it (F.play)
// and hands over the frame, the taps and the clock while F.on.
//   Honest: health, turns and habits on these screens are the player's real ones. Nothing is stored but which were seen.
//   Safe: the rules of the next movement are resolved and saved before one begins; a page closed inside it opens there.
//   A borrowed scene lives in a box: it gets a copy of the run, and it can neither save nor leave (box()).
//   A tap ends the pretence, another one ends the break. Nothing waits for the player.
(function (R) {
  'use strict';

  var W = 180, CC = { align: 'center' }, CS = { align: 'center', shadow: 1 };
  // big: before the Thief (3) and the Late Mirror (7). small: light ones, before the others, in fights with neither.
  var BIG = ['over', 'title', 'fire', 'roll', 'dead', 'next', 'photo'], SMALL = ['hud', 'pause'], GAP = 5;

  function hex(i) { return R.Pal.hex[i]; }
  function px(g, c, x, y, w, h) { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

  // ---------------------------------------------------------------- which one
  // meta.altar.tricks: { id: how many seventh fights lay behind the player when it was last shown }. Older saves lack it;
  // their players know the first two.
  function memory(al) {
    var m = al.tricks, k, out = {};
    if (!m || typeof m !== 'object' || Array.isArray(m)) { if (al.seen > 0) out.over = out.title = al.seen - 1; }
    else for (k in m) if (BIG.concat(SMALL).indexOf(k) >= 0 && typeof m[k] === 'number' && m[k] >= 0) out[k] = Math.min(al.seen, Math.floor(m[k]));
    return (al.tricks = out);
  }
  function oldest(l, m, rng) {               // the one not seen for longest; among equals, any
    var low = Infinity, i, v, best = [];
    for (i = 0; i < l.length; i++) { v = m[l[i]] === undefined ? -1 : m[l[i]]; if (v < low) { low = v; best = []; } if (v === low) best.push(l[i]); }
    return best.length ? best[Math.min(best.length - 1, Math.floor(rng.next() * best.length))] : null;
  }
  // to: the movement it leads into; pos: its place in the fight (2..4). Returns { id, again } or null, and remembers it.
  function choose(meta, to, pos, form, rng) {
    var al = meta.altar, m = memory(al), at = al.seen, id = null, again, l;
    if (to === 3 || to === 7) id = at ? oldest(pos > 2 ? BIG : BIG.filter(function (k) { return k !== 'roll'; }), m, rng) : to === 3 ? 'over' : 'title';      // the credits never straight after the first stage: nobody believes them that early
    else if (at && to !== 4 && form.indexOf(3) < 0 && form.indexOf(7) < 0 && m.hud !== at && m.pause !== at && (pos > 2 || rng.chance(0.5))) {
      l = SMALL.filter(function (k) { return m[k] === undefined || at - m[k] >= GAP; });
      id = oldest(l, m, rng);
    }
    if (!id) return null;
    again = m[id] !== undefined; l = BIG.some(function (k) { return m[k] !== undefined; }); m[id] = at;
    return { id: id, again: again, short: l, big: BIG.indexOf(id) >= 0 };
  }

  // ---------------------------------------------------------------- a scene in a box
  // hooks of draw: { fighter, sprite, bg, mask, text }: function (original, args) in place of that call, for this frame.
  var AT = { fighter: ['Art', 'fighter'], sprite: ['Art', 'sprite'], bg: ['Art', 'bg'], mask: ['SceneForge', 'mask'], text: ['Font', 'draw'] };
  function box(name, args, run, last) {
    var E = R.Engine, G = R.Game, sc = R.Scenes[name], meta = Object.assign({}, G.meta), cos = [], open = true, size = E.H + ' ' + E.safe.top + ' ' + E.safe.bottom;
    function yes() { return true; }
    function no() { }
    function inside(fn) {
      var k = { run: G.run, last: G.last, meta: G.meta, save: G.save, startFlow: G.startFlow, draft: G.draft, abandon: G.abandon }, co = E.co, go = E.go;
      G.run = run; G.last = last; G.meta = meta; G.save = yes; G.startFlow = G.abandon = no; G.draft = function () { return false; };
      E.go = no; E.co = function (f) { var c = { it: f(), wait: 0, on: null }; cos.push(c); resume(c); return c; };
      try { return fn(); } finally { E.co = co; E.go = go; for (var q in k) G[q] = k[q]; }
    }
    function resume(c) {
      var r, n = 0;
      while (n++ < 64) {
        r = c.it.next(); if (r.done) { c.done = true; return; }
        if (typeof r.value === 'function') { c.on = r.value; return; }
        c.wait += +r.value > 0 ? +r.value : 0.001; if (c.wait > 0) return;
      }
    }
    inside(function () { sc.enter(args || null); });
    return {
      update: function (dt) {
        if (open) inside(function () {
          for (var i = 0; i < cos.length; i++) { var c = cos[i]; if (c.done) continue; if (c.on) { if (c.on()) { c.on = null; c.wait = 0; resume(c); } } else { c.wait -= dt; if (c.wait <= 0) resume(c); } }
          sc.update(dt);
        });
      },
      draw: function (g, hooks) {
        var was = {}, k;
        function swap(k) { var o = R[AT[k][0]], f = AT[k][1], orig = was[k] = o[f]; o[f] = function () { return hooks[k](orig, arguments); }; }
        if (!open) return;
        k = E.H + ' ' + E.safe.top + ' ' + E.safe.bottom;
        if (k !== size) { size = k; if (sc.resize) inside(function () { sc.resize(); }); }      // the phone was turned, or a bar of the browser slid in
        for (k in hooks || {}) swap(k);
        try { inside(function () { sc.draw(g); }); } finally { for (k in was) R[AT[k][0]][AT[k][1]] = was[k]; }
      },
      down: function (x, y) { if (open) inside(function () { sc.down(x, y); }); },
      up: function (x, y) { if (open) inside(function () { sc.up(x, y); }); },
      peek: function () { return sc.peek ? sc.peek() : null; },
      close: function () { if (open) inside(function () { sc.exit(); }); open = false; }
    };
  }

  // ---------------------------------------------------------------- bodies, at any size, over any screen
  function body(who, x, y, z, flip, mask) { return { who: who, x: x, y: y, z: z, flip: flip, mask: mask || null, clip: 'idle', f0: 0, f1: 0, sec: 0, t: 0, hide: false, white: 0, alpha: 1 }; }
  function act(a, clip, sec, f0, f1) {        // f1 < f0 plays it backwards
    var d = R.Art.anim(a.who, clip);
    a.clip = d ? clip : 'idle'; a.t = 0; a.sec = sec || 0; a.f0 = d && f0 || 0; a.f1 = !d ? 0 : f1 === undefined ? d.n - 1 : f1;      // a drawing that is missing: he stands
  }
  function frameOf(a) {
    var d = R.Art.anim(a.who, a.clip), n;
    if (a.fr !== undefined) return a.fr;
    if (a.sec > 0) { n = Math.abs(a.f1 - a.f0); return a.f0 + (a.f1 < a.f0 ? -1 : 1) * Math.min(n, Math.floor((n + 1) * a.t / a.sec)); }
    return d ? R.Art.frameAt(d, d.loop ? a.t * 1000 % d.total : a.t * 1000) : 0;
  }
  function held(a) {                          // the frame a body of the stage stands in
    var d = a.def, n = a.f1 - a.f0 + 1;
    return !d ? 0 : a.seg > 0 ? a.f0 + Math.min(n - 1, Math.floor(n * a.t / (a.seg * 1000))) : a.t < d.total ? R.Art.frameAt(d, a.t) : d.loop ? R.Art.frameAt(d, a.t % d.total) : d.n - 1;
  }
  var BO = { flip: false, mask: undefined, white: false, alpha: 1 };
  function drawBody(g, a) {
    if (a.hide) return;
    BO.flip = a.flip; BO.mask = a.mask || undefined; BO.white = a.white > 0; BO.alpha = a.alpha;
    if (a.z === 1) { R.Art.fighter(g, a.who, a.clip, frameOf(a), Math.round(a.x), Math.round(a.y), BO); return; }
    g.save(); g.translate(Math.round(a.x), Math.round(a.y)); g.scale(a.z, a.z); R.Art.fighter(g, a.who, a.clip, frameOf(a), 0, 0, BO); g.restore();
  }

  // ---------------------------------------------------------------- cuts, cracks and torn paper, in whole pixels
  function streak(g, x0, y0, x1, y1, th, c) {
    var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))), i, u, w, flat = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    g.fillStyle = hex(c);
    for (i = 0; i <= n; i++) { u = i / n; w = Math.max(1, Math.round(th * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)))); if (flat) g.fillRect(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u - w / 2), 1, w); else g.fillRect(Math.round(x0 + (x1 - x0) * u - w / 2), Math.round(y0 + (y1 - y0) * u), w, 1); }
  }
  function cracks(g, x, y, k) {               // a star of breaks in the glass in front of everything; k: how far they have run
    var i, j, a, b, r, x0, y0, x1, y1;
    for (i = 0; i < 11; i++) {
      a = i * 0.571 + (i * 7 % 5) * 0.06; x0 = x; y0 = y; r = (46 + (i * 53) % 90) * k;
      for (j = 1; j < 4; j++) {
        b = a + ((i + j) % 3 - 1) * 0.16; x1 = x + Math.cos(b) * r * j / 3; y1 = y + Math.sin(b) * r * j / 3;
        streak(g, x0 + 1, y0 + 1, x1 + 1, y1 + 1, 1, 1); streak(g, x0, y0, x1, y1, j < 2 ? 2 : 1, j < 3 ? 23 : 9);
        if (j === 1) { b = a + 0.571; streak(g, x1, y1, x + Math.cos(b) * r * 0.31, y + Math.sin(b) * r * 0.31, 1, 9); }
        x0 = x1; y0 = y1;
      }
    }
  }
  function split(page, h, edge) {             // the picture in two along edge(y): [left, right], each with a rim of torn white
    var out = [], i, c, g, y, e;
    for (i = 0; i < 2; i++) {
      c = document.createElement('canvas'); c.width = W; c.height = h; g = c.getContext('2d');
      for (y = 0; y < h; y++) { e = Math.round(edge(y)); if (!i) { if (e > 0) g.drawImage(page, 0, y, e, 1, 0, y, e, 1); } else if (e < W) g.drawImage(page, e, y, W - e, 1, e, y, W - e, 1); g.fillStyle = hex(y % 3 ? 10 : 9); g.fillRect(i ? e : e - 2, y, 2, 1); }
      out.push(c);
    }
    return out;
  }
  function crop(page, x, y, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(page, x, y, w, h, 0, 0, w, h); return c; }

  // ---------------------------------------------------------------- his hand, come down from above: a long white one out of a red sleeve
  var HAND = [
    '......1rrrwwwww1......',
    '......1rrrwwwww1......',
    '......1rrwwwwww1......',
    '......1srrwwwww1......',
    '.....1ssrrrwwwww1.....',
    '.....1dssddddddd1.....',
    '......1abbbbbc1.......',
    '......1abbbbbc1.......',
    '.....1aabbbbbcc1......',
    '....1aaabbbbbbcc1.....',
    '...1aaabbbbbbbbcc1....',
    '..1aabbbbbbbbbbbcc1...',
    '..1abb1bbbbbbb1bbc1...',
    '..1ab1abb1bbb1b1bc1...',
    '.1ab1.1abb1abb1b1bc1..',
    '.1ab1.1ab1.1ab1b1.1c1.',
    '.1bc1.1ab1.1ab11..1bc1',
    '.1bc1.1bb1.1bc1...1bc1',
    '..1b1.1bc1.1bc1...1c1.',
    '..1bc1.1bc11bc1..1bc1.',
    '...1c1.1bc1.1c1..1c1..',
    '...1bc1.1c1.1c1.1bc1..',
    '....1c1.1c1.1c1.1c1...',
    '.....11..11..11.11....'
  ], HKEY = { 1: 1, a: 23, b: 10, c: 9, d: 25, r: 18, s: 19, w: 17 }, handCv = null;
  function hand(g, x, y, z) {                 // (x, y): where the fingers close
    var i, j, c, h;
    if (!handCv) {
      handCv = document.createElement('canvas'); handCv.width = 22; handCv.height = 64; h = handCv.getContext('2d');
      for (j = 0; j < 40; j++) for (i = 0; i < 22; i++) { c = HAND[0].charAt(i); if (c !== '.') { h.fillStyle = hex(HKEY[(i + (j >> 3)) % 5 === 0 && c === 'r' ? 's' : c]); h.fillRect(i, j, 1, 1); } }
      for (j = 0; j < 24; j++) for (i = 0; i < 22; i++) { c = HAND[j].charAt(i); if (c && c !== '.') { h.fillStyle = hex(HKEY[c]); h.fillRect(i, j + 40, 1, 1); } }
    }
    g.drawImage(handCv, Math.round(x - 11 * z), Math.round(y - 62 * z), 22 * z, 64 * z);
    for (j = 1; y - 62 * z - j * 40 * z > -40 * z; j++) g.drawImage(handCv, 0, 0, 22, 40, Math.round(x - 11 * z), Math.round(y - 62 * z - j * 40 * z), 22 * z, 40 * z);
  }

  // ================================================================ on the stage of the seventh fight
  function create(K, st, room) {
    var E = R.Engine, G = R.Game, S = K.S, L = K.L, SK = R.SceneKit, AU = R.Audio, k = st.kit, P = st.p, V = st.r;
    var F = { on: false, full: false, frozen: false }, view = null, tick = null, B = null, fx = null, crew = [], dark = 0, quick = false, guard = 0, tap = null, undo = null, t = 0, haste = 1;

    function sfx(n, q) { if (AU) AU.sfx(n, q); }
    function hush(sec) { if (AU) AU.music(null, sec === undefined ? 0.03 : sec); }
    function mask() { return S.rvOpts[0].mask; }
    function cast(who, x, y, z, flip) { var a = body(who, x, y, z, flip, mask()); crew.push(a); return a; }
    // haste: whoever has seen any of these before gets the pretence in less than half the time; what he does to it is always whole.
    // Before the break a tap ends the wait it falls in. In the break it ends all of it.
    function* wait(sec) { var until = S.clock + sec * haste; S.tapped = false; yield function () { return S.clock >= until || S.tapped; }; S.tapped = false; }
    function* beat(sec) {
      if (quick) return;
      var until = S.clock + sec;
      yield function () { if (S.tapped) { S.tapped = false; if (S.clock > guard) quick = true; } return quick || S.clock >= until; };
    }
    function* fade(to, sec) { E.tween(F, 'dark', to, sec, 'lin'); yield* beat(sec); if (quick) F.dark = to; }
    function* cut(sec) { away(); F.dark = 0; E.tween(F, 'dark', 1, sec, 'lin'); yield* wait((sec + 0.02) / haste); F.dark = 1; }      // out, as every screen of the game goes out
    function* rise(sec) { E.tween(F, 'dark', 0, sec, 'lin'); yield 0.01; }
    function breaks() { quick = false; S.tapped = false; guard = S.clock + 0.25; hush(); }
    function falls(sec) { k.play(V, 'death'); sfx('final_blow'); return wait(sec); }
    function away() { for (var i = 0; i < S.floats.length; i++) S.floats[i].life = 0; S.lane.life = 0; S.bub = null; S.banner = null; }

    F.dark = 0;
    F.tap = function (x, y, key) { S.tapped = true; tap = { x: x, y: y, key: key || null }; };
    F.update = function (dt) {
      var i;
      t += dt; if (B) B.update(dt); if (fx) fx.update(dt); if (tick) tick(dt);
      for (i = 0; i < crew.length; i++) { crew[i].t += dt; if (crew[i].white > 0) crew[i].white -= dt; }
    };
    F.draw = function (g) {
      if (view) view(g);
      if (fx) fx.draw(g);
      dark = Math.ceil(F.dark * 4 - 0.01) / 4;
      if (dark > 0) { g.globalAlpha = dark; g.fillStyle = hex(1); g.fillRect(0, 0, W, E.H); g.globalAlpha = 1; }
    };
    // o: { to, hp, duel, act, again, line(pool) }
    F.play = function* (id, o) {
      F.on = true; F.full = false; t = 0; haste = o.short ? 0.45 : 1; F.dark = 0; quick = false; crew = []; fx = R.FX.create(260); view = function (g) { st.draw(g); };
      try { yield* ACTS[id](o); } catch (e) { if (typeof console !== 'undefined') console.error(e); }      // a broken joke must not stop the fight
      if (undo) undo(); undo = null;
      if (o.to === 3 && F.full) F.dark = 1;
      if (B) B.close(); B = null; view = tick = null; crew = []; fx = null; F.on = F.full = F.frozen = false; V.hidden = P.hidden = false; S.tapped = false;
      K.say(o.line(id, o.again), true);
    };

    var ACTS = {};

    // ---------------------------------------------------------------- the victory screen, cut in two
    ACTS.over = function* (o) {
      var rec = R.Forge.of(G.run), s = G.run.stats, W7 = null, page = null, c = 0, sl = 0, until, H = E.H, t0;
      yield* falls(0.7); k.play(P, 'victory');
      if (!o.again) yield* K.sayWait(K.taunt('seventh_false_1'), 0.3);
      away(); F.full = true; view = function (g) { px(g, 1, 0, 0, W, H); if (t - t0 > 0.3) R.Font.draw(g, SK.ui('seventh_over', 'IT IS OVER'), 90, (H >> 1) - 20, 21, { align: 'center', shadow: 1, scale: 2 }); }; t0 = t;
      yield* wait(o.again ? 0.7 : 0.9);
      B = W7 = box('victory', null, G.run, { won: true, again: o.again, rec: rec, hp: o.hp, turns: s.turns || 0, score: G.brain.runScore() || 0, unlocks: [], made: { first: !G.meta.forge.made[rec.key] } });
      view = function (g) { W7.draw(g); }; S.tapped = false;
      var soon = S.clock + (haste < 1 ? 0.9 : 1.5);      // it is all there at once, as after a tap: sooner for whoever knows it
      until = Infinity;                       // until it stands complete, and then as long as it takes to want AGAIN
      yield function () { if (until === Infinity && S.clock >= soon) { soon = Infinity; W7.down(-1, -1); } if (S.tapped) { S.tapped = false; W7.down(-1, -1); if (until < Infinity) until = 0; } if (until === Infinity && W7.peek().done) until = S.clock + (o.again ? 0.5 : 0.9) * haste; return S.clock >= until; };
      breaks(); W7.update = function () { }; sfx('screen_cut'); E.buzz([60, 30, 160]); page = E.snapshot();
      view = function (g) { g.drawImage(page, 0, 0); if (sl > 0) streak(g, -4, H * 0.625, -4 + 188 * sl, H * 0.625 - H * 0.27 * sl, 5, 23); };
      yield* beat(0.16); tick = function (dt) { sl = Math.min(1, sl + dt * 14); }; yield* beat(0.09);
      E.hitStop(0.06); E.shake(5, 0.4); E.flash(23, 0.08);
      if (o.to === 7) { yield* beat(0.05); return; }
      tick = function (dt) { c += dt; };
      view = function (g) {
        var u = Math.min(1, c / 0.45), d = Math.round(u * u * H * 0.75), m = Math.round(u * u * 60), i;
        px(g, 1, 0, 0, W, H);
        for (i = 0; i < 2; i++) {             // along one clean diagonal
          g.save(); g.beginPath();
          if (!i) { g.moveTo(-m, -d); g.lineTo(W - m, -d); g.lineTo(W - m, H * 0.36 - d); g.lineTo(-m, H * 0.62 - d); } else { g.moveTo(W + m, H * 0.36 + d); g.lineTo(W + m, H + d); g.lineTo(m, H + d); g.lineTo(m, H * 0.62 + d); }
          g.closePath(); g.clip(); g.drawImage(page, i ? m : -m, i ? d : -d); g.restore();
        }
        if (c < 0.1) streak(g, -4, H * 0.625, 184, H * 0.355, 5, 23);
      };
      yield* beat(0.45);
    };

    // ---------------------------------------------------------------- the title, and what lies in its ash
    ACTS.title = function* (o) {
      var Q = SK.layout(), my = Q.top + Math.round(Q.h * 0.56) - 58, look = 0, z = 1, lift = 0, up = false, H = E.H;
      E.flash(1, 0.3); yield* cut(0.22); away(); F.full = true;
      B = box('title', null, G.run, null); sfx('title_false');
      function eyes(g, x, y, s) { var q = Math.floor(S.clock * 30) & 1, h = Math.max(1, Math.round(3 * Math.min(1, look))), i; if (look > 0) for (i = 0; i < 2; i++) { px(g, 23, x + (i ? 5 : -14) * s, y + (25 - 32 + (3 - h) / 2) * s, 9 * s, h * s); px(g, 19, x + ((i ? 8 : -11) + q * (s < 3 ? 1 : 0)) * s, y - 7 * s, 3 * s, h * s); if (s > 3) px(g, 1, x + (i ? 9 : -10) * s, y - 6 * s, s, s); } }
      view = function (g) {
        B.draw(g, up ? { mask: function () { } } : null);
        if (up) {                             // it leaves the ash, and there is only its eye
          px(g, 1, 0, 0, W, 0); g.globalAlpha = Math.min(0.85, (z - 1) / 3); px(g, 1, 0, 0, W, H); g.globalAlpha = 1;
          var cx = 90 + 9.5 * z * Math.min(1, (z - 1) / 8), cy = my + 32 - lift + ((H >> 1) - my - 32 + 5.5 * z) * Math.min(1, (z - 1) / 8);
          g.save(); g.translate(Math.round(cx), Math.round(cy)); g.scale(z, z); R.Art.sprite(g, 'title_mask', -32, -32); g.restore(); eyes(g, Math.round(cx), Math.round(cy), z);
        } else eyes(g, 90, my + 32, 1);
      };
      yield* rise(0.25); yield* wait(o.again ? 1.8 : 2.8);
      breaks(); B.update = function () { }; sfx('eye'); E.buzz(20); tick = function (dt) { look += dt * 14; };
      yield* beat(0.5);
      if (o.to === 7) { yield* beat(0.15); return; }
      up = true; E.buzz([20, 30, 120]); sfx('phase2'); E.shake(3, 0.5);
      tick = function (dt) { lift = Math.min(10, lift + dt * 120); z *= Math.exp(dt * (z < 1.6 ? 3 : 9)); if (z > 220) z = 220; };
      yield* beat(0.62);
    };

    // ---------------------------------------------------------------- the seventh fire
    function deck() {                         // three cards nobody holds, the first in the player's own manner
      var run = G.run, s = run.stats.moves, fav = s.G >= s.S && s.G >= s.F ? 'RIP' : s.F > s.S ? 'TRK' : 'BLD', l = R.Boons.list.filter(function (b) { return !b.relic && b.who !== 'rival' && !b.active && run.pBoons.indexOf(b.id) < 0 && run.rBoons.indexOf(b.id) < 0 && R.Text.boon[b.id]; }), out = [], i, j;
      l = G.crng.shuffle ? G.crng.shuffle(l.slice()) || l : l;
      for (i = 0; i < l.length; i++) if (l[i].tags.indexOf(fav) >= 0) { out.push(l[i].id); break; }
      for (j = 0; j < l.length && out.length < 3; j++) if (out.indexOf(l[j].id) < 0) out.push(l[j].id);
      return out;
    }
    ACTS.fire = function* (o) {
      var run = G.run, its = run.rBoons, A = cast('rival', 118, 0, 1, true), fy = L.floorY, seat = true, eye = 0, veil = 0, front = false, held = null, bits = [], pick = -1, until, cs, i, c, j;
      yield* falls(0.55); yield* cut(0.3); away(); F.full = true;
      B = box('bonfire', null, Object.assign({}, run, { duel: null, stage: 'bonfire', pHp: o.hp, offer: { bonfire: 7, rivalPick: its[its.length - 1] || null, choices: deck(), healed: 0, events: [], doors: null } }), null);
      view = function (g) {
        var q, u;
        B.draw(g, { fighter: function (orig, a) { A.x0 = a[4]; fy = a[5]; if (seat) { R.Art.sprite(g, 'bonfire_rival', a[4] - 16, a[5] - 32); if (eye) { px(g, 19, a[4] - 7, a[5] - 28, 2, 1); px(g, 19, a[4] - 4, a[5] - 28, 2, 1); px(g, 23, a[4] - 6 - eye * 3, a[5] - 27, 7 + eye * 6, 1); } } } });
        if (veil > 0) { g.globalAlpha = veil; px(g, 1, 0, 0, W, E.H); g.globalAlpha = 1; }
        if (!seat && !front) drawBody(g, A);
        for (q = 0; q < bits.length; q++) {   // the cards, in halves
          u = bits[q]; g.save(); g.translate(Math.round(u.x + 28), Math.round(u.y + 23)); g.rotate(u.a); g.beginPath();
          if (u.up) { g.moveTo(-29, -24); g.lineTo(29, -24); g.lineTo(29, -6); g.lineTo(-29, 8); } else { g.moveTo(-29, 8); g.lineTo(29, -6); g.lineTo(29, 24); g.lineTo(-29, 24); }
          g.closePath(); g.clip(); SK.card(g, -28, -23, 56, 46, u.info, null); g.restore();
        }
        if (front) drawBody(g, A);
        if (held) { g.save(); g.translate(Math.round(held.x), Math.round(held.y)); g.scale(held.z, held.z); g.rotate(held.a); SK.card(g, -28, -23, 56, 46, held.info, null); g.restore(); }
      };
      tick = function (dt) { for (var q = 0; q < bits.length; q++) { bits[q].vy += 620 * dt; bits[q].x += bits[q].vx * dt; bits[q].y += bits[q].vy * dt; bits[q].a += bits[q].va * dt; } };
      yield* rise(0.3);
      until = S.clock + 3 * haste; S.tapped = false;
      yield function () {                     // the card you want is the one he wants
        if (S.tapped) {
          S.tapped = false; cs = B.peek().cards; j = -1;
          if (tap.key) j = ['S', 'G', 'F'].indexOf(String(tap.key).toUpperCase());
          else for (i = 0; i < cs.length; i++) if (tap.x >= cs[i].x && tap.x < cs[i].x + cs[i].w && tap.y >= cs[i].y - 3 && tap.y < cs[i].y + cs[i].h) j = i;
          if (j >= 0 && pick < 0 && cs[j] && cs[j].shown) { pick = j; B.down(cs[j].x + 9, cs[j].y + 9); B.up(cs[j].x + 9, cs[j].y + 9); until = S.clock + 0.35; } else until = 0;
        }
        return S.clock >= until;
      };
      breaks(); B.update = function () { }; if (AU) AU.heartbeat(0); if (pick < 0) pick = 0;
      eye = 1; veil = 0.25; sfx('eye'); E.buzz(15); yield* beat(0.22);
      seat = false; A.x = A.x0; A.y = fy; act(A, 'rise', 0.2); sfx('draw'); yield* beat(0.22);
      act(A, 'slash2', 0.16, 1, 3); E.tween(A, 'x', 104, 0.12, 'out'); yield* beat(0.05);
      sfx('cut_big'); fx.burst('ember', 90, fy - 12, 46); fx.burst('ember', 84, fy - 20, 30, { dir: Math.PI, spread: 1 }); fx.burst('ash', 90, fy - 8, 16); veil = 0.55; E.shake(3, 0.2); E.hitStop(0.05); yield* beat(0.12);
      act(A, 'leap', 0.1, 1, 2); E.tween(A, 'y', -30, 0.2, 'in'); E.tween(A, 'x', 90, 0.2, 'lin'); sfx('leap'); yield* beat(0.21);
      cs = B.peek().cards; c = cs[pick]; front = true; A.z = 2; act(A, 'air'); A.flip = true; A.x = 98; A.y = 0; E.tween(A, 'y', cs[0].y + 50, 0.15, 'in'); yield* beat(0.15);
      for (i = 0; i < cs.length; i++) {
        cs[i].shown = false;
        if (i === pick) held = { x: cs[i].x + 28, y: cs[i].y + 23, z: 1, a: 0, info: cs[i].info };
        else { bits.push({ x: cs[i].x, y: cs[i].y, vx: (i - pick) * 60 - 20, vy: -170, a: 0, va: -2, up: true, info: cs[i].info }, { x: cs[i].x, y: cs[i].y, vx: (i - pick) * 80 + 20, vy: -70, a: 0, va: 3, up: false, info: cs[i].info }); }
      }
      act(A, 'slash2', 0.3, 1, 4); veil = 0.7; E.hitStop(0.09); E.shake(6, 0.35); E.flash(23, 0.07); E.buzz([40, 30, 90]); sfx('final_blow'); fx.burst('shard', 90, cs[0].y + 20, 26); fx.burst('dust', 90, cs[0].y + 46, 20);
      E.tween(held, 'x', 40, 0.14, 'out'); E.tween(held, 'y', cs[0].y - 40, 0.14, 'out'); E.tween(held, 'a', -0.3, 0.14, 'out');
      yield* beat(0.4);
      if (o.to === 7) return;
      E.tween(held, 'z', 0.1, 0.16, 'in'); E.tween(held, 'x', 88, 0.16, 'in'); E.tween(held, 'y', cs[0].y - 12, 0.16, 'in'); sfx('steal'); yield* fade(1, 0.2);
    };

    // ---------------------------------------------------------------- the names go by, and he climbs them
    ACTS.roll = function* (o) {
      var H = E.H, pos = {}, rows = [], veil = 0, A = cast(V.who, 0, 0, 1, true), W1 = 'YOU', word = null, drop = -1, crack = 0, scratch = document.createElement('canvas').getContext('2d'), n, i, way, pp = body(P.who, 0, 0, 1), vv = body(V.who, 0, 0, 1), credit = SK.ui('credit', ''), Q = SK.layout(), my = Q.bottom - 27, hooks;
      A.hide = true; st.cam.zf = 1; k.play(P, 'victory'); sfx('bell_far'); hush(0.4); yield* wait(0.5); away();
      B = box('credits', { from: 'victory' }, G.run, null);
      hooks = { bg: function () { }, text: function (orig, a) {
        if (pos[a[1]] === undefined) rows.push(a[1]);
        pos[a[1]] = a[3]; if (a[1] === W1 && word || drop >= 0 && a[0] !== scratch && a[3] > H) return 0;
        if (drop >= 0) a = [a[0], a[1], a[2], a[3] + drop * drop * (500 + rows.indexOf(a[1]) * 90), a[4], a[5]];
        return orig.apply(R.Font, a);
      } };
      function stand(b, a) { b.clip = a.clip; b.fr = held(a); b.x = st.screenX(a); b.y = L.floorY + a.y; b.flip = a.flip; b.mask = a.who === V.who ? mask() : null; return b; }
      for (n = 0; n < 400 && !(pos[W1] < H * 0.7); n++) { B.update(0.1); B.draw(scratch, hooks); }      // it has been rolling for a while
      F.full = true;
      view = function (g) {
        st.draw(g); g.globalAlpha = 0.9 * veil; px(g, 1, 0, 0, W, H); g.globalAlpha = 1;      // the hall goes nearly out behind the names: they are read on black, not on the pews
        px(g, 1, 0, 0, W, L.arenaY); px(g, 1, 0, L.bandY, W, H - L.bandY);
        g.globalAlpha = veil; B.draw(g, hooks);
        px(g, 1, 0, my, W, 27); px(g, 24, 0, my, W, 1); px(g, 24, 0, my + 26, W, 1); R.Font.draw(g, credit, 90, my + 10, 10, CC); g.globalAlpha = 1;
        if (!P.hidden) drawBody(g, stand(pp, P)); if (!V.hidden) drawBody(g, stand(vv, V));      // the names pass behind them
        if (A.on) { A.y = pos[A.on] + 1 - Math.max(0, A.h || 0); }
        drawBody(g, A);
        if (word) { g.save(); g.translate(Math.round(word.x), Math.round(word.y)); g.rotate(word.a); g.scale(Math.min(10, word.z), Math.min(10, word.z)); R.Font.draw(g, W1, 0, -4, word.z > 6 ? 23 : 19, CS); g.restore(); }
        if (crack) cracks(g, 90, H * 0.42, Math.min(1, crack));
      };
      tick = function (dt) { veil = Math.min(1, veil + dt * 3); if (drop >= 0) drop += dt; if (crack) crack += dt * 9; };
      yield* wait(2.6);
      breaks();
      A.x = st.screenX(V); A.y = L.floorY; A.flip = V.flip; V.hidden = true; A.hide = false; act(A, 'rise', 0.18); sfx('step'); sfx('draw'); yield* beat(0.2);
      way = rows.filter(function (q) { return pos[q] > pos[W1] + 2 && pos[q] < my - 6; }).sort(function (a, b) { return pos[b] - pos[a]; });
      if (way.length > 3) way = [way[0], way.reduce(function (a, b) { var m = (pos[way[0]] + pos[W1]) / 2; return Math.abs(pos[b] - m) < Math.abs(pos[a] - m) ? b : a; }), way[way.length - 1]];
      for (i = 0; i < way.length; i++) {      // up the lines, as they rise
        A.on = null; n = pos[way[i]] - 4; act(A, i & 1 ? 'spin' : 'leap', 0.18, i & 1 ? 0 : 1); A.flip = !(i & 1);
        E.tween(A, 'x', i === way.length - 1 ? 128 : i & 1 ? 112 : 56, 0.18, 'lin'); E.tween(A, 'y', Math.min(A.y, n) - 16, 0.1, 'out'); yield* beat(0.1); E.tween(A, 'y', n, 0.08, 'in'); yield* beat(0.08);
        A.on = way[i]; act(A, 'land', 0.1, 0, 1); sfx('step', { pitch: 1 + i * 0.15 }); fx.burst('dust', A.x, n, 6); E.shake(1, 0.08); yield* beat(0.08);
      }
      A.flip = true; act(A, 'spin', 0.2); sfx('whoosh_f'); yield* beat(0.1);
      word = { x: 90, y: pos[W1] + 4, z: 1, a: 0 }; sfx('hit'); fx.burst('spark', 100, word.y, 16); E.hitStop(0.05); E.buzz(30);
      E.tween(word, 'z', 11, 0.24, 'in'); E.tween(word, 'y', H * 0.42, 0.24, 'in'); E.tween(word, 'a', -0.16, 0.24, 'in'); yield* beat(0.24);
      crack = 0.3; sfx('glass_storm'); sfx('final_blow'); E.flash(23, 0.1); E.shake(7, 0.4); E.hitStop(0.08); E.buzz([60, 30, 160]); yield* beat(0.2);
      if (o.to === 7) return;
      drop = 0; E.tween(word, 'y', H + 120, 0.3, 'in'); yield* beat(0.18); yield* fade(1, 0.16);
    };

    // ---------------------------------------------------------------- you died; and then what is left of you stands up
    ACTS.dead = function* (o) {
      var H = E.H, run = G.run, rec = R.Forge.of(run), s = run.stats, Q = SK.layout(), A = cast('player', 90, Q.bottom - 37, 2, false), m = null, worn = false, jit = 0, halves = null, gap = 0, sl = 0, page, last;
      k.play(V, 'rise', 0.12); yield* wait(0.14); k.cut(V, 'strike', 0.1); k.play(P, 'guard', 0.1, 0, 0); yield* wait(0.1);
      E.flash(19, 0.12); E.hitStop(0.08); E.shake(4, 0.2); sfx('deathblow'); sfx('hit'); k.play(P, 'death'); k.blood(P.x, -24, 16, -Math.PI / 2); hush(0.5); E.buzz(120); yield* wait(0.5); yield* cut(0.3); away();
      F.full = true; last = R.Art.anim('player', 'death').n - 1; act(A, 'death', 0.001, last, last);
      B = box('death', null, run, { won: false, duel: 7, act: o.act, rivalHp: o.duel.r.hp, turns: s.turns || 0, score: G.brain.runScore() || 0, hp: 0, unlocks: [], insights: G.brain.runInsights() || [], rec: rec, made: null, blow: null, reads: s.reads || 0 });
      view = function (g) {
        if (halves) { px(g, 1, 0, 0, W, H); g.drawImage(halves[0], -Math.round(gap), 0); g.drawImage(halves[1], Math.round(gap), 0); }
        else {
          g.save(); if (jit) g.translate(((Math.random() * 3) | 0) - 1, 0);
          B.draw(g, { mask: function (orig, a) { if (!m) m = { x: a[1] + 32, y: a[2] + 32, z: 1, blows: a[3] }; if (!worn) orig.apply(R.SceneForge, a); } }); g.restore();
        }
        drawBody(g, A);
        if (worn && m.z > 0.3) { g.save(); g.translate(Math.round(m.x), Math.round(m.y)); g.scale(m.z, m.z); R.SceneForge.mask(g, -32, -32, m.blows, null); g.restore(); }
        if (sl > 0) streak(g, 90, H + 4, 90, H + 4 - (H + 8) * Math.min(1, sl), 6, 23);
      };
      yield* rise(0.05); yield* wait(2.6);
      breaks(); B.update = function () { }; sfx('seal', { pitch: 0.5 }); E.buzz(15); act(A, 'death', 0.42, last, 0); fx.burst('ash', 90, A.y - 8, 24); yield* beat(0.44);
      act(A, 'idle'); jit = 1; yield* beat(0.08);
      worn = true; if (!m) m = { x: 36, y: 100, z: 1, blows: [] }; sfx('mask_off'); E.tween(m, 'x', A.x + 3, 0.18, 'in'); E.tween(m, 'y', A.y - 72, 0.18, 'in'); E.tween(m, 'z', 0.34, 0.18, 'in'); yield* beat(0.18);
      m.z = 0; A.who = 'rival'; A.flip = true; act(A, 'tell_S', 0.12, 0, 3); A.white = 0.05; sfx('phase2'); E.shake(3, 0.2); E.flash(18, 0.1); fx.burst('shard', A.x, A.y - 72, 14); fx.burst('blood', A.x, A.y - 60, 14); yield* beat(0.2);
      act(A, 'slash2', 0.26, 1, 4); sfx('screen_cut'); tick = function (dt) { sl += dt * 16; }; yield* beat(0.07);
      E.hitStop(0.08); E.shake(6, 0.35); E.flash(23, 0.07); E.buzz([60, 30, 160]);
      if (o.to === 7) { yield* beat(0.12); return; }
      A.hide = true; page = document.createElement('canvas'); page.width = W; page.height = H; tick = null; sl = 0; view(page.getContext('2d')); A.hide = false;
      halves = split(page, H, function (y) { return 90 + (y >> 4 & 1); }); tick = function () { if (!halves) return; gap = Math.min(110, gap * 1.16 + 0.8); }; yield* beat(0.36); A.hide = true;
    };

    // ---------------------------------------------------------------- the next run begins, in front of a painted cathedral
    ACTS.next = function* (o) {
      var id = R.Forge.ROAD ? R.Forge.ROAD[0] : 'nave', art = R.Art.ROOMS && R.Art.ROOMS[id] || { bg: function () { } }, h = L.arenaH, cv = document.createElement('canvas'), cg, A = cast('rival', 128, L.floorY, 1, true), Y = cast('player', 58, L.floorY, 1, false), fall = 0, down = false, m = null, keep = { id: room.id, hud: room.hud, over: room.over, d: S.duel, n: S.duelN }, i,
        opt = { x: 0, y: 0, z: 1 }, ro = { floorY: 0, top: 0, bottom: 0, turn: 0, flash: 0, end: 0, doors: 0, passed: 0, ring: 0, count: 0, water: 0, wind: 0, gust: 0, laid: 0, habit: 0, eyes: 0, look: 0, charge: 0 }, back = function () { room.id = keep.id; room.hud = keep.hud; room.over = keep.over; S.duelN = keep.n; };
      undo = back; cv.width = W; cv.height = h; cg = cv.getContext('2d');
      yield* falls(0.55); yield* cut(0.3); away();
      S.duel = o.duel; S.hp.r = S.lag.r = o.duel.r.hp; S.hp.p = S.lag.p = o.duel.p.hp; K.hpText(); S.duelN = 1; room.id = id; room.hud = room.over = null; S.phase2 = false;
      if (AU) AU.music('room_' + id, 0.6);
      A.x = 178; act(A, 'dash', 0.5, 0, 0); E.tween(A, 'x', 128, 0.55, 'out'); sfx('step'); S.banner = { t: 0, a: 'DUEL 1', b: String(R.Trials.byId[id].name).toUpperCase() };
      function paint(g, y0) { ro.floorY = L.floorY - L.arenaY; ro.bottom = h; cg.fillStyle = hex(1); cg.fillRect(0, 0, W, h); art.bg(cg, S.clock, opt, ro); g.drawImage(cv, 0, y0); }
      view = function (g) {
        var u, sy, fl = L.floorY - L.arenaY;
        px(g, 1, 0, 0, W, E.H);
        if (!fall) { paint(g, L.arenaY); drawBody(g, A); drawBody(g, Y); if (art.fg) { cg.clearRect(0, 0, W, h); art.fg(cg, S.clock, opt, ro); g.drawImage(cv, 0, L.arenaY); } } else {
          drawBody(g, A); drawBody(g, Y);
          if (!down) {                        // it was a flat, and it comes down on its front edge
            u = Math.min(1, fall); sy = Math.cos(u * u * Math.PI * 0.9); g.save(); g.translate(90, L.floorY); g.scale(1 + u * u * 0.7, sy); g.drawImage(cv, 0, 0, W, fl, -90, -fl, W, fl);
            if (sy < 0.35) { g.globalAlpha = Math.min(0.8, 0.8 - sy); g.fillStyle = hex(15); g.fillRect(-90, -fl, W, fl); g.globalAlpha = 1; g.fillStyle = hex(13); for (i = 0; i < 4; i++) g.fillRect(-90, -fl + i * (fl / 4), W, 3); g.fillRect(-60, -fl, 4, fl); g.fillRect(56, -fl, 4, fl); }
            g.restore();
          }
        }
        if (m) { g.save(); g.translate(Math.round(m.x), Math.round(m.y)); g.rotate(m.a); g.scale(m.z, m.z); R.Art.sprite(g, 'mask_' + (A.mask || 'porcelain'), -6, -7); g.restore(); }
      };
      yield* rise(0.3); yield* wait(0.55); act(A, 'idle'); yield* wait(1.7);
      breaks(); S.banner = null; A.mask = 'blank'; act(A, 'taunt2', 0.24); sfx('mask_off'); m = { x: A.x - 6, y: L.floorY - 40, z: 1, a: 0 };
      for (i = 2; i <= 7; i++) { S.duelN = i; sfx('tick', { pitch: 0.6 + i * 0.12 }); if (i === 4) { A.who = V.who === 'rival' || V.who === 'rival2' ? 'rival2' : V.who; A.mask = mask(); act(A, 'idle'); A.white = 0.06; } yield* beat(0.05); }
      S.duelN = 7; E.tween(m, 'z', 7, 0.3, 'in'); E.tween(m, 'x', 80, 0.3, 'in'); E.tween(m, 'y', E.H * 0.5, 0.3, 'in'); E.tween(m, 'a', 5, 0.3, 'lin');
      act(A, 'slash2', 0.2, 1, 4); sfx('cut_big'); E.shake(2, 0.15); yield* beat(0.1);
      paint(cg, 0); cg.fillStyle = hex(1); fall = 0.01; tick = function (dt) { fall += dt * 2.9; }; sfx('curtain_fall'); yield* beat(0.2); m = null; yield* beat(0.15);
      down = true; F.full = true; E.shake(8, 0.4); E.hitStop(0.05); E.buzz([80, 30, 60]); sfx('final_blow', { pitch: 0.6 }); for (i = 0; i < 6; i++) fx.burst('dust', 15 + i * 30, L.floorY + 20, 14); Y.y = A.y = L.floorY;
      back(); yield* beat(0.3);
      if (o.to === 7) { act(A, 'dash', 0.1); E.tween(A, 'x', 80, 0.1, 'in'); E.tween(A, 'z', 3, 0.14, 'in'); E.tween(A, 'y', L.floorY + 70, 0.14, 'in'); yield* beat(0.12); E.flash(23, 0.05); act(A, 'slash2', 0.1, 1, 3); yield* beat(0.08); return; }
      A.hide = true; yield* beat(0.08);
    };

    // ---------------------------------------------------------------- filed: the fight is a photograph on its page about you
    ACTS.photo = function* (o) {
      var H = E.H, h = L.arenaH, plate, ph = document.createElement('canvas'), pg, A = cast(V.who, 0, 0, 1, true), q = { k: 0, a: 0, x: 90, y: 0 }, page = document.createElement('canvas'), top, Q = SK.layout(), out = false, halves = null, gap = 0, my, sh = 0.62, i;
      st.cam.zf = 1; yield* wait(0.35); away();
      A.x = st.screenX(V); A.y = L.floorY - L.arenaY; A.flip = V.flip; act(A, 'kneel');
      V.hidden = true; yield 0.02; yield 0.02; plate = crop(E.snapshot(), 0, L.arenaY, W, h); V.hidden = false;      // the place without him
      ph.width = W + 12; ph.height = h + 30; pg = ph.getContext('2d'); page.width = W; page.height = H; F.full = true;
      B = box('dossier', { from: 'title' }, G.run, null); top = Q.top + 19; my = top + 8 + (h + 30) * sh / 2; q.y = L.arenaY + h / 2;
      E.flash(23, 0.16); sfx('tick'); sfx('crack', { vol: 0.4 }); hush(0.1);
      view = function (g) {
        var c = page.getContext('2d'), u = 1 - (1 - q.k) * (1 - q.k), s = (1 + (sh - 1) * u), dy = Math.round((h + 30) * sh + 10);
        if (halves) { px(g, 1, 0, 0, W, H); for (i = 0; i < 2; i++) { g.save(); g.translate(Math.round((i ? 1 : -1) * gap), Math.round(gap * 0.5)); g.rotate((i ? 1 : -1) * gap * 0.002); g.drawImage(halves[i], 0, 0); g.restore(); } drawBody(g, A); return; }
        B.draw(c); g.drawImage(page, 0, 0);
        g.drawImage(page, 0, top, W, Q.bottom - 44 - top - dy, 0, top + dy, W, Q.bottom - 44 - top - dy); px(g, 2, 0, top, W, dy);
        px(pg, 1, 0, 0, W + 12, h + 30); px(pg, 11, 1, 1, W + 10, h + 28); px(pg, 10, 1, 1, W + 10, 2); pg.drawImage(plate, 6, 6);
        if (!out) { pg.save(); pg.beginPath(); pg.rect(6, 6, W, h); pg.clip(); pg.translate(6, 6); drawBody(pg, A); pg.restore(); }
        g.save(); g.translate(Math.round(90 + (q.x - 90)), Math.round(q.y + (my - q.y) * u)); g.rotate((-0.05 + q.a) * u); g.scale(s, s); px(g, 1, -(W + 12) / 2 + 3, -(h + 30) / 2 + 4, W + 12, h + 30); g.drawImage(ph, -(W + 12) / 2, -(h + 30) / 2); g.restore();
        if (u > 0.95) { px(g, 1, 83, top + 3, 15, 5); px(g, 12, 84, top + 2, 13, 5); px(g, 11, 84, top + 2, 13, 1); }      // a strip of tape
        if (out) drawBody(g, A);
      };
      E.tween(q, 'k', 1, 0.34, 'io'); yield* wait(0.36); sfx('stone', { vol: 0.5 }); yield* wait(2.3);
      breaks(); q.k = 1; act(A, 'rise', 0.24); sfx('step'); yield* beat(0.26);
      A.flip = true; act(A, 'dash', 0.16); E.tween(A, 'x', 26, 0.16, 'in'); sfx('dash'); yield* beat(0.15);
      E.tween(q, 'a', -0.1, 0.06, 'out'); E.shake(2, 0.12); sfx('clank'); act(A, 'lock', 0.1); yield* beat(0.1);      // a hand on the frame
      out = true; A.x = 90 + (26 - 90) * sh; A.y = my + (A.y - h / 2 - 9) * sh; A.z = sh; act(A, 'leap', 0.12, 1, 2); E.tween(q, 'a', 0.16, 0.1, 'out'); E.tween(A, 'z', 2, 0.24, 'in'); E.tween(A, 'x', 96, 0.24, 'lin'); E.tween(A, 'y', my + 6, 0.12, 'out'); sfx('leap'); fx.burst('dust', A.x, A.y, 10); yield* beat(0.13);
      act(A, 'air'); E.tween(A, 'y', Q.bottom - 56, 0.13, 'in'); yield* beat(0.13);
      A.z = 2; act(A, 'slash2', 0.3, 1, 4); E.hitStop(0.08); E.shake(6, 0.35); E.flash(23, 0.06); E.buzz([40, 30, 120]); sfx('cut_big'); sfx('final_blow'); fx.burst('dust', A.x, A.y, 26); fx.burst('shard', 90, A.y - 40, 20); yield* beat(0.12);
      if (o.to === 7) { yield* beat(0.1); return; }
      A.hide = true; pg = null; i = document.createElement('canvas'); i.width = W; i.height = H; pg = ph.getContext('2d'); view(i.getContext('2d')); A.hide = false;
      halves = split(i, H, function (y) { return 96 + ((y * 7) % 11 > 5 ? 2 : -2) + Math.sin(y * 0.09) * 7 + Math.sin(y * 0.31) * 3; }); sfx('mask_off'); tick = function (dt) { gap = Math.min(120, gap * (1 + dt * 9) + dt * 60); }; yield* beat(0.4); A.hide = true;
    };

    // ---------------------------------------------------------------- light: the health bars are put away
    ACTS.hud = function* (o) {
      var H = E.H, pic, y1 = L.hudY + 33, z = 1.5, hx = 140, hy = -30, held = null, one, mine, mid, pin = 0, down, T = { y: -30 };
      yield* wait(0.25); away(); S.hp.p = S.lag.p = o.hp; K.hpText(); yield 0.02; yield 0.02; pic = E.snapshot();
      one = { cv: crop(pic, 102, 0, 78, y1), x: 102, y: 0, a: 0 }; mid = { cv: crop(pic, 77, 0, 25, y1), x: 77, y: 0, a: 0 }; mine = { cv: crop(pic, 0, 0, 77, y1), x: 0, y: 0, a: 0 }; down = { cv: crop(pic, 0, L.bandY, W, H - L.bandY), x: 0, y: L.bandY, a: 0 };
      F.full = true;
      function piece(g, q) { g.save(); g.translate(Math.round(q.x), Math.round(q.y)); g.rotate(q.a); g.drawImage(q.cv, 0, 0); g.restore(); }
      view = function (g) {
        st.draw(g); px(g, 1, 0, 0, W, y1 + 1); px(g, 3, 0, y1, W, 1); px(g, 2, 0, L.bandY, W, H - L.bandY); piece(g, down);
        piece(g, mid); piece(g, one); piece(g, mine);
        if (pin) { px(g, 1, 36, L.hudY + 1, 5, 46); px(g, 10, 37, L.hudY + 20, 3, 26); px(g, 9, 39, L.hudY + 20, 1, 26); px(g, 25, 32, L.hudY + 17, 13, 3); px(g, 13, 37, L.hudY + 4, 3, 13); px(g, 25, 36, L.hudY + 2, 5, 3); }
        if (hy > -24) hand(g, hx, hy, z);
      };
      function grab(q, dx) { held = q; q.dx = dx; q.dy = hy - q.y; sfx('tick', { pitch: 0.7 }); }
      hx = 141; tick = function () { hy = T.y; if (held) { held.x = hx - held.dx; held.y = hy - held.dy; } };
      sfx('step', { pitch: 0.7 }); E.tween(T, 'y', 20, 0.26, 'out'); yield* wait(0.32); hy = T.y; grab(one, 39); E.tween(T, 'y', -52, 0.24, 'in'); yield* wait(0.27);
      held = null; hx = 90; T.y = -26; E.tween(T, 'y', 20, 0.18, 'out'); yield* wait(0.22); hy = T.y; grab(mid, 13); E.tween(T, 'y', -52, 0.18, 'in'); yield* wait(0.2);
      held = null; hx = 54; T.y = -26; E.tween(T, 'y', 20, 0.2, 'out'); yield* wait(0.26);
      breaks(); hy = T.y; grab(mine, 54); E.tween(T, 'y', 10, 0.1, 'out'); E.tween(mine, 'a', -0.12, 0.1, 'out'); yield* beat(0.12);
      pin = 1; held = null; mine.x = mine.y = 0; mine.a = 0; T.y = 20; sfx('clang'); E.shake(4, 0.2); E.hitStop(0.06); E.buzz([30, 30, 60]); fx.burst('spark', 38, L.hudY + 14, 22); yield* beat(0.12);      // yours stays
      E.tween(T, 'y', -60, 0.1, 'in'); yield* beat(0.12);
      E.tween(one, 'y', 0, 0.1, 'in'); one.x = 102; one.y = -40; mid.x = 77; mid.y = -40; E.tween(mid, 'y', 0, 0.12, 'in'); yield* beat(0.13); sfx('clank'); E.shake(3, 0.15); fx.burst('dust', 140, y1, 14);
    };

    // ---------------------------------------------------------------- light: the game is paused. He is not
    ACTS.pause = function* (o) {
      var y = (E.H >> 1) - 9, x = 90, fall = -1, band = document.createElement('canvas'), b = band.getContext('2d');
      band.width = W; band.height = 17; px(b, 1, 0, 0, W, 17); px(b, 5, 0, 0, W, 1); px(b, 5, 0, 16, W, 1); R.Font.draw(b, 'PAUSED', 90, 5, 10, CS);
      st.cam.zf = 1; yield* wait(0.3); away(); F.frozen = true; hush(0.02);
      view = function (g) {
        var i, u;
        st.draw(g);
        if (fall < 0) { g.drawImage(band, 0, y); return; }
        u = fall;
        for (i = 0; i < 2; i++) { g.save(); g.translate(i ? W : 0, y); g.rotate((i ? -1 : 1) * Math.min(1.5, u * u * 14)); g.drawImage(band, i ? x : 0, 0, i ? W - x : x, 17, i ? x - W : 0, Math.round(u * u * 300), i ? W - x : x, 17); g.restore(); }
      };
      yield* wait(1.4);
      breaks(); tick = function (dt) { V.t += dt * 1000; if (fall >= 0) fall += dt; }; x = Math.max(30, Math.min(150, st.screenX(V) + (V.flip ? -16 : 16)));
      k.play(V, 'rise', 0.34); sfx('step'); yield* beat(0.36);
      k.play(V, 'slash2', 0.3, 1, 4); sfx('cut_big'); yield* beat(0.06);
      F.frozen = false; tick = function (dt) { fall += dt; }; fall = 0; E.hitStop(0.05); E.shake(4, 0.25); E.buzz([30, 30, 60]); fx.burst('shard', x, y + 8, 22); fx.burst('spark', x, y + 8, 14); yield* beat(0.26);
    };
    return F;
  }

  R.False7 = { choose: choose, create: create, BIG: BIG, SMALL: SMALL, GAP: GAP };
})(globalThis.RIVAL = globalThis.RIVAL || {});
