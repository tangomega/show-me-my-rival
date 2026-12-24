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
  // Right of the ledger button. A mark is dim once its charge is spent in this fight (r.counters.scar_X).
  function drawHud(g, h, duel, x, y) {
    var c = duel.r.counters, left = { S: c.scar_S | 0, G: c.scar_G | 0, F: c.scar_F | 0, B: c.scar_B | 0 }, i, b, on, l = h.t < 0 && h.ghost || h.blows, carry = l === h.blows && h.carry, now = l === h.blows ? duel.n - 1 : 6;
    if (carry) { on = left[carry] > 0; if (on) left[carry]--; mark(g, x - 1, y, carry, !on); px(g, 5, x + 5, y + 1, 1, 5); }
    for (i = 0; i < 6; i++) {
      b = i < l.length ? l[i] : null;
      on = b ? left[b] > 0 : false;
      if (on) left[b]--;
      mark(g, x + (carry ? 7 : 0) + i * 6, y, b, i < now && !on);
    }
  }
  // The fight is won: show what the blow taught it. S: the duel scene's state (S.forge = hud(run)).
  function* learned(S) {
    var E = R.Engine, until = S.clock + 1.9;
    learn(S.forge, R.Game.run);
    R.Audio.sfx('final_blow', { pitch: 0.7 }); E.shake(2, 0.2); E.buzz([15, 30, 40]);
    yield 0.5;
    R.Audio.sfx('seal', { pitch: 0.7 }); S.tapped = false; S.bub = null;
    yield function () { return S.clock >= until || S.tapped; };
  }
  function learn(h, run) {
    var blow = (run.seg && run.seg.kill) || 'B', c = R.Forge.counts(run), gift = giftOf(run, blow), t = R.Text.forge.learn(blow, c[blow] + 1, (run.scars || []).length >= 5);
    h.t = 0; h.blow = blow; h.head = t.head; h.lines = [t.line, R.Text.forge.GIFT[gift || (sworn(run, blow) ? 'oath' : 'none')].line];
    h.fresh = !!gift; h.blows = h.blows.concat([blow]);
  }
  function giftOf(run, blow) { return R.Forge.reward(run, blow, R.Run.handSize(run) >= R.Run.OFFER_MAX); }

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
    if (q.life > 0 && q.text && !S.finish && !(st && st.scene && !S.input) && !(S.input && S.order)) { m = L.bandY - (S.duel.n === 7 ? 16 : 30); px(g, 1, 90 - q.hw, m, q.hw * 2, 11); R.Font.draw(g, q.text, 90, m + 2, q.col, CS); }      // in the seventh the floor lies lower: under their feet
  }

  // ---------------------------------------------------------------- the finishing blow
  // It is beaten and on its knees. The player ends it with a move of their choice; nothing hurries them. Returns the blow.
  // S.finish = { cols: [{ m, gift, lines, noun, n }], bleed, sel, from }: before S.clock is from, a tap still belongs to the fight.
  function sworn(run, m) { return run.pBoons.indexOf('oath_' + m) >= 0; }
  function* finisher(S) {
    var run = R.Game.run, T = R.Text.forge, M = ['S', 'G', 'F'], c = R.Forge.counts(run), made = R.Run.repairMeta(R.Game.meta).forge.made, F, i, g;
    if (!run || run.duelN > R.Forge.FIGHTS || !run.seg) return null;
    F = { cols: [], bleed: R.Forge.bledOut(run) || !!run.seg.open, sel: null, from: S.clock + 0.45 };
    for (i = 0; i < 3; i++) { g = giftOf(run, M[i]); F.cols.push({ m: M[i], gift: g, lines: T.GIFT[g || (sworn(run, M[i]) ? 'oath' : 'same')].short, good: !!g || sworn(run, M[i]), fresh: run.duelN === R.Forge.FIGHTS && !made[R.Forge.wouldBe(run, M[i])], noun: T.BODY[T.split(R.Forge.wouldBe(run, M[i])).body].noun.toUpperCase(), n: c[M[i]] + 1, cost: T.cost(c[M[i]] + 1) }); }
    S.bub = null; S.banner = null; S.press = null; S.lane.life = 0; S.finish = F;
    R.Audio.sfx('hit', { pitch: 0.5 }); R.Engine.buzz(15);
    yield function () { return F.sel !== null; };
    S.finish = null; S.press = null;
    R.Forge.endWith(run, F.sel);
    R.Game.save();
    R.Audio.sfx('seal'); R.Engine.buzz([10, 30, 30]);
    return F.sel;
  }
  // Its words stand right above the three move buttons. xs: their x, w: their width, y: where the band of buttons begins.
  // early: a tap would not count yet, so the buttons are still dark.
  function drawFinisher(g, F, xs, w, y, early) {
    var T = R.Text.forge, i, k, c, x, h = F.bleed ? 97 : 76, y0 = y - h;
    px(g, 1, 0, y0, 180, h); px(g, 21, 0, y0, 180, 1);
    R.Font.draw(g, T.endIt, 90, y0 + 4, 21, CS); R.Font.draw(g, T.endCost, 90, y0 + 14, 8, CS); y0 += 10;
    for (i = 0; i < 3; i++) {
      c = F.cols[i]; x = xs[c.m] + (w >> 1);
      for (k = 0; k < 2; k++) R.Font.draw(g, c.lines[k], x, y0 + 17 + k * 9, c.good ? 23 : 7, CS);
      R.Font.draw(g, c.cost, x, y0 + 37, 19, CS);
      R.Font.draw(g, c.noun, x, y0 + 50, LIT[c.m], CS);
      if (c.fresh) R.Font.draw(g, T.isNewName, x, y0 + 58, 21, CS);
      if (i) px(g, 5, xs[c.m] - 2, y0 + 17, 1, 42);
    }
    if (early) { g.globalAlpha = 0.6; px(g, 1, 0, y, 180, 60); g.globalAlpha = 1; }
    if (F.bleed) R.UI.button(g, 10, y - 22, 160, 20, T.letBleed, null);
    return y0 - 10;
  }

  // The cut across the arena, and the words on it.
  function drawLearn(g, h, top, height) {
    var t = h.t, y = top + Math.round(height * 0.34), i, w;
    if (t < 0) return;
    if (t < 0.1) { px(g, 23, 0, y + 12, 180, 3); return; }
    w = Math.min(1, (t - 0.1) / 0.14);
    i = Math.round(22 * w);
    px(g, 1, 0, y + 13 - i, 180, i * 2);
    px(g, t < 0.35 ? 23 : LIT[h.blow], 0, y + 13 - i, 180, 1); px(g, t < 0.35 ? 23 : LIT[h.blow], 0, y + 12 + i, 180, 1);
    if (w < 1) return;
    R.Font.draw(g, h.head, 90, y - 5, t < 0.5 ? 23 : LIT[h.blow], CS);
    row(g, 70, y + 7, h.blows, t < 0.5 ? h.blows.length - 1 : undefined);
    if (t > 0.6) for (i = 0; i < h.lines.length && i < 2; i++) R.Font.draw(g, h.lines[i], 90, y + 18 + i * 9 - (h.lines.length > 1 ? 1 : 0), i ? (h.fresh ? 21 : 7) : 10, CS);
  }
  // What it says as fight n opens, about the last blow it learned. null: nothing to say (or not this time).
  function introLine(run, taunt, rng) {
    var l = run.scars || [], last = l.length ? l[l.length - 1].blow : null, prev = l.length > 1 ? l[l.length - 2].blow : null;
    if (run.duelN === 1) return run.carry ? taunt(run.carry === 'B' ? 'forge_carry_B' : 'forge_carry', { move: R.Text.move(run.carry) }) : null;
    if (R.Forge.ghostOf(run)) return taunt(run.ghost.won === false ? 'forge_ghost_won' : 'forge_ghost', { name: R.Text.forge.name(run.ghost.key) });
    if (!last || run.duelN > 6 || !rng.chance(run.duelN === 2 ? 1 : 0.55)) return null;
    if (last === 'B') return taunt('forge_scar_B');
    return taunt(last === prev ? 'forge_scar_same' : 'forge_scar', { move: R.Text.move(last) });
  }

  R.SceneForge = { slipBegin: slipBegin, slipEnd: slipEnd, drawSlip: drawSlip,
    DEEP: DEEP, LIT: LIT, CS: CS, CS2: CS2,
    mark: mark, row: row, blowsOf: blowsOf, mask: mask,
    hud: hud, drawHud: drawHud, learned: learned, drawLearn: drawLearn, introLine: introLine, finisher: finisher, drawFinisher: drawFinisher
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
