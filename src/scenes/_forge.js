// SHOW ME MY RIVAL — how the Forge looks (R.SceneForge): scar marks, the scarred mask, the beat in which it learns.
// Rules and records are R.Forge's, words R.Text.forge's. Nothing here allocates per frame.
(function (R) {
  'use strict';

  var DEEP = { S: 18, G: 27, F: 29, B: 16 }, LIT = { S: 19, G: 28, F: 30, B: 17 };
  var CS = { align: 'center', shadow: 1 }, CS2 = { align: 'center', shadow: 1, scale: 2 };
  // Where scar n sits on the 64x64 mask: x, y, direction.
  var SPOT = [null, [18, 7, 1], [45, 29, -1], [13, 33, 1], [42, 6, -1], [36, 47, -1], [29, 17, 1]];

  function px(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }

  // One mark, 5 x 7. blow null: an empty place. dim: spent in this fight.
  function mark(g, x, y, blow, dim) {
    var c = blow ? (dim ? 5 : LIT[blow]) : 4, d = blow ? (dim ? 4 : DEEP[blow]) : 4;
    if (!blow) { px(g, c, x + 2, y + 3, 1, 1); return; }
    if (blow === 'S') { px(g, c, x + 4, y, 1, 2); px(g, c, x + 3, y + 1, 1, 2); px(g, c, x + 2, y + 2, 1, 3); px(g, c, x + 1, y + 4, 1, 2); px(g, c, x, y + 5, 1, 2); }
    else if (blow === 'G') { px(g, c, x, y + 1, 5, 2); px(g, d, x, y + 3, 5, 1); px(g, c, x + 1, y + 4, 3, 1); px(g, c, x + 2, y + 5, 1, 1); }
    else if (blow === 'F') { px(g, c, x, y, 1, 3); px(g, c, x + 1, y + 2, 1, 2); px(g, c, x + 2, y + 3, 1, 2); px(g, c, x + 3, y + 2, 1, 2); px(g, c, x + 4, y, 1, 3); px(g, d, x + 2, y + 5, 1, 2); }
    else { px(g, c, x + 2, y, 1, 2); px(g, c, x + 1, y + 2, 3, 3); px(g, 19, x + 1, y + 3, 1, 1); px(g, c, x + 2, y + 5, 1, 1); }
  }

  // Six marks in a row, 7 px apart. blows: array of up to six, in order.
  function row(g, x, y, blows, lit) {
    for (var i = 0; i < 6; i++) mark(g, x + i * 7, y, i < blows.length ? blows[i] : null, lit !== undefined && i >= lit);
  }
  function blowsOf(run) { var out = [], i; for (i = 0; run && run.scars && i < run.scars.length; i++) out.push(run.scars[i].blow); return out; }

  // The wound scar n leaves on the big mask at (x, y); k = 0..1 how far it has opened.
  function wound(g, x, y, n, blow, k, hot) {
    var s = SPOT[n], d = s[2], ox = x + s[0], oy = y + s[1], c = hot ? 23 : LIT[blow], i, len;
    if (blow === 'S') {                                // one long cut
      len = Math.round(17 * k);
      for (i = 0; i < len; i++) { px(g, 1, ox + d * (i >> 1), oy + i, 2, 1); if (i > 0 && i < 16) px(g, c, ox + d * (i >> 1) + (d > 0 ? 1 : 0), oy + i, 1, 1); }
    } else if (blow === 'G') {                         // a dent, with cracks running out of it
      len = Math.round(7 * k);
      px(g, 1, ox - 2, oy + 5, 5, 4); px(g, DEEP.G, ox - 1, oy + 6, 3, 2); if (hot || k >= 1) px(g, c, ox, oy + 6, 1, 1);
      for (i = 1; i <= len; i++) { px(g, 1, ox - 2 - i, oy + 5 - (i >> 1), 1, 1); px(g, 1, ox + 2 + i, oy + 8 + (i >> 1), 1, 1); px(g, i < 4 ? c : 1, ox + 2 + i, oy + 5 - (i >> 1), 1, 1); px(g, 1, ox + (i & 1), oy + 8 + i, 1, 1); }
    } else if (blow === 'F') {                         // two quick thin ones, crossing
      len = Math.round(10 * k);
      for (i = 0; i < len; i++) { px(g, 1, ox + d * i, oy + (i >> 1), 1, 2); px(g, c, ox + d * i, oy + (i >> 1), 1, 1); if (i < 8) { px(g, 1, ox + d * (9 - i), oy + 1 + i, 1, 2); px(g, c, ox + d * (9 - i), oy + 1 + i, 1, 1); } }
    } else {                                           // it never closed: three runs of blood
      px(g, 1, ox - 2, oy, 6, 2); px(g, DEEP.B, ox - 1, oy, 4, 1);
      len = Math.round(18 * k); px(g, 17, ox - 1, oy + 1, 1, Math.max(1, len >> 1)); px(g, 18, ox + 1, oy + 1, 1, Math.max(1, len)); px(g, 17, ox + 3, oy + 1, 1, Math.max(1, (len * 0.7) | 0));
      px(g, 19, ox + 1, oy + Math.max(1, len), 1, 1);
    }
  }
  // The mask with the wounds of a record. since: seconds since it appeared (they open one after another); null: all open.
  function mask(g, x, y, blows, since, opts) {
    var i, k;
    R.Art.sprite(g, 'title_mask', x, y, opts);
    for (i = 0; i < blows.length && i < 6; i++) {
      k = since === null ? 1 : (since - i * 0.28) / 0.18;
      if (k > 0) wound(g, x, y, i + 1, blows[i], Math.min(1, k), since !== null && k < 2.2);
    }
  }

  // ---------------------------------------------------------------- in a fight

  // hud state for the duel scene: the marks so far, and the carried one. Built on entry.
  // ghost: in the fight where the last Rival comes back, the marks are the ones it died with.
  function hud(run) { var g = R.Forge.ghostOf(run); return { blows: blowsOf(run), ghost: g ? g.scars : null, carry: run.carry || null, t: -1, blow: null, head: '', lines: null }; }
  // Right of the ledger button. The newest mark is lit: it is the one that colours this fight (R.Forge.grudge).
  function drawHud(g, h, duel, x, y) {
    var i, b, l = h.t < 0 && h.ghost || h.blows, carry = l === h.blows && h.carry;
    if (carry) { mark(g, x - 1, y, carry, l.length > 0); px(g, 5, x + 5, y + 1, 1, 5); }
    for (i = 0; i < 6; i++) {
      b = i < l.length ? l[i] : null;
      mark(g, x + (carry ? 7 : 0) + i * 6, y, b, i < l.length - 1);
    }
  }
  // The fight is won: show what the blow taught it. S: the duel scene's state (S.forge = hud(run)).
  function* learned(S) {
    var E = R.Engine, until = S.clock + (R.Game.run.duelN === 1 ? 4 : 2.8);
    learn(S.forge, R.Game.run);
    R.Audio.sfx('final_blow', { pitch: 0.7 }); E.shake(2, 0.2); E.buzz([15, 30, 40]);
    yield 0.5;
    R.Audio.sfx('seal', { pitch: 0.7 }); S.tapped = false; S.bub = null;
    yield function () { return S.clock >= until || S.tapped; };
  }
  function learn(h, run) {
    var blow = (run.seg && run.seg.kill) || 'B', l = R.Karma.lean((run.scars || []).filter(function (c) { return c.n !== run.duelN; }).concat([{ n: run.duelN, blow: blow }])), t = R.Text.forge.learn({ only: l.k ? l.n : 0, blow: blow, n: run.duelN, room: R.Forge.roomAt(run, run.duelN) }), f = R.Run.repairMeta(R.Game.meta).forge, c = called(run, blow);
    h.t = 0; h.blow = blow; h.head = t.head; h.lines = t.lines; h.blows = h.blows.concat([blow]);
    f.karma[blow] = (f.karma[blow] | 0) + 1;       // from now on the screen may use the word
    if (c) f.karma['c' + c] = 1;
    f.karma[(R.Forge.roomAt(run, run.duelN) || '') + '.' + blow] = 1;      // and what this ending pays, in this room
  }
  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  // The stage of the seventh fight that this ending would call, or null when this fight calls none (R.Karma.PIECE).
  function called(run, blow) {
    var p = R.Karma.PIECE[run.duelN], l = (run.scars || []).filter(function (c) { return c.n !== run.duelN; }).concat([{ n: run.duelN, blow: blow }]);
    return /^stage/.test(p) ? R.Karma.called(l, run.duelN) : p === 'last' ? R.Karma.last(l) : null;
  }

  // ---------------------------------------------------------------- the slip
  // A small sign on its body while it stands and you choose (R.Forge.slip). S.slip = { k, t, n, told, text, life }.
  // What meeting the lie really costs now, by the same count as the buttons: 'n', or 'n-m' if the two ties differ.
  function tieOf(S) {
    var d = S.duel, l = [], q;
    R.Combat.legal(d, 'r').forEach(function (m) { if (m !== S.tell && S.legal[m]) { q = R.Altar.forecast(d, S.tell, m, m); l.push(q.p + q.bled); } });
    if (!l.length) return null;
    return Math.min.apply(null, l) === Math.max.apply(null, l) ? l[0] : Math.min.apply(null, l) + '-' + Math.max.apply(null, l);
  }
  function slipBegin(S, run) {
    var p = run.pending, k = p && R.Forge.slip(run, S.duel, p.key || S.duel.turn, p.sealed), s = R.Forge.slips(run), T = R.Text.forge, q = S.slip;
    var mixed = S.duel.n === 7 && !(S.duel.altar && S.duel.altar.soul);
    q.k = k; q.t = 0; q.open = true; q.n = k ? s.n[k].slice() : null;
    if (S.duel.altar && S.duel.altar.play) { q.life = 0; return; }      // the six endings: no stance, so no sign to weigh
    if (mixed) { q.text = k ? T.slipIs(k, tieOf(S)) : null; q.life = k ? 1e6 : 0; q.col = 19; if (k && /^LIES /.test(S.infoLine || '')) S.infoLine = null; }       // it means one thing, and the screen says it only while it shows: said at any other time, it was read as a warning
    else if (k && run.runNo <= 1 && s.n[s.a][1] + s.n[s.b][1] === 0) { q.text = T.slipFirst; q.life = 3; q.col = 10; }
    else if (k && s.n[k][1] > 0) { q.text = T.slipOf(k, s.n[k][0], s.n[k][1]); q.col = s.n[k][0] * 2 > s.n[k][1] ? 19 : 28; q.life = 1e6; }      // what it has meant so far, said before you choose
    else q.life = Math.min(q.life, 0.6);
    q.hw = q.text ? (R.Font.width(q.text) >> 1) + 3 : 0;
  }
  // The stance has shown what it was: the count goes up on screen, once.
  function slipEnd(S, run) {
    var q = S.slip, c = q.k && run.slip && run.slip.n[q.k];
    q.open = false;
    if (S.duel.n === 7) { q.life = Math.min(q.life, 0.3); return; }
    q.life = Math.min(q.life, 0.3);
    if (!c || !q.n || c[1] === q.n[1]) return;
    q.text = R.Text.forge.slipOf(q.k, c[0], c[1]); q.col = c[0] > q.n[0] ? 19 : 28; q.life = 2.6; q.hw = (R.Font.width(q.text) >> 1) + 3;
  }
  // x, y: its eyes on screen. d: the way it faces. foot: the floor. It goes on until you choose, each shape
  // edged in black, so that no fire, eye or blade of the place is taken for it.
  function edged(g, c, x, y, w, h) { x = Math.round(x); y = Math.round(y); px(g, 1, x - 1, y - 1, w + 2, h + 2); px(g, c, x, y, w, h); }
  function slipSign(g, k, t, x, y, d, foot) {
    var u, i, a, n;
    if ((t -= 0.15) < 0) return;
    if (k === 'breath') for (i = 0; i < 3; i++) { a = (t * 0.9 + i / 3) % 1; if (t * 0.9 < 1 - i / 3 && i) continue; n = a < 0.3 ? 3 : a < 0.7 ? 5 : 4; edged(g, a < 0.7 ? 11 : 9, x + d * (9 + a * 18) - (n >> 1), y + 4 - a * 9, n, n - 1); }
    if (k === 'eye') {                         // a flare across the mask, and out again
      u = t % 1.1; a = u < 0.08 ? 3 : u < 0.6 ? 8 : u < 0.75 ? 4 : 1; x += d * 3; y -= 1;
      px(g, 1, x - a - 1, y - 1, a * 2 + 3, 3); px(g, 1, x - 1, y - (a >> 1) - 1, 3, (a >> 1) * 2 + 3); px(g, 23, x - a, y, a * 2 + 1, 1); px(g, 23, x, y - (a >> 1), 1, (a >> 1) * 2 + 1); if (a > 2) px(g, 11, x - 1, y - 1, 3, 3);
    }
    if (k === 'drip') { u = t % 1.1; a = Math.min(1, u / 0.7); x += d * 4; if (a < 1) edged(g, 11, x - 1, y + 7 + (foot - y - 12) * a * a, 3, 5); else { edged(g, 11, x - 5, foot - 1, 11, 1); px(g, 11, x - 4, foot - 5, 2, 2); px(g, 11, x + 3, foot - 6, 2, 2); } }
    if (k === 'feather') { u = t % 2; a = Math.sin(u * 5); x += -d * 9 + a * 6; y += 4 + (foot - y - 6) * u / 2; edged(g, 11, x - 5, y, 10, 3); px(g, 11, Math.round(x) + (a > 0 ? 4 : -6), Math.round(y) - 1, 2, 1); px(g, 9, Math.round(x) - 4, Math.round(y) + 1, 8, 1); }
    if (k === 'dust') for (i = 0; i < 4; i++) { a = (t * 1.1 + i / 4) % 1; n = a < 0.5 ? 4 : 3; edged(g, a < 0.6 ? 10 : 8, x - d * (7 + a * (14 + i * 4)), foot - 3 - a * (6 + i * 4), n, n - 1); }
  }
  function drawSlip(g, S, L) {
    var q = S.slip, st = S.room && S.room.st, V = st && st.r, m;
    if (q.open && q.k && S.input && V && !V.hidden && (!st.flipY || st.scene)) { m = st.face ? st.face(V) : null; slipSign(g, q.k, q.t, m ? m.x - (V.x < st.p.x ? 3 : -3) : st.screenX(V) + (S.tell === 'F' ? (V.x < st.p.x ? 6 : -6) : 0), m ? m.y + 1 : st.headY(V) + (S.tell === 'F' ? 45 : 22), V.x < st.p.x ? 1 : -1, L.floorY); }
    var al = S.duel && S.duel.altar, held = !!al && !!(al.press || al.knot || al.heave || al.echo || al.shape || al.red);      // a held moment has a line of its own, and other prices
    if (q.life > 0 && q.text && !held && !S.finish && !(st && (st.scene || st.wide) && !S.input) && !(S.input && S.order)) { m = L.bandY - (S.duel.n === 7 ? 16 : 30); px(g, 1, 90 - q.hw, m, q.hw * 2, 11); R.Font.draw(g, q.text, 90, m + 2, q.col, CS); }      // in the seventh the floor lies lower: under their feet
  }

  // Several signs at once, for the seventh fight of a deceitful run (_soul7.js).
  function signs(g, S, L, list, t) {
    var st = S.room.st, V = st.r, m = st.face ? st.face(V) : null, d = V.x < st.p.x ? 1 : -1, i;
    for (i = 0; i < list.length; i++) slipSign(g, list[i], t, m ? m.x - d * 3 : st.screenX(V), m ? m.y + 1 : st.headY(V) + 22, d, L.floorY);
  }

  // ---------------------------------------------------------------- the finishing blow
  // It is beaten and on its knees, and it asks you for something. Nothing on the screen says what an ending pays: only what you would
  // do. You do it by holding the button (holdFor seconds), and until then you can let go. Returns the blow.
  // S.finish = { cols: [{ m, act }], ask, plea, was, sel, from, t0, hold, at, said, tap }: before S.clock is from, a press still
  // belongs to the fight. was: before the sixth choice, the five deeds before it, one after another. hold: the button that is down, for: how long it
  // takes, let: how often you have let go. Once the screen has said what you are about to do (LATE of the way), letting go is seen: it
  // answers, and the next fight speaks of it (run.seg.wav, then scar.wav). So nobody looks at all three for nothing.
  var HOLD = 1.5, LATE = 0.25, DEED = 0.7;
  // What you have done before comes easier each time, and anything else gets harder. Nothing on the screen says so.
  function holdFor(run, blow) {
    var n = { S: 0, G: 0, F: 0 }, m;
    (run.scars || []).forEach(function (c) { if (c.n < run.duelN && isMove(c.blow)) n[c.blow]++; });
    m = Math.max(n.S, n.G, n.F);
    return n[blow] === m ? Math.max(0.8, HOLD - 0.15 * m) : Math.min(2.4, HOLD + 0.2 * (m - n[blow]));
  }
  // What it says: what it asks for in this room, and what it knows of you.
  function plea(run, room, yielded) {
    var K = R.Text.karma, W = K.knows, l = (run.scars || []).filter(function (c) { return c.n < run.duelN && isMove(c.blow); }), z = l[l.length - 1], n = 0, i;
    for (i = l.length - 1; i >= 0 && l[i].blow === z.blow; i--) n++;
    return { n: n, last: z ? z.blow : null, lines: [K.plea[room] || '', yielded ? W.laid : !z ? (run.runNo > 1 ? W.again : W.none) : z.way === 'yield' && z.blow !== 'G' ? W.betrayed : W[z.blow][Math.min(n, 3) - 1]] };
  }
  function* finisher(S) {
    var run = R.Game.run, K = R.Text.karma, F, i, m, st = S.room && S.room.st, k = st && st.kit;
    if (!run || run.duelN > R.Forge.FIGHTS || !run.seg) return null;
    var room = R.Forge.roomAt(run, run.duelN), Q = K.rooms[room] || null, yielded = !!run.duel && !!run.duel.trial && run.duel.trial.way === 'yield', P = plea(run, room, yielded);
    F = { cols: [], ask: Q ? Q.ask : R.Text.forge.endIt, plea: P.lines, was: [], sel: null, from: 0, t0: S.clock + 0.3, hold: null, at: 0, dur: HOLD, let: 0, said: null, tap: false };
    S.forge.ghost = null;                              // from here on the marks are your own again
    if (run.duelN === R.Forge.FIGHTS) F.was = (run.scars || []).filter(function (c) { return c.n < run.duelN; }).map(function (c) { return { text: K.deed(c.room, c.blow), blow: c.blow }; });
    F.t0 += F.was.length * DEED + (F.was.length ? 0.6 : 0); F.from = F.t0 + 0.8;                 // it speaks first
    F.skip = function () { if (F.was.length && S.clock > F.t0 - F.was.length * DEED && S.clock < F.t0) { F.t0 = S.clock; F.from = F.t0 + 0.8; } };      // a tap: enough of what you did
    for (i = 0; i < 3; i++) { m = R.Karma.CHARS[i]; F.cols.push({ m: m, act: Q ? Q[m] : K[m].act }); }
    function pose(on) {                                 // the blade goes up, or down, as long as the button is held
      if (!k) return;
      var A = st.p, L = st.r;
      k.dark(on ? 0.5 : 0); k.cam.fast = 3; k.cam.zf = on ? 1.35 : 0; k.cam.hold = on && !L.hidden ? (A.x + L.x) / 2 : null;
      if (on === 'S') k.play(A, 'tell_S', F.dur * 0.8, 0, 3); else if (on) k.play(A, 'bow', F.dur * 0.8, 0, 1); else k.play(A, 'idle');
      if (!on && !L.hidden) k.play(L, 'kneel', 0.2);
    }
    F.press = function (b) {
      if (F.hold === b || F.sel) return;
      if (F.hold) F.release();
      F.hold = b; F.at = S.clock; F.dur = holdFor(run, b); F.said = null; F.tap = false; pose(b); R.Audio.sfx(b === 'S' ? 'guard_up' : 'bow', { pitch: 0.7 }); R.Audio.heartbeat(60); R.Engine.buzz(10);
    };
    F.release = function () {
      var b = F.hold, q = b ? (S.clock - F.at) / F.dur : 0;
      if (!b || F.sel) return;
      F.hold = null; F.tap = q < LATE; pose(null); R.Audio.heartbeat(0);
      F.said = q >= LATE ? K.stopped[b][Math.min(F.let++, 2)] : null;
      if (q >= LATE && (!run.seg.wav || b === 'S')) { run.seg.wav = b; R.Audio.sfx('step', { pitch: 0.6 }); }
    };
    S.bub = null; S.banner = null; S.press = null; S.lane.life = 0; S.finish = F;
    R.Audio.music(null, 1.2);                          // and it is quiet
    R.Audio.sfx('hit', { pitch: 0.5 }); R.Engine.buzz(15);
    yield function () {
      var q;
      if (!F.hold) return false;
      q = (S.clock - F.at) / F.dur;
      if (q >= 0.45 && !F.said) {                       // it answers. Once you have killed it often enough it only shuts its eyes
        F.said = K.during[F.hold][Math.min(P.last === F.hold ? P.n : 0, 2)]; R.Audio.heartbeat(80); R.Engine.buzz(15);
        if (k && !st.r.hidden && F.said !== '...') k.play(st.r, 'rise', 0.5, 0, 1);
      }
      if (q >= 1) F.sel = F.hold;
      return F.sel !== null;
    };
    R.Audio.heartbeat(0); if (k) { k.dark(0); k.cam.zf = 0; k.cam.hold = null; }
    S.finish = null; S.press = null;
    if (run.seg.wav === F.sel) delete run.seg.wav;     // you came back to it: nothing to tell
    R.Forge.endWith(run, F.sel);
    R.Game.save();
    R.Audio.sfx('seal'); R.Engine.buzz([10, 30, 30]);
    return F.sel;
  }
  // It kneels in the middle of the screen and nothing covers it. Over it: what it says, or what you are about to do. Under it, over the
  // buttons: what each would do. xs: the x of the buttons, w: their width, y: where their band begins, top: the arena, now: the clock.
  // early: a press would not count yet, so the buttons are still dark.
  function drawFinisher(g, F, xs, w, y, early, top, now) {
    var K = R.Text.karma, i, k, c, x, l = [], H, t = now - F.t0, q = F.hold ? Math.min(1, (now - F.at) / F.dur) : 0, n;
    function add(s, col, gap) { R.Font.wrap(s, 168).forEach(function (a, j) { l.push({ s: a, c: col, g: j ? 0 : gap || 0 }); }); }
    if (F.hold) { if (q >= LATE) add(K.will[F.hold], LIT[F.hold]); if (F.said) add(F.said, 23, 4); }
    else if (t < 0 && F.was.length) {
      n = Math.floor((F.was.length * DEED + 0.6 + t) / DEED);
      for (i = 0; i < F.was.length && i <= n; i++) add(F.was[i].text, LIT[F.was[i].blow] || 9, i ? 1 : 0);
    } else if (F.said) add(F.said, 23);
    else if (t >= 0) { add(F.plea[0].slice(0, Math.floor(t * 32)), 23); if (t > F.plea[0].length / 32 + 0.7) add(F.plea[1], 10, 4); }
    for (H = 9, i = 0; i < l.length; i++) H += 10 + l[i].g;
    if (l.length) {
      g.globalAlpha = 0.88; px(g, 1, 0, top, 180, H); g.globalAlpha = 1; px(g, F.hold ? LIT[F.hold] : 5, 0, top + H, 180, 1);
      for (k = top + 5, i = 0; i < l.length; i++) { k += l[i].g; R.Font.draw(g, l[i].s, 90, k, l[i].c, CS); k += 10; }
    }
    px(g, 1, 0, y - 48, 180, 51);
    for (i = 0; i < 3; i++) {
      c = F.cols[i]; x = xs[c.m] + (w >> 1); if (i) px(g, 5, xs[c.m] - 2, y - 22, 1, 17);
      for (k = 0; k < 2; k++) R.Font.draw(g, c.act[k], x, y - 22 + k * 9, !F.hold ? 11 : F.hold !== c.m ? 5 : LIT[c.m], CS);
      if (F.hold === c.m) { px(g, 4, xs[c.m], y - 3, w, 3); px(g, LIT[c.m], xs[c.m], y - 3, Math.round(w * q), 3); }
    }
    if (!F.hold) { R.Font.draw(g, F.ask, 90, y - 46, 21, CS); R.Font.draw(g, K.holdHint, 90, y - 35, F.tap && Math.floor(now * 4) & 1 ? 23 : 9, CS); }
    if (early) { g.globalAlpha = 0.6; px(g, 1, 0, y, 180, 200); g.globalAlpha = 1; }
  }

  // As the next fight opens: what you did at the end of the last one, and what came of it. Under what it says.
  function* deed(S, run) {
    var l = run.scars || [], c = l[l.length - 1], K = R.Text.karma;
    if (!c || c.n !== run.duelN - 1 || run.duelN > R.Forge.FIGHTS || R.Forge.ghostOf(run) || !isMove(c.blow)) return;
    S.deed = { text: K.deed(c.room, c.blow), sub: K.now[c.blow], blow: c.blow, till: S.clock + 5 };
    R.Audio.sfx('seal', { pitch: 0.6, vol: 0.6 }); S.tapped = false; yield 0.5;
  }
  function drawDeed(g, d, now, y) {
    if (!d || now > d.till) return;
    g.globalAlpha = 0.88; px(g, 1, 0, y, 180, 27); g.globalAlpha = 1; px(g, LIT[d.blow], 0, y, 180, 1); px(g, LIT[d.blow], 0, y + 26, 180, 1);
    R.Font.draw(g, d.text, 90, y + 5, LIT[d.blow], CS); R.Font.draw(g, d.sub, 90, y + 15, 10, CS);
  }

  // The cut across the arena, and the word on it.
  function drawLearn(g, h, top, height) {
    var t = h.t, y = top + Math.round(height * 0.34), i, w, n = h.lines.length, up = 24, dn = 14 + n * 10;
    if (t < 0) return;
    if (t < 0.1) { px(g, 23, 0, y, 180, 3); return; }
    w = Math.min(1, (t - 0.1) / 0.14);
    px(g, 1, 0, y - Math.round(up * w), 180, Math.round((up + dn) * w));
    px(g, t < 0.35 ? 23 : LIT[h.blow], 0, y - Math.round(up * w), 180, 1); px(g, t < 0.35 ? 23 : LIT[h.blow], 0, y + Math.round(dn * w) - 1, 180, 1);
    if (w < 1) return;
    R.Font.draw(g, h.head, 90, y - 15, t < 0.5 ? 23 : LIT[h.blow], CS);
    row(g, 70, y, h.blows, undefined);
    for (i = 0; i < n; i++) if (t > 1.2 + i * 0.3) R.Font.draw(g, h.lines[i].text, 90, y + 11 + i * 10, h.lines[i].hot ? 21 : 10, CS);
  }
  // What it says as fight n opens, about the last blow it learned. null: nothing to say (or not this time).
  function introLine(run, taunt, rng) {
    var l = run.scars || [], last = l.length ? l[l.length - 1].blow : null, prev = l.length > 1 ? l[l.length - 2].blow : null;
    if (run.duelN === 1 && run.after) return taunt('karma_after_' + run.after);
    if (run.duelN === 1) return run.carry ? taunt(isMove(run.carry) ? 'forge_carry' : 'karma_B', { move: R.Text.move(run.carry) }) : null;
    if (R.Forge.ghostOf(run)) return taunt(run.ghost.won === false ? 'forge_ghost_won' : 'forge_ghost', { name: R.Text.forge.name(run.ghost.key) });
    if (!last || run.duelN > 6) return null;       // it always speaks of the last ending: that is what has changed
    if (l[l.length - 1].way === 'yield' && last !== 'G') return taunt('karma_betrayed');
    prev = l[l.length - 1].wav; if (prev && (last === 'S' ? prev !== 'S' : prev === 'S')) return taunt('karma_wav_' + (last === 'S' ? 'GS' : 'S' + last));      // you had begun to do something else
    prev = l.length > 1 ? l[l.length - 2].blow : null;
    var lean = R.Karma.lean(l);
    if (lean.k && lean.n >= 3) return taunt('karma_' + lean.k + Math.min(5, lean.n));
    return taunt('karma_' + last + (last === prev ? '2' : ''));
  }

  R.SceneForge = { slipBegin: slipBegin, slipEnd: slipEnd, drawSlip: drawSlip, signs: signs,
    DEEP: DEEP, LIT: LIT, CS: CS, CS2: CS2,
    mark: mark, row: row, blowsOf: blowsOf, mask: mask,
    hud: hud, drawHud: drawHud, learned: learned, called: called, drawLearn: drawLearn, introLine: introLine, finisher: finisher, deed: deed, drawDeed: drawDeed, plea: plea, holdFor: holdFor, drawFinisher: drawFinisher
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
