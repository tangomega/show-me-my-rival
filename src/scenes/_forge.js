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
    var blow = (run.seg && run.seg.kill) || 'B', l = R.Karma.lean((run.scars || []).filter(function (c) { return c.n !== run.duelN; }).concat([{ n: run.duelN, blow: blow }])), t = R.Text.forge.learn({ only: l.k ? l.n : 0, blow: blow, n: run.duelN, stage: called(run, blow), met: R.Karma.metNow(run), gift: giftOf(run, blow) }), f = R.Run.repairMeta(R.Game.meta).forge, c = called(run, blow);
    h.t = 0; h.blow = blow; h.head = t.head; h.lines = t.lines; h.blows = h.blows.concat([blow]);
    f.karma[blow] = (f.karma[blow] | 0) + 1;       // from now on the screen may use the word
    if (c) f.karma['c' + c] = 1;
    f.karma[(R.Forge.roomAt(run, run.duelN) || '') + '.' + blow] = 1;      // and what this ending pays, in this room
  }
  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function giftOf(run, blow) { return R.Forge.reward(run, blow, R.Run.handSize(run) >= R.Run.OFFER_MAX); }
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
    if (q.life > 0 && q.text && !held && !S.finish && !(st && (st.scene || st.wide) && !S.input) && !(S.input && S.order)) { m = L.bandY - (S.duel.n === 7 ? 16 : S.foot ? S.lane.life > 0 ? 60 : 46 : 30); px(g, 1, 90 - q.hw, m, q.hw * 2, 11); R.Font.draw(g, q.text, 90, m + 2, q.col, CS); }      // in the seventh the floor lies lower: under their feet
  }

  // Several signs at once, for the seventh fight of a deceitful run (_soul7.js).
  function signs(g, S, L, list, t) {
    var st = S.room.st, V = st.r, m = st.face ? st.face(V) : null, d = V.x < st.p.x ? 1 : -1, i;
    for (i = 0; i < list.length; i++) slipSign(g, list[i], t, m ? m.x - d * 3 : st.screenX(V), m ? m.y + 1 : st.headY(V) + 22, d, L.floorY);
  }

  // ---------------------------------------------------------------- the finishing blow
  // It is beaten and on its knees. The player ends it with a move of their choice; nothing hurries them. Returns the blow.
  // S.finish = { cols: [{ m, act, name, gain, price }], met, sel, from }: before S.clock is from, a tap still belongs to
  // the fight. What an ending sets for the seventh fight is told once it is done (learned).
  function* finisher(S) {
    var run = R.Game.run, K = R.Text.karma, F, i, m, g;
    if (!run || run.duelN > R.Forge.FIGHTS || !run.seg) return null;
    var Q = K.rooms[R.Forge.roomAt(run, run.duelN)] || null, x2 = R.Karma.metNow(run) ? 2 : 1;
    F = { cols: [], ask: Q ? Q.ask : R.Text.forge.endIt, met: R.Karma.metNow(run), yielded: !!run.duel && !!run.duel.trial && run.duel.trial.way === 'yield', last: run.duelN === R.Forge.FIGHTS, sel: null, from: S.clock + 0.45 };
    // The first time in a room you choose by what you do, not by a list: what an ending pays and costs is written down once you have done it.
    var room = R.Forge.roomAt(run, run.duelN) || '', seen = R.Run.repairMeta(R.Game.meta).forge.karma;
    for (i = 0; i < 3; i++) {
      m = R.Karma.CHARS[i]; g = giftOf(run, m);
      F.cols.push({ m: m, act: Q ? Q[m] : K[m].act, name: R.Text.move(m).toUpperCase(), known: !!seen[room + '.' + m], gain: !seen[room + '.' + m] ? '+ ?' : g ? '+ ' + R.Text.forge.GIFT[g].short(x2) : '', price: run.duelN === R.Forge.FIGHTS ? '' : seen[m] ? '- ' + K[m].price : '- ?' });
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
  // It kneels in the middle of the screen and nothing covers it. Under it, above the buttons: what you would do. Over it, a
  // line each: what you gain and what it costs. xs: the x of the buttons, w: their width, y: where their band begins, top: the arena.
  // early: a tap would not count yet, so the buttons are still dark.
  function drawFinisher(g, F, xs, w, y, early, top) {
    var T = R.Text.forge, i, k, c, x, step = F.last ? 14 : 25, yy = top + 4, H = 16 + step * 3 + (F.met ? 11 : 0);
    var list = F.cols.some(function (q) { return q.known; }); if (!list) H = 12 + (F.met ? 11 : 0);      // nothing known here yet: no table at all
    g.globalAlpha = 0.88; px(g, 1, 0, top, 180, H); g.globalAlpha = 1; px(g, 21, 0, top + H, 180, 1);
    if (F.met) { px(g, 21, 0, yy - 3, 180, 10); R.Font.draw(g, F.yielded ? R.Text.karma.spared : T.endMet, 90, yy - 2, 1, { align: 'center' }); yy += 11; }
    for (i = 0; list && i < 3; i++) {
      c = F.cols[i]; k = yy + i * step;
      if (i) px(g, 4, 4, k - 3, 172, 1);
      px(g, LIT[c.m], 0, k - 1, 2, step - 5); R.Font.draw(g, c.name, 6, k, LIT[c.m], { shadow: 1 });
      R.Font.draw(g, c.gain, 42, k, 28, { shadow: 1 }); if (c.price) R.Font.draw(g, c.price, 42, k + 10, 20, { shadow: 1 });
    }
    R.Font.draw(g, R.Text.karma.remembers, 90, list ? yy + step * 3 - 1 : yy - 1, 9, CS);
    px(g, 1, 0, y - 24, 180, 27);
    for (i = 0; i < 3; i++) {
      c = F.cols[i]; x = xs[c.m] + (w >> 1); if (i) px(g, 5, xs[c.m] - 2, y - 22, 1, 17);
      for (k = 0; k < 2; k++) R.Font.draw(g, c.act[k], x, y - 22 + k * 9, LIT[c.m], CS);
    }
    R.Font.draw(g, F.ask, 90, y - 35, 21, CS);
    if (early) { g.globalAlpha = 0.6; px(g, 1, 0, y, 180, 60); g.globalAlpha = 1; }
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
    if (run.duelN === 1 && run.after) return taunt('karma_after_' + run.after);
    if (run.duelN === 1) return run.carry ? taunt(isMove(run.carry) ? 'forge_carry' : 'karma_B', { move: R.Text.move(run.carry) }) : null;
    if (R.Forge.ghostOf(run)) return taunt(run.ghost.won === false ? 'forge_ghost_won' : 'forge_ghost', { name: R.Text.forge.name(run.ghost.key) });
    if (!last || run.duelN > 6) return null;       // it always speaks of the last ending: that is what has changed
    if (l[l.length - 1].way === 'yield' && last !== 'G') return taunt('karma_betrayed');
    var lean = R.Karma.lean(l);
    if (lean.k && lean.n >= 3) return taunt('karma_' + lean.k + Math.min(5, lean.n));
    return taunt('karma_' + last + (last === prev ? '2' : ''));
  }

  R.SceneForge = { slipBegin: slipBegin, slipEnd: slipEnd, drawSlip: drawSlip, signs: signs,
    DEEP: DEEP, LIT: LIT, CS: CS, CS2: CS2,
    mark: mark, row: row, blowsOf: blowsOf, mask: mask,
    hud: hud, drawHud: drawHud, learned: learned, called: called, drawLearn: drawLearn, introLine: introLine, finisher: finisher, drawFinisher: drawFinisher
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
