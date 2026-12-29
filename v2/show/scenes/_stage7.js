// SHOW ME MY RIVAL - the seventh fight's stage: camera, actors, effects and the choreography (SEVENTH.md).
// Not a scene. duel.js owns the rules, the HUD and the clock; this file owns every movement of duel 7.
//
// World space: x grows right, y is negative upwards, y = 0 is the floor. The world is rendered at 1:1 into an
// offscreen canvas and blitted through the camera, so every zoom level stays pixel-crisp.
// Everything drawn per frame lives in typed-array pools; only starting an exchange allocates (its generators).
//
//   st = R.Stage.create({ sfx(name, {pitch, vol}), getArena() -> {y, h}, getFloorY() })     st.update(dt)  st.draw(g)
//   st.setAct(1..7, opts)   st.setArena({ back, front, style, bounds, walls, opts })
//   *st.enter(act)  *st.transition(from, to, opts)  *st.tell(move, x)  *st.exchange(res, x)  st.breathe(on)
//   *st.stagger(side)  *st.posture(side)  *st.finisher(move, act, final)  *st.end(kind)  *st.defeat()
//   st.setWheel({ spokes, i } | null)  *st.turnWheel(i, { resist, unlearned })  *st.arm(spokes)  st.wheelTop()
//   *st.toll(3|2|1|0)  *st.bet(move, stake)  *st.yank(side)  *st.late(move, result, hit)
//   st.long: something is playing that a tap may cut short with st.skip = true.  *st.quick(gen): the same for a sequence of yours.
(function (R) {
  'use strict';
  var GRADE = { S: 18, G: 21, F: 30 };

  var bladeCv = {};                          // the wheel's blades, baked once for every fight of the session
  function none() {}
  var QUIET_HIT = { peak: none, slabs: none, chips: none, dust: none, gash: none, after: none, lamp: none, hush: none, hot: none, speed: none, gust: none };
  var E = null, W = 180, BREATH = 0.12, WL = -132, WR = 312, VL = -150, VR = 330, PI = Math.PI;
  var CLD = 42, HIT = 30;                      // feet distance at which blades cross / at which a cut lands
  var OPP = { 1: 'rival', 2: 'rival2', 3: 'rival2', 4: 'mirror', 5: 'rival2', 6: 'rival2', 7: 'rival2' };
  // Stand-ins for clips the sprite sheet may lack: [clip, first frame, last frame]
  var ALT = {
    dash: ['tell_F', 2, 4], leap: ['tell_S', 0, 2], air: ['tell_S', 2, 3], fall: ['strike', 0, 1], spin: ['strike', 1, 4], parry: ['guard', 1, 3],
    slash2: ['strike', 0, 4], thrust: ['feint', 3, 5], land: ['tell_F', 0, 1], launch: ['hit', 1, 2], tumble: ['stagger', 2, 4],
    swept: ['guard', 1, 2], twisted: ['hit', 1, 2], sway: ['hit', 1, 2], sinking: ['clash', 0, 0], low: ['strike', 0, 3], kneel: ['stagger', 3, 5], rise: ['clash', 2, 3], bow: ['taunt2', 0, 2], lock: ['clash', 0, 0], skid: ['hit', 1, 2], sheathe: ['tell_F', 0, 3], iai: ['strike', 3, 4],
    unmask: ['stagger', 0, 5]
  };
  var WANT = { S: 72, G: 62, F: 84 };

  function hex(i) { return R.Pal.hex[i]; }
  // In the seventh fight's own places everybody has a body of twice the density (src/art/rig7.js), as soon as it is drawn; q = the room of another duel.
  function body(who, q, act) { return q || !R.Art.body7 || !R.Lens7 ? who : who === 'player' ? R.Art.body7('ash7', who) : /^(rival2?|mirror)$/.test(who) ? R.Art.body7('k' + act, who) : who; }
  function ashen(a) { return a.who === 'player' || a.who === 'ash7'; }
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
  function eJerk(p) { var k = Math.min(2, Math.floor(p * 3)), f = Math.min(1, (p * 3 - k) * 2.6); return p >= 1 ? 1 : (k + f + Math.sin(f * PI) * 0.12) / 3; }        // pulled, and pulled, and pulled
  function eHop(p) { return p + Math.sin(p * 2 * PI) * 0.045; }          // sideways in a leap: a little quicker off the floor and into it than at the top
  // how much of a leap's height there is at p: up in 45 percent of the time, slower and slower; 12 percent hung there; then it drops
  function arch(p) { if (p < 0.45) { p = 1 - p / 0.45; return 1 - p * p; } if (p < 0.57) return 1; p = (p - 0.57) / 0.43; return p >= 1 ? 0 : 1 - p * p; }
  function beat3(k, t) { return t * (k % 3 === 2 ? 1.6 : 0.76); }          // blows in a row: short, short, long
  function eDash(p) { return p < 0.3 ? p * p * 2.2 : 1 - Math.pow((1 - p) / 0.7, 2.4) * 0.802; }     // a coil, then all of it at once

  // ------------------------------------------------------------------ actors
  function actor(who, x, flip) {
    return { who: who, mask: null, x: x, y: 0, flip: !!flip, anim: 'idle', clip: 'idle', def: null, t: 0, f0: 0, f1: 0, seg: 0, rate: 1, pre: 0,
      white: 0, hidden: false, alpha: 1, tint: 0, trail: 0, tcol: 17, gAcc: 0, land: '', next: '', nextT: 0, stance: null, vx: 0, px: x, airborne: false,
      mx0: 0, mx1: 0, mt: 0, md: 0, me: eLin, my0: 0, my1: 0, mh: 0, yt: 0, yd: 0, ye: eLin, skid: 0, dAcc: 0, free: false, down: false, hurt: 0, drift: 0, sink: false, str: 0, pale: 0, getup: false, haste: 1, after: 1, glide: false,
      opt: { flip: false, mask: undefined, white: false, alpha: 1 } };
  }
  function resolve(a, name) {
    var d = R.Art.anim(a.who, name), m;
    a.next = ''; a.anim = name; a.clip = name; a.def = d; a.f0 = 0; a.pre = 0; a.rate = 1; a.haste = 1; a.t = 0; a.seg = 0;
    if (!d) {
      m = ALT[name] || ['idle', 0, 0];
      a.clip = m[0]; a.def = R.Art.anim(a.who, m[0]) || R.Art.anim('player', 'idle');
      if (!R.Art.anim(a.who, m[0])) a.clip = 'idle';
      a.f0 = Math.min(m[1], a.def.n - 1); a.f1 = Math.min(m[2], a.def.n - 1);
      a.seg = 0.07 * (a.f1 - a.f0 + 1);
    } else a.f1 = d.n - 1;
  }
  // play a clip; with sec, stretch it (or frames from..to of it) over that time and hold the last frame
  // On the still water both bodies do one thing until the blow lands: what the leader plays, the other plays; what the
  // other was told to play waits.
  var LEAD = null, ECHO = null, SWING = null;
  function play(a, name, sec, from, to) {
    if (ECHO === a) return;
    if (LEAD === a) play0(ECHO, name, sec, from, to);
    play0(a, name, sec, from, to);
  }
  function play0(a, name, sec, from, to) {
    resolve(a, name); if (name !== 'launch' && name !== 'tumble') a.getup = false;
    if (from !== undefined && a.clip === name) { a.f0 = clamp(from, 0, a.def.n - 1); a.f1 = to === undefined ? a.def.n - 1 : clamp(to, 0, a.def.n - 1); }
    if (sec > 0) a.seg = sec;
    else if (from !== undefined && a.clip === name) a.seg = 0.07 * (a.f1 - a.f0 + 1);
    a.down = name === 'kneel' || name === 'tumble' || name === 'death';
    a.stance = null;
  }
  function pose(a, name, f) { play(a, name, 0.001, f, f); }
  // play an attack so that its contact frame lands exactly `lead` seconds from now
  function cut(a, name, lead) {
    if (ECHO === a) return;
    if (SWING && lead >= 0.05 && name !== 'parry') SWING(lead, a);
    if (LEAD === a) cut0(ECHO, name, lead);
    cut0(a, name, lead);
  }
  function cut0(a, name, lead) {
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
    go(a, x, sec, eHop);
    a.my0 = a.y; a.my1 = y1 || 0; a.mh = h; a.yt = 0; a.yd = sec; a.ye = eLin; a.airborne = true;
  }
  function lift(a, y, sec, ease) { a.my0 = a.y; a.my1 = y; a.mh = 0; a.yt = 0; a.yd = sec; a.ye = ease || eOut; a.airborne = true; }
  function halt(a) { a.md = 0; a.yd = 0; }

  // ------------------------------------------------------------------ silhouettes (afterimages, impact frames)
  function ghostCv(def, who, clip, f, flip, col, dith) {
    var row = def.gc || (def.gc = []), k = ((f * 2 + (flip ? 1 : 0)) * 32 + col) * 3 + dith, cv = row[k], img, x, y;
    if (cv) return cv;
    if (def.hd) return (row[k] = R.Art.ghost7(who, clip, f, flip, col, dith));
    img = R.Pix.solid(R.Art.frameImg(who, clip, f), col);
    if (dith) for (y = 0; y < img.h; y++) for (x = 0; x < img.w; x++) if (dith === 1 ? ((x + y) & 1) : ((x & 1) || ((y + (x >> 1)) & 1))) img.d[y * img.w + x] = 0;
    if (flip) img = R.Pix.flipX(img);
    return (row[k] = R.Pix.toCanvas(img));
  }
  function drawGhost(g, def, who, clip, f, flip, col, dith, x, y, snap) {
    var cv = snap || ghostCv(def, who, clip, f, flip, col, dith);
    if (cv.hd) { R.Art.put7(g, cv, x, y); return; }        // a body of twice the density (src/art/rival7.js) places itself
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
    E = R.Engine; VL = -150; VR = 330; WL = -132; WR = 312;
    var st = { p: actor('player', 40, false), r: actor('rival', 130, true), act: 1, opts: {}, BREATH: BREATH, fx: R.FX.create(220), clock: 0, busy: false, last: '', aux: null };     // aux: { step(dt, rdt), draw(g, layer, fy, ox, still, mode) }: bodies of a movement's own (_six7.js). off: a body the camera does not follow yet
    var P = st.p, V = st.r;
    if (!CVS) CVS = { cv: document.createElement('canvas'), warm: document.createElement('canvas'), mask: R.Pix.toCanvas(R.Pix.parse(MASK)) };
    var cv = CVS.cv, wg; cv.width = W; cv.height = 210; wg = cv.getContext('2d', { alpha: false }) || cv.getContext('2d');
    wg.imageSmoothingEnabled = false;
    var warmCv = CVS.warm, warmG; warmCv.width = warmCv.height = 1; warmG = warmCv.getContext('2d');
    var cam = { x: 0, z: 1, foc: 90, zt: 1, punch: 0, kx: 0, ky: 0, roll: 0, rollT: 0, sh: 0, creep: 0, look: 0, fast: 6, hold: null, zf: 0, up: 0, low: 4, wait: 0, y0: 0, y1: 0 };
    var acam = { x: 0, y: 0, z: 1 }, aopt = { floorY: 138, k: 0, souls: 0, held: null, flash: 0, top: 0, bottom: 170 };
    var breathing = false, moved = false, frozenN = 0, dark = 0, darkT = 0, dim = 0, black = 0;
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
    var TN = 3, pr = []; while (pr.length < TN) pr.push({ on: false, kind: '', x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, stuck: false, col: 9, t: 0, move: null, gd: 0, gt: 0, gx: 0, gy: 0, g1: 0, g2: 0 });
    var i;
    for (i = 0; i < DN; i++) dt_[i] = 9;

    // to: whom a blow hits ('p' the player). A move that does not say so has just turned that body white
    function sfx(n, p, v, x, to) { if (ff) return; if (st.dull) n = st.dull[n] || n; if (n === 'hit' && !to && P.white > 0 !== V.white > 0) to = P.white > 0 ? 'p' : 'r'; SO.to = to; SO.pitch = p || 1; SO.vol = v === undefined ? 1 : v; SO.near = SO.left = SO.rate = SO.w = SO.pan = undefined; if (x && typeof x === 'object') { SO.near = x.near; SO.left = x.left; SO.rate = x.rate; SO.w = x.w; SO.pan = x.pan; x = x.sec; } SO.dmg = SO.sec = x; if (o.sfx) o.sfx(n, SO); }
    var SO = { pitch: 1, vol: 1 }, ff = false;
    SWING = function (lead, a) { if (R.Art.hit7) R.Art.hit7.wind(a, lead); sfx('swing', 1, 0.6, lead); };
    function hold(s) { if (ff) return; holdTo = 0; if (st.long && s > 0.06) { holdTo = E.real + s; s = 0.05; } E.hitStop(s); }      // in a long sequence the stop is fed frame by frame, so that a tap can end it. E.real begins at 0 again in every scene while the stage is kept: an end left over from the scene before must not count (the duel stood still for minutes)
    var holdTo = 0;
    function ts(v) { if (!ff) E.timeScale = v * base * (st.pace || 1); }      // st.pace: a way over that has been seen before (_altar.js)
    var base = 1;                              // the still water runs slower: every phrase of act 4
    var WET = false, QUIET = false;            // rain on slate, still water

    // ---------------------------------------------------------------- effects
    function ghost(a, col, life, vx) {
      if (a.sink || a.offX || a.offY || !vx && WAS && (a === P ? leapt(a, WAS[0]) : a === V && leapt(a, WAS[1]))) return;      // no trail of a place where the picture has not carried him yet
      var q = gh[gi = (gi + 1) % GN];
      q.life = q.l0 = life || 0.16; q.def = a.def; q.who = a.who; q.clip = a.clip; q.f = frameOf(a); q.flip = a.flip; q.x = a.x; q.y = a.y; q.col = col || a.tcol; q.vx = vx || 0;
      q.snap = a.def.hd && (!arena || arena.light) ? q.own = R.Art.snap7(a, q.own || null, q.col) : null;
    }
    // a shape that stays: whole, in one colour, until its time is over (a ghost is a trail, and thins out at once)
    var holes = [];
    function hole(a, col, life) {
      holes.push({ life: life || 1, def: a.def, who: a.who, clip: a.clip, f: frameOf(a), flip: a.flip, x: a.x, y: a.y, col: col, snap: a.def.hd ? R.Art.snap7(a, null, col) : null });
      if (holes.length > 6) holes.shift();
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
    function impact(mode, bg, a, b) { if (hd && !arena && !ff && R.Art.hit7 && R.Art.hit7.peak(mode, bg)) return; sil.t = 2; sil.mode = mode; sil.bg = bg; sil.a = a; sil.b = b; }
    function blood(x, y, n, dir) { if (hd && R.Art.fx7 && R.Art.fx7.burst('blood', x, y, n, dir, 1.3, 1.25, st)) return; BO.dir = dir; BO.spread = 1.3; BO.speed = 1.25; BO.colors = null; st.fx.burst('blood', x, y, n, BO); }
    function burst(k, x, y, n, dir, spread, speed) { if (hd && R.Art.fx7 && R.Art.fx7.burst(k, x, y, n, dir, spread, speed || 1, st)) return; BO.dir = dir; BO.spread = spread; BO.speed = speed || 1; BO.colors = null; st.fx.burst(k, x, y, n, BO); }
    function prop(k, kind, x, y, vx, vy, va) { var q = pr[k]; q.on = true; q.gd = 0; q.move = null; q.kind = kind; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.a = 0; q.va = va; q.stuck = false; q.t = 0; return q; }
    function glide(q, x, y, t) { q.gx = q.x; q.gy = q.y; q.g1 = x; q.g2 = y; q.gt = 0; q.gd = t; }
    function clearFx(keep) {
      var k;
      if (R.Art.fx7) R.Art.fx7.clear(keep);
      for (k = 0; k < GN; k++) gh[k].life = 0;
      for (k = 0; k < SN; k++) sl[k].t = 9;
      for (k = 0; k < LN; k++) ln[k].t = 9;
      for (k = 0; k < RN; k++) rg[k].t = 9;
      for (k = 0; k < KN; k++) kl[k] = 0;
      for (k = 0; k < DN; k++) dt_[k] = 9;
      for (k = 0; k < CN && !keep; k++) cr[k].t = 99;
      for (k = 0; k < TN; k++) if (!keep || !pr[k].stuck) pr[k].on = false;
      st.fx.clear();
    }

    // ---------------------------------------------------------------- act
    // Duels 1 to 6: a place of the caller's own, fought in the manner of one of the seven styles.
    // q: { back(g, t, cam, o), front(g, t, cam, o), style: 1..7, tag (a letter: phrases added with it belong to this room), bounds: [x0, x1], walls: [x|null, x|null], opts }
    // light(q, t, cx, fy, o, st): the room is drawn through R.Lens7 and lights itself, as R.Art.look7 does for the seventh fight.
    // or, for a room with its own live options: { o, mirror (reflections), glow (their strength), wet }; o gets floorY, top and bottom, and bounds are then what the camera may show.
    // opts: as setAct's, and strings (style 6 in this room hangs you on them), rim, wet / quiet (rain on the ground, a mirror of water underfoot).
    st.setArena = function (q) {
      arena = q || null;
      if (q) { q.o = q.o || null; applyAct(q.style || 1, q.opts, q); }
    };
    st.setAct = function (act, a) { arena = null; if (R.Art.page12) R.Art.page12.under.length = 0; applyAct(act, a, null); };
    function applyAct(act, a, q) {
      a = a || {};
      bounds[0] = q && q.bounds ? q.bounds[0] : -132; bounds[1] = q && q.bounds ? q.bounds[1] : 312;
      walls[0] = q && q.walls ? q.walls[0] : null; walls[1] = q && q.walls ? q.walls[1] : null;
      if (q && q.o) { bounds[0] += 18; bounds[1] -= 18; }
      if (act === 9 && !q && R.Art.step7 && R.Art.step7(a) === 3) { bounds[0] = 16; bounds[1] = 164; }      // a little island: nobody fights on the water (place7_9b.js)
      if (act === 11 && !q) { bounds[0] = -18; bounds[1] = 198; }                    // the beam has two ends (place7_11.js)
      useBounds();
      if (R.Audio && R.Audio.place) R.Audio.place(q ? q.id || null : act);      // what the floor, the steel and the air of this place sound like (audio/fight.js)
      st.act = act; st.opts = a; WET = q ? !!(a.wet || q.wet) : act === 2; QUIET = q ? !!a.quiet || !!q.o && act === 4 : act === 4;
      P.who = body(a.swap ? 'rival' : (a.pwho || 'player'), q, act); P.mask = a.pmask || null;
      V.who = body(a.swap ? 'player' : (a.who || OPP[act] || 'rival'), q, act); V.mask = a.mask || null;
      P.tcol = ashen(P) ? 13 : 17; V.tcol = V.who === 'rival2' ? 29 : ashen(V) ? 13 : act === 2 ? 9 : 17;
      if (act === 4) { P.tcol = 2; V.tcol = 16; }
      play(P, 'idle'); play(V, 'idle');
      rim = a.rim !== undefined ? a.rim : q ? 0 : RIM[act] || 0;
      dark = darkT = 0; cam.zf = 0; cam.hold = null; wh.host = null;
      st.tip = tipV = 0; st.opts.over11 = false;
      st.rise = act === 10 && !q ? -34 : act === 11 && !q ? -30 : 0;                 // the ballroom needs floor enough for a whole reflection
      clearFx(); warmUp(); wheelHome();
    }
    var DIMB = { 3: 0.75, 5: 0.5, 6: 0.5, 7: 0.12 }, DIMI = { 3: 0.25, 5: 0.25, 6: 0.25 };      // how far the room steps back while blades move, and before
    var WALLS = { 1: [-70, 245], 5: [-60, 254] };
    var rim = 0, RIM = { 1: 7, 2: 8, 3: 7, 4: 9, 5: 9, 6: 10, 7: 9 };
    // A pool of shade behind the two of them, and a step more light on the hood: bodies are told from walls by value.
    var BAND = { 1: 0.42, 2: 0.4, 3: 0.2, 5: 0.86, 6: 0.8, 7: 0.5 }, LIT = { 1: 1, 2: 1, 3: 1, 5: 1, 6: 1, 7: 1 }, LITMAP = { 15: 14, 14: 13, 13: 12, 12: 11 }, bandCv = null;
    function band(g, fy) {
      var c, x, y, u, q, b, BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      if (arena || !BAND[st.act]) return;
      if (!bandCv) {                           // ordered dither in two depths, never a smooth fade
        bandCv = document.createElement('canvas'); bandCv.width = W; bandCv.height = 96; c = bandCv.getContext('2d'); c.fillStyle = hex(1);
        for (y = 0; y < 96; y++) for (x = 0; x < W; x++) { u = clamp(y < 46 ? y / 46 : 1, 0, 1) * 2; q = (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16; b = Math.floor(u) + (u % 1 > q ? 1 : 0); if (b) { c.globalAlpha = b > 1 ? 0.78 : 0.42; c.fillRect(x, y, 1, 1); } }
      }
      g.globalAlpha = BAND[st.act]; g.drawImage(bandCv, 0, fy - 95); g.globalAlpha = 1;
    }
    function drawLit(g, a, f, x, y) {
      var d = a.def, row = d.lit || (d.lit = []), k = f * 2 + (a.flip ? 1 : 0), img, cv2 = row[k];
      if (!cv2) { img = R.Pix.remapped(R.Art.frameImg(a.who, a.clip, f), LITMAP); if (a.flip) img = R.Pix.flipX(img); cv2 = row[k] = R.Pix.toCanvas(img); }
      g.drawImage(cv2, Math.round(x) - (cv2.width >> 1), Math.round(y) - cv2.height);
    }
    function roomOpts(h, fy) { var o = arena.o || aopt; if (o !== aopt) { o.floorY = fy; o.top = 0; o.bottom = h; } return o; }
    var arena = null, bounds = [-132, 312], walls = [null, null];
    function useBounds() { WL = bounds[0]; WR = bounds[1]; VL = Math.min(WL - 18, (WL + WR) / 2 - 90); VR = Math.max(WR + 18, (WL + WR) / 2 + 90); }
    st.anchor = null;                          // world x the pair works its way to between exchanges; the Rival stands on its far side
    st.flipY = false;                          // the whole picture upside down
    function warmUp() {
      var k, j, who, names = ['idle', 'tell_S', 'tell_G', 'tell_F', 'strike', 'guard', 'feint', 'hit', 'stagger', 'clash'];
      for (k in ALT) names.push(k);
      warm.length = 0; warmI = warmF = warmFl = 0;
      if (P.def && P.def.hd && st.act === 7) for (j = 0; j < GLASS.length; j++) if (R.Art.anim(P.who, GLASS[j])) warm.push(P, GLASS[j]);      // the late mirror shows you, not him: what you do most, first
      for (k = 0; k < 2; k++) { who = k ? P : V; if (k && warm[0] === P) continue; if (who.def && who.def.hd && st.act !== 7) continue; for (j = 0; j < names.length; j++) if (R.Art.anim(who.who, names[j])) warm.push(who, names[j]); }
    }
    var GLASS = ['tell_S', 'tell_G', 'tell_F', 'strike', 'slash2', 'thrust', 'leap', 'parry', 'guard', 'dash', 'skid', 'land', 'feint', 'idle', 'hit', 'stagger', 'launch', 'tumble', 'clash', 'air', 'fall', 'rise'];
    function warmStep() {                      // bake one unseen frame per tick, so no blow ever pays for its own art
      var a, d;
      if (warmI >= warm.length || !breathing && warm[warmI].def.hd) return;
      if (warm[warmI].def.hd && !R.Art.soon7(warm[warmI].who, warm[warmI + 1], warmF, warmOpt(warm[warmI]).mask, 1.5)) return;      // his cloth first, a few steps of it a frame
      a = warm[warmI]; d = R.Art.anim(a.who, warm[warmI + 1]);
      if (d && a === P && d.hd && st.act === 7) R.Art.pale7(warmG, a.who, warm[warmI + 1], warmF, !!warmFl, 0, 0, false); else if (d) R.Art.fighter(warmG, a.who, warm[warmI + 1], warmF, 0, 0, warmOpt(a));
      if (!warmFl) warmFl = 1; else { warmFl = 0; warmF++; }
      if (!d || warmF >= d.n) { warmF = 0; warmFl = 0; warmI += 2; }
    }
    function warmOpt(a) { WO.flip = !!warmFl; WO.mask = a.mask || undefined; return WO; }
    var WO = { flip: false, mask: undefined };

    st.breathe = function (on) {
      if (on && !breathing && !QUIET) { BO.dir = -PI / 2; BO.spread = 3; BO.speed = 0.7; BO.colors = null; st.fx.burst(st.act === 1 ? 'ember' : 'ash', (P.x + V.x) / 2, -24, 5, BO); }
      breathing = !!on; if (R.Art.hit7) R.Art.hit7.choose(breathing);
    };

    // ---------------------------------------------------------------- update
    // A walk is as quick as the way it covers, and runs backwards when he gives ground with his face to you: its feet were drawn for def.go[0] units a second
    function gait(a) {
      var d = a.def, v; if (!d || d.feet !== 1 || !d.loop || !d.go || !(d.go[0] > 0) || a.seg > 0 || a.glide || !(a.mt < a.md) || a.y < -0.5) return 1;
      v = a.vx * (a.flip ? -1 : 1) / d.go[0]; return Math.abs(v) < 0.25 ? 0.25 * sgn(v) : clamp(v, -3.2, 3.2);
    }
    function step(a, dt) {
      var p, k, sp;
      a.t += (breathing && !arena ? Math.max(dt, rtick * 0.5) : dt) * 1000 * (a.pre > 0 && a.t < a.pre ? a.rate : a.haste) * gait(a);
      if (a.getup && a.clip === 'tumble' && a.y === 0 && a.t >= (a.seg > 0 ? a.seg * 1000 : a.def.total)) { face(a); play0(a, 'rise'); a.haste = a.after; }
      if (a.next) { a.nextT -= dt; if (a.nextT <= 0.001) play0(a, a.next); }
      if (a.white > 0) a.white -= dt * 1000;
      if (a.hurt > 0) a.hurt -= dt;
      if (a.mt < a.md) { a.mt += dt; p = a.mt >= a.md ? 1 : a.mt / a.md; a.x = a.mx0 + (a.mx1 - a.mx0) * a.me(p); }
      if (a.yt < a.yd) {
        a.yt += dt; p = a.yt >= a.yd ? 1 : a.yt / a.yd; k = a.ye(p);
        a.y = a.my0 + (a.my1 - a.my0) * k - (a.mh ? a.mh * arch(p) : 0);
        if (p === 1 && a.my1 === 0 && a.airborne) {
          a.airborne = false; a.y = 0; if (hd && R.Art.hit7) R.Art.hit7.land(a);
          puff(a.x - 7, -40, true); puff(a.x + 7, 40, true);
          sfx(QUIET ? 'splash' : 'land', 1, 0.7); a.skid = 0.16;
          if (a.land) { play(a, a.land); a.land = ''; }
        }
      }
      if (a.mt < a.md) a.drift = a.mx1 < a.mx0 ? -15 : 15;
      else if (st.busy && !st.long && a.y === 0 && !a.hidden && a.drift) { a.x = clamp(a.x + a.drift * dt, WL, WR); a.drift *= 1 - 0.6 * dt; }      // weight is never quite at rest
      a.vx = dt > 0 ? (a.x - a.px) / dt : 0; a.px = a.x; sp = Math.abs(a.vx);
      if (a.skid > 0) a.skid -= dt;
      if (a.hidden) return;
      if (a.trail > 0) a.trail -= dt;
      if (a.trail > 0 && (sp > 90 || a.yt < a.yd)) { a.gAcc += dt; if (a.gAcc > 0.024) { a.gAcc = 0; if (arena && arena.ghost) ghost(a, arena.ghost[a === P ? 0 : 1], 0.09); else ghost(a, 0, 0.15); } }
      if (sp > 300) { a.dAcc += dt; if (a.dAcc > 0.03) { a.dAcc = 0; k = a.y - rnd(8, 40); line(a.x - sgn(a.vx) * 14, k, a.x - sgn(a.vx) * rnd(34, 60), k, 1, 0.09, a.tcol, 8); if (a.y === 0) puff(a.x - sgn(a.vx) * 10, a.vx * 0.12, false); } }
      else if (a.skid > 0 && a.y === 0 && sp > 34) { a.dAcc += dt; if (a.dAcc > 0.045) { a.dAcc = 0; puff(a.x + sgn(a.vx) * 9, a.vx * 0.35, false); } }
    }

    // While the game waits, the two of them do not. Half steps in and out, each answering the other, in real time.
    var live = 0, rtick = 0, pw = { t: 0, n: 0, wait: 0, u: 1, p0: 0, p1: 0, v0: 0, v1: 0, last: '' };
    function loose(a) { return !a.hidden && !a.down && a.y > -20 && !(a.yt < a.yd) && !(a.mt < a.md && Math.abs(a.mx1 - a.x) > 9) && (a.clip === 'idle' || a.clip.slice(0, 5) === 'tell_'); }
    function prowl(rdt) {
      var d, a, k;
      V.glide = breathing && !!V.def.hd;                       // while you choose he slides, exactly (ART7.md, the wrongness). In a fight he has feet, and so have you, always
      if (st.long || st.still || st.scene || (!breathing && st.busy) || st.anchor !== null) { pw.wait = breathing ? 0 : 0.2; pw.u = 1; pw.n = 0; return; }
      if (breathing && P.y === 0 && !P.hidden && (P.clip === 'land' || P.clip === 'rise')) play(P, 'idle');
      if (pw.u < 1) {
        pw.u = Math.min(1, pw.u + rdt * 3.2); k = eIO(pw.u); d = pw.u === 1 ? 0 : -Math.round(Math.sin(pw.u * PI) * 2.6);
        if (pw.p1 !== pw.p0 && P.yt >= P.yd) P.y = P.def.hd ? 0 : d; if (pw.v1 !== pw.v0 && V.yt >= V.yd && pw.vy === 0) V.y = V.def.hd ? 0 : d;
        if (pw.p1 !== pw.p0) P.x = P.px = pw.p0 + (pw.p1 - pw.p0) * k; if (pw.v1 !== pw.v0) V.x = V.px = pw.v0 + (pw.v1 - pw.v0) * (V.def.hd ? pw.u : k);
        if (pw.u === 1) { a = pw.n & 1 ? P : V; if (loose(a) && a.y === 0) puff(a.x + (a.flip ? 6 : -6), 0, false); }
        return;
      }
      pw.wait += rdt; k = (pw.n ? 0.2 + (pw.n * 7 % 5) * 0.11 : 0.25) - pw.wait; V.soon = k > 0 && k < 0.2 ? k : 0; if (k > 0) return;
      pw.wait = 0; pw.p0 = pw.p1 = P.x; pw.v0 = pw.v1 = V.x; d = sgn(V.x - P.x); k = [-1, 1, 1, -1][pw.n & 3] * (pw.n % 3 === 2 ? 7 : 13); pw.vy = V.y;      // he presses, you give; you press, he gives
      if (loose(V)) { V.md = 0; pw.v1 = clamp(V.x + d * k, WL + 26, WR - 26); } if (loose(P)) { P.md = 0; pw.p1 = clamp(P.x + d * k * 0.75, WL + 26, WR - 26); }
      pw.n++; pw.u = 0;
    }
    // The next place is painted while this one is fought in: a few milliseconds of every frame, so no cut ever waits for it.
    var baked = {}, lastBake = 0, busyT = 0;
    function bakeNext() {
      var r = R.Game && R.Game.run, f = r && r.duelN === 7 && r.form7, k, now = performance.now(), slow = now - lastBake > 21;
      lastBake = now; if (!f || !R.Art.arena7warm || (k = f.indexOf(st.act === 1 ? f[0] : st.act)) < 0) return;
      if (hd && R.Art.PLACE7) {                                     // the painted places: in whole steps, and only while you think
        if (breathing) for (k++; k < f.length; k++) if (!baked[f[k]] && R.Art.PLACE7[f[k]]) { if (R.Art.place7idle(f[k])) baked[f[k]] = true; return; }
        return;
      }
      for (k++; k < f.length; k++) if (!baked[f[k]]) { if (R.Art.arena7warm(f[k], breathing ? (slow ? 3 : 6) : slow ? 1 : 2.5)) baked[f[k]] = true; return; }
    }
    // What this fight and the next will ask for all at once (the impact drawings, the colour cubes) is cut while somebody thinks, a millisecond or two of a frame
    function chores() {
      var r, f, p, k, j, h; if (!breathing || !hd) return;
      if (R.Art.hit7 && !R.Art.hit7.prime(st.act, cv.height, 1.5)) return;
      r = R.Game && R.Game.run; f = r && r.duelN === 7 && r.form7 || null; h = f ? f.indexOf(st.act === 1 ? f[0] : st.act) : -1;
      for (k = 0; k < 2; k++) { p = R.Art.PLACE7 && R.Art.PLACE7[k ? h >= 0 ? f[h + 1] : 0 : st.act]; if (p && p.pals) for (j = 0; j < p.pals.length; j++) if (!R.Lens7.prime(p.pals[j], 1.5)) return; }
    }
    // how near the end of it we are, 0..1: what he has lost, and what hangs in the air between them
    var tense = 0, emb = 0;
    function heat() { return clamp((st.opts.k || 0) * 0.75 + tense * 0.15, 0, 1); }
    function smoulder(rdt) {
      var h = heat(); if (h < 0.35 || V.hidden || QUIET || st.long) return;
      emb += rdt * h * (breathing ? 1.6 : 9); if (emb < 1) return; emb = 0;
      BO.dir = -PI / 2; BO.spread = 1.2; BO.speed = 0.8; BO.colors = null; st.fx.burst(WET ? 'ash' : 'ember', V.x + rnd(-8, 8), V.y - rnd(6, 40), 1, BO);
    }

    st.update = function (dt) {
      var rdt = breathing ? dt / BREATH : dt / clamp(E.timeScale || 1, 0.1, 1), k, q, m, sep, z, f, d, n;
      if (!(dt > 0)) return;
      if (st.still) { rdt = dt; dt *= 0.035; }                                  // press7: a blow held in the air. The eye moves on, the world creeps
      if (rdt > 0.05) rdt = 0.05;
      useBounds(); moved = true; st.clock += dt; frozenN = 0; live += rdt; rtick = rdt; if (!arena && !ff) { prowl(rdt); k = performance.now(); bakeNext(); busyT = performance.now() - k; smoulder(rdt); }
      if (st.tick) st.tick(rdt);
      if (sil.t > 0 && --sil.t <= 0) sil.mode = 0;
      if (st.knot) st.knot.update(dt); if (st.echo) st.echo.update(dt); if (st.heave) st.heave.update(dt); if (st.shape) st.shape.update(dt);
      step(P, dt); step(V, dt); if (P.glass) (P.glass.run || step)(P.glass, dt); if (V.glass) (V.glass.run || step)(V.glass, dt); if (st.each) st.each(dt); stepWheel(dt); stepRoom(dt); if (!X.hidden) step(X, dt); if (!Y.hidden) step(Y, dt); if (st.aux) st.aux.step(dt, rdt);
      st.fx.update(dt);
      for (k = 0; k < GN; k++) { q = gh[k]; if (q.life > 0) { q.life -= dt; q.x += q.vx * dt; } }
      for (k = 0; k < SN; k++) sl[k].t += dt;
      for (k = 0; k < LN; k++) ln[k].t += dt + (rdt - dt) * 0.5;
      for (k = holes.length - 1; k >= 0; k--) if ((holes[k].life -= dt) <= 0) holes.splice(k, 1);
      for (k = 0; k < RN; k++) rg[k].t += dt;
      for (k = 0; k < CN; k++) cr[k].t += dt;
      for (k = 0; k < KN; k++) if (kl[k] > 0) {
        kl[k] -= dt; kvy[k] += kg[k] * dt; kx[k] += kvx[k] * dt; ky[k] += kvy[k] * dt; kvx[k] *= 1 - 2.2 * dt;
        if (ky[k] > 0) { ky[k] = 0; kvy[k] *= -0.4; kvx[k] *= 0.6; }
      }
      for (k = 0; k < DN; k++) if (dt_[k] < 0.4) { dt_[k] += dt; dx_[k] += dv[k] * dt; dv[k] *= 1 - 5 * dt; }
      for (k = 0; k < TN; k++) { q = pr[k]; if (q.on) { q.t += dt; if (q.gd > 0) { q.gt = Math.min(q.gd, q.gt + dt); m = eIO(q.gt / q.gd); q.x = q.gx + (q.g1 - q.gx) * m; q.y = q.gy + (q.g2 - q.gy) * m; } if (!q.stuck && !(q.gd > 0)) {
        q.vy += (q.kind === 'mask' ? 300 : 420) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
        if (q.y >= 0 && q.vy > 0) {
          if (q.kind === 'sword') { q.stuck = true; q.y = 0; q.a = PI / 2 + 0.18 * sgn(q.vx); sfx('clang', 0.7, 0.6); spark(q.x, 0, 6, -PI / 2, 1.6, 120); puff(q.x, 0, true); }
          else { q.y = 0; q.vy *= -0.45; q.vx *= 0.5; sfx('tick', 0.6); puff(q.x, 0, false); if (q.vy > -22) { q.stuck = true; if (q.kind === 'coin') q.on = false; } }
        } } } }
      // camera: chases the midpoint with lag and looks ahead of the momentum
      cam.creep = breathing ? Math.min(1, cam.creep + rdt * 0.4) : Math.max(0, cam.creep - dt * 5);
      if (cam.hold !== null) { m = cam.hold; sep = 80; }
      else if (P.free || P.hidden) { m = V.x; sep = 70; } else if (V.free || V.hidden) { m = P.x; sep = 70; }
      else { m = (P.x + V.x) / 2; sep = Math.abs(P.x - V.x); }
      if (cam.hold === null) for (k = 0; k < 2; k++) { q = k ? Y : X; if (q.hidden) continue; z = Math.min(m - sep / 2, q.x); f = Math.max(m + sep / 2, q.x); m = (z + f) / 2; sep = f - z; }      // the pale ones are in the picture too
      f = Math.min(1, rdt * 5); cam.look += (clamp((P.vx + V.vx) * 0.045, -26, 26) - cam.look) * f;
      cam.foc += (m + cam.look - cam.foc) * Math.min(1, rdt * cam.fast);
      k = V.off ? P.y : Math.min(P.y, V.y);
      z = cam.zf || clamp(188 / (sep + (arena || !wh.on ? 64 : 74)), 1, 1.62);
      z = Math.max(1, Math.min(z, 170 / (72 - k)));                             // a leap needs the sky
      if (arena && arena.bold) { z = (cam.zf ? 1 + (cam.zf - 1) * 1.5 : clamp(188 / (sep + 46), 1.2, 1.7)); z = clamp(z, 1, Math.max(1, Math.min(2, arena.bold(k)))); }      // a 2.0 room: the eye goes in further, and arena.bold says how far a leap allows
      if (arena) z += cam.creep * (0.1 + 0.02 * Math.sin(st.clock * 4));
      else z = breathing || !st.busy && !st.long && !cam.zf ? 1 : z >= 1.75 ? 2 : z >= 1.4 ? 1.5 : z >= 1.15 ? 1.25 : 1;      // whole or evenly spaced pixels wherever the picture comes to rest
      cam.zt += (z - cam.zt) * Math.min(1, rdt * (z < cam.zt ? 12 : arena && arena.bold ? 14 : 8));
      cam.punch *= Math.max(0, 1 - 7 * dt);
      d = Math.max(0, 1 - 11 * dt); cam.kx *= d; cam.ky *= d; cam.roll *= Math.max(0, 1 - 8 * dt); cam.sh *= Math.max(0, 1 - 9 * dt); if (cam.sh < 0.3) cam.sh = 0;
      n = rdt * 6; dim += clamp((arena ? 0 : (st.busy ? DIMB : DIMI)[st.act] || 0) - dim, -n * 0.6, n * 0.6); dark += clamp(darkT - dark, -n, n);
      if (!arena) reach(rdt);
      if (!hd || busyT < 0.4) { warmStep(); chores(); }      // one such thing a frame
      busyT = 0;
    };

    // How far above the floor the picture has to reach (cam.up: six units of air over the higher head, wherever its pose has put it) and how far down (cam.low).
    // Up at once and a little ahead of a leap, down late and slowly, so that a nodding head moves nothing. In the eighth the clock on the sun has to stay in sight as well.
    function reach(rdt) {
      var k, a, u = st.act === 8 ? 134 : 40, now = u, low = -200, y, v;
      for (k = 0; k < 2; k++) {
        a = k ? V : P; v = k ? cam.y1 : cam.y0; if (k) cam.y1 = a.y; else cam.y0 = a.y; if (a.hidden || a.sink || a.off || a.free) continue;
        y = (a.eyeY === undefined ? 50 : a.eyeY) + 12 - a.y; now = Math.max(now, y); v = (v - a.y) / rdt; u = Math.max(u, y, y + clamp(v, 0, 400) * 0.06); low = Math.max(low, a.y + 5, 20 - y);
      }
      if (low < -199) low = 4;
      if (u > cam.up) { cam.up = Math.max(now - 4, cam.up + (u - cam.up) * Math.min(1, rdt * 20)); cam.wait = 0.2; } else if ((cam.wait -= rdt) < 0 && u < cam.up - 5) cam.up += (u + 3 - cam.up) * Math.min(1, rdt * 4);
      cam.low = Math.max(low, cam.low + (low - cam.low) * Math.min(1, rdt * 5));
    }
    function framed() { return hd && !arena && !st.scene; }                     // the scene of the Storm leads its own eye
    // where the floor lies: a leap that is higher than the picture lets it sink, never lower than the tallest phone has it
    function sunk(h, fy) { return arena || st.scene || !R.Lens7 ? fy : fy + clamp(Math.round(cam.up) - fy, 0, Math.max(0, Math.min(h - 6, 178) - fy)); }

    // ---------------------------------------------------------------- draw
    // a body that is drawn live: mode 0 lit, 1 solid in col, 2 cut out with a thread of col, 3 as it was last shown. false: an old body, draw it the old way
    function hdBody(g, a, x, y, mode, col) {
      if (!a.def || !a.def.hd) return false; if (a.hidden) return true;
      if (a.over) { g.save(); g.translate(0, y * 2); g.scale(1, -1); }          // he stands on what is above you, with his feet up (scene7_toll.js)
      R.Art.live7(g, a, x, y, st.clock, mode, col); if (a.over) g.restore(); return true;
    }
    function drawActor(g, a, fy, still) {
      var op = a.opt, x = a.x - ox, y = fy + a.y, f;
      if (a.hidden) return;
      if (a.sink) { a.sink = false; g.save(); g.beginPath(); g.rect(0, 0, W, fy + 1); g.clip(); drawActor(g, a, fy, still); g.restore(); a.sink = true; return; }
      if (still && a.hurt > 0) x += (frozenN >> 1 & 1) ? 1 : -1;            // the body rattles while the world stops
      a.calm = still && frozenN >= 2; if (hdBody(g, a, x, y, a.tint ? 1 : 0, a.tint)) return;
      f = frameOf(a);
      if (a.tint) { drawGhost(g, a.def, a.who, a.clip, f, a.flip, a.tint, 0, x, y); return; }
      if (a === P && rim && !a.white) drawGhost(g, a.def, a.who, a.clip, f, a.flip, rim, 0, x + (V.x < P.x ? -1 : 1), y - 1);
      if (a === V && rim && !hd && !arena && !a.white && a.alpha === 1 && (st.act === 5 || st.act === 6)) drawGhost(g, a.def, a.who, a.clip, f, a.flip, 19, 0, x + (V.x < P.x ? -1 : 1), y - 1);
      op.flip = a.flip; op.mask = a.mask || undefined; op.white = a.white > 0 && (!still || frozenN < (hd ? 2 : 4)); op.alpha = a.alpha;
      if (a.paint && !op.white && a.paint(g, a, f, x, y)) return;
      if (a === P && !hd && !arena && LIT[st.act] && a.who === 'player' && !op.white && a.alpha === 1) { drawLit(g, a, f, x, y); return; }
      R.Art.fighter(g, a.who, a.clip, f, x, y, op);
    }
    function cutout(g, a, fy) {                // black, with a thread of moonlight around it
      var f, x = a.x - ox, y = fy + a.y, c = a === P ? 9 : 19;
      if (a.hidden || hdBody(g, a, x, y, 2, c)) return;
      f = frameOf(a);
      drawGhost(g, a.def, a.who, a.clip, f, a.flip, c, 0, x - 1, y); drawGhost(g, a.def, a.who, a.clip, f, a.flip, c, 0, x + 1, y); drawGhost(g, a.def, a.who, a.clip, f, a.flip, c, 0, x, y - 1);
      drawGhost(g, a.def, a.who, a.clip, f, a.flip, 1, 0, x, y);
    }
    function drawShadow(g, a, fy) {
      var w, x;
      if (a.hidden || a.sink || a.alpha < 0.5) return;
      w = Math.max(6, Math.round(22 + a.y * 0.14)); x = Math.round(a.x - ox);
      g.fillStyle = hex(1); g.fillRect(x - (w >> 1), fy, w, 2); g.fillRect(x - (w >> 1) + 3, fy + 2, w - 6, 1);
    }
    function mirrorOf(g, a, fy) {               // a.glass: what the water shows in place of a (an actor of its own: src/scenes/scene7_water.js)
      var own = a.glass ? 0 : 3; a = a.glass || a; var op = a.opt, m = a.mclip ? R.Art.anim(a.who, a.mclip) : null, mt = a.mrate === 0 ? 0 : a.t;
      if (a.hidden) return;
      g.save(); g.beginPath(); g.rect(0, fy + 1, W, 90); g.clip(); g.translate(0, fy + 1); g.scale(1, st.flipY || !own ? -1 : -0.62);
      op.flip = a.flip; op.mask = a.mask || undefined; op.white = false; op.alpha = (arena && arena.glow || 0.42) * a.alpha;
      if (!m && a.def.hd) { g.globalAlpha = op.alpha; hdBody(g, a, a.x - ox + Math.sin(st.clock * 3) * 0.7, a.y, own); g.globalAlpha = 1; }
      else if (a.tint) { g.globalAlpha = 0.5; drawGhost(g, a.def, a.who, a.clip, frameOf(a), a.flip, a.tint, 0, a.x - ox, a.y); g.globalAlpha = 1; }
      else if (m) R.Art.fighter(g, a.who, a.mclip, mt < m.total ? R.Art.frameAt(m, mt) : m.loop ? R.Art.frameAt(m, mt % m.total) : m.n - 1, a.x - ox + Math.round(Math.sin(st.clock * 3) * 0.7), a.y, op);
      else R.Art.fighter(g, a.who, a.clip, frameOf(a), a.x - ox + Math.round(Math.sin(st.clock * 3) * 0.7), a.y, op);
      g.restore();
    }
    var ox = 0, HANDS = !!(R.Art._a7 && R.Art._a7.DRAW[6]), hand = { x: 90, y: -92 }, strs = [[0, 0], [0, 0], [0, 0], [0, 0]], refl = null;
    function room() {                          // what the arenas want to know about the bodies in them
      var q, d;
      aopt.swing = st.act === 5 ? bell.a : null; aopt.hand = aopt.strings = null; aopt.tilt = 0; aopt.reflect = refl;
      if (st.act !== 6) return;
      hand.x += (P.x - 4 - hand.x) * 0.12; hand.y += ((P.str > 0 ? -104 : -92) + Math.sin(st.clock * 1.4) * 2 - hand.y) * 0.25; q = shoulders(P); d = P.flip ? -1 : 1;
      strs[0][0] = P.x + d * q.x - 8; strs[1][0] = P.x + d * q.x - 2; strs[2][0] = P.x + d * q.x + 3; strs[3][0] = P.x + d * q.x + 9; strs[0][1] = strs[3][1] = P.y + q.y; strs[1][1] = P.y + q.y - 8; strs[2][1] = P.y + q.y - 12;
      if (!P.hidden && !P.sink && !(st.knot && st.knot.on())) { aopt.hand = hand; aopt.strings = strs; aopt.tilt = clamp((P.vx || 0) * 0.004 + Math.sin(st.clock * 1.1) * 0.25 + (P.str > 0 ? 0.6 : 0), -1, 1); }
    }

    // what is in the air, handed to R.Art.fx7 (src/art/fx7.js) in the seventh fight's own places
    var POOL = { ghosts: gh, slashes: sl, lines: ln, rings: rg, scars: cr, props: pr, sparks: { n: KN, x: kx, y: ky, vx: kvx, vy: kvy, life: kl, col: kc }, dust: { n: DN, x: dx_, y: dy_, t: dt_, big: ds } };
    function drawLines(g, fy) {
      var k, q, u, s0, s1;
      for (k = 0; k < LN; k++) { q = ln[k]; if (q.t >= q.life) continue;
        u = q.t / q.life; s0 = u < 0.5 ? 0 : (u - 0.5) * 1.6; s1 = q.life > 0.3 ? 1 : Math.min(1, 0.6 + u * 4);
        g.fillStyle = hex(q.c1); stroke(g, q.x0 - ox, fy + q.y0, q.x1 - ox, fy + q.y1, q.th * (1 - u * 0.6) + (q.th > 1 ? 2 : 0), s0, s1);
        if (q.th > 1) { g.fillStyle = hex(q.c0); stroke(g, q.x0 - ox, fy + q.y0, q.x1 - ox, fy + q.y1, q.th * (1 - u), s0, s1); }
      }
    }
    function drawFx(g, fy) {
      if (hd && R.Art.fx7) { R.Art.fx7.front(g, POOL, ox, fy, st, frozenN); return; }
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
      drawLines(g, fy);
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
        } else if (q.kind === 'rope') { for (u = s; u > -4; u -= 3) { g.fillStyle = hex(1); g.fillRect(c - 2, u - 2, 4, 3); g.fillStyle = hex(24); g.fillRect(c - 1, u - 2, 2, 3); g.fillStyle = hex(12); g.fillRect(c - 1 + ((u / 3 | 0) & 1), u - 2, 1, 2); } }
        else if (q.kind === 'coin') {          // it turns: a disc, a line, a disc. Face up, it says which blow
          th = Math.abs(Math.cos(q.t * (q.va || 9))); if (q.gd > 0) th = 1; r = Math.max(1, Math.round(7 * th));
          for (y = -7; y <= 7; y++) { u = Math.max(1, Math.round(Math.sqrt(56 - y * y) * th)); g.fillStyle = hex(1); g.fillRect(c - u - 1, s + y, u * 2 + 2, 1); if (y > -7 && y < 7) { g.fillStyle = hex(y < -3 ? 22 : y > 3 ? 24 : 25); g.fillRect(c - u + 1, s + y, u * 2 - 2, 1); } }
          if (r > 5) { if (q.move) R.Art.sprite(g, 'mini_' + q.move, c - 3, s - 3); else { g.fillStyle = hex(24); g.fillRect(c - 2, s - 2, 4, 1); g.fillRect(c - 1, s - 1, 2, 4); } }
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
    function no() {}
    var H = R.Art.hit7 ? R.Art.hit7.bind({ st: st, P: P, V: V, hold: hold, col: function () { return curCol; }, off: function () { return !hd || ff; }, body: function (g, a, x, y, m, c, old) { if (!hdBody(g, a, x, y, m, c)) drawGhost(g, a.def, a.who, a.clip, frameOf(a), a.flip, old, 0, x, y); } }) : { peak: no, slabs: no, chips: no, dust: no, gash: no, after: no, lamp: no, hush: no, hot: no, speed: no, gust: no };      // the weight of a blow: H.peak(), H.slabs() ... (ART7.md, "Blows")
    var hd = null;                             // the three layers of R.Lens7, in the seventh fight's own places
    function view() {                          // integer camera: whole source pixels, both fighters kept on screen
      var z = clamp((cam.zt + cam.punch) * (st.near || 1), 1, 2.2), sw = hd ? W / z : Math.round(W / z / 2) * 2, x = cam.foc, lo, hi, m = arena && arena.snug ? 15 : arena && arena.bold ? 23 : 27, k, a, b, jolt = arena ? 0 : clamp(Math.round(cam.roll + tilt), -5, 5);      // a tilt would break every upright line: outside the rooms it is a sideways jolt of whole pixels
      if (arena && Math.abs(cam.roll + tilt) > 0.6 && sw > 166) sw = 166;
      if (framed()) sw = clamp((cam.up + cam.low) * W / cv.height, sw, W);
      if (!P.free && !V.free && !V.off && !P.hidden && !V.hidden) {
        k = arena && arena.snug ? 8 : arena && arena.bold && !(cam.zf > 1.6) ? 15 : arena || !wh.on || wh.mute || cam.zf > 1.7 ? 0 : 17;                  // room for what he carries on his back
        a = Math.min(P.x - m, V.x - m - (V.flip ? k * 0.4 : k)); b = Math.max(P.x + m, V.x + m + (V.flip ? k : k * 0.4));
        if (framed()) for (k = 0; k < 2; k++) { lo = k ? V : P; hi = lo.x + (lo.flip ? 4 - lo.eyeX : lo.eyeX - 4); if (lo.eyeX !== undefined) { a = Math.min(a, hi - 11); b = Math.max(b, hi + 11); } }
        sw = Math.max(sw, Math.min(W, hd ? b - a : Math.ceil((b - a) / 2) * 2));                // never crop a fighter while the zoom catches up
        if (!arena && !hd) sw = even(sw, sw - 5);
        lo = b - sw / 2; hi = a + sw / 2;
        if (lo > hi) x = (lo + hi) / 2; else x = clamp(x, lo, hi);
      } else if (!arena && !hd) sw = even(sw, 0);
      if (!arena && cam.creep > 0) x += Math.sin(live * 0.6) * 3.4 * cam.creep;      // the held breath: the eye drifts, and the room moves behind them
      VW.sw = sw; VW.x = clamp(x + cam.kx + jolt, VL + sw / 2, VR - sw / 2) - sw / 2; if (!hd) VW.x = Math.round(VW.x);
    }
    var wildNow = false, VW = { sw: W, x: 0 }, EVEN = [180, 144, 120, 90];
    function even(sw, min) { for (var k = 0; k < 4; k++) if (Math.abs(sw - EVEN[k]) < 6 && EVEN[k] >= min) return EVEN[k]; return sw; }

    var SLANT = { 3: true, 5: true, 8: true };      // places with slanted edges painted live: cut off at another spot, such an edge comes out a shade different, so their back is always painted whole
    function rowOf(h, fy, sh) {                // the uppermost row of the world that is on the screen
      var top = Math.min(P.hidden ? 0 : P.y, V.hidden || V.off ? 0 : V.y), sy = fy - fy * sh / h, u;
      if (!hd) sy = Math.round(sy); if (fy + top - 62 < sy) sy = Math.max(0, Math.round(fy + top - 62));
      if (framed()) { u = fy - cam.up; sy = Math.min(sy, u); sy = Math.max(sy, Math.min(u, fy + cam.low - sh)); }
      return clamp(sy + (hd ? cam.ky : Math.round(cam.ky)), 0, h - sh);
    }
    function ASKEW(l) { return l.id === 11; }
    // The picture of the hit: whoever strikes has gone as far as his blow needs. A few units short he is carried on to it (c.reach: a whole step; for a blow with the body or the blade only)
    function met() {
      var m = st.meet, q = st.reach, k; if (q) for (k = 0; k < 2; k++) { if (q.was[k] !== undefined && !q.was[k] && (k ? V : P).hurt > 0 && !m) m = { A: k ? P : V, L: k ? V : P, d: sgn(k ? V.x - P.x : P.x - V.x), far: q.far }; q.was[k] = (k ? V : P).hurt > 0; }      // st.reach: the same for the smaller hits on the way, which a move gives by itself
      st.meet = null; if (!m || !R.Rig7 || !R.Rig7.between || !hd) return;
      q = R.Rig7.between(m.A, m.L, m.d, st.clock); if (q === null || q < 0.5 || q > m.far) return; R.Rig7.shift(m.A, m.d * (q + 2.5)); m.A.px = m.A.x; m.A.mx0 += m.d * (q + 2.5); m.A.mx1 += m.d * (q + 2.5);
    }
    // Nobody is suddenly somewhere else. Where a move sets a body down 11 to 64 units (on the Bridge, where they swing across, 100) from where it was drawn a moment ago, the picture carries it over in a tenth of a second; the body
    // itself is already there. Not over a cut: the eye moved too, now or two pictures ago (a room sets them on its floor late), or both of them did, or he was hidden, or the picture is dark; and not when he is hit just now, nor on the ice, where they are pulled along, or in the Hoist, whose floors carry them
    var WAS = [{ on: false, x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, clip: '' }, { on: false, x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, clip: '' }], wasT = 0;
    function leapt(a, w) {      // how far, if it is no step of a run or a leap that begins or ends here
      var x = a.x - w.x, y = a.y - w.y, d;
      if (a.md > 0 && a.mt <= a.md && w.x > Math.min(a.mx0, a.mx1) - 9 && w.x < Math.max(a.mx0, a.mx1) + 9) x = 0; if (a.yd > 0 && a.yt <= a.yd && w.y > Math.min(a.my0, a.my1) - Math.abs(a.mh) - 9 && w.y < Math.max(a.my0, a.my1) + 9) y = 0; d = Math.hypot(x, y);
       return w.on && d > 11 && d > 2.2 * Math.hypot(w.vx, w.vy) + 6 ? d : 0;
    }
    var SEEN = [0, 0, 0], cutN = 0;
    function carry(sy) {
      var k, a, w, c = VW.x + VW.sw / 2, shot = Math.abs(VW.sw - SEEN[0]) > 8 || Math.abs(c - SEEN[1]) > 12 || Math.abs(sy - SEEN[2]) > 12, dt = clamp(E.real - wasT, 0, 0.1), j0 = leapt(P, WAS[0]), j1 = leapt(V, WAS[1]), cut_ = (cutN = shot ? 2 : cutN - 1) >= 0 || j0 && j1 && Math.max(j0, j1) > 30 || black > 0.4 || dark > 0.7 || sil.mode === 1 || arena && (arena.id === 'ice' || arena.id === 'hoist'); wasT = E.real; SEEN[0] = VW.sw; SEEN[1] = c; SEEN[2] = sy;
      for (k = 0; k < 2; k++) {
        a = k ? V : P; w = WAS[k]; u_(w, dt); if (cut_ || a.hidden || !w.on) w.dx = w.dy = 0;
        else if ((k ? j1 : j0) && (k ? j1 : j0) < (arena && arena.id === 'bridge' ? 100 : 64) && !a.instant && !(a.clip !== w.clip && a.def && a.def.contact >= 0 && a.f0 === a.def.contact)) { w.dx = w.x - a.x + w.dx; w.dy = w.y - a.y + w.dy; }
        if (a.hurt > 0 && !(w.hurt > 0) && st.meet) w.dx = w.dy = 0;
        w.hurt = a.hurt; w.vx = a.x - w.x; w.vy = a.y - w.y; w.x = a.x; w.y = a.y; w.clip = a.clip; w.on = !a.hidden;
      }
    }
    function u_(w, dt) { var d = Math.hypot(w.dx, w.dy), n = d - Math.max(d * 16, 170) * dt; if (n < 0.7) w.dx = w.dy = 0; else { w.dx *= n / d; w.dy *= n / d; } }
    function eased(a, f) { var w = WAS[a === V ? 1 : 0], x = a.x, y = a.y; if (!w.dx && !w.dy) return f(); a.x += w.dx; a.y += w.dy; try { f(); } finally { a.x = x; a.y = y; } }
    st.draw = function (g) {
      var A = o.getArena ? o.getArena() : E.lay && { y: E.lay.arenaY, h: E.lay.arenaH }, h = A.h | 0, fy = Math.round((o.getFloorY ? o.getFloorY() : A.y + h - 32) - A.y + (st.rise || 0));
      var k, q, still = !moved && !E.paused, sw, sh, sx, sy, u, n, first, second, near;
      if (still) { frozenN++; if (st.long && !st.skip && E.real < holdTo && holdTo - E.real < 2) E.hitStop(Math.min(0.034, holdTo - E.real)); }
      moved = false; fy = sunk(h, fy);
      if (cv.height !== h) { cv.height = h; wg.imageSmoothingEnabled = false; }
      hd = R.Lens7 && (!arena || arena.light) ? R.Lens7.layers(h) : null;
      var B = hd ? hd.b : wg, A2 = hd ? hd.a : wg, F = hd ? hd.f : wg, wg0 = wg; wg = B;
      k = P.x; q = V.x; if (st.meet || st.reach) met(); if (P.x !== k || V.x !== q) { WAS[0].dx = WAS[0].dy = WAS[1].dx = WAS[1].dy = 0; WAS[0].x = P.x; WAS[1].x = V.x; } view(); sw = VW.sw; sh = hd ? h * sw / W : Math.min(h, Math.round(h * sw / W));
      sx = Math.round((W - sw) / 2); ox = VW.x - sx; if (hd) { ox = Math.round(ox * 2) / 2; sx = VW.x - ox; }                          // the world is drawn 180 wide around the view
      if (ox < VL) { sx += ox - VL; ox = VL; } if (ox > VR - W) { sx += ox - VR + W; ox = Math.max(VL, VR - W); }
      acam.x = ox; aopt.floorY = fy; aopt.bottom = h; aopt.souls = st.opts.souls || 0; aopt.held = V.held = st.opts.held || null; aopt.last = st.opts.last || null; aopt.blows = st.opts.blows; aopt.k = st.opts.k || 0; aopt.shed = st.opts.shed; aopt.tip = Math.round(st.tip || 0); aopt.vw = hd ? R.Lens7.state().sw : sw; aopt.vx = Math.round((ox + clamp(sx + (sw - aopt.vw) / 2, 0, W - aopt.vw)) * 180 / aopt.vw) * aopt.vw / 180 - ox;      // the piece of the picture that the lens is about to show
      aopt.over11 = !!st.opts.over11; aopt.ink = st.opts.ink || null; aopt.drop = st.act === 5 ? bell.drop : 0; aopt.karma = st.opts.karma || null; aopt.flash = Math.max(st.opts.flash || 0, st.act === 5 ? bell.fl : 0); room();
      first = st.top === 'r' ? P : V; second = first === P ? V : P;
      if (hd && st.wild && R.Grit && R.Grit.lay && arena) R.Grit.lay(arena.id, 'back', arena.o);      // a picture of its own is printed with the inks of the room it happens in
      near = false; wildNow = !!(hd && st.wild && st.wild(wg, h, fy)); if (wildNow && R.Grit && R.Grit.lay) R.Grit.lay(null);
      if (wildNow) { /* a picture of its own: the sky, the earth from above (scene7_beat.js) */ } else
      if (hd && R.Art.hit7 && R.Art.hit7.frame(wg, h, ox, fy, frozenN, VW.x + VW.sw / 2)) { /* a drawing for a few hundredths of a second (src/art/hit7.js) */ } else
      if (sil.mode === 1 && frozenN < 8) {                                                     // impact frame: two bodies and a blade, nothing else
        wg.fillStyle = hex(sil.bg); wg.fillRect(0, 0, W, h); if (hd && R.Art.fx7) R.Art.fx7.field(wg, sil, h, ox, fy); drawWheel(wg, 0, fy, V === first ? sil.b : sil.a, 0);
        if (!first.hidden && !hdBody(wg, first, first.x - ox + (first.hurt > 0 ? (frozenN >> 1 & 1) * 2 - 1 : 0), fy + first.y, 1, sil.b)) drawGhost(wg, first.def, first.who, first.clip, frameOf(first), first.flip, sil.b, 0, first.x - ox + (first.hurt > 0 ? (frozenN >> 1 & 1) * 2 - 1 : 0), fy + first.y);
        if (hd && sil.e && !second.hidden) for (k = 0; k < 4; k++) { q = second.x - ox + (k === 0) - (k === 1); u = fy + second.y + (k === 2) - (k === 3); if (!hdBody(wg, second, q, u, 1, sil.e)) drawGhost(wg, second.def, second.who, second.clip, frameOf(second), second.flip, sil.e, 0, q, u); }      // a hairline between the two (R.Art.fx7.field)
        if (!second.hidden && !hdBody(wg, second, second.x - ox, fy + second.y, 1, sil.a)) drawGhost(wg, second.def, second.who, second.clip, frameOf(second), second.flip, sil.a, 0, second.x - ox, fy + second.y);
        if (st.aux) st.aux.draw(wg, 3, fy, ox, still, sil.a);
        wg.fillStyle = hex(sil.a); wg.fillRect(0, fy, W, 1);
        drawFx(wg, fy);
      } else {
        if (hd && !arena && !(fold > 0) && sw < 170) near = R.Lens7.near(clamp(sx, 0, W - sw), rowOf(h, fy, sh), sw, sh, Math.ceil(cam.sh), SLANT[st.act]);
        if (arena) { wg.fillStyle = hex(1); wg.fillRect(0, 0, W, h); if (arena.back) arena.back(wg, st.clock, acam, roomOpts(h, fy)); }
        else if (hd && R.Art.place7 && R.Art.place7(wg, st.act, st.clock, ox, fy, aopt, false)) { if (st.opts.lean) grade(wg, h, st.opts.lean); }
        else if (R.Art.arena7) R.Art.arena7(wg, st.act, st.clock, acam, aopt); else fallbackArena(wg, h, fy, st.act);
        if (dim > 0.1 && !hd) { wg.globalAlpha = Math.round(dim * 8) / 8 * 0.85; wg.fillStyle = hex(1); wg.fillRect(0, 0, W, fy + 1); wg.globalAlpha = 1; }
        if (!hd) band(wg, fy);
        if (dark > 0.02 && !hd) { wg.globalAlpha = Math.round(dark * 4) / 4 * 0.85; wg.fillStyle = hex(1); wg.fillRect(0, 0, W, h); wg.globalAlpha = 1; }
        if (hd && R.Art.fx7) R.Art.fx7.floor(wg, POOL, ox, fy, st); else
        for (k = 0; k < CN; k++) { q = cr[k]; if (q.t < 14) { u = Math.round(q.x - ox); n = q.t > 10 ? q.w >> 1 : q.w; wg.fillStyle = hex(1); wg.fillRect(u, fy + 2, n, 1); wg.fillRect(u + 3 * q.d, fy + 3, n >> 1, 1); if (q.t < 0.5) { wg.fillStyle = hex(20); wg.fillRect(u, fy + 1, n, 1); } } }
        if (st.aux) st.aux.draw(wg, 0, fy, ox, still, sil.mode);
        carry(rowOf(h, fy, sh)); P.offX = WAS[0].dx; P.offY = WAS[0].dy; V.offX = WAS[1].dx; V.offY = WAS[1].dy;      // here, since a room may set them on its own floor while it draws itself
        if (arena && arena.mirror !== undefined ? arena.mirror : QUIET) { drawWheel(wg, 1, 0, 0, fy); if (!hd || first !== P || P.glass) mirrorOf(wg, first, fy); if (!hd || second !== P || P.glass) mirrorOf(wg, second, fy); }
        else { eased(V, function () { drawShadow(wg, V, fy); }); eased(P, function () { drawShadow(wg, P, fy); }); }
        if (hd && R.Art.fx7) R.Art.fx7.ghosts(wg, gh, ox, fy, drawGhost); else
        for (k = 0; k < GN; k++) { q = gh[k]; if (q.life > 0) drawGhost(wg, q.def, q.who, q.clip, q.f, q.flip, q.col, q.life > q.l0 * 0.5 ? 1 : 2, q.x - ox, fy + q.y); }
        for (k = 0; k < holes.length; k++) { q = holes[k]; if (q.life > 0.12 || Math.floor(q.life * 40) & 1) drawGhost(wg, q.def, q.who, q.clip, q.f, q.flip, q.col, 0, q.x - ox, fy + q.y, q.snap); }
        drawPanes(wg, fy); if (st.leaves) st.leaves.draw(wg, ox, fy); if (st.behind) st.behind(wg, ox, fy, h); wg = A2; drawWheel(wg, 0, fy, sil.mode === 2 ? 1 : 0, 0); drawLate(wg, fy); drawPale(wg, X, fy); drawPale(wg, Y, fy); if (st.echo) st.echo.draw(wg, ox, fy); if (st.shape) st.shape.draw(wg, ox, fy); if (st.storm) st.storm.draw(wg, ox, fy); if (st.lesson) st.lesson.draw(wg, ox, fy);
        if (R.ThingArt) R.ThingArt.back(wg, ox, fy, h, st);      // the things of the rooms (src/art/things7art.js)
        if (st.knot && st.knot.on()) st.knot.draw(wg, ox, fy); else { if (!(HANDS && st.act === 6 && !arena)) drawStrings(wg, P, fy); drawStrings(wg, V, fy); }      // knot7
        if (st.aux) st.aux.draw(wg, 1, fy, ox, still, sil.mode);
        if (sil.mode === 2) {                                                   // black cut-outs over the real sky
          cutout(wg, first, fy); cutout(wg, second, fy);
        } else { drawTwin(wg, fy); eased(first, function () { drawActor(wg, first, fy, still); }); eased(second, function () { drawActor(wg, second, fy, still); }); }
        if (st.leaves) st.leaves.over(wg, ox, fy); if (st.front) st.front(wg, ox, fy);
        wg = F; if (st.aux) st.aux.draw(wg, 2, fy, ox, still, sil.mode); drawFx(wg, fy);
        wg.save(); wg.translate(-ox, fy); st.fx.draw(wg); wg.restore();
        if (arena) { if (arena.front) arena.front(wg, st.clock, acam, roomOpts(h, fy)); }
        else if (hd && R.Art.place7 && R.Art.place7(wg, st.act, st.clock, ox, fy, aopt, true)) { /* drawn */ }
        else if (R.Art.arena7fg) R.Art.arena7fg(wg, st.act, st.clock, acam, aopt);
      }
      wg = B;
      if (fold > 0) {                          // the boards swing up on their front edge, and they were painted on
        n = Math.round(fold * fy); wg.save(); wg.translate(0, fy); wg.scale(1, -1); if (hd) wg.drawImage(wg.canvas, 0, (fy + 1) * 2, W * 2, (h - fy - 1) * 2, 0, 0, W, n); else wg.drawImage(cv, 0, fy + 1, W, h - fy - 1, 0, 0, W, n); wg.restore(); wg.fillStyle = hex(1); wg.fillRect(0, fy, W, h - fy); wg.fillStyle = hex(12); wg.fillRect(0, fy - n, W, 1);
      }
      wg = F;
      if (st.shape) st.shape.over(wg, ox, fy);
      if (black > 0) { wg.globalAlpha = Math.round(black * 5) / 5; wg.fillStyle = hex(1); wg.fillRect(0, 0, W, h); wg.globalAlpha = 1; if (st.inDark) drawLines(wg, fy); }      // inDark: a scene draws its cuts on the dark
      // the floor keeps its height on screen at any zoom; a leap pulls the view up with it
      wg = wg0; sy = rowOf(h, fy, sh); if (near) R.Lens7.wide();
      if (cam.sh > 0) { n = Math.ceil(cam.sh); sx += ((Math.random() * (2 * n + 1)) | 0) - n; sy = clamp(sy + ((Math.random() * (2 * n + 1)) | 0) - n, 0, h - sh); }
      sx = clamp(sx, 0, W - sw); if (wildNow) { sx = sy = 0; sw = W; sh = h; }      // it has its own camera
      g.imageSmoothingEnabled = false;
      n = arena ? Math.round(cam.roll + tilt) : 0;
      if (hd) present(g, A.y, h, fy, sx, sy, sw, sh);
      else {
      if (st.flipY) { g.save(); g.translate(0, A.y * 2 + h); g.scale(1, -1); }
      if (!n) g.drawImage(cv, sx, sy, sw, sh, 0, A.y, W, h);
      else {                                                                    // a dutch tilt in whole-pixel steps: no rotated pixels
        for (k = 0; k < 12; k++) {
          u = Math.round(n * (k - 5.5) / 5.5);
          g.drawImage(cv, sx + sw * k / 12, clamp(sy + u, 0, h - sh), sw / 12, sh, k * 15, A.y, 15, h);
        }
      }
      }
      if (hd && st.flipY) { g.save(); g.translate(0, A.y * 2 + h); g.scale(1, -1); }
      if (cur > 0) drawCurtain(g, A.y, h);
      if (!st.over) drawShards(g);
      if (st.flipY) g.restore();
      VW.sx = hd ? sx : VW.x - (Math.round((W - sw) / 2)) + sx; VW.sy = sy; VW.sh = sh; VW.fy = fy; VW.ay = A.y; VW.h = h; VW.ex = ox + sx;
    };
    // The seventh fight's own places: the lit picture lies under the buffer (E.under), and the arena's window is left clear.
    var VO = { sx: 0, sy: 0, sw: 0, sh: 0, h: 0, roll: 0, flip: false }, AY = 0;
    function under(ctx, x, y, s) { R.Lens7.show(ctx, x, y + AY * s, s, VO); }
    function present(g, ay, h, fy, sx, sy, sw, sh) {
      var Q = R.Lens7, q = Q.look, k, u, s;
      q.t = st.clock; q.fogY = fy;
      if (arena) arena.light(q, st.clock, ox, fy, arena.o || aopt, st); else if (R.Art.look7) R.Art.look7(st.act, q, st.clock, ox, fy, aopt, st);
      q.dim = clamp(Math.max(dim, dark), 0, 1) * (arena && arena.bold ? 0 : 1); if (sil.mode === 1 && frozenN < 8) { q.flat = 1; q.grain = 0; }
      if (sil.mode === 2) q.flat = 0.75; q.wild = wildNow; if (wildNow) { q.flat = 1; q.grain = 0; }
      if (R.Art.fx7) R.Art.fx7.lights(POOL, ox, fy, st, frozenN); else {
      for (k = 0; k < SN; k++) { s = sl[k]; u = s.t / s.life; if (u < 1) Q.light(s.x - ox + Math.cos(s.ang) * s.r * 0.6, fy + s.y + Math.sin(s.ang) * s.r * 0.6, s.r * 3.2, 1.5 * (1 - u), s.c1, true); }
      for (k = 0; k < RN; k++) { s = rg[k]; u = s.t / s.life; if (u < 1 && s.r > 24) Q.wave(s.x - ox, fy + s.y, 3 + s.r * (1 - (1 - u) * (1 - u)), 9, Math.min(5, s.r * 0.06) * (1 - u)); }
      }
      q.chroma = q.flat === 1 ? 0 : Math.max(q.chroma, Math.min(0.9, cam.sh * 0.22 + cam.punch * 1.4));
      VO.sx = sx; VO.sy = sy; VO.sw = sw; VO.sh = sh; VO.h = h; VO.roll = arena ? cam.roll + tilt : st.act === 11 ? -Math.round(st.tip) : st.left && st.left.some && st.left.some(ASKEW) ? -Math.round(5 + Math.sin(st.clock * 0.7) * 2) : 0; VO.flip = st.flipY; AY = ay;
      g.clearRect(0, ay, W, h); E.under = under;
    }
    st.screenX = function (a) { return clamp(Math.round((a.x - (VW.ex || 0)) * W / VW.sw), 8, W - 8); };
    // where a body's eyes are on the screen, in the buffer's own pixels: its clip, frame, leap and the camera all counted. null for the old sprites.
    var FACE = { x: 0, y: 0 };
    function lean(x) { return st.act === 11 && !arena ? Math.round(st.tip * 2 * (x / W - 0.5)) : 0; }      // on the Scale a thing at the right edge of the picture stands lower, or higher
    st.face = function (a) {
      if (a.hidden || !VW.h || !a.def || !a.def.hd || a.eyeY === undefined) return null;
      FACE.x = Math.round((a.x + (a.flip ? -a.eyeX : a.eyeX) - (VW.ex || 0)) * W / VW.sw); FACE.y = Math.round(VW.ay + (VW.fy + a.y - a.eyeY - VW.sy) * VW.h / VW.sh) + lean(FACE.x);
      if (st.flipY) FACE.y = VW.ay * 2 + VW.h - FACE.y; return FACE;
    };
    st.headY = function (a) { if (st.flipY && VW.h) return clamp(Math.round(VW.ay + VW.h - (VW.fy + a.y - (a === V && wh.on && !arena ? 60 : 52) - VW.sy) * VW.h / VW.sh) - 14, VW.ay + 18, VW.ay + VW.h - 40); return VW.h ? clamp(Math.round(VW.ay + (VW.fy + a.y - (a === V && wh.on && !arena ? 60 : 52) - VW.sy) * VW.h / VW.sh) + lean(st.screenX(a)), VW.ay + 4, VW.ay + VW.h - 40) : 90; };

    // ---------------------------------------------------------------- shared phrases
    function foe(a) { return a === P ? V : P; }
    function face(a, x) { a.flip = (x === undefined ? foe(a).x : x) < a.x; }
    var hitT = 0;
    function reset() {
      var k, a;
      LEAD = ECHO = st.each = st.behind = null; if (st.opts) { st.opts.hands = st.opts.nostair = st.opts.whole = st.opts.tipx = null; st.opts.over11 = false; st.opts.hang = 0; } if (R.Art.page12) R.Art.page12.clear();
      if (st.lent) { a = st.lent; st.lent = null; a(); }      // a scene that lent them other bodies, and broke
      for (k = 0; k < 2; k++) { a = k ? P : V; a.hidden = false; a.glass = null; a.over = a.loose = false; a.alpha = 1; a.tint = 0; a.free = false; a.skid = 0; a.land = ''; a.str = 0; if (a.sink) { a.sink = false; if (a.y > 0) a.y = 0; }
        if (a.y !== 0 && (a.my1 !== 0 || a.yt >= a.yd)) lift(a, 0, 0.1, eIn); }
      wh.gx = wh.gy = wh.spin = 0; if (!wh.fell) recall(0.24, 0.02);
      wh.mute = false; X.hidden = Y.hidden = true; curT = foldT = 0;
      ts(1); cam.hold = null; cam.fast = 6; cam.zf = 0; darkT = 0; black = 0; st.inDark = st.empty = false; holes.length = 0;
    }
    function blink(a, x, col) {                // gone from here, there
      if (a === V && !a.hidden) scatter(0.02, 170);
      ghost(a, col || a.tcol, 0.3); line(a.x, a.y - 46, a.x, a.y - 2, 3, 0.1, a.tcol, 30);
      if (QUIET) ring(a.x, 3, 22, 0.22, 0.6, 28, 2); else burst('ash', a.x, a.y - 22, 4, -PI / 2, 6, 1.2);
      halt(a); a.x = a.px = edge(x); a.y = 0; a.airborne = false; a.hidden = false; a.gAcc = 0;
    }
    function vanish(a) { if (a === V) scatter(0.03, 150); ghost(a, a.tcol, 0.3); if (QUIET) ring(a.x, 3, 22, 0.22, 0.6, 28, 2); else burst('ash', a.x, a.y - 22, 6, -PI / 2, 6, 1.2); a.hidden = true; halt(a); a.y = 0; a.airborne = false; sfx('whoosh_f', 1.2, 0.7); }
    function bl(a) { return a.def && a.def.hd ? (ashen(a) || a.who === 'k4' ? -17 : -25) : a.who === 'rival' || a.who === 'rival2' ? -20 : -13; }        // the height of the blade in a thrust
    function* slowmo(s, real) { ts(s); yield real * s; ts(1); }
    function arc(a, up, r, big) {              // the crescent of a's current swing
      var d = a.flip ? -1 : 1;
      slash(a.x + d * 5, a.y - (up ? 26 : 24), r || 27, up ? (d > 0 ? -0.55 : PI + 0.55) : (d > 0 ? 0.25 : PI - 0.25), up ? -d : d, 0, 1, big);
      if (big) sfx('cut_big', 1, 0.7);
    }
    // two blades meet: at the midpoint, at sword height
    function tink(c, n, big, y) {
      var x = (P.x + V.x) / 2, yy = y === undefined ? (P.y + V.y) / 2 - 28 : y;
      if (hd && R.Art.fx7) R.Art.fx7.clash(x, yy, big, c && c.W ? sgn(c.L.x - c.W.x) : 1, !c || !c.o || c.o.pm !== c.o.rm, curCol, st);
      if (big) { if (big >= 1) ring(x, yy, 15 + 9 * big, 1, 0.16, 22, 3); hold(0.05 + 0.03 * big); kick(0, 2 * big, rnd(-2, 2) * big); punch(0.08 * big); shake(1.5 * big); }
      else hold(0.022);
      spark(x, yy, n, -PI / 2, PI * 1.7, 230, 23, st.act === 4 ? 28 : 21);
      line(x - 13, yy, x + 13, yy, 3, 0.07, 22); line(x, yy - 11, x, yy + 11, 3, 0.07, 22);
      sfx(c && c.clash ? 'clash' : 'parry', rnd(0.99, 1.01), big ? 1 : 0.7);
    }
    // the blow that counts. how: skid | launch | slam | break | drop
    function blow(c, how, kx_, h, dir) {
      var L = c.L, Wn = c.W, d = dir || sgn(L.x - Wn.x), pw = c.pow, stop = c.fatal ? 0.24 : 0.045 + 0.05 * pw, y = L.y - 22, room;
      if (c.done) return;
      LEAD = ECHO = null; c.done = true; c.d = d;
      if (L === V) flinch(d, pw);
      L.white = 30; L.hurt = 0.09; st.top = Wn === P ? 'p' : 'r'; L.flip = d > 0;
      hitT = E.time; if (c.o.hit) c.o.hit(); weigh(c);
      hold(Math.min(0.26, stop));
      kick(d * (3 + 4 * pw), how === 'slam' ? 5 : 0, d * (pw > 0.9 ? 2 + pw * 1.5 : 0)); punch(c.fatal ? 0.5 : 0.08 + 0.13 * pw); shake(pw * 1.8);
      if (pw >= 1.3 || c.fatal) impact(QUIET ? 2 : 1, 1, Wn === P ? 10 : (V.who === 'rival2' ? 31 : 19), Wn === P ? 18 : 7);
      if (hd && R.Art.fx7) R.Art.fx7.hit(L.x, y, d, pw, c.dmg > 0, c.broke, L === V, curCol, st); if (hd && R.Art.hit7) R.Art.hit7.blow(c, how, d, pw, y, curCol);
      if (c.dmg > 0) { blood(L.x, y, 5 + Math.round(pw * 6), d > 0 ? -0.35 : PI + 0.35); sfx(c.fatal ? 'final_blow' : 'hit', 1, 1, c.dmg, L === P ? 'p' : 'r'); }
      else { spark(L.x - d * 10, y - 4, 8, d > 0 ? 0 : PI, 2, 170, 9, 8); sfx('clang', 0.8, 0.8); }
      spark(L.x - d * 4, y, 6 + Math.round(pw * 6), d > 0 ? -0.2 : PI + 0.2, 1.1, 260 + pw * 60, 23, curCol);
      if (c.broke) { burst('shard', L.x - d * 8, y, 12, d > 0 ? -0.4 : PI + 0.4, 1.8, 1.2); ring(L.x, y, 26, 1, 0.2, 28, 5); sfx('guard_break'); if (how === 'skid') how = 'break'; }
      kx_ *= 0.75 + pw * 0.3; room = d > 0 ? WR - L.x : L.x - WL; if (room < 90) kx_ *= Math.max(0.3, room / 90);
      if (c.fatal && how !== 'slam') how = 'drop';
      st.meet = { A: Wn, L: L, d: d, far: c.reach ? 26 : 7 };
      halt(L); L.trail = 0.2; L.getup = !c.fatal && !arena && !!L.def.hd; L.after = 1;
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
        if (L.y === 0 && !c.broke) { if (!L.getup || !L.down) { face(L); play(L, L.down ? 'rise' : 'land', 0.12); } }      // who lies there finishes his fall and gets up in his own way (step)
      }
    }
    function dashTo(a, x, t, e) { play(a, 'dash', 0); a.trail = t + 0.06; face(a, x); go(a, x, t, e || eDash); sfx('dash', 1, 0.8); }
    function skidBack(a, d, dist, t) { play(a, 'skid'); a.flip = d > 0; go(a, a.x + d * dist, t || 0.34, eOut); a.skid = 0.36; a.trail = 0.1; }

    // ---------------------------------------------------------------- the wheel of six blades
    // The six ways he has died, hanging behind his shoulders. The hub follows his body on a spring, every blade
    // follows its place on the hub on a spring of its own, so the halo trails him, tilts, scatters and comes home.
    // Spoke j points up when wh.rot === j. A blade's image is raster work at 64 angles, baked when first seen.
    var KIND = { S: 0, G: 1, F: 2, B: 3 }, EDGE = [[18, 19, 21], [27, 28, 23], [29, 30, 23], [16, 17, 18]], BA = 64;
    var wh = { on: false, spokes: [], i: 0, rot: 0, rT: 0, rv: 0, x: 0, y: -31, vx: 0, vy: 0, tilt: 0, fl: 0, fd: 1, res: 0, lost: 0, mute: false, bl: [], host: null, fx: 0, fy: 0, gx: 0, gy: 0, sa: 0, spin: 0, fell: false };
    for (i = 0; i < 6; i++) wh.bl.push({ x: 0, y: 0, vx: 0, vy: 0, a: 0, wait: 0, home: 1, m: 0, t: 0, T: 0, x0: 0, y0: 0, a0: 0, h: 0, sp: 0 });
    var HR = 11;                               // from the hub to a blade's grip

    function bladeImg(kind, big, lit, ai) {    // lit: 0 hanging, 1 the top one, 2 flaring, 3+c a silhouette in colour c
      var key = (((kind * 2 + big) * 40 + lit) * BA + ai), q = bladeCv[key], L, a, ca, sa, m, x, y, u, v, c, hw, x0, y0, x1, y1, o2;
      if (q) return q;
      L = big ? 25 : 18; a = ai * 2 * PI / BA; ca = Math.cos(a); sa = Math.sin(a); m = R.Pix.make(63, 63);
      for (y = -30; y <= 30; y++) for (x = -30; x <= 30; x++) {
        u = x * ca + y * sa; v = -x * sa + y * ca; c = 0;
        if (u > -1.5 && u < 3) { if (Math.abs(v) < 0.9) c = u < 0 ? 25 : 15; }
        else if (u >= 3 && u < 4.4) { if (Math.abs(v) < (big ? 3.4 : 2.6)) c = lit ? 25 : 24; }
        else if (u >= 4.4 && u < L) {
          hw = (big ? 1.9 : 1.55) * Math.min(1, (L - u) / 5 + 0.15);
          if (Math.abs(v) < hw) c = lit === 2 ? (Math.abs(v) < hw * 0.45 ? 23 : EDGE[kind][2]) : v > hw * 0.3 || kind === 3 && v > -hw * 0.4 ? EDGE[kind][lit] : v > -hw * 0.45 ? (lit ? 10 : 7) : (lit ? (kind === 3 ? 16 : EDGE[kind][1]) : EDGE[kind][0]);
        }
        if (c) { if (lit > 2) c = lit - 3; m.d[(y + 31) * 63 + x + 31] = c; }
      }
      if (lit < 3) m = R.Pix.outline(m, lit === 2 ? EDGE[kind][1] : 1) || m;
      x0 = y0 = 63; x1 = y1 = 0;
      for (y = 0; y < 63; y++) for (x = 0; x < 63; x++) if (m.d[y * 63 + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      o2 = R.Pix.make(x1 - x0 + 1, y1 - y0 + 1); R.Pix.blit(o2, m, -x0, -y0);
      return (bladeCv[key] = { cv: R.Pix.toCanvas(o2), x: x0 - 31, y: y0 - 31 });
    }
    // where his shoulders are in the frame he is in: the middle of his cloth (never of his steel), and up
    function shoulders(a) {
      var d = a.def, f = frameOf(a), row = d.sh || (d.sh = []), img, x, y, c, sx = 0, sy = 0, n = 0, q = row[f];
      if (d.hd) return R.Art.shoulder7(a.who, a.clip, f);
      if (!q) {
        img = R.Art.frameImg(a.who, a.clip, f);
        for (y = 0; y < img.h; y++) for (x = 0; x < img.w; x++) { c = img.d[y * img.w + x]; if (c === 17 || c === 18 || c === 16 || c === 13 || c === 14) { sx += x; sy += y; n++; } }
        q = row[f] = n ? { x: sx / n - img.w / 2, y: sy / n - img.h } : { x: 0, y: -22 };
      }
      return q;
    }
    function hubX() { var a = wh.host || V, q = shoulders(a), d = a.flip ? -1 : 1; return a.x + d * (clamp(q.x, -7, 7) - 3) + (a.lag || 0) + wh.fx; }
    function hubY() { var a = wh.host || V; return a.y + Math.min(shoulders(a).y - 9, -28) + wh.fy; }
    function spokeA(k) { return -PI / 2 + (k - wh.rot) * PI / 3 + wh.tilt + wh.sa; }
    function wheelHome() {
      var k, b, a;
      wh.fx = wh.fy = wh.gx = wh.gy = wh.sa = wh.spin = 0; wh.fell = false;
      wh.x = hubX(); wh.y = hubY(); wh.vx = wh.vy = wh.tilt = wh.rv = wh.fl = 0; wh.rot = wh.rT = wh.i;
      for (k = 0; k < 6; k++) { b = wh.bl[k]; a = spokeA(k); b.m = 0; b.wait = 0; b.home = 1; b.x = wh.x + Math.cos(a) * HR; b.y = wh.y + Math.sin(a) * HR; b.vx = b.vy = b.sp = 0; b.a = a; }
    }
    function scatter(delay, v) {               // he goes; the blades are left hanging in the air, and must come after him
      var k, b, a;
      if (!wh.on) return;
      for (k = 0; k < 6; k++) { b = wh.bl[k]; if (b.m) continue; a = spokeA(k) + rnd(-0.3, 0.3); b.wait = delay + k * 0.018; b.home = 0; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v * 0.7; b.sp = rnd(-7, 7); }
    }
    // One blade leaves the wheel point first for (x, y); with y at the floor it stays there. delay: how long it hangs first.
    function toss(k, x, y, T, delay, a) {
      var b = wh.bl[k]; b.x0 = b.x; b.y0 = b.y; b.x1 = x; b.y1 = y; b.a0 = b.a; b.a1 = a === undefined ? Math.atan2(y - b.y, x - b.x) : a; b.t = -(delay || 0); b.T = T; b.m = 4; b.snd = false;
    }
    function loosen(k, vx, vy, sp) { var b = wh.bl[k]; b.vx = vx; b.vy = vy; b.sp = sp; b.t = 0; b.m = 5; }
    function recall(T, gap) { var k, b; for (k = 0; k < 6; k++) { b = wh.bl[k]; if (b.m > 3) { b.x0 = b.x; b.y0 = b.y; b.a0 = b.a; b.t = 0; b.T = T + k * (gap || 0); b.m = 3; } } }
    function dropAll() { var k; for (k = 0; k < 6; k++) { loosen(k, rnd(-16, 16), -rnd(10, 50), rnd(-3, 3)); wh.bl[k].t = -0.12 - k * (k * 0.035 + 0.1); } }
    function flinch(d, pw) { if (wh.on) { wh.fl = 3 + pw * 4; wh.fd = d; } }
    function stepWheel(dt) {
      var k, b, a, w, tx, ty, n, u, dl, q;
      if (!wh.on) return;
      if (wh.res > 0) wh.res -= dt; if (wh.lost > 0) wh.lost -= dt;
      w = Math.min(1, dt * 16); wh.fx += (wh.gx - wh.fx) * w; wh.fy += (wh.gy - wh.fy) * w; wh.sa = wh.spin ? wh.sa + wh.spin * dt : turnTo(0, wh.sa) * Math.max(0, 1 - dt * 13);
      if (!arena && !wh.host) { if (V.clip === 'death' && !wh.fell) { wh.fell = true; dropAll(); } else if (wh.fell === true && V.clip !== 'death') { wh.fell = false; recall(0.3, 0.03); } }      // they were only ever held up by him
      if (wh.fl > 0) {                         // time starts again: what the blow did to the wheel goes on
        for (k = 0; k < 6; k++) { b = wh.bl[k]; if (b.m) continue; a = spokeA(k); b.vx += Math.cos(a) * wh.fl * 34 + wh.fd * wh.fl * 26; b.vy += Math.sin(a) * wh.fl * 34; b.x += Math.cos(a) * wh.fl + wh.fd * wh.fl * 0.7; b.y += Math.sin(a) * wh.fl; b.home = Math.min(b.home, 0.25); }
        wh.rv += wh.fd * wh.fl * 1.3; wh.fl = 0;
      }
      for (n = 0; n < 2; n++) {
        q = dt / 2; w = 58; wh.rv += ((wh.rT - wh.rot) * w * w - wh.rv * w * 0.72) * q; wh.rot += wh.rv * q;
        w = 34; wh.vx += ((hubX() - wh.x) * w * w - wh.vx * 1.5 * w) * q; wh.vy += ((hubY() - wh.y) * w * w - wh.vy * 1.5 * w) * q;
        wh.x += wh.vx * q; wh.y += wh.vy * q;
      }
      if (!V.hidden && Math.abs(hubX() - wh.x) > 60) { wh.x = hubX(); wh.y = hubY(); wh.vx = wh.vy = 0; }
      wh.tilt += (clamp(V.vx * 0.0011 + (V.flip ? -0.09 : 0.09) + Math.sin(st.clock * 1.7) * 0.05, -0.5, 0.5) - wh.tilt) * Math.min(1, dt * 11);
      for (k = 0; k < 6; k++) {
        b = wh.bl[k]; a = spokeA(k); tx = wh.x + Math.cos(a) * HR; ty = wh.y + Math.sin(a) * HR;
        if (b.m === 1) continue;                                                  // not here yet
        if (b.m === 2) { b.t += dt; u = Math.min(1, b.t / b.T); b.y = b.y0 + (b.h - b.y0) * eOut(u); b.a = b.a0 + Math.sin(b.t * 60) * 0.05 * (1 - u); continue; }   // up out of the floor
        if (b.m === 3) {                                                          // and to his back
          b.t += dt; u = Math.min(1, b.t / b.T); w = u * u * (1.6 * u - 0.6); b.x = b.x0 + (tx - b.x0) * w; b.y = b.y0 + (ty - b.y0) * w - 26 * u * (1 - u);
          b.a = b.a0 + turnTo(b.a0, a) * eIn(u); if (u === 1) { b.m = 0; b.home = 1; b.vx = b.vy = 0; } continue;
        }
        if (b.m === 4) {                                                          // thrown
          b.t += dt; if (b.t < 0) { b.a = b.a0 + turnTo(b.a0, b.a1) * eOut(1 + Math.max(-1, b.t / 0.12)); b.y = b.y0 + Math.sin(b.t * 70) * 0.7; continue; }
          if (!b.snd) { b.snd = true; b.x0 = b.x; b.y0 = b.y; sfx('whoosh_s', 1.2 + k * 0.05, 0.45); }
          u = Math.min(1, b.t / b.T); w = eIn(u); b.x = b.x0 + (b.x1 - b.x0) * w; b.y = b.y0 + (b.y1 - b.y0) * w; b.a = b.a1;
          if (u < 1) continue; b.m = 6;
          if (b.y1 > -19) { spark(b.x, -1, 6, -PI / 2, 1.5, 150, 23, 22); scar(b.x - 4, 8, k & 1 ? 1 : -1); puff(b.x, 0, false); sfx('clang', 1 + k * 0.06, 0.4); kick(0, 1.5); } continue;
        }
        if (b.m === 5) {                                                          // struck loose, or let go: it falls like what it is
          b.t += dt; if (b.t < 0) { b.a += Math.sin(b.t * 60) * 0.03; continue; }
          b.vy += 560 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.sp * dt;
          if (b.y > -13 && b.vy > 0) { b.y = -13; b.a = PI / 2 + rnd(-0.32, 0.32); b.m = 6; b.vy = QUIET ? 13 : 0; puff(b.x, 0, false); if (QUIET) { spark(b.x, 0, 5, -PI / 2, 0.8, 130, 28, 9); sfx('splash', 1.3, 0.4); } else { spark(b.x, -1, 4, -PI / 2, 1.6, 110); sfx('clang', 1.2 + k * 0.07, 0.35); } } continue;
        }
        if (b.m === 6) { if (QUIET && b.y < 24) b.y += (b.vy || 0) * dt * (wh.fell ? 1 : 0); continue; }      // it stands where it fell. Still water keeps nothing up
        if (V.hidden || b.wait > 0) { if (!V.hidden) b.wait -= dt; w = 1 - 5 * dt; b.vx *= w; b.vy *= w; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.sp * dt; continue; }
        if (b.home < 1) b.home = Math.min(1, b.home + dt * 4.5);
        w = V.y < -12 ? 30 - k * 2.4 : 48; w *= 0.3 + 0.7 * b.home * b.home;
        for (n = 0; n < 2; n++) { q = dt / 2; b.vx += ((tx - b.x) * w * w - b.vx * 1.45 * w) * q; b.vy += ((ty - b.y) * w * w - b.vy * 1.45 * w) * q; b.x += b.vx * q; b.y += b.vy * q; }
        dl = turnTo(b.a, a); b.a += dl * Math.min(1, dt * (9 + 30 * b.home));
      }
    }
    function turnTo(a, b) { b = (b - a) % (2 * PI); return b > PI ? b - 2 * PI : b < -PI ? b + 2 * PI : b; }
    function topSpoke() { return ((Math.round(wh.rT) % 6) + 6) % 6; }
    // refl: drawn into a flipped, floor-anchored context (the water)
    function drawWheel(g, refl, fy, solid, wy) {
      var k, b, q, n, x, y, big, lit, top, j = 0, jx = 0, rad, y1, hx = Math.round(wh.x - ox), hy = Math.round(fy + wh.y);
      if (!wh.on || wh.mute || V.alpha < 0.5 && !wh.fell && !wh.host) return;
      if (hd && R.Art.fx7) { R.Art.fx7.wheel(g, wh, refl, ox, fy, solid, wy, frozenN, !V.hidden, topSpoke()); return; }
      if (refl) { g.save(); g.beginPath(); g.rect(0, wy + 1, W, 60); g.clip(); g.translate(0, wy + 1); g.scale(1, -0.62); g.globalAlpha = 0.34; }
      top = topSpoke();
      if (wh.fl > 0) { j = frozenN < 4 ? frozenN * wh.fl * 0.4 : wh.fl * 1.2; jx = wh.fd * j * 0.8 + ((frozenN >> 1) & 1); }      // the wheel knows it before he does
      if (!solid && !refl && !V.hidden && wh.bl[0].home > 0.6 && wh.bl[3].home > 0.6 && !wh.bl[0].m && !wh.bl[2].m && !wh.bl[5].m && !wh.host) {                             // the hoop they are set in
        g.fillStyle = hex(wh.res > 0 ? 22 : 24);
        for (k = 0; k < 18; k++) { if (k % 3 === 1) continue; x = -PI / 2 + (k / 3 - wh.rot) * PI / 3 + wh.tilt; g.fillRect(Math.round(hx + jx + Math.cos(x) * 13), Math.round(hy + Math.sin(x) * 13), k % 3 ? 1 : 2, k % 3 ? 1 : 2); }
      }
      for (n = 1; n < 7; n++) {
        k = (top + n) % 6; b = wh.bl[k]; if (b.m === 1) continue;                  // the top one last, over the others
        big = n === 6 && !b.m ? 1 : 0; lit = solid ? 3 + solid : wh.res > 0 && big && !(wh.res < 0.3 && (wh.res * 24 | 0) & 1) ? 2 : wh.lost > 0 ? 0 : big;
        q = bladeImg(KIND[wh.spokes[k]] || 0, big, lit, ((Math.round(b.a * BA / (2 * PI)) % BA) + BA) % BA);
        rad = j + (wh.lost > 0 ? 3 * Math.sin(wh.lost * 55 + k * 2) : 0);
        x = Math.round(b.x - ox + Math.cos(b.a) * rad + jx) + q.x; y = Math.round(fy + b.y + Math.sin(b.a) * rad) + q.y;
        y1 = Math.min(q.cv.height, fy + 1 - y); if (y1 <= 0) continue;             // what is under the floor is not seen
        g.drawImage(q.cv, 0, 0, q.cv.width, y1, x, y, q.cv.width, y1);
      }
      if (refl) g.restore();
    }

    st.setWheel = function (q) {
      wh.host = null;
      if (!q || !q.spokes) { wh.on = false; return; }
      var same = wh.on && !wh.fell && wh.spokes.join('') === q.spokes.join('');
      wh.spokes = q.spokes.slice(0, 6); wh.on = true;
      if (same && ((q.i || 0) - wh.i) % 6 === 0) return;
      wh.i = wh.rot = wh.rT = q.i || 0; wheelHome();
    };
    st.wheelTop = function () { return wh.on ? { x: wh.x, y: wh.y - 32 } : null; };        // world px, for a caption
    function clank(n, big) {
      var a = -PI / 2 + wh.tilt, x = wh.x + Math.cos(a) * 14, y = wh.y + Math.sin(a) * 14;
      sfx(big ? 'clank' : 'tick_low', big ? 1 : 1.3, big ? 1 : 0.7); spark(x, y, n, -PI / 2, 2.4, 150, 22, 21); kick(0, big ? 2 : 1); if (big) shake(1.2);
    }
    // While it turns nobody stands and watches: he springs off, or comes round you, and you take the ground you need.
    var rg_ = 0;
    function regroup() {
      var d = sgn(V.x - P.x), gap = Math.abs(V.x - P.x), n = rg_++ % 3, x;
      if (arena || st.anchor !== null || P.hidden || V.hidden) return;
      if (V.y === 0 && !V.down && V.clip !== 'kneel' && V.clip !== 'stagger') {
        x = V.x + d * (gap < 50 ? 30 : n === 1 ? -14 : 18); if (x > WR - 26 || x < WL + 26) x = V.x - d * 14;
        if (Math.abs(x - P.x) > 34 && sgn(x - P.x) === d) {
          face(V); if (QUIET) { play(V, 'land', 0.3); go(V, x, 0.34, eIO); ring(V.x, 3, 18, 0.2, 0.5, 28, 2); }
          else { play(V, n === 1 ? 'dash' : 'leap', 0.08); V.trail = 0.16; V.land = 'land'; hop(V, x, n === 1 ? 5 : 13, 0.2); puff(V.x, 0, false); }
        }
      }
      if (P.y === 0 && !P.down && P.clip !== 'kneel' && P.clip !== 'stagger' && P.clip !== 'rise') {
        x = P.x + d * (gap > 100 ? 14 : -10); if (x < WR - 24 && x > WL + 24) { face(P); play(P, 'land', 0.2); go(P, x, 0.24, eOut); P.skid = gap > 100 ? 0 : 0.14; }
      }
    }
    // i: where the wheel stands afterwards. resist: the top blade has taken the blow. unlearned: no blade knew it.
    st.turnWheel = function* (n, q) {
      var steps, k, c, way;
      q = q || {};
      if (!wh.on) return;
      if (q.resist) {
        c = EDGE[KIND[wh.spokes[topSpoke()]] || 0][1]; wh.res = 0.55; if (hd && R.Art.fx7) R.Art.fx7.resist(wh.x, wh.y, c, st); sfx('resist'); ring(wh.x, wh.y - 20, 34, 1, 0.3, c, 3); spark(wh.x, wh.y - 26, 14, -PI / 2, 2.6, 210, 23, c); shake(1.5); yield 0.2;
      }
      if (q.unlearned) { wh.lost = 0.42; sfx('lie', 0.7, 0.6); for (k = 0; k < 3; k++) { spark(wh.x, wh.y, 4, -PI / 2, 6, 160, 8, 7); yield 0.09; } yield 0.12; }
      if (n === undefined || n === null) return;
      steps = (((n - wh.i) % 6) + 6) % 6; wh.i = n; way = 1; if (steps > 3) { steps = 6 - steps; way = -1; }
      if (steps) regroup();
      for (k = 0; k < steps; k++) {            // half a tooth, a catch, and home past the mark
        wh.rT += way / 2; clank(3, false); yield steps > 1 ? 0.07 : 0.11; wh.rT += way / 2; yield 0.045; clank(7, true); yield steps > 1 ? 0.06 : 0.16;
      }
    };
    // The six rise out of the floor where he fell to them, and come home to his back: each sooner than the last.
    st.arm = function* (spokes, each) {      // each(k): the k-th is in the wheel now
      var k, b, T = [0.46, 0.38, 0.3, 0.23, 0.18, 0.14], X = [-62, 48, -34, 74, -82, 22], d;
      reset(); st.busy = true; wh.spokes = spokes.slice(0, 6); wh.i = wh.rot = wh.rT = 0; wh.on = true; wheelHome(); d = sgn(P.x - V.x) || -1;
      for (k = 0; k < 6; k++) wh.bl[k].m = 1;
      cam.fast = 5; cam.hold = V.x + d * 12; cam.zf = 1.25; play(V, 'bow', 0.5, 0, 2); if (P.clip === 'idle' && !arena && P.x + d * 14 > WL + 24 && P.x + d * 14 < WR - 24) { play(P, 'leap', 0.1); P.land = 'land'; hop(P, P.x + d * 14, 7, 0.2); } sfx('bow', 0.8); yield 0.24;
      for (k = 0; k < 6; k++) {
        b = wh.bl[k]; b.x = b.x0 = clamp(V.x + X[k], WL + 4, WR - 4); if (Math.abs(b.x - P.x) < 12) b.x = b.x0 = b.x + d * -20; b.y0 = 20; b.h = -10 - (k % 3) * 5; b.y = 20; b.a = b.a0 = PI / 2 + (k & 1 ? 0.1 : -0.12); b.t = 0; b.T = T[k] * 0.6; b.m = 2;
        scar(b.x - 4, 8, 1); spark(b.x, -1, 5, -PI / 2, 1.2, 130, 22, 13); puff(b.x, 0, false); sfx('tick_low', 0.7 + k * 0.09, 0.8); yield T[k] * 0.55;
        b.x0 = b.x; b.y0 = b.y; b.a0 = b.a; b.t = 0; b.T = T[k] * 0.45; b.m = 3; sfx('whoosh_f', 0.9 + k * 0.1, 0.5); yield T[k] * 0.45;
        ring(wh.x, wh.y, 14 + k * 5, 1, 0.2, EDGE[KIND[wh.spokes[k]] || 0][1], 2); sfx('wheel_arm', 0.84 + k * 0.06, 0.7 + k * 0.06); if (each) each(k); V.hurt = 0.05; if (k < 5) pose(V, k & 1 ? 'stagger' : 'hit', 1); lift(V, k & 1 ? 0 : -3 - k, 0.07, eOut); go(V, V.x + sgn(V.x - b.x0) * (k & 1 ? -3 : 3), 0.06); if (k === 2) play(P, 'guard', 0.2, 0, 1); if (k === 4) skidBack(P, d, P.x + d * 8 > WL + 24 && P.x + d * 8 < WR - 24 ? 8 : 0, 0.3); kick(k & 1 ? 2 : -2, 1);
      }
      wh.rT += 6; wh.i = 0; wh.res = 0.5; lift(V, 0, 0.05, eIn); play(V, 'rise', 0.24); ring(wh.x, wh.y, 90, 1, 0.5, 23, 4); ring(V.x, 0, 80, 0.22, 0.5, 11, 4); shake(4); kick(0, 5, 3); sfx('phase2', 0.9, 0.9); burst('ember', wh.x, wh.y, 16, -PI / 2, 5, 2); cam.zf = 0; yield 0.3;
      wh.rot -= 6; wh.rT -= 6; cam.hold = null; cam.fast = 6; play(V, 'idle'); st.busy = false; yield 0.12;
    };

    // ---------------------------------------------------------------- a tap goes past it
    // Runs a long sequence. As soon as st.skip is true (set by the caller, usually on a tap while st.long) the rest of
    // it is played out within one frame, unheard and unseen, under a blink of black: what it leaves is what it always leaves.
    st.skip = false; st.long = false;
    st.fast = function (on) { if (on) { ff = true; E.timeScale = 1; } else if (ff) { ff = false; clearFx(true); holdTo = 0; cam.kx = cam.ky = cam.roll = cam.sh = cam.punch = 0; P.white = V.white = P.hurt = V.hurt = 0; P.trail = V.trail = 0; } };      // 2.0: unheard and unseen while a caller steps st.update itself
    st.quick = function* (gen) {               // one that breaks ends there: the picture is cleared and the fight goes on
      try { yield* quick(gen); } catch (e) {
        broken('a long scene', e); E.timeScale = 1; st.long = st.skip = ff = false; reset(); clearFx(true); halt(P); halt(V); P.y = V.y = 0; st.flipY = false; st.rise = 0; if (R.Art.way7) R.Art.way7.step = null;
      }
    };
    function broken(id, e) { if (typeof console !== 'undefined') console.error('fight 7, ' + id + ': ' + (e && e.stack || e)); }
    function* quick(gen) {
      var r, w = 0, t0, n = 0;
      if (!gen) { st.skip = true; while (st.long && n++ < 60) yield 0; st.skip = false; return; }
      if (st.long) { yield* gen; return; }
      st.long = true;
      while (!st.skip) {
        r = gen.next(); if (r.done) break;
        w += +r.value > 0 ? +r.value : 0.001;
        while (w > 0 && !st.skip) { t0 = E.time; yield 0; w -= E.time - t0; }
      }
      if (st.skip && !(r && r.done)) {
        E.timeScale = 1; ff = true;
        while (n++ < 1500) {
          while (w > 0) { t0 = Math.min(w, 1 / 30); st.update(t0); w -= t0; }
          r = gen.next(); if (r.done) break;
          w += +r.value > 0 ? +r.value : 1 / 30;
        }
        ff = false; clearFx(true); shards.on = false; cur = curT = fold = foldT = 0; X.hidden = Y.hidden = true; dark = darkT; sil.t = sil.mode = 0; cam.kx = cam.ky = cam.roll = cam.sh = cam.punch = 0; P.white = V.white = P.hurt = V.hurt = 0; P.trail = V.trail = 0;
        for (n = 0; n < 24; n++) st.update(1 / 30);
        black = 1; yield 0.05; black = 0.5; yield 0.05; black = 0;
      }
      E.timeScale = 1; st.long = false; st.skip = false;
    }

    // ---------------------------------------------------------------- the rooms' own machines
    // 5: the bell. swing -1..1 is handed to the arena; at the ends of a swing it sounds.
    var bell = { a: 0, v: 0, f: 0, g: 0, t: 0, T: 0, fl: 0, loud: 1, drop: 0 }, tilt = 0, tiltT = 0, lv = 0;
    function bellTo(d, t) { bell.f = bell.a; bell.g = d; bell.t = 0; bell.T = Math.max(0.01, t); }
    function tiltTo(n) { tiltT = n; }
    // The beam of the Scale (place 11). st.opts.tilt (-3..3): as altar.tilt, by how many steps the Rival is the heavier; that end hangs lower by that, on whichever side the Rival stands. st.tip is how far
    // the right end of the picture lies below its middle, in units; it swings, and st.tipBy knocks it. st.opts.tipx: a scene holds it there. The lens slips the picture's columns
    // by it (VO.roll), so the two stand on the slope and nothing is turned.
    var tipV = 0, TIP = 8;
    st.tip = 0; st.tipBy = function (v) { tipV += v; };
    function sway(dt) {
      if (st.act !== 11 || arena) return; var o = st.opts, to = typeof o.tipx === 'number' ? o.tipx + (o.hang ? Math.sin(st.clock * 2) * 1.6 : 0) : clamp(o.tilt || 0, -3, 3) * TIP * clamp((V.x - P.x) / 24, -1, 1) + (st.busy ? 0 : Math.sin(st.clock * 1.3) * 0.7);
      tipV += ((to - st.tip) * 46 - tipV * 7.5) * dt; st.tip = clamp(st.tip + tipV * dt, -36, 36);
    }
    function bellX() { return ox + 90 - ox * 0.5; }
    function toneRing(p) { ring(bellX(), -52, 170 * p, 0.42, 0.55, 22, 4); ring(bellX(), -52, 110 * p, 0.42, 0.45, 20, 2); }
    function toll1(p) { bell.fl = Math.max(bell.fl, 0.35 + 0.65 * p); sfx('bell_far', 1, 0.5 + 0.5 * p); if (p > 0.4) burst('dust', bellX() + rnd(-60, 60), -2, 4, -PI / 2, 2, 1.2); }
    function stepRoom(dt) {
      var u, k, q;
      if (st.act === 5) {
        if (bell.T > 0) { bell.t += dt; u = Math.min(1, bell.t / bell.T); bell.a = bell.f + (bell.g - bell.f) * eIO(u); if (u === 1) { bell.T = 0; bell.v = 0; if (bell.loud) toll1(st.busy ? 0.45 : 0.3); } }
        else { bell.v += (-bell.a * 7.5 - bell.v * 0.55 + Math.sin(st.clock * 2.7) * 1.1) * dt; bell.a = clamp(bell.a + bell.v * dt, -0.95, 0.95); if (!st.busy) tiltT = bell.a * 2.2; }
      } else tiltT = 0;
      sway(dt); lv += ((tiltT - tilt) * 130 - lv * 13) * dt; tilt += lv * dt; if (bell.fl > 0) bell.fl = Math.max(0, bell.fl - dt * 1.7);
      for (k = 0; k < PN; k++) if (pn[k].t < pn[k].life) pn[k].t += dt;
      if (P.str > 0) P.str -= dt; if (V.str > 0) V.str -= dt;
      hi = (hi + 1) % HN; q = hist[hi]; q.def = P.def; q.who = P.who; q.clip = P.clip; q.f = frameOf(P); q.flip = P.flip; q.x = P.x; q.y = P.y; q.on = !P.hidden && !P.white; q.at = st.clock;
      if (cur !== curT) cur += clamp(curT - cur, -dt * curV, dt * curV);
      if (fold !== foldT) fold += clamp(foldT - fold, -dt * 4, dt * 4);
      if (shards.on) { shards.t += dt; if (shards.t > 1.1) shards.on = false; }
    }
    // 6: strings, a curtain, a floor that folds
    var cur = 0, curT = 0, curV = 7, fold = 0, foldT = 0, pull = 0;
    function drawStrings(g, a, fy) {           // three threads: two hands and the back of the neck
      var q, x, y, k, tx, ty, taut = a.str > 0, n, u, d = a.flip ? -1 : 1, top = Math.min(-150, a.y - 60);
      if (a.hidden || arena && !st.opts.strings || !(st.act === 6 && a === P || taut)) return;
      q = shoulders(a); x = a.x - ox + d * q.x; y = fy + a.y + q.y;
      g.fillStyle = hex(taut ? 11 : 12);
      for (k = -1; k < 2; k++) {
        tx = x + k * 26 + (st.act === 6 ? Math.sin(st.clock * 1.3 + k) * 5 : 0); ty = fy + top; n = Math.abs(ty - y);
        for (u = 0; u < n; u += taut ? 2 : 3) g.fillRect(Math.round(x + k * 7 + (tx - x - k * 7) * u / n + (taut ? ((u >> 2) + frozenN & 1 && a.str > 0.2 ? 0.6 : 0) : Math.sin(u / n * PI) * k * 9 + Math.sin(st.clock * 2 + u * 0.05) * 1.2)), Math.round(y - (k ? 1 : 9) - u), 1, taut ? 2 : 1);
      }
    }
    function drawCurtain(g, y, h) {            // two halves, in folds of red
      var w = Math.round(cur * 92), k, x, c, s;
      if (w <= 0) return;
      for (k = 0; k < 2; k++) for (x = 0; x < w; x += 2) {
        s = (x + 200 - w) % 16; c = s < 2 ? 16 : s < 6 ? 17 : s < 11 ? 18 : s < 13 ? 17 : 16; if (w - x < 4) c = 24;
        g.fillStyle = hex(c); g.fillRect(k ? W - x - 2 : x, y, 2, h - ((x >> 2) & 1 ? 0 : 2));
      }
    }
    // 7: panes that are there for a moment, the pale ones, and what you did a beat ago
    var PN = 5, pi_ = 0, pn = []; while (pn.length < PN) pn.push({ x: 0, t: 9, life: 0.1, w: 26 });
    var HN = 40, hi = 0, hist = []; while (hist.length < HN) hist.push({ def: null, who: '', clip: '', f: 0, flip: false, x: 0, y: 0, on: false, at: -9 });
    var X = actor('mirror', 0, false), Y = actor('mirror', 0, true); X.hidden = Y.hidden = true; X.free = Y.free = true;
    function pane(x, life) { var q = pn[pi_ = (pi_ + 1) % PN]; q.x = x; q.t = 0; q.life = life || 0.5; sfx('crack', 1.8, 0.25); }
    function drawPanes(g, fy) {
      var k, q, x, h, u, y;
      for (k = 0; k < PN; k++) { q = pn[k]; if (q.t >= q.life) continue;
        u = q.t / q.life; h = Math.round(58 * Math.min(1, q.t * 14)); x = Math.round(q.x - ox) - 13;
        g.globalAlpha = u > 0.75 ? 0.3 : 0.6; g.fillStyle = hex(26); g.fillRect(x, fy - h, 26, h); g.globalAlpha = 1; g.fillStyle = hex(u > 0.75 ? 27 : 28);
        g.fillRect(x, fy - h, 1, h); g.fillRect(x + 25, fy - h, 1, h); g.fillRect(x, fy - h, 26, 1); for (y = 0; y < 20; y++) { g.fillRect(x + 4 + y, fy - h + 26 - y, 1, 2); if (y > 5) g.fillRect(x + 4 + y, fy - h + 40 - y, 1, 1); }
      }
    }
    // a body made of what light is left in glass: every colour gone pale, and nothing where the face should be
    var PALE = { 13: 9, 14: 28, 15: 27, 12: 10, 11: 10, 18: 9, 17: 28, 16: 27, 10: 1, 9: 23, 8: 10, 7: 9, 19: 9, 29: 27, 30: 28 };
    // The second stance of a deceitful fight 5 (R.Altar.five): he stands there twice, as solid as himself, until you have chosen. m: the move, or null.
    var TWO = null, twoT = 0;
    st.twin = function (m) {
      if (!m) { if (TWO && !TWO.hidden) { TWO.hidden = true; ring(TWO.x, -26, 30, 1, 0.2, 30, 3); } return; }
      if (!TWO) TWO = actor(V.who, V.x, V.flip);
      if (TWO.who !== V.who) TWO = actor(V.who, V.x, V.flip);
      twoT = st.clock; TWO.mask = V.mask; TWO.hidden = false; TWO.y = 0; TWO.flip = V.flip; TWO.x = V.x; play(TWO, 'tell_' + m); sfx('whoosh_f', 0.7, 0.4);
    };
    st.twinX = function () { return TWO && !TWO.hidden ? st.screenX(TWO) : null; };
    function drawTwin(g, fy) {
      var d, x;
      if (!TWO || TWO.hidden || V.hidden) return;
      d = sgn(V.x - P.x); x = V.x + d * 40 > WR - 14 ? P.x - d * 44 : V.x + d * 40;
      TWO.x += (x - TWO.x) * Math.min(1, (st.clock - twoT) * 4 + 0.15); TWO.flip = TWO.x > P.x === V.x > P.x ? V.flip : !V.flip; TWO.t = V.t;
      drawShadow(g, TWO, fy); drawActor(g, TWO, fy, false);
    }
    function drawPale(g, a, fy) {
      var f, d = a.def, row, k, img, cv2, x = a.x - ox, y = fy + a.y;
      if (a.hidden) return;
      if (d.hd) { R.Art.pale7(g, a.who, a.clip, frameOf(a), a.flip, x, y, a.white > 0); return; }
      f = frameOf(a); k = f * 2 + (a.flip ? 1 : 0); row = d.pale || (d.pale = []);
      if (!row[k]) { img = R.Pix.remapped(R.Art.frameImg(a.who, a.clip, f), PALE); if (a.flip) img = R.Pix.flipX(img); row[k] = R.Pix.toCanvas(img); }
      cv2 = row[k];
      drawGhost(g, d, a.who, a.clip, f, a.flip, 26, 0, x - 2, y); drawGhost(g, d, a.who, a.clip, f, a.flip, 26, 0, x + 2, y); drawGhost(g, d, a.who, a.clip, f, a.flip, 26, 0, x, y - 2);
      if (a.white > 0) { drawGhost(g, d, a.who, a.clip, f, a.flip, 23, 0, x, y); return; }
      if ((st.clock * 30 | 0) % 6 === 0) { k = cv2.height >> 1; g.drawImage(cv2, 0, 0, cv2.width, k, Math.round(x) - (cv2.width >> 1) + 2, Math.round(y) - cv2.height, cv2.width, k); g.drawImage(cv2, 0, k, cv2.width, cv2.height - k, Math.round(x) - (cv2.width >> 1) - 1, Math.round(y) - cv2.height + k, cv2.width, cv2.height - k); }      // a bad pane: the image slips
      else g.drawImage(cv2, Math.round(x) - (cv2.width >> 1), Math.round(y) - cv2.height);
    }
    function drawLate(g, fy) {
      var k, q;
      if (st.act !== 7) return;
      q = lateOf(0.3); if (q && Math.abs(q.x - P.x) + Math.abs(q.y - P.y) > 5) drawGhost(g, q.def, q.who, q.clip, q.f, q.flip, 27, 1, q.x - ox, fy + q.y);
    }
    function lateOf(t) {                       // the player as he was t seconds ago
      var k, q, b = null;
      for (k = 0; k < HN; k++) { q = hist[k]; if (q.on && q.def && st.clock - q.at >= t && st.clock - q.at < t + 0.05 && (!b || q.at > b.at)) b = q; }
      return b;
    }
    refl = function (g, p) {                   // the big panes on the wall: him as he is, you as you were
      var m = p.x + p.w / 2, q = lateOf(0.4);
      RO.flip = V.flip; RO.mask = V.mask || undefined; if (!V.hidden && Math.abs(V.x - p.wx) < 60) R.Art.fighter(g, V.who, V.clip, frameOf(V), m + V.x - p.wx, p.floorY + V.y, RO);
      RO.mask = undefined; if (q && Math.abs(q.x - p.wx) < 60) { RO.flip = q.flip; R.Art.fighter(g, q.who, q.clip, q.f, m + q.x - p.wx, p.floorY + q.y, RO); }
    };
    var RO = { flip: false, mask: undefined };
    // The screen itself, broken: whatever was last shown, cut into pieces that come toward you.
    var shards = { on: false, t: 0, list: [] };
    function breakScreen() {
      var src = E.snapshot ? E.snapshot() : E.buffer, w = W, h = E.H, sx = [], sy = [], n = 34, k, x, y, b, bd, dd, id, img, own, q, cg, cc, i2, cx, cy2;
      shards.list.length = 0; if (!src) return;
      cc = document.createElement('canvas'); cc.width = w; cc.height = h; cg = cc.getContext('2d', { willReadFrequently: true }); cg.drawImage(src, 0, 0, w, h, 0, 0, w, h); img = cg.getImageData(0, 0, w, h);
      cx = 90; cy2 = h * 0.42; for (k = 0; k < n; k++) { b = k * 2.4 + rnd(-0.2, 0.2); bd = 10 + Math.pow(k / n, 0.8) * 165; sx.push(cx + Math.cos(b) * bd * 0.75); sy.push(cy2 + Math.sin(b) * bd); }
      own = new Uint8Array(w * h); q = []; for (k = 0; k < n; k++) q.push([w, h, 0, 0]);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { bd = 1e9; b = 0; for (k = 0; k < n; k++) { dd = (x - sx[k]) * (x - sx[k]) + (y - sy[k]) * (y - sy[k]); if (dd < bd) { bd = dd; b = k; } } own[y * w + x] = b; k = q[b]; if (x < k[0]) k[0] = x; if (y < k[1]) k[1] = y; if (x > k[2]) k[2] = x; if (y > k[3]) k[3] = y; }
      for (k = 0; k < n; k++) {
        b = q[k]; if (b[2] < b[0]) continue; id = cg.createImageData(b[2] - b[0] + 1, b[3] - b[1] + 1);
        for (y = b[1]; y <= b[3]; y++) for (x = b[0]; x <= b[2]; x++) if (own[y * w + x] === k) {
          i2 = ((y - b[1]) * id.width + x - b[0]) * 4; dd = (y * w + x) * 4; bd = x && own[y * w + x - 1] !== k || y && own[(y - 1) * w + x] !== k;
          id.data[i2] = bd ? 236 : img.data[dd]; id.data[i2 + 1] = bd ? 236 : img.data[dd + 1]; id.data[i2 + 2] = bd ? 228 : img.data[dd + 2]; id.data[i2 + 3] = 255;
        }
        cc = document.createElement('canvas'); cc.width = id.width; cc.height = id.height; cc.getContext('2d').putImageData(id, 0, 0);
        dd = Math.hypot(sx[k] - cx, sy[k] - cy2); if (dd < 34) { sx[k] = cx + Math.cos(k * 2.4) * 34; sy[k] = cy2 + Math.sin(k * 2.4) * 34; dd = 34; } shards.list.push({ cv: cc, x: b[0], y: b[1], vx: (sx[k] - cx) / dd * rnd(190, 380) + rnd(-20, 20), vy: (sy[k] - cy2) / dd * rnd(170, 320) - 60, s: rnd(1.2, 3), d: dd * 0.0009 });
      }
      shards.on = true; shards.t = 0;
    }
    function drawShards(g) {
      var k, q, t, z, w;
      if (!shards.on) return;
      g.imageSmoothingEnabled = false;
      for (k = 0; k < shards.list.length; k++) { q = shards.list[k]; t = Math.max(0, shards.t - 0.2 - q.d); z = 1 + t * q.s * 1.1; w = q.cv.width; if (t > 0.42) continue; g.drawImage(q.cv, 0, 0, w, q.cv.height, Math.round(q.x + q.vx * t - w * (z - 1) / 2), Math.round(q.y + q.vy * t + 900 * t * t - q.cv.height * (z - 1) / 2), Math.round(w * z), Math.round(q.cv.height * z)); }
    }
    st.over = false;                           // set it true to draw the breaking screen yourself, over the HUD, with st.drawOver(g)
    st.drawOver = drawShards;

    // the count of the toll: n = 3, 2, 1 a beat each; at 0 the bell speaks
    st.toll = function* (n) {
      var d = bell.a > 0 ? -1 : 1, k;
      if (n > 0) { bellTo(d, 0.2); go(P, P.x + d * 9, 0.3, eIO); go(V, V.x + d * 9, 0.3, eIO); if (P.y === 0 && !P.down) play(P, 'land', 0.3); P.skid = V.skid = 0.24; yield 0.2; ring(bellX(), -52, 60 + (3 - n) * 24, 0.42, 0.4, n === 1 ? 19 : 25, 2 + (3 - n)); shake(1 + (3 - n) * 0.7); kick(d * (4 - n), 0); tiltTo(d * (4 - n)); yield 0.24; return; }
      cam.zf = 1; cam.fast = 9; bell.loud = 0; bellTo(-d, 0.3); darkT = 0.5; if (P.y === 0) play(P, 'guard', 0.3, 0, 1); if (V.y === 0) play(V, 'guard', 0.3, 0, 1); k = sgn(V.x - P.x); go(P, P.x - k * 15, 0.5, eIO); go(V, V.x + k * 15, 0.5, eIO); P.skid = V.skid = 0.5; sfx('silence', 1, 1, 0.55); yield 0.42; bellTo(d, 0.16); yield 0.16;
      darkT = 0; bell.fl = 1; impact(1, 1, 22, 20); hold(0.2); sfx('land', 0.6); shake(7); kick(d * 12, 10, 0); tiltTo(d * 9); punch(0.4); toneRing(1); yield 0.04;
      for (k = 0; k < 7; k++) { burst('dust', V.x + (P.x - V.x) * (k / 6) + rnd(-20, 20), -1, 5, -PI / 2, 1.2, 2.6); } ring(bellX(), 0, 190, 0.2, 0.7, 20, 5); play(P, 'skid'); play(V, 'skid'); P.airborne = V.airborne = true; hop(P, P.x - sgn(V.x - P.x) * 9, 12, 0.3); hop(V, V.x + sgn(V.x - P.x) * 9, 12, 0.3); P.land = V.land = 'land'; yield 0.16; toneRing(0.8); tiltTo(-d * 7); yield 0.2; toneRing(0.6); shake(3); tiltTo(d * 4); yield 0.24; bell.loud = 1; cam.zf = 0; cam.fast = 6; play(P, 'idle'); play(V, 'idle');
    };
    // he names the blow and puts coins on it
    st.bet = function* (move, stake) {
      var k, q, d = sgn(P.x - V.x), n = clamp(stake || 1, 1, 3);
      face(V); play(V, 'spin', 0.22); sfx('whoosh_f', 1.1, 0.6); yield 0.2; play(V, 'bow', 0.24, 0, 1);
      for (k = 0; k < n; k++) { q = prop(k, 'coin', V.x + d * 11, V.y - 24, d * (k - 1) * 13, -150 - k * 14, 10); q.move = move; q.keep = true; sfx('bet', 1 + k * 0.12, 0.8); spark(q.x, q.y, 4, -PI / 2, 1.2, 120, 22, 25); yield 0.1; }
      yield 0.2; for (k = 0; k < n; k++) { q = pr[k]; glide(q, P.x - d * 6 + (k - (n - 1) / 2) * 13, P.y - 60, 0.26); } yield 0.24; tug(P, 7); shake(1.5); yield 0.16; P.str = 0; lift(P, 0, 0.1, eIn); play(P, 'idle'); for (k = 0; k < n; k++) { pr[k].on = false; spark(pr[k].x, pr[k].y, 5, -PI / 2, 6, 110, 22, 25); } sfx('bet', 0.7); play(V, 'idle'); yield 0.1;
    };
    // somebody is moved who did not mean to move. side: 'p' (default) | 'r'
    st.yank = function* (side) {
      var a = side === 'r' ? V : P, d = sgn(foe(a).x - a.x);
      tug(a, 18); kick(0, -3); if (a === V) flinch(-d, 0.6); yield 0.09; go(a, a.x + d * 9, 0.12, eJerk); yield 0.12; lift(a, 0, 0.09, eIn); yield 0.09; play(a, 'land', 0.12); a.str = 0; a.y = 0; a.airborne = false; puff(a.x, 0, true); sfx('step', 0.8); shake(1.5); yield 0.1; play(a, 'idle');
    };
    // The reflection of the player plays `move` one beat after he did, and meets the Rival's blow.
    // result: 'p' / 'win' it cuts him; 'r' / 'lose' he cuts it and the wound is yours; else they only cross.  hit: called on contact
    st.late = function* (move, result, hit) {
      var d = sgn(V.x - P.x), k, x0 = P.x - d * 30, x1 = V.x - d * 28, win = result === 'p' || result === 'win', lose = result === 'r' || result === 'lose', clip = move === 'S' ? 'strike' : move === 'F' ? 'thrust' : 'parry';
      reset(); st.busy = true; darkT = 0.8; sfx('silence', 1); if (Math.abs(V.x - P.x) < 54) { k = V.x + d * (62 - Math.abs(V.x - P.x)); if (k > WR - 26 || k < WL + 26) { hop(P, P.x - d * (62 - Math.abs(V.x - P.x)), 8, 0.18); x0 = P.mx1 - d * 30; } else { hop(V, k, 8, 0.18); x1 = V.mx1 - d * 28; } } play(P, 'idle'); if (V.clip !== 'idle') play(V, 'idle'); face(P); face(V); cam.hold = (x0 + V.x) / 2; cam.zf = clamp(172 / (Math.abs(V.x - x0) + 56), 1, 1.7); cam.fast = 9; pane(x0, 0.8); yield 0.12;
      echo(X, P, x0, P.flip, 'idle'); X.y = 0; P.free = V.free = false; sfx('mind', 0.6, 0.9); yield 0.2;
      X.flip = !X.flip; sfx('tick', 0.5); yield 0.09; X.flip = !X.flip; pose(X, 'tell_' + move, 1); yield 0.05;      // it looked away. You did not
      for (k = 1; k < 4; k++) { X.hidden = true; yield 0.045; X.x = X.px = x0 + (x1 - d * 12 - x0) * k / 3; pose(X, k & 1 ? 'dash' : 'tell_' + move, k & 1 ? 1 : 3); X.hidden = false; ghost(X, 28, 0.2, 0); sfx('step', 0.45 + k * 0.05); kick(rnd(-2, 2), 0); yield 0.05; }
      cut(X, clip, 0.07); go(X, x1, 0.07, eIn); if (lose) cut(V, 'strike', 0.07); else if (win) play(V, 'guard', 0.08, 0, 1); else cut(V, clip, 0.07); yield 0.07;
      if (hit) hit(); cam.hold = (x1 + V.x) / 2; cam.zf = 1.9; punch(0.2); curCol = 28;
      if (win) { arc(X, 0, 34, 1); flinch(d, 0.8); V.white = 30; V.hurt = 0.12; hold(0.12); sfx('hit', 1.2, 0.5); blood(V.x, -24, 9, d > 0 ? 0 : PI); play(V, 'hit', 0.3, 1, 2); go(V, V.x + d * 22, 0.3); V.skid = 0.3; kick(d * 5, 0, d * 2); yield 0.14; }
      else if (lose) { curCol = 19; arc(V, 0, 34, 1); X.white = P.white = 30; P.hurt = 0.14; hold(0.14); impact(1, 1, 28, 19); sfx('hit', 0.8, 0.7); blood(P.x, -24, 9, d > 0 ? PI : 0); play(X, 'hit', 0.2, 1, 2); play(P, 'hit', 0.3, 1, 2); go(P, P.x - d * 14, 0.3); go(X, X.x - d * 8, 0.2); kick(-d * 5, 0); yield 0.14; }
      else { spark((X.x + V.x) / 2, -28, 14, -PI / 2, 5, 220, 28, 9); ring((X.x + V.x) / 2, -28, 26, 1, 0.2, 28, 3); hold(0.06); sfx('clang', 1.5, 0.8); go(V, V.x + d * 8, 0.2); yield 0.12; }
      X.flip = !X.flip; pose(X, 'idle', 0); yield 0.11; shatter(X, -d); darkT = 0; cam.zf = 0; cam.hold = null; cam.fast = 6; yield 0.12; play(P, 'idle'); play(V, 'idle'); st.busy = false;      // and it looks at you
    };

    // ---------------------------------------------------------------- the repertoire
    // c: { W winner, L loser, d side of L seen from W, pow, dmg, fatal, broke, quick, o }. Clashes: W = player, L = Rival.
    // flags: h heavy, q quick, w needs a wall, z the last fight only, b needs the six blades (and so the last fight).
    var MORE = { bait: '57', stutter: '57', past: '57', boot: '57', under: '57', turnabout: '57', circle: '57', decoy: '56', pivot: '57', taps: '5', driven: '56', zigzag: '57', air: '57', overunder: '7', many: '7' };      // what the last fight borrows from its other rooms
    var REP = { S: [], G: [], F: [], SS: [], GG: [], FF: [] }, tick = 0;
    function add(cell, id, acts, who, flags, lo, hi, fn) { REP[cell].push({ id: id, acts: acts, who: who, heavy: flags.indexOf('h') >= 0, quick: flags.indexOf('q') >= 0, wall: flags.indexOf('w') >= 0, lo: lo, hi: hi, fn: fn, used: -9, cu: -9, last: flags.indexOf('z') >= 0, blades: flags.indexOf('b') >= 0, key: cell }); }

    // -- Strike catches the Feint: he slips in low, and is cut out of it
    add('S', 'catch', '1236', 'x', 'q', 0, 110, function* (c, A, L, d) {
      play(A, 'tell_S', 0.12, 1, 3); go(A, A.x - d * 9, 0.16, eOut);
      dashTo(L, A.x + d * 26, 0.24, eIn); yield 0.15;
      cut(A, 'strike', 0.09); go(A, L.mx1 - d * (HIT - 2), 0.09, eIn); yield 0.09;
      arc(A, 0, 28, 1); blow(c, 'skid', 46); go(A, A.x + d * 9, 0.2, eOut); yield* settle(c, 0.3);
    });
    add('S', 'pass', '1234567', 'x', 'q', 60, 200, function* (c, A, L, d) {
      var x1 = L.x - d * 16;
      play(A, 'tell_F', 0.12, 1, 3); go(A, A.x - d * 6, 0.12); play(L, 'feint', 0.3, 0, 4); go(L, x1, 0.2); yield 0.13;
      cut(A, 'slash2', 0.07); A.trail = 0.3; go(A, x1 + d * 58, 0.18, eOut); yield 0.07;
      line(x1 - d * 46, -20, x1 + d * 54, -27, 4, 0.2); sfx('whoosh_s', 1.2); hold(0.03); yield 0.13;
      halt(L); blow(c, 'skid', 12, 0, d); A.skid = 0.2; yield 0.18; face(A); play(A, 'land', 0.16); yield* settle(c, 0.12);
    });
    add('S', 'leapcut', '12', 'x', 'h', 62, 200, function* (c, A, L, d) {
      var x1 = L.x - d * 18;
      play(A, 'land', 0.09); yield 0.08; play(A, 'leap', 0.16); A.trail = 0.4; hop(A, x1 - d * 24, 58, 0.36); puff(A.x, -d * 60, true); sfx('whoosh_f', 0.7);
      play(L, 'dash'); go(L, x1, 0.34, eIO); yield 0.16; play(A, 'air'); yield 0.1; cut(A, 'strike', 0.09); yield 0.1;
      slash(A.x + d * 6, -30, 32, d > 0 ? 0.5 : PI - 0.5, d, 8, 1, 1); blow(c, 'slam', 38); yield* settle(c, 0.36);
    });
    add('S', 'juggle', '1235', 'x', 'h', 0, 150, function* (c, A, L, d) {
      play(L, 'feint', 0.24, 0, 4); go(L, A.x + d * 50, 0.16, eIn); play(A, 'tell_F', 0.1, 1, 3); yield 0.1;
      cut(A, 'slash2', 0.07); A.trail = 0.2; go(A, A.x + d * 20, 0.09); yield 0.07;
      arc(A, 1, 30, 0); spark(L.x, -24, 8, -PI / 2, 0.9, 260); hold(0.05); kick(0, -4, 0); L.white = 30; sfx('hit', 1.2, 0.7);
      play(L, 'launch', 0.24); go(L, L.x + d * 14, 0.3); lift(L, -58, 0.24); yield 0.07;
      play(A, 'leap', 0.1); A.trail = 0.3; go(A, L.mx1 - d * 20, 0.2); lift(A, -70, 0.19); yield 0.13; cut(A, 'strike', 0.09); yield 0.09;
      slash(A.x + d * 8, A.y - 20, 31, d > 0 ? 0.9 : PI - 0.9, d, 8, 1, 1); line(L.x, L.y - 20, L.x + d * 8, 0, 3, 0.1); L.y = 0; blow(c, 'slam', 34); lift(A, 0, 0.2, eIn); A.land = 'land'; yield* settle(c, 0.36);
    });
    add('S', 'unseen', '1347', 'x', 'q', 0, 200, function* (c, A, L, d) {        // he appears behind; the cut is already there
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
        cut(A, k ? 'slash2' : 'strike', 0.11); A.trail = 0.12; go(A, L.x - d * 40, 0.12, eIn); yield 0.08; play(L, 'sway', 0.2, k * 2, k * 2 + 1); L.trail = 0.1; go(L, L.x + d * 24, 0.15, eOut); yield 0.03; arc(A, k, 26, 0); yield k ? 0.13 : 0.08;
      }
      dashTo(L, A.x + d * 32, 0.12, eIn); play(L, 'dash', 0.13, 0, 1); yield 0.05; cut(A, 'strike', 0.07); go(A, A.x + d * 5, 0.07); yield 0.07; arc(A, 0, 32, 1); blow(c, 'launch', 48, 18); yield* settle(c, 0.36);
    });
    add('S', 'bait', '1236', 'x', 'q', 0, 120, function* (c, A, L, d) {          // a step out of reach, and all the way back in
      play(A, 'dash', 0.1); A.trail = 0.1; hop(A, A.x - d * 26, 9, 0.17); play(L, 'feint', 0.24, 1, 5); L.trail = 0.18; go(L, A.x + d * 16, 0.19, eIn); yield 0.19;
      A.land = ''; cut(A, 'strike', 0.09); A.trail = 0.14; go(A, L.x - d * HIT, 0.09, eIn); yield 0.09; arc(A, 0, 30, 1); blow(c, 'launch', 44, 16); yield* settle(c, 0.34);
    });
    add('S', 'dive', '2', 'x', 'h', 0, 200, function* (c, A, L, d) {            // a foot on his shoulder, up into the rain, and back down the wind
      play(L, 'feint', 0.2, 0, 3); go(L, L.x - d * 14, 0.16, eIn); play(A, 'leap', 0.1); A.trail = 0.7; puff(A.x, -d * 60, true); go(A, L.mx1 - d * 5, 0.16, eLin); lift(A, -40, 0.16); yield 0.16;
      pose(A, 'land', 0); play(L, 'land', 0.16); L.hurt = 0.05; sfx('step', 1.3); spark(L.x, -40, 6, PI / 2, 2.4, 130, 28, 8); kick(0, 3); hold(0.03); play(A, 'spin', 0.18); go(A, L.x - d * 52, 0.18, eOut); lift(A, -82, 0.18); go(L, L.x + d * 8, 0.2, eOut); yield 0.18;
      play(A, 'air', 0.05); face(A); yield 0.05; cut(A, 'thrust', 0.12); go(A, L.mx1 - d * 14, 0.13, eIn); lift(A, 0, 0.13, eIn); yield 0.13;
      A.airborne = false; A.y = 0; line(A.x - d * 60, -78, L.x + d * 10, -6, 5, 0.18); blow(c, 'slam', 46); go(A, A.x + d * 26, 0.26, eOut); A.skid = 0.3; yield* settle(c, 0.36);
    });
    add('S', 'offstage', '3', 'r', 'h', 0, 300, function* (c, A, L, d) {        // the cuts come from outside the picture
      var k, s = 1;
      play(L, 'feint', 0.2, 0, 4); go(L, L.x - d * 14, 0.14); vanish(A); darkT = 0.7; yield 0.15;
      for (k = 0; k < 3; k++) {
        s = -s; line(L.x - s * 120, -44 + k * 9, L.x + s * 120, -14 + k * 5, 3, 0.13); sfx('whoosh_s', 1 + k * 0.12); play(L, 'hit', 0.1, 1, 2); L.flip = s < 0; go(L, L.x + s * 7, 0.09); spark(L.x, -24, 4, s > 0 ? 0 : PI, 0.8, 200); hold(0.02); yield beat3(k, 0.09);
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
    function* rush(c, A, L, d, t, name) { cut(L, name || 'strike', t); L.trail = t; go(L, A.x + d * CLD, t, eIn); if (st.act === 4) { play(A, name || 'strike', t * 0.6, 0, 1); yield t * 0.6; play(A, 'guard', t * 0.4, 0, 1); yield t * 0.4; } else { play(A, 'guard', t, 0, 1); yield t; } }
    add('G', 'riposte', '1234567', 'x', 'q', 0, 150, function* (c, A, L, d) {
      yield* rush(c, A, L, d, 0.18); play(A, 'parry', 0.12); arc(L, 0, 25, 0); tink(c, 12, 1); play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 9, 0.14); go(A, A.x - d * 4, 0.08); yield 0.13;
      cut(A, 'thrust', 0.07); A.trail = 0.12; go(A, L.mx1 - d * 26, 0.08, eIn); yield 0.08; line(A.x, bl(A), L.x + d * 22, bl(A) - 1, 2, 0.12); blow(c, 'skid', 48); yield* settle(c, 0.3);
    });
    add('G', 'past', '126', 'x', '', 0, 150, function* (c, A, L, d) {            // his own weight takes him by
      yield* rush(c, A, L, d, 0.18); play(A, 'parry', 0.1); tink(c, 9, 0.6); L.trail = 0.2; go(L, A.x - d * 34, 0.18, eOut); go(A, A.x + d * 8, 0.14); yield 0.11;
      play(L, 'stagger', 0.2, 0, 2); cut(A, 'slash2', 0.08); A.flip = d > 0; yield 0.08; arc(A, 0, 30, 1); blow(c, 'launch', 44, 14, -d); yield* settle(c, 0.34);
    });
    add('G', 'flurry', '1235', 'x', 'h', 0, 150, function* (c, A, L, d) {        // three, turned aside one after another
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
    add('G', 'slideblade', '12357', 'x', '', 0, 150, function* (c, A, L, d) {     // down the length of his sword
      var k;
      yield* rush(c, A, L, d, 0.17); play(A, 'guard', 0.1, 1, 2); play(L, 'lock'); tink(c, 8, 0.8); go(A, L.x - d * 27, 0.16, eIO);
      for (k = 0; k < 4; k++) { yield 0.04; spark(L.x - d * (20 - k * 3), -34 + k * 4, 4, d > 0 ? PI + 0.6 : -0.6, 0.8, 200); }
      sfx('clash_s', 1.4); cut(A, 'slash2', 0.06); yield 0.06; arc(A, 1, 28, 1); blow(c, 'launch', 36, 32); yield* settle(c, 0.36);
    });
    add('G', 'driven', '23', 'x', 'h', 0, 220, function* (c, A, L, d) {        // driven back the width of the roof, and then not
      yield* rush(c, A, L, d, 0.17); play(A, 'guard', 0.1, 1, 2); play(L, 'lock'); tink(c, 12, 1); L.trail = 0.3; A.skid = 0.4; go(A, A.x - d * 58, 0.32, eOut); go(L, L.x - d * 58, 0.32, eOut);
      yield 0.1; spark((A.x + L.x) / 2, -30, 5, d > 0 ? 0 : PI, 1, 190); yield 0.1; spark((A.x + L.x) / 2, -30, 5, d > 0 ? 0 : PI, 1, 190); yield 0.12;
      play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 8, 0.1); play(A, 'parry', 0.08); sfx('parry'); yield 0.09; cut(A, 'strike', 0.07); go(A, L.mx1 - d * HIT, 0.07); yield 0.07; arc(A, 0, 34, 1); blow(c, 'launch', 60, 22); yield* settle(c, 0.34);
    });
    add('G', 'blind', '3', 'p', '', 0, 300, function* (c, A, L, d) {           // left, right, then a thrust into nothing
      var k, s = -d;
      play(L, 'strike', 0.16, 0, 1); vanish(L); darkT = 0.7; play(A, 'guard', 0.14, 0, 1); yield 0.14;
      for (k = 0; k < 3; k++) { s = -s; A.flip = s < 0; line(A.x + s * 110, -40 + k * 6, A.x + s * 14, -28, 3, 0.1, 31); play(A, 'parry', 0.1); spark(A.x + s * 18, -30, 8, s > 0 ? PI : 0, 1.8, 220); ring(A.x + s * 18, -30, 18, 1, 0.18, 23, 3); sfx('parry', 1, 0.8); go(A, A.x - s * 5, 0.08); hold(0.025); yield beat3(k, 0.1); }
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
      spark(m + d * 12, -30, 3, -PI / 2, 1.4, 130, 23, 28); ring(m + d * 12, -30, 14, 1, 0.2, 23, 2); sfx('parry', 1, 0.6); play(A, 'parry', 0.1); hold(0.05); yield 0.34;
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
    add('F', 'behind', '1347', 'x', 'q', 0, 200, function* (c, A, L, d) {
      brace(L); play(A, 'tell_F', 0.08, 1, 3); yield 0.06; dashTo(A, L.x - d * 30, 0.14, eIn); yield 0.14;
      ghost(A, 30, 0.26, d * 60); blink(A, L.x + d * 34); face(A); play(A, 'tell_F', 0.1, 2, 3); yield 0.12;
      cut(A, 'thrust', 0.07); go(A, L.x + d * 25, 0.07); yield 0.07; line(A.x, bl(A), L.x - d * 26, bl(A) - 1, 2, 0.12); blow(c, 'skid', 48, 0, -d); yield* settle(c, 0.32);
    });
    add('F', 'under', '12', 'x', '', 0, 160, function* (c, A, L, d) {
      brace(L); play(A, 'land', 0.08); yield 0.07; play(A, 'dash'); A.trail = 0.3; A.skid = 0.3; go(A, L.x + d * 32, 0.24, eDash); sfx('whoosh_f'); yield 0.13; spark(L.x, -4, 7, -PI / 2, 2, 150); yield 0.09;
      A.flip = d > 0; cut(A, 'slash2', 0.08); yield 0.08; arc(A, 1, 30, 1); blow(c, 'launch', 40, 30, -d); yield* settle(c, 0.36);
    });
    add('F', 'vault', '12356', 'x', '', 0, 160, function* (c, A, L, d) {
      brace(L, 0.2); sfx('leap'); play(A, 'leap', 0.1); A.trail = 0.4; puff(A.x, -d * 50, true); hop(A, L.x + d * 30, 58, 0.36); sfx('whoosh_f', 0.8); yield 0.14; cut(A, 'spin', 0.18); yield 0.19; A.flip = d > 0;
      slash(A.x - d * 4, A.y - 20, 30, d > 0 ? PI - 0.7 : 0.7, -d, 8, 1, 1); blow(c, 'skid', 46, 0, -d); A.land = 'land'; yield* settle(c, 0.36);
    });
    add('F', 'stutter', '1236', 'x', 'q', 0, 120, function* (c, A, L, d) {       // the cut that never comes, and the one that does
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
        if (k < 2) { line(L.x - s * 34, -16 - k * 16, L.x + s * 34, -34 + k * 14, 3, 0.12); spark(L.x, -27, 7, s > 0 ? 0 : PI, 1, 230); L.white = 25; play(L, k ? 'twisted' : 'swept'); go(L, L.x + s * (k ? 7 : 4), k ? 0.1 : 0.06, eOut); if (k) { L.skid = 0.12; puff(L.x - s * 8, s * 40, false); } sfx('clash_s', 1 + k * 0.2, 0.7); hold(k ? 0.05 : 0.03); yield k ? 0.1 : 0.067; }      // the guard goes; then the foot; then he
        s = -s;
      }
      s = -s; line(L.x - s * 60, -26, L.x + s * 60, -24, 5, 0.16); blow(c, 'launch', 34, 24, arena ? s : -s); A.skid = 0.2; yield 0.14; face(A); yield* settle(c, 0.2);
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
      for (k = 0; k < 4; k++) { s = -s; A.x = A.px = L.x + s * (62 - k * 4); A.flip = s > 0; ghost(A, k & 1 ? 30 : 29, 0.28, -s * 200); sfx('whoosh_f', 1 + k * 0.1, 0.5); L.flip = s < 0; yield beat3(k, 0.075); }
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
    function fire(c) { if (!c.done) { c.done = true; hitT = E.time; if (c.o.hit) c.o.hit(); weigh(c); } }
    function weigh(c) { if (typeof c.tilt === 'number') { st.opts.tilt = c.tilt; if (st.opts.tipx === null || st.opts.tipx === undefined) st.tipBy(sgn(c.tilt * (V.x - P.x)) * 30); c.tilt = null; } if (c.ink) { st.opts.ink = c.ink; if (R.Art.page12) R.Art.page12.work(); c.ink = null; } }      // the places of the new two change with the blow, not after it
    function apart(c, dist, t) {
      face(P); face(V); if (c.rup) { play(P, 'hit', 0.3, 1, 2); play(V, 'hit', 0.3, 1, 2); P.white = V.white = 30; P.hurt = V.hurt = 0.1; impact(QUIET ? 2 : 1, 1, 23, 23); hold(0.13); shake(4); blood(P.x, -22, 7, c.d > 0 ? PI : 0); blood(V.x, -22, 7, c.d > 0 ? 0 : PI); sfx('guard_break'); }
      skidBack(P, -c.d, dist, t); skidBack(V, c.d, dist, t);
      if (c.rup) { play(P, 'hit', 0.3, 1, 2); play(V, 'hit', 0.3, 1, 2); }
    }
    add('SS', 'lock', '12357', 'x', 'h', 0, 220, function* (c, A, L, d) {        // blade on blade, and neither will give
      var k, m;
      yield* meet(c, 0.17); tink(c, 16, 1.2); fire(c); play(P, 'lock'); play(V, 'lock'); cam.zf = 1.9; yield 0.04;
      for (k = 0; k < 4; k++) { m = (k & 1 ? 1 : -1) * (7 + k * 2); go(P, P.x + m, beat3(k, 0.08), eIO); go(V, V.x + m, beat3(k, 0.08), eIO); spark((P.x + V.x) / 2, -31, 4, m > 0 ? -0.9 : PI + 0.9, 0.9, 200); if (k & 1) sfx('clash_s', 0.7 + k * 0.1, 0.5); yield beat3(k, 0.085); }
      cam.zf = 0; tink(c, 14, 1); apart(c, 34, 0.36); yield 0.3;
    });
    add('SS', 'storm', '1236', 'x', 'h', 0, 220, function* (c, A, L, d) {       // five in a second
      var k, w, n = 4, dr = Math.random() < 0.5 ? 1 : -1;
      yield* meet(c, 0.16); tink(c, 9, 0.7); fire(c);
      for (k = 0; k < n; k++) {
        yield 0.015; w = beat3(k, 0.075); cut(P, k & 1 ? 'strike' : 'slash2', w); cut(V, k & 1 ? 'slash2' : 'strike', w); go(P, P.x + dr * 6, w); go(V, V.x + dr * 6, w); yield w;
        curCol = k & 1 ? c.cr : c.cp; arc(k & 1 ? V : P, k & 1, 23, 0); tink(c, 6 + k, k === n - 1 ? 1.2 : 0, -20 - (k * 13) % 26);
      }
      apart(c, 40, 0.38); yield 0.3;
    });
    add('SS', 'cross', '1234567', 'x', 'q', 40, 260, function* (c, A, L, d) {     // through each other, back to back
      var m = (P.x + V.x) / 2;
      play(P, 'tell_F', 0.12, 1, 3); play(V, 'tell_F', 0.12, 1, 3); go(P, P.x - d * 6, 0.12); go(V, V.x + d * 6, 0.12); yield 0.13;
      cut(P, 'slash2', 0.08); cut(V, 'slash2', 0.08); P.trail = V.trail = 0.3; go(P, m + d * 46, 0.24, eOut); go(V, m - d * 46, 0.24, eOut); yield 0.05;
      ring(m, -26, 26, 1, 0.18, 23, 4); line(m - 50, -33, m + 50, -20, 4, 0.18, c.cp); line(m - 50, -20, m + 50, -33, 4, 0.18, c.cr); spark(m, -27, 16, -PI / 2, 5, 260); sfx('clash'); hold(0.08); kick(0, 3, 3); punch(0.1); fire(c); P.skid = V.skid = 0.3; yield 0.36;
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
      for (k = 0; k < 5; k++) { x = m + (k & 1 ? 1 : -1) * rnd(12, 52); y = rnd(-62, -14); ring(x, y, 20, 1, 0.16, 23, 3); spark(x, y, 9, -PI / 2, 6, 230, 23, k & 1 ? 31 : 21); line(x - 16, y + rnd(-9, 9), x + 16, y - rnd(-9, 9), 3, 0.1, k & 1 ? c.cp : c.cr); sfx('clash', 1, 0.6); hold(0.02); yield beat3(k, 0.085); }
      darkT = 0; cam.hold = null; P.hidden = V.hidden = false; P.x = P.px = m + d * 22; V.x = V.px = m - d * 22; c.d = -d; face(P); face(V); tink(c, 14, 1.2); apart(c, 34, 0.36); yield 0.32;
    });
    add('SS', 'moon', '4', 'x', 'h', 0, 300, function* (c, A, L, d) {          // two shapes against the moon
      var m = (P.x + V.x) / 2;
      cam.hold = m; cam.zf = 1; play(P, 'leap', 0.2); play(V, 'leap', 0.2); ring(P.x, 3, 30, 0.2, 0.7, 28, 2); ring(V.x, 3, 30, 0.2, 0.7, 28, 2); go(P, m - d * 20, 0.34); go(V, m + d * 20, 0.34); lift(P, -56, 0.34); lift(V, -56, 0.34); yield 0.24; cut(P, 'strike', 0.1); cut(V, 'strike', 0.1); yield 0.1;
      impact(2, 1, 1, 1); sil.t = 16; tink(c, 8, 1.2); ring(m, -82, 74, 1, 0.5, 23, 3); fire(c); ts(0.5); yield 0.1; ts(1);
      play(P, 'fall'); play(V, 'fall'); go(P, m + d * 44, 0.3, eLin); go(V, m - d * 44, 0.3, eLin); lift(P, 0, 0.3, eIn); lift(V, 0, 0.3, eIn); P.land = V.land = 'land'; yield 0.42; c.d = -d; if (c.rup) apart(c, 12, 0.2); face(P); face(V); yield 0.12;
    });
    add('SS', 'mirrorlock', '4', 'x', '', 0, 300, function* (c, A, L, d) {
      yield* meet(c, 0.26); tink(c, 6, 1); fire(c); play(P, 'lock'); play(V, 'lock'); ring((P.x + V.x) / 2, 3, 70, 0.2, 0.9, 10, 2); cam.zf = 1.8; yield 0.1; go(P, P.x + d * 4, 0.2, eIO); go(V, V.x - d * 4, 0.2, eIO); yield 0.2; cam.zf = 0;
      sfx('bell', 1.3, 0.5); apart(c, 36, 0.4); yield 0.32;
    });

    add('GG', 'circle', '14', 'x', '', 0, 160, function* (c, A, L, d) {        // two readers, turning a page
      var m = (P.x + V.x) / 2, a, b;
      play(P, 'tell_G', 0.14, 0, 2); play(V, 'tell_G', 0.14, 0, 2); go(P, m - d * 20, 0.2, eIO); go(V, m + d * 20, 0.2, eIO); yield 0.2; tink(c, 5, 0.4, -34); fire(c); a = P.x; b = V.x; yield 0.05;
      go(P, b, 0.26, eIO); go(V, a, 0.26, eIO); yield 0.13; face(P, a); face(V, b); spark(m, -34, 3, -PI / 2, 2, 120); yield 0.13; c.d = -d; sfx('clash_g'); if (c.rup) { apart(c, 24, 0.3); yield 0.2; } else { hop(P, P.x + d * 18, 5, 0.18); hop(V, V.x - d * 18, 5, 0.18); } yield 0.2;
    });
    add('GG', 'shoulder', '1235', 'x', '', 0, 160, function* (c, A, L, d) {     // both wait; both stop waiting
      var m = (P.x + V.x) / 2;
      play(P, 'guard', 0.2, 0, 1); play(V, 'guard', 0.2, 0, 1); go(P, P.x + d * 5, 0.2); go(V, V.x - d * 5, 0.2); yield 0.22; P.trail = V.trail = 0.12; go(P, m - d * 13, 0.1, eIn); go(V, m + d * 13, 0.1, eIn); yield 0.1;
      ring(m, -20, 34, 1, 0.24, 11, 5); tink(c, 6, 0.9, -24); puff(m, 0, true); sfx('clash_g', 0.8); fire(c); yield 0.04; apart(c, 36, 0.36); yield 0.28;
    });
    add('GG', 'taps', '12367', 'x', 'q', 0, 160, function* (c, A, L, d) {        // testing the other's wrist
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
      for (k = 0; k < 3; k++) { blink(V, P.x + s * 34); V.flip = s > 0; P.flip = s < 0; play(V, 'parry', 0.1); play(P, 'parry', 0.1); spark(P.x + s * 17, -30, 6, -PI / 2, 3, 180, 23, 31); sfx('clash_s', 0.9 + k * 0.15, 0.6); hold(0.02); if (!k) fire(c); yield beat3(k, 0.13); s = -s; }
      c.d = sgn(V.x - P.x); apart(c, 28, 0.32); yield 0.26;
    });
    add('GG', 'ripples', '4', 'x', '', 0, 300, function* (c, A, L, d) {        // nothing moves but the water
      var m = (P.x + V.x) / 2;
      play(P, 'tell_G', 0.2, 0, 3); play(V, 'tell_G', 0.2, 0, 3); yield 0.2; ring(P.x, 3, Math.abs(P.x - m) + 6, 0.2, 0.55, 28, 2); ring(V.x, 3, Math.abs(V.x - m) + 6, 0.2, 0.55, 28, 2); sfx('bell', 0.8, 0.4); go(P, P.x + d * 8, 0.4, eIO); go(V, V.x - d * 8, 0.4, eIO); yield 0.4;
      fire(c); ring(m, 3, 60, 0.2, 0.7, 10, 3); spark(m, -2, 6, -PI / 2, 0.8, 150, 28, 9); sfx('clash_g', 1.2); apart(c, c.rup ? 30 : 17, 0.3); yield 0.26;
    });
    add('GG', 'edge', '4', 'x', '', 0, 300, function* (c, A, L, d) {           // points touch, and slide away
      var m = (P.x + V.x) / 2;
      play(P, 'guard', 0.24, 0, 2); play(V, 'guard', 0.24, 0, 2); go(P, m - d * 19, 0.26, eIO); go(V, m + d * 19, 0.26, eIO); yield 0.27; tink(c, 3, 0.4, -34); fire(c); ring(m, 3, 40, 0.2, 0.8, 28, 2); yield 0.14; if (c.rup) apart(c, 30, 0.4); else { go(P, P.x - d * 22, 0.4, eIO); go(V, V.x + d * 22, 0.4, eIO); play(P, 'tell_G', 0.3, 1, 2); play(V, 'tell_G', 0.3, 1, 2); } yield 0.32;
    });

    add('FF', 'swap', '1347', 'x', '', 0, 300, function* (c, A, L, d) {         // both gone; both back; wrong places
      var a = P.x, b = V.x, m = (a + b) / 2;
      play(P, 'tell_F', 0.1, 1, 3); play(V, 'tell_F', 0.1, 1, 3); yield 0.1; cam.hold = m; ghost(P, 0, 0.24, d * 220); ghost(V, 0, 0.24, -d * 220); vanish(P); vanish(V); yield 0.04; line(a, -20, m + d * 14, -34, 2, 0.12, c.cp); line(b, -34, m - d * 14, -20, 2, 0.12, c.cr); sfx('whoosh_f', 1.2); yield 0.1; line(m - 24, -38, m + 24, -10, 3, 0.14, c.cp); line(m - 24, -10, m + 24, -38, 3, 0.14, c.cr); hold(0.04); punch(0.2); spark(m, -24, 14, -PI / 2, 5, 200); ring(m, -24, 22, 1, 0.2, 30, 3); sfx('clash_f'); fire(c); yield 0.1;
      cam.hold = null; blink(P, b); blink(V, a); c.d = -d; cut(P, 'thrust', 0.08); cut(V, 'thrust', 0.08); P.flip = d < 0; V.flip = d > 0; yield 0.18; if (c.rup) apart(c, 12, 0.2); else { play(P, 'land', 0.12); play(V, 'land', 0.12); face(P); face(V); } yield 0.16;
    });
    add('FF', 'cheek', '1234567', 'x', 'q', 0, 220, function* (c, A, L, d) {      // two thrusts, a hair from two throats
      var m = (P.x + V.x) / 2;
      play(P, 'tell_F', 0.1, 1, 3); play(V, 'tell_F', 0.1, 1, 3); yield 0.1; cut(P, 'thrust', 0.12); cut(V, 'thrust', 0.12); P.trail = V.trail = 0.14; go(P, m - d * 15, 0.12, eIn); go(V, m + d * 15, 0.12, eIn); yield 0.12;
      line(m - d * 34, -29, m + d * 34, -29, 2, 0.16, c.cp); line(m + d * 34, -21, m - d * 34, -21, 2, 0.16, c.cr); hold(0.1); punch(0.16); sfx('clash_s', 1.4); fire(c); yield 0.1;
      if (c.rup) apart(c, 30, 0.3); else { play(P, 'leap', 0.1); play(V, 'leap', 0.1); hop(P, P.x - d * 28, 14, 0.24); hop(V, V.x + d * 28, 14, 0.24); P.land = V.land = 'land'; } yield 0.34;
    });
    add('FF', 'overunder', '12356', 'x', '', 40, 220, function* (c, A, L, d) {   // one takes the high road, one the low
      var hi = Math.random() < 0.5 ? P : V, lo = foe(hi), a = hi.x, b = lo.x, s = sgn(b - a);
      play(hi, 'land', 0.08); play(lo, 'tell_F', 0.08, 1, 3); yield 0.08; play(hi, 'leap', 0.12); hi.trail = 0.4; hop(hi, b, 54, 0.38); play(lo, 'dash'); lo.trail = 0.3; lo.skid = 0.4; go(lo, a, 0.34, eDash); sfx('whoosh_f'); yield 0.14; cut(hi, 'spin', 0.08); yield 0.07; spark((a + b) / 2, -34, 8, -PI / 2, 4, 200); sfx('clash_s', 1.2); hold(0.04); fire(c); yield 0.18;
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
      for (k = 0; k < 4; k++) { s = -s; P.x = m - s * rnd(26, 46); V.x = m + s * rnd(26, 46); P.y = V.y = k & 1 ? -rnd(10, 40) : 0; P.flip = s < 0; V.flip = s > 0; pose(P, k & 1 ? 'strike' : 'feint', k & 1 ? 2 : 4); pose(V, k & 1 ? 'strike' : 'feint', k & 1 ? 2 : 4); ghost(P, 12, 0.2, s * 160); ghost(V, 30, 0.2, -s * 160); spark(m, -24 + P.y * 0.6, 5, -PI / 2, 5, 190); sfx('clash_s', rnd(0.9, 1.3), 0.5); yield beat3(k, 0.095); }
      darkT = 0; cam.hold = null; P.y = V.y = 0; P.hidden = V.hidden = false; P.x = P.px = m - s * 22; V.x = V.px = m + s * 22; c.d = s; tink(c, 12, 0.8); apart(c, 30, 0.34); yield 0.3;
    });
    add('FF', 'under', '4', 'x', '', 0, 300, function* (c, A, L, d) {          // both sink, and trade reflections
      var a = P.x, b = V.x, m = (a + b) / 2;
      play(P, 'tell_F', 0.18, 0, 3); play(V, 'tell_F', 0.18, 0, 3); yield 0.18; cam.hold = m; vanish(P); vanish(V); ring(a, 3, 60, 0.2, 0.6, 28, 2); ring(b, 3, 60, 0.2, 0.6, 28, 2);
      for (var k = 1; k < 5; k++) { yield 0.055; ring(a + (m - a) * k / 4, 3, 13, 0.24, 0.3, 9, 2); ring(b + (m - b) * k / 4, 3, 13, 0.24, 0.3, 19, 2); spark(a + (m - a) * k / 4, 0, 2, -PI / 2, 1, 90, 28, 9); spark(b + (m - b) * k / 4, 0, 2, -PI / 2, 1, 90, 28, 9); }      // two wakes, closing
      ring(m, 3, 70, 0.2, 0.6, 10, 3); spark(m, 0, 22, -PI / 2, 0.7, 330, 28, 9); line(m, 0, m, -58, 4, 0.16, 28); shake(2); kick(0, 4); sfx('splash', 0.7); sfx('clash_f', 0.8, 0.8); fire(c); yield 0.12;
      cam.hold = null; P.hidden = V.hidden = false; P.x = P.px = m + d * 40; V.x = V.px = m - d * 40; c.d = -d; face(P); face(V); play(P, 'rise', 0.16); play(V, 'rise', 0.16); spark(P.x, -2, 8, -PI / 2, 0.9, 170, 28, 9); spark(V.x, -2, 8, -PI / 2, 0.9, 170, 28, 9); if (c.rup) apart(c, 14, 0.2); yield 0.26;
    });


    // ================================================================ 5. THE TOLL: weight. Blows land when the bell does
    add('S', 'fromthebell', '5', 'x', 'h', 30, 220, function* (c, A, L, d) {      // up onto the lip of it, and down with its weight
      var x1 = L.x - d * 10;
      play(A, 'land', 0.08); bellTo(-d, 0.24); yield 0.07; play(A, 'leap', 0.12); A.trail = 0.6; puff(A.x, -d * 60, true); go(A, x1 - d * 40, 0.22, eOut); lift(A, -78, 0.22); play(L, 'dash'); go(L, x1, 0.3, eIO); yield 0.18;
      pose(A, 'tell_S', 3); bellTo(d, 0.16); yield 0.06; go(A, x1 - d * 24, 0.11, eIn); cut(A, 'strike', 0.1); lift(A, 0, 0.11, eIn); yield 0.1; A.airborne = false; A.y = 0;
      slash(A.x + d * 8, -30, 35, d > 0 ? 0.6 : PI - 0.6, d, 11, 1, 1); line(A.x - d * 10, -96, L.x, -4, 5, 0.14); blow(c, 'slam', 26); tiltTo(d * 5); yield* settle(c, 0.4);
    });
    add('S', 'downhill', '5', 'x', '', 40, 220, function* (c, A, L, d) {          // the beam tips; he slides the length of it into the cut
      play(A, 'tell_S', 0.2, 0, 3); go(A, A.x - d * 6, 0.2); play(L, 'feint', 0.3, 0, 3); go(L, L.x - d * 12, 0.14); yield 0.12; tiltTo(-d * 6); bellTo(-d, 0.3); sfx('step', 0.5);
      play(L, 'skid'); L.skid = 0.4; L.trail = 0.3; go(L, A.x + d * 30, 0.3, eIn); yield 0.2; cut(A, 'slash2', 0.1); yield 0.1; arc(A, 1, 34, 1); blow(c, 'launch', 30, 40); tiltTo(d * 4); yield* settle(c, 0.42);
    });
    add('G', 'intobell', '5', 'x', 'h', 0, 200, function* (c, A, L, d) {          // turned, lifted, and rung
      yield* rush(c, A, L, d, 0.2); play(A, 'parry', 0.12); tink(c, 14, 1.2); play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 8, 0.12); yield 0.13;
      cut(A, 'slash2', 0.08); yield 0.08; arc(A, 1, 32, 1); L.white = 30; hold(0.05); sfx('hit', 1.1, 0.7); play(L, 'launch', 0.2); L.trail = 0.4; lift(L, -62, 0.15, eOut); go(L, L.x + d * 12, 0.15); yield 0.15;
      bellTo(d, 0.02); ring(L.x, -66, 70, 0.7, 0.4, 22, 4); spark(L.x, -66, 14, PI / 2, 3, 220); flinch(d, 0.6); hold(0.07); punch(0.3); shake(3); kick(0, -5, 0); L.white = 30; yield 0.06; play(L, 'tumble', 0.1); lift(L, 0, 0.09, eIn); yield 0.085; L.airborne = false; line(L.x, -60, L.x, -4, 3, 0.12); blow(c, 'slam', 22); yield* settle(c, 0.42);
    });
    add('G', 'anvil', '5', 'x', 'h', 0, 220, function* (c, A, L, d) {             // the whole weight of him, held on one knee
      play(L, 'leap', 0.12); L.trail = 0.4; hop(L, A.x + d * 26, 60, 0.34); play(A, 'guard', 0.24, 0, 1); bellTo(-d, 0.34); yield 0.24; cut(L, 'strike', 0.1); yield 0.1;
      play(A, 'lock'); tink(c, 18, 1.5, -40); tiltTo(-d * 5); ring(A.x, 0, 52, 0.24, 0.34, 11, 4); scar(A.x - 16, 32, d); puff(A.x - 10, -90, true); puff(A.x + 10, 90, true); L.y = 0; go(A, A.x - d * 6, 0.1); yield 0.1;
      go(A, A.x + d * 5, 0.12); go(L, L.x + d * 5, 0.12); spark((A.x + L.x) / 2, -36, 5, -PI / 2, 2, 180); yield 0.09; play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 10, 0.12); bellTo(d, 0.17); yield 0.09; cut(A, 'strike', 0.08); go(A, L.mx1 - d * HIT, 0.08, eIn); yield 0.08; arc(A, 0, 34, 1); blow(c, 'skid', 54); yield* settle(c, 0.34);
    });
    add('F', 'behindthebell', '5', 'x', '', 0, 240, function* (c, A, L, d) {      // the bell goes by between them. He is not on this side of it any more
      brace(L, 0.2); play(A, 'leap', 0.1); A.trail = 0.3; puff(A.x, 0, true); go(A, A.x + d * 14, 0.2); lift(A, -76, 0.18); bellTo(d, 0.34); yield 0.18; vanish(A); A.free = false; sfx('whoosh_f', 0.5); yield 0.1; L.flip = !L.flip; yield 0.06;
      A.hidden = false; A.x = A.px = edge(L.x + d * 20); A.flip = d > 0; A.y = -88; pose(A, 'fall', 0); A.trail = 0.2; cut(A, 'thrust', 0.09); lift(A, 0, 0.1, eIn); yield 0.09; A.airborne = false; A.y = 0; line(A.x, -104, L.x + d * 6, -4, 5, 0.16); blow(c, 'slam', 34, 0, -d); yield* settle(c, 0.4);
    });
    // Somebody is under the boards from x0 to x1: you see the point of his sword coming, and the boards jump after it.
    function* saw(c, x0, x1, t, a, L) {
      var k, n = Math.max(3, Math.round(t / 0.034)), x = x0, q;
      for (k = 1; k <= n; k++) {
        q = x0 + (x1 - x0) * k / n; line(x, 0, q, -1, 2, 0.16, 20, 22); spark(q, -1, 5, -PI / 2 + (x0 < x1 ? -0.5 : 0.5), 0.9, 210, 23, 21); if (k & 1) { burst('dust', q, -2, 4, -PI / 2, 0.8, 2.4); line(q, 0, q, -rnd(9, 19), 2, 0.07, 25); } kick(k & 1 ? 1.5 : -1.5, 2.5); sfx(k & 1 ? 'step' : 'clash_s', 0.5 + k * 0.05, 0.35);
        if (L && k === (n >> 1)) { play(L, 'leap', 0.1); hop(L, L.x + (x0 < x1 ? 1 : -1) * 13, 15, 0.17); L.land = 'land'; L.flip = !L.flip; } x = q; yield t / n;
      }
    }
    add('F', 'underbeam', '5', 'x', 'h', 0, 200, function* (c, A, L, d) {         // through the boards, and up through them again
      var x0; brace(L, 0.14); dashTo(A, L.x - d * 44, 0.1, eIn); yield 0.1; play(A, 'fall'); A.sink = true; puff(A.x, 0, true); burst('dust', A.x, -2, 10, -PI / 2, 2, 2.4); shake(1.5); sfx('step', 0.4); lift(A, 60, 0.12, eIn); tiltTo(-d * 4); bellTo(-d, 0.2); cam.zf = 1.5; yield 0.06; x0 = A.x;
      if (A === V && wh.on) for (var k = 0; k < 6; k++) toss(k, L.x + d * (30 + (k - 2) * 6), -30 - (k % 3) * 12, 0.2 + k * 0.012, 0, PI / 2 - d * 0.5);      // what he carries goes over, while he goes under
      yield* saw(c, x0, L.x + d * 18, 0.21, A, L);
      A.hidden = false; A.x = A.px = edge(L.mx1 + d * 24); A.flip = d > 0; A.y = 40; cut(A, 'slash2', 0.07); lift(A, -20, 0.09, eOut); A.trail = 0.2; yield 0.07; burst('dust', A.x, -2, 16, -PI / 2, 2, 3); burst('shard', A.x, -4, 6, -PI / 2, 1.6, 1.4); line(A.x, 0, A.x - d * 8, -62, 4, 0.14); if (L.y < 0) L.y = 0; arc(A, 1, 38, 1); blow(c, 'launch', 40, 50, -d); recall(0.22, 0.02); A.sink = false; hop(A, A.x + d * 6, 8, 0.2); A.land = 'land'; cam.zf = 0; yield* settle(c, 0.36);
    });
    add('SS', 'hammers', '5', 'x', 'h', 0, 240, function* (c, A, L, d) {          // two smiths, one anvil: a blow each way the bell goes
      var k, s = d;
      function lay(t) { go(P, P.x + d * 7, t, eIn); go(V, V.x - d * 7, t, eIn); }
      function draw_(t) { go(P, P.x - d * 7, t, eOut); go(V, V.x + d * 7, t, eOut); }
      bellTo(s, 0.24); play(P, 'tell_S', 0.13, 1, 3); play(V, 'tell_S', 0.13, 1, 3); yield 0.133; yield* meet(c, 0.13); tink(c, 14, 1.1, -34); fire(c); tiltTo(s * 5); yield 0.05;      // high
      s = -s; pose(P, 'low', 0); pose(V, 'low', 0); draw_(0.08); bellTo(s, 0.2); yield 0.083; play(P, 'low', 0.06, 0, 1); play(V, 'low', 0.06, 0, 1); lay(0.06); yield 0.06; curCol = c.cr; tink(c, 10, 0.8, -10); tiltTo(s * 6); yield 0.05;      // low
      s = -s; play(P, 'tell_S', 0.2, 0, 3); play(V, 'tell_S', 0.2, 0, 3); draw_(0.2); bellTo(s, 0.3); yield 0.233; cut(P, 'strike', 0.08); cut(V, 'strike', 0.08); lay(0.08); yield 0.08; curCol = c.cp;      // and the one it was all for: they stay in it, and go down with it
      play(P, 'sinking'); play(V, 'sinking'); tink(c, 14, 1.4, -30); scar((P.x + V.x) / 2 - 10, 20, s); tiltTo(s * 6); hold(0.07); for (k = 0; k < 3; k++) { spark((P.x + V.x) / 2, -28 + k * 4, 3, -PI / 2, 2, 150); yield 0.055; }
      apart(c, 40, 0.4); yield 0.34;
    });
    add('SS', 'rung', '5', 'x', '', 0, 260, function* (c, A, L, d) {              // both leap for the other; both find the bell
      var m = (P.x + V.x) / 2;
      play(P, 'leap', 0.12); play(V, 'leap', 0.12); puff(P.x, 0, true); puff(V.x, 0, true); P.trail = V.trail = 0.4; go(P, m - d * 28, 0.24); go(V, m + d * 28, 0.24); lift(P, -46, 0.24); lift(V, -46, 0.24); yield 0.14; cut(P, 'slash2', 0.1); cut(V, 'slash2', 0.1); yield 0.1;
      bellTo(d, 0.01); ring(m, -70, 120, 0.6, 0.5, 22, 5); spark(m - d * 14, -62, 9, PI / 2, 3, 200); spark(m + d * 14, -62, 9, PI / 2, 3, 200); fire(c); hold(0.1); impact(1, 1, 11, 25); shake(4); yield 0.05;
      play(P, 'launch', 0.2); play(V, 'launch', 0.2); hop(P, P.x - d * 34, 6, 0.28); hop(V, V.x + d * 34, 6, 0.28); P.land = V.land = 'land'; tiltTo(-d * 5); yield 0.3; skidBack(P, -d, 12, 0.24); skidBack(V, d, 12, 0.24); if (c.rup) apart(c, 12, 0.2); yield 0.22;
    });
    add('GG', 'thewave', '5', 'x', 'h', 0, 260, function* (c, A, L, d) {          // neither strikes. The bell does
      play(P, 'guard', 0.24, 0, 1); play(V, 'guard', 0.24, 0, 1); go(P, P.x + d * 6, 0.24); go(V, V.x - d * 6, 0.24); bellTo(d, 0.26); yield 0.26;
      fire(c); toneRing(1); shake(3); hold(0.06); play(P, 'lock'); play(V, 'lock'); skidBack(P, -d, 30, 0.4); play(P, 'skid'); skidBack(V, d, 30, 0.4); sfx('clash_g', 0.7); yield 0.12; bellTo(-d, 0.24); yield 0.24; toneRing(0.6); if (c.rup) apart(c, 14, 0.3); yield 0.16;
    });
    add('GG', 'balance', '5', 'x', '', 0, 200, function* (c, A, L, d) {           // the beam rolls, and brings them together
      var m = (P.x + V.x) / 2;
      play(P, 'tell_G', 0.16, 0, 2); play(V, 'tell_G', 0.16, 0, 2); tiltTo(d * 6); bellTo(d, 0.2); go(P, P.x + d * 16, 0.22, eIO); go(V, V.x + d * 12, 0.22, eIO); P.skid = V.skid = 0.4; yield 0.2; tiltTo(-d * 7); bellTo(-d, 0.24); play(P, 'guard', 0.16, 0, 1); play(V, 'guard', 0.16, 0, 1);
      go(P, m - d * 15, 0.2, eIn); go(V, m + d * 15, 0.2, eIn); P.trail = V.trail = 0.2; yield 0.2; play(P, 'parry', 0.1); play(V, 'parry', 0.1); tink(c, 14, 1.4, -26); ring(m, 0, 50, 0.24, 0.3, 11, 4); puff(m, 0, true); fire(c); yield 0.05; apart(c, 34, 0.38); yield 0.3;
    });
    add('FF', 'ropes', '5', 'x', '', 0, 300, function* (c, A, L, d) {             // each takes a rope across
      var a = P.x, b = V.x, m = (a + b) / 2;
      play(P, 'leap', 0.1); play(V, 'leap', 0.1); P.trail = V.trail = 0.6; bellTo(d, 0.3); go(P, m - d * 16, 0.2, eIn); go(V, m + d * 16, 0.2, eIn); lift(P, -34, 0.2); lift(V, -62, 0.2); sfx('whoosh_f', 0.8); yield 0.14; cut(P, 'spin', 0.06); cut(V, 'spin', 0.06); yield 0.07;
      tink(c, 12, 0.9, -62); fire(c); yield 0.03; play(P, 'fall'); play(V, 'fall'); go(P, b, 0.24, eOut); go(V, a, 0.24, eOut); lift(P, 0, 0.24, eIn); lift(V, 0, 0.24, eIn); P.land = V.land = 'land'; tiltTo(-d * 5); yield 0.26; c.d = -d; if (c.rup) apart(c, 12, 0.2); face(P); face(V); yield 0.18;
    });
    add('FF', 'boards', '5', 'x', 'h', 0, 300, function* (c, A, L, d) {           // both under the boards. You can hear where
      var a = P.x, b = V.x, m = (a + b) / 2, k, u, v2, pa = a, pb = b;
      play(P, 'fall'); play(V, 'fall'); P.sink = V.sink = true; burst('dust', a, -2, 10, -PI / 2, 2, 2.2); burst('dust', b, -2, 10, -PI / 2, 2, 2.2); shake(1.5); lift(P, 60, 0.12, eIn); lift(V, 60, 0.12, eIn); sfx('step', 0.4); cam.hold = m; cam.zf = 1.5; yield 0.08; bellTo(d, 0.2); scatter(0.3, 60);
      for (k = 1; k <= 9; k++) {               // two seams of sparks run at each other, through, and round again
        u = Math.sin(k / 9 * PI * 1.5); u = a + (m + d * 34 - a) * Math.min(1, k / 6) - (k > 6 ? d * (k - 6) * 6 : 0); v2 = b + (m - d * 34 - b) * Math.min(1, k / 6) + (k > 6 ? d * (k - 6) * 6 : 0);
        line(pa, 0, u, -1, 2, 0.15, c.cp); line(pb, 0, v2, -1, 2, 0.15, c.cr); spark(u, -1, 4, -PI / 2 - d * 0.5, 0.9, 200, 23, 13); spark(v2, -1, 4, -PI / 2 + d * 0.5, 0.9, 200, 23, c.cr); if (k & 1) { burst('dust', u, -2, 3, -PI / 2, 0.8, 2.2); burst('dust', v2, -2, 3, -PI / 2, 0.8, 2.2); }
        if (k === 4) { fire(c); line(m, 4, m, -58, 5, 0.16, 21); ring(m, 0, 54, 0.24, 0.3, 22, 4); burst('shard', m, -2, 10, -PI / 2, 1.4, 1.5); spark(m, -2, 16, -PI / 2, 1, 330, 23, 22); hold(0.06); shake(3); kick(0, 6, 3); sfx('clang', 0.7, 0.9); } else { kick(k & 1 ? 2 : -2, 2); sfx('clash_s', 0.6 + k * 0.07, 0.4); }
        pa = u; pb = v2; yield 0.032;
      }
      P.x = P.px = pa; V.x = V.px = pb; P.y = V.y = 40; c.d = -d; face(P); face(V); cut(P, 'slash2', 0.09); cut(V, 'slash2', 0.09); P.trail = V.trail = 0.3; burst('dust', P.x, -2, 12, -PI / 2, 2, 2.8); burst('dust', V.x, -2, 12, -PI / 2, 2, 2.8); lift(P, -30, 0.11); lift(V, -30, 0.11); yield 0.09;
      curCol = c.cp; arc(P, 1, 28, 0); curCol = c.cr; arc(V, 1, 28, 0); tink(c, 14, 1, -46); yield 0.03; P.sink = V.sink = false; cam.hold = null; cam.zf = 0; play(P, 'fall'); play(V, 'fall'); hop(P, P.x + d * 20, 8, 0.2); hop(V, V.x - d * 20, 8, 0.2); P.land = V.land = 'land'; yield 0.21; if (c.rup) apart(c, 12, 0.2); yield 0.14;
    });

    // ================================================================ 6. THE WAGER: a puppet and a showman
    function tug(a, h) { play(a, 'launch', 0.3, 0, 0); a.str = 0.3; lift(a, -(h || 12), 0.07, eOut); sfx('yank', 1, h > 10 ? 1 : 0.5); }
    function jerk(a, x, t) { a.str = t + 0.05; go(a, x, t, eJerk); }
    add('S', 'cue', '6', 'r', '', 0, 240, function* (c, A, L, d) {                // he lifts a finger, and you are stood up for it
      play(L, 'feint', 0.16, 0, 3); go(L, A.x + d * 44, 0.18, eIn); play(A, 'bow', 0.2, 0, 1); yield 0.16; tug(L, 16); halt(L); lift(L, -16, 0.07); kick(0, -3); yield 0.1; play(A, 'spin', 0.24); go(A, L.x - d * 34, 0.22, eIO); lift(L, -12, 0.2, eIO); yield 0.2;
      cut(A, 'slash2', 0.08); L.str = 0; yield 0.08; line(L.x - 10, -64, L.x + 12, -58, 2, 0.14); arc(A, 0, 32, 1); blow(c, 'launch', 48, 14); yield* settle(c, 0.26); play(A, 'bow', 0.24, 0, 2); yield 0.12;
    });
    add('S', 'cutstrings', '6', 'p', '', 0, 240, function* (c, A, L, d) {         // the strings pull; he cuts the strings
      tug(A, 14); play(L, 'feint', 0.24, 0, 4); go(L, A.x + d * 48, 0.26, eIn); yield 0.12; cut(A, 'spin', 0.07); yield 0.07; A.str = 0; line(A.x - 18, -62, A.x + 18, -56, 3, 0.16); spark(A.x, -58, 7, PI / 2, 2.6, 130, 10, 12); sfx('whoosh_s', 1.4); hold(0.03);
      hop(A, L.mx1 - d * (HIT - 2), 10, 0.14); A.trail = 0.2; yield 0.05; cut(A, 'strike', 0.09); yield 0.09; arc(A, 0, 34, 1); blow(c, 'launch', 54, 20); yield* settle(c, 0.36);
    });
    add('S', 'pirouette', '6', 'x', 'h', 0, 220, function* (c, A, L, d) {         // three turns on the point of a shoe
      var k, x0 = L.x - d * 6;
      play(L, 'feint', 0.4, 0, 4); jerk(L, x0, 0.34);
      for (k = 0; k < 3; k++) { play(A, 'spin', 0.11); A.trail = 0.12; go(A, A.x + (x0 - d * (60 - k * 15) - A.x) * 0.8, 0.1, eOut); sfx('step', 1 + k * 0.2, 0.7); if (k < 2) { yield 0.05; arc(A, k, 22, 0); yield 0.055; } }
      cut(A, 'slash2', 0.09); go(A, L.mx1 - d * HIT, 0.09); yield 0.09; arc(A, 0, 34, 1); blow(c, 'skid', 52); yield 0.14; play(A, 'bow', 0.3, 0, 2); yield* settle(c, 0.24);
    });
    add('G', 'ole', '6', 'x', '', 0, 220, function* (c, A, L, d) {                // the cape is where the man is not
      play(A, 'bow', 0.12, 0, 1); cut(L, 'thrust', 0.18); L.trail = 0.4; go(L, A.x - d * 40, 0.34, eIO); yield 0.16; play(A, 'spin', 0.22); go(A, A.x + d * 6, 0.2, eIO); burst('ash', A.x, -24, 5, 0, 6, 1.4); sfx('whoosh_f', 0.9); spark(A.x, -28, 6, d > 0 ? PI : 0, 1, 180); yield 0.18;
      tug(L, 8); L.flip = d < 0; kick(-d * 4, 0); yield 0.1; jerk(L, A.x - d * 26, 0.1); A.flip = d > 0; cut(A, 'thrust', 0.09); yield 0.09; line(A.x, bl(A), A.x - d * 46, bl(A) - 1, 3, 0.14); L.str = 0; blow(c, 'skid', 50, 0, -d); yield* settle(c, 0.34);
    });
    add('G', 'noglance', '6', 'x', 'h', 0, 200, function* (c, A, L, d) {          // with his back turned, and to the gallery
      var k;
      cut(L, 'strike', 0.2); go(L, A.x + d * CLD, 0.2, eJerk); yield 0.08; A.flip = !A.flip; play(A, 'guard', 0.12, 0, 1); yield 0.12;
      for (k = 0; k < 2; k++) { play(A, 'parry', 0.1); tink(c, 7 + k * 5, 0.6 + k * 0.4, -30 - k * 8); arc(L, k, 24, 0); if (!k) { yield 0.06; cut(L, 'slash2', 0.12); go(A, A.x - d * 6, 0.1); go(L, L.x - d * 6, 0.12); yield 0.12; } }
      tug(L, 10); go(L, L.x + d * 8, 0.1); yield 0.11; play(A, 'bow', 0.08, 0, 1); yield 0.07; cut(A, 'spin', 0.08); go(A, L.x - d * HIT, 0.08); yield 0.08; A.flip = d < 0; L.str = 0; arc(A, 0, 33, 1); blow(c, 'launch', 50, 16); yield* settle(c, 0.36);
    });
    add('F', 'shells', '6', 'x', 'h', 0, 260, function* (c, A, L, d) {            // three cups. You were watching the wrong one
      var k, s = d, xs = [-46, 46, 62];
      brace(L, 0.12); play(A, 'spin', 0.12); yield 0.1; vanish(A); pose(A, 'bow', 1); cam.hold = L.x;
      for (k = 0; k < 5; k++) { s = -s; A.x = A.px = L.x + s * xs[k % 2]; A.flip = s > 0; ghost(A, 19, 0.17, -s * 90); A.x = A.px = L.x - s * (xs[k % 2] + 8); A.flip = s < 0; ghost(A, k & 1 ? 18 : 25, 0.17, s * 90); sfx('tick', 0.9 + k * 0.12, 0.9); L.flip = s < 0; yield beat3(k, 0.066); }
      s = L.flip ? 1 : -1; cam.hold = null; A.x = A.px = L.x + s * 44; A.flip = s > 0; A.hidden = false; cut(A, 'thrust', 0.09); A.trail = 0.12; go(A, L.x + s * 25, 0.09, eIn); yield 0.09; line(A.x + s * 20, bl(A), L.x - s * 34, bl(A), 3, 0.14); blow(c, 'launch', 48, 14, -s); yield* settle(c, 0.34);
    });
    add('F', 'flies', '6', 'x', '', 0, 240, function* (c, A, L, d) {              // down the trap, and in again from the flies
      brace(L, 0.16); play(A, 'bow', 0.12, 0, 1); yield 0.1; play(A, 'fall'); A.sink = true; puff(A.x, 0, true); sfx('clank', 1.3, 0.6); lift(A, 60, 0.13, eIn); yield 0.13; A.hidden = true; play(L, 'tell_G', 0.12, 0, 2); go(L, L.x - d * 8, 0.14, eJerk); yield 0.14;
      A.sink = false; A.hidden = false; A.x = A.px = edge(L.x + d * 22); A.y = -112; A.flip = d > 0; A.str = 0.2; pose(A, 'fall', 0); sfx('yank', 0.8, 0.6); cut(A, 'thrust', 0.12); lift(A, 0, 0.13, eIn); A.trail = 0.2; yield 0.12; A.airborne = false; A.y = 0; line(A.x, -110, L.x + d * 4, -6, 4, 0.15); blow(c, 'slam', 32, 0, -d); yield* settle(c, 0.38);
    });
    add('SS', 'marionettes', '6', 'x', 'h', 0, 240, function* (c, A, L, d) {      // wound up, and set at each other
      var k;
      yield* meet(c, 0.16); tink(c, 9, 0.8); fire(c);
      for (k = 0; k < 3; k++) { P.str = V.str = 0.3; play(P, 'tell_S', 0.03, 3, 3); play(V, 'tell_S', 0.03, 3, 3); go(P, P.x - d * 9, 0.05); go(V, V.x + d * 9, 0.05); sfx('tick', 1.2); yield beat3(k, 0.085); cut(P, 'strike', 0.05); cut(V, 'strike', 0.05); go(P, P.x + d * 9, 0.05); go(V, V.x - d * 9, 0.05); yield 0.05; curCol = k & 1 ? c.cr : c.cp; arc(k & 1 ? V : P, 0, 24, 0); tink(c, 7 + k * 3, k === 2 ? 1.3 : 0.3, -26 - k * 7); }
      P.str = V.str = 0; apart(c, 38, 0.38); yield 0.3;
    });
    add('SS', 'tangle', '6', 'x', '', 0, 260, function* (c, A, L, d) {            // hauled into the air, swung, and let go
      var m = (P.x + V.x) / 2;
      tug(P, 34); tug(V, 34); lift(P, -40, 0.18); lift(V, -40, 0.18); go(P, P.x - d * 10, 0.18); go(V, V.x + d * 10, 0.18); yield 0.18; cut(P, 'slash2', 0.12); cut(V, 'slash2', 0.12); P.trail = V.trail = 0.3; go(P, m - d * 19, 0.12, eIn); go(V, m + d * 19, 0.12, eIn); lift(P, -28, 0.12, eIn); lift(V, -28, 0.12, eIn); yield 0.12;
      tink(c, 18, 1.5); fire(c); yield 0.04; P.str = V.str = 0; play(P, 'fall'); play(V, 'fall'); hop(P, P.x - d * 28, 10, 0.26); hop(V, V.x + d * 28, 10, 0.26); P.land = V.land = 'land'; yield 0.27; if (c.rup) apart(c, 12, 0.2); yield 0.18;
    });
    add('GG', 'clockwork', '6', 'x', '', 0, 200, function* (c, A, L, d) {         // step, tick. Step, tick. Neither may blink
      var m = (P.x + V.x) / 2, k;
      for (k = 0; k < 3; k++) { P.str = V.str = 0.2; pose(P, k & 1 ? 'guard' : 'tell_G', k & 1 ? 1 : 2); pose(V, k & 1 ? 'guard' : 'tell_G', k & 1 ? 1 : 2); go(P, m - d * (32 - k * 6.5), 0.06); go(V, m + d * (32 - k * 6.5), 0.06); hop(P, P.mx1, 3, 0.07); hop(V, V.mx1, 3, 0.07); sfx('tick', 0.7 + k * 0.15); yield beat3(k, 0.115); }
      play(P, 'parry', 0.1); play(V, 'parry', 0.1); tink(c, 13, 1.2, -32); ring(m, -30, 40, 1, 0.24, 25, 3); fire(c); yield 0.05; apart(c, 34, 0.36); yield 0.3;
    });
    add('GG', 'coin', '6', 'x', 'h', 0, 220, function* (c, A, L, d) {             // a coin goes up between them. They both hit it
      var m = (P.x + V.x) / 2, q;
      play(P, 'tell_G', 0.14, 0, 2); play(V, 'bow', 0.16, 0, 1); q = prop(1, 'coin', V.x - d * 10, -26, -d * Math.abs(V.x - m - d * 10) * 2.3, -210, 9); sfx('bet', 1.2, 0.8); go(P, m - d * 26, 0.4, eIO); go(V, m + d * 26, 0.4, eIO); yield 0.34;
      cut(P, 'parry', 0.09); cut(V, 'parry', 0.09); play(P, 'guard', 0.09, 0, 1); play(V, 'guard', 0.09, 0, 1); go(P, m - d * 17, 0.09, eIn); go(V, m + d * 17, 0.09, eIn); yield 0.09; q.x = m; q.y = -32; q.vx = 0; q.vy = -330; tink(c, 16, 1.3, -32); spark(m, -32, 8, -PI / 2, 0.6, 300, 22, 25); fire(c); yield 0.05; apart(c, 32, 0.36); yield 0.32;
    });
    add('FF', 'doors', '6', 'x', 'h', 0, 300, function* (c, A, L, d) {            // in at one door, out at the other
      var a = P.x, b = V.x, m = (a + b) / 2, k, s = d;
      cam.hold = m; for (k = 0; k < 3; k++) {
        P.sink = V.sink = true; play(P, 'fall'); play(V, 'fall'); lift(P, 56, 0.09, eIn); lift(V, 56, 0.09, eIn); sfx('clank', 1.2 + k * 0.1, 0.5); yield 0.09; s = -s; P.x = P.px = m - s * (34 - k * 6); V.x = V.px = m + s * (34 - k * 6); face(P); face(V); play(P, 'leap', 0.08, 1, 1); play(V, 'leap', 0.08, 1, 1); P.y = V.y = 50; lift(P, 0, 0.08, eOut); lift(V, 0, 0.08, eOut); puff(P.x, 0, false); puff(V.x, 0, false);
        if (k === 1) fire(c); yield 0.09; if (k < 2) { pose(P, 'thrust', 1); pose(V, 'thrust', 1); line(P.x, bl(P), V.x, bl(P), 2, 0.09, c.cp); sfx('whoosh_s', 1.3, 0.6); yield 0.05; }
      }
      P.sink = V.sink = false; P.y = V.y = 0; cam.hold = null; c.d = s; cut(P, 'parry', 0.04); cut(V, 'parry', 0.04); yield 0.04; tink(c, 14, 1.1); apart(c, 34, 0.36); yield 0.3;
    });
    add('FF', 'crossed', '6', 'x', '', 0, 280, function* (c, A, L, d) {           // each walks behind the other, and bows to nobody
      var a = P.x, b = V.x, m = (a + b) / 2;
      play(P, 'bow', 0.14, 0, 1); play(V, 'bow', 0.14, 0, 1); yield 0.13; P.trail = V.trail = 0.3; play(P, 'spin', 0.24); play(V, 'spin', 0.24); P.str = V.str = 0.3; go(P, b + d * 4, 0.26, eIO); go(V, a - d * 4, 0.26, eIO); hop(P, b + d * 4, 16, 0.26); hop(V, a - d * 4, 4, 0.26); yield 0.13;
      line(m - 26, -38, m + 26, -18, 3, 0.14, c.cp); line(m - 26, -18, m + 26, -38, 3, 0.14, c.cr); tink(c, 13, 1); fire(c); yield 0.15; c.d = -d; P.flip = d < 0; V.flip = d > 0; play(P, 'bow', 0.16, 0, 2); play(V, 'bow', 0.16, 0, 2); yield 0.16; if (c.rup) apart(c, 12, 0.2); face(P); face(V); play(P, 'land', 0.12); play(V, 'land', 0.12); yield 0.16;
    });

    // ================================================================ 7. THE LATE MIRROR: everything happens twice
    function echo(q, a, x, flip, clip, t) { q.who = a.who; q.x = q.px = x; q.y = a.y; q.hidden = false; q.pale = a === P ? 9 : 19; halt(q); play(q, clip || a.clip, t); q.flip = flip; q.free = true; }
    function shatter(q, d) { if (q.hidden) return; burst('shard', q.x, q.y - 24, 14, d > 0 ? 0 : PI, 3, 1.3); spark(q.x, q.y - 24, 8, -PI / 2, 5, 170, 28, 9); sfx('glass_storm', 1.6, 0.3); q.hidden = true; }
    add('S', 'twice', '7', 'x', '', 0, 200, function* (c, A, L, d) {              // the cut; and, late, the cut
      play(A, 'tell_S', 0.12, 1, 3); play(L, 'feint', 0.26, 0, 4); go(L, A.x + d * 40, 0.22, eIn); pane(L.x + d * 26, 0.7); yield 0.15; cut(A, 'strike', 0.09); go(A, A.x + d * 9, 0.09); yield 0.09; arc(A, 0, 31, 1); blow(c, 'skid', 14);
      echo(X, A, L.mx1 + d * 44, d > 0, 'tell_S', 0.1); X.x = X.px = L.mx1 + d * 44; sfx('mind', 1.2, 0.5); yield 0.12; cut(X, 'strike', 0.08); go(X, L.x + d * 26, 0.08, eIn); yield 0.08; curCol = 28; arc(X, 0, 33, 1); L.white = 25; L.hurt = 0.1; hold(0.06); sfx('hit', 1.3, 0.7); spark(L.x, -24, 10, d > 0 ? PI : 0, 1.4, 240, 28, 9); play(L, 'hit', 0.3, 1, 2); L.flip = d < 0; go(L, L.x - d * 10, 0.3); play(A, 'land', 0.16); A.skid = 0.2; go(A, A.x - d * 38, 0.26, eOut); if (c.fatal) play(L, 'kneel', 0.3); yield 0.12; shatter(X, d); yield* settle(c, 0.2);
    });
    add('S', 'throughglass', '7', 'x', 'h', 0, 260, function* (c, A, L, d) {      // you ran him through. It was only where he had been
      var x0 = A.x;
      pane(x0, 0.6); echo(X, A, x0, A.flip, 'tell_S', 0.2); vanish(A); play(L, 'thrust', 0.3); L.trail = 0.2; go(L, x0 + d * 24, 0.2, eIn); yield 0.2; pose(L, 'thrust', 1); shatter(X, -d); hold(0.05); kick(-d * 3, 0); yield 0.12;
      A.hidden = false; A.x = A.px = edge(L.x + d * 52); A.flip = d > 0; pane(A.x, 0.4); cut(A, 'strike', 0.11); A.trail = 0.16; go(A, L.x + d * HIT, 0.11, eIn); yield 0.05; L.flip = d < 0; yield 0.06; arc(A, 0, 34, 1); blow(c, 'launch', 50, 18, -d); yield* settle(c, 0.34);
    });
    add('G', 'pincer', '7', 'x', 'h', 0, 200, function* (c, A, L, d) {            // turned here; answered from there
      yield* rush(c, A, L, d, 0.18); play(A, 'parry', 0.14); tink(c, 13, 1); pane(L.x + d * 30, 0.6); play(L, 'stagger', 0.2, 0, 2); go(L, L.x + d * 6, 0.12); echo(X, A, L.x + d * 38, d > 0, 'parry', 0.12); yield 0.14;
      cut(A, 'thrust', 0.08); cut(X, 'thrust', 0.08); go(A, L.mx1 - d * 26, 0.08, eIn); go(X, L.mx1 + d * 26, 0.08, eIn); yield 0.08; line(A.x, bl(A), L.x + d * 20, bl(A), 3, 0.14); line(X.x, bl(X) - 6, L.x - d * 20, bl(X) - 6, 3, 0.14, 28); blow(c, 'drop', 8); if (!c.fatal) play(L, 'stagger', 0.3, 0, 3); yield 0.16; shatter(X, d); if (!c.fatal) skidBack(L, d, 36, 0.32); yield* settle(c, 0.24);
    });
    add('G', 'wrongglass', '7', 'x', '', 0, 240, function* (c, A, L, d) {         // the blade goes into the pane, and stays there
      var x0 = A.x;
      pane(x0 + d * 8, 0.7); cut(L, 'strike', 0.2); L.trail = 0.2; go(L, x0 + d * CLD, 0.2, eIn); play(A, 'guard', 0.12, 0, 1); yield 0.12; echo(X, A, x0, A.flip, 'guard', 0.2); blink(A, x0 - d * 22); play(A, 'tell_G', 0.1, 1, 3); yield 0.08; arc(L, 0, 27, 0); shatter(X, d); tink(c, 8, 0.7); play(L, 'stagger', 0.24, 0, 2); go(L, L.x - d * 6, 0.1); yield 0.13;
      cut(A, 'thrust', 0.09); A.trail = 0.14; go(A, L.x - d * 26, 0.09, eIn); yield 0.09; burst('shard', A.x + d * 14, -26, 8, d > 0 ? 0 : PI, 0.8, 1.6); line(A.x - d * 10, bl(A), L.x + d * 26, bl(A), 3, 0.14); blow(c, 'launch', 48, 14); yield* settle(c, 0.34);
    });
    add('F', 'wrongside', '7', 'x', '', 0, 240, function* (c, A, L, d) {          // he guards against the reflection
      brace(L, 0.14); pane(L.x + d * 48, 0.7); play(A, 'tell_F', 0.14, 1, 3); echo(X, A, L.x + d * 50, d > 0, 'tell_F', 0.14); sfx('mind', 1.4, 0.4); yield 0.13; play(X, 'dash'); X.trail = 0.2; go(X, L.x + d * 24, 0.14, eIn); L.flip = d < 0; yield 0.13; play(L, 'parry', 0.12); spark(L.x + d * 16, -28, 6, 0, 6, 150, 28, 9); shatter(X, d); yield 0.05;
      dashTo(A, L.x - d * 36, 0.09, eIn); yield 0.07; cut(A, 'thrust', 0.06); go(A, L.x - d * 25, 0.06, eIn); yield 0.06; line(A.x, bl(A), L.x + d * 30, bl(A), 3, 0.14); blow(c, 'skid', 52); yield* settle(c, 0.34);
    });
    add('F', 'procession', '7', 'x', 'h', 0, 300, function* (c, A, L, d) {        // three of him pass. One of them was him
      var k, q;
      brace(L, 0.14); play(A, 'tell_F', 0.1, 1, 3); yield 0.08; vanish(A); darkT = 0.4;
      for (k = 0; k < 3; k++) { q = k === 1 ? Y : X; if (k < 2) { pane(L.x - d * 62, 0.3); echo(q, A, L.x - d * 62, d < 0, 'dash'); q.trail = 0.3; go(q, L.x + d * 56, 0.2, eLin); sfx('whoosh_f', 0.9 + k * 0.15, 0.6); yield 0.09; play(L, 'parry', 0.1); L.flip = k ? d > 0 : d < 0; spark(L.x, -26, 5, -PI / 2, 3, 160, 28, 9); yield 0.05; } }
      A.hidden = false; A.x = A.px = L.x - d * 56; A.flip = d < 0; cut(A, 'slash2', 0.09); A.trail = 0.2; go(A, L.x + d * 34, 0.15, eOut); yield 0.09; darkT = 0; line(L.x - d * 50, -20, L.x + d * 50, -28, 4, 0.16); X.hidden = Y.hidden = true; blow(c, 'launch', 26, 20, -d); yield 0.14; face(A); yield* settle(c, 0.24);
    });
    add('SS', 'again', '7', 'x', 'h', 0, 260, function* (c, A, L, d) {            // they cross; behind them, late, they cross
      var m = (P.x + V.x) / 2, k;
      yield* meet(c, 0.17); tink(c, 13, 1.1); fire(c); pane(m, 0.5);
      for (k = 0; k < 2; k++) { yield 0.06; echo(X, P, P.x, P.flip, 'strike'); echo(Y, V, V.x, V.flip, 'strike'); cut(X, 'strike', 0.08); cut(Y, 'strike', 0.08); go(X, X.x + d * 5, 0.08); go(Y, Y.x - d * 5, 0.08); play(P, 'tell_S', 0.08, 1, 3); play(V, 'tell_S', 0.08, 1, 3); go(P, P.x - d * 12, 0.09); go(V, V.x + d * 12, 0.09); yield 0.08; curCol = 28; spark(m, -34, 6, -PI / 2, 4, 170, 28, 9); ring(m, -30, 22, 1, 0.2, 28, 2); sfx('clang', 1.7, 0.35); shatter(X, -d); shatter(Y, d); cut(P, 'slash2', 0.07); cut(V, 'slash2', 0.07); go(P, P.x + d * 14, 0.07, eIn); go(V, V.x - d * 14, 0.07, eIn); yield 0.07; curCol = k ? c.cp : c.cr; arc(k ? P : V, 1, 24, 0); tink(c, 10, k ? 1.4 : 0.4, -24 - k * 9); }
      apart(c, 38, 0.38); yield 0.3;
    });
    add('SS', 'onepane', '7', 'x', '', 0, 260, function* (c, A, L, d) {           // a sheet of glass between two swords
      var m = (P.x + V.x) / 2;
      pane(m, 0.34); play(P, 'tell_S', 0.18, 0, 3); play(V, 'tell_S', 0.18, 0, 3); go(P, m - d * 46, 0.18); go(V, m + d * 46, 0.18); yield 0.19; cut(P, 'slash2', 0.11); cut(V, 'slash2', 0.11); P.trail = V.trail = 0.16; go(P, m - d * CLD / 2, 0.11, eIn); go(V, m + d * CLD / 2, 0.11, eIn); yield 0.11;
      burst('shard', m, -30, 34, -PI / 2, 6, 1.8); burst('shard', m, -14, 14, -PI / 2, 6, 1.1); sfx('glass_storm', 1.2, 0.8); impact(1, 1, 9, 28); tink(c, 18, 1.5); fire(c); yield 0.06; apart(c, 42, 0.42); yield 0.34;
    });
    add('GG', 'breath', '7', 'x', '', 0, 240, function* (c, A, L, d) {            // blade laid flat to the glass, on both sides of it
      var m = (P.x + V.x) / 2;
      pane(m, 0.62); play(P, 'guard', 0.24, 0, 1); play(V, 'guard', 0.24, 0, 1); go(P, m - d * 17, 0.24, eIO); go(V, m + d * 17, 0.24, eIO); yield 0.24; sfx('crack', 0.8); spark(m, -30, 4, -PI / 2, 5, 90, 28, 9); fire(c); go(P, P.x + d * 3, 0.2, eIn); go(V, V.x - d * 3, 0.2, eIn); kick(1, 0); yield 0.09; sfx('crack', 1.2); spark(m, -20, 6, -PI / 2, 5, 120, 28, 9); kick(-2, 0); yield 0.1;
      burst('shard', m, -28, 26, -PI / 2, 6, 1.5); play(P, 'parry', 0.1); play(V, 'parry', 0.1); tink(c, 12, 1.3, -28); sfx('glass_storm', 1.3, 0.6); yield 0.05; apart(c, 34, 0.36); yield 0.3;
    });
    add('GG', 'latetaps', '7', 'x', 'h', 0, 220, function* (c, A, L, d) {         // every knock is answered twice
      var m = (P.x + V.x) / 2, k;
      play(P, 'guard', 0.14, 0, 1); play(V, 'guard', 0.14, 0, 1); go(P, m - d * 19, 0.15, eIO); go(V, m + d * 19, 0.15, eIO); yield 0.15;
      for (k = 0; k < 3; k++) { play(P, 'parry', 0.12); play(V, 'parry', 0.12); tink(c, 6 + k * 3, k === 2 ? 1.2 : 0.2, -40 + k * 9); if (!k) fire(c); go(P, P.x + (k & 1 ? -6 : 6), 0.07); go(V, V.x + (k & 1 ? -6 : 6), 0.07); if (k < 2) { yield 0.08; echo(X, P, P.x - d * 13, P.flip, 'parry', 0.12); echo(Y, V, V.x + d * 13, V.flip, 'parry', 0.12); spark(m - d * 32, -30, 3, -PI / 2, 5, 120, 28, 9); spark(m + d * 32, -30, 3, -PI / 2, 5, 120, 28, 9); sfx('parry', 1.7, 0.35); yield 0.07; X.hidden = Y.hidden = true; } }
      yield 0.04; apart(c, 34, 0.36); yield 0.3;
    });
    add('FF', 'traded', '7', 'x', '', 0, 300, function* (c, A, L, d) {            // each steps into the glass, and out of the other's
      var a = P.x, b = V.x, m = (a + b) / 2;
      pane(a - d * 4, 0.3); pane(b + d * 4, 0.3); play(P, 'tell_F', 0.1, 1, 3); play(V, 'tell_F', 0.1, 1, 3); go(P, a - d * 8, 0.12); go(V, b + d * 8, 0.12); yield 0.12; cam.hold = m; echo(X, P, a, P.flip, 'idle'); echo(Y, V, b, V.flip, 'idle'); vanish(P); vanish(V); sfx('mind', 0.9, 0.5); yield 0.14; fire(c); go(X, m - d * 12, 0.12, eIn); go(Y, m + d * 12, 0.12, eIn); play(X, 'dash'); play(Y, 'dash'); yield 0.12; shatter(X, -d); shatter(Y, d); ring(m, -26, 30, 1, 0.22, 28, 3); yield 0.05;
      cam.hold = null; P.hidden = V.hidden = false; P.x = P.px = b; V.x = V.px = a; pane(a, 0.3); pane(b, 0.3); c.d = -d; face(P); face(V); cut(P, 'thrust', 0.08); cut(V, 'thrust', 0.08); go(P, m + d * 26, 0.09, eIn); go(V, m - d * 26, 0.09, eIn); yield 0.09; tink(c, 13, 1); apart(c, 26, 0.32); yield 0.28;
    });
    add('FF', 'whoisit', '7', 'x', 'h', 0, 300, function* (c, A, L, d) {          // four in the glass, and no telling
      var m = (P.x + V.x) / 2, k, s = d;
      play(P, 'dash'); play(V, 'dash'); yield 0.05; cam.hold = m; vanish(P); vanish(V); darkT = 0.35;
      for (k = 0; k < 3; k++) { s = -s; pane(m - s * 44, 0.16); pane(m + s * 44, 0.16); echo(X, P, m - s * 44, s < 0, k & 1 ? 'thrust' : 'slash2', 0.12); echo(Y, V, m + s * 44, s > 0, k & 1 ? 'thrust' : 'slash2', 0.12); go(X, m - s * 10, 0.12, eIn); go(Y, m + s * 10, 0.12, eIn); yield 0.12; spark(m, -26 - k * 6, 9, -PI / 2, 5, 210, 28, 9); line(m - 24, -30 + k * 5, m + 24, -22 - k * 6, 3, 0.1, 28); sfx('clash_s', 0.9 + k * 0.2, 0.6); if (k === 1) fire(c); X.hidden = Y.hidden = true; hold(0.02); yield 0.02; }
      darkT = 0; cam.hold = null; P.hidden = V.hidden = false; P.x = P.px = m - s * 20; V.x = V.px = m + s * 20; c.d = s; cut(P, 'strike', 0.03); cut(V, 'strike', 0.03); face(P); face(V); yield 0.03; tink(c, 16, 1.3); apart(c, 34, 0.38); yield 0.3;
    });

    // ================================================================ where there is something to put a foot on
    add('S', 'offthewall', '1567', 'x', 'w', 0, 260, function* (c, A, L, d) {     // to the stone, up it, and back over
      var w = nearWall(A), s = sgn(w - A.x), x1 = L.x - d * 12;
      dashTo(A, w - s * 7, 0.14, eIn); play(L, 'dash'); go(L, L.x + (A.x - L.x) * 0.3, 0.4, eIO); yield 0.09; play(A, 'leap', 0.1); lift(A, -36, 0.1); yield 0.09; pose(A, 'land', 0); puffAt(w, -30, s); sfx('step', 1.3); kick(s * 3, 0); yield 0.05;
      play(A, 'air'); A.trail = 0.4; x1 = L.mx1 + s * 24; face(A, x1); hop(A, x1, 26, 0.24, 0); yield 0.14; cut(A, 'strike', 0.09); yield 0.09; face(A); slash(A.x - s * 6, -32, 33, s < 0 ? 0.5 : PI - 0.5, -s, 9, 1, 1); blow(c, 'slam', 36, 0, -s); yield* settle(c, 0.36);
    });
    add('F', 'wallflip', '1567', 'x', 'w', 0, 260, function* (c, A, L, d) {       // up the wall, over his guard, down behind it
      var w = nearWall(A), s = sgn(w - A.x);
      brace(L, 0.2); dashTo(A, w - s * 7, 0.13, eIn); yield 0.1; play(A, 'leap', 0.08); lift(A, -44, 0.1); yield 0.09; puffAt(w, -38, s); sfx('step', 1.4); kick(s * 3, 0); play(A, 'spin', 0.24); A.trail = 0.4; go(A, L.x - s * 28, 0.26, eLin); hop(A, L.x - s * 28, 34, 0.27); A.my0 = -44; sfx('whoosh_f', 0.9); yield 0.2; A.flip = s < 0; cut(A, 'slash2', 0.07); yield 0.07; face(A); arc(A, 0, 32, 1); blow(c, 'skid', 48, 0, s); A.land = ''; yield* settle(c, 0.36);
    });
    function puffAt(x, y, s) { var k; for (k = 0; k < 2; k++) puff(x, -s * 40, true, y + k * 8); spark(x, y, 6, s > 0 ? PI : 0, 1.6, 140, 12, 8); }
    function nearWall(a) { var L = arena ? walls : WALLS[st.act] || walls, k, b = null; for (k = 0; k < 2; k++) if (L[k] !== null && L[k] !== undefined && Math.abs(L[k] - a.x) < 96 && (b === null || Math.abs(L[k] - a.x) < Math.abs(b - a.x))) b = L[k]; return b; }

    // ================================================================ two more meetings, for the older rooms
    add('GG', 'bind', '123', 'x', 'h', 0, 200, function* (c, A, L, d) {          // guard to guard, and a slow argument about the floor
      var k, m = (P.x + V.x) / 2;
      play(P, 'guard', 0.13, 0, 1); play(V, 'guard', 0.13, 0, 1); P.trail = V.trail = 0.16; go(P, m - d * 14, 0.14, eIn); go(V, m + d * 14, 0.14, eIn); yield 0.14; tink(c, 14, 1.2, -30); ring(m, 0, 44, 0.24, 0.3, WET ? 28 : 11, 4); puff(m - 12, -70, true); puff(m + 12, 70, true); fire(c); play(P, 'lock'); play(V, 'lock'); cam.zf = 1.9;
      for (k = 0; k < 3; k++) { m = (k & 1 ? -1 : 1) * (6 + k * 5); P.skid = V.skid = 0.12; go(P, P.x + m, beat3(k, 0.085), eIO); go(V, V.x + m, beat3(k, 0.085), eIO); spark((P.x + V.x) / 2, -34, 5, m > 0 ? -0.8 : PI + 0.8, 1, 190, 23, 28); if (k & 1) sfx('clash_g', 0.8 + k * 0.1, 0.6); yield beat3(k, 0.09); }
      cam.zf = 0; play(P, 'parry', 0.1); play(V, 'parry', 0.1); tink(c, 14, 1.2, -30); scar((P.x + V.x) / 2 - 12, 24, 1); yield 0.03; apart(c, 36, 0.38); yield 0.3;
    });
    add('FF', 'needles', '123', 'x', 'h', 0, 240, function* (c, A, L, d) {       // three points, three throats, three turns of the head
      var k, m = (P.x + V.x) / 2, s = d;
      play(P, 'tell_F', 0.1, 1, 3); play(V, 'tell_F', 0.1, 1, 3); yield 0.09;
      for (k = 0; k < 3; k++) {
        cut(P, 'thrust', 0.07); cut(V, 'thrust', 0.07); P.trail = V.trail = 0.15; go(P, m - s * 13, 0.07, eIn); go(V, m + s * 13, 0.07, eIn); yield 0.07; line(m - s * 38, -30 + k * 3, m + s * 38, -30 + k * 3, 2, 0.13, c.cp); line(m + s * 38, -20 - k * 2, m - s * 38, -20 - k * 2, 2, 0.13, c.cr); spark(m, -26, 6, -PI / 2, 4, 200); sfx('clash_s', 1.1 + k * 0.18, 0.7); hold(k === 2 ? 0.09 : 0.03); if (!k) fire(c);
        if (k === 2) break; play(P, 'dash'); play(V, 'dash'); go(P, m + s * 30, 0.09, eOut); go(V, m - s * 30, 0.09, eOut); yield 0.09; s = -s; face(P, m); face(V, m);
      }
      c.d = s; yield 0.03; if (c.rup) apart(c, 28, 0.32); else { play(P, 'leap', 0.1); play(V, 'leap', 0.1); P.trail = V.trail = 0.2; hop(P, P.x - s * 30, 14, 0.24); hop(V, V.x + s * 30, 14, 0.24); P.land = V.land = 'land'; } yield 0.34;
    });

    // ================================================================ the last fight's own: the whole floor of the place, and the six blades
    // The way into a plain blow of the seventh fight: two to four of these, never the same twice running, so that no turn is one cut long.
    // Each leaves both on the floor, face to face, about as far apart as it found them. A comes in, L has the answer.
    var BEAT = [
      function* (A, L, g) {                    // under the cut, and back over it
        cut(A, 'spin', 0.13); A.trail = 0.16; go(A, L.x - g * 30, 0.13, eIn); yield 0.07; play(L, 'slide', 0.16); go(L, A.mx1 - g * 26, 0.18, eLin); yield 0.13; A.flip = g > 0; L.flip = g < 0; cut(L, 'slash2', 0.07); yield 0.06; play(A, 'parry', 0.1); arc(L, 1, 24, 0);
      },
      function* (A, L, g) {                    // kicked off his feet, down on one hand, up again
        cut(A, 'thrust', 0.1); go(A, L.x - g * CLD, 0.1, eIn); play(L, 'sway', 0.14); yield 0.12; cut(L, 'kick', 0.08); yield 0.07; play(A, 'tumble', 0.26); hop(A, A.x - g * 30, 16, 0.26); puff(A.x, -g * 60, true); sfx('parry', 0.6); yield 0.24; play(A, 'land', 0.1); go(L, L.x - g * 14, 0.12, eIn); cut(L, 'strike', 0.1); yield 0.1; play(A, 'guard', 0.08, 0, 1);
      },
      function* (A, L, g) {                    // three cuts in one breath, each one step nearer
        for (var k = 0; k < 3; k++) { cut(A, ['slash2', 'strike', 'spincut'][k], 0.085); go(A, L.x - g * (CLD - k * 2), 0.085, eIn); play(L, k & 1 ? 'parry' : 'guard', 0.08, 0, 1); yield 0.085; arc(A, k & 1, 22 + k * 3, 0); if (k < 2) tink(null, 6 + k * 2, 0.4 + k * 0.1, -20 - k * 9); go(L, L.x + g * 9, 0.08); L.skid = 0.08; yield 0.045; }
      },
      function* (A, L, g) {                    // over his head, and the blade comes down behind it
        play(A, 'leap', 0.08); A.trail = 0.3; hop(A, L.x + g * 34, 50, 0.32); puff(A.x, -g * 50, true); yield 0.15; cut(A, 'aerial', 0.08); yield 0.05; play(L, 'deflect', 0.12); tink(null, 7, 0.5, -46); yield 0.13; A.y = 0; A.airborne = false; play(A, 'land', 0.08); face(A); face(L); cut(L, 'slash2', 0.07); go(L, A.x - g * CLD, 0.08, eIn); yield 0.08; play(A, 'guard', 0.06, 0, 1);
      },
      function* (A, L, g) {                    // locked, a turn about each other, and thrown apart
        cut(A, 'strike', 0.09); cut(L, 'strike', 0.09); go(A, L.x - g * CLD, 0.09, eIn); yield 0.09; tink(null, 8, 0.6, -28); play(A, 'lock', 0.1); play(L, 'lock', 0.1); yield 0.1; var a = A.x, b = L.x; go(A, b, 0.2, eIO); go(L, a, 0.2, eIO); yield 0.1; A.flip = !A.flip; L.flip = !L.flip; yield 0.1; cut(A, 'spincut', 0.07); cut(L, 'slash2', 0.07); yield 0.06;
      }
    ], beatLast = -1;
    function* phrase(c) {
      var n = clamp(Math.round(2 + (st.opts.k || 0) * 1.4 + Math.random() * 0.8), 2, 4), k, i, A = Math.random() < 0.5 ? P : V, L, g;
      for (k = 0; k < n; k++) {
        i = Math.floor(Math.random() * BEAT.length); if (i === beatLast) i = (i + 1) % BEAT.length; beatLast = i; L = foe(A); face(P); face(V); g = sgn(L.x - A.x); if (Math.abs(L.x - A.x) > 84) { play(A, 'dash', 0.1); A.trail = 0.12; go(A, L.x - g * 58, 0.12, eIn); yield 0.11; }
        yield* BEAT[i](A, L, g);
        P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; if (Math.abs(P.x - V.x) < 26) go(L, L.x + sgn(L.x - A.x || 1) * 24, 0.05); curCol = A === P ? c.cp : c.cr;
        tink(c, 9 + k * 2, 0.6 + k * 0.12, -22 - k * 6); g = sgn(L.x - A.x); go(A, A.x - g * 10, 0.11); go(L, L.x + g * 12, 0.11); A.skid = L.skid = 0.12; yield 0.13; if (Math.random() < 0.7) A = L;      // whoever answered well comes next
      }
      face(P); face(V); curCol = c.W === P ? c.cp : c.cr; c.d = sgn(c.L.x - c.W.x); play(P, 'idle', 0.1); play(V, 'idle', 0.1); yield 0.1;
    }
    function space(d) { return d > 0 ? WR - 40 - Math.max(P.x, V.x) : Math.min(P.x, V.x) - WL - 40; }
    add('S', 'rain', '1234567', 'r', 'hb', 0, 300, function* (c, A, L, d) {       // they go up; they come down where you were
      var k, x;
      play(A, 'tell_S', 0.18, 0, 3); go(A, A.x - d * 20, 0.2); for (k = 0; k < 6; k++) toss(k, A.x + d * (4 + k * 13), -92 - (k & 1) * 12, 0.13, k * 0.012, PI / 2); sfx('whoosh_f', 0.6); play(L, 'tell_F', 0.14, 1, 3); yield 0.17;
      play(L, 'dash'); face(L); L.trail = 0.5; go(L, A.x + d * 46, 0.36, eLin); L.skid = 0.4;
      for (k = 5; k >= 0; k--) { x = L.x + d * 13; wh.bl[k].x = x + d * 10; wh.bl[k].y = -104; toss(k, x, -13, 0.055, 0, PI / 2 + d * 0.16); line(x + d * 9, -100, x, -8, 1, 0.1, 18, 19); if (k === 3) { L.airborne = true; hop(L, A.x + d * 46, 16, 0.21); } yield 0.055; }
      L.y = Math.min(0, L.y); play(L, 'thrust', 0.1); cut(A, 'strike', 0.07); go(A, L.mx1 - d * HIT, 0.07, eIn); A.trail = 0.1; yield 0.07; L.airborne = false; L.y = 0; arc(A, 0, 36, 1); blow(c, 'launch', 56, 22); recall(0.26, 0.025); yield* settle(c, 0.36);
    });
    add('S', 'gauntlet', '1234567', 'p', 'hb', 0, 300, function* (c, A, L, d) {   // he throws all he has. You come through it
      var k, n = 5, x1;
      play(L, 'spin', 0.18); go(L, L.x + d * 26, 0.18, eOut); play(A, 'tell_S', 0.12, 1, 3); go(A, A.x - d * 8, 0.12); yield 0.12; x1 = L.mx1 - d * (HIT + 8);
      A.trail = 0.6; go(A, x1, 0.1 + n * 0.078, eLin); play(A, 'dash');
      for (k = 0; k < n; k++) {
        toss(k, A.x + d * 24, -22 - (k % 3) * 9, 0.05); play(L, k & 1 ? 'thrust' : 'feint', 0.1, 2, 3); yield 0.05; cut(A, k & 1 ? 'strike' : 'slash2', 0.01); A.trail = 0.3; yield 0.012;
        curCol = c.cp; arc(A, k & 1, 24, 0); spark(wh.bl[k].x, wh.bl[k].y, 8, k & 1 ? -PI / 2 : -PI / 2 - d, 2.4, 230, 23, 21); sfx('parry', 0.9 + k * 0.09, 0.8); hold(0.016); kick(0, k & 1 ? 2 : -2); loosen(k, -d * rnd(20, 90) * (k & 1 ? 1 : -1), -rnd(210, 300), (k & 1 ? 1 : -1) * 21); yield 0.016;
      }
      yield 0.03; cut(A, 'strike', 0.08); go(A, L.x - d * HIT, 0.08, eIn); play(L, 'guard', 0.08, 0, 0); yield 0.08; arc(A, 0, 36, 1); blow(c, 'launch', 62, 26); yield* settle(c, 0.3); recall(0.24, 0.03);
    });
    add('G', 'disc', '1234567', 'r', 'hb', 0, 160, function* (c, A, L, d) {       // the wheel comes round to the front, and it is a shield
      var k;
      cut(L, 'strike', 0.18); L.trail = 0.18; go(L, A.x + d * (CLD + 6), 0.18, eIn); play(A, 'guard', 0.18, 0, 1); wh.gx = d * 24; wh.gy = 8; wh.spin = d * 21; sfx('whoosh_f', 0.5); yield 0.18;
      for (k = 0; k < 2; k++) { arc(L, k, 26, 0); tink(c, 11, 0.8 + k * 0.4, -26 - k * 10); go(A, A.x - d * 5, 0.08); wh.spin *= 1.3; if (k) break; yield 0.05; cut(L, 'slash2', 0.09); go(L, L.x - d * 5, 0.09); yield 0.09; }
      yield 0.07; wh.spin = 0; for (k = 0; k < 6; k++) { var q = spokeA(k); toss(k, wh.x + Math.cos(q) * 58, wh.y + Math.sin(q) * 46, 0.09, 0, q); } ring(wh.x, wh.y, 62, 1, 0.22, 23, 4); sfx('clash_g', 0.7); play(L, 'stagger', 0.14, 0, 2); go(L, L.x + d * 9, 0.1); yield 0.08;
      wh.gx = wh.gy = 0; cut(A, 'thrust', 0.08); A.trail = 0.12; go(A, L.mx1 - d * 25, 0.08, eIn); yield 0.08; line(A.x - d * 10, bl(A), L.x + d * 34, bl(A), 4, 0.15); blow(c, 'launch', 60, 18); recall(0.22, 0.02); yield* settle(c, 0.36);
    });
    add('F', 'six', '1234567', 'r', 'hb', 0, 300, function* (c, A, L, d) {        // a guard has one front. There are six of them
      var k, q;
      brace(L, 0.16); play(A, 'tell_F', 0.16, 0, 3); go(A, A.x - d * 12, 0.16); for (k = 0; k < 6; k++) { q = PI + k * PI / 5; toss(k, L.x + Math.cos(q) * 52, -17 + Math.sin(q) * 46, 0.17, k * 0.014, q + PI); } cam.zf = 1.25; yield 0.17; darkT = 0.45; L.flip = !L.flip; sfx('tick', 1.3); yield 0.07; L.flip = !L.flip; sfx('tick', 1.5); yield 0.06;
      play(L, 'parry', 0.1); for (k = 0; k < 6; k++) { q = [0, 5, 2, 3, 1, 4][k]; toss(q, L.x + (q - 2.5) * 5, -20 - (q % 3) * 6, 0.05, k * 0.018); line(wh.bl[q].x, wh.bl[q].y, L.x, -24, 2, 0.12, EDGE[KIND[wh.spokes[q]] || 0][1]); } dashTo(A, L.x - d * 26, 0.14, eIn); cut(A, 'thrust', 0.14); yield 0.14;
      darkT = 0; cam.zf = 0; line(A.x, bl(A), L.x + d * 36, bl(A), 4, 0.15); blow(c, 'launch', 44, 30); for (k = 0; k < 6; k++) loosen(k, Math.cos(wh.bl[k].a + PI) * 120, -rnd(150, 260), rnd(-14, 14)); yield 0.14; recall(0.28, 0.02); yield* settle(c, 0.24);
    });
    add('F', 'overthewheel', '1234567', 'p', 'b', 0, 220, function* (c, A, L, d) {      // his blades close on the place where you jumped from
      var k, x0;
      play(L, 'guard', 0.14, 0, 1); dashTo(A, L.x - d * 52, 0.12, eIn); yield 0.1; x0 = A.mx1; for (k = 0; k < 4; k++) toss(k, x0 + (k - 1.5) * 9, -13, 0.09, k * 0.012, PI / 2 + (k - 1.5) * 0.18); play(A, 'leap', 0.07); A.trail = 0.5; puff(x0, 0, true); hop(A, L.x + d * 30, 62, 0.34); sfx('whoosh_f', 0.8); yield 0.13;
      cut(A, 'spin', 0.12); yield 0.13; play(L, 'tell_G', 0.1, 1, 2); A.flip = d > 0; cut(A, 'strike', 0.07); yield 0.075; A.airborne = false; A.y = 0; slash(A.x - d * 6, -28, 33, d > 0 ? PI - 0.4 : 0.4, -d, 9, 1, 1); blow(c, 'skid', 58, 0, -d); recall(0.24, 0.03); yield* settle(c, 0.32);
    });
    add('S', 'joust', '123567', 'x', 'hz', 0, 300, function* (c, A, L, d) {       // a run-up, a pass, and the one that counts
      var m = (P.x + V.x) / 2;
      play(A, 'leap', 0.08, 1, 2); play(L, 'leap', 0.08, 1, 2); hop(A, m - d * 66, 12, 0.15); hop(L, m + d * 66, 12, 0.15); yield 0.15; cam.fast = 9;
      cut(A, 'slash2', 0.12); cut(L, 'thrust', 0.12); A.trail = L.trail = 0.5; go(A, m + d * 50, 0.21, eLin); go(L, m - d * 50, 0.21, eLin); yield 0.105; tink(c, 14, 1); line(m - 40, -30, m + 40, -20, 3, 0.13, c.cp); yield 0.1;
      A.flip = !A.flip; L.flip = !L.flip; play(A, 'land', 0.08); play(L, 'land', 0.08); A.skid = L.skid = 0.2; yield 0.075; cut(A, 'slash2', 0.09); play(L, 'thrust', 0.16, 0, 2); A.trail = L.trail = 0.3; go(L, m - d * 8, 0.09, eIn); go(A, m - d * 46, 0.17, eOut); yield 0.09;
      line(m + d * 56, -20, m - d * 62, -28, 5, 0.18); sfx('whoosh_s', 0.8); blow(c, 'launch', 34, 26, d); A.skid = 0.3; cam.fast = 6; yield 0.13; face(A); play(A, 'land', 0.14); yield* settle(c, 0.26);
    });
    add('G', 'giveground', '123567', 'x', 'hz', 0, 180, function* (c, A, L, d) {  // four steps back, four blades turned, and then no more steps
      var k, n = space(-d) > 110 ? 3 : 2;
      yield* rush(c, A, L, d, 0.15); cam.fast = 10;
      for (k = 0; k < n; k++) { play(A, 'parry', 0.09); tink(c, 6 + k * 3, 0.3 + k * 0.2, -20 - (k * 11) % 26); arc(L, k & 1, 24, 0); hop(A, A.x - d * 32, 7, 0.115); A.trail = L.trail = 0.13; yield 0.012; cut(L, k & 1 ? 'strike' : 'slash2', 0.1); go(L, L.x - d * 32, 0.1, eIn); yield 0.103; }
      play(A, 'lock'); A.y = 0; tink(c, 16, 1.4, -32); ring(A.x, 0, 56, 0.24, 0.3, 11, 4); puff(A.x - d * 8, -d * 90, true); scar(A.x - 14, 26, -d); yield 0.05; play(L, 'stagger', 0.16, 0, 2); go(L, L.x + d * 11, 0.1); cut(A, 'strike', 0.08); A.trail = 0.1; go(A, L.mx1 - d * HIT, 0.08, eIn); yield 0.08; arc(A, 0, 36, 1); cam.fast = 6; blow(c, 'launch', 66, 24); yield* settle(c, 0.34);
    });
    add('F', 'slipstream', '123567', 'x', 'z', 0, 220, function* (c, A, L, d) {   // three steps, three sides; the guard turns twice
      var k, s = d;
      brace(L, 0.12); play(A, 'tell_F', 0.07, 1, 3); yield 0.05;
      for (k = 0; k < 2; k++) { play(A, 'leap', 0.06, 1, 2); A.trail = 0.3; hop(A, L.x + s * (36 - k * 4), k ? 10 : 34, 0.15); sfx('whoosh_f', 1 + k * 0.2, 0.7); yield 0.09; play(L, 'guard', 0.08, 0, 1); yield 0.06; L.flip = s < 0; face(A); if (!k) { cut(A, 'slash2', 0.04); yield 0.045; tink(c, 8, 0.4, -34); go(L, L.x - s * 5, 0.08); } s = -s; }
      A.y = 0; A.airborne = false; cut(A, 'thrust', 0.07); go(A, L.x + (A.x < L.x ? -25 : 25), 0.07, eIn); yield 0.07; k = sgn(L.x - A.x); line(A.x, bl(A), L.x + k * 32, bl(A) - 2, 3, 0.14); blow(c, 'skid', 56, 0, k); yield* settle(c, 0.32);
    });
    add('SS', 'running', '123567', 'x', 'hz', 0, 300, function* (c, A, L, d) {    // side by side, the length of the place, a blow every other stride
      var k, s = space(1) > space(-1) ? 1 : -1, w = 27, n = space(s) > 120 ? 3 : 2;
      yield* meet(c, 0.13); tink(c, 11, 0.9); fire(c); cam.fast = 11; yield 0.02;
      for (k = 0; k < n; k++) {
        play(P, 'dash'); play(V, 'dash'); P.flip = V.flip = s < 0; P.trail = V.trail = 0.25; hop(P, P.x + s * (44 - (d * s > 0 ? -4 : 4)), 5 + (k & 1) * 12, 0.15); hop(V, V.x + s * (44 - (d * s > 0 ? 4 : -4)), 5 + (k + 1 & 1) * 12, 0.15); yield 0.09; cut(P, k & 1 ? 'strike' : 'slash2', 0.055); cut(V, k & 1 ? 'slash2' : 'strike', 0.055); face(P); face(V); yield 0.06;
        curCol = c.cp; arc(P, k & 1, 23, 0); curCol = c.cr; arc(V, k + 1 & 1, 23, 0); tink(c, 9 + k * 3, k === n - 1 ? 1.4 : 0.4, -24 - k * 8); yield 0.012;
      }
      P.y = V.y = 0; cam.fast = 6; apart(c, 42, 0.38); yield 0.28;
    });
    add('GG', 'whirl', '123567', 'x', 'hz', 0, 240, function* (c, A, L, d) {      // hilt to hilt, and round, and round
      var k, s = d, m = (P.x + V.x) / 2, r = space(1) > space(-1) ? 1 : -1;
      play(P, 'guard', 0.12, 0, 1); play(V, 'guard', 0.12, 0, 1); P.trail = V.trail = 0.5; go(P, m - d * 16, 0.13, eIn); go(V, m + d * 16, 0.13, eIn); yield 0.13; tink(c, 11, 0.9, -30); fire(c); play(P, 'lock'); play(V, 'lock'); cam.zf = 1.5;
      for (k = 0; k < 3; k++) { s = -s; m += r * 13; go(P, m - s * 17, 0.11, eIO); go(V, m + s * 17, 0.11, eIO); hop(P, m - s * 17, k & 1 ? 9 : 0, 0.11); hop(V, m + s * 17, k & 1 ? 0 : 9, 0.11); P.trail = V.trail = 0.2; yield 0.055; face(P, m); face(V, m); spark(m, -34, 5, -PI / 2 - s, 1.2, 190, 23, 28); sfx('clash_g', 0.9 + k * 0.14, 0.45); yield 0.055; play(P, 'lock'); play(V, 'lock'); }
      cam.zf = 0; c.d = s; play(P, 'parry', 0.1); play(V, 'parry', 0.1); tink(c, 16, 1.3, -30); ring(m, 0, 46, 0.24, 0.3, 11, 4); yield 0.03; apart(c, 44, 0.38); yield 0.28;
    });
    add('FF', 'leapfrog', '123567', 'x', 'hz', 0, 300, function* (c, A, L, d) {   // over you; over him
      var k, hi_, lo_, e;
      for (k = 0; k < 2; k++) {
        hi_ = (k ? 1 : 0) ^ (d > 0 ? 0 : 1) ? V : P; lo_ = foe(hi_); e = sgn(lo_.x - hi_.x); play(hi_, 'leap', 0.07); puff(hi_.x, -e * 60, true); hi_.trail = 0.35; hop(hi_, lo_.x + e * 32, 52, 0.27); play(lo_, 'dash'); lo_.trail = 0.2; lo_.skid = 0.2; go(lo_, lo_.x - e * 26, 0.24, eIO); sfx('whoosh_f', 0.9 + k * 0.2); yield 0.08; cut(hi_, 'spin', 0.06); cut(lo_, 'slash2', 0.06); yield 0.06;
        spark((P.x + V.x) / 2, -46, 10, -PI / 2, 5, 210); sfx('clash_s', 1.1 + k * 0.2); hold(0.03); if (!k) fire(c); curCol = lo_ === P ? c.cp : c.cr; arc(lo_, 1, 25, 0); yield 0.13; face(P); face(V); hi_.y = 0; hi_.airborne = false; play(hi_, 'land', 0.06); yield k ? 0.02 : 0.03;
      }
      c.d = sgn(V.x - P.x); if (c.rup) apart(c, 20, 0.3); else { skidBack(P, -c.d, 14, 0.26); skidBack(V, c.d, 14, 0.26); } yield 0.24;
    });

    // ---------------------------------------------------------------- the choice of a phrase
    // Fits the act, the side, the distance and the weight of the beat, and prefers what has not been seen lately.
    var recent = '';
    // The last stage in the colour of what most of a run's endings were (R.Karma.trait): the place keeps its light and shade, whole tones only.
    function grade(g, h, k) { g.save(); g.globalCompositeOperation = 'color'; g.fillStyle = hex(GRADE[k]); g.fillRect(0, 0, W, h); g.restore(); }
    function akey(act) { return act === 8 ? '2' : act === 9 || act > 10 ? '1' : act === 10 ? '3' : '' + act; }                    // the three pure karma stages borrow phrases until they have their own
    function pure(v) { return st.act === 9 ? v.acts === 'M' : st.act === 10 && v.acts === 'D'; }      // soul7_merciful.js, soul7_deceitful.js
    function barred(v) { return (st.act === 9 || st.act === 10) && !pure(v); }                   // those two fights say nothing that another stage has said
    function own(v) { return !!arena && !!arena.tag && v.acts.indexOf(arena.tag) >= 0; }          // a phrase written for this room alone
    function candidates(cell, side, act) { var L = REP[cell], n = [], k; for (k = 0; k < L.length; k++) if ((act === 9 || act === 10 ? L[k].acts === (act === 9 ? 'M' : 'D') : L[k].acts.indexOf(akey(act)) >= 0 || own(L[k])) && (L[k].who === 'x' || L[k].who === side) && !L[k].wall && !(arena && (L[k].last || L[k].blades)) && !(L[k].blades && !wh.on)) n.push(L[k]); return n; }
    var CT = { S: 0, G: 0, F: 0, SS: 0, GG: 0, FF: 0 }, bladesAt = -9;
    function choose(cell, side, dist, o2) {
      var h = heat(), L = REP[cell], k, v, w, best = null, bw = -1, lastB = o2.beat === 2 || o2.last || o2.heavy || o2.fatal;
      for (k = 0; k < L.length; k++) {
        v = L[k];
        if ((v.last || v.blades) && (arena || v.blades && !wh.on)) continue;
        if (barred(v)) continue;
        if (!pure(v) && (v.acts.indexOf(akey(st.act)) < 0 && !own(v) && (arena || (MORE[v.id] || '').indexOf(akey(st.act)) < 0)) || (v.who !== 'x' && v.who !== side)) continue;
        if (v.wall && !nearWall(side === 'r' ? V : P)) continue;
        w = Math.random() + Math.min(2, (tick - v.used) * 0.16);
        if (v.id === recent || tick - v.used < 1) w -= 9;
        if (!arena) {                          // a pairing walks through everything it has before it says a thing again
          w += Math.min(3, (CT[cell] - v.cu) * 0.9); if (v.blades) w += 0.3 + h; if (v.heavy) w += h * 1.1; else if (v.quick) w -= h * 0.8;
          if (v.blades && tick - bladesAt < 3) w -= 2.5;
        }
        if (own(v)) w += 1.2; else if (v.acts.length < 2) w += 0.55; else if (v.acts.length < 4 && v.acts !== '123') w += 0.25;      // the act's own phrases
        if (dist < v.lo || dist > v.hi) w -= 1.2;
        if (lastB && v.heavy) w += 0.7; else if (o2.beat < 2 && o2.beat !== null && v.quick) w += 0.5;
        if (o2.beat !== null && o2.beat !== undefined && o2.beat < 2 && v.heavy) w -= 0.9;
        if (v.wall) w += 0.8;
        if (w > bw || !best) { bw = w; best = v; }
      }
      best.used = ++tick; best.cu = CT[cell]++; if (best.blades) bladesAt = tick; recent = best.id; st.last = cell + ':' + best.id;
      return best;
    }
    st.add = add; st.variants = REP; st.candidates = candidates;

    // A scene that breaks ends there and is written down: the blow still lands and the fight goes on.
    st.safe = function* (id, g) {
      try { yield* g; return true; } catch (e) { broken(id, e); return false; }
    };
    st.exchange = function* (res, x) {
      if (res && res.pm) { st.opts.last = res.pm; st.opts.blows = (st.opts.blows || 0) + 1; }      // the places of the seventh fight remember (ART7.md, the wrongness)
      x = x || {};
      var pm = x.pm || res.pm, rm = x.rm || res.rm, clash = res.clash || pm === rm, side = clash ? 'x' : res.winner, c, v, dmg, W1, k, n = 0, t0, hot;
      var heavy = !!(x.heavy || res.heavy || x.beat === 2);
      tense = Math.max(res.tensionBefore || 0, res.tensionAfter || 0); hot = arena ? 0 : heat();
      base = (st.act === 4 ? 0.8 : 1) * (1 + 0.16 * hot); reset(); ts(1); st.busy = true; t0 = E.time; hitT = -1;
      W1 = side === 'r' ? V : P; dmg = clash ? Math.max(res.dmgP || 0, res.dmgR || 0) : (side === 'r' ? res.dmgP : res.dmgR) || 0;
      c = { clash: clash, W: W1, L: foe(W1), d: sgn(foe(W1).x - W1.x), dmg: dmg, o: x, done: false, slow: false, fatal: !!(x.fatal || res.over) && !(res.over === 'p' && res.events.some(function (e) { return e.t === 'fell'; })), broke: !clash && !!res.guardBreak, quick: x.next !== undefined && x.next !== null && !x.last, rup: false,
        pow: clamp(0.35 + dmg * 0.17 + (heavy ? 0.35 : 0), 0.35, 1.7), cp: st.opts.swap ? 19 : 9, cr: V.who === 'rival2' ? 31 : st.act === 4 ? 28 : ashen(V) ? 12 : 19 };
      if (res.events) for (k = 0; k < res.events.length; k++) {
        if (res.events[k].t === 'rupture') c.rup = true;
        if (res.events[k].t === 'tilt') c.tilt = res.events[k].to; if (res.events[k].t === 'ink') c.ink = res.events[k]; if (res.events[k].t === 'fell') c.fell = res.events[k];
      }
      if (c.fatal) c.pow = Math.max(c.pow, 1.5);
      if (hd && R.Art.fx7) { c.cp = R.Art.fx7.move(pm, c.cp); c.cr = R.Art.fx7.move(rm, c.cr); }
      curCol = W1 === P ? c.cp : c.cr; st.top = W1 === P ? 'p' : 'r'; if (arena) c.nopeak = true; if (R.Art.hit7) R.Art.hit7.begin(c);
      if (P.y === 0) face(P); if (V.y === 0) face(V);
      v = x.scene ? { id: x.scene.id, key: clash ? pm + pm : side === 'p' ? pm : rm, fn: x.scene.fn } : x.force ? find(clash ? pm + pm : (side === 'p' ? pm : rm), x.force) : choose(clash ? pm + pm : (side === 'p' ? pm : rm), side, Math.abs(P.x - V.x), { beat: x.beat, last: x.last, heavy: heavy, fatal: c.fatal });
      if (!x.scene && !c.quick && st.act !== 4 && (st.act < 8 || st.act > 10) && P.y === 0 && V.y === 0 && !P.hidden && !V.hidden) yield* st.safe('phrase', phrase(c));
      if (st.act === 6 && (!arena || st.opts.strings) && !P.hidden && P.y === 0 && v.id !== 'cutstrings') {       // something moves you before you do
        tug(P, 6); hand.y -= 3; yield 0.075; P.str = 0.16; lift(P, 0, 0.05, eIn); yield 0.035;
      }
      if (st.act === 4) {                       // the same step, at the same time
        n = Math.abs(P.x - V.x); k = clamp((58 - n) / 2, -9, 9) || -4; if (P.y === 0 && V.y === 0) { play(P, 'tell_' + (clash ? pm : side === 'p' ? pm : rm), 0.2, 0, 3); play(V, 'tell_' + (clash ? pm : side === 'p' ? pm : rm), 0.2, 0, 3); go(P, P.x - c.d * (side === 'r' ? -1 : 1) * k, 0.16, eIO); go(V, V.x + c.d * (side === 'r' ? -1 : 1) * k, 0.16, eIO); ring(P.x, 3, 18, 0.2, 0.5, 28, 2); ring(V.x, 3, 18, 0.2, 0.5, 28, 2); yield 0.16; } n = 0;
        if (!x.scene && (v.key === 'S' || v.key === 'F')) { LEAD = c.W; ECHO = c.L; }
      }
      c.brief = !!x.brief;                    // a scene he has shown you before: only its last part
      if (!(yield* st.safe(v.id, v.fn(c, c.W, c.L, c.d)))) { k = c.done; reset(); halt(P); halt(V); lift(P, 0, 0.1, eIn); lift(V, 0, 0.1, eIn); st.flipY = false; st.rise = 0; c.done = k; }
      LEAD = ECHO = null;
      if (!c.done) { c.done = true; if (x.hit) x.hit(); } weigh(c); st.opts.tipx = null;
      while (((P.y < 0 && !P.over) || (V.y < 0 && !V.over)) && n++ < 30) yield 0.016;                    // nobody is left in the air by accident
      k = Math.max(0.62 - (E.time - t0), 0.3 - (E.time - hitT)); if (k > 0) yield k;       // time to have seen it
      if (c.fell && !c.fatal && !x.hang && R.Fell11 && st.act === 11) { k = 0; yield* st.safe('fell', R.Fell11(st, c.fell.who, function (w) { k++; if (x.fell) x.fell(w); })); if (!k && x.fell) x.fell(c.fell.who); st.opts.tilt = 0; st.opts.tipx = null; }      // three steps down. x.hang: he has caught the edge, and _pick7.js goes on
      base = 1; ts(1); cam.hold = null; cam.zf = 0; darkT = 0; P.free = V.free = false; st.busy = false;
      if (!c.fatal) { if (!c.broke || c.L !== P) { if (P.t > 90 && !c.quick) play(P, 'idle'); face(P); } if (!c.broke || c.L !== V) face(V); }
    };
    function find(cell, id) { var L = REP[cell], k; for (k = 0; k < L.length; k++) if (L[k].id === id) return L[k]; return L[0]; }

    // ---------------------------------------------------------------- the stance
    // He was on the floor: he gets up before he threatens. Each body in its own time, but never more than `most` seconds from now (-> how long it takes)
    function standing(a, most) {
      var t; if (arena || a.hidden || !a.def.hd || !a.down && a.clip !== 'rise') return 0; a.getup = false;
      if (a.clip === 'tumble' && !(a.seg > 0) && (t = (a.def.total - a.t) / 1000) > 0.03) { a.getup = true; a.haste = Math.max(1, t / 0.12); t = Math.min(t, 0.12); a.after = Math.max(1, R.Art.anim(a.who, 'rise').total / 1000 / (most - t)); return Math.min(most, t + R.Art.anim(a.who, 'rise').total / 1000); }      // still falling: the end of it first
      if (a.clip !== 'rise') { face(a); play0(a, 'rise'); } else if (a.seg > 0) return 0;
      t = (a.def.total - a.t) / 1000; if (!(t > 0)) return 0; if (t > most) { a.haste = t / most; t = most; } return t;
    }
    st.tell = function* (move, x) {
      x = x || {};
      var fast = x.beat > 0, t = fast ? 0.13 : 0.18, d, k, px = P.x, want = WANT[move] || 72, tx, dist, far, clip = move ? 'tell_' + move : 'idle', act = st.act;
      reset();
      d = sgn(V.x - P.x); want += rnd(-5, 7);
      if (st.anchor !== null) {                // a running fight: both make for the ground that was won
        d = 1; dist = clamp(st.anchor - want / 2, WL + 8, WR - want - 8);
        if (Math.abs(P.x - dist) > 12) { play(P, 'dash', 0.1); P.trail = 0.18; face(P, dist); go(P, dist, 0.2, eOut); sfx('dash', 1, 0.5); }
      }
      k = Math.max(standing(P, fast ? 0.4 : 0.48), standing(V, fast ? 0.4 : 0.48)); if (k > 0) { yield k; px = P.x; }
      if (P.down) play(P, 'rise', 0.16); else if (P.clip !== 'idle' && P.y === 0 && !fast) play(P, 'idle');
      if (!arena && st.anchor === null && !fast && act !== 4 && !P.hidden && !V.hidden && P.y === 0 && V.y === 0) {      // the ground changes hands between the blows too
        k = Math.random(); far = Math.abs(V.x - P.x);
        if (k < 0.2 && act !== 3 && far < 90 && P.x - d * want > WL + 28 && P.x - d * want < WR - 28) {          // over your head, and he is behind you
          tx = P.x - d * (want + 10); play(V, 'leap', 0.07); V.trail = 0.35; V.land = 'land'; puff(V.x, d * 60, true); hop(V, tx, 54, 0.27); sfx('whoosh_f', 0.8, 0.6); play(P, 'land', 0.12); go(P, P.x + d * 6, 0.2, eOut);
          yield 0.09; play(V, 'spin', 0.12); yield 0.06; P.flip = d > 0; V.flip = d < 0; play(V, clip); V.t = 0; V.stance = move; sfx(move === 'S' ? 'whoosh_s' : move === 'G' ? 'guard_up' : 'whoosh_f', 0.9, 0.35);
          yield 0.13; face(P); face(V); if (P.clip === 'land') play(P, 'idle'); if (V.y === 0) go(V, V.x + d * 4, 0.5, eOut); return;
        }
        if (k < 0.55 && far < 96 && P.x - d * 20 > WL + 26 && P.x - d * 20 < WR - 26) { play(P, 'leap', 0.08); P.land = 'land'; hop(P, P.x - d * 20, 9, 0.17); puff(P.x, 0, false); px = P.x - d * 20; }      // you give yourself room, and he comes after you
      }
      tx = (st.anchor !== null ? dist : px) + d * want; dist = Math.abs(V.x - P.x); far = Math.abs(tx - V.x);
      if (st.anchor === null && (tx > WR - 30 || tx < WL + 30)) { d = -d; tx = px + d * want; far = 999; }                 // no room on this side: he comes round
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
      if (P.clip === 'clash' || !arena && P.clip === 'land' && P.y === 0) play(P, 'idle');
      face(P); face(V);
      // Never quite at rest: the last of the step is still in him, so a held breath has something to hold.
      if (P.clip === 'idle') go(P, P.x + d * 3, 0.6, eOut);
      if (V.y === 0) go(V, V.x - d * (move === 'F' ? 7 : 4), 0.5, eOut); else lift(V, V.y + 3, 0.7, eOut);
    };

    // ---------------------------------------------------------------- weight
    st.stagger = function* (side) {
      var a = side === 'p' ? P : V, b = foe(a), d = sgn(a.x - b.x);
      reset(); ring(a.x, -24, 54, 1, 0.4, side === 'p' ? 19 : 28, 6); burst('shard', a.x, -26, 14, -PI / 2, 3.6, 1.2); sfx('guard_break', 0.8); hold(0.12); shake(3); kick(d * 5, 2, d * 3);
      play(a, 'stagger'); go(a, a.x + d * 20, 0.4, eOut); a.skid = 0.4; cam.zf = 1.8; yield* slowmo(0.35, 0.4); yield 0.2; cam.zf = 0;
    };
    st.posture = function* (side) {            // the moment the fight has been about
      var a = side === 'p' ? P : V, b = foe(a), d = sgn(a.x - b.x), k;
      reset(); st.top = side === 'p' ? 'r' : 'p'; play(a, 'stagger'); play(b, 'parry', 0.1);
      if (hd && R.Art.fx7) R.Art.fx7.posture(a.x, -26, a === V, st);
      impact(QUIET ? 2 : 1, 1, side === 'p' ? 19 : 10, 23); a.white = 30; a.hurt = 0.3; hold(0.22); shake(4); kick(d * 8, 3, d * 5); punch(0.24); sfx('posture');
      ring(a.x, -26, 120, 1, 0.8, 23, 8); ring(a.x, 0, 90, 0.22, 0.8, side === 'p' ? 19 : 28, 5); burst('shard', a.x, -26, 22, -PI / 2, 5, 1.4); spark(a.x, -28, 20, -PI / 2, 5, 300);
      go(a, a.x + d * 24, 0.5, eOut); a.skid = 0.5; yield 0.03; cam.zf = 2; cam.fast = 12; yield* slowmo(0.16, 0.36);
      play(a, 'kneel', 0.24); for (k = 0; k < 2; k++) { yield 0.14; puff(a.x + (k ? 8 : -8), 0, true); } sfx('step', 0.5); kick(0, 3); yield 0.1; go(b, a.x - d * 46, 0.26, eIO); face(b); face(a); yield 0.26; play(b, 'idle'); 
    };

    // ---------------------------------------------------------------- deathblows
    st.finisher = function* (move, act, final) {
      if ((st.act === 11 || st.act === 12) && !arena) { yield* R['Kill' + st.act](st, move, final); return; }      // scene7_scale.js, scene7_page.js: the place does it
      var d, k, m, big = act === 4 || final, stretch = big ? 1.35 : 1;
      reset(); curCol = st.opts.swap ? 19 : 9; st.top = 'p'; d = sgn(V.x - P.x); if (!V.down) play(V, 'kneel', 0.2); face(V); face(P);
      cam.fast = 8;
      if (move === 'S') {                      // up, a breath at the top, and through him
        play(P, 'land', 0.14); cam.zf = 1.35; go(P, V.x - d * 78, 0.2, eIO); yield 0.24; play(P, 'leap', 0.14); puff(P.x, -d * 80, true); ring(P.x, 0, 34, 0.22, 0.4, WET || QUIET ? 28 : 11, 4); P.trail = 0.7; cam.zf = 1; go(P, V.x - d * 38, 0.34); lift(P, -76, 0.34); sfx('whoosh_f', 0.6); yield 0.24; play(P, 'air'); pose(P, 'tell_S', 3); yield 0.1;
        if (big) { impact(2, 1, 1, 1); sil.t = 40; } ts(0.2); cam.zf = 1.5; yield 0.056 * stretch; ts(1);
        cut(P, 'strike', 0.07); go(P, V.x + d * 44, 0.13, eIn); lift(P, 0, 0.13, eIn); P.trail = 0.3; m = V.x; yield 0.08; line(m - d * 70, -104, m + d * 46, 4, big ? 9 : 6, 0.5); if (big) line(m - d * 240, -26, m + d * 240, -26, 4, 0.7, 28);
        impact(QUIET ? 2 : 1, 1, 10, 19); V.white = 30; V.hurt = 0.3; hold(big ? 0.3 : 0.2); sfx('final_blow'); shake(5); kick(d * 9, 6, d * 5); cam.zf = 2; punch(0.4); yield 0.07; scar(m - 20, 60, d); ring(P.x, 0, 60, 0.22, 0.5, WET || QUIET ? 28 : 11, 5);
        play(P, 'land', 0.2); P.flip = d < 0; go(P, P.x + d * 26, 0.4, eOut); P.skid = 0.4; yield* slowmo(0.3, 0.5 * stretch); blood(V.x, -26, 18, -PI / 2); spark(V.x, -26, 14, -PI / 2, 2, 260); sfx('hit', 0.6); play(V, 'stagger'); go(V, V.x - d * 7, 0.3, eOut); yield 0.16; cut(P, 'slash2', 0.09); yield 0.08; arc(P, 1, 26, 0); blood(P.x + d * 16, -12, 7, d > 0 ? 0 : PI); yield 0.1 * stretch; play(V, 'kneel', 0.2); puff(V.x, 0, true); kick(0, 2); yield 0.2; play(P, 'rise', 0.2); yield 0.1;
      } else if (move === 'G') {               // his last cut, turned; his sword goes up, and he goes over
        play(V, 'rise', 0.16); yield 0.18; cut(V, 'strike', 0.16); V.trail = 0.2; play(P, 'guard', 0.14, 0, 1); go(V, P.x + d * 40, 0.16, eIn); yield 0.16; play(P, 'parry', 0.14); ring((P.x + V.x) / 2, -30, big ? 90 : 48, 1, 0.4, 23, 4); tink(null, 22, 1.6); hold(0.16); impact(QUIET ? 2 : 1, 1, 10, 19);
        pose(V, 'launch', 0); cam.zf = 2; punch(0.5); yield 0.04; yield* slowmo(0.25, 0.4 * stretch);
        play(P, 'dash', 0.08); go(P, V.x - d * 20, 0.1, eIn); yield 0.1; sfx('clash_g', 0.7); play(P, 'thrust', 0.1, 0, 1); yield 0.1; P.flip = !P.flip; play(V, 'launch', 0.3); cam.zf = 1.3; V.trail = 0.5; hop(V, P.x - d * 44, 46, 0.36); play(P, 'spin', 0.34); sfx('whoosh_f', 0.6); yield 0.37;
        V.land = ''; play(V, 'tumble', 0.3); ring(V.x, 0, 76, 0.22, 0.5, WET || QUIET ? 28 : 11, 6); scar(V.x - 20, 40, -d); puff(V.x - 14, -110, true); puff(V.x + 14, 110, true); shake(5); kick(0, 8, -d * 4); hold(0.16); V.white = 30; V.hurt = 0.2; sfx('final_blow'); cam.zf = 1.8; yield 0.3 * stretch;
        go(P, V.x + d * 52, 0.2, eIO); face(P); yield 0.2; play(V, 'kneel', 0.2); cut(P, 'thrust', 0.08); yield 0.08; line(P.x, bl(P), V.x + d * 10, bl(P), 2, 0.16); sfx('guard_up', 1.4); yield 0.06; pose(P, 'thrust', 1); cam.zf = 2; cam.fast = 4; go(P, P.x - d * 5, 0.4, eOut); go(V, V.x - d * 3, 0.4, eOut); yield 0.12; blood(V.x + d * 6, -26, 3, PI / 2); yield 0.18 * stretch;
      } else {                                 // he guards the empty air; silence; the point comes out of his chest
        play(P, 'tell_F', 0.14, 0, 3); go(P, P.x - d * 8, 0.16); yield 0.2; darkT = big ? 0.2 : 0.7; vanish(P); V.free = false; cam.zf = 1.9; cam.fast = 6; play(V, 'guard', 0.2, 0, 1); yield 0.22; V.flip = !V.flip; sfx('step', 1.4, 0.5); yield (big ? 0.34 : 0.22); V.flip = !V.flip; yield 0.12;
        P.hidden = false; P.x = P.px = edge(V.x + d * 24); P.flip = d > 0; pose(P, 'thrust', 1); darkT = 0; line(P.x, bl(P), V.x - d * (big ? 240 : 60), bl(P), big ? 4 : 3, big ? 0.5 : 0.24); impact(QUIET ? 2 : 1, 1, 10, 19); V.white = 30; V.hurt = 0.3; pose(V, 'hit', 1); V.flip = d > 0; cam.zf = 2; punch(0.3); kick(-d * 8, 0, -d * 3); hold(big ? 0.32 : 0.22); sfx('final_blow'); yield 0.04;
        blood(V.x - d * 6, -26, 16, d > 0 ? PI : 0); lift(V, -7, 0.12, eOut); go(V, V.x - d * 5, 0.12, eOut); go(P, P.x - d * 3, 0.12, eOut); yield* slowmo(0.2, 0.5 * stretch); lift(V, 0, 0.1, eIn); blood(V.x - d * 6, -24, 5, d > 0 ? PI : 0); yield 0.06; cut(P, 'slash2', 0.08); go(P, P.x + d * 22, 0.24); P.skid = 0.2; yield 0.08; arc(P, 1, 30, 1); blood(V.x, -26, 10, d > 0 ? 0 : PI); sfx('hit', 0.7); play(V, 'stagger'); go(V, V.x - d * 9, 0.26, eOut); yield 0.2; play(V, 'kneel', 0.2); puff(V.x, 0, true); play(P, 'land', 0.2); yield 0.24;
      }
      if (big) { ring(V.x, 3, 150, 0.2, 1.4, 10, 3); yield 0.3; }
      cam.zf = 0; cam.fast = 6;
    };

    // ---------------------------------------------------------------- entrances
    st.enter = function* (act) {
      var k, A, B;
      reset(); st.busy = true; if (act !== st.act) st.setAct(act, st.opts); cam.fast = 3.2; curCol = V.who === 'rival2' ? 31 : 19;
      if (act === 1) {                         // he is waiting with his back to you; he bows, because it is a duel
        A = st.opts.swap ? V : P; B = foe(A);  // with the mask on, it is you who waits
        B.x = 142; B.y = 0; B.flip = false; play(B, 'idle'); A.x = A.px = arena ? -26 : -30; A.flip = false; A.free = true; cam.hold = 60; cam.foc = 36; cam.zt = 1.2; cam.zf = 1.18;
        dashTo(A, 30, arena ? 0.7 : 0.4, arena ? eIO : eOut); A.trail = arena ? 0 : 0.2; for (k = 0; k < 3; k++) { yield arena ? 0.2 : 0.11; sfx('step', 0.9 + k * 0.05); } play(A, 'land', 0.2); A.skid = 0.2; yield 0.12; A.free = false; cam.hold = 100; yield 0.26; play(A, 'idle'); B.flip = true; play(B, 'bow', 0.6); sfx('bow'); yield 0.66; sfx('guard_up'); cut(B, 'slash2', 0.12); yield 0.12; arc(B, 1, 28, 1); ring(B.x, 0, 46, 0.22, 0.4, 11, 3); spark(B.x - 10, -30, 6, PI, 1, 160); cam.hold = null; cam.zf = 0; yield 0.16; dashTo(B, 112, 0.24); yield 0.24;
      } else if (act === 2) {                  // from the sky, with the thunder
        P.x = P.px = 50; P.flip = false; play(P, 'land', 0.2); cam.hold = 80; V.x = V.px = 150; V.y = -190; V.airborne = true; play(V, 'fall'); yield 0.4; play(P, 'idle'); sfx('whoosh_f', 0.5); V.trail = 0.6; go(V, 118, 0.3, eLin); lift(V, 0, 0.3, eIn); V.land = 'land'; yield 0.31;
        st.opts.flash = 1; impact(1, 23, 1, 1); hold(0.06); ring(V.x, 0, 90, 0.22, 0.5, 28, 6); scar(V.x - 20, 40, 1); shake(5); kick(0, 8, 4); sfx('thunder'); burst('shard', V.x, -4, 10, -PI / 2, 2.4, 1.3); cam.hold = null; skidBack(P, -1, 18, 0.4); yield 0.08; st.opts.flash = 0; yield 0.36; play(P, 'idle'); yield 0.1; V.flip = true; play(V, 'rise', 0.2); yield 0.2; cut(V, 'slash2', 0.1); yield 0.1; arc(V, 0, 32, 1); yield 0.3;
      } else if (act === 3) yield* outOfDark();
      else if (act === 5) yield* arriveToll();
      else if (act === 6) yield* arriveWager();
      else if (act === 7) yield* arriveMirror();
      else if (act === 11) yield* R.Way11.into(st); else if (act === 12) yield* R.Way12.into(st);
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

    // ---------------------------------------------------------------- set pieces between the movements
    // The place he is going to decides how he takes you there; from any movement to any other. 3 s at most, but for the last mask.
    function* goGlass(from, to, a) {
      var k, d;
      cam.fast = 9; play(V, 'kneel', 0.1); yield 0.14; play(V, 'rise', 0.14); shake(2); sfx('phase2', 0.8); burst('shard', V.x, -44, 10, -PI / 2, 4, 1); yield 0.13;
      d = sgn(P.x - V.x) || 1; dashTo(V, P.x - d * 16, 0.13, eIn); yield 0.13; play(P, 'launch', 0.2); P.white = 30; P.flip = d > 0; hold(0.1); punch(0.4); sfx('hit', 0.7); kick(d * 9, 0, d * 3); yield 0.02;
      P.trail = V.trail = 1; V.skid = P.skid = 0.4; k = clamp(90 - d * 46, WL + 40, WR - 40); go(V, k - d * 26, 0.22, eIn); go(P, k, 0.22, eIn); yield 0.22; cam.hold = clamp(90, WL, WR); cam.zf = 1; d = sgn(90 - V.x) || 1; play(V, 'leap', 0.1); puff(V.x, -d * 80, true); lift(P, -84, 0.26); lift(V, -72, 0.26); go(V, 84, 0.26, eLin); go(P, 98, 0.26, eLin); if (from === 1) st.opts.k = 0.4; yield 0.2;
      if (from === 1) st.opts.k = 1; impact(1, 23, 1, 1); hold(0.16); shake(6); sfx('glass_storm'); yield 0.03;
      st.setAct(to, a); play(P, 'launch', 0.3); play(V, 'fall'); P.x = P.px = 40; V.x = V.px = 66; P.flip = false; V.flip = true; P.y = -92; V.y = -100; wheelHome(); scatter(0.2, 190); cam.hold = null; cam.zf = 0; cam.foc = 60; cam.zt = 1; st.opts.k = 0; burst('shard', 50, -116, 44, -PI / 2, 6, 1.9); burst('shard', 60, -112, 40, -PI / 2, 6, 1.1); spark(54, -110, 26, -PI / 2, 6, 260, 28, 23);
      ts(0.4); P.airborne = V.airborne = true; go(P, 24, 0.44, eLin); go(V, 100, 0.4, eLin); lift(P, 0, 0.44, eIn); lift(V, 0, 0.4, eIn); V.land = 'land'; P.land = 'tumble'; yield 0.14; ts(1); yield 0.26;
      ring(V.x, 0, 70, 0.22, 0.4, 28, 5); shake(3); kick(0, 6, 3); sfx('step', 0.5); yield 0.06; ring(P.x, 0, 40, 0.22, 0.4, 28, 4); skidBack(P, -1, 26, 0.36); burst('shard', P.x, -90, 10, PI / 2, 1, 1); yield 0.26; play(P, 'rise', 0.2); play(V, 'rise', 0.2); yield 0.2; st.opts.flash = 1; sfx('thunder'); cut(V, 'slash2', 0.1); yield 0.1; curCol = 31; arc(V, 0, 34, 1); st.opts.flash = 0; yield 0.2;
    }
    function* goToll(from, to, a) {            // a rope comes down; he takes it in one hand, and you in the other
      var d = sgn(P.x - V.x) || 1, k;
      play(V, 'kneel', 0.1); yield 0.14; play(V, 'rise', 0.16); k = prop(2, 'rope', P.x - d * 10, -190, 0, 0, 0); k.stuck = true; glide(k, P.x - d * 10, 0, 0.12); yield 0.13; shake(2); puff(k.x, 0, true); burst('dust', k.x, -140, 8, PI / 2, 1.6, 2); sfx('yank', 0.6);
      dashTo(V, P.x - d * 15, 0.13, eIn); yield 0.13; play(V, 'lock'); play(P, 'launch', 0.3, 0, 0); P.white = 30; hold(0.09); punch(0.5); sfx('hit', 0.7); kick(d * 6, 0); yield 0.05; sfx('bell_far', 1); shake(4); lift(P, 4, 0.08); lift(V, 4, 0.08); yield 0.09;
      cam.zf = 1; play(V, 'leap', 0.1, 1, 2); V.trail = P.trail = 1; lift(P, -250, 0.4, eIn); lift(V, -262, 0.4, eIn); glide(k, k.x, -200, 0.5); sfx('whoosh_f', 0.5); burst('shard', P.x, -110, 16, PI / 2, 3, 1.2); yield 0.22;
      for (k = 0; k < 4; k++) { line(P.x + rnd(-70, 70), 0, P.x + rnd(-70, 70), -150, 1, 0.12, 13, 12); yield 0.045; } black = 1; yield 0.05;
      st.setAct(to, a); yield* arriveToll();
    }
    function* arriveToll() {                   // up through the boards, under the bell
      P.x = P.px = 58; V.x = V.px = 118; P.flip = false; V.flip = true; P.sink = V.sink = true; P.y = V.y = 66; wheelHome(); bell.a = -1; bell.T = 0; cam.hold = 90; cam.foc = 90; cam.zf = 1; cam.zt = 1.2; play(P, 'launch', 0.2); play(V, 'leap', 0.1, 1, 2); black = 0;
      sfx('step', 0.4); shake(3); kick(0, 6); burst('dust', 58, -2, 14, -PI / 2, 1.8, 3); burst('dust', 118, -2, 14, -PI / 2, 1.8, 3); lift(P, -34, 0.22); lift(V, -66, 0.24); P.trail = V.trail = 0.4; bellTo(1, 0.36); yield 0.24; P.sink = V.sink = false;
      play(P, 'fall'); play(V, 'air'); lift(P, 0, 0.18, eIn); P.land = 'tumble'; yield 0.13; bell.fl = 1; toneRing(1); hold(0.09); shake(5); tiltTo(7); sfx('toll', 1, 0.7); cut(V, 'strike', 0.12); lift(V, 0, 0.13, eIn); V.land = ''; yield 0.13; scar(V.x - 24, 40, -1); ring(V.x, 0, 70, 0.24, 0.4, 11, 5); kick(0, 6); bellTo(-1, 0.44); go(P, P.x + 8, 0.4); cam.hold = null; cam.zf = 0; yield 0.3; play(P, 'rise', 0.24); tiltTo(-5); yield 0.16; toneRing(0.7); shake(2); play(V, 'rise', 0.2); yield 0.24;
    }
    function* goWager(from, to, a) {           // the floor was scenery
      play(V, 'kneel', 0.1); yield 0.14; play(V, 'rise', 0.16); yield 0.14; play(V, 'spin', 0.24); sfx('whoosh_f', 0.9); yield 0.24; play(V, 'bow', 0.2, 0, 2); sfx('select', 0.8); sfx('crack', 0.6); yield 0.16;
      cam.zf = 1; shake(3); foldT = 1; sfx('clank', 0.6); play(P, 'skid'); go(P, P.x - sgn(V.x - P.x) * 14, 0.3); burst('dust', P.x, 0, 10, -PI / 2, 2, 2); yield 0.17; sfx('whoosh_f', 0.5); curV = 9; curT = 1; yield 0.13; shake(6); kick(0, 6); sfx('step', 0.35); sfx('final_blow', 1.3, 0.5); yield 0.12;
      st.setAct(to, a); fold = foldT = 0; cur = curT = 1; yield* arriveWager();
    }
    function* arriveWager() {                  // the curtain goes up on a man bowing, and a puppet
      P.x = P.px = 58; V.x = V.px = 122; P.flip = false; V.flip = true; P.y = -26; V.y = 0; P.airborne = true; wheelHome(); cur = curT = 1; cam.hold = 90; cam.foc = 90; cam.zf = 1; cam.zt = 1.2; play(P, 'launch', 0.4, 0, 0); P.str = 2; play(V, 'bow', 0.5, 0, 2); yield 0.12;
      curV = 2.6; curT = 0; sfx('curtain'); lift(P, -20, 0.3, eIO); yield 0.3; lift(P, -26, 0.24, eIO); sfx('yank', 1, 0.6); go(P, P.x - 5, 0.2, eIO); yield 0.24; P.str = 0; pose(P, 'fall', 0); lift(P, 0, 0.12, eIn); P.land = 'land'; yield 0.13; shake(1.5); play(V, 'spin', 0.26); yield 0.2; cut(V, 'slash2', 0.1); cam.hold = null; cam.zf = 0; yield 0.1; curCol = 25; arc(V, 1, 32, 1); yield 0.3;
    }
    function* goMirror(from, to, a) {          // what you were looking at was a pane of glass
      breakScreen(); st.setAct(to, a); P.y = V.y = 0; V.hidden = true; wh.mute = true; darkT = dark = 0.35; cam.zf = 1.45; P.x = P.px = 60; cam.hold = cam.foc = 91; play(P, 'idle'); P.flip = false; sfx('crack', 0.6); yield 0.09; sfx('crack', 0.9); shake(1); yield 0.1; sfx('glass_storm'); shake(5); kick(0, 4); yield 0.3; yield* arriveMirror();
    }
    function* arriveMirror() {                 // you, in the glass. You move, and so does it. You stop
      P.x = P.px = 60; V.x = V.px = 122; P.y = V.y = 0; P.flip = false; V.flip = true; V.hidden = true; wh.mute = true; wheelHome(); darkT = 0.35; cam.hold = 91; cam.foc = 91; cam.zf = 1.45; cam.zt = 1.8; pane(122, 1.3); play(P, 'idle'); echo(X, P, 122, true, 'idle'); yield 0.36;
      play(P, 'land', 0.2); go(P, P.x + 7, 0.2, eIO); yield 0.13; play(X, 'land', 0.2); go(X, X.x - 7, 0.2, eIO); sfx('step', 0.8, 0.5); yield 0.32; X.flip = false; sfx('tick', 0.5); yield 0.1; X.flip = true; play(X, 'dash'); sfx('mind', 0.6); go(X, P.x + 30, 0.2, eIn); darkT = 0.7; yield 0.18;
      shatter(X, -1); burst('shard', X.x, -28, 26, PI, 2.4, 2); V.hidden = wh.mute = false; V.x = V.px = X.x + 4; wheelHome(); cut(V, 'slash2', 0.03); darkT = 0; punch(0.4); shake(5); yield 0.03; curCol = 31; arc(V, 0, 36, 1); scatter(0.12, 170); play(P, 'guard', 0.08, 0, 1); P.white = 20; hold(0.09); sfx('parry', 0.8); spark(P.x + 14, -28, 16, PI, 2, 240); skidBack(P, -1, 30, 0.4); cam.hold = null; cam.zf = 0; yield 0.24; hop(V, V.x + 20, 10, 0.2); V.land = 'land'; yield 0.3;
    }
    function* goLast(from, to, a) {            // the face comes off
      var d, m = from === 3 || !from ? 1 : 0.5;
      play(V, 'kneel', 0.2); cam.hold = V.x; cam.zf = 1.9; cam.fast = 4; yield 0.24 * m; play(V, 'rise', 0.3 * m); yield 0.3 * m; darkT = 0.7; play(V, 'unmask', 0.95 * m, 0, 6); yield 0.4 * m; sfx('mask_off'); burst('shard', V.x + (V.flip ? -10 : 10), -36, 5, -PI / 2, 3); punch(0.06); yield 0.36 * m; darkT = 1; yield 0.4 * m; sfx('tick', 0.6); yield 0.4 * m;
      black = 1; yield 0.24 * m; st.setAct(to, a); d = P.x < V.x ? 1 : -1; P.x = P.px = 90 - d * 31; V.x = V.px = 90 + d * 31; V.y = P.y = 0; wheelHome(); play(V, 'idle'); play(P, 'idle'); face(P); face(V); cam.hold = 90; cam.zf = 1; cam.foc = 90; cam.zt = 1; impact(2, 1, 1, 1); sil.t = m < 1 ? 56 : 78;
      sfx('bell_far', 2, 0.8); yield 0.08; black = 0.6; yield 0.09; black = 0.2; yield 0.09; black = 0; ring(90, 3, 60, 0.2, 1, 28, 2); yield 0.5 * m; play(P, 'tell_S', 0.4, 0, 3); play(V, 'tell_S', 0.4, 0, 3); ring(90, 3, 130, 0.2, 1.4, 10, 3); sfx('guard_up', 0.7); yield 0.24 + 0.4 * m;
    }
    st.transition = function* (from, to, a) {
      reset(); st.busy = true; a = a || {}; to = to || from + 1;
      if (from === 11) yield* R.Way11.out(st); else if (from === 12) yield* R.Way12.out(st);
      if (to === 11 || to === 12) { st.setAct(to, a); yield* R['Way' + to].into(st); }
      else if (to === 2) yield* goGlass(from, to, a);
      else if (to === 4) yield* goLast(from, to, a);
      else if (to === 5) yield* goToll(from, to, a);
      else if (to === 6) yield* goWager(from, to, a);
      else if (to === 7) yield* goMirror(from, to, a);
      else { st.setAct(to, a); P.x = P.px = clamp(P.x, 20, 160); if (to === 3) yield* outOfDark(); }
      if (V.clip !== 'idle') play(V, 'idle'); play(P, 'idle'); P.y = V.y = 0; P.hidden = V.hidden = P.sink = V.sink = false; face(P); face(V); cam.hold = null; cam.zf = 0; cam.fast = 6; st.busy = false;
    };

    // ---------------------------------------------------------------- the last choice, and the other ending
    st.end = function* (kind) {
      var d, k, m;
      reset(); d = sgn(V.x - P.x); face(P); face(V); st.top = 'p'; cam.fast = 3; curCol = 9; play(V, 'kneel', 0.2);
      if (kind === 'S') {
        go(P, V.x - d * 60, 0.3, eIO); cam.zf = 1; yield 0.3; play(P, 'tell_S', 0.4, 0, 3); yield 0.65; impact(2, 1, 1, 1); sil.t = 34; cut(P, 'slash2', 0.05); P.trail = 0.2; go(P, V.x + d * 52, 0.14, eOut); yield 0.05; line(V.x - d * 240, -24, V.x + d * 240, -24, 6, 0.8, 28); sfx('whoosh_s', 0.6); hold(0.2); yield 0.8;
        sfx('final_blow'); V.white = 30; shake(3); play(V, 'death'); ring(V.x, 3, 160, 0.2, 1.6, 10, 3); for (k = 0; k < 8; k++) { burst('ember', V.x + rnd(-9, 9), -rnd(4, 30), 5, -PI / 2, 1.4, 1.2); burst('ash', V.x + rnd(-9, 9), -rnd(4, 30), 3, -PI / 2, 2, 1.2); yield 0.12; } play(P, 'rise', 0.3); yield 0.45; P.flip = !P.flip; go(P, P.x - d * 6, 0.5, eIO); ring(P.x, 3, 22, 0.2, 0.7, 28, 2); yield 0.5;
      } else if (kind === 'G') {               // the blade goes down
        go(P, V.x - d * 48, 0.4, eIO); cam.zf = 1.3; yield 0.5; play(P, 'tell_S', 0.4, 0, 3); yield 0.9; play(P, 'bow', 0.7); sfx('guard_up', 0.6); yield 0.8; k = prop(0, 'sword', P.x + d * 12, -20, d * 4, 0, 2 * d); yield 0.5; play(V, 'rise', 0.4); yield 0.3; if (wh.on) { wh.fell = 2; dropAll(); } yield 0.4; play(V, 'bow', 0.6); yield 0.7; ring(V.x, 3, 60, 0.2, 1, 28, 2);
        for (k = 0; k < 5; k++) { V.alpha = 1 - (k + 1) * 0.2; burst('ash', V.x, -20, 4, -PI / 2, 2); ring(V.x, 3, 22 + k * 8, 0.2, 0.7, 28, 2); yield 0.18; } V.hidden = true; cam.hold = P.x; yield 0.6;
      } else {                                 // and the mask changes hands
        go(P, V.x - d * 44, 0.6, eIO); cam.zf = 2; yield 0.7; play(P, 'kneel', 0.3); sfx('bow'); yield 0.5; m = (P.x + V.x) / 2; ring(m, 3, 26, 0.24, 0.9, 10, 2); sfx('splash', 1.2, 0.6); k = prop(0, 'mask', m, 0, 0, 0, 0); k.stuck = true; glide(k, m, -20, 0.7); yield 0.8; glide(k, P.x + d * 7, -15, 0.5); sfx('mask_off', 0.9); yield 0.5;
        sfx('phase2', 0.7); impact(2, 1, 1, 1); sil.t = 30; ring(P.x, -28, 90, 1, 0.8, 19, 5); shake(3); pr[0].on = false; yield 0.3; P.who = body('rival', arena, 1); P.mask = 'porcelain'; P.tcol = 17; play(P, 'idle'); if (wh.on) { for (k = 0; k < 6; k++) wh.bl[k].m = 6; wh.host = P; recall(0.34, 0.11); } play(V, 'death'); for (k = 0; k < 6; k++) { burst('ash', V.x, -16, 6, -PI / 2, 2.4, 1.2); yield 0.12; if (wh.on) { clank(3, k > 3); P.hurt = 0.04; lift(P, k & 1 ? 0 : -3, 0.08, eOut); } } lift(P, 0, 0.08, eIn); yield 0.5; P.flip = !P.flip; cam.zf = 1; yield 0.7;
      }
    };
    st.defeat = function* () {
      var d, k, m;
      reset(); d = sgn(P.x - V.x); st.top = 'r'; cam.fast = 3; cam.zf = 1.8; if (!arena && P.down) { yield* slowmo(0.4, 0.3); play(V, 'land', 0.16); go(V, V.x - d * 9, 0.2, eOut); blood(P.x, -20, 9, d > 0 ? PI : 0); sfx('hit', 0.6); go(P, P.x - d * 3, 0.2, eOut); yield 0.3; }      // the blade comes out
      else { play(P, 'stagger'); yield* slowmo(0.4, 0.6); play(P, 'kneel', 0.3); sfx('step', 0.5); puff(P.x, 0, true); yield 0.5; }
      cam.hold = P.x; play(P, 'death'); burst('ash', P.x, -20, 20, -PI / 2, 2.4, 1.1); yield 0.6; cut(V, 'slash2', 0.12); yield 0.12; curCol = 19; blood(V.x + (V.flip ? -20 : 20), -10, 5, V.flip ? PI : 0);
      if (arena || !wh.on) { yield 0.4; V.flip = !V.flip; play(V, 'idle'); go(V, V.x - d * 40, 1.4, eIO); yield 0.8; return; }
      cam.zf = 1.5; for (k = 0; k < 6; k++) toss(k, clamp(P.x + [-26, 24, -15, 34, -36, 14][k], WL + 4, WR - 4), -13, 0.13, 0.1 + k * 0.07, PI / 2 + [0.2, -0.16, 0.1, -0.3, 0.32, -0.06][k]);      // six for the one who lies there
      yield 0.72; cam.hold = null; cam.zf = 1; V.flip = !V.flip; m = -sgn(P.x - V.x);
      for (k = 0; k < 3; k++) { if (V.x + m * 14 > WR - 20 || V.x + m * 14 < WL + 20) m = 0; play(V, 'dash', 0.12, 0, 1); go(V, V.x + m * 13, 0.26, eIO); yield 0.22; play(V, 'idle'); sfx('step', 0.7); puff(V.x, 0, false); if (k === 0) recall(0.36, 0.07); yield 0.1; }
      yield 0.2;
    };

    ['finisher', 'enter', 'transition', 'end', 'defeat', 'arm', 'posture', 'toll', 'bet', 'late'].forEach(function (n) { var f = st[n]; st[n] = function () { return st.quick(f.apply(st, arguments)); }; });
    st.cam = cam;
    st._frame = frameOf; st._pale = function () { return [X, Y]; }; st._fx = function () { var k, n = 0; for (k = 0; k < LN; k++) if (ln[k].t < ln[k].life) n += ln[k].t; for (k = 0; k < SN; k++) if (sl[k].t < sl[k].life) n += sl[k].t; for (k = 0; k < GN; k++) if (gh[k].life > 0) n += Math.round(gh[k].x); for (k = 0; k < RN; k++) if (rg[k].t < rg[k].life) n += rg[k].t; return n.toFixed(3); };
    // The vocabulary, for finishers written elsewhere (src/scenes/_trials.js).
    st.kit = { play: play, pose: pose, cut: cut, go: go, hop: hop, lift: lift, halt: halt, line: line, ring: ring, spark: spark, slash: slash, arc: arc, puff: puff, scar: scar, burst: burst,
      blood: blood, kick: kick, shake: shake, punch: punch, impact: impact, blow: blow, blink: blink, vanish: vanish, ghost: ghost, hole: hole, dashTo: dashTo, skidBack: skidBack, slowmo: slowmo, reset: reset, face: face,
      tink: tink, dark: function (k) { darkT = k; }, black: function (k) { black = k; }, silhouette: function (n) { impact(2, 1, 1, 1); sil.t = n; }, eIn: eIn, eOut: eOut, eIO: eIO, eLin: eLin, eDash: eDash,
      actor: actor, step: step, pane: pane, pale: function (g, a, fy) { drawPale(g, a, fy); }, frameOf: frameOf, drawActor: drawActor, drawGhost: drawGhost, drawShadow: drawShadow, cutout: cutout, blade: bladeImg, wheel: wh, recall: recall, sfx: sfx, hold: hold, ts: ts, stroke: stroke, eJerk: eJerk,
      settle: settle, rush: rush, meet: meet, fire: fire, apart: apart, brace: brace, edge: edge, bl: bl, HIT: HIT, CLD: CLD, bell: bell, bellTo: bellTo, tiltTo: tiltTo, toneRing: toneRing, toll: toll1, saw: saw };
    st._ex = function () { return [VW.ex || 0, VW.sw]; };                       // for the harness: left edge and width of the view
    st.hit = H; st.kit.hit = H || QUIET_HIT;      // the scenes call it without asking
    st.kit.cam = cam; st.kit.beat = BEAT;
    st.kit.walk = function (a, x) { var t = Math.abs(x - a.x) / (a === P ? 40 : 50); play(a, 'walk'); a.flip = x < a.x; go(a, x, t, eLin); return t; };      // real steps, at the speed they were drawn for (poses7.js)
    st.kit.pair = function (A, L, one, two, at, sec) { var g = sgn(L.x - A.x); halt(A); halt(L); A.flip = g < 0; L.flip = g > 0; A.y = L.y = 0; go(A, L.x - g * at, 0.12, eIO); play(A, one, sec); play(L, two, sec); st.top = A === P ? 'p' : 'r'; };      // two who touch
    st.kit.ts = ts; st.kit.hold = hold; st.kit.sfx = sfx; st.kit.lune = arc; st.kit.wheel = wh; st.kit.col = function (c) { curCol = c; }; st.kit.bounds = bounds;      // press7
    if (R.Art.way7) { R.Art.way7.step = null; R.Art.way7.u = 1; }      // a passage that was left halfway (scene7_pure.js)
    if (typeof R.Places7 === 'function') R.Places7(st);      /* 2.0 has an object of that name */
    if (R.Last7) R.Last7(st);
    if (R.Soul7Merciful) R.Soul7Merciful(st); if (R.Soul7Deceitful) R.Soul7Deceitful(st);
    if (R.Storm7) st.storm = R.Storm7.create(st);
    if (R.Red7Moves) st.red = R.Red7Moves.create(st);
    if (R.Beat7) st.beat = R.Beat7.create(st);
    if (R.HuntEnd7) st.huntEnd = R.HuntEnd7.create(st);
    if (R.HuntLast7) st.huntLast = R.HuntLast7.create(st);
    if (R.Knot7Moves) st.knot = R.Knot7Moves.create(st);
    if (R.Echo7Moves) st.echo = R.Echo7Moves.create(st);
    if (R.Heave7Moves) st.heave = R.Heave7Moves.create(st);
    if (R.Shape7Moves) st.shape = R.Shape7Moves.create(st);
    if (R.Lesson7Moves) st.lesson = R.Lesson7Moves.create(st);
    R.Scale7 = R.Page7 = st;      // the scenes of the two new places take the stage that is playing (as R.Places7)
    if (R.Left7) st.leaves = R.Left7.create(st);
    st.setAct(1, {});
    return st;
  }

  R.Stage = { create: create, BREATH: BREATH };
})(globalThis.RIVAL = globalThis.RIVAL || {});
