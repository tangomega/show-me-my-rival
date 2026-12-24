// SHOW ME MY RIVAL — fighter sprites (DESIGN 13.2 / 13.3). Everything is palette-indexed pixel data.
//
// How it is built:
//   part   = a small indexed image (R.Pix.parse rows) with a home position inside the 48x48 frame
//   pose   = an explicit set of slots, each { variant, dx, dy } (see ORDER for the layer order), plus optional
//            per-frame extras: under / over (extra body parts), fx (drawn after the outline: arcs, glints)
//   frame  = pose composited into a 48x48 image (48x56 for rival2), feet-centre anchor at x = 24 (width / 2), y = bottom row,
//            then a selective 1-px void outline (broken on candle-lit edges), then the fx layer
// Only R.Art.fighter() touches canvas; R.Art.frameImg() is pure so tools/render_fighters.js can render from Node.
// Fighters are authored facing RIGHT; the candle (arena centre) is therefore on their right.
//
// Pixel rows: '.' = transparent, '1'-'9' = palette 1-9, 'a'-'v' = palette 10-31
//   1 void  2 crypt  4 slate  5 cold stone  6 worn stone  7 ash blue  8 pale ash  9 steel
//   a bone white  b bone  c parchment  d dust brown  e umber  f char  g dried blood  h wine  i blood red  j fresh red
//   n white-hot  o brass dark  p brass  s moon blue  t bruise violet  u feint violet  v witchfire
(function (R) {
  'use strict';

  var Pix = R.Pix;
  var FW = 48, FH = 48, FH2 = 56, AX = 24, HOVER = 3;

  // ---- animation tables (frame counts / durations: DESIGN 13.3) -------------------------------
  function rep(n, ms) { var a = []; while (n--) a.push(ms); return a; }
  // extras (not in the contract): loopFrom = first frame of the looping tail, tail = its length in ms, contact = contact frame
  function A(dur, loop, loopFrom, contact) {
    var t = 0, tail = 0, i;
    for (i = 0; i < dur.length; i++) { t += dur[i]; if (loopFrom && i >= loopFrom) tail += dur[i]; }
    return { n: dur.length, dur: dur, loop: !!loop, total: t, loopFrom: loopFrom || 0, tail: tail, contact: contact === undefined ? -1 : contact, im: [], cv: [], raw: [] };
  }
  function table(who) {
    var rv = who !== 'player', r2 = who === 'rival2';
    var t = {
      idle: A(r2 ? rep(6, 160) : rep(4, rv ? 260 : 220), true),
      tell_S: A([80, 80, 120, 380, 380], true, 3),
      tell_G: A([80, 80, 120, 380, 380], true, 3),
      tell_F: A([80, 80, 120, 380, 380], true, 3),
      strike: A([70, 70, 60, 80, 100], false, 0, 3),
      guard: A([80, 120, 120, 60], false, 0, 2),
      feint: A([50, 50, 50, 50, 80, 100], false, 0, 4),
      hit: A([50, 90, 110]),
      stagger: A([60, 80, 120, 120, 120, 300, 300], true, 5),
      clash: A([50, 70, 100, 100]),
      death: A(r2 ? rep(11, 90).concat([400]) : rv ? [80, 80, 100, 120, 120, 160, 300] : [80, 80, 100, 120, 140, 160, 200, 400]),
      taunt: A(rv ? rep(12, 110) : rep(4, 120)),
      taunt2: A(rv ? [100, 100, 140, 100, 160] : rep(4, 120)),
      victory: A([120, 120, 160, 160, 200, 400])
    };
    if (who === 'rival') t.transform = A(rep(10, 100));
    return t;
  }
  // 'mirror' = The Reflection: the player's own poses and timings, redrawn in the Rival's colours (see MIRROR_MAP).
  var ANIMS = { player: table('player'), rival: table('rival'), rival2: table('rival2'), mirror: table('player'), ash: table('player'), drowned: table('player') };
  // umber cloak -> the Rival's reds; bandages -> porcelain. Steel is left alone.
  var MIRROR_MAP = {};
  MIRROR_MAP[13] = 18; MIRROR_MAP[14] = 17; MIRROR_MAP[15] = 16; MIRROR_MAP[12] = 9; MIRROR_MAP[11] = 10;
  // two more of the player's dead, for the Wake: the oldest is ash, the second was drowned.
  var DEAD = { ash: { 13: 8, 14: 6, 15: 4, 12: 9, 11: 10 }, drowned: { 13: 28, 14: 27, 15: 26, 12: 8, 11: 9 } };

  // the seventh fight's clips: [durations, loop, loopFrom, contact]; sizes: 112x72 (iai 144x72), feet centre = the middle column
  var ACRO = {
    dash: [[50, 50, 70, 70], true, 2], leap: [[90, 50, 100]], air: [[130, 130], true], fall: [[70, 70], true], land: [[70, 90, 150]],
    spin: [[60, 50, 50, 80], false, 0, 2], slash2: [[70, 50, 80, 90, 110], false, 0, 2], thrust: [[80, 80, 90, 120], false, 0, 1],
    parry: [[90, 90, 130], false, 0, 0], lock: [[160, 160], true], launch: [[70, 130]], tumble: [[70, 70, 70, 130]], skid: [[90, 90], true],
    kneel: [[560, 560], true], rise: [[160, 130, 130, 170]], bow: [[160, 180, 460, 220]], sheathe: [[130, 130, 140, 260]],
    iai: [[130, 140, 260], false, 0, 0]
  };
  (function () {
    var w, k, d, t;
    for (w in ANIMS) {
      t = ANIMS[w];
      for (k in ACRO) { d = ACRO[k]; t[k] = A(d[0], d[1], d[2], d[3]); t[k].w = k === 'iai' ? 144 : 112; t[k].h = 72; }
    }
    t = ANIMS.rival2.unmask = A([220, 200, 160, 180, 130, 130, 180, 420]); t.w = 112; t.h = 72;
  })();

  function anim(who, name) { var t = ANIMS[who]; return (t && t[name]) || null; }

  // Clamps to the last frame once ms >= total (the contract: scenes do their own modulo for loops).
  function frameAt(a, ms) {
    if (!a) return 0;
    var d = a.dur, n = a.n, i;
    if (!(ms > 0)) return 0;
    for (i = 0; i < n; i++) { if (ms < d[i]) return i; ms -= d[i]; }
    return n - 1;
  }

  // ---- part library helpers -------------------------------------------------------------------
  var PART = {};
  // D: part with a home position (top-left, in 48x48 frame coordinates of the standing pose); pose dx,dy are offsets.
  function D(name, x, y, rows) { PART[name] = { img: Pix.parse(rows), x: x, y: y }; }
  // DA: anchored part (arms pivot at the shoulder, swords at the grip, fx at their centre); pose dx,dy = where the anchor goes.
  function DA(name, ax, ay, rows) { D(name, -ax, -ay, rows); }
  function flipY(img) {
    var o = Pix.make(img.w, img.h), x, y;
    for (y = 0; y < img.h; y++) for (x = 0; x < img.w; x++) o.d[(img.h - 1 - y) * img.w + x] = img.d[y * img.w + x];
    return o;
  }
  // mirrored copies of anchored parts (a blade pointing the other way)
  function DFX(name, src) { var s = PART[src]; PART[name] = { img: Pix.flipX(s.img), x: -(s.img.w - 1 + s.x), y: s.y }; }
  function DFY(name, src) { var s = PART[src]; PART[name] = { img: flipY(s.img), x: s.x, y: -(s.img.h - 1 + s.y) }; }
  // leaning copy: one explicit x shift per row (a digit per row, top to bottom), sign = +1 forward / -1 back
  function DS(name, src, sign, digits) {
    var s = PART[src], w = s.img.w, h = s.img.h, mx = 0, r, c, v, o, k;
    for (r = 0; r < h; r++) { v = +(digits[r] || 0); if (v > mx) mx = v; }
    o = Pix.make(w + mx, h);
    for (r = 0; r < h; r++) {
      k = +(digits[r] || 0); k = sign > 0 ? k : mx - k;
      for (c = 0; c < w; c++) { v = s.img.d[r * w + c]; if (v) o.d[r * o.w + c + k] = v; }
    }
    PART[name] = { img: o, x: s.x - (sign > 0 ? 0 : mx), y: s.y };
  }

  // ---- shared fx parts (drawn after the outline pass, never outlined) --------------------------
  DA('fx.glS1', 2, 2, ['..j..', '..n..', 'jnnnj', '..n..', '..j..']);
  DA('fx.glS2', 1, 1, ['.j.', 'jnj', '.j.']);
  DA('fx.glG1', 2, 2, ['..s..', '..n..', 'snnns', '..n..', '..s..']);
  DA('fx.glG2', 1, 1, ['.s.', 'sns', '.s.']);
  DA('fx.glF1', 2, 2, ['..u..', '..n..', 'unnnu', '..n..', '..u..']);
  DA('fx.glF2', 1, 1, ['.u.', 'unu', '.u.']);
  // slash arc: a crescent swept from overhead to forward-down. Anchor = the swinging shoulder (arc radius ~16).
  DA('fx.arc', 0, 18, [
    '..................',
    '..9999............',
    '99nnnn999.........',
    '....99nnnn9.......',
    '.......99nnn9.....',
    '.........9nnn9....',
    '..........9nnn9...',
    '...........9nnn9..',
    '............9nn9..',
    '............9nnn9.',
    '.............9nn9.',
    '.............9nnn9',
    '..............9nn9',
    '..............9nn9',
    '..............9nnj',
    '..............9nnj',
    '..............9nnj',
    '..............9nj.',
    '.............9nnj.',
    '.............9nj..',
    '............9nj...',
    '............9jj...',
    '...........9j.....',
    '...........j......']);
  DA('fx.arcA', 0, 18, [                                   // first third of the swing (pre-contact smear)
    '..................',
    '..9999............',
    '99nnnn999.........',
    '....99nnnn9.......',
    '.......99nnn9.....',
    '.........9nn99....',
    '..........999.....']);
  DA('fx.arcC', 0, 18, [                                   // what is left of it on the follow-through
    '..................',
    '..................',
    '..................',
    '......8...........',
    '........8.9.......',
    '...........9......',
    '............9.....',
    '.............9....',
    '..................',
    '..............9...',
    '..............9...',
    '...............9..',
    '..................',
    '...............9..',
    '...............9..',
    '................9.',
    '...............9..',
    '...............9..',
    '..............99..',
    '..............9...',
    '.............9j...',
    '.............j....',
    '............j.....']);
  DA('fx.gflash', 4, 5, [                                  // guard: teal flash on the braced blade
    '....s....',
    '....s....',
    '.s..n..s.',
    '..s.n.s..',
    '...snns..',
    'ssnnnnnss',
    '...snns..',
    '..s.n.s..',
    '.s..n..s.',
    '....s....',
    '....s....']);
  DA('fx.stab', 0, 1, [                                    // feint: violet streak along a level thrust
    '.....uuuuuuuuu...',
    'ttuuunnnnnnnnnnn.',
    '.....uuuuuuuuu...']);
  DA('fx.spark', 3, 3, [                                   // clash spark
    '...m...',
    '.m.n.m.',
    '..nnn..',
    'mnnnnnm',
    '..nnn..',
    '.m.n.m.',
    '...m...']);
  DA('fx.daze1', 0, 0, ['.m....', 'mnm...', '.m...l']);
  DA('fx.daze2', 0, 0, ['.....m', 'l...mn', '.....m']);

  // ---- compositor -----------------------------------------------------------------------------
  // layer order, back to front
  var ORDER = ['swB', 'offB', 'cape', 'hem', 'legs', 'torso', 'head', 'capeF', 'offM', 'sw', 'arm', 'offF'];
  var FAMILY = { swB: 'sw', sw: 'sw', offB: 'off', offM: 'off', offF: 'off', cape: 'cape', hem: 'cape', capeF: 'cape',
                 legs: 'legs', torso: 'torso', head: 'head', arm: 'arm' };
  // colours whose edge counts as "lit": the outline is left open on their candle side (right) and top
  var LIT = []; [8, 9, 10, 11, 12, 18, 22, 23, 25].forEach(function (c) { LIT[c] = 1; });

  function put(img, name, x, y) { var p = PART[name]; if (p) Pix.blit(img, p.img, p.x + x, p.y + y); }
  function putList(img, list, ox, oy) {
    if (!list) return;
    for (var i = 0; i < list.length; i++) put(img, list[i][0], (list[i][1] || 0) + ox, (list[i][2] || 0) + oy);
  }
  function outline(img) {
    var w = img.w, h = img.h, s = img.d, o = new Uint8Array(s), x, y, l, r, u, d;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (s[y * w + x]) continue;
      l = x > 0 ? s[y * w + x - 1] : 0; r = x < w - 1 ? s[y * w + x + 1] : 0;
      u = y > 0 ? s[(y - 1) * w + x] : 0; d = y < h - 1 ? s[(y + 1) * w + x] : 0;
      if (r || u || (l && !LIT[l]) || (d && !LIT[d])) o[y * w + x] = 1;
    }
    img.d = o;
    return img;
  }

  var MASKS = ['porcelain', 'mourner', 'jester', 'kintsugi', 'blank'], MASK_IX = { porcelain: 0, mourner: 1, jester: 2, kintsugi: 3, blank: 4 };
  var FACE = {}, HEADS = {}, HEADC = {}, SWAP = null;   // filled in by the Rival section

  function headPart(variant, mask, r2) {
    var key = variant + '|' + mask + (r2 ? '|2' : ''), hd, b, img, f, r, c, v, pass;
    if (HEADC[key]) return HEADC[key];
    hd = HEADS[variant] || HEADS.level; b = PART[hd.b];
    img = Pix.clone(b.img);
    for (pass = 0; pass < (r2 ? 2 : 1); pass++) {
      f = pass ? FACE.shatter : (FACE[mask] || FACE.porcelain);
      for (r = 0; r < f.h; r++) for (c = 0; c < f.w; c++) {
        v = f.d[r * f.w + c];
        if (v) Pix.set(img, hd.fx - b.x + hd.sh[r] + c, hd.fy - b.y + r, v);
      }
    }
    return (HEADC[key] = { img: img, x: b.x, y: b.y });
  }

  // S = pose (see the header). Returns a fresh FW x H indexed image.
  function compose(who, S, mask, f) {
    var r2 = who === 'rival2' || !!S.as2, pre = who === 'player' ? 'p.' : 'r.', H = who === 'rival2' ? FH2 : FH;
    var img = Pix.make(FW, H), ox = S.dx || 0, oy = H - FH + (S.dy || 0) - (who === 'rival2' && !S.floor ? HOVER : 0), i, slot, e, p, q, g, out;
    if (S.none) return img;
    putList(img, S.under, ox, oy);
    for (i = 0; i < ORDER.length; i++) {
      slot = ORDER[i]; e = S[slot];
      if (!e) continue;
      if (slot === 'head' && who !== 'player') p = headPart(e[0], mask || 'porcelain', r2 && !S.whole);
      else {
        p = PART[pre + FAMILY[slot] + '.' + e[0]];
        if (r2 && SWAP) { q = SWAP(img, slot, e, ox, oy, f | 0); if (q === true) continue; if (q) p = q; }
      }
      if (p) Pix.blit(img, p.img, p.x + (e[1] || 0) + ox, p.y + (e[2] || 0) + oy);
    }
    if (S.cut) dissolve(img, S.cut + H - FH);
    putList(img, S.over, ox, oy);
    outline(img);
    if (S.ghost) {                                         // afterimage of another pose, under the body, never outlined
      g = ghostOf(compose(who, S.ghost[0], mask, f), S.ghost[2]);
      out = Pix.make(FW, H);
      Pix.blit(out, g, S.ghost[1] || 0, 0);
      Pix.blit(out, img, 0, 0);
      img = out;
    }
    putList(img, S.fx, ox, oy);
    if (S.ash) putList(img, S.ash, 0, H - FH);
    if (S.white) img = Pix.solid(img, 23);
    return img;
  }

  // silhouette of img in bruise violet (29) with a feint-violet (30) rim; thin = checkerboard (fading)
  function ghostOf(img, thin) {
    var o = Pix.make(img.w, img.h), w = img.w, h = img.h, x, y, edge;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (!img.d[y * w + x]) continue;
      if (thin && ((x + y) & 1)) continue;
      edge = !Pix.get(img, x - 1, y) || !Pix.get(img, x + 1, y) || !Pix.get(img, x, y - 1) || !Pix.get(img, x, y + 1);
      o.d[y * w + x] = edge ? 30 : 29;
    }
    return o;
  }

  // top-down dissolve: everything above row `cut` is gone, the 6 rows below it are eaten in an ordered pattern
  var EAT = [5, 1, 4, 0, 3, 2, 5, 0, 3, 1, 4, 2];
  function dissolve(img, cut) {
    var x, y, k;
    for (y = 0; y < img.h && y < cut + 6; y++) for (x = 0; x < img.w; x++) {
      if (y < cut) { img.d[y * img.w + x] = 0; continue; }
      k = y - cut;                                         // 0 = most eaten
      if (EAT[(x * 5 + y * 3) % 12] >= k) img.d[y * img.w + x] = 0;
    }
  }

  // pose helper: copy of base with some slots replaced
  function mod(base, o) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in o) r[k] = o[k]; return r; }

  var FR = { player: {}, rival: {}, rival2: {} };          // FR[who][anim] = [pose per frame]

  // =============================================================================================
  // THE ASHEN (player) — ~30 px, hunched. Umber cloak 2/f/e/d, bone bandages c/b, steel 7/8/9.
  // =============================================================================================

  // ---- legs (wrapped shins, bare feet) ----
  D('p.legs.stand', 18, 37, [
    '...fff..eee..',
    '...fff..eee..',
    '...ffe..eed..',
    '...ed...ddc..',
    '...ed...ddc..',
    '...ee...edd..',
    '...ed...ddc..',
    '...ed...ddc..',
    '...ee...edd..',
    '..edd...dddc.',
    '..eddd..ddddc']);
  D('p.legs.step', 18, 37, [
    '...fff.eee........',
    '...fff..eee.......',
    '...ffe..eeed......',
    '...ed....ddc......',
    '...ed.....ddc.....',
    '...ee.....edd.....',
    '...ed......ddc....',
    '...ed......ddc....',
    '...ee.......edd...',
    '..edd.......dddc..',
    '..eddd......ddddc.']);
  D('p.legs.narrow', 20, 37, [
    '..fffeee.',
    '..fffeee.',
    '..ffeeed.',
    '..ededdc.',
    '..ededdc.',
    '..eeeedd.',
    '..ededdc.',
    '..ededdc.',
    '..eeeedd.',
    '..edddddc',
    '.eddddddc']);
  D('p.legs.crouch', 13, 39, [
    '........fffeeee........',
    '......ffffeeeeeee......',
    '....ffff.....eeeeed....',
    '...eed.........ddc.....',
    '...ed..........ddc.....',
    '..eee..........edd.....',
    '..ed...........ddc.....',
    '..edd..........dddc....',
    '.eddd..........ddddc...']);

  // ---- torso (leather jerkin, belt) ----
  D('p.torso.up', 19, 26, [
    '...eeeee...',
    '..eeeeeed..',
    '.feeeeeed..',
    '.feeeeedd..',
    '.feeeeedd..',
    '.ffeeeeed..',
    '.ffeeeeed..',
    '..feeeeed..',
    '..feeeeed..',
    '..2222222..',
    '..feeeeed..',
    '..feeeeeed.',
    '..ffeeeeed.',
    '..f.fe.ed..']);
  DS('p.torso.back', 'p.torso.up', -1, '22221111000000');
  DS('p.torso.fwd', 'p.torso.up', 1, '33332221110000');

  // ---- cloak ----
  D('p.cape.top', 14, 25, [
    '.....2fff.',
    '....2fffff',
    '...22fffff',
    '...2ffefff',
    '..22ffefff',
    '..2fffeff.',
    '..2ffeeff.',
    '.22ffefff.',
    '.2fffefff.']);
  D('p.cape.hem', 12, 34, [
    '..22ffefffe.',
    '..2fffeffff.',
    '.22fff2efff.',
    '.2fff22efff.',
    '.2fff.2eff2.',
    '22ff..2ff.2.',
    '2ff...2ef...',
    '2f....2f....',
    '2.....2.....']);
  D('p.cape.flare', 5, 27, [
    '.............2ffff...',
    '.........222ffffeff..',
    '.....222ffffffefffff.',
    '..22fffffffeeffffffff',
    '22ffffffffefffffffff.',
    '2ff22fffffffffffffff.',
    '.2...2fff22fffffff...',
    '......2f...2fffff....',
    '............2ff......']);
  D('p.cape.wrap', 18, 25, [
    '...feeee...',
    '..feeeeeed.',
    '.ffeeeeeed.',
    '.feeeeefed.',
    '.feeeeefed.',
    '.feeeeefed.',
    '.feeeeefed.',
    '.feeeeefed.',
    '.feeeeefee.',
    '.feeeefeee.',
    '.feeeefeee.',
    '.ffeeefeee.',
    '.ffeeefeed.',
    '..feeffee..',
    '..fee.fee..',
    '..fe..fe...',
    '..f...f....']);

  // ---- head (hood, void face, one chin glint) ----
  D('p.head.level', 21, 18, [
    '....feed...',
    '...feeeed..',
    '..feeeeeed.',
    '..feee111d.',
    '.ffee11111.',
    '.ffee1111..',
    '.ffeee118..',
    '..ffeee1...',
    '..fffeed...',
    '...ffee....']);

  // ---- sword arm (bandaged; anchor = shoulder) ----
  DA('p.arm.low', 1, 0, [
    '.bb...',
    'cbb...',
    'cbb...',
    'ccb...',
    '.cbb..',
    '.ccbb.',
    '..ccbb',
    '...cdd']);
  DA('p.arm.up', 3, 12, [
    '.dd...',
    '.bb...',
    '.cb...',
    '..bb..',
    '..cb..',
    '..cb..',
    '...bb.',
    '...cb.',
    '...cb.',
    '....bb',
    '....cb',
    '....cb',
    '....cb',
    '....c.']);
  DA('p.arm.guard', 1, 0, [
    '.bb.....',
    'cbb.....',
    'cbb.....',
    'cbbbbbbd',
    '.cccbbdd']);
  DA('p.arm.back', 10, 0, [
    '.......bbbbb',
    '...cbbbbcccc',
    '.dbbbccc....',
    '.ddc........']);

  // ---- sword (notched straight sword; anchor = grip) ----
  DA('p.sw.dn45', 1, 1, [
    'd............',
    '.d.7.........',
    '..6..........',
    '.6.9.........',
    '...89........',
    '....89.......',
    '.....89......',
    '......89.....',
    '.......89....',
    '........8....',
    '.........89..',
    '..........89.',
    '...........89',
    '............8']);
  DA('p.sw.dn2', 1, 1, [
    '..7..............',
    'dd699............',
    '..68899..........',
    '.....8899........',
    '.......88.9......',
    '.........8899....',
    '...........8899..',
    '.............889.']);
  DFX('p.sw.bkdn', 'p.sw.dn2');
  DA('p.sw.upb', 7, 14, [
    '9.......',
    '89......',
    '89......',
    '.89.....',
    '.89.....',
    '..8.....',
    '..89....',
    '...89...',
    '...89...',
    '....89..',
    '....89..',
    '.....89.',
    '.....89.',
    '....7667',
    '.......d',
    '.......d']);
  DA('p.sw.up', 1, 14, [
    '.9..',
    '.89.',
    '.89.',
    '.89.',
    '.8..',
    '.89.',
    '.89.',
    '.89.',
    '.89.',
    '.89.',
    '.89.',
    '.89.',
    '.89.',
    '7667',
    '.dd.',
    '.d..']);

  // ---- off arm (far arm: dark sleeve, bandaged hand) ----
  DA('p.off.brace', 0, 0, [
    'ecb',
    'fcc']);
  DA('p.off.palm', 0, 2, [
    '.........b.',
    '........bb.',
    'eeeeeecbbb.',
    'ffffffcbb..',
    '........b..']);

  // ---- poses ----
  var P0 = { cape: ['top'], hem: ['hem'], legs: ['stand'], torso: ['up'], head: ['level'], sw: ['dn45', 29, 35], arm: ['low', 25, 28] };
  var P1 = mod(P0, { cape: ['top', 0, 1], hem: ['hem', -1, 0], torso: ['up', 0, 1], head: ['level', 0, 1], arm: ['low', 25, 29] });
  var P2 = mod(P1, { hem: ['hem', -1, 1] });
  var P3 = mod(P0, { hem: ['hem', 0, 1] });
  FR.player.idle = [P0, P1, P2, P3];

  var PS = { swB: ['upb', 22, 15], cape: ['top', -2, 0], hem: ['hem', -1, 0], legs: ['step'], torso: ['back'], head: ['level', -2, -1], arm: ['up', 23, 27] };
  var PG = { legs: ['narrow'], torso: ['up'], head: ['level'], capeF: ['wrap'], offM: ['brace', 29, 24], sw: ['up', 31, 31], arm: ['guard', 25, 28] };
  var PF = { swB: ['bkdn', 19, 37], offB: ['palm', 30, 33], cape: ['flare'], legs: ['crouch'], torso: ['fwd', 0, 6], head: ['level', 5, 7], arm: ['back', 28, 34] };
  FR.player.tell_S = [
    mod(P0, { sw: ['up', 31, 30], arm: ['guard', 25, 28] }),
    mod(PS, { swB: ['upb', 24, 16], arm: ['up', 25, 28], torso: ['up'], head: ['level'], cape: ['top'] }),
    mod(PS, { dx: -1, dy: -1 }),
    mod(PS, { fx: [['fx.glS1', 16, 3]] }),
    mod(PS, { fx: [['fx.glS2', 19, 9]] })];
  FR.player.tell_G = [
    mod(P0, { sw: ['up', 31, 33], arm: ['guard', 25, 29] }),
    mod(PG, { capeF: null, cape: ['top'], hem: ['hem', 1, 0], offM: null }),
    mod(PG, { dy: -1 }),
    mod(PG, { fx: [['fx.glG1', 31, 30]] }),
    mod(PG, { fx: [['fx.glG2', 31, 30]] })];
  FR.player.tell_F = [
    mod(P0, { dy: 1, sw: null, swB: ['bkdn', 22, 33], arm: ['back', 26, 30] }),
    mod(PF, { torso: ['fwd', 0, 4], head: ['level', 4, 5], offB: null, arm: ['back', 28, 32], swB: ['bkdn', 19, 35] }),
    mod(PF, { dy: 1 }),
    mod(PF, { fx: [['fx.glF1', 39, 33]] }),
    mod(PF, { fx: [['fx.glF2', 39, 32]] })];

  // ---- Ashen: action parts ----
  D('p.legs.lunge', 14, 37, [
    '.......fffeee........',
    '......ffff.eeee......',
    '.....fff....eeed.....',
    '....eed......ddc.....',
    '...eed.......ddc.....',
    '...ee........edd.....',
    '..eed........ddc.....',
    '..ed.........ddc.....',
    '.eee.........edd.....',
    '.edd.........dddc....',
    'eddd.........ddddc...']);
  D('p.legs.kneel', 13, 39, [
    '.........fffeee....',
    '........ffffeeee...',
    '.......ffff..eeed..',
    '......fff.....ddc..',
    '.....fff......ddc..',
    '.....ff.......edd..',
    '....fff.......ddc..',
    '.eddeef.......dddc.',
    'edddddd.......ddddc']);
  D('p.head.back', 19, 17, [
    '....feed....',
    '...feeeedd..',
    '..feee1111d.',
    '.ffee11111..',
    '.ffee1118...',
    '.ffeee11....',
    '.fffeeee....',
    '..ffeeed....',
    '...ffee.....']);
  D('p.head.bowed', 22, 19, [
    '...feee....',
    '..feeeed...',
    '.feeeeeed..',
    '.feeeeeeed.',
    'ffeeeeeedd.',
    'ffeeee111d.',
    'ffeeee118..',
    '.ffeeee1...',
    '.fffeed....',
    '..ffee.....']);
  DA('p.arm.fwd', 1, 0, [
    '.bbbbb..',
    'cbbcbbdd',
    '.cccccdd']);
  DA('p.arm.high', 0, 5, [
    '.....dd',
    '....bbd',
    '...bbc.',
    '..bbc..',
    '.bbc...',
    'bbc....',
    'cc.....']);
  DFX('p.arm.wide', 'p.arm.high');
  DFX('p.arm.dnb', 'p.arm.low');
  DA('p.sw.h', 1, 1, [
    '..7............',
    'dd799999.99999.',
    '..6888888888889',
    '..6............']);
  DFX('p.sw.bk', 'p.sw.h');
  DFY('p.sw.up2', 'p.sw.dn2');
  DFY('p.sw.up45', 'p.sw.dn45');
  DFX('p.sw.upb45', 'p.sw.up45');
  DFX('p.sw.bkdn45', 'p.sw.dn45');
  DFY('p.sw.down', 'p.sw.up');

  // ---- Ashen: strike / guard / feint / hit / stagger / clash ----
  var PL = { cape: ['flare', 1, -2], legs: ['lunge'], torso: ['fwd', 0, 2], head: ['level', 3, 3] };                 // lunging body
  var PH = { cape: ['top'], hem: ['hem', -1, 0], legs: ['step'], torso: ['up'], head: ['level'], sw: ['up45', 31, 24], arm: ['high', 26, 28] };   // blade high-forward
  FR.player.strike = [
    PS,
    mod(PH, { dx: 1 }),
    mod(PL, { sw: ['up2', 33, 30], arm: ['fwd', 27, 29], fx: [['fx.arcA', 29, 34]] }),
    mod(PL, { dx: 1, sw: ['dn2', 32, 33], arm: ['fwd', 26, 32], fx: [['fx.arc', 28, 36]] }),
    mod(PL, { dx: 1, sw: ['dn2', 30, 38], arm: ['low', 26, 31], fx: [['fx.arcC', 28, 37]] })];

  var PGD = { cape: ['top', 0, 1], hem: ['hem'], legs: ['stand'], torso: ['up', 0, 1], head: ['level', 0, 1], offM: ['brace', 29, 25], sw: ['up', 31, 32], arm: ['guard', 25, 29] };
  FR.player.guard = [
    mod(P0, { sw: ['up', 31, 33], arm: ['guard', 25, 29] }),
    PGD,
    mod(PGD, { dx: -1, fx: [['fx.gflash', 32, 24]] }),
    PGD];

  FR.player.feint = [
    PH,
    mod(PH, { dx: 1, sw: ['up45', 31, 23], arm: ['high', 26, 27] }),
    { cape: ['flare', 0, -1], legs: ['crouch'], torso: ['fwd', 0, 4], head: ['level', 4, 5], sw: ['dn2', 32, 39], arm: ['low', 28, 32], ghost: [PH, 1, false] },
    mod(PF, { offB: null, ghost: [PH, 1, true] }),
    mod(PF, { offB: null, swB: null, sw: ['h', 33, 36], arm: ['fwd', 27, 35], fx: [['fx.stab', 31, 36]] }),
    { cape: ['flare', 1, -2], legs: ['lunge'], torso: ['fwd', 0, 3], head: ['level', 3, 4], sw: ['dn2', 31, 38], arm: ['low', 27, 31] }];

  var PHIT = { dx: -2, cape: ['top', 1, 0], hem: ['hem', 2, 0], legs: ['stand'], torso: ['back'], head: ['back'], sw: ['dn2', 27, 36], arm: ['low', 23, 29] };
  FR.player.hit = [mod(PHIT, { white: true }), PHIT, mod(P0, { dx: -1, head: ['level', -1, 0] })];

  var PST0 = { dx: -1, cape: ['top', 1, 0], hem: ['hem', 2, 0], legs: ['stand'], torso: ['back'], head: ['back'], swB: ['upb45', 17, 23], arm: ['wide', 23, 28] };
  var PST1 = mod(PST0, { dx: -3, legs: ['step'], swB: ['upb', 16, 23], arm: ['wide', 22, 28] });
  var PST2 = { dx: -2, cape: ['top', 1, 3], hem: ['hem', 2, 3], legs: ['kneel'], torso: ['up', 0, 3], head: ['bowed', 0, 3], swB: ['bkdn', 21, 39], arm: ['dnb', 25, 31] };
  var PST3 = { dx: -2, cape: ['top', 2, 5], hem: ['hem', 3, 4], legs: ['kneel'], torso: ['fwd', -1, 5], head: ['bowed', 3, 6], swB: ['bkdn', 22, 40], arm: ['dnb', 26, 33] };
  var PST4 = mod(PST3, { head: ['bowed', 3, 7] });
  FR.player.stagger = [PST0, PST1, PST2, PST3, PST4, mod(PST4, { fx: [['fx.daze1', 26, 21]] }), mod(PST4, { fx: [['fx.daze2', 26, 21]] })];

  FR.player.clash = [
    mod(PH, { dx: 2, fx: [['fx.spark', 40, 15]] }),
    { dx: -4, cape: ['top', 1, 0], hem: ['hem', 2, 0], legs: ['stand'], torso: ['back'], head: ['back'], sw: ['up', 29, 24], arm: ['high', 23, 28] },
    mod(P0, { dx: -3, sw: ['up', 31, 32], arm: ['guard', 25, 28] }),
    mod(P0, { dx: -1 })];

  // =============================================================================================
  // THE RIVAL — ~38 px, narrow, upright. Wine coat g/h/i, cape g with h folds, black 2/4/6, mask c/b/a.
  // =============================================================================================

  // ---- legs (thin, black, pointed boots) ----
  D('r.legs.stand', 17, 32, [
    '....44555......',
    '....445556.....',
    '....45.556.....',
    '....45..556....',
    '....45..556....',
    '....45...56....',
    '....45...566...',
    '....45...56....',
    '....45...56....',
    '....45....56...',
    '....45....56...',
    '....45....56...',
    '....45....56...',
    '...445....566..',
    '...445.....566.',
    '..4445.....5566']);
  D('r.legs.step', 17, 32, [
    '....44555..........',
    '....4455556........',
    '....45..5556.......',
    '....45....556......',
    '....45.....56......',
    '....45.....556.....',
    '....45......56.....',
    '....45......556....',
    '....45.......56....',
    '....45.......556...',
    '....45........56...',
    '....45........56...',
    '....45........556..',
    '...445.........56..',
    '...445.........566.',
    '..4445.........5566']);
  D('r.legs.narrow', 20, 32, [
    '.44555..',
    '.445556.',
    '.44556..',
    '.4556...',
    '.4556...',
    '.4556...',
    '.4556...',
    '.4556...',
    '.4556...',
    '.4556...',
    '.4556...',
    '.4556...',
    '.4556...',
    '.45556..',
    '4455566.',
    '44555566']);
  D('r.legs.crouch', 10, 39, [
    '...........445555.........',
    '........45555.55556.......',
    '.....45555......55566.....',
    '...4555............56.....',
    '..455..............56.....',
    '.445...............56.....',
    '.45................556....',
    '445................5566...',
    '4455...............55566..']);

  // ---- torso (long coat, brass clasp, black sash) ----
  D('r.torso.up', 20, 20, [
    '...hhhh...',
    '..ghhhhp..',
    '.gghhhhhi.',
    '.gghhhhhhi',
    '.gghhhhhhi',
    '..ghhhhhi.',
    '..gghhhh..',
    '...ghhhh..',
    '...1111p..',
    '...ghhhhh.',
    '..gghhhhh.',
    '..ghhhhhhi',
    '..ghhh.hhi',
    '..gh....h.']);
  DS('r.torso.back', 'r.torso.up', -1, '22221111000000');
  DS('r.torso.back3', 'r.torso.up', -1, '33332221110000');
  DS('r.torso.fwd', 'r.torso.up', 1, '22221111000000');
  D('r.torso.lunge', 19, 29, [
    '..........hhhh.',
    '......ghhhhhhp.',
    '...gghhhhhhhhhi',
    '.gghhhhhhhhhhhi',
    'gghhhhhhhhhhhi.',
    'ghhhhhhhhhhh...',
    'ghhhhhhhh......',
    '.ghhhhhh.......',
    '..ghhh.........']);

  // ---- cape (hangs behind; top carries the high collar wing and the elbow of the hand held behind the back) ----
  D('r.cape.top', 15, 10, [
    '..i........',
    '..hi.......',
    '..ghi......',
    '...hh......',
    '...ghh.....',
    '...ghh.....',
    '....ghh....',
    '....ghh....',
    '....gghh...',
    '....ggghh..',
    '...gggghhhh',
    '..2ggggghhh',
    '..2gggggggh',
    '.22ggghgggg',
    '.2gggghggg.',
    '22ggghgggg.',
    '2gggghggg..',
    '.2ggghggg..',
    '.2gghgggg..',
    '.2gghggg...']);
  D('r.cape.hem', 13, 30, [
    '...2gghggg..',
    '...2gghggg..',
    '..22gghgg...',
    '..2ggghgg...',
    '.22gghggg...',
    '.2ggghg2g...',
    '.2gghgg2....',
    '22gghg2.....',
    '2ggg22......',
    '2g2.........']);
  D('r.cape.flare', 3, 22, [
    '..2gg.....................',
    '.2ggggh...................',
    '2gggggghh.................',
    '.2gggggghhh...............',
    '2ggggggggghhh.............',
    '.2gg2ggggggghhh...........',
    '..2.2gggghggggghhh........',
    '...2ggggghhgggggghhh......',
    '..2gggggggghhgggggghhh....',
    '.2ggg2ggggggghhgggggghh...',
    '..2g.2gggggggghhggggggghh.',
    '......2ggg2ggggghhgggggggg',
    '.......2g.2gggggggggggggg.',
    '...........2gg2gggggggggg.',
    '............2..2ggggggggg.',
    '................22ggggggg.']);
  D('r.cape.wrap', 18, 12, [
    '.i.........',
    '.hi........',
    '.hh........',
    '.ghh.......',
    '.ghh.......',
    '.ghh.......',
    '.gghh......',
    '.gghh......',
    '.gghhhhhhh.',
    '2ghhhhhhhpi',
    '2ghhghhghhi',
    '2ghhghhghhi',
    '2gghghhghhi',
    '.2ghghhghhi',
    '.2ghgghghh.',
    '.2ghhghghh.',
    '.2ghhghghh.',
    '.2gghghghh.',
    '.2gghgghhh.',
    '.2gghhghhh.',
    '.2gghhghhh.',
    '.2gghhghh..',
    '.2gghhghh..',
    '.2ggh2ghh..',
    '..2gh2gh...',
    '..2g.2g....',
    '..2........']);

  // ---- head: black cowl backing + a 7x9 mask face laid on it row by row (so every mask works on every head) ----
  D('r.head.b', 19, 9, [
    '....2445...',
    '...244445..',
    '..2444444..',
    '..24444444.',
    '..24444444.',
    '..24444444.',
    '..24444444.',
    '..24444444.',
    '..2444444..',
    '...244444..',
    '....2444...',
    '.....44....']);
  HEADS.level = { b: 'r.head.b', fx: 22, fy: 11, sh: [0, 0, 0, 0, 0, 0, 0, 0, 0] };
  HEADS.tiltB = { b: 'r.head.b', fx: 22, fy: 11, sh: [-1, -1, -1, 0, 0, 0, 0, 1, 1] };   // chin up
  HEADS.tiltF = { b: 'r.head.b', fx: 22, fy: 11, sh: [1, 1, 1, 0, 0, 0, 0, -1, -1] };    // chin down
  FACE.porcelain = Pix.parse([
    '.baaaa.',
    'baaaaaa',
    'baaaaaa',
    'ba11a11',
    'baaaaaa',
    'biaaaai',
    'cbiiii.',
    '.cbaaa.',
    '..cba..']);
  FACE.mourner = Pix.parse([
    '.baaaa.',
    'baaaaaa',
    'baaaaaa',
    'ba11a11',
    'baaaaas',
    'baiiias',
    'cbiaai.',
    '.cbaaa.',
    '..cba..']);
  FACE.jester = Pix.parse([
    '.11aaa.',
    '111aaaa',
    '111aa1a',
    '1aaa111',
    '111aa1a',
    '1i1aaai',
    '11iiii.',
    '.11aaa.',
    '..1ba..']);
  FACE.kintsugi = Pix.parse([
    '.bapaa.',
    'baapaaa',
    'baaappa',
    'ba11a11',
    'bappaaa',
    'bipaaai',
    'cbipii.',
    '.cbpaa.',
    '..cba..']);
  FACE.blank = Pix.parse([
    '.baaaa.',
    'baaaaaa',
    'baaaaaa',
    'baaaaaa',
    'baaaaaa',
    'baaaaaa',
    'cbaaaa.',
    '.cbaaa.',
    '..cba..']);
  FACE.shatter = Pix.parse([
    '...111.',
    '....111',
    '...1111',
    '....vvv',
    '...1111',
    '....111',
    '.....1.',
    '.......',
    '.......']);

  // ---- sword arm (wine sleeve, black glove; anchor = shoulder) ----
  DA('r.arm.cane', 1, 0, [
    '.hh........',
    'ghhii......',
    'ghhhhi.....',
    '.gghhhi....',
    '...gghhi...',
    '.....ghh56.',
    '......gg567',
    '.........55']);
  DA('r.arm.up', 6, 8, [
    '..56....',
    '..57....',
    '..hh....',
    '.ghh....',
    '.ghh....',
    'ghhi....',
    'ghhhii..',
    '.gghhhii',
    '...gghhh',
    '.....gg.']);
  DA('r.arm.guard', 1, 0, [
    '.hh....',
    'ghh....',
    'ghh....',
    'ghh....',
    'ghhhh57',
    '.ghhh56',
    '..gg...']);
  DA('r.arm.back', 11, 0, [
    '.......hhhhhh',
    '..5hhhhhgggg.',
    '.576ggg......',
    '.55..........']);

  // ---- estoc (anchor = grip) ----
  DA('r.sw.dnf', 1, 1, [
    '.p...',
    '.o...',
    'opo..',
    '.9...',
    '.9...',
    '.9...',
    '.9...',
    '..9..',
    '..9..',
    '..9..',
    '..9..',
    '...9.',
    '...9.',
    '...9.',
    '...9.',
    '....9',
    '....9',
    '....9',
    '....9']);
  DA('r.sw.upb', 7, 15, [
    '9........',
    '9........',
    '.9.......',
    '.9.......',
    '..9......',
    '..9......',
    '...9.....',
    '...9.....',
    '....9....',
    '....9....',
    '.....9...',
    '.....9...',
    '......9..',
    '......9..',
    '.....opo.',
    '.......o.',
    '........p']);
  DA('r.sw.up', 1, 18, [
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    '.9.',
    'opo',
    '.o.',
    '.p.']);
  DA('r.sw.bkdn3', 17, 1, [
    '................p..',
    '.............999pop',
    '..........999...p..',
    '.......999.........',
    '....999............',
    '.999...............',
    '9..................']);

  // ---- off arm ----
  DA('r.off.brace', 0, 0, [
    'h56',
    'g57']);
  DA('r.off.splay', 0, 3, [
    '..........7..',
    '.........5.7.',
    '........55..7',
    'hhhhhhi5567..',
    'gggggg55577.7',
    '........55.7.',
    '.........5...']);

  // ---- poses ----
  var R0 = { cape: ['top'], hem: ['hem'], legs: ['stand'], torso: ['up'], head: ['tiltB'], sw: ['dnf', 33, 29], arm: ['cane', 25, 22] };
  var R1 = mod(R0, { cape: ['top', 0, 1], torso: ['up', 0, 1], head: ['tiltB', 0, 1] });
  var R2 = mod(R1, { hem: ['hem', -1, 0] });
  var R3 = mod(R0, { hem: ['hem', -1, 0], head: ['level', 1, 0] });
  FR.rival.idle = [R0, R1, R2, R3];

  var RS = { swB: ['upb', 19, 15], cape: ['top', -3, 0], hem: ['hem', -2, 0], legs: ['step'], torso: ['back3'], head: ['tiltB', -3, 0], arm: ['up', 23, 23] };
  var RG = { legs: ['narrow'], torso: ['up'], head: ['level'], capeF: ['wrap'], offM: ['brace', 27, 19], sw: ['up', 30, 27], arm: ['guard', 25, 22] };
  var RF = { swB: ['bkdn3', 19, 36], offB: ['splay', 31, 34], cape: ['flare'], legs: ['crouch'], torso: ['lunge', 0, 3], head: ['tiltB', 5, 12], arm: ['back', 29, 34] };
  FR.rival.tell_S = [
    mod(R0, { sw: ['up', 30, 26], arm: ['guard', 25, 21] }),
    mod(RS, { swB: ['upb', 23, 15], arm: ['up', 26, 23], torso: ['up'], head: ['level'], cape: ['top'] }),
    mod(RS, { dx: -1 }),
    mod(RS, { fx: [['fx.glS1', 13, 2]] }),
    mod(RS, { fx: [['fx.glS2', 15, 8]] })];
  FR.rival.tell_G = [
    mod(R0, { sw: ['up', 30, 29], arm: ['guard', 25, 23] }),
    mod(RG, { capeF: null, cape: ['top'], hem: ['hem', 1, 0], offM: null }),
    mod(RG, { dy: -1 }),
    mod(RG, { fx: [['fx.glG1', 30, 26]] }),
    mod(RG, { fx: [['fx.glG2', 30, 26]] })];
  FR.rival.tell_F = [
    mod(R0, { sw: null, swB: ['bkdn3', 20, 28], arm: ['back', 26, 26] }),
    mod(RF, { torso: ['fwd', 2, 5], head: ['tiltB', 4, 6], offB: null, cape: ['top', 2, 5], legs: ['crouch', 0, 0] }),
    mod(RF, { dx: 1 }),
    mod(RF, { fx: [['fx.glF1', 41, 34]] }),
    mod(RF, { fx: [['fx.glF2', 41, 33]] })];

  // ---- Rival: action parts ----
  D('r.legs.lunge', 11, 33, [
    '..........445555..........',
    '.........4455.55556.......',
    '........445.....5556......',
    '.......445........556.....',
    '......445..........566....',
    '.....445...........56.....',
    '....445............56.....',
    '....45.............56.....',
    '...445.............56.....',
    '...45..............56.....',
    '..445..............56.....',
    '..45...............56.....',
    '.445...............566....',
    '.45................5566...',
    '4445...............55566..']);
  D('r.legs.kneel', 12, 36, [
    '..........44555......',
    '.........4455555.....',
    '........445..5556....',
    '.......445....5566...',
    '.......45......56....',
    '......445......56....',
    '......45.......56....',
    '.....445.......56....',
    '.....45........56....',
    '....445........566...',
    '.44445.........5566..',
    '445555.........55566.']);
  DA('r.arm.fwd', 1, 1, [
    '.hhhhhii.56',
    'ghhhhhhhh57',
    '.gggggg..55']);
  DA('r.arm.high', 0, 6, [
    '......56',
    '.....h57',
    '....hhi.',
    '...hhi..',
    '..hhg...',
    '.hhg....',
    'hhg.....',
    'gg......']);
  DFX('r.arm.wide', 'r.arm.high');
  DFX('r.arm.dnb', 'r.arm.cane');
  DA('r.sw.h', 1, 1, [
    '..o.................',
    'pop99999999999999999',
    '..o.................']);
  DA('r.sw.dn2', 1, 1, [
    '..o.................',
    'pop99...............',
    '..o..99.............',
    '.......99...........',
    '.........99.........',
    '...........99.......',
    '.............99.....',
    '...............99...',
    '.................99.',
    '...................9']);
  DA('r.sw.up45', 1, 13, [
    '.............9',
    '............9.',
    '...........9..',
    '..........9...',
    '.........9....',
    '........9.....',
    '.......9......',
    '......9.......',
    '.....9........',
    '....9.........',
    '...9..........',
    '.o9...........',
    '..p...........',
    '.o.o..........',
    'p.............']);
  DFY('r.sw.up2', 'r.sw.dn2');
  DFX('r.sw.bkdn2', 'r.sw.dn2');
  DFY('r.sw.dn45', 'r.sw.up45');
  DFX('r.sw.upb45', 'r.sw.up45');
  DFY('r.sw.down', 'r.sw.up');
  DA('r.off.tomask', 0, 0, [
    '.57',
    '556',
    'h5.',
    'gh.']);

  // ---- Rival: strike / guard / feint / hit / stagger / clash ----
  var RL = { cape: ['flare', -2, -11], legs: ['lunge'], torso: ['fwd', 1, 1], head: ['level', 3, 1] };                 // lunging body
  var RH = { cape: ['top'], hem: ['hem', -1, 0], legs: ['step'], torso: ['up'], head: ['level'], sw: ['up45', 32, 17], arm: ['high', 25, 22] };   // blade high-forward
  FR.rival.strike = [
    RS,
    mod(RH, { dx: 1 }),
    mod(RL, { sw: ['up45', 35, 24], arm: ['fwd', 26, 23], fx: [['fx.arcA', 30, 30]] }),
    mod(RL, { sw: ['dn45', 35, 26], arm: ['fwd', 26, 25], fx: [['fx.arc', 30, 31]] }),
    mod(RL, { sw: ['dn45', 34, 29], arm: ['fwd', 25, 28], fx: [['fx.arcC', 30, 32]] })];

  var RGD = mod(R0, { sw: ['up', 30, 27], arm: ['guard', 25, 22] });
  FR.rival.guard = [
    mod(R0, { sw: ['up', 30, 29], arm: ['guard', 25, 23] }),
    RGD,
    mod(RGD, { dx: -1, fx: [['fx.gflash', 31, 18]] }),
    RGD];

  FR.rival.feint = [
    RH,
    mod(RH, { dx: 1, head: ['tiltB'] }),
    { legs: ['narrow'], torso: ['up'], head: ['tiltF', 1, 0], capeF: ['wrap', 1, 0], ghost: [RH, 1, false] },
    mod(RF, { offB: null, ghost: [RH, 1, true] }),
    mod(RF, { dx: -4, offB: null, swB: null, sw: ['up45', 39, 36], arm: ['fwd', 30, 35], fx: [['fx.glF1', 50, 24]] }),
    mod(RL, { sw: ['dn45', 34, 29], arm: ['fwd', 25, 28] })];

  var RHIT = { dx: -1, cape: ['top', -1, 0], hem: ['hem'], legs: ['stand'], torso: ['back'], head: ['tiltB', -2, 0], sw: ['dnf', 31, 28], arm: ['cane', 23, 21], offF: ['tomask', 24, 15] };
  FR.rival.hit = [mod(RHIT, { white: true }), RHIT, mod(R0, { dx: -1, head: ['tiltB', -1, 0] })];

  var RST0 = { dx: -1, cape: ['top', -1, 0], hem: ['hem', 1, 0], legs: ['stand'], torso: ['back'], head: ['tiltB', -2, 0], swB: ['upb45', 16, 17], arm: ['wide', 23, 23] };
  var RST1 = mod(RST0, { dx: -3, legs: ['step'] });
  var RST2 = { dx: -2, cape: ['top', 0, 4], hem: ['hem', 1, 3], legs: ['kneel'], torso: ['up', 0, 4], head: ['tiltF', 0, 4], swB: ['bkdn3', 19, 33], arm: ['dnb', 26, 27] };
  var RST3 = { dx: -2, cape: ['top', 1, 6], hem: ['hem', 2, 4], legs: ['kneel'], torso: ['fwd', 0, 5], head: ['tiltF', 3, 6], swB: ['bkdn2', 21, 36], arm: ['dnb', 28, 30] };
  var RST4 = mod(RST3, { head: ['tiltB', 2, 6] });
  FR.rival.stagger = [RST0, RST1, RST2, RST3, RST4, mod(RST4, { fx: [['fx.daze1', 22, 11]] }), mod(RST4, { fx: [['fx.daze2', 22, 11]] })];

  FR.rival.clash = [
    mod(RH, { dx: 1, fx: [['fx.spark', 40, 10]] }),
    { dx: -4, cape: ['top', -1, 0], hem: ['hem', 1, 0], legs: ['stand'], torso: ['back'], head: ['tiltB', -2, 0], sw: ['up', 30, 18], arm: ['high', 23, 23] },
    mod(R0, { dx: -3, sw: ['up', 30, 27], arm: ['guard', 25, 22] }),
    mod(R0, { dx: -1 })];

  // ---- Ashen: death / taunt / taunt2 / victory ----
  DA('p.off.hood', 0, 7, [
    '...cb',
    '...bb',
    '..ec.',
    '..ee.',
    '.ee..',
    '.ef..',
    'ee...',
    'ef...']);
  D('p.ashpile', 0, 0, [
    '....8787....',
    '..78888787..',
    '.7878787878.']);
  DA('fx.ashA', 0, 0, [
    '......8.......',
    '..7.......8...',
    '.........7....',
    '....8.........',
    '.8.....7....8.',
    '...7......8...',
    '......8.......',
    '..8......7..8.',
    '.....7........']);
  DA('fx.ashB', 0, 0, [
    '....7.........',
    '.........8....',
    '..8...........',
    '......7....8..',
    '...8.....7....',
    '.7.....8......',
    '..........8...',
    '....8..7......',
    '.8.........7..']);

  // knees hit the floor, the sword slips; slump; then the body is eaten top-down and drifts off as ash
  var PD1 = { dx: -1, cape: ['top', 1, 3], hem: ['hem', 2, 3], legs: ['kneel'], torso: ['up', 0, 3], head: ['back', 1, 3], sw: ['dn2', 27, 40], arm: ['low', 23, 32] };
  var PD2 = { dx: -1, cape: ['top', 2, 5], hem: ['hem', 3, 4], legs: ['kneel'], torso: ['fwd', -1, 5], head: ['bowed', 3, 7], over: [['p.sw.h', 31, 46]], arm: ['low', 26, 34] };
  FR.player.death = [
    mod(PHIT, { dx: -1 }),
    PD1,
    PD2,
    mod(PD2, { cut: 28, fx: [['fx.ashA', 17, 17]] }),
    mod(PD2, { cut: 33, fx: [['fx.ashB', 16, 20], ['fx.ashA', 20, 10]] }),
    mod(PD2, { cut: 38, fx: [['fx.ashA', 16, 26], ['fx.ashB', 19, 14]] }),
    mod(PD2, { cut: 43, fx: [['fx.ashB', 17, 32], ['fx.ashA', 20, 20]] }),
    { dx: -1, over: [['p.sw.h', 31, 46], ['p.ashpile', 18, 45]], fx: [['fx.ashB', 18, 34]] }];

  // pulls the hood lower
  FR.player.taunt = [
    P0,
    mod(P0, { offF: ['hood', 27, 28] }),
    mod(P1, { head: ['bowed', 0, 1], offF: ['hood', 27, 30] }),
    mod(P1, { head: ['bowed', 0, 1] })];

  // flicks ash off the blade
  FR.player.taunt2 = [
    P0,
    mod(P0, { sw: ['dn2', 30, 34], arm: ['low', 26, 27] }),
    mod(P0, { sw: ['h', 31, 30], arm: ['fwd', 25, 29], fx: [['fx.ashA', 34, 20]] }),
    mod(P0, { sw: ['dn2', 29, 35], fx: [['fx.ashB', 34, 24]] })];

  // plants the sword, kneels beside it
  var PV3 = { cape: ['top', 1, 3], hem: ['hem', 2, 3], legs: ['kneel'], torso: ['up', 0, 3], head: ['level', 0, 3], sw: ['down', 34, 34], arm: ['fwd', 27, 33] };
  FR.player.victory = [
    P0,
    mod(P0, { sw: ['down', 32, 27], arm: ['guard', 26, 24] }),
    mod(P1, { sw: ['down', 33, 34], arm: ['low', 29, 27] }),
    PV3,
    mod(PV3, { torso: ['fwd', -1, 4], head: ['bowed', 1, 5], cape: ['top', 2, 4] }),
    mod(PV3, { torso: ['fwd', -1, 4], head: ['bowed', 1, 6], cape: ['top', 2, 4], hem: ['hem', 3, 4] })];

  // ---- Rival: death (it only yields) / taunt / taunt2 / victory / transform ----
  D('r.cape.swirlA', 14, 25, [
    '......2gghhhhhg..2g.',
    '....2gghhhhhhhhgggg.',
    '..2gghhhhgghhhhhgg..',
    '.2ghhhhgghhhhhgg....',
    '2ghhggghhhhhhg......',
    '.2ggg.2ghhhhhg......',
    '......2ghhhghg......',
    '.....2ghhhghhg......',
    '.....2ghhghhhgg.....',
    '....2ghhghhhhhg.....',
    '....2ghghhhhhhgg....',
    '...2ghhghhhhgghg....',
    '...2ghghhhhgghhhg...',
    '..2ghhghhhgghhhhg...',
    '..2ghghhhgghhhhhgg..',
    '.2ghhghhgghhhhhhhg..',
    '.2ghghhgghhhhhhghg..',
    '2ghhghgghhhhhhghhgg.',
    '2ghghgghhhhhhghhhhg.',
    '2gghgghhhhhgghhhhgg.',
    '.2ggghhhhgggghhhgg2.',
    '..2gggggggg2gggg2...',
    '....2222....2222....']);
  D('r.cape.swirlB', 18, 22, [
    '....2gh..2g.',
    '..2gghhggg..',
    '.2ghhhhg....',
    '2ghhggg.....',
    '.2gg2ghg....',
    '....2ghhg...',
    '....2ghhg...',
    '...2ghghg...',
    '...2ghhgg...',
    '..2ghghhg...',
    '..2ghhghgg..',
    '.2ghghhhhg..',
    '.2ghhghhgg..',
    '..2ghhghg...',
    '..2gghgg....',
    '...2ggg.2g..',
    '....22...g..']);
  D('r.cape.swirlC', 20, 22, [
    '...g.....',
    '..gh..2..',
    '.2hg.....',
    '..g...g..',
    '.....gh..',
    '....2hg..',
    '..g..g...',
    '.gh......',
    '..g....g.',
    '......g..']);
  DA('r.arm.clapA', 1, 0, [
    '.hh.........',
    'ghhi...hh67.',
    'ghhi..hhg56.',
    '.ghhi.g..5..',
    '.gghhh......',
    '...ghh67....',
    '....g556....',
    '......5.....']);
  DA('r.arm.clapB', 1, 0, [
    '.hh.........',
    'ghhi........',
    'ghhi........',
    '.ghhi..677..',
    '.gghhhh567..',
    '...ggg.56...']);
  DA('r.off.wagA', 0, 6, [
    '....7.',
    '....7.',
    '...56.',
    '..h55.',
    '.hhi..',
    'hhg...',
    'hg....']);
  DA('r.off.wagB', 0, 6, [
    '.....7',
    '....7.',
    '...56.',
    '..h55.',
    '.hhi..',
    'hhg...',
    'hg....']);
  DA('fx.clap', 1, 1, ['n.n', '...', 'n.n']);
  DA('fx.crack1', 0, 0, ['...1...', '...1...', '....1..']);
  DA('fx.crack2', 0, 0, ['...1...', '...1.1.', '....1n.', '...11..', '.n..1..', '.....1.']);
  DA('fx.shardA', 5, 3, [
    '..a.....a.',
    '.....n....',
    'a........b',
    '...n..a...',
    '.b......n.',
    '....a.....']);
  DA('fx.shardB', 7, 4, [
    'a.........a...',
    '......b.......',
    '..n.........b.',
    '..............',
    '.a....n.......',
    '...........a..',
    'b......b......']);

  FR.rival.death = [
    mod(RHIT, { offF: null }),
    RST2,
    mod(RST3, { head: ['tiltB', 2, 6] }),
    { dx: -2, legs: ['kneel'], head: ['tiltB', 2, 6], capeF: ['swirlA'] },
    { dx: -2, capeF: ['swirlB'] },
    { dx: -2, capeF: ['swirlC'] },
    { none: true }];

  // slow clap: the estoc stands planted in the floor, both hands free
  var RC = mod(R0, { sw: ['down', 34, 30], arm: ['clapA', 25, 22] });
  var RCb = mod(R0, { sw: ['down', 34, 30], arm: ['clapB', 25, 22], head: ['level', 1, 0] });
  var RCc = mod(RCb, { fx: [['fx.clap', 35, 24]] });
  FR.rival.taunt = [RC, RC, RCc, RCb, RC, RC, RC, RC, RCc, RCb, RC, mod(RC, { head: ['level', 1, 0] })];

  // wags a finger, mask tilting with it
  function RW(v, head) { return mod(R0, { offF: [v, 29, 23], head: head }); }
  FR.rival.taunt2 = [RW('wagA', ['tiltB']), RW('wagB', ['level', 1, 0]), RW('wagA', ['tiltF', 1, 0]), RW('wagB', ['level', 1, 0]), RW('wagA', ['tiltB'])];

  // mocking bow: free hand sweeps out, the estoc goes back and up, and on the last frame it looks up at you
  var RB3 = { cape: ['flare', -1, -4], legs: ['step'], torso: ['lunge', -1, -4], head: ['tiltF', 4, 6], offB: ['splay', 29, 31], swB: ['upb45', 17, 29], arm: ['back', 27, 27] };
  FR.rival.victory = [
    R0,
    mod(R0, { offB: ['splay', 27, 24] }),
    mod(R0, { cape: ['top', 1, 1], torso: ['fwd', 0, 1], head: ['tiltF', 3, 2], offB: ['splay', 28, 26] }),
    RB3,
    mod(RB3, { head: ['tiltF', 5, 7] }),
    mod(RB3, { head: ['tiltB', 4, 6] })];

  // the mask breaks: kneeling (it arrives here from the last stagger frame), hand to mask, cracks, white-hot shatter, rise unmasked
  var RT = mod(RST4, { head: ['tiltF', 3, 6], offF: ['tomask', 29, 22] });
  var RT5 = mod(RST4, { as2: true, head: ['tiltB', 1, 6], arm: ['wide', 26, 30], swB: ['upb45', 19, 24], fx: [['fx.shardB', 28, 18]] });
  FR.rival.transform = [
    mod(RST4, { offF: ['tomask', 28, 22] }),
    RT,
    mod(RT, { fx: [['fx.crack1', 25, 17]] }),
    mod(RT, { dx: -1, fx: [['fx.crack2', 24, 17]] }),
    mod(RT, { white: true, fx: [['fx.shardA', 28, 20]] }),
    RT5,
    mod(R0, { as2: true, dy: 2, torso: ['fwd', 0, 0], head: ['tiltF', 2, 1] }),
    mod(R0, { as2: true, dy: 0 }),
    mod(R0, { as2: true, dy: -2, head: ['level'] }),
    mod(R0, { as2: true, dy: -3 })];

  // =============================================================================================
  // THE UNMASKED (rival2) — the Rival's poses with part swaps: shattered mask + witchfire eye (headPart),
  // legs -> cloak tendrils, a 1-px witchfire edge on the blade, 3 px hover, and a violet afterimage of the
  // previous frame (frameImg). Witchfire (v = 31) appears nowhere else.
  // =============================================================================================
  D('r.legs.tA0', 18, 31, [
    '...gghhgg...',
    '..gghghhgg..',
    '..gg.gh.gg..',
    '..g2.gg.2g..',
    '.gg..gg..gg.',
    '.g2..2g..g2.',
    '.g...2g...g.',
    '.gg...g2..gg',
    '..g...g...2g',
    '..g2..gg...g',
    '..2g...g..2g',
    '...g...g2.g.',
    '...g2...g.g.',
    '...2....g.2.',
    '..2....2t...',
    '.t.....t....']);
  DS('r.legs.tA1', 'r.legs.tA0', 1, '0000011122211000');
  DS('r.legs.tA2', 'r.legs.tA0', -1, '0000001112221100');
  D('r.legs.tS0', 16, 34, [
    '....gghhgg......',
    '..ggg2gghggg....',
    '.gg2..2gg.2ggg..',
    'gg2....2g...2gg.',
    'g2......g2....g2',
    't........t.....t']);
  DS('r.legs.tS1', 'r.legs.tS0', -1, '000112');
  // which tendrils stand in for which legs: [variant, dx, dy]
  var TEND = { stand: ['tA', 0, 0], step: ['tA', 1, 0], narrow: ['tA', 1, 0], lunge: ['tS', -2, -1], crouch: ['tS', -1, 5], kneel: ['tS', 0, 3] };
  D('r.cape.heapA', 15, 30, [
    '.......2gg........',
    '......2ghhg.......',
    '.....2ghhhgg......',
    '....2gghhghg......',
    '....2ghhghhgg.....',
    '...2gghhghhhg.....',
    '...2ghhgghhhgg....',
    '..2gghhghhghhg....',
    '..2ghhgghhghhgg...',
    '.2gghhghhhgghhg...',
    '.2ghhgghhhhghhgg..',
    '2gghhghhhhhgghhg2.',
    '2ghhgghhhhhhghhgg2',
    '2ggggggg2ggggggg2.',
    '.2222222.2222222..',
    '..................',
    '..................',
    '..................']);
  D('r.cape.heapB', 13, 38, [
    '........2ggg..........',
    '......2gghhhgg........',
    '....2gghhghhhggg......',
    '...2ghhhgghhhghhgg....',
    '..2gghhgghhhhgghhhg...',
    '.2ghhhgghhhhhhgghhgg..',
    '2gghhgghhhhhghhgghhhg2',
    '2ggggggg2ggggg2gggggg2',
    '.2222222.22222.222222.',
    '......................']);
  D('r.cape.heapC', 11, 43, [
    '......2ggg....2gg.........',
    '...2ggghhhggggghhgg2......',
    '.2gghhhgghhhghhhgghhggg2..',
    '2gggggg2ggggggg2gggggggg2.',
    '.222222.2222222.22222222..']);
  D('r.maskfloor', 0, 0, [
    '.baaaaaa.',
    'ba11a11ai',
    'cbaaaaiic',
    '.ccbbbcc.']);

  var EDGE = {};
  // witchfire edge of a blade: its steel pixels (9) only, in 31, nudged one pixel to the shadow side
  function edgeOf(name) {
    var p = PART[name], o, k, flat;
    if (EDGE[name] !== undefined) return EDGE[name];
    if (!p) return (EDGE[name] = null);
    o = Pix.make(p.img.w, p.img.h);
    for (k = 0; k < o.d.length; k++) if (p.img.d[k] === 9) o.d[k] = 31;
    flat = p.img.w > p.img.h;                               // lying blades glow underneath, standing ones behind
    return (EDGE[name] = { img: o, x: p.x - (flat ? 0 : 1), y: p.y + (flat ? 1 : 0) });
  }
  SWAP = function (img, slot, e, ox, oy, f) {
    var m, p, name;
    if (slot === 'legs') {
      m = TEND[e[0]] || TEND.stand;
      name = 'r.legs.' + m[0] + (m[0] === 'tA' ? f % 3 : f % 2);
      p = PART[name];
      Pix.blit(img, p.img, p.x + m[1] + (e[1] || 0) + ox, p.y + m[2] + (e[2] || 0) + oy);
      return true;
    }
    if (slot === 'sw' || slot === 'swB') {
      p = edgeOf('r.sw.' + e[0]);
      if (p) Pix.blit(img, p.img, p.x + (e[1] || 0) + ox, p.y + (e[2] || 0) + oy);
    }
    return null;
  };

  // idle: hover bob, tendril ripple (frame index), slow head tilts
  FR.rival2.idle = [
    R0,
    mod(R0, { dy: -1 }),
    mod(R0, { dy: -1, hem: ['hem', -1, 0], head: ['level', 1, 0] }),
    mod(R0, { hem: ['hem', -1, 0], head: ['level', 1, 0] }),
    mod(R0, { dy: 1 }),
    mod(R0, { dy: 1, head: ['tiltF', 1, 0] })];

  // feint: the body blinks out on the 4th frame (only the afterimage is left)
  FR.rival2.feint = FR.rival.feint.slice();
  FR.rival2.feint[3] = mod(FR.rival.feint[3], { blink: true, ghost: null });

  // victory: rises 6 px, arms wide
  var R2V = mod(R0, { sw: ['up45', 32, 17], arm: ['high', 25, 22], offB: ['splay', 26, 22], head: ['tiltB'] });
  FR.rival2.victory = [R0, mod(R0, { dy: -1, offB: ['splay', 27, 25] }), mod(R2V, { dy: -2 }), mod(R2V, { dy: -4 }), mod(R2V, { dy: -6 }), mod(R2V, { dy: -6, head: ['level', 1, 0] })];

  // death: collapse, the cloak empties, the whole porcelain mask is left on the floor
  FR.rival2.death = [
    mod(RHIT, { offF: null }),
    RST0,
    RST1,
    RST2,
    mod(RST3, { dy: 1 }),
    mod(RST3, { dy: 3, head: ['tiltF', 3, 7] }),
    { floor: true, dx: -2, capeF: ['heapA'], head: ['tiltF', 1, 16], whole: false },
    { floor: true, dx: -2, capeF: ['heapA', 0, 3], over: [['r.maskfloor', 20, 28]] },
    { floor: true, dx: -2, capeF: ['heapB'], over: [['r.maskfloor', 21, 33]] },
    { floor: true, dx: -2, capeF: ['heapB', 0, 2], over: [['r.maskfloor', 22, 38]] },
    { floor: true, dx: -2, capeF: ['heapC'], over: [['r.maskfloor', 23, 42]] },
    { floor: true, dx: -2, capeF: ['heapC'], over: [['r.maskfloor', 23, 43]] }];

  // =============================================================================================
  // THE SEVENTH FIGHT — acrobatic clips. The hand-placed parts above only know a standing body, so these frames
  // are drawn from KEY POSES instead: hip, neck, feet, hands, blade angle and the cloak's line, rasterised once
  // into the same palette indices, outline and fx passes (then cached like every other frame).
  //   Pose coordinates: x from the feet centre (forward = +), y = height above the floor row.
  //   h hip   n neck   b spine bow (+ = arched back)   f / g near / far foot   k [near, far] knee side (-1 = bent back)   deep = knees folded all the way
  //   a sword hand   e elbow side   s blade angle (0 forward, 90 up, 180 back)   l blade length   sb blade behind body
  //   o off hand (of = in front)   c cloak line, relative to the neck   w its half widths   cf cloak over the body
  //   v head variant   r head turn in degrees (+ = chin up)   q [x, y] head nudge   fx see FXD   mir = drawn as The Reflection
  // =============================================================================================
  var RAD = Math.PI / 180;
  var BODY = {
    player: { leg: 6.3, arm: 5.6, head: [4.2, 1.6], blade: 17, spine: [3.3, 3.5, 3.4], belt: [0.7, 0.84],
              tor: [15, 14, 14, 13], sash: 2, near: [14, 13, 12], far: [15, 15, 14], lr: [1.7, 1.35], far2: [14, 14, 13],
              armN: [12, 11, 11], armF: [15, 14, 14], ar: 1.45, hand: 13, handF: 12, skirt: 3.6, cloak: [2, 15, 14], w: [3, 4.4], sh: [0.8, 1.6] },
    rival: { leg: 8.7, arm: 6.6, head: [6.2, 0.4], blade: 20, spine: [3.5, 3.1, 2.7], belt: [0.76, 0.88],
             tor: [16, 17, 17, 18], sash: 1, near: [5, 5, 6], far: [4, 4, 5], lr: [1.6, 1.1], far2: [4, 4, 5],
             armN: [16, 17, 18], armF: [16, 16, 17], ar: 1.6, hand: 7, handF: 6, skirt: 6, cloak: [2, 16, 17], w: [3, 5.2], sh: [0.6, 1.8] }
  };
  function len(x, y) { return Math.sqrt(x * x + y * y) || 0.001; }

  // smooth line through the points (Catmull-Rom), as [x, y, tx, ty, t] samples
  function line(p) {
    var out = [], n = p.length - 1, i, j, u, a, b, c, d, x, y, dx, dy, L, m;
    for (i = 0; i < n; i++) for (j = i ? 1 : 0, m = Math.max(6, Math.ceil(2.5 * len(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]))); j <= m; j++) {
      u = j / m; b = p[i]; c = p[i + 1]; a = p[i - 1] || [2 * b[0] - c[0], 2 * b[1] - c[1]]; d = p[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]];
      x = 0.5 * (2 * b[0] + (c[0] - a[0]) * u + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * u * u + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * u * u * u);
      y = 0.5 * (2 * b[1] + (c[1] - a[1]) * u + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * u * u + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * u * u * u);
      dx = 0.5 * ((c[0] - a[0]) + 2 * (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * u + 3 * (3 * b[0] - a[0] - 3 * c[0] + d[0]) * u * u);
      dy = 0.5 * ((c[1] - a[1]) + 2 * (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * u + 3 * (3 * b[1] - a[1] - 3 * c[1] + d[1]) * u * u);
      L = len(dx, dy);
      out.push([x, y, dx / L, dy / L, (i + u) / n]);
    }
    return out;
  }
  // the one brush: every pixel within rad(t) of the line gets col(t, v, l, x, y); v = side (-1..1), l = side towards the candle
  function tube(img, p, rad, col) {
    var s = line(p), W2 = img.w >> 1, H1 = img.h - 1, x0 = 999, x1 = -999, y0 = 999, y1 = -999, R0 = 0, i, x, y, q, d, bd, bq, r, v, c;
    for (i = 0; i < s.length; i++) {
      q = s[i]; r = rad(q[4]); if (r > R0) R0 = r;
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (y = Math.floor(y0 - R0); y <= y1 + R0 + 1; y++) for (x = Math.floor(x0 - R0); x <= x1 + R0 + 1; x++) {
      bd = 1e9;
      for (i = 0; i < s.length; i++) { q = s[i]; d = (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]); if (d < bd) { bd = d; bq = q; } }
      r = rad(bq[4]); if (bd > r * r) continue;
      v = ((y - bq[1]) * bq[2] - (x - bq[0]) * bq[3]) / r;
      c = col(bq[4], v, bq[2] * 0.6 - bq[3] * 0.8 >= 0 ? v : -v, x, y);
      if (c) Pix.set(img, W2 + x, H1 - y, c);
    }
  }
  function taper(a, b) { return function (t) { return a + (b - a) * t; }; }
  function shade(c) { return function (t, v, l) { return l < -0.3 ? c[0] : l > 0.35 ? c[2] : c[1]; }; }
  function joint(a, b, L, side) {                          // two equal bones from a to b; side = which way the middle goes
    var dx = b[0] - a[0], dy = b[1] - a[1], d = len(dx, dy), k = d < 2 * L ? Math.sqrt(L * L - d * d / 4) : 0;
    return [(a[0] + b[0]) / 2 - side * dy / d * k, (a[1] + b[1]) / 2 + side * dx / d * k];
  }
  function limb(img, a, m, b, r0, r1, c, c2) {
    tube(img, [a, m], taper(r0, (r0 + r1) / 2), shade(c)); tube(img, [m, b], taper((r0 + r1) / 2, r1), shade(c2 || c));
  }
  function dot(img, x, y, c, w, h) { Pix.fill(img, (img.w >> 1) + Math.round(x), img.h - 1 - Math.round(y) - (h || 1) + 1, w || 1, h || 1, c); }

  function legOf(img, B, hip, foot, side, near, deep) {
    var y = Math.max(foot[1], 0), an = [foot[0], y + 1.4], r = len(an[0] - hip[0], an[1] - hip[1]) / 2, kn = joint(hip, an, deep || y > 1 ? B.leg : Math.min(B.leg, r * (near ? 1.14 : 1.04)), side), c = near ? B.near : B.far, c2 = near && B.leg < 7 ? [13, 13, 12] : near ? c : B.far2, d, L;
    limb(img, hip, kn, an, near ? B.lr[0] : B.lr[0] - 0.2, B.lr[1], c, c2);
    if (y < 2) {                                            // planted: a flat foot, toe forward
      dot(img, an[0] - 1, y, c2[1], 4); dot(img, an[0] + 2, y, c2[2], near ? 2 : 1); dot(img, an[0] - 1, y + 1, c2[1], 3);
    } else {                                                // in the air: the foot follows the shin
      d = [an[0] - kn[0], an[1] - kn[1]]; L = len(d[0], d[1]);
      tube(img, [an, [an[0] + d[0] / L * 1.5 + 1.6, an[1] + d[1] / L * 1.5]], taper(B.lr[1], 0.7), shade(c2));
    }
  }
  // the Unmasked has no legs: tendrils reach for where the feet would be, whipping behind them
  function tendrils(img, hip, S, f) {
    var i, t, w, e, m;
    for (i = 0; i < 4; i++) {
      t = i < 2 ? S.g : S.f; w = ((i + f) & 1 ? 1 : -1) * 2.4; m = i & 1 ? 0.72 : 1;
      e = [hip[0] + (t[0] - hip[0]) * m + (i - 1.5) * 2.2 - 1, hip[1] + (Math.max(t[1], 0) - hip[1]) * m];
      tube(img, [[hip[0] + (i - 1.5) * 1.3, hip[1]], [(hip[0] * 2 + e[0]) / 3 + w, (hip[1] * 2 + e[1]) / 3], [(hip[0] + e[0] * 2) / 3 - w, (hip[1] + e[1] * 2) / 3], e],
        taper(2.3, 0.45), (function (k) { return function (t, v, l) { return t > 0.88 ? 29 : l < -0.2 ? 2 : l > 0.4 && t < 0.6 && k ? 17 : 16; }; })(i & 1));
    }
  }
  function cloakOf(img, B, S, n) {
    var p = S.c.map(function (q) { return [n[0] + q[0], n[1] + q[1]]; }), w = S.w || B.w, C = B.cloak, rag = S.rag === undefined ? 0.3 : S.rag;
    tube(img, p, function (t) { return w[0] + (w[1] - w[0]) * Math.min(1, t * 1.35); }, function (t, v, l, x, y) {
      var u = (v + 1) * 1.5 + 0.1, i = Math.floor(u), k = Math.abs(u - i - 0.5) * 2, z = (v * 1.15 + 1.35 + 0.3 * Math.sin(t * 5)) % 1;
      if (t > 1 - rag * k - [0, 0.13, 0.05, 0.1][i]) return 0;
      return l < -0.72 ? C[0] : (z < 0.3 && t > 0.1) || l > 0.8 ? C[2] : C[1];
    });
  }
  function bladeOf(img, B, S, r2) {
    var a = S.s * RAD, dx = Math.cos(a), dy = Math.sin(a), m = Math.max(Math.abs(dx), Math.abs(dy)), L = (S.l || B.blade), i, x, y, st = Math.abs(dy) > Math.abs(dx);
    dx /= m; dy /= m; L = Math.round(L * m);
    var X = Math.round(S.a[0]), Y = Math.round(S.a[1]), pl = B.leg < 7, gx = st ? 1 : 0, gy = st ? 0 : 1;
    if (S.l === 0) return;
    for (i = -2; i <= L; i++) {
      x = X + Math.round(dx * i); y = Y + Math.round(dy * i);
      if (i < 0) { dot(img, x, y, pl ? 13 : i < -1 ? 25 : 24); continue; }
      if (i < 2) continue;
      if (pl) {
        if (i < L && i !== 12) dot(img, x - gx, y - gy, 8);
        dot(img, x, y, 9);
      } else {
        if (r2) dot(img, x - gx, y - gy, 31);
        dot(img, x, y, 9);
      }
    }
    x = X + Math.round(dx); y = Y + Math.round(dy);
    for (i = -1; i <= 1; i++) dot(img, x + gx * i * (pl ? 1 : 1), y + gy * i, pl ? (i < 0 ? 6 : 7) : i ? 24 : 25);
    if (pl) dot(img, x - gx * 2, y - gy * 2, 6);
  }

  // heads: the existing hood / cowl + mask, turned to any angle (three-shot scale2x first, so the pixels stay clean)
  function twice(s) {
    var o = Pix.make(s.w * 2, s.h * 2), x, y, a, b, c, d, p, k;
    for (y = 0; y < s.h; y++) for (x = 0; x < s.w; x++) {
      p = Pix.get(s, x, y); a = Pix.get(s, x, y - 1); b = Pix.get(s, x + 1, y); c = Pix.get(s, x - 1, y); d = Pix.get(s, x, y + 1);
      k = y * 2 * o.w + x * 2;
      o.d[k] = c === a && c !== d && a !== b ? a : p; o.d[k + 1] = a === b && a !== c && b !== d ? b : p;
      o.d[k + o.w] = d === c && d !== b && c !== a ? c : p; o.d[k + o.w + 1] = b === d && b !== a && d !== c ? d : p;
    }
    return o;
  }
  var TURN = {};
  function turned(img, deg, key) {
    var k = key + '|' + deg, s, o, x, y, u, v, c = Math.cos(deg * RAD), n = Math.sin(deg * RAD);
    if (TURN[k]) return TURN[k];
    s = twice(twice(img)); o = Pix.make(17, 17);
    for (y = -8; y <= 8; y++) for (x = -8; x <= 8; x++) {
      u = x * c - y * n; v = x * n + y * c;
      Pix.set(o, x + 8, y + 8, Pix.get(s, Math.floor((u + img.w / 2) * 4), Math.floor((v + img.h / 2) * 4)));
    }
    return (TURN[k] = o);
  }
  var REAR = { 1: 14, 8: 14 };
  function headOf(img, who, S, at, mask, r2) {
    var v = S.v || 'level', p, key;
    if (who === 'player') {
      p = PART['p.head.' + (v === 'rear' ? 'level' : v)].img;
      if (v === 'rear') p = Pix.remapped(p, REAR);
      key = 'p' + v;
    } else if (v === 'rear') { p = PART['r.head.b'].img; key = 'rr'; }
    else if (v === 'hood') { p = Pix.remapped(PART['p.head.level'].img, MIRROR_MAP); key = 'rh'; }   // under the mask: the player's own hood
    else if (v === 'void') { p = Pix.fill(Pix.clone(PART['r.head.b'].img), 5, 3, 5, 6, 1); key = 'rv'; }
    else { p = headPart(v, mask, r2 && !S.whole).img; key = 'r' + v + mask + (r2 && !S.whole); }
    p = turned(p, S.r || 0, key);
    Pix.blit(img, p, (img.w >> 1) + Math.round(at[0]) - 8, img.h - 1 - Math.round(at[1]) - 8);
  }

  // fx, drawn after the outline. arc: [ 'arc', cx, cy, rx, ry, from, to, width, tilt ] swept from -> to (degrees); the bright head is at `to`
  var FXD = {
    arc: function (img, a, r2) {
      var p = [], i, u, c = Math.cos((a[8] || 0) * RAD), n = Math.sin((a[8] || 0) * RAD), x, y;
      for (i = 0; i <= 8; i++) { u = (a[5] + (a[6] - a[5]) * i / 8) * RAD; x = Math.cos(u) * a[3]; y = Math.sin(u) * a[4]; p.push([a[1] + x * c - y * n, a[2] + x * n + y * c]); }
      tube(img, p, function (t) { return 0.35 + a[7] * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.5)), 0.8); }, function (t, v, l, x, y) {
        if (t < 0.12 && ((x + y) & 1)) return 0;
        return Math.abs(v) > 0.62 && a[7] > 1 ? (r2 ? 31 : t > 0.8 ? 19 : 9) : t < 0.2 ? 9 : 23;
      });
    },
    wisp: function (img, a, r2) {                            // what is left of an arc a frame later
      var i, u, x, y, c = Math.cos((a[7] || 0) * RAD), n = Math.sin((a[7] || 0) * RAD), k = Math.ceil(Math.abs(a[6] - a[5]) * a[3] / 60);
      for (i = 0; i < k; i++) {
        if (i % 7 > 2 + 4 * i / k) continue;
        u = (a[5] + (a[6] - a[5]) * i / k) * RAD; x = Math.cos(u) * a[3]; y = Math.sin(u) * a[4];
        dot(img, a[1] + x * c - y * n, a[2] + x * n + y * c, i > k * 0.7 ? (r2 ? 31 : 9) : 8);
      }
    },
    streak: function (img, a) {                              // [x0, y0, x1, y1, w] a level lance of light
      tube(img, [[a[1], a[2]], [a[3], a[4]]], function (t) { return 0.75 + a[5] * Math.sin(Math.PI * Math.pow(t, 2)); }, function (t, v) { return t < 0.35 ? 8 : Math.abs(v) > 0.6 ? 9 : 23; });
    },
    back: function (img, a, r2) {                            // the same arc, passing behind the body
      var o = Pix.make(img.w, img.h); FXD.arc(o, a, r2); Pix.blit(o, img, 0, 0); img.d = o.d;
    },
    p: function (img, a) { put(img, a[1], (img.w >> 1) + a[2], img.h - 1 - a[3]); },
    dust: function (img, a) {                                // [x, dir, size] kicked up from the floor
      var i, d = [[0, 0, 7], [2, 1, 6], [4, 0, 7], [5, 2, 6], [7, 1, 7], [9, 3, 6], [10, 0, 6], [12, 2, 5], [3, 3, 5]];
      for (i = 0; i < a[3]; i++) dot(img, a[1] + a[2] * d[i][0], d[i][1], d[i][2], i < 3 ? 2 : 1);
    },
    lines: function (img, a) { for (var i = 1; i < a.length; i++) dot(img, a[i][0], a[i][1], a[i][3] || 7, a[i][2]); }   // speed lines
  };
  DA('fx.ring', 6, 6, [                                      // a deflection: white cross with thrown sparks
    '......n......', '......n...m..', '..m...n......', '.......n.....', '....n.nn.n...', '.....nnnn....', 'nnnnnnnnnnnnn',
    '....nnnn.....', '...n.nn.n....', '.....n.......', '......n...m..', '..m...n......', '......n......']);
  DA('fx.glW', 3, 3, ['...9...', '...n...', '...n...', '9nnnnn9', '...n...', '...n...', '...9...']);
  DA('fx.sparkB', 4, 4, ['m......m.', '..n......', '......n..', '.n..n....', '....nn..m', '..n......', '......n..', 'm...m....', '.......m.']);

  function draw(who, S, mask, f, W, H) {
    var r2 = who === 'rival2', id = who === 'player' || S.mir ? 'player' : 'rival', B = BODY[id], img = Pix.make(W, H), up = r2 && !S.floor && !S.mir ? HOVER : 0;
    function P(q) { return [q[0], q[1] + up]; }
    var h = P(S.h), n = P(S.n), dx = n[0] - h[0], dy = n[1] - h[1], L = len(dx, dy), U = [dx / L, dy / L], F = [U[1], -U[0]], b = S.b || 0;
    var mid = [(h[0] + n[0]) / 2 + F[0] * b, (h[1] + n[1]) / 2 + F[1] * b], sh = [n[0] - U[0] * B.sh[1] + F[0] * B.sh[0], n[1] - U[1] * B.sh[1] + F[1] * B.sh[0]];
    var T = mod(S, { f: P(S.f), g: P(S.g), a: S.a && P(S.a) }), k = S.k || [1, 1], q, o, fx, i, sk, d;
    if (S.under) S.under.forEach(function (e) { put(img, e[0], (W >> 1) + e[1], H - 1 - e[2] - up); });
    if (S.c && !S.cf) cloakOf(img, B, S, n);
    if (id === 'rival' && !S.nc) {                          // the high collar wing
      q = [n[0] - F[0] * 2, n[1] - F[1] * 2];
      tube(img, [q, [q[0] + U[0] * 5 - F[0] * 2, q[1] + U[1] * 5 - F[1] * 2], [q[0] + U[0] * 10 - F[0] * 4, q[1] + U[1] * 10 - F[1] * 4]], taper(2, 0.6), function (t, v, l) { return t > 0.8 || l > 0.4 ? 18 : l < -0.4 ? 16 : 17; });
    }
    if (S.sb && S.a) bladeOf(img, B, T, r2);
    if (S.o && !S.of) offArm();
    if (r2 && !S.mir) tendrils(img, h, T, f);
    else { legOf(img, B, [h[0] - 0.8, h[1]], T.g, k[1], false, S.deep); legOf(img, B, [h[0] + 0.9, h[1]], T.f, k[0], true, S.deep); }
    d = [(T.f[0] + T.g[0]) / 2 - h[0], (T.f[1] + T.g[1]) / 2 - h[1]]; q = len(d[0], d[1]); d = [d[0] / q - U[0], d[1] / q - U[1]]; q = len(d[0], d[1]);
    sk = S.sk ? [h[0] + S.sk[0], h[1] + S.sk[1]] : [h[0] + d[0] / q * B.skirt, h[1] + d[1] / q * B.skirt];
    tube(img, [h, sk], taper(B.spine[2], B.spine[2] + 1), function (t, v, l) { return t > 0.93 - 0.4 * (Math.abs(((v + 1) * 1.5) % 1 - 0.5)) ? 0 : l < -0.4 ? B.tor[0] : l > 0.72 ? B.tor[3] : B.tor[1]; });
    tube(img, [n, mid, h], function (t) { return t < 0.5 ? B.spine[0] + (B.spine[1] - B.spine[0]) * t * 2 : B.spine[1] + (B.spine[2] - B.spine[1]) * (t * 2 - 1); }, function (t, v, l) {
      if (t > B.belt[0] && t < B.belt[1]) return B.sash;
      return l < -0.45 ? B.tor[0] : l > 0.66 ? B.tor[3] : B.tor[1];
    });
    if (id === 'rival' && S.v !== 'rear') dot(img, n[0] + F[0] * 2.4 - U[0], n[1] + F[1] * 2.4 - U[1], 25);
    headOf(img, id, S, [n[0] + U[0] * B.head[0] + F[0] * B.head[1] + (S.q ? S.q[0] : 0), n[1] + U[1] * B.head[0] + F[1] * B.head[1] + (S.q ? S.q[1] : 0)], mask, r2);
    if (S.c && S.cf) cloakOf(img, B, S, n);
    if (S.o && S.of) offArm();
    if (S.a) {
      if (!S.sb) bladeOf(img, B, T, r2);
      o = joint(sh, T.a, B.arm, S.e || -1);
      if (id === 'rival') limb(img, sh, o, T.a, B.ar + 0.8, B.ar + 0.3, [16, 16, 16]);
      limb(img, sh, o, T.a, B.ar, B.ar - 0.2, B.armN);
      dot(img, T.a[0], T.a[1], B.hand, 2, 2); if (id === 'rival') dot(img, T.a[0], T.a[1], 5, 1, 2);
    }
    if (S.over) S.over.forEach(function (e) { put(img, e[0], (W >> 1) + e[1], H - 1 - e[2] - up); });
    outline(img);
    fx = S.fx || [];
    for (i = 0; i < fx.length; i++) { q = fx[i].slice();
      if (up && q[0] === 'p') q[3] += up; else if (up && q[0] === 'streak') { q[2] += up; q[4] += up; } else if (up && q[0] !== 'dust' && q[0] !== 'lines') q[2] += up;
      FXD[q[0]](img, q, r2 && !S.mir); }
    if (S.white) img = Pix.solid(img, 23);
    return S.mir && who === 'rival2' ? Pix.remapped(img, MIRROR_MAP) : img;

    function offArm() {
      var s = [n[0] - U[0] * 2 + F[0] * 1.5, n[1] - U[1] * 2 + F[1] * 1.5], t = P(S.o), m = joint(s, t, B.arm, S.oe || -1);
      limb(img, s, m, t, B.ar - 0.1, B.ar - 0.3, B.armF); dot(img, t[0], t[1], B.handF, 2, 2);
      if (S.fingers) { dot(img, t[0] + 2, t[1] + 2, 7); dot(img, t[0] + 3, t[1], 7); dot(img, t[0] + 2, t[1] - 1, 5); }
    }
  }

  // ---- The Ashen: small, heavy, stubborn. He throws his whole weight at everything. ----
  var V = {};                                               // V[who][clip] = [key pose per frame]
  var pDrop = [[-2, 1], [-5, -7], [-8, -15]], pFly = [[-2, 1], [-9, 1], [-17, 5], [-25, 4]], pFly2 = [[-2, 1], [-9, 3], [-17, 2], [-25, 7]];
  V.player = {
    dash: [
      { h: [-3, 8], n: [3, 14], f: [5, 0], g: [-10, 0], a: [-5, 10], s: 200, c: [[-2, 1], [-7, -4], [-13, -8]], r: -5 },
      { h: [1, 9], n: [9, 14], f: [13, 4], g: [-11, 1], a: [-1, 9], s: 188, c: [[-2, 1], [-9, -1], [-18, -1], [-24, -4]], fx: [['dust', -10, -1, 6], ['lines', [-34, 6, 9], [-30, 18, 7, 8]]] },
      { h: [1, 9], n: [10, 13], f: [12, 6], g: [-11, 4], a: [0, 8], s: 184, c: pFly, fx: [['lines', [-38, 8, 10], [-40, 21, 6, 8]]] },
      { h: [1, 9], n: [10, 14], f: [9, 2], g: [-8, 6], a: [0, 9], s: 186, c: pFly2, fx: [['lines', [-40, 11, 7, 8], [-36, 4, 9]]] }],
    leap: [
      { deep: 1, h: [-3, 5], n: [2, 11], f: [4, 0], g: [-6, 0], a: [-7, 8], s: 205, c: [[-2, 1], [-6, -3], [-12, -8]], v: 'bowed' },
      { h: [2, 14], n: [6, 22], f: [2, 5], g: [-7, 1], a: [-1, 15], s: 235, c: [[-2, 1], [-5, -9], [-10, -20]], r: 15, fx: [['dust', -6, -1, 7], ['dust', -4, 1, 4]] },
      { h: [1, 15], n: [4, 24], f: [6, 9], g: [-6, 4], a: [-3, 32], s: 150, c: [[-2, 1], [-6, -9], [-10, -20], [-11, -26]], r: 10 }],
    air: [
      { h: [-1, 14], n: [2, 22], f: [5, 9], g: [-9, 8], sk: [1, -2], a: [0, 32], s: 108, o: [2, 31], c: [[-2, 1], [-10, 3], [-17, 11], [-20, 19]] },
      { h: [-1, 15], n: [3, 22], f: [4, 10], g: [-10, 10], sk: [1, -2], a: [-1, 32], s: 116, o: [1, 31], c: [[-2, 1], [-11, 4], [-19, 9], [-24, 17]], r: -8 }],
    fall: [
      { h: [-4, 19], n: [3, 23], f: [-6, 9], g: [-11, 14], a: [9, 15], s: -62, o: [8, 17], of: 1, c: [[-2, 1], [-7, 9], [-9, 18], [-13, 26]], r: -20 },
      { h: [-4, 19], n: [3, 23], f: [-7, 10], g: [-12, 15], a: [9, 15], s: -62, o: [8, 17], of: 1, c: [[-2, 1], [-6, 9], [-11, 17], [-11, 27]], r: -20, fx: [['lines', [16, 24, 1, 8], [16, 25, 1, 8], [16, 26, 1, 8], [-16, 6, 1], [-16, 7, 1], [-16, 8, 1]]] }],
    land: [
      { deep: 1, h: [-3, 5], n: [4, 9], f: [8, 0], g: [-9, 0], a: [12, 4], s: -8, c: [[-2, 1], [-6, 8], [-8, 17], [-13, 23]], v: 'bowed', fx: [['dust', 12, 1, 8], ['dust', -10, -1, 8]] },
      { deep: 1, h: [-3, 5], n: [3, 10], f: [8, 0], g: [-9, 0], a: [10, 3], s: 2, o: [5, 1], c: [[-2, 1], [-8, 3], [-14, 2], [-19, -4]], fx: [['dust', -13, -1, 7]] },
      { h: [-1, 8], n: [2, 16], f: [6, 0], g: [-6, 0], a: [8, 9], s: -30, c: [[-2, 1], [-6, -5], [-11, -12]] }],
    spin: [
      { h: [0, 9], n: [-1, 17], f: [6, 0], g: [-6, 0], a: [-10, 14], s: 182, e: 1, c: [[1, 1], [5, -6], [9, -11]], q: [-1, 0] },
      { h: [1, 9], n: [2, 17], f: [-3, 0], g: [5, 0], a: [9, 17], s: 14, sb: 1, v: 'rear', cf: 1, c: [[0, 1], [-2, -7], [-7, -14]], w: [3.6, 6], fx: [['back', 1, 14, 25, 7, 175, 20, 1.2, 4]] },
      { h: [1, 8], n: [3, 16], f: [7, 0], g: [-6, 0], a: [11, 12], s: -12, c: [[-2, 1], [-9, 1], [-17, -3], [-22, 0]], fx: [['arc', 2, 15, 29, 7, 200, 345, 2.1, 2]] },
      { h: [1, 8], n: [4, 16], f: [8, 0], g: [-7, 0], a: [12, 17], s: 15, c: [[-2, 1], [-7, -3], [-13, -9], [-19, -9]], fx: [['wisp', 2, 14, 29, 8, 215, 365, 2]] }],
    slash2: [
      { h: [-3, 7], n: [1, 13], f: [6, 0], g: [-8, 0], a: [-8, 8], s: 208, c: [[-2, 1], [-7, -4], [-12, -9]], v: 'bowed' },
      { h: [1, 8], n: [6, 14], f: [9, 0], g: [-8, 0], a: [8, 5], s: -28, c: [[-2, 1], [-9, -1], [-17, -4]], fx: [['arc', 5, 13, 20, 11, 205, 322, 1.3]] },
      { h: [4, 12], n: [5, 21], b: 1, f: [9, 0], g: [-6, 0], a: [12, 27], s: 52, c: [[-2, 1], [-7, -7], [-13, -15]], r: 14, fx: [['arc', 5, 18, 24, 23, 272, 412, 2.4]] },
      { h: [4, 13], n: [3, 22], b: 1.5, f: [8, 0], g: [-4, 1], a: [9, 31], s: 112, c: [[-2, 1], [-4, -8], [-6, -17]], r: 20, fx: [['wisp', 5, 18, 24, 24, 290, 460]] },
      { h: [1, 10], n: [2, 19], f: [6, 0], g: [-5, 0], a: [10, 21], s: 60, c: [[-2, 1], [-7, -3], [-10, -12]] }],
    thrust: [
      { h: [-5, 8], n: [-3, 16], f: [4, 0], g: [-9, 0], a: [-11, 13], s: 2, e: 1, o: [5, 16], c: [[-2, 1], [-5, -6], [-7, -13]] },
      { h: [3, 6], n: [11, 11], f: [13, 0], g: [-13, 0], a: [21, 12], s: 0, l: 19, c: [[-2, 1], [-10, 2], [-19, 2], [-28, 6]], fx: [['streak', 24, 12, 45, 12, 0.9], ['dust', -13, -1, 6]] },
      { h: [3, 6], n: [11, 11], f: [13, 0], g: [-13, 0], a: [20, 11], s: 0, l: 18, c: [[-2, 1], [-10, 4], [-18, 7], [-26, 5]], fx: [['lines', [16, 15, 9, 8], [22, 8, 12, 7]]] },
      { h: [0, 8], n: [5, 15], f: [9, 0], g: [-8, 0], a: [13, 11], s: -14, c: [[-2, 1], [-8, -1], [-15, -4]] }],
    parry: [
      { h: [-3, 9], n: [-3, 18], b: 1, f: [6, 0], g: [-9, 0], a: [6, 25], s: -58, o: [10, 15], of: 1, c: [[-1, 1], [-2, -7], [-1, -15]], fx: [['p', 'fx.ring', 13, 17]] },
      { h: [-4, 9], n: [-5, 18], b: 1, f: [6, 0], g: [-10, 0], a: [4, 24], s: -35, c: [[-1, 1], [-4, -7], [-3, -15]], fx: [['p', 'fx.sparkB', 15, 22], ['dust', -8, 1, 4]] },
      { h: [-2, 9], n: [-1, 18], f: [5, 0], g: [-7, 0], a: [8, 17], s: 35, c: [[-2, 1], [-6, -7], [-9, -14]] }],
    lock: [
      { h: [-3, 8], n: [4, 15], f: [6, 0], g: [-12, 0], a: [12, 17], s: 68, o: [11, 15], c: [[-2, 1], [-7, -5], [-12, -12]], fx: [['p', 'fx.glW', 17, 27]] },
      { h: [-2, 8], n: [5, 15], f: [6, 0], g: [-12, 0], a: [13, 18], s: 72, o: [12, 16], c: [[-2, 1], [-7, -6], [-13, -12]], r: -6, fx: [['p', 'fx.spark', 18, 28]] }],
    launch: [
      { h: [1, 13], n: [-6, 19], b: 2, f: [7, 3], g: [3, 1], a: [4, 25], s: 48, e: 1, o: [3, 21], c: [[0, 0], [4, -4], [8, -3], [15, -6]], v: 'back', r: 25, fx: [['dust', 4, 1, 5]] },
      { h: [2, 17], n: [-7, 14], b: 3, f: [13, 13], g: [12, 8], k: [1, 1], a: [-5, 25], s: 40, e: 1, o: [-10, 22], c: [[0, -1], [6, -6], [13, -5], [20, -9]], v: 'back', r: 70 }],
    tumble: [
      { h: [2, 5], n: [-6, 4], b: -2, f: [7, 11], g: [4, 13], a: [-1, 11], s: 60, l: 14, c: [[0, -1], [6, -3], [14, -2]], w: [2.5, 3], r: 80, fx: [['dust', -8, -1, 6]] },
      { h: [-4, 13], n: [-1, 7], b: -2.5, f: [3, 16], g: [-1, 19], a: [6, 9], s: 20, l: 14, sb: 1, c: [[0, 2], [-6, 1], [-9, 6], [-6, 12]], w: [2.5, 3], r: 165, q: [3, 2], fx: [['wisp', 0, 11, 15, 12, 20, 200]] },
      { h: [-3, 10], n: [4, 7], b: -2.5, f: [-7, 3], g: [-10, 6], a: [8, 3], s: -5, l: 15, c: [[0, 2], [-6, 9], [-13, 8], [-17, 2]], w: [2.5, 3.4], r: -75, q: [0, 0], fx: [['wisp', 0, 9, 16, 12, 60, 200], ['dust', 10, 1, 5]] },
      { deep: 1, h: [-4, 5], n: [2, 11], f: [6, 0], g: [-9, 0], a: [8, 6], s: 6, o: [6, 1], c: [[-2, 1], [-8, 1], [-14, -4]], fx: [['dust', -9, -1, 6]] }],
    skid: [
      { deep: 1, h: [-4, 6], n: [2, 11], f: [11, 0], g: [-8, 0], a: [-7, 14], s: 155, e: 1, o: [6, 1], of: 1, c: [[-3, 0], [-3, 10], [6, 15], [17, 11]], w: [3, 4], fx: [['dust', 13, 1, 9], ['lines', [16, 5, 12, 6]]] },
      { deep: 1, h: [-4, 6], n: [2, 11], f: [11, 0], g: [-8, 0], a: [-7, 15], s: 152, e: 1, o: [6, 1], of: 1, c: [[-3, 0], [-4, 9], [5, 16], [17, 14]], w: [3, 4], fx: [['dust', 15, 1, 8], ['lines', [20, 7, 10, 6]]] }],
    kneel: [
      { deep: 1, h: [-3, 6], n: [2, 13], b: -1, f: [5, 0], g: [-9, 0], k: [1, 1], a: [13, 14], s: -90, l: 13, c: [[-2, 1], [-6, -5], [-10, -12]], v: 'bowed', r: -8 },
      { deep: 1, h: [-3, 6], n: [2, 14], b: -1.5, f: [5, 0], g: [-9, 0], a: [13, 14], s: -90, l: 13, c: [[-2, 1], [-6, -6], [-11, -13]], v: 'bowed' }],
    rise: [
      { deep: 1, h: [-3, 6], n: [4, 12], b: -1, f: [6, 0], g: [-8, 0], a: [13, 14], s: -90, l: 13, o: [13, 15], c: [[-2, 1], [-7, -4], [-12, -11]], v: 'bowed' },
      { h: [-1, 9], n: [5, 15], b: -1, f: [6, 0], g: [-5, 0], a: [13, 16], s: -90, l: 15, c: [[-2, 1], [-7, -5], [-11, -14]], v: 'bowed' },
      { h: [0, 11], n: [2, 19], f: [5, 0], g: [-3, 0], a: [11, 14], s: -62, c: [[-2, 1], [-5, -8], [-9, -17]], r: -6 },
      { h: [0, 11], n: [0, 20], f: [4, 0], g: [-2, 0], a: [6, 13], s: -45, c: pDrop }],
    bow: [
      { h: [0, 11], n: [2, 19], f: [3, 0], g: [-2, 0], a: [4, 11], s: -60, c: pDrop },
      { h: [-2, 11], n: [5, 17], f: [3, 0], g: [-2, 0], a: [-3, 9], s: 200, e: 1, o: [6, 12], c: [[-2, 1], [-7, -4], [-10, -12]], v: 'bowed' },
      { h: [-4, 11], n: [6, 14], b: -1, f: [3, 0], g: [-2, 0], a: [-4, 8], s: 192, e: 1, o: [6, 8], c: [[-2, 1], [-8, 0], [-13, -7]], v: 'bowed', r: -25 },
      { h: [-1, 11], n: [3, 18], f: [3, 0], g: [-2, 0], a: [5, 11], s: -70, c: [[-2, 1], [-6, -6], [-9, -15]] }],
    sheathe: [
      { h: [0, 10], n: [1, 19], f: [5, 0], g: [-4, 0], a: [8, 17], s: 88, c: pDrop },
      { h: [-1, 9], n: [1, 18], f: [6, 0], g: [-5, 0], a: [10, 12], s: 165, o: [5, 11], of: 1, c: [[-2, 1], [-6, -7], [-9, -15]] },
      { h: [-2, 8], n: [2, 15], f: [7, 0], g: [-7, 0], a: [7, 9], s: 188, l: 19, o: [3, 8], c: [[-2, 1], [-7, -4], [-13, -7]] },
      { h: [-3, 7], n: [2, 13], b: -1, f: [9, 0], g: [-9, 0], a: [5, 8], s: 190, l: 21, o: [2, 7], c: [[-2, 1], [-8, -2], [-16, -3]], v: 'bowed', fx: [['p', 'fx.glW', 6, 9]] }],
    iai: [
      { h: [5, 6], n: [12, 12], f: [15, 0], g: [-12, 0], a: [22, 14], s: 4, l: 20, c: [[-2, 1], [-10, 1], [-20, 1], [-29, 4]], fx: [['arc', -5, 13, 48, 5, 170, 356, 1.7, 2], ['dust', -12, -1, 8]] },
      { h: [5, 7], n: [11, 14], f: [15, 0], g: [-12, 0], a: [21, 17], s: 20, c: [[-2, 1], [-9, 5], [-18, 7], [-26, 4]], fx: [['wisp', -5, 13, 50, 6, 180, 366, 2]] },
      { h: [4, 7], n: [9, 14], f: [14, 0], g: [-11, 0], a: [17, 10], s: -25, c: [[-2, 1], [-8, -1], [-15, -6]] }]
  };

  // ---- The Rival: long, elegant, cruel. The body arrives after the blade; one hand is always for show. ----
  var rDrop = [[-2, 1], [-4, -9], [-8, -21]], rFly = [[-2, 1], [-11, 3], [-21, 9], [-32, 8]], rFly2 = [[-2, 1], [-11, 6], [-21, 6], [-32, 12]];
  V.rival = {
    dash: [
      { h: [-2, 12], n: [4, 21], f: [6, 0], g: [-12, 0], a: [-6, 14], s: 205, c: [[-2, 1], [-8, -7], [-15, -14]], v: 'tiltF' },
      { h: [2, 11], n: [11, 18], f: [18, 6], g: [-15, 1], a: [0, 13], s: 192, o: [19, 20], c: [[-2, 1], [-11, 0], [-21, 0], [-30, -4]], fx: [['dust', -14, -1, 6], ['lines', [-40, 8, 12], [-38, 25, 9, 8]]] },
      { h: [2, 11], n: [12, 17], f: [17, 8], g: [-14, 5], a: [1, 12], s: 186, o: [20, 19], c: rFly, fx: [['lines', [-44, 10, 12], [-46, 28, 8, 8]]] },
      { h: [2, 11], n: [12, 18], f: [14, 3], g: [-11, 7], a: [1, 13], s: 188, o: [20, 20], c: rFly2, fx: [['lines', [-46, 14, 9, 8], [-42, 5, 11]]] }],
    leap: [
      { deep: 1, h: [-3, 8], n: [2, 17], f: [6, 0], g: [-7, 0], a: [-8, 12], s: 208, c: [[-2, 1], [-8, -6], [-15, -14]], v: 'tiltF' },
      { h: [2, 19], n: [6, 30], f: [4, 7], g: [-8, 1], a: [-3, 21], s: 238, c: [[-2, 1], [-6, -12], [-13, -26]], r: 12, fx: [['dust', -7, -1, 7], ['dust', -5, 1, 4]] },
      { h: [0, 20], n: [4, 31], b: 1, f: [8, 13], g: [-7, 6], a: [-5, 38], s: 155, o: [12, 34], c: [[-2, 1], [-7, -11], [-11, -24], [-11, -31]], r: 8 }],
    air: [
      { h: [-1, 19], n: [3, 29], b: 1.5, f: [6, 12], g: [-13, 12], sk: [0, -4], a: [-1, 41], s: 108, o: [12, 31], fingers: 1, c: [[-2, 1], [-12, 3], [-21, 12], [-25, 22]] },
      { h: [-1, 20], n: [3, 30], b: 1.5, f: [5, 13], g: [-14, 14], sk: [0, -4], a: [-2, 41], s: 116, o: [12, 33], fingers: 1, c: [[-2, 1], [-12, 3], [-22, 9], [-28, 19]], v: 'tiltF' }],
    fall: [
      { h: [-6, 25], n: [3, 30], f: [-7, 12], g: [-15, 19], a: [11, 21], s: -64, c: [[-2, 1], [-9, 9], [-12, 19], [-18, 28]], r: -18 },
      { h: [-6, 25], n: [3, 30], f: [-8, 13], g: [-16, 20], a: [11, 21], s: -64, c: [[-2, 1], [-8, 9], [-14, 18], [-15, 30]], r: -18, fx: [['lines', [18, 32, 1, 8], [18, 33, 1, 8], [18, 34, 1, 8], [18, 35, 1, 8], [-20, 10, 1], [-20, 11, 1], [-20, 12, 1]]] }],
    land: [
      { deep: 1, h: [-4, 6], n: [4, 13], f: [10, 0], g: [-12, 0], a: [14, 5], s: -10, c: [[-2, 1], [-7, 9], [-10, 19], [-16, 28]], v: 'tiltF', fx: [['dust', 14, 1, 8], ['dust', -13, -1, 8]] },
      { deep: 1, h: [-4, 7], n: [3, 15], f: [10, 0], g: [-12, 0], a: [13, 8], s: -14, c: [[-2, 1], [-10, 5], [-18, 5], [-26, -1]], fx: [['dust', -15, -1, 7]] },
      { h: [-1, 12], n: [2, 22], f: [7, 0], g: [-7, 0], a: [11, 15], s: -50, c: [[-2, 1], [-7, -7], [-14, -16]] }],
    spin: [
      { h: [0, 14], n: [-1, 25], f: [7, 0], g: [-6, 0], a: [-13, 21], s: 184, e: 1, c: [[1, 1], [7, -8], [13, -14]], q: [-1, 0] },
      { h: [1, 14], n: [2, 25], f: [-3, 0], g: [5, 0], a: [11, 25], s: 14, sb: 1, v: 'rear', cf: 1, c: [[0, 1], [-1, -10], [-8, -21]], w: [3.8, 8], fx: [['back', 1, 20, 30, 8, 175, 20, 1.2, 4]] },
      { h: [1, 12], n: [3, 23], f: [9, 0], g: [-7, 0], a: [14, 18], s: -12, c: [[-2, 1], [-11, 2], [-21, -3], [-29, 1]], fx: [['arc', 2, 21, 35, 8, 200, 346, 2.1, 2]] },
      { h: [1, 13], n: [3, 24], f: [9, 0], g: [-8, 0], a: [14, 25], s: 20, c: [[-2, 1], [-9, -3], [-17, -11], [-25, -12]], fx: [['wisp', 2, 20, 35, 9, 215, 366, 2]] }],
    slash2: [
      { h: [-3, 11], n: [1, 21], f: [8, 0], g: [-9, 0], a: [-10, 13], s: 212, c: [[-2, 1], [-8, -7], [-14, -16]], v: 'tiltF' },
      { h: [1, 11], n: [7, 20], f: [11, 0], g: [-10, 0], a: [11, 9], s: -30, c: [[-2, 1], [-10, -2], [-20, -7]], fx: [['arc', 6, 17, 25, 16, 212, 320, 1.3]] },
      { h: [4, 17], n: [5, 28], b: 1.5, f: [11, 0], g: [-6, 0], a: [14, 34], s: 54, c: [[-2, 1], [-9, -8], [-17, -20]], r: 10, fx: [['arc', 5, 24, 29, 27, 272, 412, 2.4]] },
      { h: [4, 17], n: [3, 28], b: 2, f: [9, 0], g: [-5, 1], a: [11, 38], s: 112, c: [[-2, 1], [-6, -11], [-9, -24]], r: 14, fx: [['wisp', 5, 24, 29, 30, 290, 460]] },
      { h: [1, 15], n: [2, 26], f: [7, 0], g: [-5, 0], a: [13, 29], s: 58, c: [[-2, 1], [-9, -5], [-13, -19]] }],
    thrust: [
      { h: [-5, 12], n: [-4, 23], f: [5, 0], g: [-10, 0], a: [-14, 20], s: 2, e: 1, o: [6, 24], fingers: 1, c: [[-2, 1], [-6, -9], [-9, -20]] },
      { h: [3, 8], n: [12, 15], f: [17, 0], g: [-17, 0], a: [25, 16], s: 0, l: 21, o: [2, 25], oe: 1, c: [[-2, 1], [-12, -1], [-22, -3], [-33, 1]], fx: [['streak', 28, 16, 47, 16, 0.7], ['dust', -17, -1, 6]] },
      { h: [3, 8], n: [12, 15], f: [17, 0], g: [-17, 0], a: [24, 15], s: 0, l: 20, o: [2, 26], oe: 1, c: [[-2, 1], [-12, 1], [-22, 2], [-32, -2]], fx: [['lines', [20, 20, 10, 8], [28, 12, 12, 7]]] },
      { h: [0, 12], n: [5, 22], f: [10, 0], g: [-9, 0], a: [16, 17], s: -20, c: [[-2, 1], [-9, -3], [-17, -9]] }],
    parry: [
      { h: [-2, 14], n: [-3, 25], b: 1, f: [6, 0], g: [-9, 0], a: [8, 32], s: -62, c: [[-1, 1], [-3, -10], [-1, -21]], r: 8, fx: [['p', 'fx.ring', 14, 21]] },
      { h: [-3, 14], n: [-5, 25], b: 1, f: [6, 0], g: [-10, 0], a: [6, 32], s: -35, c: [[-1, 1], [-5, -10], [-4, -21]], r: 8, fx: [['p', 'fx.sparkB', 17, 27]] },
      { h: [-1, 15], n: [-1, 26], f: [5, 0], g: [-6, 0], a: [11, 24], s: 30, c: [[-2, 1], [-7, -9], [-10, -20]] }],
    lock: [
      { h: [-3, 13], n: [4, 22], f: [7, 0], g: [-14, 0], a: [14, 20], s: 66, o: [13, 18], c: [[-2, 1], [-8, -7], [-15, -17]], v: 'tiltF' },
      { h: [-2, 13], n: [5, 22], f: [7, 0], g: [-14, 0], a: [15, 21], s: 70, o: [14, 19], c: [[-2, 1], [-8, -8], [-16, -17]], v: 'tiltF', r: -6, fx: [['p', 'fx.glW', 21, 33]] }],
    launch: [
      { h: [1, 18], n: [-7, 26], b: 2, f: [9, 4], g: [4, 1], a: [5, 34], s: 45, e: 1, o: [4, 28], c: [[0, 0], [5, -6], [11, -4], [20, -9]], r: 40, fx: [['dust', 5, 1, 5]] },
      { h: [3, 22], n: [-8, 18], b: 3.5, f: [19, 17], g: [17, 10], a: [-6, 32], s: 40, e: 1, o: [-13, 28], oe: 1, c: [[0, -1], [7, -8], [16, -6], [26, -11]], r: 85 }],
    tumble: [
      { h: [3, 6], n: [-7, 5], b: -2.5, f: [9, 15], g: [5, 18], a: [-1, 15], s: 60, l: 16, c: [[0, -1], [8, -3], [18, -2]], w: [2.5, 3.4], r: 80, fx: [['dust', -10, -1, 6]] },
      { h: [-5, 17], n: [-1, 9], b: -3, f: [3, 21], g: [-3, 25], a: [8, 12], s: 20, l: 16, sb: 1, c: [[0, 2], [-9, 1], [-13, 9], [-9, 18]], w: [2.5, 3.6], r: 165, q: [4, 3], fx: [['wisp', 0, 15, 19, 15, 20, 200]] },
      { h: [-4, 13], n: [4, 10], b: -3, f: [-10, 4], g: [-14, 8], a: [10, 4], s: -5, l: 17, c: [[0, 2], [-8, 12], [-18, 12], [-24, 4]], w: [2.5, 4], r: -80, q: [0, 1], fx: [['wisp', -2, 12, 21, 16, 60, 190], ['dust', 12, 1, 5]] },
      { deep: 1, h: [-4, 7], n: [2, 16], f: [8, 0], g: [-11, 0], a: [10, 10], s: 8, o: [7, 1], c: [[-2, 1], [-10, 1], [-19, -5]], fx: [['dust', -11, -1, 6]] }],
    skid: [
      { deep: 1, h: [-5, 8], n: [2, 16], f: [13, 0], g: [-10, 0], a: [-9, 21], s: 155, e: 1, o: [8, 1], of: 1, c: [[-3, 0], [-5, 13], [6, 21], [20, 16]], w: [3, 5], fx: [['dust', 15, 1, 9], ['lines', [20, 6, 14, 6]]] },
      { deep: 1, h: [-5, 8], n: [2, 16], f: [13, 0], g: [-10, 0], a: [-9, 22], s: 152, e: 1, o: [8, 1], of: 1, c: [[-3, 0], [-6, 12], [5, 22], [20, 20]], w: [3, 5], fx: [['dust', 17, 1, 8], ['lines', [24, 8, 12, 6]]] }],
    kneel: [
      { deep: 1, h: [-3, 8], n: [2, 18], b: -1, f: [6, 0], g: [-11, 0], a: [12, 18], s: -90, l: 17, c: [[-2, 1], [-7, -7], [-12, -17]], v: 'tiltF', r: -22 },
      { deep: 1, h: [-3, 8], n: [2, 19], b: -1.5, f: [6, 0], g: [-11, 0], a: [12, 18], s: -90, l: 17, c: [[-2, 1], [-7, -8], [-13, -18]], v: 'tiltF', r: -15 }],
    rise: [
      { deep: 1, h: [-3, 9], n: [4, 18], b: -1, f: [7, 0], g: [-9, 0], a: [12, 18], s: -90, l: 17, c: [[-2, 1], [-8, -6], [-14, -16]], v: 'tiltF', r: -15 },
      { h: [-1, 13], n: [4, 22], f: [6, 0], g: [-6, 0], a: [12, 20], s: -90, l: 19, c: [[-2, 1], [-8, -7], [-13, -20]], v: 'tiltF' },
      { h: [0, 15], n: [2, 26], f: [5, 0], g: [-4, 0], a: [11, 18], s: -86, l: 17, c: [[-2, 1], [-6, -10], [-10, -22]] },
      { h: [0, 16], n: [0, 27], f: [5, 0], g: [-3, 0], a: [9, 19], s: -80, l: 18, c: rDrop, v: 'tiltB' }],
    bow: [
      { h: [0, 16], n: [1, 26], f: [5, 0], g: [-3, 0], a: [10, 24], s: 70, c: rDrop, v: 'tiltF' },
      { h: [-3, 15], n: [6, 22], f: [7, 0], g: [-6, 0], a: [-6, 20], s: 160, e: 1, o: [6, 14], of: 1, c: [[-2, 1], [-9, -5], [-15, -15]], v: 'tiltF', r: -20 },
      { h: [-4, 14], n: [7, 18], b: -1, f: [8, 0], g: [-6, 0], a: [-6, 21], s: 145, e: 1, o: [5, 11], of: 1, c: [[-2, 1], [-11, -2], [-19, -12]], v: 'tiltF', r: -35 },
      { h: [-3, 14], n: [6, 20], f: [8, 0], g: [-6, 0], a: [-6, 19], s: 165, e: 1, o: [5, 12], of: 1, c: [[-2, 1], [-9, -4], [-15, -14]], v: 'tiltB', r: 6 }],
    sheathe: [
      { h: [0, 15], n: [0, 26], f: [5, 0], g: [-4, 0], a: [11, 23], s: 88, c: rDrop, v: 'tiltB' },
      { h: [-1, 14], n: [1, 25], f: [7, 0], g: [-6, 0], a: [13, 17], s: 168, o: [6, 15], of: 1, c: [[-2, 1], [-7, -9], [-11, -20]] },
      { h: [-2, 12], n: [2, 22], f: [9, 0], g: [-9, 0], a: [9, 13], s: 188, l: 22, o: [4, 11], c: [[-2, 1], [-8, -6], [-16, -14]], v: 'tiltF' },
      { h: [-3, 9], n: [3, 18], b: -1, f: [12, 0], g: [-12, 0], a: [7, 10], s: 189, l: 25, o: [3, 9], c: [[-2, 1], [-10, -3], [-21, -3]], v: 'tiltF', r: -10, fx: [['p', 'fx.glW', 8, 11]] }],
    iai: [
      { h: [5, 8], n: [13, 16], f: [19, 0], g: [-15, 0], a: [26, 18], s: 4, l: 22, c: [[-2, 1], [-12, 2], [-24, 3], [-36, 8]], fx: [['arc', -8, 17, 56, 5, 170, 356, 1.7, 2], ['dust', -15, -1, 8]] },
      { h: [5, 9], n: [12, 18], f: [19, 0], g: [-15, 0], a: [25, 21], s: 20, c: [[-2, 1], [-11, 7], [-22, 9], [-32, 5]], fx: [['wisp', -8, 17, 58, 6, 180, 366, 2]] },
      { h: [4, 11], n: [9, 21], f: [17, 0], g: [-12, 0], a: [21, 17], s: -28, c: [[-2, 1], [-9, -4], [-18, -11]] }]
  };

  // The Unmasked: the Rival's poses on tendrils (see draw). The unmasking: the shard comes off, what is under it is small.
  V.rival2 = {};
  DA('r.shard', 4, 4, ['...1..', '.baa1.', 'baaa..', '1a11..', 'baaaa.', 'biaaai', '.biii.', '.cba..']);
  (function () {
    var U0 = { h: [0, 16], n: [0, 27], f: [5, 0], g: [-3, 0], a: [9, 19], s: -80, l: 18, c: rDrop };
    var M0 = { mir: true, h: [0, 11], n: [0, 20], f: [4, 0], g: [-2, 0], a: [6, 13], s: -45, c: pDrop };
    V.rival2.unmask = [
      mod(U0, { o: [6, 31], of: 1, v: 'tiltF' }),
      mod(U0, { n: [1, 26], b: -1, o: [6, 30], of: 1, v: 'tiltF', r: -14, c: [[-2, 1], [-5, -9], [-10, -20]] }),
      mod(U0, { n: [-1, 27], b: 1, o: [9, 30], of: 1, over: [['r.shard', 10, 32]], v: 'void', r: 8, fx: [['p', 'fx.shardA', 7, 33]] }),
      mod(U0, { n: [2, 25], b: -1, h: [0, 15], o: [14, 25], of: 1, over: [['r.shard', 15, 26]], v: 'void', r: -18, c: [[-2, 1], [-6, -9], [-10, -20]] }),
      mod(U0, { n: [4, 21], b: -2, h: [-1, 12], o: [13, 14], a: [8, 13], s: -60, over: [['r.shard', 15, 12]], v: 'hood', nc: 1, r: -25, floor: true, c: [[-2, 3], [-8, -4], [-11, -16]] }),
      mod(M0, { h: [-2, 8], n: [3, 14], b: -1.5, a: [8, 11], s: -65, v: 'bowed', r: -20, w: [3.4, 6], c: [[-2, 2], [-7, -3], [-11, -11]], under: [['r.maskfloor', 19, 3]] }),
      mod(M0, { h: [-1, 10], n: [2, 18], b: -1, a: [8, 12], v: 'bowed', c: [[-2, 1], [-6, -6], [-9, -15]], fx: [['p', 'fx.ashA', 17, 9]] }),
      { idle: true }];
  })();

  // =============================================================================================
  // Frames, caches, public API
  // =============================================================================================
  function poseOf(who, name, f) {
    var src = who === 'mirror' ? 'player' : who;
    var list = ANIMS[who][name].w ? V[src][name] || V.rival[name] : FR[src][name] || (who === 'rival2' && FR.rival[name]) || FR[src].idle || FR.rival.idle;
    return list[f < list.length ? f : list.length - 1];
  }

  // a key-posed frame (a.w x a.h). { idle: true } = The Reflection's own first idle frame, so the unmasking lands on it exactly
  function acro(who, S, mask, f, a) {
    var img;
    if (S.idle) { img = frameImg('mirror', 'idle', 0); return Pix.blit(Pix.make(a.w, a.h), img, (a.w >> 1) - AX, a.h - img.h); }
    img = draw(who === 'mirror' ? 'player' : who, S, mask, f, a.w, a.h);
    return who === 'mirror' ? Pix.remapped(img, MIRROR_MAP) : img;
  }

  function rawImg(who, name, f, mi) {
    var a = ANIMS[who][name], row = a.raw[mi] || (a.raw[mi] = []);
    if (row[f]) return row[f];
    if (DEAD[who]) return (row[f] = Pix.remapped(rawImg('player', name, f, 0), DEAD[who]));
    if (a.w) return (row[f] = acro(who, poseOf(who, name, f), MASKS[mi], f, a));
    if (who === 'mirror') return (row[f] = Pix.remapped(compose('player', poseOf(who, name, f), MASKS[0], f), MIRROR_MAP));
    return (row[f] = compose(who, poseOf(who, name, f), MASKS[mi], f));
  }
  // rival2 afterimage: the silhouette of a frame in bruise violet, checkerboarded unless solid
  function trail(img, solid) {
    var o = Pix.make(img.w, img.h), x, y;
    for (y = 0; y < img.h; y++) for (x = 0; x < img.w; x++) if (img.d[y * img.w + x] && (solid || ((x + y) & 1))) o.d[y * img.w + x] = 29;
    return o;
  }

  // Pure and cached: the composed frame as an indexed image (48x48; 48x56 for rival2; anim.w x anim.h for the
  // seventh fight's clips). Feet centre = (width / 2, bottom row).
  function frameImg(who, name, f, mask) {
    var t = ANIMS[who], a, mi, row, img, cur, prev, S;
    if (!t) { who = 'player'; t = ANIMS.player; }
    a = t[name]; if (!a) { name = 'idle'; a = t.idle; }
    f = f | 0; if (f < 0) f = 0; else if (f >= a.n) f = a.n - 1;
    mi = who === 'player' || who === 'mirror' || DEAD[who] ? 0 : (MASK_IX[mask] || 0);
    row = a.im[mi] || (a.im[mi] = []);
    img = row[f];
    if (img) return img;
    cur = rawImg(who, name, f, mi);
    if (who !== 'rival2') return (row[f] = cur);
    // the Unmasked drags a 2-px-offset afterimage of its previous frame (hold frames trail themselves, so they never jitter)
    S = poseOf(who, name, f);
    prev = a.loopFrom && f >= a.loopFrom ? f : f > 0 ? f - 1 : a.loop && !(a.w && a.loopFrom) ? a.n - 1 : -1;
    if (S.none || S.mir || S.idle || (prev < 0 && !S.blink)) return (row[f] = cur);
    img = Pix.make(cur.w, cur.h);
    if (prev >= 0) Pix.blit(img, trail(rawImg(who, name, prev, mi), S.blink), S.blink ? 0 : -2, 0);
    if (!S.blink) Pix.blit(img, cur, 0, 0);
    return (row[f] = img);
  }

  // x, y = feet centre. Authored facing right; opts.flip mirrors around x. opts: { flip, mask:id, white:bool, alpha }
  // Canvases are baked lazily, one per who + mask + anim + frame + flip + white; nothing is allocated once cached.
  function fighter(g, who, name, frame, x, y, opts) {
    var t = ANIMS[who], a, mi = 0, k, row, cv, img, al;
    if (!t) { who = 'player'; t = ANIMS.player; }
    a = t[name]; if (!a) { name = 'idle'; a = t.idle; }
    frame = frame | 0; if (frame < 0) frame = 0; else if (frame >= a.n) frame = a.n - 1;
    if (opts && opts.mask && who !== 'player' && who !== 'mirror' && !DEAD[who]) mi = MASK_IX[opts.mask] || 0;
    k = frame * 4 + (opts && opts.flip ? 2 : 0) + (opts && opts.white ? 1 : 0);
    row = a.cv[mi] || (a.cv[mi] = []);
    cv = row[k];
    if (!cv) {
      if (typeof document === 'undefined') return;
      img = frameImg(who, name, frame, MASKS[mi]);
      if (k & 1) img = Pix.solid(img, 23);
      if (k & 2) img = Pix.flipX(img);
      cv = row[k] = Pix.toCanvas(img);
    }
    al = opts && opts.alpha !== undefined ? opts.alpha : 1;
    if (al <= 0.02) return;
    if (al < 1) g.globalAlpha = al;
    g.drawImage(cv, Math.round(x) - (cv.width >> 1), Math.round(y) - cv.height);
    if (al < 1) g.globalAlpha = 1;
  }

  R.Art = R.Art || {};
  R.Art.inits = R.Art.inits || [];
  R.Art.init = function () {
    var list = R.Art.inits, i;
    for (i = 0; i < list.length; i++) { try { list[i](); } catch (e) { /* one art module failing must not stop the others */ } }
  };
  R.Art.anim = anim;
  R.Art.frameAt = frameAt;
  R.Art.frameImg = frameImg;
  R.Art.fighter = fighter;
})(globalThis.RIVAL = globalThis.RIVAL || {});

// =====================================================================================================
// PLACEHOLDER STATICS — overridden by src/art/icons.js
// (R.Art.sprite / R.Art.sigil: fillRect programmer art, kept working until the icon artist's file loads)
// =====================================================================================================
(function (R) {
  'use strict';

  var P = R.Pal.hex;

  // ---- icons, sprites, sigil --------------------------------------------------------------
  function b(g, x, y, u, bx, by, bw, bh, col) { g.fillStyle = P[col]; g.fillRect(x + bx * u, y + by * u, bw * u, bh * u); }

  function icon(g, m, x, y, u) {           // 10x10 at u = 1
    var i;
    if (m === 'S') {
      for (i = 0; i < 6; i++) b(g, x, y, u, 3 + i, 6 - i, 2, 1, i >= 4 ? 19 : 9);
      for (i = 0; i < 4; i++) b(g, x, y, u, 4 + i, 6 - i, 1, 1, 8);
      b(g, x, y, u, 1, 5, 2, 1, 25); b(g, x, y, u, 3, 7, 2, 1, 25); b(g, x, y, u, 2, 6, 1, 1, 25);
      b(g, x, y, u, 1, 7, 1, 1, 13); b(g, x, y, u, 0, 8, 1, 1, 13);
    } else if (m === 'G') {
      b(g, x, y, u, 1, 1, 8, 5, 27); b(g, x, y, u, 2, 6, 6, 2, 27); b(g, x, y, u, 3, 8, 4, 1, 27); b(g, x, y, u, 4, 9, 2, 1, 27);
      b(g, x, y, u, 4, 1, 2, 8, 28); b(g, x, y, u, 1, 1, 8, 1, 28);
    } else {
      b(g, x, y, u, 3, 0, 3, 1, 30); b(g, x, y, u, 1, 1, 3, 1, 30); b(g, x, y, u, 1, 2, 2, 1, 30); b(g, x, y, u, 0, 3, 2, 3, 30);
      b(g, x, y, u, 1, 6, 2, 1, 30); b(g, x, y, u, 1, 7, 3, 1, 30); b(g, x, y, u, 3, 8, 3, 1, 30);
      b(g, x, y, u, 4, 4, 1, 1, 29); b(g, x, y, u, 6, 4, 1, 1, 30); b(g, x, y, u, 8, 4, 1, 1, 29);
    }
  }
  function mini(g, m, x, y) {              // 6x6
    var i;
    if (m === 'S') { for (i = 0; i < 6; i++) b(g, x, y, 1, i, 5 - i, 1, 1, i >= 4 ? 19 : 9); b(g, x, y, 1, 0, 3, 2, 1, 25); }
    else if (m === 'G') { b(g, x, y, 1, 0, 0, 6, 3, 27); b(g, x, y, 1, 1, 3, 4, 2, 27); b(g, x, y, 1, 2, 5, 2, 1, 27); b(g, x, y, 1, 2, 0, 2, 5, 28); }
    else { b(g, x, y, 1, 1, 0, 3, 1, 30); b(g, x, y, 1, 0, 1, 2, 4, 30); b(g, x, y, 1, 1, 5, 3, 1, 30); b(g, x, y, 1, 4, 3, 1, 1, 29); }
  }

  // Static sprites as flat [x, y, w, h, colour, ...] lists.
  var MASK = [1, 0, 10, 14, 10, 0, 2, 12, 10, 10, 0, 2, 2, 10, 11, 2, 5, 3, 1, 1, 7, 5, 3, 1, 1];
  var SMILE = [2, 10, 8, 1, 18, 1, 9, 1, 1, 18, 10, 9, 1, 1, 18];
  var RECTS = {
    st_guardBroken: [1, 0, 6, 4, 27, 2, 4, 4, 2, 27, 3, 6, 2, 1, 27, 1, 0, 2, 1, 28, 4, 0, 1, 2, 1, 3, 2, 1, 2, 1, 4, 4, 1, 3, 1],
    st_bleed: [3, 0, 2, 2, 19, 2, 2, 4, 2, 19, 1, 4, 6, 3, 18, 2, 7, 4, 1, 18, 2, 4, 1, 2, 23],
    st_fortify: [0, 1, 8, 6, 6, 0, 1, 8, 1, 8, 0, 6, 8, 1, 4, 0, 4, 8, 1, 4, 3, 2, 1, 2, 4, 5, 5, 1, 1, 4],
    st_focus: [1, 3, 6, 3, 21, 2, 2, 4, 5, 21, 3, 0, 2, 2, 22, 3, 3, 2, 3, 1],
    st_sealed: [2, 0, 4, 8, 17, 1, 1, 6, 6, 17, 0, 3, 8, 2, 17, 3, 3, 2, 2, 16, 2, 1, 2, 1, 18],
    lock: [2, 0, 4, 1, 8, 1, 1, 1, 3, 8, 6, 1, 1, 3, 8, 0, 3, 8, 5, 25, 0, 7, 8, 1, 24, 3, 5, 2, 2, 1],
    act_glimpse: [2, 4, 8, 4, 10, 1, 5, 10, 2, 10, 4, 3, 4, 6, 10, 5, 4, 2, 4, 27, 5, 5, 2, 2, 1],
    act_honesty: [1, 6, 2, 2, 28, 3, 8, 2, 2, 28, 5, 6, 2, 2, 28, 7, 4, 2, 2, 28, 9, 2, 2, 2, 28],
    act_coin: [3, 1, 6, 10, 25, 1, 3, 10, 6, 25, 4, 2, 4, 8, 22, 5, 4, 2, 4, 24],
    bonfire_player: [10, 6, 10, 9, 14, 10, 6, 4, 9, 15, 15, 9, 4, 5, 1, 17, 13, 1, 1, 8, 6, 15, 18, 11, 14, 6, 15, 6, 11, 15, 8, 26, 20, 4, 13, 24, 22, 4, 6, 13],
    bonfire_rival: [12, 2, 8, 9, 10, 18, 2, 2, 9, 11, 13, 5, 2, 1, 1, 16, 5, 2, 1, 1, 13, 8, 5, 1, 18, 10, 11, 12, 13, 17, 16, 11, 6, 13, 16, 4, 22, 22, 4, 1, 4, 24, 4, 6, 1, 6, 16, 6, 2, 1, 2, 28, 28, 4, 5],
    title_mask: [8, 2, 48, 60, 11, 2, 10, 60, 40, 11, 10, 4, 44, 56, 10, 4, 12, 56, 36, 10, 14, 26, 14, 3, 1, 36, 26, 14, 3, 1, 16, 46, 32, 3, 18, 12, 43, 5, 3, 18, 47, 43, 5, 3, 18],
    mask_porcelain: MASK.concat(SMILE),
    mask_mourner: MASK.concat([3, 10, 6, 1, 18, 2, 11, 1, 1, 18, 9, 11, 1, 1, 18, 8, 6, 1, 3, 28]),
    mask_jester: MASK.concat([1, 0, 5, 2, 1, 0, 2, 6, 10, 1, 1, 12, 5, 2, 1, 2, 5, 3, 1, 10, 6, 10, 4, 1, 18]),
    mask_kintsugi: MASK.concat(SMILE, [6, 0, 1, 4, 25, 5, 4, 1, 3, 25, 6, 7, 1, 3, 25, 7, 10, 1, 4, 25]),
    mask_blank: MASK.slice(0, 15)
  };
  var TAGS = { RIP: ['R', 19], TEN: ['T', 21], BLD: ['B', 18], TRK: ['K', 30], GMB: ['G', 25], INF: ['I', 28], CHA: ['C', 20], EXE: ['E', 9], relic: ['\u2665', 22] };
  var RAR = { rar_common: [1, 7], rar_uncommon: [2, 25], rar_rare: [3, 30] };
  var MOVE_OF = { icon_S: 'S', icon_G: 'G', icon_F: 'F', icon_S_big: 'S', icon_G_big: 'G', icon_F_big: 'F', mini_S: 'S', mini_G: 'G', mini_F: 'F' };

  // x, y = top-left. Unknown names draw nothing. Names: the list in INTERFACES.md ("Art conventions").
  function sprite(g, name, x, y, opts) {
    x = Math.round(x); y = Math.round(y);
    var m = MOVE_OF[name], list = RECTS[name], i, t;
    if (m) {
      if (name.length > 6) icon(g, m, x, y, 2);
      else if (name.charAt(0) === 'm') mini(g, m, x, y);
      else icon(g, m, x, y, 1);
    } else if (list) {
      for (i = 0; i < list.length; i += 5) b(g, x, y, 1, list[i], list[i + 1], list[i + 2], list[i + 3], list[i + 4]);
      if (name === 'title_mask' && opts && opts.frame) { b(g, x, y, 1, 9, 40, 4, 3, 18); b(g, x, y, 1, 51, 40, 4, 3, 18); }
    } else if (name === 'logo') {                             // 120x34 two-line wordmark
      R.Font.draw(g, 'SHOW ME MY', x + 60, y, 8, CENTER);
      R.Font.draw(g, 'RIVAL', x + 60, y + 10, 10, CENTER3);
      b(g, x, y, 1, 20, 32, 80, 2, 18);
    } else if (RAR[name]) {
      for (i = 0; i < RAR[name][0]; i++) b(g, x, y, 1, i * 4, 0, 3, 3, RAR[name][1]);
    } else if (name.lastIndexOf('tag_', 0) === 0 && (t = TAGS[name.slice(4)])) {
      b(g, x, y, 1, 0, 0, 12, 12, 1); b(g, x, y, 1, 1, 1, 10, 10, t[1]); b(g, x, y, 1, 2, 2, 8, 8, 2);
      R.Font.draw(g, t[0], x + 6, y + 3, t[1], CENTER);
    }
  }
  var CENTER = { align: 'center' }, CENTER3 = { align: 'center', scale: 3 };

  function disc(g, x, y, s, col) {         // s = 16 or 14
    g.fillStyle = P[col];
    g.fillRect(x + 4, y, s - 8, s); g.fillRect(x + 2, y + 1, s - 4, s - 2); g.fillRect(x + 1, y + 2, s - 2, s - 4); g.fillRect(x, y + 4, s, s - 8);
  }
  // x, y = top-left of the 16x16 box. state: 'sealed'|'crack'|'open'|'gone'
  function sigil(g, x, y, state, move, side) {
    x = Math.round(x); y = Math.round(y);
    if (state === 'gone' || !state) return;
    var pl = side === 'p', mc;
    if (state === 'open') {
      mc = R.Pal.move[move] || R.Pal.move.S;
      disc(g, x, y, 16, mc[1]); disc(g, x + 1, y + 1, 14, 2);
      if (R.Pal.move[move]) icon(g, move, x + 3, y + 3, 1);
      return;
    }
    disc(g, x, y, 16, pl ? 15 : 16); disc(g, x + 1, y + 1, 14, pl ? 14 : 17);
    b(g, x, y, 1, 5, 4, 6, 7, 11); b(g, x, y, 1, 6, 6, 1, 1, 1); b(g, x, y, 1, 9, 6, 1, 1, 1); b(g, x, y, 1, 6, 9, 4, 1, 18);   // mask glyph
    if (state === 'crack') {
      b(g, x, y, 1, 8, 0, 1, 3, 23); b(g, x, y, 1, 7, 3, 1, 3, 23); b(g, x, y, 1, 8, 6, 1, 2, 23); b(g, x, y, 1, 9, 8, 1, 3, 23);
      b(g, x, y, 1, 8, 11, 1, 3, 23); b(g, x, y, 1, 7, 14, 1, 2, 23); b(g, x, y, 1, 6, 5, 1, 1, 22); b(g, x, y, 1, 10, 9, 1, 1, 22);
    }
  }
  R.Art = R.Art || {};
  R.Art.sprite = sprite;
  R.Art.sigil = sigil;
})(globalThis.RIVAL = globalThis.RIVAL || {});
