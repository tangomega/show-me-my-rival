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
    var E = R.Engine, until = S.clock + 3.4;
    learn(S.forge, R.Game.run);
    R.Audio.sfx('final_blow', { pitch: 0.7 }); E.shake(2, 0.2); E.buzz([15, 30, 40]);
    yield 0.5;
    R.Audio.sfx('seal', { pitch: 0.7 }); S.tapped = false; S.bub = null;
    yield function () { return S.clock >= until || S.tapped; };
  }
  function learn(h, run) {
    var blow = (run.seg && run.seg.kill) || 'B', t = R.Text.forge.learn({ blow: blow, n: run.duelN, met: R.Karma.metNow(run), gift: giftOf(run, blow), stage: called(run, blow) }), f = R.Run.repairMeta(R.Game.meta).forge;
    h.t = 0; h.blow = blow; h.head = t.head; h.lines = t.lines; h.blows = h.blows.concat([blow]);
    if (!f.karma) f.karma = {};
    f.karma[blow] = (f.karma[blow] | 0) + 1;       // from now on the screen may use the word
    if (R.Karma.CALLS[run.duelN]) f.karma['c' + called(run, blow)] = 1;
  }
  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function giftOf(run, blow) { return R.Forge.reward(run, blow, R.Run.handSize(run) >= R.Run.OFFER_MAX); }
  // The stage of the seventh fight that this ending would call, or null when this fight calls none.
  function called(run, blow) { var k = R.Karma.CALLS[run.duelN]; return k ? R.Karma.stage((run.scars || []).filter(function (c) { return c.n !== run.duelN; }).concat([{ n: run.duelN, blow: blow }]), k) : null; }

  // ---------------------------------------------------------------- the slip
  // A small sign on its body while it stands and you choose (R.Forge.slip). S.slip = { k, t, n, told, text, life }.
  function slipBegin(S, run) {
    var p = run.pending, k = p && R.Forge.slip(run, S.duel, p.key || S.duel.turn, p.sealed), s = R.Forge.slips(run), T = R.Text.forge, q = S.slip;
    q.k = k; q.t = 0; q.open = true; q.n = k ? s.n[k].slice() : null;
    if (R.Forge.fakes(S.duel) && S.duel.turn === 1 && s.n[s.a][0] > 1) { q.text = T.slipFake(s.a); q.life = 4; q.col = 19; }
    else if (S.duel.n === 7 && S.duel.phase === 1 && S.duel.turn === 1 && s.n[s.a][0] > 1) { q.text = T.slipSly(s.a); q.life = 4; q.col = 19; }
    else if (k && run.runNo <= 1 && s.n[s.a][1] + s.n[s.b][1] === 0) { q.text = T.slipFirst; q.life = 3; q.col = 10; }
    else q.life = Math.min(q.life, 0.6);
    q.hw = q.text ? (R.Font.width(q.text) >> 1) + 3 : 0;
  }
  // The stance has shown what it was: the count goes up on screen, once.
  function slipEnd(S, run) {
    var q = S.slip, c = q.k && run.slip && run.slip.n[q.k];
    q.open = false;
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
    if (q.life > 0 && q.text && !S.finish && !(st && st.scene && !S.input) && !(S.input && S.order)) { px(g, 1, 90 - q.hw, L.bandY - 30, q.hw * 2, 11); R.Font.draw(g, q.text, 90, L.bandY - 28, q.col, CS); }
  }

  // ---------------------------------------------------------------- the finishing blow
  // It is beaten and on its knees. The player ends it with a move of their choice; nothing hurries them. Returns the blow.
  // S.finish = { cols: [{ m, act, name, lines, next, stage }], met, head, bleed, sel, from }: before S.clock is from, a tap still
  // belongs to the fight. bleed: the fourth way, always there. The word for a character is only used once you have done it.
  function* finisher(S) {
    var run = R.Game.run, T = R.Text.forge, M = ['S', 'G', 'F', 'B'], F, i, g, s, seen;
    if (!run || run.duelN > R.Forge.FIGHTS || !run.seg) return null;
    seen = R.Run.repairMeta(R.Game.meta).forge.karma || {};
    F = { cols: [], bleed: true, met: R.Karma.metNow(run), calls: R.Karma.CALLS[run.duelN] || 0, last: run.duelN === R.Forge.FIGHTS, sel: null, from: S.clock + 0.45 };
    for (i = 0; i < 4; i++) {
      g = giftOf(run, M[i]); s = called(run, M[i]);
      F.cols.push({ m: M[i], act: T.KARMA[M[i]].act, name: seen[M[i]] ? T.KARMA[M[i]].name : '', lines: T.GIFT[g || 'none'].short, next: T.KARMA[M[i]].next, stage: !s ? '' : seen['c' + s] ? T.STAGES[s] : 'UNSEEN' });
    }
    S.bub = null; S.banner = null; S.press = null; S.lane.life = 0; S.finish = F;
    R.Audio.sfx('hit', { pitch: 0.5 }); R.Engine.buzz(15);
    yield function () { return F.sel !== null; };
    S.finish = null; S.press = null;
    R.Forge.endWith(run, F.sel);
    R.Game.save();
    R.Audio.sfx('seal'); R.Engine.buzz([10, 30, 30]);
    return F.sel;
  }
  // It kneels in the middle of the screen and nothing covers it. Under it, above the buttons: what you would do. Over it, in the
  // same three columns: what that costs. xs: the x of the buttons, w: their width, y: where their band begins, top: the arena.
  // early: a tap would not count yet, so the buttons are still dark.
  function drawFinisher(g, F, xs, w, y, early, top) {
    var T = R.Text.forge, i, k, c, x, h, yy = top + 4, H = 28 + (F.met ? 11 : 0) + (F.calls ? 10 : 0) + 20 + (F.last ? 0 : 27);
    g.globalAlpha = 0.85; px(g, 1, 0, top, 180, H); g.globalAlpha = 1; px(g, 21, 0, top + H, 180, 1);
    if (F.met) { px(g, 21, 0, yy - 3, 180, 10); R.Font.draw(g, T.endMet, 90, yy - 2, 1, { align: 'center' }); yy += 11; }
    R.Font.draw(g, T.endIt, 90, yy, 21, CS); R.Font.draw(g, T.endCalls(F.calls), 90, yy + 10, F.calls ? 23 : 8, CS); yy += 24;
    px(g, 1, 0, y - 45, 180, 48);
    for (i = 0; i < 3; i++) {
      c = F.cols[i]; x = xs[c.m] + (w >> 1); h = yy;
      if (F.calls) { R.Font.draw(g, c.stage, x, h, 23, CS); h += 10; }
      for (k = 0; k < 2; k++) R.Font.draw(g, c.lines[k], x, h + k * 9, 28, CS);
      h += 20;
      if (!F.last) for (k = 0; k < 2; k++) R.Font.draw(g, c.next[k], x, h + 9 + k * 9, 19, CS);
      if (i) { px(g, 5, xs[c.m] - 2, yy, 1, (F.last ? 18 : 45) + (F.calls ? 10 : 0)); px(g, 5, xs[c.m] - 2, y - 43, 1, 17); }
      for (k = 0; k < 2; k++) R.Font.draw(g, c.act[k], x, y - 43 + k * 9, LIT[c.m], CS);
    }
    if (!F.last) R.Font.draw(g, T.nextFight, 90, yy + 20 + (F.calls ? 10 : 0), 7, CS);
    if (early) { g.globalAlpha = 0.6; px(g, 1, 0, y, 180, 60); g.globalAlpha = 1; }
    c = F.cols[3];
    R.UI.button(g, 10, y - 22, 160, 20, T.turnBack + (c.stage ? ': ' + c.stage : ''), null);
  }

  // The cut across the arena, and the word on it.
  function drawLearn(g, h, top, height) {
    var t = h.t, y = top + Math.round(height * 0.34), i, w, n = h.lines.length, up = 24, dn = 12 + n * 10;
    if (t < 0) return;
    if (t < 0.1) { px(g, 23, 0, y, 180, 3); return; }
    w = Math.min(1, (t - 0.1) / 0.14);
    px(g, 1, 0, y - Math.round(up * w), 180, Math.round((up + dn) * w));
    px(g, t < 0.35 ? 23 : LIT[h.blow], 0, y - Math.round(up * w), 180, 1); px(g, t < 0.35 ? 23 : LIT[h.blow], 0, y + Math.round(dn * w) - 1, 180, 1);
    if (w < 1) return;
    R.Font.draw(g, h.head, 90, y - 18, t < 0.5 ? 23 : LIT[h.blow], CS2);
    row(g, 70, y, h.blows, undefined);
    for (i = 0; i < n; i++) if (t > 0.7 + i * 0.25) R.Font.draw(g, h.lines[i].text, 90, y + 11 + i * 10, h.lines[i].hot ? 21 : 10, CS);
  }
  // What it says as fight n opens, about the last blow it learned. null: nothing to say (or not this time).
  function introLine(run, taunt, rng) {
    var l = run.scars || [], last = l.length ? l[l.length - 1].blow : null, prev = l.length > 1 ? l[l.length - 2].blow : null;
    if (run.duelN === 1) return run.carry ? taunt(isMove(run.carry) ? 'forge_carry' : 'karma_B', { move: R.Text.move(run.carry) }) : null;
    if (R.Forge.ghostOf(run)) return taunt(run.ghost.won === false ? 'forge_ghost_won' : 'forge_ghost', { name: R.Text.forge.name(run.ghost.key) });
    if (!last || run.duelN > 6) return null;       // it always speaks of the last ending: that is what has changed
    return taunt('karma_' + last + (last === prev ? '2' : ''));
  }

  R.SceneForge = { slipBegin: slipBegin, slipEnd: slipEnd, drawSlip: drawSlip,
    DEEP: DEEP, LIT: LIT, CS: CS, CS2: CS2,
    mark: mark, row: row, blowsOf: blowsOf, mask: mask,
    hud: hud, drawHud: drawHud, learned: learned, called: called, drawLearn: drawLearn, introLine: introLine, finisher: finisher, drawFinisher: drawFinisher
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
