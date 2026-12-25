// SHOW ME MY RIVAL 2.0 - the hunt's stages 2 to 7 on the screen ('hunt2'..'hunt7'), made by one factory from the
// step list R.Hunt.STEPS (seven_hunt.rule.js). The kind follows the sentence: hunt.walk THE STEPS, hunt.road THE ROAD
// YOU BREAK, hunt.hands BARE HANDS. Every number shown is read from sc.F.room at run time; an event or a field that
// is not there is passed over.
//   The band at the top of the picture is the room: you on the left, the steps of road as slabs, him on the slab he
//   stands on. A broken step is gone for good and its stub stays. With bare hands the sash is drawn between you.
//   Being caught plays the real beating (R.HuntShow), then the one press goes to R.Hunt.press and one line says what it did.
(function (R) {
  'use strict';
  var cur = null;                                  // the fight scene while one of these fights plays (for the place's own drawing)
  var seq = { last: -1, firsts: { 0: 1 }, catches: 0 };        // beatings across one fight 7: hunt1 opens with 0 (UP)
  var KIND = { 'hunt.steps': 'steps', 'hunt.walk': 'steps', 'hunt.road': 'road', 'hunt.hands': 'hands' };
  var TITLE = { steps: 'THE STEPS', road: 'THE ROAD YOU BREAK', hands: 'BARE HANDS', turn: 'THE HUNT TURNS' };
  var MUSIC = [null, 'hunt1', 'hunt2', 'hunt3', 'hunt4', 'hunt5', 'hunt3', 'hunt5'];
  var PAL = { paper: '#e9e2cf', mid: '#a9a089', ink: '#141112', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#c8141c', edge: '#141112' };

  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
  function audio(f) { try { if (R.Audio) f(R.Audio); } catch (e) { /* silent */ } }
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
  var WORDS = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'];
  function sentence(id) { try { return (R.Rule.sentenceOf && R.Rule.sentenceOf({ sentence: id })) || {}; } catch (e) { return {}; } }
  function kindOf(F) { var k = R.Hunt && R.Hunt.kinds && R.Hunt.kinds[F.sentence]; return k || KIND[F.sentence] || sentence(F.sentence).kind || 'steps'; }
  function goalOf(F) { var s = F && sentence(F.sentence); return s && s.goal ? s : null; }      // a stage won by which blow lands (hunt_goal.rule.js)
  // The stage's rule in its own words, read when it is shown: the sentence's `name` and `lines`, or (older) `text` and `sub`.
  function rules(F, def) {
    var s = sentence(F.sentence), name = s.name || (def && def.title) || TITLE[kindOf(F)] || '', lines = [], i, t;
    var own = null; try { own = s.linesFor ? s.linesFor(F) : null; } catch (e) { own = null; }
    if (own && own.length) lines = own.slice(0, 8).map(String);
    else if (s.lines && s.lines.length) { for (i = 0; i < s.lines.length && i < 8; i++) lines.push(String(typeof s.lines[i] === 'function' ? s.lines[i](F) : s.lines[i])); }
    else { try { t = s.textOf ? s.textOf(F) : s.text; } catch (e) { t = s.text; } if (t) lines.push(String(t)); if (s.sub) lines.push(String(s.sub)); }
    return { name: String(name), lines: lines };
  }
  // What the band shows follows the events as they are played, not the state the rule has already reached: the gap you
  // last saw (gapSeen) until an event moves it (gapShown), so a catch reads 0 and the new distance comes after the beating.
  function room(sc) {
    var r = sc.F.room || {}, max = Math.max(1, sc.maxSeen === undefined ? num(r.gapMax, 5) : sc.maxSeen), gap = sc.gapShown !== undefined ? sc.gapShown : sc.gapSeen !== undefined ? sc.gapSeen : num(r.gap, 0);
    return { gap: Math.max(0, Math.min(gap, max)), max: max, road: Math.max(max, num(r.road, max)) };
  }
  function prowl(F) { audio(function (A) { if (A.prowl) A.prowl(Math.max(0, 3 - num(F.room.gap, 3))); }); }
  // What the rule adds to your Strike now: the weight the button shows, less the weight the same blow has under no sentence.
  function strikeBonus(F) {
    var Rule = R.Rule, i, s = F.p.slots, slot = -1, bare;
    for (i = 0; i < s.length; i++) if (s[i].k === 'S' && !s[i].spent) { slot = i; break; }
    if (slot < 0) return 0;                        // no Strike in your hand: nothing to say about it
    try { bare = Rule.clone(F); bare.sentence = null; return Rule.weight(F, 'p', slot) - Rule.weight(bare, 'p', slot); } catch (e) { return 0; }
  }

  // ---------------------------------------------------------------- the band: the room, in facts
  var BAND = 34, RB = { x: 148, y: 9, w: 31, h: 11 };      // RB: the RULES button, in the band's own corner
  function glyph(g, x, y, him) {                  // 5 wide, 9 high, feet at y
    var D = R.D;
    if (him) { D.rect(g, x, y - 9, 5, 9, 18); D.rect(g, x - 2, y - 6, 2, 2, 18); D.rect(g, x + 1, y - 8, 3, 2, 10); }
    else { D.rect(g, x, y - 8, 5, 8, 10); D.rect(g, x + 1, y - 9, 3, 1, 10); D.rect(g, x + 3, y - 7, 2, 2, 1); }
  }
  function slabX(m, i) { return 22 + i * m.sw; }
  function band(g, sc) {
    var D = R.D, F = sc.F, r = sc.rect, m = room(sc), kind = kindOf(F), y0 = r.y, fy = y0 + 28, i, x, b = sc.brk, txt, bonus = strikeBonus(sc.view && sc.view.p ? sc.view : F), hx;      // read from what the hand shows now
    m.sw = Math.max(12, Math.min(30, Math.floor(150 / m.road)));
    D.rect(g, 0, y0, 180, BAND, 1);
    R.Font.draw(g, 'STAGE ' + num(sc.def.stage, 1) + ': ' + rules(F, sc.def).name, 4, y0 + 1, 6);      // which stage, small, always
    txt = goalOf(F) ? goalOf(F).now(sc.goalSeen || F) : m.gap + (m.gap === 1 ? ' STEP' : ' STEPS') + ' OF ' + m.max + (bonus ? '. STRIKE ' + (bonus > 0 ? '+' : '') + bonus : '');
    R.Font.draw(g, txt, 4, y0 + 10, goalOf(F) ? 23 : m.gap <= 1 ? 19 : 10);
    D.rect(g, RB.x, y0 + RB.y, RB.w, RB.h, 10); D.rect(g, RB.x + 1, y0 + RB.y + 1, RB.w - 2, RB.h - 2, 1); R.Font.draw(g, 'RULES', RB.x + (RB.w >> 1) + 1, y0 + RB.y + 2, 10, { align: 'center' });
    D.rect(g, 2, fy, 20, 3, 10);                                                                 // where you stand
    for (i = 0; i < m.max; i++) { x = slabX(m, i); D.rect(g, x, fy, m.sw - 2, 3, i < m.gap ? 10 : 6); }
    if (m.road > m.max) {                                                                        // the broken end: a stub, and what lies below
      x = slabX(m, m.max);
      D.rect(g, x, fy, 2, 2, 6); D.rect(g, x + 2, fy, 1, 1, 6);
      for (i = m.max; i < m.road; i++) { x = slabX(m, i); D.rect(g, x + 4 + (i * 7) % 9, y0 + BAND - 2, 2, 1, 6); D.rect(g, x + 14 + (i * 5) % 7, y0 + BAND - 1, 3, 1, 6); }
    }
    glyph(g, 12, fy, false);
    hx = m.gap <= 0 ? 19 : slabX(m, m.gap - 1) + (m.sw >> 1) - 3;
    glyph(g, hx, fy, true);
    if (kind === 'hands' && !(F.over && F.over.winner === 'p')) {                                                                      // the sash: slack inside its length, a straight line at it
      var taut = m.gap >= m.max || sc.pullT > 0, x0 = 17, x1 = hx - 1, ys = fy - 4;
      if (taut || x1 - x0 < 6) D.rect(g, x0, ys, Math.max(1, x1 - x0), sc.pullT > 0 ? 2 : 1, 18);
      else { D.line(g, x0, ys, (x0 + x1) >> 1, ys + 3, 18, 1); D.line(g, (x0 + x1) >> 1, ys + 3, x1, ys, 18, 1); }
    }
    if (b) {                                                                                     // a step breaks: crack, the slab falls out of the band and down the picture
      x = slabX(m, b.i);
      if (b.t < 0.3) { D.rect(g, x, fy, m.sw - 2, 3, Math.floor(b.t * 20) % 2 ? 23 : 10); D.line(g, x + (m.sw >> 1) - 2, fy - 1, x + (m.sw >> 1) + 1, fy + 3, 1, 1); D.line(g, x + (m.sw >> 1) + 3, fy - 1, x + (m.sw >> 1), fy + 3, 18, 1); }
      else {
        var u = b.t - 0.3, yy = fy + 260 * u * u, a = u * 1.6, w = (m.sw - 2) / 2, cx = x + w, c = Math.cos(a), s = Math.sin(a), in0 = yy < y0 + BAND - 2;
        D.poly(g, [cx - c * w + s * 2, yy - s * w - c * 2, cx + c * w + s * 2, yy + s * w - c * 2, cx + c * w - s * 2, yy + s * w + c * 2, cx - c * w - s * 2, yy - s * w + c * 2], in0 ? 10 : 1);
        for (i = 0; i < 5 && u < 0.5; i++) D.rect(g, x - 2 - i * 2 - u * 14 * (i % 3), fy - 1 - u * (10 + i * 7) + u * u * 60, 2, 2, 10);   // dust, in whole pixels
      }
    }
  }

  // ---------------------------------------------------------------- the places in the move library's own pixels
  function sc_t() { return cur && !(cur.F.over) ? R.Engine.time : 0; }      // the chase: posts and road go by as long as he runs
  function won7() { return cur && cur.def ? Math.max(0, num(cur.def.stage, 1) - 1) : 0; }
  // The sun wears every stage you have won: he went through it, and it stays broken.
  var HOLES = [[8, 170, 9, 40], [74, 100, 12, -30], [44, 150, 14, 75], [2, 104, 11, 10], [80, 158, 15, -60], [38, 112, 17, 25]];
  function scars(d, col) {
    var i, j, h, a, n = Math.min(HOLES.length, won7());
    for (i = 0; i < n; i++) {
      h = HOLES[i]; var pts = [], q, l;
      for (j = 0; j < 9; j++) { a = (h[3] + j * 40) * Math.PI / 180; q = h[2] * (0.5 + ((j * 5 + i * 3) % 7) * 0.09); pts.push(h[0] + Math.cos(a) * q, h[1] + Math.sin(a) * q); }
      d.poly(pts, col, 0.25);
      for (j = 0; j < 4; j++) { a = (h[3] + j * 97 + 20) * Math.PI / 180; q = h[2] * 0.6; l = h[2] * (1.5 + (j * 3 + i) % 3 * 0.5); d.line(h[0] + Math.cos(a) * q, h[1] + Math.sin(a) * q, h[0] + Math.cos(a + 0.15) * l * 0.7, h[1] + Math.sin(a + 0.15) * l * 0.7, 1.6, col, 0.25); d.line(h[0] + Math.cos(a + 0.15) * l * 0.7, h[1] + Math.sin(a + 0.15) * l * 0.7, h[0] + Math.cos(a - 0.05) * l, h[1] + Math.sin(a - 0.05) * l, 1, col, 0.25); }
    }
  }
  function sun(d) { d.fill('paper'); d.disc(40, 132, 78, 'accent', 0.25); scars(d, 'paper'); }
  // three gates up the stair, one for each door of the stage; an open one lets the sun through
  function gates(d) {
    var F = cur && (cur.goalSeen || cur.F), g = goalOf(F), i, x, y, n, open;
    if (!g || !/^[SGF]+$/.test(F.room.plan)) return;
    for (n = F.room.plan.length, i = 0; i < n; i++) { x = -26 + i * 52; y = 12 + i * 18; open = i < F.room.done; d.box(x - 17, y, 34, 50, 'ink', 0.5); d.box(x - 14, y, 28, 46, open ? 'accent' : 'paper', 0.5); if (!open) for (n = 0; n < 4; n++) d.box(x - 12 + n * 7, y, 3, 46, 'mid', 0.5); n = F.room.plan.length; d.box(x - 22, y + 48, 44, 6, 'ink', 0.5); }
  }
  var BACK = {
    steps: function (d) { var i; sun(d); for (i = 0; i < 9; i++) d.box(-260 + i * 46, i * 15 - 8, 46 * (9 - i) + 400, 15, 'mid', 0.5); gates(d); d.floor('ink'); },
    // the road, far off and high: one span for each step of it. A broken span is gone; its pier stands.
    road: function (d) {
      var sc = cur, m = sc ? room(sc) : { max: 5, road: 5 }, b = sc && sc.brk, i, x, n = m.road, w = Math.min(40, Math.floor(190 / n)), x0 = -n * w / 2, u;
      sun(d);
      for (i = 0; i <= n; i++) { x = x0 + i * w; d.box(x - 2, 0, 5, i <= m.max ? 100 : 70 - (i * 13) % 22, 'mid', 0.4); }
      for (i = 0; i < m.max; i++) d.box(x0 + i * w - 2, 100, w + 5, 7, 'mid', 0.4);
      if (m.road > m.max) d.tri(x0 + m.max * w + 3, 107, x0 + m.max * w + 9, 107, x0 + m.max * w + 3, 100, 'mid', 0.4);
      if (b && b.t >= 0.3) { u = b.t - 0.3; x = x0 + b.i * w; d.poly([x, 107 - 300 * u * u, x + w, 107 - 300 * u * u - u * 30, x + w, 100 - 300 * u * u - u * 30, x, 100 - 300 * u * u], 'mid', 0.4); }
      else if (b) { x = x0 + b.i * w; d.box(x, 100, w, 7, Math.floor(b.t * 20) % 2 ? 'blade' : 'mid', 0.4); }
      d.floor('ink');
    },
    hands: function (d) { d.fill('paper'); d.disc(40, 132, 78, 'mid', 0.25); scars(d, 'paper'); d.box(-400, 0, 800, 9, 'mid', 0.5); d.floor('ink'); },      // no red but the sash
    // the hunt turned round: the sky is his blood red now and the broken sun is black
turn: function (d) { d.fill('accent'); d.disc(40, 132, 78, 'mid', 0.25); scars(d, 'accent'); var t = sc_t(), i, x; for (i = 0; i < 9; i++) { x = 340 - (t * 210 + i * 83) % 747; d.box(x, 0, 9 + i % 3 * 5, 60 + (i * 37) % 70, 'mid', 0.6); } for (i = 0; i < 6; i++) { x = 320 - (t * 420 + i * 131) % 786; d.box(x, 6 + (i * 29) % 22, 60, 2, 'ink', 0.9); } d.floor('ink'); }
  };
  // THE ROAD: you stand ON it. The deck of the viaduct under both of you, its piers going down into nothing, and behind
  // you the broken end with the drop. The far spans (above) still show which steps are left.
  var far = BACK.road;
  BACK.road = function (d) {
    var i, x, e = -74;
    far(d);
    d.box(-600, -400, 1200, 400, 'paper');                                        // no ground: the air under the road
    d.box(-600, -44, 1200, 3, 'mid', 0.5);                                         // the valley floor, far below
    for (i = 0; i < 5; i++) { x = -30 + i * 110; d.box(x - 7, -400, 14, 392, 'ink'); d.tri(x - 19, -9, x - 7, -9, x - 7, -24, 'ink'); d.tri(x + 7, -9, x + 19, -9, x + 7, -24, 'ink'); }
    d.box(e, -10, 900, 10, 'ink');                                               // the deck
    d.tri(e, 0, e - 9, 0, e, -4, 'ink'); d.tri(e, -10, e - 13, -10, e, -5, 'ink'); d.box(e - 4, -7, 4, 2, 'ink');      // the broken end, behind you
    d.box(e - 20, -22, 7, 5, 'ink'); d.box(e - 31, -37, 5, 4, 'ink'); d.box(e - 15, -41, 3, 3, 'ink'); d.line(e - 12, -12, e - 16, -19, 1, 'ink');      // what is still falling
  };
  // the sash, from your sword hand to his empty one, over both bodies
  function sash(d, o) {
    var sc = cur; if (!sc || sc.F.over && sc.F.over.winner === 'p' || !o.you || !o.he || !o.you.hand || !o.he.hand) return;
    var m = room(sc), a = o.you.hand, b = o.he.hand, taut = !sc.slack && (m.gap >= m.max || sc.pullT > 0), mx = (a[0] + b[0]) / 2, my;
    if (taut) d.line(a[0], a[1], b[0], b[1], sc.pullT > 0 ? 5 : 3, 'red');
    else { my = Math.max(4, Math.min(a[1], b[1]) - 10 - 8 * (sc.slack ? 2 : m.max - m.gap)); d.line(a[0], a[1], mx, my, 3, 'red'); d.line(mx, my, b[0], b[1], 3, 'red'); }
    d.disc(a[0], a[1], 3.6, 'red'); d.disc(b[0], b[1], 3.6, 'red');
  }
  function look(kind) {
    var pal = PAL, q; if (kind === 'turn') { pal = {}; for (q in PAL) pal[q] = PAL[q]; pal.mid = '#6e0b10'; }
    var p = { look: 'steps', pal: pal, back: BACK[kind] || BACK.steps };
    if (kind === 'hands') { p.bare = function () { return true; }; p.bareYou = p.bare; p.zoom = 1.16; p.over = sash; }      // no sword in either hand, a closer camera
    return p;
  }
  // They stand as far apart as the band says: he is near when he is near.
  function stand(sc, now) { try { if (sc.stage.spread) sc.stage.spread(Math.max(0, room(sc).gap - 1) * 26, now); } catch (e) { /* the band says it */ } }
  function redraw(sc) {
    stand(sc);
 try { if (sc.stage.pose && !(sc.stage.busy && sc.stage.busy())) sc.stage.pose('you', 'rise'); } catch (e) { /* the band shows it all the same */ } }

  // ---------------------------------------------------------------- played moments
  function* breaks(sc, ev) {
    var m = room(sc), E = R.Engine, left = num(ev.gapMax, m.max);
    sc.brk = { i: Math.min(m.road - 1, left), t: 0 };
    sfx('guard_break', { vol: 0.8 }); E.shake(2, 0.25);
    sc.say('THE ROAD BREAKS: ' + left + (left === 1 ? ' STEP' : ' STEPS') + ' LEFT');
    yield 0.3;
    sfx('hit', { vol: 0.9, pitch: 0.5 }); E.shake(3, 0.2);
    yield 0.75;
    sfx('step', { vol: 0.6, pitch: 0.6 });
    sc.brk = null; redraw(sc);
    yield 0.25;
  }
  function* pull(sc) {
    sc.pullT = 0.4; sfx('whoosh_f', { pitch: 1.4 }); sfx('clang', { vol: 0.5, pitch: 1.5 }); R.Engine.shake(2, 0.15); redraw(sc);
    yield 0.4; sc.pullT = 0; redraw(sc);
  }
  function fit(heads, tails) {                      // the longest wording that fits one line of the screen
    var i, j, t; for (j = 0; j < tails.length; j++) for (i = 0; i < heads.length; i++) { t = heads[i] + tails[j]; if (!R.Font.width || R.Font.width(t) <= 176) return t; }
    return heads[heads.length - 1] + tails[tails.length - 1];
  }
  function real() { return !!(R.HuntShow && R.HuntShow.ready && R.HuntShow.ready()); }
  function pickBeat(sc, kind) {
    var n, i, c = num(sc.F.room.caught, 1);
    if (kind === 'hands') { n = 4 + ((num(sc.def.stage, 4) + c) % 2); if (n === seq.last) n = 9 - n; }
    else if (sc.beatLast === undefined) { for (n = -1, i = 0; i < 4; i++) { var q = (num(sc.def.stage, 2) + 3 + i) % 4; if (!seq.firsts[q] && q !== seq.last) { n = q; break; } } if (n < 0) { seq.firsts = {}; n = (seq.last + 1) % 4; } seq.firsts[n] = 1; }
    else { n = (sc.beatLast + 1) % 4; if (n === seq.last) n = (n + 1) % 4; }
    sc.beatLast = seq.last = n; return n;
  }
  // Which blow beat which, in one line, held before the cut to the beating.
  function hasYou(res, turns) {
    var W = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, y = W[res.p.k], h = W[res.r.k];
    return (res.p.k === res.r.k ? 'BOTH ' + y + ', HIS TIE' : 'HIS ' + h + ' BEAT YOUR ' + y) + (turns ? '. HE TURNS' : '. HE HAS YOU');
  }
  // Would a tap in time save you from a catch that kills? Asked of the rule itself, on a copy of the fight.
  function tapSaves(F) {
    var c, pr;
    try { c = R.Rule.clone(F); pr = R.Hunt.press ? R.Hunt.press(c, true) : null; return !!(pr && !c.over && c.p.hp > 0); } catch (e) { return false; }
  }
  function* caught(sc, ev, res) {
    var F = sc.F, kind = kindOf(F), kill = !!F.over, ask = !kill || tapSaves(F), n = pickBeat(sc, kind), out = null, pr = null, j, torn = null, beat = num(ev.beat, num(F.room.beat, 0)), ok, name;
    for (j = 0; j < res.ev.length; j++) if (res.ev[j].t === 'tear' && res.ev[j].side === 'p') torn = res.ev[j].k;
    sc.gapShown = 0;                                                                                // he has you: no step is left
    seq.catches++;
    sc.say(hasYou(res, kind === 'turn')); yield 0.6;                                                                 // which blow it was, before the picture is cut away
    if (real()) {
      // A catch that kills is played too. The tap is asked only where the rule lets it change something.
      try { out = yield* R.HuntShow.beat(sc, n, { short: R.HuntShow.seen(n), bare: kind === 'hands', pin: ask && kind === 'hands', brace: ask && kind !== 'hands', breath: num(F.room.breath, 0), window: num(F.room.window, Math.max(0.4, 0.6 - 0.03 * (num(sc.def.stage, 2) - 1))) }); }
      catch (e) { if (typeof console !== 'undefined') console.error('the hunt, beating ' + n + ': ' + (e && e.stack || e)); }
    } else yield 0.5;
    ok = !!(out && (out.braced || out.kicked));
    try { pr = R.Hunt.press ? R.Hunt.press(F, ok) : null; } catch (e2) { pr = null; }                 // the only place this fight heals or mends
    if (F.over) { HS_last = { ok: ok, killed: true, asked: ask }; return; }                           // it was the last: his finishing blow follows (fight.js, def.lost)
    // The line states what happened, from the state itself: the health the beating took (what you had when he caught
    // you, less what you have now) and whether the blow you threw is torn now.
    var k = (pr && pr.k) || ev.k || torn || res.p.k, lost = Math.max(0, num(sc.hpCaught, F.p.hp) - F.p.hp), tornNow = !!(F.p.tears && F.p.tears[k] > 0);
    name = R.NAME[k];
    sc.view = F; sc.lag.p = Math.max(sc.lag.p, F.p.hp);
    sc.goalSeen = null; sc.gapSeen = num(F.room.gap, 0); sc.gapShown = undefined;                                       // he has let you go: now the band shows where you stand
    sc.say((ok ? (kind === 'hands' ? 'YOU KICKED OUT' : 'YOU HELD ON') : 'HE HAD YOU') + '. HEALTH -' + lost + (F.room.tear || tornNow ? '\nYOUR ' + name + (tornNow ? ' IS TORN' : ' IS WHOLE') : ok && num(F.room.gapMax, 2) > 1 && kind !== 'turn' ? '\nYOU GOT AWAY' : ''));
    HS_last = { ok: ok, lost: lost, torn: tornNow, k: k, line: sc.line };
    yield 1.5;
  }
  var HS_last = null;
  // The exchange in the hunt's own words, two short lines: who won and why, then what it did (read from the events).
  function lineOf(res, sc) {
    var W = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, w = res.won, y = W[res.p.k], h = W[res.r.k], i, ev, back = 0, closer = 0, head, tail = '', lostP = 0;
    if (!w) return goalOf(sc.F) ? 'BOTH ' + y + ', EVEN\nNOBODY WINS, NOBODY MOVES' : null;
    for (i = 0; i < res.ev.length; i++) { ev = res.ev[i]; if (!ev) continue; if (ev.t === 'room' && ev.what === 'back') back += num(ev.n, 0); if (ev.t === 'room' && ev.what === 'closer') closer += num(ev.n, 0); if (ev.t === 'hurt' && ev.side === 'p' && ev.why !== 'beating') lostP += num(ev.n, 0); }
    var gl = null, owed = null, near = 0, away = -1; for (i = 0; i < res.ev.length; i++) if (res.ev[i] && res.ev[i].t === 'room') { if (res.ev[i].what === 'near') near = 1; if (res.ev[i].what === 'away') away = num(res.ev[i].n, 0); if (res.ev[i].what === 'goal') gl = res.ev[i]; if (res.ev[i].what === 'owed') owed = res.ev[i]; }
    head = res.p.k === res.r.k ? 'BOTH ' + y + '. TIE GOES TO ' + (w === 'p' ? 'YOU' : 'HIM') : w === 'p' ? 'YOUR ' + y + ' BEAT HIS ' + h : 'HIS ' + h + ' BEAT YOUR ' + y;
    if (w === 'p') tail = gl ? { DOOR: 'THE DOOR OPENS', KNOT: 'A KNOT GOES', DEBT: 'PAID BACK', LURE: 'IT COUNTS', CATCH: 'YOU HAVE HIM' }[gl.goal] + '. ' + gl.n + ' OF ' + gl.of + ' DONE' : near ? 'YOU ARE ' + near + (near === 1 ? ' STEP' : ' STEPS') + ' CLOSER' : res.dmg > 0 ? 'HE LOSES ' + res.dmg : goalOf(sc.F) && !back ? 'HE IS HELD WHERE HE IS' : back > 0 ? 'HE IS THROWN BACK ' + back + (back === 1 ? ' STEP' : ' STEPS') : 'NO DAMAGE';
    else if (away >= 0) tail = away ? 'HE GETS ' + away + (away === 1 ? ' STEP' : ' STEPS') + ' FURTHER' : 'HE IS AS FAR AS HE GETS';
    else if (res.ev.some(function (e) { return e && e.what === 'caught'; })) tail = kindOf(sc.F) === 'turn' ? 'HE TURNS ON YOU' : 'HE HAS YOU';
    else tail = (lostP > 0 ? 'YOU LOSE ' + lostP + '. ' : '') + (closer > 0 ? 'HE IS ' + closer + (closer === 1 ? ' STEP' : ' STEPS') + ' CLOSER' : '');
    if (owed) tail += (tail ? '. ' : '') + 'PAY BACK A ' + W[owed.k];
    return head + '\n' + tail;
  }

  // What each button would do if its blow lands, in one word, over the number (which means nothing where no blow hurts):
  // the wanted kind in red, the others the steps they push him. And his bar becomes the stage's goals, one mark each.
  function told(g, sc, k, t, red) {                 // one word at the foot of a button, and the number gone
    var D = R.D, i = 'SGF'.indexOf(k), bx = [2, 61, 121][i], bw = [57, 58, 57][i], by = sc.handY, dn = sc.pressed === k, d = dn ? 1 : 0, mid = bx + d + ((bw - 2) >> 1), tw = t.length * 6;
    D.rect(g, bx + d + 28, by + d + 5, bw - 33, 20, dn ? 1 : 10);
    if (red) D.rect(g, bx + d + 3, by + d + 67, bw - 8, 11, 18);
    R.Font.draw(g, t, mid, by + d + 69, red ? 10 : dn ? 10 : 1, { align: 'center' });
  }
  function pushed(n) { return n > 0 ? '+' + n + (n === 1 ? ' STEP' : ' STEPS') : 'HOLDS HIM'; }
  function stepsTold(g, sc) {                       // where his health counts: the Guard and the Feint that win push him, they do not hurt
    var r = sc.F.room, n = Math.min(num(r.push, 1), num(r.gapMax, 2) - num(r.gap, 0)), i;
    if (sc.F.over || goalOf(sc.F) || typeof r.push !== 'number') return;
    for (i = 1; i < 3; i++) if (R.Rule.left(sc.view, 'p', 'SGF'[i])) told(g, sc, 'SGF'[i], pushed(n), false);
  }
  function goalHud(g, sc) {
    var D = R.D, F = sc.goalSeen || sc.F, s = goalOf(F), v = sc.view, w, i, k, r = F.room, n = r.plan ? r.plan.length : 1, x, want, push, W = { DOOR: 'OPENS', KNOT: 'KNOT', DEBT: 'PAYS', LURE: 'COUNTS', CATCH: 'CATCHES' };
    if (!s) return;
    D.rect(g, 0, 0, 81, 16, 1); w = Math.floor(74 / n);
    for (i = 0; i < n; i++) { x = 5 + i * w; D.rect(g, x, 4, w - 3, 8, i < r.done ? 18 : 4); if (i >= r.done) D.rect(g, x + 1, 5, w - 5, 6, 1); }
    if (sc.F.over && sc.F.over.winner !== 'p') return;      // his hand is on you: the buttons are gone
    want = s.want(F); push = Math.min(num(r.push, 1), num(r.gapMax, 2) - num(r.gap, 0));
    for (i = 0; i < 3; i++) {
      k = 'SGF'[i]; if (!R.Rule.left(v, 'p', k)) continue;
      if (F.over) { told(g, sc, k, '', false); continue; } var hit = want === '*' || k === want, w1 = s.what[r.plan[r.done]]; told(g, sc, k, hit ? W[w1] : w1 === 'CATCH' ? '1 CLOSER' : pushed(push), hit);
    }
  }

  // BARE HANDS, the way in: three seconds on the stage itself, in the same flat figures as the fight. Neither holds a
  // sword; the sash hangs between you, then it is pulled tight.
  function* handsIntro(sc) {
    var E = R.Engine, was = sc.hud, seen = R.Save.data.seen;
    function* hold(sec) { var t = 0; while (t < sec) { yield 0; t += 1 / 60; if (t > 0.3 && seen['hunt.hands'] && sc.tapped()) return; } }
    sc.hud = false; sc.slack = true; sc.taps = 0; sc.introLine = num(sc.F.room.gapMax, 2) === 1 ? 'FACE TO FACE' : 'NO SWORDS'; redraw(sc);
    try {
      sfx('whoosh_s', { pitch: 0.7 }); yield* hold(1.1);
      sc.slack = false; sc.pullT = 0.5; sc.introLine = num(sc.F.room.gapMax, 2) === 1 ? 'THE SASH IS WOUND TO THE END' : 'HIS SASH HOLDS YOUR HAND'; sfx('whoosh_f', { pitch: 1.3 }); sfx('guard_break'); E.shake(4, 0.3); redraw(sc);
      yield 0.5; sc.pullT = 0; redraw(sc);
      yield* hold(1.4);
      seen['hunt.hands'] = true;
    } finally { sc.hud = was; sc.slack = false; sc.pullT = 0; sc.introLine = null; sc.taps = 0; redraw(sc); }
  }

  // THE HUNT TURNS, the way in: he stands close, and it is he who gives way.
  function* turnIntro(sc) {
    var was = sc.hud, g = sc.gapSeen;
    function* hold(sec) { var t = 0; while (t < sec) { yield 0; t += 1 / 60; if (t > 0.3 && sc.tapped()) return; } }
    sc.hud = false; sc.taps = 0; sc.gapShown = 1; sc.introLine = 'HE HAS NO ROAD LEFT'; redraw(sc);
    try {
      yield* hold(1.3); sfx('guard_break'); R.Engine.shake(4, 0.3); sc.introLine = 'NOW HE RUNS'; sc.gapShown = undefined; sc.gapSeen = num(sc.F.room.gap, 3); redraw(sc);
      yield* hold(1.5);
    } finally { sc.hud = was; sc.introLine = null; sc.gapShown = undefined; sc.gapSeen = g; sc.taps = 0; redraw(sc); }
  }
  // The beating the other way round. In the last stage every catch is one; every other won stage ends on one (R.Seven
  // calls `won`), each bigger than the last. n: which of the six beatings; full: in its long form, up to where he lies.
  var PAY = [{ n: 1 }, { n: 2 }, { n: 0 }, { n: 4, bare: true }, { n: 3 }, { n: 5, bare: true }], LAST = { n: 3, full: true, until: 12.9 },
    CATCH = { n: 2, flip: true }, THROWS = [{ n: 4, bare: true, until: 4.3 }, { n: 1, bare: true, until: 4 }, { n: 2, bare: true, until: 3.7 }];      // stage 6: every blow you land is a throw, cut before he is up
  function* yours(sc, p) {
    if (!real()) return;
    try { yield* R.HuntShow.beat(sc, p.n, { swap: true, short: !p.full, bare: !!p.bare, flip: !!p.flip, until: p.until }); }
    catch (e) { if (typeof console !== 'undefined') console.error('the hunt, your beating ' + p.n + ': ' + (e && e.stack || e)); }
  }
  function* wonStage(sc, over, won) { yield* yours(sc, PAY[Math.max(0, Math.min(PAY.length - 1, (won ? won.n : num(sc.def.stage, 1)) - 1))]); sc.hud = false; sc.cover = function (g) { R.D.rect(g, 0, 0, R.Engine.W, R.Engine.H, 1); }; }

  // ---------------------------------------------------------------- one stage
  function make(step, n) {
    var kind = KIND[step.sentence] || (R.Hunt.kinds && R.Hunt.kinds[step.sentence]) || 'steps', def = {
      id: step.fight || 'hunt' + n, name: 'THE HUNT', title: TITLE[kind], kind: kind, form: 'hunt', stage: n, sentence: step.sentence, row: 7, sloppy: step.sloppy || 0, depth: step.depth || 3,
      music: MUSIC[n] || 'hunt5', fallbackMusic: 'boss2', room: step.room, cfg: step.cfg, look: look(kind),
      place: { bg: [12, 13, 1], accent: 18, floor: 0.82, you: { body: 3, inner: 4, blade: 23, dark: 1 }, he: { body: 1, inner: 2, blade: kind === 'hands' ? 0 : 23, mask: 10, scarf: 18, dark: 1, spent: 6 },
        back: function (g, x, y, W, H) { var D = R.D, fy = y + Math.round(H * 0.82), hy = y + Math.round(H * 0.52); D.disc(g, x + 128, y + Math.round(H * 0.26), 30, 1); D.rect(g, x, hy, W, fy - hy, 13); D.poly(g, [x + 96, hy, x + 122, hy, x + W + 40, fy, x - 30, fy], 1); } },
      blows: 'A THROWN BLOW IS SPENT. HE THROWS ALL SIX OF HIS BEFORE HE HAS SIX AGAIN.',
      lessons: sentence(step.sentence).goal ? false : undefined,
      lineSec: 1, bookSay: false,                    // a result line stands a second at least; the book's lines are not explained in the hunt and are not shown here
      line: lineOf,
      // a blow that meets the goal, and the one of his that catches you, are played as the heaviest; the rest grow through the hand
      heft: function (res, sc) { if (!goalOf(sc.F)) return null; var big = res.ev.some(function (e) { return e.t === 'room' && (e.what === 'goal' || e.what === 'caught'); }); return { w: big ? 9 : res.won ? 1 + Math.min(4, sc.F.p.thrown) : 1, last: big }; },
      over: function (g, sc) { goalHud(g, sc); stepsTold(g, sc); },
      before: function (sc) { sc.goalSeen = goalOf(sc.F) ? R.Rule.clone(sc.F) : null; },      // the goal on the screen moves with the played event, not before it
      enter: function (sc) { cur = sc; sc.goalSeen = null; sc.gapShown = sc.gapSeen = sc.maxSeen = sc.bonusSeen = sc.hpCaught = undefined; sc.brk = null; sc.pullT = 0; sc.beatLast = undefined; sc.rulesOpen = false; sc.slack = false; sc.introLine = null; prowl(sc.F); stand(sc, true); },
      // ONE card at the start of the stage: its name and its whole rule. After a fall at this stage only the RULES button shows it.
      rules: function* (sc, card) {
        var ru = rules(sc.F, sc.def), again = !!sc.def.again || !!(R.Game.run && R.Game.run.rises > 0);
        sc.ruleCard = ['STAGE ' + (WORDS[sc.def.stage] || sc.def.stage) + ': ' + ru.name, ru.lines.join('\n')];
        if (!again) yield* card(sc.ruleCard, { head: true, tap: true });
        else yield 0.7;                                // the picture fades in first: no blow is asked on a black screen
      },
      tap: function (sc, x, y) {
        if (sc.rulesOpen) { sc.rulesOpen = false; sfx('select'); return true; }
        if (sc.picking && !sc.cardLines && sc.hud && x >= RB.x - 8 && y >= sc.rect.y && y <= sc.rect.y + RB.y + RB.h + 6) { if (!sc.ruleCard) { var ru = rules(sc.F, sc.def); sc.ruleCard = ['STAGE ' + (WORDS[sc.def.stage] || sc.def.stage) + ': ' + ru.name, ru.lines.join('\n')]; } sc.rulesOpen = true; sfx('tick'); return true; }
        return false;
      },
      intro: kind === 'hands' ? handsIntro : kind === 'turn' ? turnIntro : undefined,
      update: function (sc, dt) {
        var st = sc.stage, F = sc.F; cur = sc; if (sc.brk) { sc.brk.t += dt; redraw(sc); }
        if (sc.picking) { sc.goalSeen = null; sc.gapSeen = num(F.room.gap, 0); sc.maxSeen = num(F.room.gapMax, 5); }
        try { if (st.state && st.state.youLeft === false && st.setStance && !(st.busy && st.busy())) st.setStance(st.state.name, true); } catch (e) { /* the map still says who is who */ }   // you stay on the left, as on the map
      },
      draw: function (g, sc) {
        var r = sc.rect;
        if (sc.hud) band(g, sc);
        if (sc.introLine) { R.D.rect(g, 0, r.y + r.h - 16, 180, 16, 1); R.Font.draw(g, sc.introLine, 90, r.y + r.h - 12, 10, { align: 'center' }); }
        if (sc.rulesOpen && sc.ruleCard && sc.hud) R.Hud.card(g, r, sc.ruleCard, { head: true, tap: true });
      },
      on: function* (sc, res) {
        var i, ev, F = sc.F, beat = 0, hit = false;
        if (res.won === 'p' && res.dmg > 0) audio(function (A) { if (A.stagger) A.stagger(); });
        for (i = 0; i < res.ev.length; i++) { ev = res.ev[i]; if (ev && ev.t === 'hurt' && ev.side === 'p' && ev.why === 'beating') beat += num(ev.n, 0); if (ev && ev.t === 'room' && ev.what === 'caught') hit = true; }
        if (hit && !F.over) { sc.hpCaught = F.p.hp + beat; sc.view = R.Rule.clone(F); sc.view.p.hp = sc.hpCaught; sc.lag.p = sc.hpCaught; }      // the bar falls with the beating, not before it
        for (i = 0; i < res.ev.length; i++) {
          ev = res.ev[i]; if (!ev || ev.t !== 'room') continue;
          if ((ev.what === 'back' || ev.what === 'closer') && typeof ev.gap === 'number') { sc.gapShown = ev.gap; redraw(sc); sfx('step'); yield 0.25; }
          else if (ev.what === 'mark' || ev.what === 'owed') sc.goalSeen = null;
          else if ((ev.what === 'near' || ev.what === 'away') && typeof ev.gap === 'number') { sc.goalSeen = null; sc.gapShown = ev.gap; redraw(sc); sfx('step'); yield 0.25; }
          else if (ev.what === 'yours') { sc.gapShown = 0; redraw(sc); sc.say(kind === 'turn' ? 'YOU HAVE HIM' : 'YOUR THROW'); yield 0.6; if (ev.n < ev.of) yield* yours(sc, kind === 'turn' ? CATCH : THROWS[(ev.n - 1) % THROWS.length]); }
          else if (ev.what === 'goal') { sc.goalSeen = null; sfx(ev.goal === 'DOOR' ? 'guard_break' : ev.goal === 'KNOT' ? 'whoosh_f' : 'clang', { vol: 0.9, pitch: 0.8 }); R.Engine.shake(3, 0.2); yield 0.45; }
          else if (ev.what === 'break') { yield* breaks(sc, ev); sc.maxSeen = num(ev.gapMax, sc.maxSeen); }
          else if (ev.what === 'run' && typeof ev.gap === 'number') { sc.gapShown = ev.gap; redraw(sc); }
          else if (ev.what === 'pull' && !F.over) { if (typeof ev.gap === 'number') sc.gapShown = ev.gap; yield* pull(sc); }
          else if (ev.what === 'caught' && (!F.over || F.over.winner === 'r')) yield* caught(sc, ev, res);
        }
        sc.gapSeen = num(F.room.gap, 0); sc.maxSeen = num(F.room.gapMax, 5); sc.gapShown = undefined; sc.view = F; redraw(sc); prowl(F);
      },
      // the end of the hunt: he is on his knee, and now he gets the longest beating of all; then the mask comes off
      outro: kind === 'turn' ? function* (sc) { sc.hud = false; yield* yours(sc, LAST); if (R.Unmask && R.Unmask.play) { sc.hud = false; yield* R.Unmask.play(sc, R.SevenRun && R.SevenRun.plan && !(R.Game && R.Game.run) ? { record: R.Under.record(R.SevenRun.plan.endings) } : {}); } sc.hud = true; } : undefined,
      lost: function* (sc, over) { if (real()) { try { yield* R.HuntShow.fall(sc, over.finisher, { bare: kindOf(sc.F) === 'hands' }); } catch (e) { if (typeof console !== 'undefined') console.error('the hunt, his last blow: ' + (e && e.stack || e)); } } },
      hud: { number: false },                        // the core's bar (tallies under three signs) without the number at his last blow: his blows do no damage here
      bookY: BAND + 2, ends: false
    };
    if (typeof step.hpR === 'number') def.hpR = step.hpR; else def.hpR = (R.Seven && R.Seven.TUNE && R.Seven.TUNE.HPR[n - 1]) || 20;
    return def;
  }
  var steps = (R.Hunt && R.Hunt.STEPS) || [], i;
  for (i = 1; i < steps.length && i < 7; i++) if (steps[i] && !R.Fights.get(steps[i].fight || 'hunt' + (i + 1))) R.Fights.add(make(steps[i], i + 1));

  if (R.Seven && R.Seven.form && R.Seven.form('hunt')) R.Seven.form('hunt').won = wonStage;
  // Stage 1 of the chain is made here too (steps[0]), so that it has the band, the card, the press and the line of the others.
  R.HuntStages = { won: wonStage, reset: function () { seq.last = -1; seq.firsts = { 0: 1 }; seq.catches = 0; }, catches: function () { return seq.catches; },
    // what is true at the end: how often you fell and how often he caught you
    tally: function (falls) { var c = seq.catches; return (falls ? 'YOU FELL ' + falls + (falls === 1 ? ' TIME' : ' TIMES') : 'YOU DID NOT FALL') + '. HE CAUGHT YOU ' + (c ? c + (c === 1 ? ' TIME.' : ' TIMES.') : 'NOT ONCE.'); }, title: function (def) { return sentence(def && def.sentence).name || (def && def.title) || TITLE[KIND[def && def.sentence]] || TITLE.steps; }, bonus: strikeBonus, TITLE: TITLE,
    first: steps[0] ? make(steps[0], 1) : null, rules: rules, lineOf: lineOf, last: function () { return HS_last; }, RB: RB };
})(globalThis.RIVAL = globalThis.RIVAL || {});
