// SHOW ME MY RIVAL 2.0 - karma you fight for and carry (R.Karma, v2/INTERFACES.md "Karma").
//
//   The blow that puts it down is the ending. A Strike kills, a Guard spares, a Feint betrays. There is no menu.
//   To spare it you keep your thumb down while it gets up, and that costs 3 of your health. A betrayal takes 3 from it.
//   Every ending stays: on its mask (the blank shield of R.Mask, never a face: a kill is a black crack, a betrayal bites a piece out of its rim, a mercy leaves
//   a level blue line on its chin), and on your hand (R.Cfg.mark more for both blows of that kind, for every such ending).
//
//   Before it: when a blow of yours can put him down now, its button says what it would do (KILL, SPARE, BETRAY) instead of its name.
//   After it: he falls, stands, or is cut down as he stands up, and says so himself when the next fight begins.
//
//   R.Karma.can(F)            -> { S, G, F }: which of your blows could put him down in this exchange, from what the player sees; or null
//   yield* R.Karma.brink(sc)  before each pick: sets sc.brink = can(...), and stops the fight for a moment the first time in it
//   yield* R.Karma.recall(sc, endings)            before the first exchange of a fight: his own words about the last ending
//   ending = yield* R.Karma.ending(sc, { blow, room, endings })   -> { blow, cost: null | { side: 'p' | 'r', hp: 3 } }
//   R.Karma.draw(g, sc)       the scene calls it each frame, after its own picture; it draws only while an ending plays
//   R.Karma.marks(endings)    -> { S, G, F }: how many endings of each kind
//   R.Karma.colour(kind, n)   -> palette number of a blow of that kind with n marks
//   R.Karma.lean(endings)     -> the kind there is most of, the later one in a tie, or null
//   R.Karma.drawMask(g, x, y, endings, t, k)      the mask close, 40 x 50; k: 0..1 how far the last ending is made
//   R.Karma.drawMaskMarks(g, x, y, endings)       the same small, on the body: (x, y) the middle of the mask
// It sends 'karma.ending' { blow, room, endings (with this one), cost } over R.Bus when the mark is made.
// Pure except for the drawing and the sounds: marks, colour and lean run under plain Node.
(function (R) {
  'use strict';
  var LIT = { S: 19, G: 28, F: 30 }, PLAIN = 11, COST = 3, UP = 2.4, SINK = 0.5;
  var TEXT = {
    name: { S: 'KILL', G: 'SPARE', F: 'BETRAY' },                    // on the button, in place of STRIKE, GUARD, FEINT, when that blow can end it
    brink: 'ONE MORE BLOW MAY END THIS', first: 'YOUR LAST BLOW DECIDES WHAT YOU DO TO HIM. HE WILL CARRY IT.',
    put: { S: 'A STRIKE PUT HIM DOWN', G: 'A GUARD PUT HIM DOWN', F: 'A FEINT PUT HIM DOWN' },
    so: { S: 'SO YOU KILL HIM', G: 'SO YOU GET HIM UP', F: 'YOU LET HIM STAND UP' }, cut: 'AND CUT HIM DOWN',
    more: { S: 'YOUR STRIKES: +', G: 'YOUR GUARDS: +', F: 'YOUR FEINTS: +' }, his: { S: 'HIS STRIKES: +1', G: 'HIS GUARDS: +1', F: 'HIS FEINTS: +1' },
    // his voice, at the start of the next fight: by the last ending and how often it has been that one. {n}: the blow of his that got heavier
    recall: { S: ['You killed me.', 'Killed again. My {n} waits.', 'Kill me. It is all you do.'],
              G: ['You got me up. Why?', 'Up again. My {n} waits.', 'You will get me up. I count on it.'],
              F: ['You let me stand, to cut me.', 'Cut again. My {n} waits.', 'I know how you help me up.'] },
    fire: { S: 'YOU KILLED HIM. HE SITS DOWN ACROSS FROM YOU ALL THE SAME.', G: 'YOU GOT HIM UP. HE SITS DOWN ACROSS FROM YOU.', F: 'YOU CUT HIM DOWN AS HE STOOD UP. HE SITS FURTHER AWAY NOW.' },
    // the last line of a run: who waited in fight 7, and the blow that ended it
    last: { hunt: { S: 'THE MOST RUTHLESS OF THEM ALL IS YOU.', G: 'HE HUNTED YOU, AND YOU GOT HIM UP.', F: 'HE HUNTED YOU, AND YOU LIED TO HIM.' },
            duel: { S: 'AFTER ALL THAT MERCY, YOU KILLED HIM.', G: 'YOU GOT HIM UP, TO THE VERY END.', F: 'HE TRUSTED YOU. THAT WAS THE OPENING.' },
            liar: { S: 'NO MORE LIES. YOU KILLED HIM.', G: 'YOU BELIEVED HIM ONE LAST TIME.', F: 'THE BETTER LIAR IS YOU.' },
            cruel: { S: 'IT WAS CRUEL, AND YOU ENDED IT.', G: 'AFTER ALL THAT CRUELTY, YOU GOT HIM UP.', F: 'THE CRUEL ONE IS YOU.' } },
    hold: 'KEEP YOUR THUMB DOWN', price: 'IT COSTS 3 HEALTH', took: 'YOU TAKE 3 FROM HIM', stands: 'HE IS UP AGAIN', here: 'HOLD HERE', held: 'HOLD',
    sink: ['Do not let go.', 'Not alone. Please.', 'Hold. Or leave me.']
  };
  function px(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function sfx(n, o) { if (R.Audio && R.Audio.sfx) R.Audio.sfx(n, o); }

  function marks(endings) { var n = { S: 0, G: 0, F: 0 }, i; for (i = 0; endings && i < endings.length; i++) if (n[endings[i]] !== undefined) n[endings[i]]++; return n; }
  function lean(endings) { var n = marks(endings), best = null, i; for (i = (endings ? endings.length : 0) - 1; i >= 0; i--) if (n[endings[i]] > (best ? n[best] : 0)) best = endings[i]; return best; }
  function colour(kind, n) { return n > 0 && LIT[kind] ? LIT[kind] : PLAIN; }

  // ---------------------------------------------------------------- the mask
  // Close: 40 x 50 at (x, y), its top left. endings: all so far, the last one being made if k < 1 (k: 0..1 how far). t: the clock.
  // ---------------------------------------------------------------- the mask
  // One mask for the whole game: the blank shield of R.Mask (flat brow, cheeks, chin; no eyes, no mouth, no nose).
  // He is never a human, so what he went through is never an expression:
  //   a kill      a crack from the brow down, and behind it something else every time you look
  //   a betrayal  a piece bitten out of the rim, from the side you could not be seen from
  //   a mercy     a level line across the chin in the Guard's blue, one above the other: where your hand let it go
  var SHAPE = (R.Mask && R.Mask.shape) || [[-0.55, 1], [0.55, 1], [0.72, 0.35], [0.5, -0.55], [0, -1], [-0.5, -0.55], [-0.72, 0.35]];
  function halfAt(v) {                                         // half width of the shield at height v (1 brow .. -1 chin), in units of half its height
    var P = [[1, 0.55], [0.35, 0.72], [-0.55, 0.5], [-1, 0]], i;
    for (i = 0; i < 3; i++) if (v <= P[i][0] && v >= P[i + 1][0]) return P[i][1] + (P[i + 1][1] - P[i][1]) * (P[i][0] - v) / (P[i][0] - P[i + 1][0]);
    return 0;
  }
  function shield(g, cx, top, h, endings, t, k, rim) {
    var n = marks(endings), last = endings.length - 1, j, w, e, c = 0, f = 0, m = 0, kk, xx, len, yy, b, side, d, r, i, W = [];
    if (k === undefined) k = 1;
    for (j = 0; j < h; j++) W[j] = Math.max(0, Math.round(halfAt(1 - 2 * (j + 0.5) / h) * h / 2));
    if (rim) for (j = -1; j <= h; j++) { w = Math.max(W[Math.max(0, j - 1)] || 0, W[j] || 0, W[Math.min(h - 1, j + 1)] || 0) + 1; px(g, 1, cx - w, top + j, w * 2, 1); }
    for (j = 0; j < h; j++) { w = W[j]; if (!w) continue; px(g, 10, cx - w, top + j, w * 2, 1); d = Math.max(1, Math.round(h / 16)); px(g, 9, cx + w - d, top + j, d, 1); if (j >= h - Math.round(h / 10)) px(g, 9, cx - w, top + j, w * 2, 1); }
    for (e = 0; e <= last; e++) {
      kk = e === last ? k : 1;
      if (endings[e] === 'S') {                                // a crack from the brow, the first on the left
        xx = cx - Math.round(h * 0.2) + Math.round(c * h / 9) % Math.round(h * 0.42); len = Math.round(h * (0.3 + rnd(c) * 0.22 + (c % 3) * 0.06) * kk);
        for (j = 0; j < len; j++) {
          yy = top + j; if (Math.abs(xx - cx) >= W[j] - 1) continue;
          if (rnd(c * 31 + j) < 0.38) xx += rnd(c * 17 + j) < 0.5 ? -1 : 1;
          b = h > 30 && j > 3 && j < len - 4 && rnd(c * 7 + (j >> 2)) < 0.5 ? 2 : 1; px(g, 1, xx, yy, b, 1);
          if (b === 2 && (j & 3) === 1) px(g, [17, 29, 26, 16][Math.floor(t * 1.3 + c + j) & 3], xx, yy, 1, 1);
        }
        if (e === last && k < 1) px(g, 23, xx - 1, top + len, 3, 1);
        c++;
      }
      if (endings[e] === 'F') {                                // a bite out of the rim: left, right, left, lower each time
        side = f & 1 ? 1 : -1; yy = Math.round(h * (0.22 + 0.2 * (f >> 1)) + (f & 1) * h * 0.1); r = Math.max(2, Math.round(h * 0.11 * kk));
        for (j = -r; j <= r; j++) { if (yy + j < 0 || yy + j >= h) continue; w = W[yy + j]; d = Math.round((r - Math.abs(j)) * 1.3) + 1; i = side < 0 ? cx - w - 1 : cx + w - d + 1; px(g, 1, i, top + yy + j, d, 1); }
        if (h > 30) px(g, [30, 17, 30, 26][Math.floor(t * 1.1 + f) & 3], side < 0 ? cx - W[yy] + r - 1 : cx + W[yy] - r, top + yy, 1, 1);
        f++;
      }
      if (endings[e] === 'G') {                                // a level blue line across the chin, each one higher
        yy = Math.round(h * 0.9) - 1 - m * Math.max(2, Math.round(h / 14)); w = Math.max(1, Math.round((W[yy] - Math.max(1, h / 12)) * kk));
        if (yy > 0) px(g, 28, cx - w, top + yy, w * 2, 1);
        m++;
      }
    }
  }
  function drawMask(g, x, y, endings, t, k) { shield(g, x + 20, y, 50, endings, t, k, false); }                 // close: 40 x 50
  function drawMaskSign(g, x, y, endings) { shield(g, x + 11, y, 25, endings, 0, 1, true); }                    // the sign in the corner of a fight: 22 x 25
  function drawMaskMarks(g, x, y, endings) { shield(g, x, y - 5, 11, endings, 0, 1, false); }                   // small, on a body: (x, y) the middle of the mask

  // What the endings so far left on his body, for a stage that can carry wounds (the move library's stage.wound):
  // a kill is a cut that shows the place through him, a betrayal a hole in his back. A mercy leaves his body alone.
  var CUTS = ['side', 'chest', 'arm', 'side', 'chest', 'arm'];
  function dress(stage, endings) {
    var i, s = 0, f = 0;
    if (!stage || !stage.wound) return 0;
    stage.wound(null);
    for (i = 0; i < (endings || []).length; i++) {
      if (endings[i] === 'S') stage.wound({ at: CUTS[s % 6], k: 'gash', size: 4 + (s > 2 ? 1 : 0), c: 'paper' }), s++;
      if (endings[i] === 'F') stage.wound({ at: 'back', k: 'hole', size: 4 + f, c: 'paper' }), f++;
    }
    return s + f;
  }

  // ---------------------------------------------------------------- before the last blow
  // Asked of what the player may see (def.see, def.view), so it gives nothing away: for each of your kinds, is there a blow he holds
  // against which it would put him down now?
  function can(F) {
    var Rule = R.Rule, out = { S: false, G: false, F: false }, any = false, i, j, mine, his, o;
    if (!Rule || !F || F.over) return null;
    try {
      mine = Rule.legal(F, 'p'); his = Rule.legal(F, 'r');
      for (i = 0; i < mine.length; i++) for (j = 0; j < his.length && !out[mine[i]]; j++) { o = Rule.peek(F, mine[i], his[j]).over; if (o && o.winner === 'p' && LIT[o.finisher]) out[o.finisher] = any = true; }
    } catch (e) { return null; }                       // a state with something hidden in it cannot be played ahead: then nothing is said
    return any ? out : null;
  }
  var B = null;                                        // the held moment before the first blow that can end it
  function* brink(sc) {
    var def = sc.def || {}, clock = sc.clock || function () { return R.Engine.time; }, seen, t0, long;
    sc.brink = def.ends === false ? null : can(def.view ? def.view(sc.view) : sc.view);
    if (!sc.brink || sc.brinkSeen) return;
    sc.brinkSeen = true; seen = (R.Save && R.Save.data && R.Save.data.seen) || {}; long = !seen.brink; seen.brink = true;
    if (R.Audio && R.Audio.intensity) R.Audio.intensity(0); sfx('toll'); if (R.Engine && R.Engine.buzz) R.Engine.buzz([20, 60, 20]);
    B = { t: 0, long: long }; t0 = clock(); sc.taps = 0; sc.line = null;
    yield function () { B.t = clock() - t0; return B.t >= (long ? 3.6 : 1.5) || (B.t > (long ? 1.2 : 0.4) && sc.taps > 0); };
    B = null; sc.taps = 0; if (sc.say) sc.say(TEXT.brink);
  }
  // ---------------------------------------------------------------- he remembers
  function recallText(endings) {
    var k = endings && endings[endings.length - 1], n, h, BY = { S: 'G', G: 'F', F: 'S' };
    if (!LIT[k]) return null;
    n = marks(endings)[k]; h = R.NAME ? R.NAME[BY[k]] : BY[k]; h = h.charAt(0) + h.slice(1).toLowerCase();
    return TEXT.recall[k][n === 1 ? 0 : n <= 3 ? 1 : 2].replace('{n}', h);
  }
  function* recall(sc, endings) {
    var text = recallText(endings), clock = sc.clock || function () { return R.Engine.time; }, t0 = clock();
    if (!text) return;
    sc.taps = 0; sc.say(text); sfx('step', { pitch: 0.6 }); C = { t: 0 };
    yield function () { C.t = clock() - t0; return C.t >= 2.2 || (C.t > 0.5 && sc.taps > 0); };
    C = null; sc.taps = 0; sc.say(null);
  }
  var C = null;                                        // he is speaking: his mask is shown close

  // ---------------------------------------------------------------- the end of a fight
  var A = null, TOP = 3;                               // the ending that plays now; a kind gets no heavier after three endings (R.Game.capped)
  function heavier(before, after) {                    // what this ending changes, as it will be true in the next fight: your blows and his
    var hisOf = R.Game && R.Game.hisOf, a = hisOf ? hisOf(before) : {}, b = hisOf ? hisOf(after) : {}, k, out = { mine: 0, his: null };
    k = after[after.length - 1]; out.mine = (Math.min(TOP, marks(after)[k]) - Math.min(TOP, marks(before)[k])) * (R.Cfg ? R.Cfg.mark : 1);
    for (k in b) if (b[k] > a[k]) out.his = k;
    return out;
  }
  function* ending(sc, o) {
    var blow = LIT[o.blow] ? o.blow : 'S', before = (o.endings || []).slice(), F = sc.F, st = sc.stage, cost = null, paid = 0, t = 0, was, n, held0;
    var clock = sc.clock || function () { return R.Engine.time; }, at = clock();
    function tick() { var c = clock(), dt = Math.max(0, Math.min(0.1, c - at)); at = c; return dt; }
    function wait(sec, each) { var left = sec; return function () { var dt = tick(); left -= dt; if (each) each(dt); return left <= 0; }; }
    function go(dt) { A.t += dt; }
    function pose(p) { if (st && st.pose) st.pose('he', p); }
    // The same blow once more, on somebody who is not fighting any more: the move library's own drawings.
    function* cut(k) {
      var p, i, hit = 0.5; if (!st || !st.play) return;
      p = st.play({ you: k, he: R.BEATS[k], won: 'you', weight: 6, last: true, chain: false });
      for (i = 0; i < p.cues.length; i++) if (p.cues[i].name === 'hit') hit = p.cues[i].t;
      sfx(k === 'S' ? 'whoosh_s' : 'whoosh_f', { vol: 0.8, pitch: 0.8 }); yield wait(hit, go);
      sfx('deathblow'); sfx('hit', { pitch: 0.55 }); if (R.Engine && R.Engine.shake) R.Engine.shake(5, 0.35); if (R.Engine && R.Engine.buzz) R.Engine.buzz([80]);
      yield wait(Math.max(0.1, p.sec - hit), go);
    }
    // The Strike on a man on his knees: your blade goes up and stays there, comes down, and he lies.
    function* execute() {
      var y = { x: -34, y: 45, f: 1, t: 94, tw: 0.3, af: [96, 112], ab: 'grip', b: 128, lf: [13, 0], lb: [-13, 0], c: -110, cl: 0.9 }, h = { x: 15, f: -1, y: 24, t: 58, tw: 0.3, h: -24, af: [-70, -88], ab: [-100, -80], b: -86, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 };
      function P2(a, b) { return Object.assign({}, a, b); }
      var over = P2(y, { x: -24, y: 34, t: 50, af: [-30, -40], b: -44, lf: [22, 0], lb: [-20, 0], c: 150, cl: 1.2 }), hurt = P2(h, { y: 21, t: 30, h: -50, c: 20 }), lies = P2(h, { x: 24, y: 7, t: 172, tw: 0.2, h: 0, af: [170, 150], ab: [-160, -170], b: 160, lf: [26, 0], lb: [14, 0], c: 180, cl: 0.7 });
      if (st && st.reel && st.show) {
        sfx('draw', { pitch: 0.7 });
        st.reel([{ d: 0.3, you: P2(y, { af: [40, 80], b: 100 }), he: h }, { d: 0.9, you: y, he: h, cam: { x: 0, y: 46, z: 1.15 } }, { d: 0.07, you: P2(over, { sw: 120 }), he: h, front: 'you' },
          { d: 0.07, you: over, he: hurt, front: 'you', fx: { hit: [13, 38, 24, -40, 'cut'], inv: 1 } }, { d: 0.5, you: over, he: hurt, front: 'you', fx: { hit: [13, 38, 24, -40, 'cut'] } }, { d: 0.3, you: over, he: P2(hurt, { y: 14, t: 8, x: 19 }), front: 'you' }]);
        yield wait(1.27, go); sfx('deathblow'); sfx('hit', { pitch: 0.55 }); if (R.Engine && R.Engine.shake) R.Engine.shake(5, 0.35); if (R.Engine && R.Engine.buzz) R.Engine.buzz([80]);
        yield wait(0.87, go); st.show({ you: P2(y, { af: [-70, -60], ab: [-100, -80], b: -70, t: 80 }), he: lies, cam: { x: 4, y: 44, z: 1.05 } });
      } else pose('down');
      sfx('step', { pitch: 0.45 });
    }
    sc.brink = null; sc.line = null;
    A = { blow: blow, endings: before.concat(blow), t: 0, q: 0, k: 0, sel: false, hold: false, cut: false, said: null, lets: 0, n0: marks(before), n1: marks(before.concat(blow)), more: heavier(before, before.concat(blow)) };
    held0 = sc.hud; sc.hud = false;
    if (R.Audio && R.Audio.music) R.Audio.music(null, 1.2); sfx('hit', { pitch: 0.5 });
    pose('kneel');
    yield wait(blow === 'S' ? 0.9 : 1.3, go);
    if (blow === 'G') {                                 // he gets up only as long as you hold, and it costs you
      cost = { side: 'p', hp: COST };
      yield function () {
        var dt = tick(); A.t += dt; was = A.q; A.hold = !!sc.held;
        A.q = Math.max(0, Math.min(1, A.q + (A.hold ? dt / UP : -dt * SINK)));
        n = Math.floor(A.q * COST + 0.001);
        while (paid < n) { paid++; if (F && F.p.hp > 1) F.p.hp--; sfx('hit', { pitch: 0.7 + paid * 0.1, vol: 0.5 }); if (R.Engine && R.Engine.buzz) R.Engine.buzz(20); }
        if (A.hold && was < 0.75 && A.q >= 0.75) pose('rise'); if (!A.hold && was >= 0.6 && A.q < 0.6) pose('kneel');
        if (A.hold) A.said = null; else if (was > 0.15 && A.q < was && !A.said) { A.said = TEXT.sink[Math.min(A.lets++, 2)]; sfx('step', { pitch: 0.6 }); }
        return A.q >= 1;
      };
      pose('rise');
    } else if (blow === 'F') {                           // he is let up, stands, and is cut down
      cost = { side: 'r', hp: COST }; pose('rise'); sfx('step', { pitch: 0.7 }); yield wait(1.1, go);
      A.cut = true; yield* cut('F'); pose('kneel');
    } else yield* execute();
    A.sel = true; sfx('seal'); if (R.Engine && R.Engine.buzz) R.Engine.buzz([10, 30, 30]);
    if (R.Bus) R.Bus.emit('karma.ending', { blow: blow, room: o.room, endings: A.endings.slice(), cost: cost });
    yield wait(0.7, function (dt) { A.t += dt; t += dt; A.k = Math.min(1, t / 0.7); });      // the mark is made, on him and on you
    A.k = 1; sc.taps = 0; t = 0; yield function () { var dt = tick(); A.t += dt; t += dt; return t > 2.4 || (t > 0.6 && sc.taps > 0); };      // long enough to read what it changed; a tap goes on
    A = null; sc.hud = held0;
    return { blow: blow, cost: cost };
  }
  // One blow of your hand, 7 x 7, as the mark is shown here (the scene draws the real hand).
  function drawKind(g, x, y, m, c) {
    var i;
    if (m === 'S') { for (i = 0; i < 6; i++) px(g, c, x + 5 - i, y + i, 2, 1); }
    else if (m === 'G') { px(g, c, x, y, 7, 4); px(g, c, x + 1, y + 4, 5, 1); px(g, c, x + 2, y + 5, 3, 1); px(g, c, x + 3, y + 6, 1, 1); }
    else { px(g, c, x + 1, y, 1, 3); px(g, c, x + 2, y + 2, 1, 3); px(g, c, x + 3, y + 4, 1, 2); px(g, c, x + 4, y + 2, 1, 3); px(g, c, x + 5, y, 1, 3); }
  }
  function draw(g, sc) {
    var r = sc.rect || { x: 0, y: 16, w: 180, h: 200 }, C1 = { align: 'center', shadow: 1 }, run = R.Game && R.Game.run, es = (run && run.endings) || [], y, k, i, u;
    if (A) return drawEnding(g, sc);
    if (!sc.hud || (sc.F && sc.F.over)) return;
    if (C && es.length) { u = Math.min(1, C.t / 0.25); drawPlate(g, r, es, 1, Math.round((1 - u) * 30)); return; }      // he speaks: his mask, close, with what you did to it
    if (B) {                                             // the moment before: the picture closes to a slit, and the three things you can do to him stand in it
      u = Math.min(1, B.t / 0.18); k = Math.round(u * r.h * 0.2);
      px(g, 1, 0, r.y, 180, k); px(g, 1, 0, r.y + r.h - k, 180, k); px(g, 18, 0, r.y + k, 180, 1); px(g, 18, 0, r.y + r.h - k - 1, 180, 1);
      if (B.t > 0.2) R.Font.draw(g, TEXT.brink, 90, r.y + (k >> 1) - 3, 10, C1);
      if (B.long && B.t > 1.1) { var ls = R.Font.wrap(TEXT.first, 168); for (i = 0; i < ls.length; i++) R.Font.draw(g, ls[i], 90, r.y + r.h - k + 6 + i * 11, 10, C1); }
      return;
    }
    if (es.length && !(sc.brink && sc.pressed)) { y = r.y + ((sc.def && sc.def.bookY) || 2) + 16; drawMaskSign(g, r.x + r.w - 25, y, es); }      // under the pages of the book
    // Your thumb is on a blow that can end it: his mask, and the mark it would leave, growing for as long as you think about it.
    if (sc.brink && sc.pressed && sc.brink[sc.pressed]) {
      if (!P || P.k !== sc.pressed) P = { k: sc.pressed, t: R.Engine.time };
      u = R.Engine.time - P.t; if (u > 0.12) drawPlate(g, r, es.concat(P.k), Math.min(1, (u - 0.12) / 0.6), 0);
    } else P = null;
  }
  var P = null;
  function drawPlate(g, r, endings, k, dy) { var y = r.y + 40 - dy; px(g, 1, 66, y - 5, 48, 60); shield(g, 90, y, 50, endings, R.Engine.time, k, false); }
  // The act itself has the whole picture; what it means stands below it, where your hand was.
  function drawEnding(g, sc) {
    var HH = R.Engine ? R.Engine.H : 330, top = HH - 105, C1 = { align: 'center' }, mx = 114, i, m, n, y = top + 68, h = Math.min(30, HH - y - 4), mark = R.Cfg ? R.Cfg.mark : 1, holding = A.blow === 'G' && !A.sel;
    px(g, 1, 0, top, 180, 105); px(g, LIT[A.blow], 0, top, 180, 1);
    drawMask(g, 8, top + 8, A.sel ? A.endings : A.endings.slice(0, -1), A.t, A.sel ? A.k : 1);
    R.Font.draw(g, TEXT.put[A.blow], mx, top + 7, 10, C1);
    if (A.t > 0.6) R.Font.draw(g, A.cut ? TEXT.cut : TEXT.so[A.blow], mx, top + 18, LIT[A.blow], C1);
    if (holding && A.t > 1.3) {
      R.Font.draw(g, A.said || TEXT.hold, mx, top + 34, A.said || A.hold || Math.floor(A.t * 3) & 1 ? 23 : 8, C1);
      R.Font.draw(g, A.q > 0 && sc.F ? 'YOUR HEALTH ' + sc.F.p.hp : TEXT.price, mx, top + 46, A.q > 0 ? 28 : 8, C1);
      px(g, A.hold ? 28 : 5, 20, y, 140, h); px(g, 1, 21, y + 1, 138, h - 2); px(g, 27, 21, y + 1, Math.round(138 * A.q), h - 2); R.Font.draw(g, A.hold ? TEXT.held : TEXT.here, 90, y + (h >> 1) - 4, A.hold ? 23 : 10, C1);
      return;
    }
    if (!A.sel) return;                                   // what it changed, for you and for him
    if (A.blow !== 'S') R.Font.draw(g, A.blow === 'G' ? TEXT.stands : TEXT.took, mx, top + 29, 8, C1);
    if (A.more.mine) R.Font.draw(g, TEXT.more[A.blow] + A.more.mine, mx, top + 44, 10, C1);
    if (A.more.his && A.k >= 1) R.Font.draw(g, TEXT.his[A.more.his], mx, top + 55, 19, C1);
    for (i = 0; i < 3; i++) {                             // your three kinds, and what each has on it now
      m = 'SGF'[i]; n = Math.min(TOP, A.n1[m]);
      if (A.k < 1 && m === A.blow && Math.floor(A.t * 6) & 1) px(g, 23, 30 + i * 44, top + 76, 26, 13);
      drawKind(g, 33 + i * 44, top + 79, m, colour(m, n)); if (n) R.Font.draw(g, '+' + n * mark, 44 + i * 44, top + 79, LIT[m]);
    }
  }

  R.Karma = { can: can, brink: brink, recall: recall, recallText: recallText, ending: ending, draw: draw, marks: marks, colour: colour, lean: lean, drawMask: drawMask, drawMaskMarks: drawMaskMarks, drawMaskSign: drawMaskSign, dress: dress, playing: function () { return !!A; }, asks: function () { return !!A && A.blow === 'G' && !A.sel && A.t > 1.3; }, COST: COST, TEXT: TEXT };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
