// SHOW ME MY RIVAL - the seventh fight's stage: camera, actors, effects and the choreography (SEVENTH.md).
// Not a scene. duel.js owns the rules, the HUD and the clock; this file owns every movement of duel 7.
//
// World space: x grows right, y is negative upwards, y = 0 is the floor. The world is rendered at 1:1 into an
// offscreen canvas and blitted through the camera, so every zoom level stays pixel-crisp.
// Everything drawn per frame lives in typed-array pools; only starting an exchange allocates (its generators).
(function (R) {
  'use strict';

  var E = null, W = 180, BREATH = 0.12, WL = -132, WR = 312, X0 = -150, X1 = 330, PI = Math.PI;
  var CLD = 42, HIT = 30;                      // feet distance at which blades cross / at which a cut lands
  var OPP = { 1: 'rival', 2: 'rival2', 3: 'rival2', 4: 'mirror' };
  // Stand-ins for clips the sprite sheet may lack: [clip, first frame, last frame]
  var ALT = {
    dash: ['tell_F', 2, 4], leap: ['tell_S', 0, 2], air: ['tell_S', 2, 3], fall: ['strike', 0, 1], spin: ['strike', 1, 4], parry: ['guard', 1, 3],
    slash2: ['strike', 0, 4], thrust: ['feint', 3, 5], land: ['tell_F', 0, 1], launch: ['hit', 1, 2], tumble: ['stagger', 2, 4],
    kneel: ['stagger', 3, 5], rise: ['clash', 2, 3], bow: ['taunt2', 0, 2], lock: ['clash', 0, 0], skid: ['hit', 1, 2], sheathe: ['tell_F', 0, 3], iai: ['strike', 3, 4],
    unmask: ['stagger', 0, 5]
  };
  var WANT = { S: 72, G: 62, F: 84 };

  function hex(i) { return R.Pal.hex[i]; }
  // One set of canvases for the page: a new fight reuses them (phones run out of canvas memory before they collect it).
  var CVS = null, MASK = ['..1111..', '.1aaaa1.', '1aaaaab1', '1a11a111', '1aaaaab1', '1aaaaab1', '1jaaajb1', '.1jjjb1.', '.1aab1..', '..111...'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // soft world edges: the closer to the rim, the less a shove moves you
  function edge(x) {
    if (x < WL + 40) x = WL + 40 - (WL + 40 - x) * 0.4;
    if (x > WR - 40) x = WR - 40 + (x - WR + 40) * 0.4;
    return clamp(x, WL, WR);
  }
  function eLin(p) { return p; }
  function eIn(p) { return p * p; }
  function eOut(p) { p = 1 - p; return 1 - p * p * p; }
  function eIO(p) { return p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
  function eDash(p) { return p < 0.3 ? p * p * 2.2 : 1 - Math.pow((1 - p) / 0.7, 2.4) * 0.802; }     // a coil, then all of it at once

  // ------------------------------------------------------------------ actors
  function actor(who, x, flip) {
    return { who: who, mask: null, x: x, y: 0, flip: !!flip, anim: 'idle', clip: 'idle', def: null, t: 0, f0: 0, f1: 0, seg: 0, rate: 1, pre: 0,
      white: 0, hidden: false, alpha: 1, tint: 0, trail: 0, tcol: 17, gAcc: 0, land: '', next: '', nextT: 0, stance: null, vx: 0, px: x, airborne: false,
      mx0: 0, mx1: 0, mt: 0, md: 0, me: eLin, my0: 0, my1: 0, mh: 0, yt: 0, yd: 0, ye: eLin, skid: 0, dAcc: 0, free: false, down: false, hurt: 0,
      opt: { flip: false, mask: undefined, white: false, alpha: 1 } };
  }
  function resolve(a, name) {
    var d = R.Art.anim(a.who, name), m;
    a.next = ''; a.anim = name; a.clip = name; a.def = d; a.f0 = 0; a.pre = 0; a.rate = 1; a.t = 0; a.seg = 0;
    if (!d) {
      m = ALT[name] || ['idle', 0, 0];
      a.clip = m[0]; a.def = R.Art.anim(a.who, m[0]) || R.Art.anim('player', 'idle');
      if (!R.Art.anim(a.who, m[0])) a.clip = 'idle';
      a.f0 = Math.min(m[1], a.def.n - 1); a.f1 = Math.min(m[2], a.def.n - 1);
      a.seg = 0.07 * (a.f1 - a.f0 + 1);
    } else a.f1 = d.n - 1;
  }
  // play a clip; with sec, stretch it (or frames from..to of it) over that time and hold the last frame
  function play(a, name, sec, from, to) {
    resolve(a, name);
    if (from !== undefined && a.clip === name) { a.f0 = clamp(from, 0, a.def.n - 1); a.f1 = to === undefined ? a.def.n - 1 : clamp(to, 0, a.def.n - 1); }
    if (sec > 0) a.seg = sec;
    else if (from !== undefined && a.clip === name) a.seg = 0.07 * (a.f1 - a.f0 + 1);
    a.down = name === 'kneel' || name === 'tumble' || name === 'death';
    a.stance = null;
  }
  function pose(a, name, f) { play(a, name, 0.001, f, f); }
  // play an attack so that its contact frame lands exactly `lead` seconds from now
  function cut(a, name, lead) {
    var c, i, s = 0;
    c = R.Art.anim(a.who, name);
    if (c && c.contact === 0 && lead > 0) { a.next = name; a.nextT = lead; a.stance = null; return; }   // starts on its blow: keep the wind-up pose until then
    resolve(a, name); a.stance = null; a.down = false;
    c = a.def.contact; if (!(c >= 0)) c = Math.max(1, Math.floor(a.def.n * 0.5));
    if (a.seg) { a.seg = 0; a.f0 = 0; a.f1 = a.def.n - 1; }
    for (i = 0; i < c; i++) s += a.def.dur[i];
    a.pre = s; a.rate = s > 0 && lead > 0 ? s / (lead * 1000) : 1e6;
  }
  function frameOf(a) {
    var d = a.def, t = a.t, n;
    if (a.seg > 0) { n = a.f1 - a.f0 + 1; return a.f0 + Math.min(n - 1, Math.floor(n * t / (a.seg * 1000))); }
    if (t < d.total) return R.Art.frameAt(d, t);
    if (d.loopFrom && d.tail > 0) return R.Art.frameAt(d, d.total - d.tail + (t - d.total) % d.tail);
    return d.loop ? R.Art.frameAt(d, t % d.total) : d.n - 1;
  }
  function go(a, x, sec, ease) {
    a.mx0 = a.x; a.mx1 = edge(x); a.mt = 0; a.md = sec; a.me = ease || eOut;
    if (!(sec > 0)) { a.x = a.mx1; a.md = 0; }
  }
  // leave the floor: an arc of height h that comes down on x (or on height y1)
  function hop(a, x, h, sec, y1) {
    go(a, x, sec, eLin);
    a.my0 = a.y; a.my1 = y1 || 0; a.mh = h; a.yt = 0; a.yd = sec; a.ye = eLin; a.airborne = true;
  }
  function lift(a, y, sec, ease) { a.my0 = a.y; a.my1 = y; a.mh = 0; a.yt = 0; a.yd = sec; a.ye = ease || eOut; a.airborne = true; }
  function halt(a) { a.md = 0; a.yd = 0; }

  // ------------------------------------------------------------------ silhouettes (afterimages, impact frames)
  function ghostCv(def, who, clip, f, flip, col, dith) {
    var row = def.gc || (def.gc = []), k = ((f * 2 + (flip ? 1 : 0)) * 32 + col) * 3 + dith, cv = row[k], img, x, y;
    if (cv) return cv;
    img = R.Pix.solid(R.Art.frameImg(who, clip, f), col);
    if (dith) for (y = 0; y < img.h; y++) for (x = 0; x < img.w; x++) if (dith === 1 ? ((x + y) & 1) : ((x & 1) || ((y + (x >> 1)) & 1))) img.d[y * img.w + x] = 0;
    if (flip) img = R.Pix.flipX(img);
    return (row[k] = R.Pix.toCanvas(img));
  }
  function drawGhost(g, def, who, clip, f, flip, col, dith, x, y) {
    var cv = ghostCv(def, who, clip, f, flip, col, dith);
    g.drawImage(cv, Math.round(x) - (cv.width >> 1), Math.round(y) - cv.height);
  }

  // Rows of a crescent: a disc minus the same disc pushed back by `th`. Clipped by up to two half planes for the sweep.
  function lune(g, cx, cy, r, ax, ay, th, sy, n1x, n1y, n2x, n2y) {
    var y, j, s, jb, b, l0, r0, l1, r1, R2 = r * r, H = Math.ceil(r * sy);
    for (y = -H; y <= H; y++) {
      j = y / sy; if (j * j >= R2) continue;
      s = Math.sqrt(R2 - j * j); jb = j + ay * th; l0 = -s; r0 = s; l1 = 1; r1 = 0;
      if (jb * jb < R2) { b = Math.sqrt(R2 - jb * jb); r0 = Math.min(s, -ax * th - b); l1 = Math.max(-s, -ax * th + b); r1 = s; }
      if (r0 > l0) run(g, cx, cy + y, l0, r0, j, n1x, n1y, n2x, n2y);
      if (r1 > l1) run(g, cx, cy + y, l1, r1, j, n1x, n1y, n2x, n2y);
    }
  }
  function run(g, cx, y, a, b, j, n1x, n1y, n2x, n2y) {
    var v;
    if (n1x > 0.001) { v = -n1y * j / n1x; if (v > a) a = v; } else if (n1x < -0.001) { v = -n1y * j / n1x; if (v < b) b = v; } else if (n1y * j < 0) return;
    if (n2x > 0.001) { v = -n2y * j / n2x; if (v > a) a = v; } else if (n2x < -0.001) { v = -n2y * j / n2x; if (v < b) b = v; } else if (n2y * j < 0) return;
    a = Math.round(cx + a); b = Math.round(cx + b);
    if (b > a) g.fillRect(a, y, b - a, 1);
  }
  // A cut in the air: a straight stroke, thickest in the middle.
  function stroke(g, x0, y0, x1, y1, th, from, to) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.max(Math.abs(dx), Math.abs(dy)), hz = Math.abs(dx) >= Math.abs(dy), st = 3, i, u, w, x, y;
    if (L < 1) return;
    for (i = from * L; i < to * L; i += st) {
      u = i / L; w = Math.max(1, Math.round(th * 4 * u * (1 - u))); x = Math.round(x0 + dx * u); y = Math.round(y0 + dy * u);
      if (hz) g.fillRect(x, y - (w >> 1), st + 1, w); else g.fillRect(x - (w >> 1), y, w, st + 1);
    }
  }

  // ------------------------------------------------------------------ the stage
  function create(o) {
    o = o || {};
    E = R.Engine; X0 = -150; X1 = 330; WL = -132; WR = 312;
    var st = { p: actor('player', 40, false), r: actor('rival', 130, true), act: 1, opts: {}, BREATH: BREATH, fx: R.FX.create(220), clock: 0, busy: false, last: '' };
    var P = st.p, V = st.r;
    if (!CVS) CVS = { cv: document.createElement('canvas'), warm: document.createElement('canvas'), mask: R.Pix.toCanvas(R.Pix.parse(MASK)) };
    var cv = CVS.cv, wg; cv.width = W; cv.height = 210; wg = cv.getContext('2d', { alpha: false }) || cv.getContext('2d');
    wg.imageSmoothingEnabled = false;
    var warmCv = CVS.warm, warmG; warmCv.width = warmCv.height = 1; warmG = warmCv.getContext('2d');
    var cam = { x: 0, z: 1, foc: 90, zt: 1, punch: 0, kx: 0, ky: 0, roll: 0, rollT: 0, sh: 0, creep: 0, look: 0, fast: 6, hold: null, zf: 0 };
    var acam = { x: 0, y: 0, z: 1 }, aopt = { floorY: 138, k: 0, souls: 0, held: null, flash: 0, top: 0, bottom: 170 };
    var breathing = false, moved = false, frozenN = 0, dark = 0, darkT = 0, black = 0;
    var sil = { t: 0, mode: 0, bg: 1, a: 10, b: 19 };
    var BO = { dir: 0, spread: 1, speed: 1, colors: null };
    var warm = [], warmI = 0, warmF = 0, warmFl = 0;

    var maskCv = CVS.mask;
    // pools
    var GN = 28, gi = 0, gh = []; while (gh.length < GN) gh.push({ life: 0, l0: 1, def: null, who: '', clip: '', f: 0, flip: false, x: 0, y: 0, col: 17, vx: 0 });
    var SN = 8, si = 0, sl = []; while (sl.length < SN) sl.push({ t: 9, life: 0.1, x: 0, y: 0, r: 0, ang: 0, sw: 1, th: 8, sy: 1, c0: 23, c1: 19 });
    var LN = 10, li = 0, ln = []; while (ln.length < LN) ln.push({ t: 9, life: 0.1, x0: 0, y0: 0, x1: 0, y1: 0, th: 2, c0: 23, c1: 19, scr: false });
    var RN = 10, ri = 0, rg = []; while (rg.length < RN) rg.push({ t: 9, life: 0.3, x: 0, y: 0, r: 30, sy: 1, th: 3, col: 23 });
    var KN = 90, ki = 0, kx = new Float32Array(KN), ky = new Float32Array(KN), kvx = new Float32Array(KN), kvy = new Float32Array(KN), kl = new Float32Array(KN), kc = new Uint8Array(KN), kg = new Float32Array(KN);
    var DN = 22, di = 0, dx_ = new Float32Array(DN), dy_ = new Float32Array(DN), dv = new Float32Array(DN), dt_ = new Float32Array(DN), ds = new Uint8Array(DN);
    var CN = 18, ci = 0, cr = []; while (cr.length < CN) cr.push({ t: 99, x: 0, w: 0, d: 1 });
    var TN = 3, pr = []; while (pr.length < TN) pr.push({ on: false, kind: '', x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, stuck: false, col: 9, t: 0 });
    var i;
    for (i = 0; i < DN; i++) dt_[i] = 9;

    function sfx(n, p, v) { SO.pitch = p || 1; SO.vol = v === undefined ? 1 : v; if (o.sfx) o.sfx(n, SO); }
    var SO = { pitch: 1, vol: 1 };
    var WET = false, QUIET = false;            // rain on slate, still water

    // ---------------------------------------------------------------- effects
    function ghost(a, col, life, vx) {
      var q = gh[gi = (gi + 1) % GN];
      q.life = q.l0 = life || 0.16; q.def = a.def; q.who = a.who; q.clip = a.clip; q.f = frameOf(a); q.flip = a.flip; q.x = a.x; q.y = a.y; q.col = col || a.tcol; q.vx = vx || 0;
    }
    function slash(x, y, r, ang, sweep, th, sy, big) {
      var q = sl[si = (si + 1) % SN];
      q.t = 0; q.life = big ? 0.2 : 0.13; q.x = x; q.y = y; q.r = r; q.ang = ang; q.sw = sweep; q.th = th || r * 0.27; q.sy = sy || 1; q.c0 = 23; q.c1 = curCol;
    }
    var curCol = 19;
    function line(x0, y0, x1, y1, th, life, col, c0) {
      var q = ln[li = (li + 1) % LN];
      q.t = 0; q.life = life || 0.14; q.x0 = x0; q.y0 = y0; q.x1 = x1; q.y1 = y1; q.th = th; q.c0 = c0 || 23; q.c1 = col || curCol;
    }
    function ring(x, y, r, sy, life, col, th) {
      var q = rg[ri = (ri + 1) % RN];
      q.t = 0; q.x = x; q.y = y; q.r = r; q.sy = sy || 1; q.life = life || 0.28; q.col = col || 23; q.th = Math.min(4, th || 3);
    }
    function spark(x, y, n, dir, spread, spd, c0, c1) {
      var a, v; if (QUIET) n = Math.ceil(n * 0.6);
      while (n-- > 0) {
        ki = (ki + 1) % KN; a = dir + (Math.random() - 0.5) * spread; v = spd * (0.35 + 0.65 * Math.random());
        kx[ki] = x; ky[ki] = y; kvx[ki] = Math.cos(a) * v; kvy[ki] = Math.sin(a) * v; kl[ki] = 0.12 + 0.24 * Math.random();
        kc[ki] = Math.random() < 0.5 ? (c0 || 23) : (c1 || 21); kg[ki] = 420;
      }
    }
    function puff(x, vx, big, y) {
      di = (di + 1) % DN; dx_[di] = x; dy_[di] = y || 0; dv[di] = vx; dt_[di] = 0; ds[di] = big ? 1 : 0;
      if (QUIET) { if (R.Art.arena7ripple) R.Art.arena7ripple(x, 3, big ? 1.1 : 0.5); else ring(x, 3, big ? 30 : 16, 0.22, 0.6, 28, 2); }
      else if (WET) spark(x, -1, big ? 6 : 2, -PI / 2, 2.2, big ? 130 : 80, 28, 9);
    }
    function scar(x, w, d) { if (QUIET) return; var q = cr[ci = (ci + 1) % CN]; q.t = 0; q.x = x; q.w = w; q.d = d; }
    function kick(x, y, roll) { cam.kx += x; cam.ky += y || 0; cam.roll += roll || 0; }
    function shake(m) { if (m > cam.sh) cam.sh = m; }
    function punch(z) { cam.punch = Math.max(cam.punch, z); }
    function impact(mode, bg, a, b) { sil.t = 2; sil.mode = mode; sil.bg = bg; sil.a = a; sil.b = b; }
    function blood(x, y, n, dir) { BO.dir = dir; BO.spread = 1.3; BO.speed = 1.25; BO.colors = null; st.fx.burst('blood', x, y, n, BO); }
    function burst(k, x, y, n, dir, spread, speed) { BO.dir = dir; BO.spread = spread; BO.speed = speed || 1; BO.colors = null; st.fx.burst(k, x, y, n, BO); }
    function prop(k, kind, x, y, vx, vy, va) { var q = pr[k]; q.on = true; q.kind = kind; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.a = 0; q.va = va; q.stuck = false; q.t = 0; return q; }
    function clearFx() {
      var k;
      for (k = 0; k < GN; k++) gh[k].life = 0;
      for (k = 0; k < SN; k++) sl[k].t = 9;
      for (k = 0; k < LN; k++) ln[k].t = 9;
      for (k = 0; k < RN; k++) rg[k].t = 9;
      for (k = 0; k < KN; k++) kl[k] = 0;
      for (k = 0; k < DN; k++) dt_[k] = 9;
      for (k = 0; k < CN; k++) cr[k].t = 99;
      for (k = 0; k < TN; k++) pr[k].on = false;
      st.fx.clear();
    }

    // ---------------------------------------------------------------- act
    st.setAct = function (act, a) {
      a = a || {};
      st.act = act; st.opts = a; WET = act === 2; QUIET = act === 4;
      P.who = a.swap ? 'rival' : (a.pwho || 'player'); P.mask = a.pmask || null;
      V.who = a.swap ? 'player' : (a.who || OPP[act] || 'rival'); V.mask = a.mask || null;
      P.tcol = P.who === 'player' ? 13 : 17; V.tcol = V.who === 'rival2' ? 29 : V.who === 'player' ? 13 : 17;
      if (act === 4) { P.tcol = 2; V.tcol = 16; }
      play(P, 'idle'); play(V, 'idle');
      dark = darkT = 0; cam.zf = 0;
      clearFx(); warmUp();
    };
    // Another room than the four of the seventh fight. a: { back(g, t, cam, o), front, o (their options; floorY, top and
    // bottom are filled in), style 1..4 (which shared phrases), tag (a letter: phrases added with it belong to this room), bounds [x0, x1], mirror (reflections), glow (their strength), wet }
    var AR = null, AO = null;
    st.setArena = function (a) {
      AR = a; if (!a) return;
      a.o = a.o || {}; st.setAct(a.style || 1, {}); WET = !!a.wet;
      if (a.bounds) { X0 = a.bounds[0]; X1 = a.bounds[1]; WL = X0 + 18; WR = X1 - 18; }
    };
    st.anchor = null;                          // world x the pair works its way to between exchanges; the Rival stands on its far side
    st.flipY = false;                          // the whole picture upside down
    function warmUp() {
      var k, j, who, names = ['idle', 'tell_S', 'tell_G', 'tell_F', 'strike', 'guard', 'feint', 'hit', 'stagger', 'clash'];
      for (k in ALT) names.push(k);
      warm.length = 0; warmI = warmF = warmFl = 0;
      for (k = 0; k < 2; k++) { who = k ? P : V; for (j = 0; j < names.length; j++) if (R.Art.anim(who.who, names[j])) warm.push(who, names[j]); }
    }
    function warmStep() {                      // bake one unseen frame per tick, so no blow ever pays for its own art
      var a, d;
      if (warmI >= warm.length) return;
      a = warm[warmI]; d = R.Art.anim(a.who, warm[warmI + 1]);
      if (d) R.Art.fighter(warmG, a.who, warm[warmI + 1], warmF, 0, 0, warmOpt(a));
      if (!warmFl) warmFl = 1; else { warmFl = 0; warmF++; }
      if (!d || warmF >= d.n) { warmF = 0; warmFl = 0; warmI += 2; }
    }
    function warmOpt(a) { WO.flip = !!warmFl; WO.mask = a.mask || undefined; return WO; }
    var WO = { flip: false, mask: undefined };

    st.breathe = function (on) {
      if (on && !breathing && !QUIET) { BO.dir = -PI / 2; BO.spread = 3; BO.speed = 0.7; BO.colors = null; st.fx.burst(st.act === 1 ? 'ember' : 'ash', (P.x + V.x) / 2, -24, 5, BO); }
      breathing = !!on;
    };

    // ---------------------------------------------------------------- update
    function step(a, dt) {
      var p, k, sp;
      a.t += dt * 1000 * (a.pre > 0 && a.t < a.pre ? a.rate : 1);
      if (a.next) { a.nextT -= dt; if (a.nextT <= 0.001) play(a, a.next); }
      if (a.white > 0) a.white -= dt * 1000;
      if (a.hurt > 0) a.hurt -= dt;
      if (a.mt < a.md) { a.mt += dt; p = a.mt >= a.md ? 1 : a.mt / a.md; a.x = a.mx0 + (a.mx1 - a.mx0) * a.me(p); }
      if (a.yt < a.yd) {
        a.yt += dt; p = a.yt >= a.yd ? 1 : a.yt / a.yd; k = a.ye(p);
        a.y = a.my0 + (a.my1 - a.my0) * k - 4 * a.mh * p * (1 - p);
        if (p === 1 && a.my1 === 0 && a.airborne) {
          a.airborne = false; a.y = 0;
          puff(a.x - 7, -40, true); puff(a.x + 7, 40, true);
          sfx(QUIET ? 'splash' : 'land', 1, 0.7); a.skid = 0.16;
          if (a.land) { play(a, a.land); a.land = ''; }
        }
      }
      a.vx = dt > 0 ? (a.x - a.px) / dt : 0; a.px = a.x; sp = Math.abs(a.vx);
      if (a.skid > 0) a.skid -= dt;
      if (a.hidden) return;
      if (a.trail > 0) a.trail -= dt;
      if (a.trail > 0 && (sp > 90 || a.yt < a.yd)) { a.gAcc += dt; if (a.gAcc > 0.024) { a.gAcc = 0; ghost(a, 0, 0.15); } }
      if (sp > 300) { a.dAcc += dt; if (a.dAcc > 0.03) { a.dAcc = 0; k = a.y - rnd(8, 40); line(a.x - sgn(a.vx) * 14, k, a.x - sgn(a.vx) * rnd(34, 60), k, 1, 0.09, a.tcol, 8); if (a.y === 0) puff(a.x - sgn(a.vx) * 10, a.vx * 0.12, false); } }
      else if (a.skid > 0 && a.y === 0 && sp > 34) { a.dAcc += dt; if (a.dAcc > 0.045) { a.dAcc = 0; puff(a.x + sgn(a.vx) * 9, a.vx * 0.35, false); } }
    }

    st.update = function (dt) {
      var rdt = breathing ? dt / BREATH : dt, k, q, m, sep, z, f, d, n;
      if (!(dt > 0)) return;
      if (rdt > 0.05) rdt = 0.05;
      moved = true; st.clock += dt; frozenN = 0;
      if (sil.t > 0 && --sil.t <= 0) sil.mode = 0;
      step(P, dt); step(V, dt);
      st.fx.update(dt);
      for (k = 0; k < GN; k++) { q = gh[k]; if (q.life > 0) { q.life -= dt; q.x += q.vx * dt; } }
      for (k = 0; k < SN; k++) sl[k].t += dt;
      for (k = 0; k < LN; k++) ln[k].t += dt;
      for (k = 0; k < RN; k++) rg[k].t += dt;
      for (k = 0; k < CN; k++) cr[k].t += dt;
      for (k = 0; k < KN; k++) if (kl[k] > 0) {
        kl[k] -= dt; kvy[k] += kg[k] * dt; kx[k] += kvx[k] * dt; ky[k] += kvy[k] * dt; kvx[k] *= 1 - 2.2 * dt;
        if (ky[k] > 0) { ky[k] = 0; kvy[k] *= -0.4; kvx[k] *= 0.6; }
      }
      for (k = 0; k < DN; k++) if (dt_[k] < 0.4) { dt_[k] += dt; dx_[k] += dv[k] * dt; dv[k] *= 1 - 5 * dt; }
      for (k = 0; k < TN; k++) { q = pr[k]; if (q.on) { q.t += dt; if (!q.stuck) {
        q.vy += (q.kind === 'mask' ? 300 : 420) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
        if (q.y >= 0 && q.vy > 0) {
          if (q.kind === 'sword') { q.stuck = true; q.y = 0; q.a = PI / 2 + 0.18 * sgn(q.vx); sfx('clang', 0.7, 0.6); spark(q.x, 0, 6, -PI / 2, 1.6, 120); puff(q.x, 0, true); }
          else { q.y = 0; q.vy *= -0.45; q.vx *= 0.5; sfx('tick', 0.6); puff(q.x, 0, false); if (q.vy > -22) q.stuck = true; }
        } } } }
      // camera: chases the midpoint with lag and looks ahead of the momentum
      cam.creep = breathing ? Math.min(1, cam.creep + rdt * 0.4) : Math.max(0, cam.creep - dt * 5);
      if (cam.hold !== null) { m = cam.hold; sep = 80; }
      else if (P.free || P.hidden) { m = V.x; sep = 70; } else if (V.free || V.hidden) { m = P.x; sep = 70; }
      else { m = (P.x + V.x) / 2; sep = Math.abs(P.x - V.x); }
      f = Math.min(1, rdt * 5); cam.look += (clamp((P.vx + V.vx) * 0.045, -26, 26) - cam.look) * f;
      cam.foc += (m + cam.look - cam.foc) * Math.min(1, rdt * cam.fast);
      k = Math.min(P.y, V.y);
      z = cam.zf || clamp(178 / (sep + 72 - k * 0.5), 1, 1.4);
      z += cam.creep * (0.1 + 0.02 * Math.sin(st.clock * 4));
      cam.zt += (z - cam.zt) * Math.min(1, rdt * (z < cam.zt ? 9 : 4));
      cam.punch *= Math.max(0, 1 - 7 * dt);
      d = Math.max(0, 1 - 11 * dt); cam.kx *= d; cam.ky *= d; cam.roll *= Math.max(0, 1 - 8 * dt); cam.sh *= Math.max(0, 1 - 9 * dt); if (cam.sh < 0.3) cam.sh = 0;
      n = rdt * 6; dark += clamp(darkT - dark, -n, n);
      warmStep();
    };

    // ---------------------------------------------------------------- draw
    function drawActor(g, a, fy, still) {
      var op = a.opt, x = a.x - ox, y = fy + a.y, f;
      if (a.hidden) return;
      if (still && a.hurt > 0) x += (frozenN >> 1 & 1) ? 1 : -1;            // the body rattles while the world stops
      f = frameOf(a);
      if (a.tint) { drawGhost(g, a.def, a.who, a.clip, f, a.flip, a.tint, 0, x, y); return; }
      op.flip = a.flip; op.mask = a.mask || undefined; op.white = a.white > 0 && (!still || frozenN < 4); op.alpha = a.alpha;
      R.Art.fighter(g, a.who, a.clip, f, x, y, op);
    }
    function cutout(g, a, fy) {                // black, with a thread of moonlight around it
      var f, x = a.x - ox, y = fy + a.y, c = a === P ? 9 : 19;
      if (a.hidden) return;
      f = frameOf(a);
      drawGhost(g, a.def, a.who, a.clip, f, a.flip, c, 0, x - 1, y); drawGhost(g, a.def, a.who, a.clip, f, a.flip, c, 0, x + 1, y); drawGhost(g, a.def, a.who, a.clip, f, a.flip, c, 0, x, y - 1);
      drawGhost(g, a.def, a.who, a.clip, f, a.flip, 1, 0, x, y);
    }
    function drawShadow(g, a, fy) {
      var w, x;
      if (a.hidden || a.alpha < 0.5) return;
      w = Math.max(6, Math.round(22 + a.y * 0.14)); x = Math.round(a.x - ox);
      g.fillStyle = hex(1); g.fillRect(x - (w >> 1), fy, w, 2); g.fillRect(x - (w >> 1) + 3, fy + 2, w - 6, 1);
    }
    function mirrorOf(g, a, fy) {
      var op = a.opt, m = a.mclip ? R.Art.anim(a.who, a.mclip) : null, mt = a.mrate === 0 ? 0 : a.t;
      if (a.hidden) return;
      g.save(); g.beginPath(); g.rect(0, fy + 1, W, 90); g.clip(); g.translate(0, fy + 1); g.scale(1, st.flipY ? -1 : -0.62);
      op.flip = a.flip; op.mask = a.mask || undefined; op.white = false; op.alpha = (AR && AR.glow || 0.42) * a.alpha;
      if (a.tint) { g.globalAlpha = 0.5; drawGhost(g, a.def, a.who, a.clip, frameOf(a), a.flip, a.tint, 0, a.x - ox, a.y); g.globalAlpha = 1; }
      else if (m) R.Art.fighter(g, a.who, a.mclip, mt < m.total ? R.Art.frameAt(m, mt) : m.loop ? R.Art.frameAt(m, mt % m.total) : m.n - 1, a.x - ox + Math.round(Math.sin(st.clock * 3) * 0.7), a.y, op);
      else R.Art.fighter(g, a.who, a.clip, frameOf(a), a.x - ox + Math.round(Math.sin(st.clock * 3) * 0.7), a.y, op);
      g.restore();
    }
    var ox = 0;

    function drawFx(g, fy) {
      var k, q, u, p, c, s, fr, tl, th, lc = -1, r, y, j, s0, s1, H;
      for (k = 0; k < DN; k++) if (dt_[k] < 0.36) {                          // dust: three steps of a dissolving puff
        u = dt_[k] / 0.36; r = (ds[k] ? 4 : 3) + Math.round(u * 3); j = Math.round(dx_[k] - ox); y = Math.round(fy + dy_[k] - r - u * 4);
        if (QUIET) continue;
        g.fillStyle = hex(WET ? 7 : st.act === 3 ? 5 : u < 0.4 ? 13 : 14);
        for (y = Math.round(fy + dy_[k]) - 1, H = Math.round(r * (1 - u * 0.4)), c = 0; c < H; c++) {
          s = r - Math.round(c * c / H); for (p = -s + (c & 1); p < s; p += u < 0.3 && c < H - 1 ? 2 : 3) g.fillRect(j + p, y - c - Math.round(u * 5), u < 0.3 ? 2 : 1, 1);
        }
      }
      for (k = 0; k < RN; k++) { q = rg[k]; if (q.t >= q.life) continue;
        u = q.t / q.life; u = 1 - (1 - u) * (1 - u); r = 3 + q.r * u; th = Math.max(1, q.th * (1 - u)); H = Math.ceil(r * q.sy);
        g.fillStyle = hex(q.col); c = Math.round(q.x - ox); p = Math.round(fy + q.y);
        for (y = -H; y <= H; y++) {
          j = y / q.sy; if (j * j > r * r) continue; s1 = Math.sqrt(r * r - j * j); s = r - th; s0 = j * j < s * s ? Math.sqrt(s * s - j * j) : 0;
          if (u > 0.4 && ((y + k) & 1)) continue;
          if (s0 <= 0) g.fillRect(Math.round(c - s1), p + y, Math.round(s1 * 2), 1);
          else { j = Math.max(1, Math.round(s1 - s0)); g.fillRect(Math.round(c - s1), p + y, j, 1); g.fillRect(Math.round(c + s1) - j, p + y, j, 1); }
        }
      }
      for (k = 0; k < SN; k++) { q = sl[k]; if (q.t >= q.life) continue;
        u = q.t / q.life; c = Math.cos(q.ang); s = Math.sin(q.ang);
        fr = q.ang + q.sw * PI * (-0.5 + Math.min(1, 0.45 + u * 2.2)); tl = q.ang + q.sw * PI * (-0.5 + Math.max(0, (u - 0.4) * 1.3));
        th = q.th * (u < 0.45 ? 1 : 1 - (u - 0.45) * 1.4);
        g.fillStyle = hex(q.c1); lune(g, q.x - ox, Math.round(fy + q.y), q.r, c, s, th, q.sy, Math.sin(fr) * q.sw, -Math.cos(fr) * q.sw, -Math.sin(tl) * q.sw, Math.cos(tl) * q.sw);
        if (u < 0.8) { g.fillStyle = hex(q.c0); lune(g, q.x - ox + c, Math.round(fy + q.y + s), q.r - 1, c, s, th * 0.55, q.sy, Math.sin(fr) * q.sw, -Math.cos(fr) * q.sw, -Math.sin(tl) * q.sw, Math.cos(tl) * q.sw); }
      }
      for (k = 0; k < LN; k++) { q = ln[k]; if (q.t >= q.life) continue;
        u = q.t / q.life; s0 = u < 0.5 ? 0 : (u - 0.5) * 1.6; s1 = q.life > 0.3 ? 1 : Math.min(1, 0.6 + u * 4);
        g.fillStyle = hex(q.c1); stroke(g, q.x0 - ox, fy + q.y0, q.x1 - ox, fy + q.y1, q.th * (1 - u * 0.6) + (q.th > 1 ? 2 : 0), s0, s1);
        if (q.th > 1) { g.fillStyle = hex(q.c0); stroke(g, q.x0 - ox, fy + q.y0, q.x1 - ox, fy + q.y1, q.th * (1 - u), s0, s1); }
      }
      for (k = 0; k < KN; k++) if (kl[k] > 0) {
        if (kc[k] !== lc) { lc = kc[k]; g.fillStyle = hex(lc); }
        c = kx[k] - ox; s = fy + ky[k]; j = Math.max(Math.abs(kvx[k]), Math.abs(kvy[k])) * 0.03; if (j > 6) j = 6;
        p = Math.max(Math.abs(kvx[k]), Math.abs(kvy[k])) || 1;
        for (u = 0; u <= j; u++) g.fillRect(Math.round(c - kvx[k] / p * u), Math.round(s - kvy[k] / p * u), 1, 1);
      }
      for (k = 0; k < TN; k++) { q = pr[k]; if (!q.on) continue; c = Math.round(q.x - ox); s = Math.round(fy + q.y);
        if (q.kind === 'sword') {
          g.fillStyle = hex(q.col); for (u = 2; u < 21; u++) g.fillRect(Math.round(c - Math.cos(q.a) * (u - (q.stuck ? 2 : 10))), Math.round(s - Math.sin(q.a) * (u - (q.stuck ? 2 : 10))), 1, 1);
          g.fillStyle = hex(25); for (u = 21; u < 25; u++) g.fillRect(Math.round(c - Math.cos(q.a) * (u - (q.stuck ? 2 : 10))) - (u === 21 ? 1 : 0), Math.round(s - Math.sin(q.a) * (u - (q.stuck ? 2 : 10))), u === 21 ? 3 : 1, 1);
        } else g.drawImage(maskCv, c - 4, s - 10);
      }
    }

    function fallbackArena(g, h, fy, act) {
      var k, x, c = act === 1 ? 3 : act === 2 ? 26 : act === 3 ? 1 : 2;
      g.fillStyle = hex(act === 3 ? 1 : 2); g.fillRect(0, 0, W, h);
      if (act === 4) { g.fillStyle = hex(9); for (k = -34; k <= 34; k++) { x = Math.round(Math.sqrt(1160 - k * k)); g.fillRect(90 - x - Math.round(ox * 0.1), fy - 46 + k, x * 2, 1); } }
      else { g.fillStyle = hex(c); for (k = 0; k < 9; k++) { x = k * 44 - 88 - Math.round(ox * 0.5); if (x > -20 && x < W) g.fillRect(x, 0, 12, fy); } }
      g.fillStyle = hex(act === 4 ? 26 : 3); g.fillRect(0, fy, W, h - fy); g.fillStyle = hex(act === 4 ? 27 : 5); g.fillRect(0, fy, W, 1);
      for (k = 0; k < 14; k++) { x = k * 34 - 140 - Math.round(ox); if (x > -20 && x < W) g.fillRect(x, fy + 8 + (k % 3) * 6, 14, 1); }
    }
    function view() {                          // integer camera: whole source pixels, both fighters kept on screen
      var z = clamp(cam.zt + cam.punch, 1, 1.6), sw = Math.round(W / z / 2) * 2, x = cam.foc, lo, hi, m = 24;
      if (Math.abs(cam.roll) > 0.6 && sw > 168) sw = 168;
      if (!P.free && !V.free && !P.hidden && !V.hidden) {
        sw = Math.max(sw, Math.min(W, Math.ceil((Math.abs(P.x - V.x) + 30) / 2) * 2));      // never crop a fighter while the zoom catches up
        lo = Math.max(P.x, V.x) + m - sw / 2; hi = Math.min(P.x, V.x) - m + sw / 2;
        if (lo > hi) x = (lo + hi) / 2; else x = clamp(x, lo, hi);
      }
      VW.sw = sw; VW.x = Math.round(clamp(x + cam.kx, X0 + sw / 2, X1 - sw / 2) - sw / 2);
    }
    var VW = { sw: W, x: 0 };

    st.draw = function (g) {
      var A = o.getArena ? o.getArena() : E.lay && { y: E.lay.arenaY, h: E.lay.arenaH }, h = A.h | 0, fy = Math.round((o.getFloorY ? o.getFloorY() : A.y + h - 32) - A.y);
      var k, q, still = !moved && !E.paused, sw, sh, sx, sy, u, top, n, first, second;
      if (still) frozenN++;
      moved = false;
      if (cv.height !== h) { cv.height = h; wg.imageSmoothingEnabled = false; }
      view(); sw = VW.sw; sh = Math.min(h, Math.round(h * sw / W));
      sx = Math.round((W - sw) / 2); ox = VW.x - sx;                          // the world is drawn 180 wide around the view
      if (ox < X0) { sx += ox - X0; ox = X0; } if (ox > X1 - W) { sx += ox - X1 + W; ox = X1 - W; }
      acam.x = ox; aopt.floorY = fy; aopt.bottom = h; aopt.souls = st.opts.souls || 0; aopt.held = st.opts.held || null; aopt.k = st.opts.k || 0; aopt.flash = st.opts.flash || 0;
      first = st.top === 'r' ? P : V; second = first === P ? V : P;
      if (sil.mode === 1 && frozenN < 8) {                                                     // impact frame: two bodies and a blade, nothing else
        wg.fillStyle = hex(sil.bg); wg.fillRect(0, 0, W, h);
        if (!first.hidden) drawGhost(wg, first.def, first.who, first.clip, frameOf(first), first.flip, sil.b, 0, first.x - ox + (first.hurt > 0 ? (frozenN >> 1 & 1) * 2 - 1 : 0), fy + first.y);
        if (!second.hidden) drawGhost(wg, second.def, second.who, second.clip, frameOf(second), second.flip, sil.a, 0, second.x - ox, fy + second.y);
        wg.fillStyle = hex(sil.a); wg.fillRect(0, fy, W, 1);
        drawFx(wg, fy);
      } else {
        if (AR) { AO = AR.o; AO.floorY = fy; AO.top = 0; AO.bottom = h; if (AR.back) AR.back(wg, st.clock, acam, AO); else fallbackArena(wg, h, fy, st.act); } else if (R.Art.arena7) R.Art.arena7(wg, st.act, st.clock, acam, aopt); else fallbackArena(wg, h, fy, st.act);
        if (dark > 0.02) { wg.globalAlpha = Math.round(dark * 4) / 4 * 0.85; wg.fillStyle = hex(1); wg.fillRect(0, 0, W, h); wg.globalAlpha = 1; }
        for (k = 0; k < CN; k++) { q = cr[k]; if (q.t < 14) { u = Math.round(q.x - ox); n = q.t > 10 ? q.w >> 1 : q.w; wg.fillStyle = hex(1); wg.fillRect(u, fy + 2, n, 1); wg.fillRect(u + 3 * q.d, fy + 3, n >> 1, 1); if (q.t < 0.5) { wg.fillStyle = hex(20); wg.fillRect(u, fy + 1, n, 1); } } }
        if (AR ? AR.mirror : st.act === 4) { mirrorOf(wg, first, fy); mirrorOf(wg, second, fy); }
        else { drawShadow(wg, V, fy); drawShadow(wg, P, fy); }
        for (k = 0; k < GN; k++) { q = gh[k]; if (q.life > 0) drawGhost(wg, q.def, q.who, q.clip, q.f, q.flip, q.col, q.life > q.l0 * 0.5 ? 1 : 2, q.x - ox, fy + q.y); }
        if (sil.mode === 2) {                                                   // black cut-outs over the real sky
          cutout(wg, first, fy); cutout(wg, second, fy);
        } else { drawActor(wg, first, fy, still); drawActor(wg, second, fy, still); }
        drawFx(wg, fy);
        wg.save(); wg.translate(-ox, fy); st.fx.draw(wg); wg.restore();
        if (AR) { if (AR.front) AR.front(wg, st.clock, acam, AO); } else if (R.Art.arena7fg) R.Art.arena7fg(wg, st.act, st.clock, acam, aopt);
      }
      if (black > 0) { wg.globalAlpha = Math.round(black * 5) / 5; wg.fillStyle = hex(1); wg.fillRect(0, 0, W, h); wg.globalAlpha = 1; }
      // the floor keeps its height on screen at any zoom; a leap pulls the view up with it
      top = Math.min(P.hidden ? 0 : P.y, V.hidden ? 0 : V.y);
      sy = Math.round(fy - fy * sh / h); if (fy + top - 62 < sy) sy = Math.max(0, Math.round(fy + top - 62));
      sy = clamp(sy + Math.round(cam.ky), 0, h - sh);
      if (cam.sh > 0) { n = Math.ceil(cam.sh); sx += ((Math.random() * (2 * n + 1)) | 0) - n; sy = clamp(sy + ((Math.random() * (2 * n + 1)) | 0) - n, 0, h - sh); }
      sx = clamp(sx, 0, W - sw);
      g.imageSmoothingEnabled = false;
      n = Math.round(cam.roll);
      if (st.flipY) { g.save(); g.translate(0, A.y * 2 + h); g.scale(1, -1); }
      if (!n) g.drawImage(cv, sx, sy, sw, sh, 0, A.y, W, h);
      else {                                                                    // a dutch tilt in whole-pixel steps: no rotated pixels
        for (k = 0; k < 12; k++) {
          u = Math.round(n * (k - 5.5) / 5.5);
          g.drawImage(cv, sx + sw * k / 12, clamp(sy + u, 0, h - sh), sw / 12, sh, k * 15, A.y, 15, h);
        }
      }
      if (st.flipY) g.restore();
      VW.sx = VW.x - (Math.round((W - sw) / 2)) + sx; VW.sy = sy; VW.sh = sh; VW.fy = fy; VW.ay = A.y; VW.h = h; VW.ex = ox + sx;
    };
    st.screenX = function (a) { return clamp(Math.round((a.x - (VW.ex || 0)) * W / VW.sw), 8, W - 8); };
    st.headY = function (a) { if (st.flipY && VW.h) return clamp(Math.round(VW.ay + VW.h - (VW.fy + a.y - 52 - VW.sy) * VW.h / VW.sh) - 14, VW.ay + 18, VW.ay + VW.h - 40); return VW.h ? clamp(Math.round(VW.ay + (VW.fy + a.y - 52 - VW.sy) * VW.h / VW.sh), VW.ay + 4, VW.ay + VW.h - 40) : 90; };

    // ---------------------------------------------------------------- shared phrases
    function foe(a) { return a === P ? V : P; }
    function face(a, x) { a.flip = (x === undefined ? foe(a).x : x) < a.x; }
    function reset() {
      var k, a;
      for (k = 0; k < 2; k++) { a = k ? P : V; a.hidden = false; a.alpha = 1; a.tint = 0; a.free = false; a.skid = 0; a.land = '';
        if (a.y !== 0 && (a.my1 !== 0 || a.yt >= a.yd)) lift(a, 0, 0.1, eIn); }
      E.timeScale = 1; cam.hold = null; cam.fast = 6; cam.zf = 0; darkT = 0; black = 0;
    }
    function blink(a, x, col) {                // gone from here, there
      ghost(a, col || a.tcol, 0.3); line(a.x, a.y - 46, a.x, a.y - 2, 3, 0.1, a.tcol, 30);
      if (QUIET) ring(a.x, 3, 22, 0.22, 0.6, 28, 2); else burst('ash', a.x, a.y - 22, 4, -PI / 2, 6, 1.2);
      halt(a); a.x = a.px = edge(x); a.y = 0; a.airborne = false; a.hidden = false; a.gAcc = 0;
    }
    function vanish(a) { ghost(a, a.tcol, 0.3); if (QUIET) ring(a.x, 3, 22, 0.22, 0.6, 28, 2); else burst('ash', a.x, a.y - 22, 6, -PI / 2, 6, 1.2); a.hidden = true; halt(a); a.y = 0; a.airborne = false; sfx('whoosh_f', 1.2, 0.7); }
    function bl(a) { return a.who === 'rival' || a.who === 'rival2' ? -20 : -13; }        // the height of the blade in a thrust
    function* slowmo(s, real) { E.timeScale = s; yield real * s; E.timeScale = 1; }
    function arc(a, up, r, big) {              // the crescent of a's current swing
      var d = a.flip ? -1 : 1;
      slash(a.x + d * 5, a.y - (up ? 26 : 24), r || 27, up ? (d > 0 ? -0.55 : PI + 0.55) : (d > 0 ? 0.25 : PI - 0.25), up ? -d : d, 0, 1, big);
      sfx(big ? 'cut_big' : 'whoosh_s', big ? 1 : 1.05, 0.7);
    }
    // two blades meet: at the midpoint, at sword height
    function tink(c, n, big, y) {
      var x = (P.x + V.x) / 2, yy = y === undefined ? (P.y + V.y) / 2 - 28 : y;
      if (big) { if (big >= 1) ring(x, yy, 15 + 9 * big, 1, 0.16, 22, 3); E.hitStop(0.05 + 0.03 * big); kick(0, 2 * big, rnd(-2, 2) * big); punch(0.08 * big); shake(1.5 * big); }
      else E.hitStop(0.022);
      spark(x, yy, n, -PI / 2, PI * 1.7, 230, 23, st.act === 4 ? 28 : 21);
      line(x - 13, yy, x + 13, yy, 3, 0.07, 22); line(x, yy - 11, x, yy + 11, 3, 0.07, 22);
      sfx('parry', rnd(0.92, 1.12), big ? 1 : 0.7);
    }
    // the blow that counts. how: skid | launch | slam | break | drop
    function blow(c, how, kx_, h, dir) {
      var L = c.L, Wn = c.W, d = dir || sgn(L.x - Wn.x), pw = c.pow, stop = c.fatal ? 0.24 : 0.045 + 0.05 * pw, y = L.y - 22, room;
      if (c.done) return;
      c.done = true; c.d = d;
      L.white = 30; L.hurt = 0.09; st.top = Wn === P ? 'p' : 'r'; L.flip = d > 0;
      if (c.o.hit) c.o.hit();
      E.hitStop(Math.min(0.26, stop));
      kick(d * (3 + 4 * pw), how === 'slam' ? 5 : 0, d * (pw > 0.9 ? 2 + pw * 1.5 : 0)); punch(0.05 + 0.07 * pw); shake(pw * 1.8);
      if (pw >= 1.3 || c.fatal) impact(QUIET ? 2 : 1, 1, Wn === P ? 10 : (V.who === 'rival2' ? 31 : 19), Wn === P ? 18 : 7);
      if (c.dmg > 0) { blood(L.x, y, 5 + Math.round(pw * 6), d > 0 ? -0.35 : PI + 0.35); sfx(c.fatal ? 'final_blow' : 'hit', pw > 1.2 ? 0.75 : 1); }
      else { spark(L.x - d * 10, y - 4, 8, d > 0 ? 0 : PI, 2, 170, 9, 8); sfx('clang', 0.8, 0.8); }
      spark(L.x - d * 4, y, 6 + Math.round(pw * 6), d > 0 ? -0.2 : PI + 0.2, 1.1, 260 + pw * 60, 23, curCol);
      if (c.broke) { burst('shard', L.x - d * 8, y, 12, d > 0 ? -0.4 : PI + 0.4, 1.8, 1.2); ring(L.x, y, 26, 1, 0.2, 28, 5); sfx('guard_break'); if (how === 'skid') how = 'break'; }
      kx_ *= 0.75 + pw * 0.3; room = d > 0 ? WR - L.x : L.x - WL; if (room < 90) kx_ *= Math.max(0.3, room / 90);
      if (c.fatal && how !== 'slam') how = 'drop';
      halt(L); L.trail = 0.2;
      if (how === 'skid') { play(L, 'hit', 0.34, 1, 2); go(L, L.x + d * kx_, 0.36, eOut); L.skid = 0.4; }
      else if (how === 'break') { play(L, 'stagger'); go(L, L.x + d * kx_, 0.42, eOut); L.skid = 0.4; }
      else if (how === 'launch') { play(L, 'launch', 0.3); hop(L, L.x + d * kx_, h || 24, 0.36); L.land = 'tumble'; }
      else if (how === 'slam') {
        play(L, 'tumble', 0.3); L.y = 0; ring(L.x, 0, 48, 0.24, 0.34, WET ? 28 : 11, 5); scar(L.x - 14, 28, d); shake(3 + pw); puff(L.x - 12, -90, true); puff(L.x + 12, 90, true);
        hop(L, L.x + d * kx_, 13, 0.3); L.land = c.fatal ? 'kneel' : 'land';
      } else { play(L, 'kneel', 0.4); go(L, L.x + d * Math.min(16, kx_), 0.4, eOut); }
      if (L.y < 0 && how !== 'launch' && how !== 'slam') lift(L, 0, 0.16, eIn);
      if (c.fatal) c.slow = true;
    }
    // follow-through: the winner's weight carries on, the loser finds his feet
    function* settle(c, t) {
      var W1 = c.W, L = c.L;
      cam.hold = null;
      if (c.slow) yield* slowmo(0.28, 0.42);
      yield t;
      if (c.fatal) return;
      if (!c.quick) {
        if (W1.y === 0) face(W1);
        if (L.y === 0 && !c.broke) { face(L); play(L, L.down ? 'rise' : 'land', 0.12); }
      }
    }
    function dashTo(a, x, t, e) { play(a, 'dash', 0); a.trail = t + 0.06; face(a, x); go(a, x, t, e || eDash); sfx('dash', 1, 0.8); }
    function skidBack(a, d, dist, t) { play(a, 'skid'); a.flip = d > 0; go(a, a.x + d * dist, t || 0.34, eOut); a.skid = 0.36; a.trail = 0.1; }

    // ---------------------------------------------------------------- the repertoire
    // c: { W winner, L loser, d side of L seen from W, pow, dmg, fatal, broke, quick, o }. Clashes: W = player, L = Rival.
    var REP = { S: [], G: [], F: [], SS: [], GG: [], FF: [] }, tick = 0;
    function add(cell, id, acts, who, flags, lo, hi, fn) { REP[cell].push({ id: id, acts: acts, who: who, heavy: flags.indexOf('h') >= 0, quick: flags.indexOf('q') >= 0, lo: lo, hi: hi, fn: fn, used: -9, key: cell }); }

    // -- Strike catches the Feint: he slips in low, and is cut out of it
    add('S', 'catch', '123', 'x', 'q', 0, 110, function* (c, A, L, d) {
      play(A, 'tell_S', 0.12, 1, 3); go(A, A.x - d * 9, 0.16, eOut);
      dashTo(L, A.x + d * 26, 0.24, eIn); yield 0.15;
      cut(A, 'strike', 0.09); go(A, L.mx1 - d * (HIT - 2), 0.09, eIn); yield 0.09;
      arc(A, 0, 28, 1); blow(c, 'skid', 46); go(A, A.x + d * 9, 0.2, eOut); yield* settle(c, 0.3);
    });
    add('S', 'pass', '1234', 'x', 'q', 60, 200, function* (c, A, L, d) {
      var x1 = L.x - d * 16;
      play(A, 'tell_F', 0.12, 1, 3); go(A, A.x - d * 6, 0.12); play(L, 'feint', 0.3, 0, 4); go(L, x1, 0.2); yield 0.13;
      cut(A, 'slash2', 0.07); A.trail = 0.3; go(A, x1 + d * 58, 0.18, eOut); yield 0.07;
      line(x1 - d * 46, -20, x1 + d * 54, -27, 4, 0.2); sfx('whoosh_s', 1.2); E.hitStop(0.03); yield 0.13;
      halt(L); blow(c, 'skid', 12, 0, d); A.skid = 0.2; yield 0.18; face(A); play(A, 'land', 0.16); yield* settle(c, 0.12);
    });
    add('S', 'leapcut', '12', 'x', 'h', 62, 200, function* (c, A, L, d) {
      var x1 = L.x - d * 18;
      play(A, 'land', 0.09); yield 0.08; play(A, 'leap', 0.16); A.trail = 0.4; hop(A, x1 - d * 24, 58, 0.36); puff(A.x, -d * 60, true); sfx('whoosh_f', 0.7);
      play(L, 'dash'); go(L, x1, 0.34, eIO); yield 0.16; play(A, 'air'); yield 0.1; cut(A, 'strike', 0.09); yield 0.1;
      slash(A.x + d * 6, -30, 32, d > 0 ? 0.5 : PI - 0.5, d, 8, 1, 1); blow(c, 'slam', 38); yield* settle(c, 0.36);
    });
    add('S', 'juggle', '123', 'x', 'h', 0, 150, function* (c, A, L, d) {
      play(L, 'feint', 0.24, 0, 4); go(L, A.x + d * 50, 0.16, eIn); play(A, 'tell_F', 0.1, 1, 3); yield 0.1;
      cut(A, 'slash2', 0.07); A.trail = 0.2; go(A, A.x + d * 20, 0.09); yield 0.07;
      arc(A, 1, 30, 0); spark(L.x, -24, 8, -PI / 2, 0.9, 260); E.hitStop(0.05); kick(0, -4, 0); L.white = 30; sfx('hit', 1.2, 0.7);
      play(L, 'launch', 0.24); go(L, L.x + d * 14, 0.3); lift(L, -58, 0.24); yield 0.07;
      play(A, 'leap', 0.1); A.trail = 0.3; go(A, L.mx1 - d * 20, 0.2); lift(A, -70, 0.19); yield 0.13; cut(A, 'strike', 0.09); yield 0.09;
      slash(A.x + d * 8, A.y - 20, 31, d > 0 ? 0.9 : PI - 0.9, d, 8, 1, 1); line(L.x, L.y - 20, L.x + d * 8, 0, 3, 0.1); L.y = 0; blow(c, 'slam', 34); lift(A, 0, 0.2, eIn); A.land = 'land'; yield* settle(c, 0.36);
    });
    add('S', 'unseen', '134', 'x', 'q', 0, 200, function* (c, A, L, d) {        // he appears behind; the cut is already there
      play(L, 'feint', 0.16, 0, 2); go(L, L.x - d * 20, 0.12); play(A, 'tell_G', 0.14, 0, 2); yield 0.12;
      vanish(L); yield 0.13; blink(L, A.x - d * 40); play(L, 'thrust', 0.2); face(L); L.trail = 0.1; go(L, A.x - d * 31, 0.1); yield 0.05;
      A.flip = !A.flip; cut(A, 'slash2', 0.05); yield 0.05; arc(A, 0, 30, 1); blow(c, 'skid', 52, 0, -d); yield* settle(c, 0.32);
    });
    add('S', 'air', '2', 'x', '', 50, 200, function* (c, A, L, d) {
      var m = (A.x + L.x) / 2;
      play(L, 'leap', 0.14); L.trail = 0.3; go(L, m + d * 15, 0.24, eOut); lift(L, -46, 0.24); yield 0.06;
      play(A, 'leap', 0.12); A.trail = 0.3; puff(A.x, -d * 60, true); go(A, m - d * 15, 0.22, eOut); lift(A, -54, 0.22); yield 0.12; play(L, 'thrust', 0.2); cut(A, 'spin', 0.1); yield 0.1;
      arc(A, 0, 32, 1); blow(c, 'launch', 58, 8); play(A, 'fall'); hop(A, A.x - d * 6, 4, 0.26); A.land = 'land'; yield* settle(c, 0.4);
    });
    add('S', 'three', '1', 'x', 'h', 0, 120, function* (c, A, L, d) {           // two he slips, the third he does not
      var k;
      for (k = 0; k < 2; k++) {
        cut(A, k ? 'slash2' : 'strike', 0.11); A.trail = 0.12; go(A, L.x - d * 40, 0.12, eIn); yield 0.08; play(L, 'dash'); L.trail = 0.16; hop(L, L.x + d * 24, 6, 0.16); yield 0.03; arc(A, k, 26, 0); yield 0.1;
      }
      dashTo(L, A.x + d * 32, 0.12, eIn); yield 0.05; cut(A, 'strike', 0.07); go(A, A.x + d * 5, 0.07); yield 0.07; arc(A, 0, 32, 1); blow(c, 'launch', 48, 18); yield* settle(c, 0.36);
    });
    add('S', 'bait', '123', 'x', 'q', 0, 120, function* (c, A, L, d) {          // a step out of reach, and all the way back in
      play(A, 'dash', 0.1); A.trail = 0.1; hop(A, A.x - d * 26, 9, 0.17); play(L, 'feint', 0.24, 1, 5); L.trail = 0.18; go(L, A.x + d * 16, 0.19, eIn); yield 0.19;
      A.land = ''; cut(A, 'strike', 0.09); A.trail = 0.14; go(A, L.x - d * HIT, 0.09, eIn); yield 0.09; arc(A, 0, 30, 1); blow(c, 'launch', 44, 16); yield* settle(c, 0.34);
    });
    add('S', 'dive', '2', 'x', 'h', 0, 200, function* (c, A, L, d) {            // off the parapet and back down the wind
      play(A, 'leap', 0.12); A.trail = 0.6; go(A, A.x - d * 40, 0.2, eOut); lift(A, -70, 0.2); play(L, 'dash'); go(L, L.x - d * 30, 0.34, eIO); yield 0.2;
      puff(A.x - d * 6, 0, true, -66); sfx('step', 1.3); play(A, 'air', 0.05); yield 0.06; cut(A, 'thrust', 0.12); face(A); go(A, L.mx1 - d * 14, 0.13, eIn); lift(A, 0, 0.13, eIn); yield 0.13;
      A.airborne = false; line(A.x - d * 60, -78, L.x + d * 10, -6, 5, 0.18); blow(c, 'slam', 46); go(A, A.x + d * 26, 0.26, eOut); A.skid = 0.3; yield* settle(c, 0.36);
    });
    add('S', 'offstage', '3', 'r', 'h', 0, 300, function* (c, A, L, d) {        // the cuts come from outside the picture
      var k, s = 1;
      play(L, 'feint', 0.2, 0, 4); go(L, L.x - d * 14, 0.14); vanish(A); darkT = 0.7; yield 0.15;
      for (k = 0; k < 3; k++) {
        s = -s; line(L.x - s * 120, -44 + k * 9, L.x + s * 120, -14 + k * 5, 3, 0.13); sfx('whoosh_s', 1 + k * 0.12); play(L, 'hit', 0.1, 1, 2); L.flip = s < 0; go(L, L.x + s * 7, 0.09); spark(L.x, -24, 4, s > 0 ? 0 : PI, 0.8, 200); E.hitStop(0.02); yield 0.09;
      }
      darkT = 0; A.x = A.px = L.x - s * 110; A.hidden = false; cut(A, 'strike', 0.1); face(A); A.trail = 0.16; go(A, L.x - s * HIT, 0.1, eIn); yield 0.1; arc(A, 0, 36, 1); blow(c, 'launch', 46, 22, s); yield* settle(c, 0.34);
    });
    add('S', 'outofdark', '3', 'p', '', 0, 300, function* (c, A, L, d) {        // he rushes from the dark, into the blade
      var s = Math.random() < 0.5 ? 1 : -1;
      play(L, 'feint', 0.16, 0, 2); vanish(L); darkT = 0.6; play(A, 'tell_S', 0.16, 0, 3); yield 0.2;
      L.x = L.px = A.x + s * 120; L.hidden = false; L.free = true; play(L, 'dash'); face(L); L.trail = 0.3; go(L, A.x + s * 28, 0.15, eIn); A.flip = s < 0; yield 0.07; cut(A, 'strike', 0.08); yield 0.08;
      darkT = 0; L.free = false; arc(A, 0, 34, 1); blow(c, 'launch', 60, 20, s); yield* settle(c, 0.34);
    });
    add('S', 'horizon', '4', 'x', 'h', 0, 300, function* (c, A, L, d) {        // one cut, from one shore to the other
      var m = (A.x + L.x) / 2;
      cam.hold = m; cam.zf = 1; play(A, 'tell_S', 0.16, 0, 3); play(L, 'tell_S', 0.16, 0, 3); go(A, m - d * 54, 0.2); go(L, m + d * 54, 0.2); yield 0.26;
      cut(A, 'slash2', 0.05); cut(L, 'slash2', 0.05); A.trail = L.trail = 0.16; go(A, m + d * 34, 0.12, eOut); go(L, m - d * 34, 0.12, eOut); yield 0.05;
      line(m - d * 230, -24, m + d * 230, -24, 5, 0.42, 28); impact(2, 1, 1, 1); sil.t = 14; sfx('whoosh_s', 0.6); yield 0.36;
      face(A, A.x + d); L.trail = 0; blow(c, 'drop', 12, 0, -d); L.flip = d > 0; ring(L.x, 3, 60, 0.2, 0.9, 10, 2); yield* settle(c, 0.24);
    });
    add('S', 'moonfall', '4', 'x', '', 0, 300, function* (c, A, L, d) {        // a slow leap across the moon
      play(A, 'leap', 0.2); ring(A.x, 3, 26, 0.22, 0.6, 28, 2); hop(A, L.x - d * 40, 64, 0.5); play(L, 'tell_F', 0.3, 0, 3); go(L, L.x - d * 12, 0.44, eIO); yield 0.2; play(A, 'air'); yield 0.2; cut(A, 'strike', 0.1); yield 0.1;
      slash(A.x + d * 8, -32, 40, d > 0 ? 0.4 : PI - 0.4, d, 9, 1, 1); blow(c, 'skid', 40); yield* settle(c, 0.34);
    });

    // -- Guard turns the Strike: steel, a held instant, the answer
    function* rush(c, A, L, d, t, name) { cut(L, name || 'strike', t); L.trail = t; go(L, A.x + d * CLD, t, eIn); play(A, 'guard', t, 0, 1); yield t; }
    add('G', 'riposte', '1234', 'x', 'q', 0, 150, function* (c, A, L, d) {
      yield* rush(c, A, L, d, 0.18); play(A, 'parry', 0.12); arc(L, 0, 25, 0); tink(c, 12, 1); play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 9, 0.14); go(A, A.x - d * 4, 0.08); yield 0.13;
      cut(A, 'thrust', 0.07); A.trail = 0.12; go(A, L.mx1 - d * 26, 0.08, eIn); yield 0.08; line(A.x, bl(A), L.x + d * 22, bl(A) - 1, 2, 0.12); blow(c, 'skid', 48); yield* settle(c, 0.3);
    });
    add('G', 'past', '12', 'x', '', 0, 150, function* (c, A, L, d) {            // his own weight takes him by
      yield* rush(c, A, L, d, 0.18); play(A, 'parry', 0.1); tink(c, 9, 0.6); L.trail = 0.2; go(L, A.x - d * 34, 0.18, eOut); go(A, A.x + d * 8, 0.14); yield 0.11;
      play(L, 'stagger', 0.2, 0, 2); cut(A, 'slash2', 0.08); A.flip = d > 0; yield 0.08; arc(A, 0, 30, 1); blow(c, 'launch', 44, 14, -d); yield* settle(c, 0.34);
    });
    add('G', 'flurry', '123', 'x', 'h', 0, 150, function* (c, A, L, d) {        // three, turned aside one after another
      var k;
      yield* rush(c, A, L, d, 0.16);
      for (k = 0; k < 3; k++) {
        play(A, k === 1 ? 'guard' : 'parry', 0.1, k === 1 ? 1 : 0, 2); arc(L, k & 1, 24, 0); tink(c, 5 + k * 3, k === 2 ? 1 : 0, -22 - k * 6); go(A, A.x - d * 7, 0.09); 
        if (k < 2) { yield 0.02; cut(L, k ? 'strike' : 'slash2', 0.09); go(L, L.x - d * 7, 0.09); yield 0.09; }
      }
      play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 8, 0.1); yield 0.12; cut(A, 'strike', 0.07); A.trail = 0.1; go(A, L.x - d * HIT, 0.07); yield 0.07; arc(A, 0, 32, 1); blow(c, 'launch', 50, 18); yield* settle(c, 0.32);
    });
    add('G', 'catchfall', '2', 'x', 'h', 0, 220, function* (c, A, L, d) {       // caught overhead, and thrown on over
      play(L, 'leap', 0.12); L.trail = 0.4; hop(L, A.x + d * 24, 52, 0.32, -20); play(A, 'guard', 0.2, 0, 1); yield 0.2; cut(L, 'strike', 0.12); yield 0.12;
      play(A, 'parry', 0.1); tink(c, 14, 1.2, -44); ring(A.x, 0, 40, 0.24, 0.3, 28, 4); scar(A.x - 12, 24, d); puff(A.x - 10, -70, true); puff(A.x + 10, 70, true); yield 0.13;
      play(L, 'launch', 0.3); hop(L, A.x - d * 46, 34, 0.26); L.trail = 0.3; cut(A, 'slash2', 0.12); yield 0.13; A.flip = d > 0; arc(A, 1, 32, 1); c.done = false; blow(c, 'launch', 40, 10, -d); yield* settle(c, 0.36);
    });
    add('G', 'boot', '12', 'x', '', 0, 150, function* (c, A, L, d) {
      yield* rush(c, A, L, d, 0.18); play(A, 'parry', 0.1); tink(c, 12, 1); play(L, 'stagger', 0.16, 0, 1); yield 0.11;
      play(A, 'dash', 0.08); go(A, L.x - d * 24, 0.07, eIn); yield 0.07; ring(L.x - d * 6, -20, 24, 1, 0.18, 11, 4); blow(c, 'launch', 84, 16); L.skid = 0.5; go(A, A.x - d * 6, 0.2); yield* settle(c, 0.4);
    });
    add('G', 'pivot', '1', 'x', 'h', 0, 150, function* (c, A, L, d) {           // locked, they turn around the crossed blades
      yield* rush(c, A, L, d, 0.18); play(A, 'parry', 0.1); play(L, 'lock'); tink(c, 10, 0.7); yield 0.06;
      var ax = A.x, lx = L.x; go(A, lx, 0.22, eIO); go(L, ax, 0.22, eIO); yield 0.11; spark((ax + lx) / 2, -30, 5, -PI / 2, 2, 160); sfx('clash_g', 1.2); face(A, ax); face(L, lx); yield 0.11;
      play(L, 'stagger', 0.16, 0, 2); cut(A, 'strike', 0.08); yield 0.08; arc(A, 0, 30, 1); blow(c, 'skid', 50, 0, -d); yield* settle(c, 0.32);
    });
    add('G', 'slideblade', '123', 'x', '', 0, 150, function* (c, A, L, d) {     // down the length of his sword
      var k;
      yield* rush(c, A, L, d, 0.17); play(A, 'guard', 0.1, 1, 2); play(L, 'lock'); tink(c, 8, 0.8); go(A, L.x - d * 27, 0.16, eIO);
      for (k = 0; k < 4; k++) { yield 0.04; spark(L.x - d * (20 - k * 3), -34 + k * 4, 4, d > 0 ? PI + 0.6 : -0.6, 0.8, 200); }
      sfx('clash_s', 1.4); cut(A, 'slash2', 0.06); yield 0.06; arc(A, 1, 28, 1); blow(c, 'launch', 36, 32); yield* settle(c, 0.36);
    });
    add('G', 'driven', '23', 'x', 'h', 0, 220, function* (c, A, L, d) {        // driven back the width of the roof, and then not
      yield* rush(c, A, L, d, 0.17); play(A, 'guard', 0.1, 1, 2); play(L, 'lock'); tink(c, 12, 1); L.trail = 0.3; A.skid = 0.4; go(A, A.x - d * 58, 0.32, eOut); go(L, L.x - d * 58, 0.32, eOut);
      yield 0.1; spark((A.x + L.x) / 2, -30, 5, d > 0 ? 0 : PI, 1, 190); yield 0.1; spark((A.x + L.x) / 2, -30, 5, d > 0 ? 0 : PI, 1, 190); yield 0.12;
      play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 8, 0.1); play(A, 'parry', 0.08); sfx('clang', 1.2); yield 0.09; cut(A, 'strike', 0.07); go(A, L.mx1 - d * HIT, 0.07); yield 0.07; arc(A, 0, 34, 1); blow(c, 'launch', 60, 22); yield* settle(c, 0.34);
    });
    add('G', 'blind', '3', 'p', '', 0, 300, function* (c, A, L, d) {           // left, right, then a thrust into nothing
      var k, s = -d;
      play(L, 'strike', 0.16, 0, 1); vanish(L); darkT = 0.7; play(A, 'guard', 0.14, 0, 1); yield 0.14;
      for (k = 0; k < 3; k++) { s = -s; A.flip = s < 0; line(A.x + s * 110, -40 + k * 6, A.x + s * 14, -28, 3, 0.1, 31); play(A, 'parry', 0.1); spark(A.x + s * 18, -30, 8, s > 0 ? PI : 0, 1.8, 220); ring(A.x + s * 18, -30, 18, 1, 0.18, 23, 3); sfx('clang', 1 + k * 0.15, 0.7); go(A, A.x - s * 5, 0.08); E.hitStop(0.025); yield 0.1; }
      s = -s; A.flip = s < 0; cut(A, 'thrust', 0.08); go(A, A.x + s * 16, 0.08); L.x = L.px = A.x + s * 52; yield 0.08;
      L.hidden = false; darkT = 0; line(A.x, bl(A), A.x + s * 60, bl(A) - 1, 3, 0.14); blow(c, 'launch', 40, 16, s); yield* settle(c, 0.34);
    });
    add('G', 'wrongman', '3', 'r', '', 0, 300, function* (c, A, L, d) {        // you cut a shadow; he is standing where you stood
      yield* rush(c, A, L, d, 0.18); arc(L, 0, 27, 0); ghost(A, 31, 0.3); blink(A, L.x + d * 34); play(A, 'tell_G', 0.1, 1, 3); A.flip = d > 0; spark(L.x - d * 26, -28, 5, -PI / 2, 3, 150, 31, 30); play(L, 'stagger', 0.2, 0, 1); go(L, L.x - d * 10, 0.16); yield 0.16;
      cut(A, 'thrust', 0.08); go(A, L.x + d * 27, 0.08); yield 0.08; line(A.x, bl(A), L.x - d * 24, bl(A) - 1, 3, 0.14); blow(c, 'skid', 50, 0, -d); yield* settle(c, 0.32);
    });
    add('G', 'still', '4', 'x', '', 0, 300, function* (c, A, L, d) {           // one small sound. He has already lost
      var m = A.x;
      cam.hold = m; play(A, 'tell_G', 0.2, 0, 3); play(L, 'tell_S', 0.14, 1, 3); yield 0.16; cut(L, 'strike', 0.1); L.trail = 0.3; go(L, m - d * 52, 0.2, eIO); yield 0.1;
      spark(m + d * 12, -30, 3, -PI / 2, 1.4, 130, 23, 28); ring(m + d * 12, -30, 14, 1, 0.2, 23, 2); sfx('bell', 1.6, 0.6); play(A, 'parry', 0.1); E.hitStop(0.05); yield 0.34;
      line(L.x + d * 26, -30, L.x - d * 22, -16, 2, 0.16, 28); blow(c, 'drop', 12, 0, -d); L.flip = d > 0; ring(L.x, 3, 54, 0.2, 0.8, 28, 2); yield 0.12; face(A); yield* settle(c, 0.18);
    });
    add('G', 'tide', '4', 'x', 'h', 0, 300, function* (c, A, L, d) {           // three slow meetings, each with its own ring on the water
      var k;
      yield* rush(c, A, L, d, 0.22);
      for (k = 0; k < 2; k++) { play(A, 'parry', 0.16); tink(c, 4, 0.5, -26 - k * 8); ring((A.x + L.x) / 2, 3, 40, 0.2, 0.7, 28, 2); go(A, A.x - d * 10, 0.16); yield 0.05; cut(L, 'slash2', 0.13); go(L, L.x - d * 10, 0.13); yield 0.13; }
      play(A, 'parry', 0.12); tink(c, 8, 1.1); play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 8, 0.14); yield 0.14; cut(A, 'slash2', 0.1); go(A, L.x - d * HIT, 0.1); yield 0.1; arc(A, 1, 38, 1); blow(c, 'skid', 46); yield* settle(c, 0.32);
    });

    // -- Feint goes around the Guard: the blade that waited is waiting in the wrong place
    function brace(L, t) { play(L, 'guard', t || 0.14, 0, 1); }
    add('F', 'behind', '134', 'x', 'q', 0, 200, function* (c, A, L, d) {
      brace(L); play(A, 'tell_F', 0.08, 1, 3); yield 0.06; dashTo(A, L.x - d * 30, 0.14, eIn); yield 0.14;
      ghost(A, 30, 0.26, d * 60); blink(A, L.x + d * 34); face(A); play(A, 'tell_F', 0.1, 2, 3); yield 0.12;
      cut(A, 'thrust', 0.07); go(A, L.x + d * 25, 0.07); yield 0.07; line(A.x, bl(A), L.x - d * 26, bl(A) - 1, 2, 0.12); blow(c, 'skid', 48, 0, -d); yield* settle(c, 0.32);
    });
    add('F', 'under', '12', 'x', '', 0, 160, function* (c, A, L, d) {
      brace(L); play(A, 'land', 0.08); yield 0.07; play(A, 'dash'); A.trail = 0.3; A.skid = 0.3; go(A, L.x + d * 32, 0.24, eDash); sfx('whoosh_f'); yield 0.13; spark(L.x, -4, 7, -PI / 2, 2, 150); yield 0.09;
      A.flip = d > 0; cut(A, 'slash2', 0.08); yield 0.08; arc(A, 1, 30, 1); blow(c, 'launch', 40, 30, -d); yield* settle(c, 0.36);
    });
    add('F', 'vault', '123', 'x', '', 0, 160, function* (c, A, L, d) {
      brace(L, 0.2); sfx('leap'); play(A, 'leap', 0.1); A.trail = 0.4; puff(A.x, -d * 50, true); hop(A, L.x + d * 30, 58, 0.36); sfx('whoosh_f', 0.8); yield 0.14; cut(A, 'spin', 0.18); yield 0.19; A.flip = d > 0;
      slash(A.x - d * 4, A.y - 20, 30, d > 0 ? PI - 0.7 : 0.7, -d, 8, 1, 1); blow(c, 'skid', 46, 0, -d); A.land = 'land'; yield* settle(c, 0.36);
    });
    add('F', 'stutter', '123', 'x', 'q', 0, 120, function* (c, A, L, d) {       // the cut that never comes, and the one that does
      play(A, 'tell_S', 0.1, 1, 3); A.trail = 0.1; go(A, L.x - d * 40, 0.13, eOut); brace(L, 0.12); yield 0.15; pose(A, 'strike', 1); sfx('whoosh_s', 1.3, 0.5); yield 0.07;
      play(A, 'dash', 0.06); go(A, L.x - d * 30, 0.08); yield 0.08; cut(A, 'thrust', 0.06); go(A, L.x - d * 24, 0.06); yield 0.06; line(A.x + d * 8, -9, L.x + d * 24, -18, 3, 0.12); blow(c, 'launch', 40, 18); yield* settle(c, 0.32);
    });
    add('F', 'decoy', '1', 'x', '', 0, 200, function* (c, A, L, d) {           // the guard closes on a cloak
      dashTo(A, L.x - d * 38, 0.16, eIn); brace(L, 0.16); yield 0.16; cut(A, 'strike', 0.02); yield 0.02; ghost(A, 18, 0.34); ghost(A, 17, 0.36); blink(A, L.x + d * 38); face(A); play(L, 'parry', 0.12); spark(L.x - d * 20, -28, 5, PI / 2, 3, 100, 18, 17); sfx('clash_f'); play(A, 'tell_S', 0.12, 1, 3); yield 0.17;
      cut(A, 'slash2', 0.07); go(A, L.x + d * HIT, 0.07); yield 0.07; arc(A, 0, 31, 1); blow(c, 'skid', 50, 0, -d); yield* settle(c, 0.32);
    });
    add('F', 'zigzag', '23', 'x', 'h', 0, 220, function* (c, A, L, d) {        // through the guard, and through, and through
      var k, s = d;
      brace(L, 0.12); play(A, 'tell_F', 0.06, 2, 3); yield 0.05;
      for (k = 0; k < 3; k++) {
        A.flip = s < 0; cut(A, k & 1 ? 'strike' : 'slash2', 0.06); A.trail = 0.14; go(A, L.x + s * 46, 0.13, eOut); yield 0.06;
        if (k < 2) { line(L.x - s * 34, -16 - k * 16, L.x + s * 34, -34 + k * 14, 3, 0.12); spark(L.x, -27, 7, s > 0 ? 0 : PI, 1, 230); L.white = 25; play(L, 'guard', 0.1, 1, 2); go(L, L.x + s * 4, 0.06); sfx('clash_s', 1 + k * 0.2, 0.7); E.hitStop(0.02); yield 0.09; }
        s = -s;
      }
      s = -s; line(L.x - s * 60, -26, L.x + s * 60, -24, 5, 0.16); blow(c, 'launch', 34, 24, s); A.skid = 0.2; yield 0.14; face(A); yield* settle(c, 0.2);
    });
    add('F', 'turnabout', '124', 'x', '', 0, 160, function* (c, A, L, d) {      // takes the guarding arm and walks around it
      brace(L); dashTo(A, L.x - d * 22, 0.15, eIn); yield 0.15; sfx('clash_g', 1.1); play(A, 'thrust', 0.1, 0, 1); var ax = A.x, lx = L.x; go(A, lx + d * 8, 0.18, eIO); go(L, ax, 0.18, eIO); yield 0.09; L.flip = d > 0 ? false : true; yield 0.09; A.flip = d > 0; play(L, 'stagger', 0.14, 0, 1);
      cut(A, 'strike', 0.08); yield 0.08; arc(A, 0, 29, 1); blow(c, 'skid', 48, 0, -d); yield* settle(c, 0.32);
    });
    add('F', 'updraft', '2', 'x', 'h', 0, 240, function* (c, A, L, d) {        // up with the gale, down like a nail
      brace(L, 0.2); play(A, 'leap', 0.12); A.trail = 0.5; puff(A.x, 0, true); go(A, L.x - d * 6, 0.26, eOut); lift(A, -84, 0.24); burst('ash', A.x, -10, 6, -PI / 2, 1, 2); yield 0.26; pose(A, 'fall', 0); L.flip = !L.flip; yield 0.05;
      cut(A, 'thrust', 0.08); lift(A, 0, 0.09, eIn); yield 0.09; A.airborne = false; line(L.x - d * 6, -120, L.x, 0, 6, 0.18); blow(c, 'slam', 30, 0, d); go(A, A.x - d * 14, 0.22); yield* settle(c, 0.36);
    });
    add('F', 'many', '3', 'x', 'h', 0, 300, function* (c, A, L, d) {           // four of him. The fifth is real
      var k, s = 1;
      brace(L); play(A, 'tell_F', 0.1, 1, 3); yield 0.08; vanish(A); darkT = 0.5; pose(A, 'dash', 1); if (!R.Art.anim(A.who, 'dash')) pose(A, 'tell_F', 3);
      for (k = 0; k < 4; k++) { s = -s; A.x = A.px = L.x + s * (62 - k * 4); A.flip = s > 0; ghost(A, k & 1 ? 30 : 29, 0.28, -s * 200); sfx('whoosh_f', 1 + k * 0.1, 0.5); L.flip = s < 0; yield 0.075; }
      A.x = A.px = L.x + s * 50; A.flip = s > 0; A.hidden = false; darkT = 0; L.flip = s > 0; cut(A, 'thrust', 0.07); A.trail = 0.1; go(A, L.x + s * 25, 0.07, eIn); yield 0.07; line(A.x + s * 30, bl(A), L.x - s * 34, bl(A), 3, 0.14, 30); blow(c, 'launch', 46, 16, -s); yield* settle(c, 0.34);
    });
    add('F', 'reflection', '4', 'x', '', 0, 300, function* (c, A, L, d) {      // down into the water, up out of the other's shadow
      brace(L, 0.2); play(A, 'tell_F', 0.16, 0, 3); go(A, A.x + d * 10, 0.18); yield 0.18; vanish(A); ring(A.x, 3, 44, 0.2, 0.7, 28, 2); yield 0.14; ring(L.x + d * 26, 3, 18, 0.24, 0.4, 10, 2); yield 0.14;
      A.hidden = false; A.x = A.px = edge(L.x + d * 28); A.flip = d > 0; cut(A, 'slash2', 0.07); A.y = 0; yield 0.07; ring(A.x, 3, 50, 0.2, 0.8, 10, 3); spark(A.x, -2, 12, -PI / 2, 1, 210, 28, 9); arc(A, 1, 38, 1); blow(c, 'skid', 38, 0, -d); yield* settle(c, 0.34);
    });

    // -- Clashes. Both bodies do the same thing at the same time; nobody has won yet
    function* meet(c, t, name) {
      var m = (P.x + V.x) / 2, d = c.d; cut(P, name || 'strike', t); cut(V, name || 'strike', t); P.trail = V.trail = t + 0.03; go(P, m - d * CLD / 2, t, eIn); go(V, m + d * CLD / 2, t, eIn); yield t;
    }
    function fire(c) { if (!c.done) { c.done = true; if (c.o.hit) c.o.hit(); } }
    function apart(c, dist, t) {
      face(P); face(V); if (c.rup) { play(P, 'hit', 0.3, 1, 2); play(V, 'hit', 0.3, 1, 2); P.white = V.white = 30; P.hurt = V.hurt = 0.1; impact(QUIET ? 2 : 1, 1, 23, 23); E.hitStop(0.13); shake(4); blood(P.x, -22, 7, c.d > 0 ? PI : 0); blood(V.x, -22, 7, c.d > 0 ? 0 : PI); sfx('guard_break'); }
      skidBack(P, -c.d, dist, t); skidBack(V, c.d, dist, t);
      if (c.rup) { play(P, 'hit', 0.3, 1, 2); play(V, 'hit', 0.3, 1, 2); }
    }
    add('SS', 'lock', '123', 'x', 'h', 0, 220, function* (c, A, L, d) {        // blade on blade, and neither will give
      var k, m;
      yield* meet(c, 0.17); tink(c, 16, 1.2); fire(c); play(P, 'lock'); play(V, 'lock'); cam.zf = 1.42; yield 0.04;
      for (k = 0; k < 4; k++) { m = (k & 1 ? 1 : -1) * (7 + k * 2); go(P, P.x + m, 0.08, eIO); go(V, V.x + m, 0.08, eIO); spark((P.x + V.x) / 2, -31, 4, m > 0 ? -0.9 : PI + 0.9, 0.9, 200); if (k & 1) sfx('clash_s', 0.7 + k * 0.1, 0.5); yield 0.085; }
      cam.zf = 0; tink(c, 14, 1); apart(c, 34, 0.36); yield 0.3;
    });
    add('SS', 'storm', '123', 'x', 'h', 0, 220, function* (c, A, L, d) {       // five in a second
      var k, n = 4, dr = Math.random() < 0.5 ? 1 : -1;
      yield* meet(c, 0.16); tink(c, 9, 0.7); fire(c);
      for (k = 0; k < n; k++) {
        yield 0.015; cut(P, k & 1 ? 'strike' : 'slash2', 0.075); cut(V, k & 1 ? 'slash2' : 'strike', 0.075); go(P, P.x + dr * 6, 0.07); go(V, V.x + dr * 6, 0.07); yield 0.075;
        curCol = k & 1 ? c.cr : c.cp; arc(k & 1 ? V : P, k & 1, 23, 0); tink(c, 6 + k, k === n - 1 ? 1.2 : 0, -20 - (k * 13) % 26);
      }
      apart(c, 40, 0.38); yield 0.3;
    });
    add('SS', 'cross', '1234', 'x', 'q', 40, 260, function* (c, A, L, d) {     // through each other, back to back
      var m = (P.x + V.x) / 2;
      play(P, 'tell_F', 0.12, 1, 3); play(V, 'tell_F', 0.12, 1, 3); go(P, P.x - d * 6, 0.12); go(V, V.x + d * 6, 0.12); yield 0.13;
      cut(P, 'slash2', 0.08); cut(V, 'slash2', 0.08); P.trail = V.trail = 0.3; go(P, m + d * 46, 0.24, eOut); go(V, m - d * 46, 0.24, eOut); yield 0.05;
      ring(m, -26, 26, 1, 0.18, 23, 4); line(m - 50, -33, m + 50, -20, 4, 0.18, c.cp); line(m - 50, -20, m + 50, -33, 4, 0.18, c.cr); spark(m, -27, 16, -PI / 2, 5, 260); sfx('clang'); E.hitStop(0.08); kick(0, 3, 3); punch(0.1); fire(c); P.skid = V.skid = 0.3; yield 0.36;
      if (c.rup) apart(c, 10, 0.2); else { play(P, 'land', 0.12); play(V, 'land', 0.12); face(P); face(V); } yield 0.14;
    });
    add('SS', 'skyward', '2', 'x', 'h', 0, 260, function* (c, A, L, d) {       // met at the top of both leaps
      var m = (P.x + V.x) / 2, k;
      play(P, 'leap', 0.14); play(V, 'leap', 0.14); P.trail = V.trail = 0.5; puff(P.x, 0, true); puff(V.x, 0, true); go(P, m - d * 21, 0.26); go(V, m + d * 21, 0.26); lift(P, -58, 0.25); lift(V, -58, 0.25); yield 0.17; cut(P, 'strike', 0.09); cut(V, 'strike', 0.09); yield 0.09;
      tink(c, 14, 1.2); fire(c); for (k = 0; k < 2; k++) { yield 0.03; cut(P, 'slash2', 0.06); cut(V, 'slash2', 0.06); yield 0.06; tink(c, 7, 0); }
      play(P, 'fall'); play(V, 'fall'); hop(P, P.x - d * 26, 6, 0.24); hop(V, V.x + d * 26, 6, 0.24); P.land = V.land = 'land'; yield 0.26; skidBack(P, -d, 12, 0.2); skidBack(V, d, 12, 0.2); if (c.rup) apart(c, 14, 0.2); yield 0.14;
    });
    add('SS', 'dark', '3', 'x', 'h', 0, 300, function* (c, A, L, d) {          // you see only where the blades met
      var k, m = (P.x + V.x) / 2, x, y;
      play(P, 'dash'); dashTo(V, m + d * 24, 0.12, eIn); go(P, m - d * 24, 0.12, eIn); P.trail = 0.2; yield 0.1; darkT = 1; tink(c, 8, 0.7); fire(c); vanish(V); vanish(P); cam.hold = m; yield 0.07;
      for (k = 0; k < 5; k++) { x = m + (k & 1 ? 1 : -1) * rnd(12, 52); y = rnd(-62, -14); ring(x, y, 20, 1, 0.16, 23, 3); spark(x, y, 9, -PI / 2, 6, 230, 23, k & 1 ? 31 : 21); line(x - 16, y + rnd(-9, 9), x + 16, y - rnd(-9, 9), 3, 0.1, k & 1 ? c.cp : c.cr); sfx('clang', rnd(0.9, 1.3), 0.6); E.hitStop(0.02); yield 0.085; }
      darkT = 0; cam.hold = null; P.hidden = V.hidden = false; P.x = P.px = m + d * 22; V.x = V.px = m - d * 22; c.d = -d; face(P); face(V); tink(c, 14, 1.2); apart(c, 34, 0.36); yield 0.32;
    });
    add('SS', 'moon', '4', 'x', 'h', 0, 300, function* (c, A, L, d) {          // two shapes against the moon
      var m = (P.x + V.x) / 2;
      cam.hold = m; cam.zf = 1; play(P, 'leap', 0.2); play(V, 'leap', 0.2); ring(P.x, 3, 30, 0.2, 0.7, 28, 2); ring(V.x, 3, 30, 0.2, 0.7, 28, 2); go(P, m - d * 20, 0.34); go(V, m + d * 20, 0.34); lift(P, -56, 0.34); lift(V, -56, 0.34); yield 0.24; cut(P, 'strike', 0.1); cut(V, 'strike', 0.1); yield 0.1;
      impact(2, 1, 1, 1); sil.t = 16; tink(c, 8, 1.2); ring(m, -82, 74, 1, 0.5, 23, 3); fire(c); E.timeScale = 0.5; yield 0.1; E.timeScale = 1;
      play(P, 'fall'); play(V, 'fall'); go(P, m + d * 44, 0.3, eLin); go(V, m - d * 44, 0.3, eLin); lift(P, 0, 0.3, eIn); lift(V, 0, 0.3, eIn); P.land = V.land = 'land'; yield 0.42; c.d = -d; if (c.rup) apart(c, 12, 0.2); face(P); face(V); yield 0.12;
    });
    add('SS', 'mirrorlock', '4', 'x', '', 0, 300, function* (c, A, L, d) {
      yield* meet(c, 0.26); tink(c, 6, 1); fire(c); play(P, 'lock'); play(V, 'lock'); ring((P.x + V.x) / 2, 3, 70, 0.2, 0.9, 10, 2); cam.zf = 1.4; yield 0.1; go(P, P.x + d * 4, 0.2, eIO); go(V, V.x - d * 4, 0.2, eIO); yield 0.2; cam.zf = 0;
      sfx('bell', 1.3, 0.5); apart(c, 36, 0.4); yield 0.32;
    });

    add('GG', 'circle', '14', 'x', '', 0, 160, function* (c, A, L, d) {        // two readers, turning a page
      var m = (P.x + V.x) / 2, a, b;
      play(P, 'tell_G', 0.14, 0, 2); play(V, 'tell_G', 0.14, 0, 2); go(P, m - d * 20, 0.2, eIO); go(V, m + d * 20, 0.2, eIO); yield 0.2; tink(c, 5, 0.4, -34); fire(c); a = P.x; b = V.x; yield 0.05;
      go(P, b, 0.26, eIO); go(V, a, 0.26, eIO); yield 0.13; face(P, a); face(V, b); spark(m, -34, 3, -PI / 2, 2, 120); yield 0.13; c.d = -d; sfx('clash_g'); if (c.rup) { apart(c, 24, 0.3); yield 0.2; } else { hop(P, P.x + d * 18, 5, 0.18); hop(V, V.x - d * 18, 5, 0.18); } yield 0.2;
    });
    add('GG', 'shoulder', '123', 'x', '', 0, 160, function* (c, A, L, d) {     // both wait; both stop waiting
      var m = (P.x + V.x) / 2;
      play(P, 'guard', 0.2, 0, 1); play(V, 'guard', 0.2, 0, 1); go(P, P.x + d * 5, 0.2); go(V, V.x - d * 5, 0.2); yield 0.22; P.trail = V.trail = 0.12; go(P, m - d * 13, 0.1, eIn); go(V, m + d * 13, 0.1, eIn); yield 0.1;
      ring(m, -20, 34, 1, 0.24, 11, 5); tink(c, 6, 0.9, -24); puff(m, 0, true); sfx('clash_g', 0.8); fire(c); yield 0.04; apart(c, 36, 0.36); yield 0.28;
    });
    add('GG', 'taps', '123', 'x', 'q', 0, 160, function* (c, A, L, d) {        // testing the other's wrist
      var k, m = (P.x + V.x) / 2;
      play(P, 'guard', 0.12, 0, 1); play(V, 'guard', 0.12, 0, 1); go(P, m - d * 20, 0.14); go(V, m + d * 20, 0.14); yield 0.15;
      for (k = 0; k < 3; k++) { play(P, 'parry', 0.1); play(V, 'parry', 0.1); tink(c, 4, k === 2 ? 0.7 : 0, -36 + k * 8); if (!k) fire(c); go(P, P.x + (k & 1 ? -5 : 5), 0.08); go(V, V.x + (k & 1 ? -5 : 5), 0.08); yield k ? 0.1 : 0.14; }
      if (c.rup) apart(c, 24, 0.3); else { play(P, 'land', 0.14); play(V, 'land', 0.14); hop(P, P.x - d * 24, 9, 0.2); hop(V, V.x + d * 24, 9, 0.2); } yield 0.26;
    });
    add('GG', 'gale', '2', 'x', '', 0, 220, function* (c, A, L, d) {           // the wind moves them both; neither lifts a hand
      var w = Math.random() < 0.5 ? 1 : -1, k;
      play(P, 'tell_G', 0.16, 0, 2); play(V, 'tell_G', 0.16, 0, 2); yield 0.14; sfx('whoosh_f', 0.5); kick(w * 5, 0, w * 4); P.skid = V.skid = 0.5; go(P, P.x + w * 34, 0.5, eOut); go(V, V.x + w * 34, 0.5, eOut); 
      for (k = 0; k < 5; k++) { line((P.x + V.x) / 2 - w * 100, -rnd(8, 70), (P.x + V.x) / 2 + w * rnd(20, 80), -rnd(8, 70), 1, 0.2, 28, 28); if (k === 1) { fire(c); tink(c, 5, 0.5, -30); } yield 0.08; }
      if (c.rup) { apart(c, 16, 0.3); yield 0.2; } yield 0.1;
    });
    add('GG', 'orbit', '3', 'x', '', 0, 300, function* (c, A, L, d) {          // he knocks on every side of you
      var k, s = d;
      play(P, 'guard', 0.12, 0, 1); play(V, 'tell_G', 0.1, 0, 2); yield 0.1;
      for (k = 0; k < 3; k++) { blink(V, P.x + s * 34); V.flip = s > 0; P.flip = s < 0; play(V, 'parry', 0.1); play(P, 'parry', 0.1); spark(P.x + s * 17, -30, 6, -PI / 2, 3, 180, 23, 31); sfx('clash_s', 0.9 + k * 0.15, 0.6); E.hitStop(0.02); if (!k) fire(c); yield 0.13; s = -s; }
      c.d = sgn(V.x - P.x); apart(c, 28, 0.32); yield 0.26;
    });
    add('GG', 'ripples', '4', 'x', '', 0, 300, function* (c, A, L, d) {        // nothing moves but the water
      var m = (P.x + V.x) / 2;
      play(P, 'tell_G', 0.2, 0, 3); play(V, 'tell_G', 0.2, 0, 3); yield 0.2; ring(P.x, 3, Math.abs(P.x - m) + 6, 0.2, 0.55, 28, 2); ring(V.x, 3, Math.abs(V.x - m) + 6, 0.2, 0.55, 28, 2); sfx('bell', 0.8, 0.4); go(P, P.x + d * 8, 0.4, eIO); go(V, V.x - d * 8, 0.4, eIO); yield 0.4;
      fire(c); ring(m, 3, 60, 0.2, 0.7, 10, 3); spark(m, -2, 6, -PI / 2, 0.8, 150, 28, 9); sfx('clash_g', 1.2); if (c.rup) apart(c, 30, 0.3); yield 0.26;
    });
    add('GG', 'edge', '4', 'x', '', 0, 300, function* (c, A, L, d) {           // points touch, and slide away
      var m = (P.x + V.x) / 2;
      play(P, 'guard', 0.24, 0, 2); play(V, 'guard', 0.24, 0, 2); go(P, m - d * 19, 0.26, eIO); go(V, m + d * 19, 0.26, eIO); yield 0.27; tink(c, 3, 0.4, -34); fire(c); ring(m, 3, 40, 0.2, 0.8, 28, 2); yield 0.14; if (c.rup) apart(c, 30, 0.4); else { go(P, P.x - d * 22, 0.4, eIO); go(V, V.x + d * 22, 0.4, eIO); play(P, 'tell_G', 0.3, 1, 2); play(V, 'tell_G', 0.3, 1, 2); } yield 0.32;
    });

    add('FF', 'swap', '134', 'x', '', 0, 300, function* (c, A, L, d) {         // both gone; both back; wrong places
      var a = P.x, b = V.x, m = (a + b) / 2;
      play(P, 'tell_F', 0.1, 1, 3); play(V, 'tell_F', 0.1, 1, 3); yield 0.1; cam.hold = m; ghost(P, 0, 0.24, d * 220); ghost(V, 0, 0.24, -d * 220); vanish(P); vanish(V); yield 0.14; spark(m, -24, 9, -PI / 2, 5, 200); ring(m, -24, 22, 1, 0.2, 30, 3); sfx('clash_f'); fire(c); yield 0.1;
      cam.hold = null; blink(P, b); blink(V, a); c.d = -d; cut(P, 'thrust', 0.08); cut(V, 'thrust', 0.08); P.flip = d < 0; V.flip = d > 0; yield 0.18; if (c.rup) apart(c, 12, 0.2); else { play(P, 'land', 0.12); play(V, 'land', 0.12); face(P); face(V); } yield 0.16;
    });
    add('FF', 'cheek', '1234', 'x', 'q', 0, 220, function* (c, A, L, d) {      // two thrusts, a hair from two throats
      var m = (P.x + V.x) / 2;
      play(P, 'tell_F', 0.1, 1, 3); play(V, 'tell_F', 0.1, 1, 3); yield 0.1; cut(P, 'thrust', 0.12); cut(V, 'thrust', 0.12); P.trail = V.trail = 0.14; go(P, m - d * 15, 0.12, eIn); go(V, m + d * 15, 0.12, eIn); yield 0.12;
      line(m - d * 34, -29, m + d * 34, -29, 2, 0.16, c.cp); line(m + d * 34, -21, m - d * 34, -21, 2, 0.16, c.cr); E.hitStop(0.1); punch(0.16); sfx('clash_s', 1.4); fire(c); yield 0.1;
      if (c.rup) apart(c, 30, 0.3); else { play(P, 'leap', 0.1); play(V, 'leap', 0.1); hop(P, P.x - d * 28, 14, 0.24); hop(V, V.x + d * 28, 14, 0.24); P.land = V.land = 'land'; } yield 0.34;
    });
    add('FF', 'overunder', '123', 'x', '', 40, 220, function* (c, A, L, d) {   // one takes the high road, one the low
      var hi = Math.random() < 0.5 ? P : V, lo = foe(hi), a = hi.x, b = lo.x, s = sgn(b - a);
      play(hi, 'land', 0.08); play(lo, 'tell_F', 0.08, 1, 3); yield 0.08; play(hi, 'leap', 0.12); hi.trail = 0.4; hop(hi, b, 54, 0.38); play(lo, 'dash'); lo.trail = 0.3; lo.skid = 0.4; go(lo, a, 0.34, eDash); sfx('whoosh_f'); yield 0.14; cut(hi, 'spin', 0.08); yield 0.07; spark((a + b) / 2, -34, 8, -PI / 2, 4, 200); sfx('clash_s', 1.2); E.hitStop(0.04); fire(c); yield 0.18;
      c.d = -d; hi.land = 'land'; if (c.rup) apart(c, 12, 0.2); face(lo); play(lo, 'land', 0.12); yield 0.14; face(hi); yield 0.1;
    });
    add('FF', 'spiral', '2', 'x', 'h', 0, 260, function* (c, A, L, d) {        // around each other, up the wind
      var m = (P.x + V.x) / 2, k, s = d;
      play(P, 'leap', 0.1); play(V, 'leap', 0.1); P.trail = V.trail = 0.7; lift(P, -64, 0.34); lift(V, -64, 0.34); go(P, m - d * 18, 0.14); go(V, m + d * 18, 0.14); yield 0.14;
      for (k = 0; k < 2; k++) { s = -s; cut(P, 'spin', 0.05); cut(V, 'spin', 0.05); go(P, m - s * 20, 0.12, eIO); go(V, m + s * 20, 0.12, eIO); yield 0.06; face(P, m); face(V, m); yield 0.06; tink(c, 6, 0); if (!k) fire(c); }
      play(P, 'fall'); play(V, 'fall'); face(P); face(V); hop(P, P.x - s * 24, 4, 0.24); hop(V, V.x + s * 24, 4, 0.24); P.land = V.land = 'land'; c.d = s; yield 0.3; if (c.rup) apart(c, 12, 0.2); yield 0.12;
    });
    add('FF', 'shadows', '3', 'x', 'h', 0, 300, function* (c, A, L, d) {       // a room full of afterimages, fighting
      var k, m = (P.x + V.x) / 2, s = d;
      play(P, 'dash'); play(V, 'dash'); yield 0.06; cam.hold = m; vanish(P); vanish(V); darkT = 0.6; fire(c);
      for (k = 0; k < 4; k++) { s = -s; P.x = m - s * rnd(26, 46); V.x = m + s * rnd(26, 46); P.y = V.y = k & 1 ? -rnd(10, 40) : 0; P.flip = s < 0; V.flip = s > 0; pose(P, k & 1 ? 'strike' : 'feint', k & 1 ? 2 : 4); pose(V, k & 1 ? 'strike' : 'feint', k & 1 ? 2 : 4); ghost(P, 12, 0.2, s * 160); ghost(V, 30, 0.2, -s * 160); spark(m, -24 + P.y * 0.6, 5, -PI / 2, 5, 190); sfx('clash_s', rnd(0.9, 1.3), 0.5); yield 0.095; }
      darkT = 0; cam.hold = null; P.y = V.y = 0; P.hidden = V.hidden = false; P.x = P.px = m - s * 22; V.x = V.px = m + s * 22; c.d = s; tink(c, 12, 0.8); apart(c, 30, 0.34); yield 0.3;
    });
    add('FF', 'under', '4', 'x', '', 0, 300, function* (c, A, L, d) {          // both sink, and trade reflections
      var a = P.x, b = V.x, m = (a + b) / 2;
      play(P, 'tell_F', 0.18, 0, 3); play(V, 'tell_F', 0.18, 0, 3); yield 0.18; cam.hold = m; vanish(P); vanish(V); ring(a, 3, 60, 0.2, 0.6, 28, 2); ring(b, 3, 60, 0.2, 0.6, 28, 2); yield 0.24; ring(m, 3, 30, 0.2, 0.5, 10, 2); sfx('clash_f', 0.8, 0.6); fire(c); yield 0.12;
      cam.hold = null; P.hidden = V.hidden = false; P.x = P.px = m + d * 40; V.x = V.px = m - d * 40; c.d = -d; face(P); face(V); play(P, 'rise', 0.16); play(V, 'rise', 0.16); spark(P.x, -2, 8, -PI / 2, 0.9, 170, 28, 9); spark(V.x, -2, 8, -PI / 2, 0.9, 170, 28, 9); if (c.rup) apart(c, 14, 0.2); yield 0.26;
    });

    // ---------------------------------------------------------------- the choice of a phrase
    // Fits the act, the side, the distance and the weight of the beat, and prefers what has not been seen lately.
    var recent = '';
    function own(v) { return !!AR && !!AR.tag && v.acts.indexOf(AR.tag) >= 0; }          // a phrase written for this room alone
    function candidates(cell, side, act) { var L = REP[cell], n = [], k; for (k = 0; k < L.length; k++) if ((L[k].acts.indexOf('' + act) >= 0 || own(L[k])) && (L[k].who === 'x' || L[k].who === side)) n.push(L[k]); return n; }
    function choose(cell, side, dist, o2) {
      var L = REP[cell], k, v, w, best = null, bw = -1, lastB = o2.beat === 2 || o2.last || o2.heavy || o2.fatal;
      for (k = 0; k < L.length; k++) {
        v = L[k];
        if ((v.acts.indexOf('' + st.act) < 0 && !own(v)) || (v.who !== 'x' && v.who !== side)) continue;
        w = Math.random() + Math.min(2, (tick - v.used) * 0.16);
        if (v.id === recent || tick - v.used < 1) w -= 9;
        if (own(v)) w += 1.2; else if (v.acts.length < 2) w += 0.55; else if (v.acts.length < 3) w += 0.25;      // the act's own phrases
        if (dist < v.lo || dist > v.hi) w -= 1.2;
        if (lastB && v.heavy) w += 0.7; else if (o2.beat < 2 && o2.beat !== null && v.quick) w += 0.5;
        if (o2.beat !== null && o2.beat !== undefined && o2.beat < 2 && v.heavy) w -= 0.9;
        if (w > bw || !best) { bw = w; best = v; }
      }
      best.used = ++tick; recent = best.id; st.last = cell + ':' + best.id;
      return best;
    }
    st.add = add; st.variants = REP; st.candidates = candidates;

    st.exchange = function* (res, x) {
      x = x || {};
      var pm = x.pm || res.pm, rm = x.rm || res.rm, clash = res.clash || pm === rm, side = clash ? 'x' : res.winner, c, v, dmg, W1, k, n = 0;
      var heavy = !!(x.heavy || res.heavy || x.beat === 2);
      reset(); st.busy = true;
      W1 = side === 'r' ? V : P; dmg = clash ? Math.max(res.dmgP || 0, res.dmgR || 0) : (side === 'r' ? res.dmgP : res.dmgR) || 0;
      c = { W: W1, L: foe(W1), d: sgn(foe(W1).x - W1.x), dmg: dmg, o: x, done: false, slow: false, fatal: !!(x.fatal || res.over), broke: !clash && !!res.guardBreak, quick: x.next !== undefined && x.next !== null && !x.last, rup: false,
        pow: clamp(0.35 + dmg * 0.17 + (heavy ? 0.35 : 0), 0.35, 1.7), cp: P.who === 'rival' ? 19 : 9, cr: V.who === 'rival2' ? 31 : st.act === 4 ? 28 : V.who === 'player' ? 12 : 19 };
      if (res.events) for (k = 0; k < res.events.length; k++) if (res.events[k].t === 'rupture') c.rup = true;
      if (c.fatal) c.pow = Math.max(c.pow, 1.5);
      curCol = W1 === P ? c.cp : c.cr; st.top = W1 === P ? 'p' : 'r';
      if (P.y === 0) face(P); if (V.y === 0) face(V);
      v = x.force ? find(clash ? pm + pm : (side === 'p' ? pm : rm), x.force) : choose(clash ? pm + pm : (side === 'p' ? pm : rm), side, Math.abs(P.x - V.x), { beat: x.beat, last: x.last, heavy: heavy, fatal: c.fatal });
      yield* v.fn(c, c.W, c.L, c.d);
      if (!c.done) { c.done = true; if (x.hit) x.hit(); }
      while ((P.y < 0 || V.y < 0) && n++ < 30) yield 0.016;                    // nobody is left in the air by accident
      E.timeScale = 1; cam.hold = null; cam.zf = 0; darkT = 0; P.free = V.free = false; st.busy = false;
      if (!c.fatal) { if (!c.broke || c.L !== P) { if (P.t > 90 && !c.quick) play(P, 'idle'); face(P); } if (!c.broke || c.L !== V) face(V); }
    };
    function find(cell, id) { var L = REP[cell], k; for (k = 0; k < L.length; k++) if (L[k].id === id) return L[k]; return L[0]; }

    // ---------------------------------------------------------------- the stance
    st.tell = function* (move, x) {
      x = x || {};
      var fast = x.beat > 0, t = fast ? 0.13 : 0.18, d, want = WANT[move] || 72, tx, dist, far, clip = move ? 'tell_' + move : 'idle', act = st.act;
      reset();
      d = sgn(V.x - P.x); want += rnd(-5, 7);
      if (st.anchor !== null) {                // a running fight: both make for the ground that was won
        d = 1; dist = clamp(st.anchor - want / 2, WL + 8, WR - want - 8);
        if (Math.abs(P.x - dist) > 12) { play(P, 'dash', 0.1); P.trail = 0.18; face(P, dist); go(P, dist, 0.2, eOut); sfx('dash', 1, 0.5); }
      }
      if (P.down) play(P, 'rise', 0.16); else if (P.clip !== 'idle' && P.y === 0 && !fast) play(P, 'idle');
      tx = (st.anchor !== null ? dist : P.x) + d * want; dist = Math.abs(V.x - P.x); far = Math.abs(tx - V.x);
      if (st.anchor === null && (tx > WR - 30 || tx < WL + 30)) { d = -d; tx = P.x + d * want; far = 999; }                 // no room on this side: he comes round
      face(P, tx);
      if (act === 3 && (far > 60 || Math.random() < 0.5)) {
        if (Math.random() < 0.45 && P.x - d * want > WL + 30 && P.x - d * want < WR - 30) { d = -d; tx = P.x + d * want; }
        vanish(V); yield 0.07; blink(V, tx + d * 10); go(V, tx, 0.2); face(P, tx);
      } else if (act === 2 && (far > 34 || move === 'S')) {
        play(V, 'leap', 0.1); V.trail = 0.3; puff(V.x, 0, true); hop(V, tx, clamp(far * 0.35, 20, 46), 0.24, move === 'S' ? -15 : 0); yield 0.12;
      } else if (far > 12) {
        play(V, 'dash', 0.1); V.trail = far > 26 ? 0.22 : 0; V.skid = 0.3; face(V, tx); go(V, tx, act === 4 ? 0.3 : 0.2, eOut); yield far > 26 ? 0.1 : 0.05;
      }
      if (st.anchor === null && far > 90 && dist > 150) { dashTo(P, P.x + d * 14, 0.16); }
      V.flip = d > 0; play(V, clip); V.t = 0; V.stance = move;
      if (act === 4) { ring(V.x, 3, 24, 0.2, 0.7, 28, 2); }
      sfx(move === 'S' ? 'whoosh_s' : move === 'G' ? 'guard_up' : 'whoosh_f', 0.9, 0.35);
      yield t;
      if (P.clip === 'clash') play(P, 'idle');
      face(P); face(V);
      // Never quite at rest: the last of the step is still in him, so a held breath has something to hold.
      if (P.clip === 'idle') go(P, P.x + d * 3, 0.6, eOut);
      if (V.y === 0) go(V, V.x - d * (move === 'F' ? 7 : 4), 0.5, eOut); else lift(V, V.y + 3, 0.7, eOut);
    };

    // ---------------------------------------------------------------- weight
    st.stagger = function* (side) {
      var a = side === 'p' ? P : V, b = foe(a), d = sgn(a.x - b.x);
      reset(); ring(a.x, -24, 54, 1, 0.4, side === 'p' ? 19 : 28, 6); burst('shard', a.x, -26, 14, -PI / 2, 3.6, 1.2); sfx('guard_break', 0.8); E.hitStop(0.12); shake(3); kick(d * 5, 2, d * 3);
      play(a, 'stagger'); go(a, a.x + d * 20, 0.4, eOut); a.skid = 0.4; cam.zf = 1.36; yield* slowmo(0.35, 0.4); yield 0.2; cam.zf = 0;
    };
    st.posture = function* (side) {            // the moment the fight has been about
      var a = side === 'p' ? P : V, b = foe(a), d = sgn(a.x - b.x), k;
      reset(); st.top = side === 'p' ? 'r' : 'p'; play(a, 'stagger'); play(b, 'parry', 0.1);
      impact(QUIET ? 2 : 1, 1, side === 'p' ? 19 : 10, 23); a.white = 30; a.hurt = 0.3; E.hitStop(0.22); shake(4); kick(d * 8, 3, d * 5); punch(0.24); sfx('posture');
      ring(a.x, -26, 120, 1, 0.8, 23, 8); ring(a.x, 0, 90, 0.22, 0.8, side === 'p' ? 19 : 28, 5); burst('shard', a.x, -26, 22, -PI / 2, 5, 1.4); spark(a.x, -28, 20, -PI / 2, 5, 300);
      go(a, a.x + d * 24, 0.5, eOut); a.skid = 0.5; yield 0.03; cam.zf = 1.42; cam.fast = 9; yield* slowmo(0.16, 0.7);
      play(a, 'kneel', 0.24); for (k = 0; k < 2; k++) { yield 0.14; puff(a.x + (k ? 8 : -8), 0, true); } sfx('step', 0.5); kick(0, 3); yield 0.3; go(b, a.x - d * 46, 0.26, eIO); face(b); face(a); yield 0.26; play(b, 'idle'); 
    };

    // ---------------------------------------------------------------- deathblows
    st.finisher = function* (move, act, final) {
      var d, k, m, big = act === 4 || final, stretch = big ? 1.35 : 1;
      reset(); curCol = P.who === 'rival' ? 19 : 9; st.top = 'p'; d = sgn(V.x - P.x); if (!V.down) play(V, 'kneel', 0.2); face(V); face(P);
      sfx('deathblow'); cam.fast = 8;
      if (move === 'S') {                      // up, a breath at the top, and through him
        play(P, 'land', 0.14); cam.zf = 1.2; go(P, V.x - d * 78, 0.2, eIO); yield 0.24; play(P, 'leap', 0.14); puff(P.x, -d * 80, true); ring(P.x, 0, 34, 0.22, 0.4, WET || QUIET ? 28 : 11, 4); P.trail = 0.7; cam.zf = 1; go(P, V.x - d * 38, 0.34); lift(P, -76, 0.34); sfx('whoosh_f', 0.6); yield 0.24; play(P, 'air'); pose(P, 'tell_S', 3); yield 0.1;
        if (big) { impact(2, 1, 1, 1); sil.t = 40; } E.timeScale = 0.2; yield 0.1 * stretch; E.timeScale = 1;
        cut(P, 'strike', 0.07); go(P, V.x + d * 44, 0.13, eIn); lift(P, 0, 0.13, eIn); P.trail = 0.3; m = V.x; yield 0.08; line(m - d * 70, -104, m + d * 46, 4, big ? 9 : 6, 0.5); if (big) line(m - d * 240, -26, m + d * 240, -26, 4, 0.7, 28);
        impact(QUIET ? 2 : 1, 1, 10, 19); V.white = 30; V.hurt = 0.3; E.hitStop(big ? 0.3 : 0.2); sfx('final_blow'); shake(5); kick(d * 9, 6, d * 5); yield 0.07; scar(m - 20, 60, d); ring(P.x, 0, 60, 0.22, 0.5, WET || QUIET ? 28 : 11, 5);
        play(P, 'land', 0.2); P.flip = d < 0; go(P, P.x + d * 26, 0.4, eOut); P.skid = 0.4; yield* slowmo(0.3, 0.5 * stretch); blood(V.x, -26, 18, -PI / 2); spark(V.x, -26, 14, -PI / 2, 2, 260); sfx('hit', 0.6); play(V, 'stagger'); yield 0.34 * stretch; play(V, 'kneel', 0.24); yield 0.2; play(P, 'rise', 0.2); yield 0.24;
      } else if (move === 'G') {               // his last cut, turned; his sword goes up, and he goes over
        play(V, 'rise', 0.16); yield 0.18; cut(V, 'strike', 0.16); V.trail = 0.2; play(P, 'guard', 0.14, 0, 1); go(V, P.x + d * 40, 0.16, eIn); yield 0.16; play(P, 'parry', 0.14); ring((P.x + V.x) / 2, -30, big ? 90 : 48, 1, 0.4, 23, 4); tink(null, 22, 1.6); E.hitStop(0.16); impact(QUIET ? 2 : 1, 1, 10, 19);
        pose(V, 'launch', 0); yield 0.04; cam.zf = 1; yield* slowmo(0.25, 0.4 * stretch);
        play(P, 'dash', 0.08); go(P, V.x - d * 20, 0.1, eIn); yield 0.1; sfx('clash_g', 0.7); play(P, 'thrust', 0.1, 0, 1); yield 0.1; P.flip = !P.flip; play(V, 'launch', 0.3); V.trail = 0.5; hop(V, P.x - d * 44, 46, 0.36); play(P, 'spin', 0.34); sfx('whoosh_f', 0.6); yield 0.37;
        V.land = ''; play(V, 'tumble', 0.3); ring(V.x, 0, 76, 0.22, 0.5, WET || QUIET ? 28 : 11, 6); scar(V.x - 20, 40, -d); puff(V.x - 14, -110, true); puff(V.x + 14, 110, true); shake(5); kick(0, 8, -d * 4); E.hitStop(0.16); V.white = 30; V.hurt = 0.2; sfx('final_blow'); yield 0.3 * stretch;
        go(P, V.x + d * 52, 0.2, eIO); face(P); yield 0.2; play(V, 'kneel', 0.2); cut(P, 'thrust', 0.08); yield 0.08; line(P.x, bl(P), V.x + d * 10, bl(P), 2, 0.16); sfx('guard_up', 1.4); yield 0.06; pose(P, 'thrust', 1); yield 0.36 * stretch;
      } else {                                 // he guards the empty air; silence; the point comes out of his chest
        play(P, 'tell_F', 0.14, 0, 3); go(P, P.x - d * 8, 0.16); yield 0.2; darkT = big ? 0.2 : 0.7; vanish(P); V.free = false; cam.zf = 1.4; cam.fast = 4; play(V, 'guard', 0.2, 0, 1); yield 0.22; V.flip = !V.flip; sfx('step', 1.4, 0.5); yield (big ? 0.34 : 0.22); V.flip = !V.flip; yield 0.12;
        P.hidden = false; P.x = P.px = edge(V.x + d * 24); P.flip = d > 0; pose(P, 'thrust', 1); darkT = 0; line(P.x, bl(P), V.x - d * (big ? 240 : 60), bl(P), big ? 4 : 3, big ? 0.5 : 0.24); impact(QUIET ? 2 : 1, 1, 10, 19); V.white = 30; V.hurt = 0.3; pose(V, 'hit', 1); V.flip = d > 0; punch(0.2); kick(-d * 8, 0, -d * 3); E.hitStop(big ? 0.32 : 0.22); sfx('final_blow'); yield 0.04;
        blood(V.x - d * 6, -26, 16, d > 0 ? PI : 0); yield* slowmo(0.2, 0.6 * stretch); yield 0.2; cut(P, 'slash2', 0.08); go(P, P.x + d * 22, 0.24); P.skid = 0.2; yield 0.08; arc(P, 1, 30, 1); blood(V.x, -26, 10, d > 0 ? 0 : PI); sfx('hit', 0.7); play(V, 'stagger'); yield 0.24; play(V, 'kneel', 0.24); yield 0.3; play(P, 'land', 0.2); yield 0.1;
      }
      if (big) { ring(V.x, 3, 150, 0.2, 1.4, 10, 3); yield 0.5; }
      cam.zf = 0; cam.fast = 6;
    };

    // ---------------------------------------------------------------- entrances
    st.enter = function* (act) {
      var k, A, B;
      reset(); st.busy = true; if (act !== st.act) st.setAct(act, st.opts); cam.fast = 3.2; curCol = V.who === 'rival2' ? 31 : 19;
      if (act === 1) {                         // he is waiting with his back to you; he bows, because it is a duel
        A = st.opts.swap ? V : P; B = foe(A);  // with the mask on, it is you who waits
        B.x = 142; B.y = 0; B.flip = false; play(B, 'idle'); A.x = A.px = -26; A.flip = false; A.free = true; cam.hold = 60; cam.foc = 36; cam.zt = 1.2; cam.zf = 1.18;
        dashTo(A, 26, 0.7, eIO); A.trail = 0; for (k = 0; k < 3; k++) { yield 0.2; sfx('step', 0.9 + k * 0.05); } play(A, 'land', 0.2); yield 0.12; A.free = false; cam.hold = 100; yield 0.26; play(A, 'idle'); B.flip = true; play(B, 'bow', 0.6); sfx('bow'); yield 0.66; sfx('guard_up'); cut(B, 'slash2', 0.12); yield 0.12; arc(B, 1, 28, 1); ring(B.x, 0, 46, 0.22, 0.4, 11, 3); spark(B.x - 10, -30, 6, PI, 1, 160); cam.hold = null; cam.zf = 0; yield 0.16; dashTo(B, 112, 0.24); yield 0.24;
      } else if (act === 2) {                  // from the sky, with the thunder
        P.x = P.px = 50; P.flip = false; play(P, 'land', 0.2); cam.hold = 80; V.x = V.px = 150; V.y = -190; V.airborne = true; play(V, 'fall'); yield 0.4; play(P, 'idle'); sfx('whoosh_f', 0.5); V.trail = 0.6; go(V, 118, 0.3, eLin); lift(V, 0, 0.3, eIn); V.land = 'land'; yield 0.31;
        st.opts.flash = 1; impact(1, 23, 1, 1); E.hitStop(0.06); ring(V.x, 0, 90, 0.22, 0.5, 28, 6); scar(V.x - 20, 40, 1); shake(5); kick(0, 8, 4); sfx('thunder'); burst('shard', V.x, -4, 10, -PI / 2, 2.4, 1.3); cam.hold = null; skidBack(P, -1, 18, 0.4); yield 0.08; st.opts.flash = 0; yield 0.36; play(P, 'idle'); yield 0.1; V.flip = true; play(V, 'rise', 0.2); yield 0.2; cut(V, 'slash2', 0.1); yield 0.1; arc(V, 0, 32, 1); yield 0.3;
      } else if (act === 3) yield* outOfDark();
      else {                                   // across the water, the same step at the same time
        P.x = P.px = 6; V.x = V.px = 174; P.y = V.y = 0; P.flip = false; V.flip = true; cam.hold = 90; cam.zf = 1; play(P, 'idle'); play(V, 'idle'); yield 0.4;
        for (k = 0; k < 3; k++) { play(P, 'dash', 0.12, 0, 1); play(V, 'dash', 0.12, 0, 1); go(P, P.x + 14, 0.3, eIO); go(V, V.x - 14, 0.3, eIO); yield 0.26; ring(P.x, 3, 26, 0.2, 0.7, 28, 2); ring(V.x, 3, 26, 0.2, 0.7, 28, 2); sfx('step', 1.3, 0.6); play(P, 'idle'); play(V, 'idle'); yield 0.14; }
        play(P, 'tell_S', 0.3, 0, 3); play(V, 'tell_S', 0.3, 0, 3); sfx('guard_up', 0.8); yield 0.5; cut(P, 'slash2', 0.1); cut(V, 'slash2', 0.1); yield 0.1; curCol = 28; arc(P, 0, 30, 1); arc(V, 0, 30, 1); ring(90, 3, 100, 0.2, 1, 10, 2); cam.hold = null; cam.zf = 0; yield 0.3;
      }
      play(P, 'idle'); if (V.clip !== 'idle') play(V, 'idle'); face(P); face(V); cam.fast = 6; st.busy = false;
    };
    function* outOfDark() {
      var k;
      P.y = V.y = 0; play(P, 'idle'); P.flip = false; V.hidden = true; darkT = 0.8; cam.zf = 1.3; cam.fast = 3; yield 0.5; V.x = V.px = edge(P.x + 120); if (V.x < P.x + 90) { V.x = V.px = P.x - 110; }
      face(P); V.hidden = false; V.free = true; V.tint = 2; play(V, 'idle'); face(V); cam.zf = 1; k = sgn(P.x - V.x);
      sfx('step', 0.6); go(V, V.x + k * 16, 0.4, eIO); yield 0.45; V.tint = 3; V.free = false; sfx('step', 0.6); go(V, V.x + k * 16, 0.4, eIO); yield 0.45; V.tint = 4; sfx('step', 0.6); yield 0.2; V.tint = 0; darkT = 0; cam.zf = 0; ghost(V, 31, 0.12); sfx('phase2', 1.4, 0.5); yield 0.16;
      vanish(V); yield 0.14; blink(V, P.x - k * 30); play(V, 'tell_F', 0.1, 2, 3); V.flip = k < 0 ? true : false; face(V); punch(0.2); yield 0.12; P.flip = !P.flip; play(P, 'guard', 0.12, 0, 1); hop(P, P.x + sgn(P.x - V.x) * 34, 10, 0.22); P.trail = 0.2; yield 0.36;
    }

    // ---------------------------------------------------------------- set pieces between the acts
    st.transition = function* (from, to, a) {
      var k, d;
      reset(); st.busy = true; a = a || {};
      if (from === 1) {                        // through the glass
        cam.fast = 9; d = 1; if (V.x < P.x) { play(V, 'kneel', 0.1); }
        play(V, 'kneel', 0.1); yield 0.3; play(V, 'rise', 0.16); shake(2); sfx('phase2', 0.8); burst('shard', V.x, -44, 10, -PI / 2, 4, 1); yield 0.2;
        d = sgn(P.x - V.x) || 1; dashTo(V, P.x - d * 16, 0.13, eIn); yield 0.13; play(P, 'launch', 0.2); P.white = 30; P.flip = d > 0; E.hitStop(0.1); punch(0.16); sfx('hit', 0.7); kick(d * 9, 0, d * 3); yield 0.02;
        P.trail = V.trail = 1; V.skid = P.skid = 0.4; k = 90 - d * 46; go(V, k - d * 26, 0.24, eIn); go(P, k, 0.24, eIn); yield 0.24; cam.hold = 90; cam.zf = 1; d = sgn(90 - V.x) || 1; play(V, 'leap', 0.1); puff(V.x, -d * 80, true); lift(P, -84, 0.26); lift(V, -72, 0.26); go(V, 84, 0.26, eLin); go(P, 98, 0.26, eLin); st.opts.k = 0.4; yield 0.2;
        st.opts.k = 1; impact(1, 23, 1, 1); E.hitStop(0.16); shake(6); sfx('glass_storm'); yield 0.03; k = P.x;
        st.setAct(to, a); play(P, 'launch', 0.3); play(V, 'fall'); d = 1; P.x = P.px = 40; V.x = V.px = 66; P.flip = false; V.flip = true; P.y = -92; V.y = -100; cam.hold = null; cam.zf = 0; cam.foc = 60; cam.zt = 1; st.opts.k = 0; burst('shard', 50, -116, 44, -PI / 2, 6, 1.9); burst('shard', 60, -112, 40, -PI / 2, 6, 1.1); spark(54, -110, 26, -PI / 2, 6, 260, 28, 23);
        E.timeScale = 0.35; P.airborne = V.airborne = true; go(P, 24, 0.55, eLin); go(V, 100, 0.5, eLin); lift(P, 0, 0.55, eIn); lift(V, 0, 0.5, eIn); V.land = 'land'; P.land = 'tumble'; yield 0.16; E.timeScale = 1; yield 0.34;
        ring(V.x, 0, 70, 0.22, 0.4, 28, 5); shake(3); kick(0, 6, 3); sfx('step', 0.5); yield 0.08; ring(P.x, 0, 40, 0.22, 0.4, 28, 4); skidBack(P, -1, 30, 0.5); burst('shard', P.x, -90, 10, PI / 2, 1, 1); yield 0.5; play(P, 'rise', 0.24); yield 0.2; play(V, 'rise', 0.2); yield 0.2; st.opts.flash = 1; sfx('thunder'); cut(V, 'slash2', 0.1); yield 0.1; curCol = 31; arc(V, 0, 34, 1); st.opts.flash = 0; yield 0.36;
      } else if (from === 2) { st.setAct(to, a); P.x = P.px = clamp(P.x, 20, 160); yield* outOfDark(); }
      else {                                   // the face comes off
        play(V, 'kneel', 0.2); cam.zf = 1.4; cam.fast = 3; yield 0.24; play(V, 'rise', 0.3); yield 0.3; darkT = 0.7; play(V, 'unmask'); yield 0.4; sfx('mask_off'); burst('shard', V.x + (V.flip ? -10 : 10), -36, 5, -PI / 2, 3); punch(0.06); yield 0.36; darkT = 1; yield 0.5; sfx('tick', 0.6); yield 0.4;
        black = 1; yield 0.3; st.setAct(to, a); d = P.x < V.x ? 1 : -1; P.x = P.px = 90 - d * 31; V.x = V.px = 90 + d * 31; V.y = P.y = 0; play(V, 'idle'); play(P, 'idle'); face(P); face(V); cam.hold = 90; cam.zf = 1; cam.foc = 90; cam.zt = 1; impact(2, 1, 1, 1); sil.t = 78;
        sfx('bell', 0.6); yield 0.1; black = 0.6; yield 0.12; black = 0.2; yield 0.12; black = 0; ring(90, 3, 60, 0.2, 1, 28, 2); yield 0.5; play(P, 'tell_S', 0.4, 0, 3); play(V, 'tell_S', 0.4, 0, 3); ring(90, 3, 130, 0.2, 1.4, 10, 3); sfx('guard_up', 0.7); yield 0.7;
      }
      if (V.clip !== 'idle') play(V, 'idle'); play(P, 'idle'); face(P); face(V); cam.hold = null; cam.zf = 0; cam.fast = 6; st.busy = false;
    };

    // ---------------------------------------------------------------- the last choice, and the other ending
    st.end = function* (kind) {
      var d, k, m;
      reset(); d = sgn(V.x - P.x); face(P); face(V); st.top = 'p'; cam.fast = 3; curCol = 9; play(V, 'kneel', 0.2);
      if (kind === 'S') {
        go(P, V.x - d * 60, 0.4, eIO); cam.zf = 1; yield 0.5; play(P, 'tell_S', 0.5, 0, 3); yield 0.9; impact(2, 1, 1, 1); sil.t = 34; cut(P, 'slash2', 0.05); P.trail = 0.2; go(P, V.x + d * 52, 0.14, eOut); yield 0.05; line(V.x - d * 240, -24, V.x + d * 240, -24, 6, 0.8, 28); sfx('whoosh_s', 0.6); E.hitStop(0.2); yield 0.8;
        sfx('final_blow'); V.white = 30; shake(3); play(V, 'death'); ring(V.x, 3, 160, 0.2, 1.6, 10, 3); for (k = 0; k < 8; k++) { burst('ember', V.x + rnd(-9, 9), -rnd(4, 30), 5, -PI / 2, 1.4, 1.2); burst('ash', V.x + rnd(-9, 9), -rnd(4, 30), 3, -PI / 2, 2, 1.2); yield 0.12; } play(P, 'rise', 0.3); yield 0.6;
      } else if (kind === 'G') {               // the blade goes down
        go(P, V.x - d * 48, 0.4, eIO); cam.zf = 1.3; yield 0.5; play(P, 'tell_S', 0.4, 0, 3); yield 0.9; play(P, 'bow', 0.7); sfx('guard_up', 0.6); yield 0.8; k = prop(0, 'sword', P.x + d * 12, -20, d * 4, 0, 2 * d); yield 0.5; play(V, 'rise', 0.4); yield 0.5; play(V, 'bow', 0.6); yield 0.8; ring(V.x, 3, 60, 0.2, 1, 28, 2);
        for (k = 0; k < 5; k++) { V.alpha = 1 - (k + 1) * 0.2; burst('ash', V.x, -20, 4, -PI / 2, 2); ring(V.x, 3, 22 + k * 8, 0.2, 0.7, 28, 2); yield 0.18; } V.hidden = true; cam.hold = P.x; yield 0.6;
      } else {                                 // and the mask changes hands
        go(P, V.x - d * 44, 0.6, eIO); cam.zf = 1.42; yield 0.7; play(P, 'kneel', 0.3); sfx('bow'); yield 0.5; m = (P.x + V.x) / 2; ring(m, 3, 26, 0.24, 0.9, 10, 2); sfx('splash', 1.2, 0.6); k = prop(0, 'mask', m, 0, 0, 0, 0); k.stuck = true; E.tween(k, 'y', -20, 0.7, 'out'); yield 0.8; E.tween(k, 'x', P.x + d * 7, 0.5, 'io'); E.tween(k, 'y', -15, 0.5, 'io'); sfx('mask_off', 0.9); yield 0.5;
        sfx('phase2', 0.7); impact(2, 1, 1, 1); sil.t = 30; ring(P.x, -28, 90, 1, 0.8, 19, 5); shake(3); pr[0].on = false; yield 0.3; P.who = 'rival'; P.mask = 'porcelain'; P.tcol = 17; play(P, 'idle'); play(V, 'death'); for (k = 0; k < 6; k++) { burst('ash', V.x, -16, 6, -PI / 2, 2.4, 1.2); yield 0.12; } yield 0.5; P.flip = !P.flip; cam.zf = 1; yield 0.7;
      }
    };
    st.defeat = function* () {
      var d;
      reset(); d = sgn(P.x - V.x); st.top = 'r'; cam.fast = 3; cam.zf = 1.36; play(P, 'stagger'); yield* slowmo(0.4, 0.6); play(P, 'kneel', 0.3); sfx('step', 0.5); puff(P.x, 0, true); yield 0.5; cam.hold = P.x; play(P, 'death'); burst('ash', P.x, -20, 20, -PI / 2, 2.4, 1.1); yield 0.6; cut(V, 'slash2', 0.12); yield 0.12; curCol = 19; blood(V.x + (V.flip ? -20 : 20), -10, 5, V.flip ? PI : 0); yield 0.4; V.flip = !V.flip; play(V, 'idle'); go(V, V.x - d * 40, 1.4, eIO); yield 0.8;
    };

    st.cam = cam;
    // The vocabulary, for finishers written elsewhere (src/scenes/_trials.js).
    st.kit = { play: play, pose: pose, cut: cut, go: go, hop: hop, lift: lift, halt: halt, line: line, ring: ring, spark: spark, slash: slash, arc: arc, puff: puff, scar: scar, burst: burst,
      blood: blood, kick: kick, shake: shake, punch: punch, impact: impact, blow: blow, blink: blink, vanish: vanish, ghost: ghost, dashTo: dashTo, skidBack: skidBack, slowmo: slowmo, reset: reset, face: face,
      tink: tink, dark: function (k) { darkT = k; }, black: function (k) { black = k; }, silhouette: function (n) { impact(2, 1, 1, 1); sil.t = n; }, eIn: eIn, eOut: eOut, eIO: eIO, eLin: eLin, eDash: eDash,
      settle: settle, rush: rush, meet: meet, fire: fire, apart: apart, brace: brace, edge: edge, bl: bl, HIT: HIT, CLD: CLD };
    st._ex = function () { return [VW.ex || 0, VW.sw]; };                       // for the harness: left edge and width of the view
    st.setAct(1, {});
    return st;
  }

  R.Stage = { create: create, BREATH: BREATH };
})(globalThis.RIVAL = globalThis.RIVAL || {});
