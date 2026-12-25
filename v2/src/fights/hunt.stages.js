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
  var seq = { last: -1, firsts: { 0: 1 } };        // beatings across one fight 7: hunt1 opens with 0 (UP)
  var KIND = { 'hunt.steps': 'steps', 'hunt.walk': 'steps', 'hunt.road': 'road', 'hunt.hands': 'hands' };
  var TITLE = { steps: 'THE STEPS', road: 'THE ROAD YOU BREAK', hands: 'BARE HANDS' };
  var MUSIC = [null, 'hunt1', 'hunt2', 'hunt3', 'hunt4', 'hunt5', 'hunt3', 'hunt5'];
  var PAL = { paper: '#e9e2cf', mid: '#a9a089', ink: '#141112', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#c8141c', edge: '#141112' };

  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
  function audio(f) { try { if (R.Audio) f(R.Audio); } catch (e) { /* silent */ } }
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
  function kindOf(F) { var k = R.Hunt && R.Hunt.kinds && R.Hunt.kinds[F.sentence]; return k || KIND[F.sentence] || 'steps'; }
  function room(sc) { var r = sc.F.room || {}, max = Math.max(1, num(r.gapMax, 5)); return { gap: Math.max(0, sc.gapShown === undefined ? num(r.gap, 0) : sc.gapShown), max: max, road: Math.max(max, num(r.road, max)) }; }
  function prowl(F) { audio(function (A) { if (A.prowl) A.prowl(Math.max(0, 3 - num(F.room.gap, 3))); }); }
  // What the rule adds to your Strike now: the weight the button shows, less the weight the same blow has under no sentence.
  function strikeBonus(F) {
    var Rule = R.Rule, i, s = F.p.slots, slot = -1, bare;
    for (i = 0; i < s.length; i++) if (s[i].k === 'S' && (slot < 0 || !s[i].spent)) { slot = i; if (!s[i].spent) break; }
    if (slot < 0) return 0;
    try { bare = Rule.clone(F); bare.sentence = null; return Rule.weight(F, 'p', slot) - Rule.weight(bare, 'p', slot); } catch (e) { return 0; }
  }

  // ---------------------------------------------------------------- the band: the room, in facts
  var BAND = 27;
  function glyph(g, x, y, him) {                  // 5 wide, 9 high, feet at y
    var D = R.D;
    if (him) { D.rect(g, x, y - 9, 5, 9, 18); D.rect(g, x - 2, y - 6, 2, 2, 18); D.rect(g, x + 1, y - 8, 3, 2, 10); }
    else { D.rect(g, x, y - 8, 5, 8, 10); D.rect(g, x + 1, y - 9, 3, 1, 10); D.rect(g, x + 3, y - 7, 2, 2, 1); }
  }
  function slabX(m, i) { return 22 + i * m.sw; }
  function band(g, sc) {
    var D = R.D, F = sc.F, r = sc.rect, m = room(sc), kind = kindOf(F), y0 = r.y, fy = y0 + 21, i, x, b = sc.brk, txt, bonus = strikeBonus(F), hx;
    m.sw = Math.max(12, Math.min(30, Math.floor(150 / m.road)));
    D.rect(g, 0, y0, 180, BAND, 1);
    txt = m.gap + (m.gap === 1 ? ' STEP' : ' STEPS') + (kind === 'road' ? '. ROAD ' + m.max : kind === 'hands' ? '. SASH ' + m.max : '') + (bonus > 0 ? '. STRIKE +' + bonus : '');
    R.Font.draw(g, txt, 4, y0 + 2, m.gap <= 1 ? 19 : 10);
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
    if (kind === 'hands') {                                                                      // the sash: slack inside its length, a straight line at it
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
  function sun(d) { d.fill('paper'); d.disc(40, 132, 78, 'accent', 0.25); }
  var BACK = {
    steps: function (d) { var i; sun(d); for (i = 0; i < 9; i++) d.box(-260 + i * 46, i * 15 - 8, 46 * (9 - i) + 400, 15, 'mid', 0.5); d.floor('ink'); },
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
    hands: function (d) { sun(d); d.box(-400, 0, 800, 9, 'mid', 0.5); d.floor('ink'); }
  };
  // the sash, from your sword hand to his empty one, over both bodies
  function sash(d, o) {
    var sc = cur; if (!sc || !o.you || !o.he || !o.you.hand || !o.he.hand) return;
    var m = room(sc), a = o.you.hand, b = o.he.hand, taut = m.gap >= m.max || sc.pullT > 0, mx = (a[0] + b[0]) / 2, my;
    if (taut) d.line(a[0], a[1], b[0], b[1], sc.pullT > 0 ? 3 : 2, 'red');
    else { my = Math.max(4, Math.min(a[1], b[1]) - 10 - 8 * (m.max - m.gap)); d.line(a[0], a[1], mx, my, 2, 'red'); d.line(mx, my, b[0], b[1], 2, 'red'); }
    d.disc(a[0], a[1], 2.6, 'red'); d.disc(b[0], b[1], 2.6, 'red');
  }
  function look(kind) {
    var p = { look: 'steps', pal: PAL, back: BACK[kind] || BACK.steps };
    if (kind === 'hands') { p.bare = function () { return true; }; p.over = sash; }
    return p;
  }
  function redraw(sc) { try { if (sc.stage.pose && !(sc.stage.busy && sc.stage.busy())) sc.stage.pose('you', 'rise'); } catch (e) { /* the band shows it all the same */ } }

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
  function* caught(sc, ev, res) {
    var F = sc.F, kind = kindOf(F), n = pickBeat(sc, kind), out = null, pr = null, j, torn = null, beat = num(ev.beat, num(F.room.beat, 0)), ok, name;
    for (j = 0; j < res.ev.length; j++) if (res.ev[j].t === 'tear' && res.ev[j].side === 'p') torn = res.ev[j].k;
    if (real()) {
      try { out = yield* R.HuntShow.beat(sc, n, { short: R.HuntShow.seen(n), pin: kind === 'hands', brace: kind !== 'hands', window: num(F.room.window, Math.max(0.4, 0.6 - 0.03 * (num(sc.def.stage, 2) - 1))) }); }
      catch (e) { if (typeof console !== 'undefined') console.error('the hunt, beating ' + n + ': ' + (e && e.stack || e)); }
    } else yield 0.5;
    ok = !!(out && (out.braced || out.kicked));
    try { pr = R.Hunt.press ? R.Hunt.press(F, ok) : null; } catch (e2) { pr = null; }                 // the only place this fight heals or mends
    sc.view = F; sc.lag.p = F.p.hp;
    name = R.NAME[(pr && pr.k) || torn || ev.k || res.p.k];
    sc.gapShown = undefined;                                                                        // he has let you go: the band shows where you stand now
    if (pr && pr.ok) sc.say(fit([(kind === 'hands' ? 'YOU KICKED OUT: ' : 'YOU HELD ON: ') + (beat - pr.healed) + '. ', kind === 'hands' ? 'KICKED OUT: ' + (beat - pr.healed) + '. ' : 'HELD ON: ' + (beat - pr.healed) + '. '], pr.mended ? ['YOUR ' + name + ' IS WHOLE AGAIN', 'YOUR ' + name + ' IS WHOLE', name + ' WHOLE'] : torn ? ['YOUR ' + name + ' IS TORN'] : ['']));
    else sc.say('HE HAD YOU: ' + beat + (torn || pr ? '. YOUR ' + name + ' IS TORN' : ''));
    yield 0.9;
  }

  // BARE HANDS, the way in, once a fight: his sword goes over the horizon, his sash goes round your sword hand.
  function* handsIntro(sc) {
    var E = R.Engine, D = R.D, S = { t: 0, ph: 0 }, was = { cover: sc.cover, hud: sc.hud };
    sc.hud = false;
    sc.cover = function (g) {
      var W = E.W, H = E.H, hy = Math.round(H * 0.56), fy = H - 70, t = S.t, u, i, x, y, a;
      D.rect(g, 0, 0, W, H, 10); D.disc(g, 128, hy - 34, 34, 18); D.rect(g, 0, hy, W, H - hy, 11); D.rect(g, 0, hy, W, 1, 1); D.rect(g, 0, fy, W, H - fy, 1);
      if (S.ph === 1) {                                                                          // the sword, turning, smaller and smaller
        u = Math.min(1, t / 0.9); x = 116 + (128 - 116) * u; y = fy - 96 - 110 * Math.sin(u * 3.0) * (1 - u * 0.4) + (hy - (fy - 96)) * u; a = -1.2 - Math.floor(u * 20) * 0.62; i = 44 * (1 - u) + 3;
        if (u < 1) { D.line(g, x - Math.cos(a) * i / 2, y - Math.sin(a) * i / 2, x + Math.cos(a) * i / 2, y + Math.sin(a) * i / 2, 1, Math.max(1, Math.round(3 * (1 - u)))); }
      }
      if (S.ph === 2 && t < 0.14) for (i = 0; i < 6; i++) { a = i * 1.047; D.line(g, 128, hy - 1, 128 + Math.cos(a) * 14, hy - 1 + Math.sin(a) * 9, 1, 1); }
      R.Fig.draw(g, { who: 'p', pose: S.ph >= 3 ? 'recoil' : 'ready', x: S.ph >= 4 ? 62 : 48, y: fy, s: 1.5, cols: { body: 1, inner: 1, blade: 1, dark: 10 } });
      var he = R.Fig.draw(g, { who: 'r', pose: S.ph === 0 ? 'windS' : S.ph === 1 ? 'hitS' : S.ph >= 3 ? 'hitF' : 'idle', x: S.ph >= 3 ? 112 : 132, y: fy, s: 1.7, flip: true, t: Math.floor(E.time * 12) / 12, cols: { body: 1, inner: 1, blade: 1, mask: 23, scarf: S.ph >= 3 ? 0 : 18, dark: 1 }, noBlade: S.ph >= 1 });
      if (S.ph >= 3) {                                                                           // the sash, out of his coat and round your wrist
        u = S.ph >= 4 ? 1 : Math.min(1, t / 0.25); x = 100 + (72 - 100) * u; y = fy - 44;
        if (S.ph >= 4) D.line(g, 100, y, 74, y - 2, 18, 3); else { D.line(g, 100, y, (100 + x) / 2, y + 8, 18, 2); D.line(g, (100 + x) / 2, y + 8, x, y - 2, 18, 2); }
        if (S.ph >= 4) D.disc(g, 73, y - 2, 4, 18); D.disc(g, 101, y, 3, 18);
      }
      if (S.ph >= 4) { D.rect(g, 0, H - 52, W, 24, 1); R.Font.draw(g, 'NO SWORD. HIS SASH ON YOUR HAND', W >> 1, H - 44, 10, { align: 'center' }); }
      return he;
    };
    function* hold(sec, ph) { S.ph = ph; S.t = 0; while (S.t < sec) { yield 0; S.t += 1 / 60; if (S.t > 0.3 && ph < 4 && sc.tapped() && R.Save.data.seen['hunt.hands']) return true; } return false; }
    try {
      audio(function (A) { A.music(null, 0.3); });
      sc.taps = 0;
      if (!(yield* hold(0.8, 0))) { sfx('whoosh_s'); if (!(yield* hold(0.9, 1))) { sfx('clang', { vol: 0.5, pitch: 0.6 }); E.shake(2, 0.2); yield* hold(0.6, 2); } }
      sfx('whoosh_f', { pitch: 1.3 }); yield* hold(0.25, 3);
      sfx('guard_break'); E.shake(4, 0.3); yield* hold(1.5, 4);
      R.Save.data.seen['hunt.hands'] = true;
    } finally { sc.cover = was.cover; sc.hud = was.hud; sc.taps = 0; audio(function (A) { A.music(sc.def.music || 'boss', 0.2); }); }
  }

  // ---------------------------------------------------------------- one stage
  function make(step, n) {
    var kind = KIND[step.sentence] || 'steps', def = {
      id: step.fight || 'hunt' + n, name: 'THE HUNT', title: TITLE[kind], kind: kind, form: 'hunt', stage: n, sentence: step.sentence, row: 7, sloppy: step.sloppy || 0, depth: step.depth || 3,
      music: MUSIC[n] || 'hunt5', fallbackMusic: 'boss2', room: step.room, cfg: step.cfg, look: look(kind),
      place: { bg: [12, 13, 1], accent: 18, floor: 0.82, you: { body: 3, inner: 4, blade: 23, dark: 1 }, he: { body: 1, inner: 2, blade: kind === 'hands' ? 0 : 23, mask: 10, scarf: 18, dark: 1, spent: 6 },
        back: function (g, x, y, W, H) { var D = R.D, fy = y + Math.round(H * 0.82), hy = y + Math.round(H * 0.52); D.disc(g, x + 128, y + Math.round(H * 0.26), 30, 1); D.rect(g, x, hy, W, fy - hy, 13); D.poly(g, [x + 96, hy, x + 122, hy, x + W + 40, fy, x - 30, fy], 1); } },
      enter: function (sc) { cur = sc; sc.gapShown = undefined; sc.brk = null; sc.pullT = 0; sc.beatLast = undefined; prowl(sc.F); },
      intro: kind === 'hands' ? handsIntro : undefined,
      update: function (sc, dt) { cur = sc; if (sc.brk) { sc.brk.t += dt; redraw(sc); } },
      draw: function (g, sc) { if (sc.hud) band(g, sc); },
      on: function* (sc, res) {
        var i, ev, F = sc.F;
        if (res.won === 'p' && res.dmg > 0) audio(function (A) { if (A.stagger) A.stagger(); });
        for (i = 0; i < res.ev.length; i++) {
          ev = res.ev[i]; if (!ev || ev.t !== 'room') continue;
          if ((ev.what === 'back' || ev.what === 'closer') && typeof ev.gap === 'number') { sc.gapShown = ev.gap; redraw(sc); sfx('step'); yield 0.25; }
          else if (ev.what === 'break') yield* breaks(sc, ev);
          else if (ev.what === 'run' && typeof ev.gap === 'number') { sc.gapShown = ev.gap; redraw(sc); }
          else if (ev.what === 'pull' && !F.over) { if (typeof ev.gap === 'number') sc.gapShown = ev.gap; yield* pull(sc); }
          else if (ev.what === 'caught' && !F.over) yield* caught(sc, ev, res);
        }
        sc.gapShown = undefined; redraw(sc); prowl(F);
      },
      lost: function* (sc, over) { if (real()) { try { yield* R.HuntShow.fall(sc, over.finisher); } catch (e) { if (typeof console !== 'undefined') console.error('the hunt, his last blow: ' + (e && e.stack || e)); } } },
      bookY: BAND + 2, ends: false
    };
    if (typeof step.hpR === 'number') def.hpR = step.hpR; else def.hpR = (R.Seven && R.Seven.TUNE && R.Seven.TUNE.HPR[n - 1]) || 20;
    return def;
  }
  var steps = (R.Hunt && R.Hunt.STEPS) || [], i;
  for (i = 1; i < steps.length && i < 7; i++) if (steps[i] && !R.Fights.get(steps[i].fight || 'hunt' + (i + 1))) R.Fights.add(make(steps[i], i + 1));

  R.HuntStages = { reset: function () { seq.last = -1; seq.firsts = { 0: 1 }; }, title: function (def) { return (def && def.title) || TITLE[KIND[def && def.sentence]] || TITLE.steps; }, bonus: strikeBonus, TITLE: TITLE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
