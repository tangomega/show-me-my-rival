// SHOW ME MY RIVAL - the one lie on the screen (rules: src/game/lie7.js). Something kind bows, says that it will lie to you exactly once, and leads you out into the dark.
// It takes the place of the stage's own tell and exchange (_altar.js) as long as duel.altar.lie is there. Movement and drawing only: everything it shows it reads from
// R.Lie7.view(duel) and from results that are already resolved. It never knows whether this stance is the lie: nobody does who draws.
// The picture: the salon stays where it is, and the two of you walk away from it. With every step the lit room is smaller, a guest has gone, a lamp is out.
// Your blows are loud and ugly. Its own are cloth and breath.
(function (R) {
  'use strict';
  var M = Math, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, BX = { S: 4, G: 62, F: 120 }, MOVES = ['S', 'G', 'F'], LOSES_TO = { S: 'G', G: 'F', F: 'S' }, C2 = { align: 'center' }, CB = { align: 'center', scale: 2 };
  var Q = R.Pal.R7, N = Q.night, B = Q.bone, G = Q.gold, V7 = Q.violet, W7 = Q.wood;
  function hex(i) { return R.Pal.hex[i]; }
  function has(ev, t) { for (var i = 0; ev && i < ev.length; i++) if (ev[i].t === t) return ev[i]; return null; }

  // ---------------------------------------------------------------- the words. R.Text.karma.oneLie has them; what it lacks stands here
  var OWN = {
    bow: ['I WILL LIE TO YOU', 'EXACTLY ONCE.'], cost: function (n) { return 'IF THIS IS THE LIE: ' + n; }, kills: 'IT WOULD KILL YOU', sure: 'THIS ONE IS TRUE', empty: ['YOU KNEW.', 'IT COUNTS FOR NOTHING.'], checked: 'YOU CHECKED.',
    believe: 'BELIEVE', doubt: 'DOUBT', let: 'LET IT HIT', believed: ['THAT WAS IT.', 'THANK YOU FOR BELIEVING ME.'], caught: ['THAT WAS IT.', 'YOU WERE RIGHT, ONCE.'], tied: ['THAT WAS IT.'],
    again: 'TAP TO PLAY AGAIN'
  };
  function T(k, n) { var a = R.Text.karma.oneLie, v = a && a[k] !== undefined ? a[k] : OWN[k]; return typeof v === 'function' ? v(n) : v; }
  function lines(v) { return typeof v === 'string' ? [v] : v; }

  // ---------------------------------------------------------------- a pose of its own: both hands open, and it waits
  if (R.Rig7 && R.Rig7.clip) {
    var REST = { h: [-1.2, 16.7], n: [-0.8, 28.7], b: 0.5, f: [3.8, 0], g: [-2.6, 0], a: [-6.4, 17.6], e: 1, s: 214, w: [-4.6, 17.2], sb: 1, o: [6, 21.4], oe: -1, of: 1, r: 0, y: -9 };
    var of = function (o) { var r = {}, k; for (k in REST) r[k] = REST[k]; for (k in o) r[k] = o[k]; return r; };
    R.Rig7.clip('open10', [240, 260, 1000], { loopFrom: 2 });
    R.Rig7.POSE.rival.open10 = [of({ a: [3, 17], o: [5, 18] }), of({ a: [9, 18.6], e: -1, o: [-8, 18.6], oe: 1, fg: 1, r: -4 }), of({ a: [12.6, 20.6], e: -1, o: [-13, 20.6], oe: 1, fg: 1, r: -9 })];
    R.Rig7.POSE.player.open10 = R.Rig7.POSE.player.host10;
  }

  // ---------------------------------------------------------------- the place: the salon of place7_10.js seen from further and further out
  // far: 1 to 10, the steps it has led you, as they are walked. off: how far the floor under them has been moved back (room() below)
  var OUT = null, SIZE = [1, 1, 0.76, 0.58, 0.44, 0.33, 0.24, 0.17, 0.11, 0.07, 0.045], GUESTS = [8, 8, 8, 6, 5, 4, 2, 1, 0, 0, 0];
  function between(l, x) { var i = M.max(0, M.min(l.length - 1, M.floor(x))), j = M.min(l.length - 1, i + 1); return l[i] + (l[j] - l[i]) * (x - i); }
  // the guests: they stand along the wall, they look at the two of you, and they have no faces
  var LADY = ['...hhh...', '..hhhhh..', '..hwwwh..', '..wwwww..', '..wwwww..', '...www...', '...www...', '..cccccl.', '.ccccccl.', '.ccccccl.', '..ccccl..', '..ccccl..', '..ccccl..', '.ccccccl.', '.ccccccl.', '.ccccccl.', 'ccccccccl', 'ccccccccl', 'ccccccccl', 'ccccccccl', 'ccccccccl', 'ccccccccl', 'ccccccccl', 'ccccccccl'];
  var LORD = ['..hhhhh..', '..hhhhh..', '..hwwwh..', '..wwwww..', '..wwwww..', '...www...', '...ggg...', '.cccgccl.', 'ccccgcccl', 'ccccgcccl', 'ccccgcccl', 'ccccccccl', 'ccccccccl', 'ccccccccl', 'ccccccccl', '.ccccccl.', '.cccccl..', '.ccc.ccl.', '.ccc.ccl.', '.ccc.ccl.', '.ccc.ccl.', '.ccc.ccl.', '.ccc.ccl.', '.kkk.kkk.'];
  var SEAT = [[-86, 1, 0], [78, 0, 0], [-30, 0, 1], [37, 1, 1], [-104, 0, 1], [101, 1, 0], [-51, 1, 1], [55, 0, 0]], CV = null;      // x, a lady or not, which cloth. The last to go is the first in the list
  function guest(rows, cl) { var im = R.Pix.make(9, rows.length), K = cl ? { h: W7[1], w: B[5], c: V7[2], l: V7[3], g: G[3], k: N[0] } : { h: N[0], w: B[4], c: N[2], l: N[3], g: B[5], k: N[0] }; rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (K[r[i]]) R.Pix.fill(im, i, j, 1, 1, K[r[i]]); }); return R.Pix.toCanvas(im); }
  function shapes() { if (!CV) CV = [[guest(LORD, 0), guest(LORD, 1)], [guest(LADY, 0), guest(LADY, 1)]]; return CV; }
  function place(g, v) {
    var A = v.A, f = OUT.far, z = between(SIZE, f), n = M.round(f), hz = v.hz, axis = 90 - (v.cx - OUT.off) * 0.5 * z, im, i, s, x, w, y, side, c = shapes(), up = n < 7 ? A.day : A.room[0];
    if (z > 0.985) z = 1;
    A.wrong = 0;                                                    // the floor shows the two as they are: nothing in here may look like a sign
    g.imageSmoothingEnabled = false; g.fillStyle = hex(N[0]); g.fillRect(0, 0, 180, hz); g.fillStyle = hex(N[1]); g.fillRect(0, hz, 180, v.bot - hz);
    side = z === 1 ? 200 : 118 * z;                                 // how wide the lit room is, to each side of its door
    g.save(); g.beginPath(); g.rect(M.round(axis - side), 0, M.round(side * 2), v.bot); g.clip();
    if (z === 1) { g.fillStyle = hex(A.look || B[5]); g.fillRect(0, 0, 180, hz); }
    if (n < 9) { g.drawImage(up.cv, axis + (up.ox / 2 - 90) * z, hz - 132 * z, up.w / 2 * z, up.h / 2 * z); if (z === 1 && hz > 132) { im = A.top[0]; g.drawImage(im.cv, axis + im.ox / 2 - 90, hz - 262, im.w / 2, im.h / 2); } }
    if (n < 5) { im = A.lamp[0]; g.drawImage(im.cv, axis + (im.ox / 2 - 90) * z, hz - (92 - im.oy / 2) * z, im.w / 2 * z, im.h / 2 * z); }
    for (i = GUESTS[n] - 1; i >= 0; i--) { s = SEAT[i]; w = z === 1 ? 1.5 : 1.5 * z; g.drawImage(c[s[1]][s[2]], M.round(axis + s[0] * z - 4.5 * w), M.round(hz - 24 * w), M.max(1, M.round(9 * w)), M.max(2, M.round(24 * w))); }
    if (n >= 7) { w = M.max(1, M.round(13 * z * 2)); y = M.max(2, M.round(50 * z)); g.fillStyle = hex(n < 9 ? G[3] : G[4]); g.fillRect(M.round(axis - w / 2), M.round(hz - y), w, y); if (w > 3) { g.fillStyle = hex(B[5]); g.fillRect(M.round(axis - w / 2) + 1, M.round(hz - y) + 1, w - 2, y - 1); } }      // at the end one open door
    // the floor before it: the same room, by night, the other way round
    im = A.room[0]; if (n < 9) { g.save(); g.beginPath(); g.rect(0, hz, 180, v.bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); g.drawImage(im.cv, axis + (im.ox / 2 - 90) * z, -132 * z, im.w / 2 * z, im.h / 2 * z); g.restore(); }
    g.restore();
    if (z < 0.97 && n < 10) {                                       // its light comes a little way out after you: one flat piece of it, wider as it comes
      w = n < 7 ? 13 * z : M.max(1, 13 * z); y = M.round((v.bot - hz) * (n < 7 ? 0.9 : 1.1 - n * 0.06)); g.fillStyle = hex(n < 7 ? N[2] : W7[2]);
      for (i = 0; i < y; i++) { x = M.round(w * (1 + i / 13)); g.fillRect(M.round(axis - x), hz + 1 + i, x * 2, 1); }
    }
    g.fillStyle = hex(N[0]); g.fillRect(0, hz, 180, 1);
    // what is left to stand on: a round of dark floor that goes with you
    if (f > 1.5) { for (i = -5; i <= 5; i++) { x = M.round(78 * M.sqrt(1 - i * i / 36)); g.fillStyle = hex(M.abs(i) === 5 || i === -4 ? N[2] : N[2]); g.fillRect(M.round(OUT.mid - v.cx) - x, v.fy + i, x * 2, 1); } }
  }
  var more = R.Art && R.Art.more10;
  if (more) R.Art.more10 = function (g, i, v) { if (OUT && OUT.on()) place(g, v); else more(g, i, v); };

  // o: { S, K, L, st, sfx, num, wide(on), music(id, fade) } as _altar.js has them.
  function create(o) {
    var E = R.Engine, S = o.S, K = o.K, L = o.L, st = o.st, k = st.kit, P = st.p, V = st.r, sfx = o.sfx, api = {}, say_ = null, end = null, quiet = false, turns = 0;
    function on() { return !!(S.duel.altar && S.duel.altar.lie); }
    function view() { return R.Lie7 && on() ? R.Lie7.view(S.duel) : null; }
    var place_ = { on: function () { return on() && st.act === 10; }, far: 1, off: 0, mid: 90, from: 1, to: 1, t: 1, T: 1 };
    api.on = on;
    function away() { return V.x >= P.x ? 1 : -1; }      // the way out: it goes first
    function step() { var v = view(); return v ? v.step : 1; }
    if (on()) { OUT = place_; place_.far = place_.from = place_.to = step(); }

    // One line of its own, where nobody stands. It stays until the next one, or for sec
    function line(t, col, sec, big) { say_ = t ? { l: lines(t), col: col || 10, t: 0, sec: sec || 1e9, big: big } : null; }
    function* hush(sec) { var t = S.clock + sec; S.tapped = false; yield function () { return S.clock >= t || S.tapped; }; S.tapped = false; }
    function thump(e, pw) { k.hold(0.05 + 0.05 * pw); k.shake(2 + 3 * pw); k.kick(e * (3 + 4 * pw), 2 * pw, 0); if (k.hit.slabs && pw > 1) k.hit.slabs(V.x, e, 1.2); k.spark(V.x - e * 4, -26, 8 + pw * 6, e > 0 ? -0.2 : M.PI + 0.2, 1.2, 260, 23, 22); k.puff(V.x, e * 40, pw > 0.8); E.buzz([20, 20, 40]); }
    function meet(gap, sec) { var e = away(); k.face(P); k.face(V); k.go(V, P.x + e * gap, sec, k.eIO); }

    // ---------------------------------------------------------------- it shows its stance, and that is all it does
    api.tell = function* (move) {
      k.reset(); st.anchor = 0; line(null); k.cam.zf = step() > 6 ? 1.2 : 1.08; centre();
      if (P.clip !== 'idle') k.play(P, 'idle', 0.12); k.face(P); k.face(V); if (M.abs(M.abs(V.x - P.x) - 66) > 6) { if (V.clip !== 'walk') k.play(V, 'walk'); meet(66, 0.3); yield 0.3; }
      k.play(V, 'tell_' + move); V.t = 0; V.stance = move; k.sfx('whoosh_f', 0.55, 0.3); yield 0.24;
    };

    // ---------------------------------------------------------------- the bow, before anything
    api.bow = function* () {
      var t = lines(T('bow')); OUT = place_; k.reset(); st.anchor = 0; o.wide(true); P.x = P.px = 50; V.x = V.px = 132; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); k.cam.zf = 1.05; k.cam.hold = 91; line(null);
      yield 1.1; k.play(V, 'host10', 1.1); sfx('bow', { pitch: 0.8 }); yield 1.5; line([t[0]], 10, 0, true); yield* hush(1.9); line(t, 10, 0, true); if (t.length > 1) sfx('bell', { pitch: 0.5, vol: 0.5 }); yield* hush(2.4);
      line(null); k.play(V, 'idle', 0.5); o.wide(false); k.cam.hold = null; yield 0.5;
    };

    // ---------------------------------------------------------------- the exchange
    // hurt(side): the number falls, and the bar with it
    api.exchange = function* (res, hurt) {
      var ev = res.events, l = has(ev, 'lie'), x = has(ev, 'out'), kind = x ? x.kind : res.clash ? 'doubt' : res.winner === 'p' ? 'believe' : 'let';
      k.reset(); st.anchor = 0; k.face(P); k.face(V); turns++;
      if (l) { yield* fell(res, l, hurt); return; }
      if (res.over === 'r' && R.Lie7End) { yield* kills(res.rm, false, hurt); return; }      // it has never lied to you, and you are dead
      if (kind === 'believe') yield* st.quick(ugly(res.pm, hurt, 1)); else if (kind === 'empty') yield* st.quick(empty(res.pm)); else if (kind === 'doubt') yield* st.quick(doubt(res.pm, hurt)); else yield* st.quick(touch(res.rm, hurt));
      if (res.over === 'r') yield 0.3;
    };
    // You hit it. Loud, too hard, and once more when it is no longer needed; and it straightens itself and thanks you
    function* ugly(m, hurt, pw) {
      var e = away(), x, d = turns % 2; st.top = 'p'; k.col(21); k.cam.fast = 9; k.cam.zf = 1.35;
      if (m === 'G') {                                   // its cut comes as slowly as a hand offered; you knock it away
        k.play(P, 'guard', 0.12, 0, 1); k.cut(V, 'strike', 0.34); k.go(V, P.x + e * 38, 0.34, k.eIO); k.sfx('whoosh_s', 0.6, 0.35); yield 0.32; k.play(P, 'parry', 0.1); k.tink(null, 14, 1.2); k.sfx('parry', 0.7); yield 0.12; k.cut(P, d ? 'slash2' : 'strike', 0.07);
      } else if (m === 'F') {                            // you act as if, and it lets itself be taken in
        k.play(P, 'feint', 0.24, 0, 3); k.go(P, V.x - e * 44, 0.24, k.eIO); k.sfx('whoosh_f', 0.9); yield 0.2; k.play(V, 'guard', 0.1, 0, 1); yield 0.1; k.cut(P, 'thrust', 0.08);
      } else { k.play(P, 'dash', 0.1); P.trail = 0.2; k.sfx('dash', 0.7); k.go(P, V.x - e * 30, 0.14, k.eIn); yield 0.08; k.cut(P, d ? 'spin' : 'strike', 0.08); }
      k.go(P, V.x - e * 25, 0.08, k.eIn); yield 0.08;
      k.arc(P, d, 34, 1); if (pw > 1) k.impact(1, 1, 10, 21); hurt('r'); k.sfx('hit', 0.72); k.sfx('guard_break', 0.7, 0.7); thump(e, pw); V.white = 30; V.hurt = 0.1; k.play(V, 'stagger', 0.4, 0, 2); k.go(V, V.x + e * 22, 0.3, k.eOut); yield 0.17;
      k.cut(P, d ? 'strike' : 'slash2', 0.09); k.go(P, V.x - e * 24, 0.14, k.eIn); yield 0.12; k.arc(P, 1 - d, 34, 1); k.sfx('hit', 0.6); k.sfx('land', 0.5, 0.8); thump(e, pw * 1.2); V.white = 30; k.play(V, 'kneel', 0.2); k.go(V, V.x + e * 20, 0.34, k.eOut); V.skid = 0.3; if (k.hit.gash) k.hit.gash(V.x, e, 34); yield 0.5;
      k.play(P, 'idle', 0.2); k.cam.fast = 3; k.cam.zf = 1.15; k.play(V, 'rise', 0.5); k.sfx('step', 0.6, 0.4); yield 0.5; k.play(V, 'host10', 0.4); k.sfx('bow', 1, 0.5); yield 0.5;
    }
    // You were certain, so it is nothing: your blade stops at its cloth, and it wipes the place
    function* empty(m) {
      var e = away(); st.top = 'p'; k.cam.fast = 7; k.cam.zf = 1.4; k.play(V, 'idle', 0.1); k.play(P, 'dash', 0.1); k.sfx('dash', 0.7); k.go(P, V.x - e * 26, 0.16, k.eIn); yield 0.1; k.cut(P, m === 'F' ? 'thrust' : m === 'G' ? 'slash2' : 'strike', 0.08); yield 0.08;
      k.arc(P, 0, 30, 0); k.sfx('whoosh_f', 0.4, 0.7); k.puff(V.x, e * 10, false); yield 0.24; k.play(V, 'host10', 0.5); line(T('empty'), 9); yield 0.9; k.go(P, P.x - e * 40, 0.4, k.eIO); k.play(P, 'walk'); yield 0.42; k.play(P, 'idle', 0.1); yield 0.5;
    }
    // You do what it does, and so you have not believed it. It stops at once, opens both hands, and waits until you have looked
    function* doubt(m, hurt) {
      var e = away(), c = m === 'S' ? 'strike' : m === 'F' ? 'thrust' : 'guard'; st.top = 'p'; k.cam.fast = 6; k.cam.zf = 1.3; k.play(V, 'open10', 0.5); k.sfx('whoosh_f', 0.45, 0.5);
      if (m === 'G') k.play(P, 'guard', 0.2, 0, 1); else { k.cut(P, c, 0.2); k.go(P, V.x - e * 36, 0.2, k.eIn); k.sfx('whoosh_s', 0.9); } yield 0.22; k.hold(0.12); k.play(P, 'skid', 0.3); P.white = 20; hurt('p'); k.sfx('hunt_breath', 1, 0.8); line(T('checked'), 9); k.go(P, V.x - e * 60, 0.5, k.eOut); yield 0.6; k.play(P, 'idle', 0.2); S.rSigil = S.pSigil = 'gone'; k.cam.zf = 1.5; k.cam.fast = 2; yield 1.1;
    }
    // You let it hit you. A sleeve, a breath, two fingers' breadth of steel; and it holds you until you stand
    function* touch(m, hurt) {
      var e = away(); st.top = 'r'; k.cam.fast = 4; k.cam.zf = 1.4; k.play(P, 'guard', 0.2, 0, 0); k.go(V, P.x + e * 34, 0.5, k.eIO); k.cut(V, m === 'F' ? 'thrust' : m === 'G' ? 'slash2' : 'strike', 0.5); k.sfx('whoosh_f', 0.4, 0.5); yield 0.5;
      hurt('p'); P.white = 30; k.play(P, 'hit', 0.4, 0, 1); k.sfx('hunt_breath', 1, 1); k.sfx('paper', 0.6, 0.4); k.line(P.x + e * 16, -34, P.x - e * 18, -20, 1, 0.3, 23); k.go(P, P.x - e * 12, 0.5, k.eOut); yield 0.5; k.play(P, 'kneel', 0.3); k.play(V, 'host10', 0.5); k.sfx('bow', 0.9, 0.5); yield 0.7; k.play(P, 'rise', 0.4); yield 0.4; k.play(P, 'idle', 0.1);
    }

    // ---------------------------------------------------------------- the lie. It comes once
    function* fell(res, l, hurt) {
      var e = away(), dead = res.over === 'r'; quiet = true; o.music(null, 0.2); st.top = 'r'; k.cam.fast = 5; k.cam.zf = 1.5;
      if (l.how === 'caught') {
        k.play(P, 'guard', 0.1, 0, 1); k.cut(V, { S: 'strike', G: 'guard', F: 'thrust' }[res.rm], 0.3); k.sfx('whoosh_f', 0.4, 0.5); yield 0.3; k.ts(0.2); k.dark(0.6); yield 0.14; k.ts(1); k.dark(0);
        yield* st.quick(ugly(res.pm, function (s) { hurt(s); }, 2)); k.cam.zf = 1.5; k.play(V, 'kneel', 0.2); yield 0.7; k.play(V, 'rise', 1); yield 1; k.play(V, 'host10', 1); sfx('bow', { pitch: 0.7 }); yield 0.7;
        yield* told(T('caught')); return;
      }
      if (l.how === 'tied') {
        k.cut(V, 'strike', 0.24); k.cut(P, 'strike', 0.24); meet(40, 0.24); yield 0.24; k.tink(null, 6, 0.4); k.sfx('clang', 0.5, 0.4); k.play(P, 'lock'); k.play(V, 'lock'); yield 1; k.play(V, 'open10', 0.7); k.go(P, P.x - e * 24, 0.6, k.eOut); k.play(P, 'idle', 0.3); yield 0.8; yield* told(T('tied')); return;
      }
      // believed. Your answer goes through where it was; and what it had said with its body was not so
      k.play(P, 'dash', 0.1); k.sfx('dash', 0.7); k.go(P, V.x - e * 34, 0.14, k.eIn); yield 0.08; k.cut(P, { S: 'strike', G: 'guard', F: 'thrust' }[res.pm], 0.1); yield 0.08; k.sfx('hunt_silence', 1, 1); k.ts(0.12); k.dark(0.5); yield 0.07; k.ts(1);
      if (dead && R.Lie7End) { yield* kills(res.rm, true, hurt); return; }
      k.cut(V, { S: 'strike', G: 'pommel', F: 'thrust' }[res.rm], 0.7); k.go(V, P.x + e * 30, 0.7, k.eIO); yield 0.7; k.dark(0); hurt('p'); P.white = 40; k.sfx('whoosh_f', 0.35, 0.6); k.sfx('final_blow', 0.5, 0.35); k.line(P.x + e * 24, -40, P.x - e * 30, -12, 1, 0.6, 23); k.play(P, 'stagger', 0.7); k.go(P, P.x - e * 14, 0.8, k.eOut); yield 0.9; k.play(P, 'kneel', 0.6); yield 0.9;
      if (dead) { k.play(P, 'death', 1.2, 2); yield 1.2; }
      k.play(V, 'host10', 1.2); sfx('bow', { pitch: 0.7 }); yield 0.9; yield* told(T('believed'));
    }
    function* kills(m, lie, hurt) { var n = 0; k.dark(0); k.ts(1); S.rSigil = S.pSigil = 'gone'; line(null); quiet = true; o.music(null, 0.4); o.wide(true); yield* st.quick(R.Lie7End.play(o2(), m, { lie: lie, hurt: function () { if (!n++) hurt('p'); } })); if (!n) hurt('p'); }
    function o2() { var q = {}, i; for (i in o) q[i] = o[i]; q.st = st; q.kit = k; q.sfx = k.sfx; return q; }
    function* told(t) { t = lines(t); S.rSigil = S.pSigil = 'gone'; line([t[0]], 10, 0, true); yield* hush(1.6); if (t.length > 1) { line(t, 10, 0, true); yield* hush(2.6); } line(null); }

    // ---------------------------------------------------------------- between two exchanges: a step further out, or one back
    api.steps = function* (res) {
      var ev = res.events, x = has(ev, 'out'), n = x ? x.to - x.from : 0, e = away(), d = n < 0 ? -e : e, sec = 1, i;
      if (!x || res.over || has(ev, 'lie')) return;
      k.reset(); st.anchor = 0; line(null);
      if (!n) { place_.far = place_.to = x.to; return; }
      centre(); k.cam.fast = 4; k.cam.zf = 1; go_(x.to, sec);
      k.halt(P); k.halt(V); k.play(V, 'walk'); k.play(P, 'walk'); V.flip = d < 0; P.flip = d < 0; k.go(P, P.x + d * 44, sec, k.eLin); k.go(V, P.x + d * 44 + e * 60, sec, k.eLin);
      for (i = 0; i < 4; i++) { if (x.to < 8 || i & 1) k.sfx('step', 0.9 - i * 0.05, M.max(0.1, 0.6 - x.to * 0.05)); yield sec / 4; }      // out there its steps are not heard any more: only yours
      k.play(P, 'idle', 0.12); k.play(V, 'idle', 0.12); k.face(P); k.face(V); if (x.to >= 7 && x.from < 7) { quiet = true; o.music(null, 2.4); } else if (x.to < 7 && x.from >= 7) { quiet = false; o.music(S.form.music, 1.5); } yield 0.1;
    };
    function go_(to, sec) { place_.from = place_.far; place_.to = to; place_.t = 0; place_.T = sec; }
    // The dark goes on for ever, the painted world does not: the two are set back into its middle, and the room with them, so that nobody sees it
    function centre() { var m = 90 - (P.x + V.x) / 2; if (M.abs(m) < 40) return; m = M.round(m); k.halt(P); k.halt(V); P.x += m; P.px += m; V.x += m; V.px += m; k.cam.foc += m; place_.off += m; }

    api.clear = function () { S.infoLine = S.hint = S.stamp = S.glass = S.glow = null; if (S.slip) { S.slip.k = null; S.slip.life = 0; } };      // whatever else the seventh fight would say here

    // ---------------------------------------------------------------- it is over
    api.over = function* (win) {
      var v = view() || { told: true, how: 'tied', d: 0, right: 0 }, e = away(), d = v.d, q, l, i;
      if (AU()) AU().music(null, 0.6); o.wide(true); line(null); st.wild = null; k.reset(); st.anchor = 0; k.cam.fast = 2; k.cam.zf = 1.05;
      if (win) {                                         // it goes home. You are left standing where it has brought you
        k.face(P); k.face(V); k.play(V, 'host10', 0.8); yield 1.4; k.play(V, 'walk'); V.flip = e < 0; k.cam.hold = P.x + e * 20; k.go(V, V.x + e * 130, 2.8, k.eLin); for (i = 0; i < 6; i++) { k.sfx('step', 0.8, 0.4 - i * 0.06); yield 0.45; } V.hidden = true; k.go(V, V.x, 0.01); go_(10, 2.4); yield 0.9;
      } else { if (P.clip !== 'death') k.play(P, 'death', 0.01, 5); V.hidden = P.hidden = false; k.halt(V); V.y = 0; V.x = V.px = P.x + e * 66; k.play(V, 'idle'); k.face(V); k.cam.hold = P.x + e * 28; yield 0.9; k.play(V, 'host10', 1); yield 1.1; go_(10, 3); }
      q = R.Text.karma.oneLie.end(v.told, d, v.right ? 1 : 0); l = q.big.map(function (t, i) { return [t, i ? i > 1 ? 19 : 10 : 23]; }); if (q.small) l.push([q.small, 8]);
      end = { t: 0, l: l, n: 0, tap: false };
      for (i = 0; i < end.l.length; i++) { end.n = i + 1; sfx('tick_low', { pitch: 0.7 }); yield* hush(1.5); }
      end.tap = !!(R.Lie7 && R.Lie7.again); yield 0.3; S.tapped = false; yield function () { return S.tapped; }; S.tapped = false; end = null;
      if (R.Lie7 && R.Lie7.again) { R.Lie7.again(); yield function () { return false; }; }
    };
    function AU() { return R.Audio; }

    // ---------------------------------------------------------------- every frame
    api.update = function (dt) {
      var u; if (!on()) { if (OUT === place_) OUT = null; return; } OUT = place_;
      if (say_ && (say_.t += dt) > say_.sec) say_ = null; if (end) end.t += dt;
      if (place_.t < place_.T) { place_.t += dt; u = M.min(1, place_.t / place_.T); place_.far = place_.from + (place_.to - place_.from) * M.round(u * 14) / 14; }
      if (st.act === 10) st.rise = -34 + M.max(0, M.min(22, 146 - L.arenaH));      // a short picture (a small phone): the two stand lower in it, so that their heads are in it
      place_.mid = (P.x + V.x) / 2 || 90; if (V.hidden) place_.mid = P.x;
    };
    api.short = function () { return L.arenaH < 146; };
    api.heat = function () { return M.max(0, 0.5 - step() * 0.07); };
    api.ka = function (q) { q.step = 2; q.stage = 1; q.half = 0; q.trust = 0; q.found = q.lying = false; q.sign = null; q.signs = []; q.share = q.wound = q.shown = null; };
    // Under the health: ten lights. One goes out with every step it leads you
    api.strip = function (g, y) {
      var v = view(), i, x, c; g.fillStyle = hex(1); g.fillRect(0, y, 180, 13); if (!v) return y + 13;
      for (i = 0; i < v.max; i++) { x = 18 + i * 16; c = i >= v.step; g.fillStyle = hex(c ? B[4] : 4); g.fillRect(x, y + 6, 2, 5); g.fillStyle = hex(c ? 21 : 3); g.fillRect(x, y + 3, 2, 3); if (c) { g.fillStyle = hex(23); g.fillRect(x, y + 4, 1, 1); } if (i === v.step - 1) { g.fillStyle = hex(9); g.fillRect(x, y + 4 - (M.floor(S.clock * 6) & 1), 1, 1); } }
      return y + 13;
    };
    api.wins = function (m) { return S.tell ? m === LOSES_TO[S.tell] ? 'believe' : m === S.tell ? 'doubt' : 'let' : null; };
    // Between the picture and the buttons: what believing it would cost now, if this were the lie; and on the buttons what each of them means
    api.panel = function (g, wide) {
      var v = view(), y = L.bandY, i, m, w, x, t, c, U = (R.Lie7 && R.Lie7.TUNE) || {}, my = S.duel.p.hp;
      if (!v) return; if (!wide) { g.fillStyle = hex(1); g.fillRect(0, y + 1, 180, L.btnY - y - 1); }
      if (S.input && S.tell && !wide) {
        if (api.short()) { R.Font.draw(g, 'STANCE: ' + WORD[S.tell], 90, y + 4, { S: 19, G: 28, F: 30 }[S.tell], C2); y += 10; }
        if (v.sure) { R.Font.draw(g, T('sure'), 90, y + 12, 28, C2); }
        else if (api.short()) { R.Font.draw(g, T('cost', v.cost), 90, y + 8, v.kills ? 19 : 10, C2); if (v.kills) R.Font.draw(g, T('kills'), 90, y + 19, M.floor(S.clock * 3) & 1 ? 23 : 19, C2); }
        else {
          t = String(T('cost', v.cost)); c = v.kills ? 19 : 10; i = t.lastIndexOf(' '); R.Font.draw(g, t.slice(0, i), 90, y + 5, v.kills ? 19 : 9, C2); R.Font.draw(g, t.slice(i + 1), 90, y + 15, v.kills && M.floor(S.clock * 3) & 1 ? 23 : c, CB);
          if (v.kills) R.Font.draw(g, T('kills'), 90, y + 33, 19, C2);
        }
        for (i = 0; i < 3; i++) {
          m = MOVES[i]; w = api.wins(m); x = BX[m] + 28; t = T(w); c = w === 'believe' ? 21 : w === 'doubt' ? 28 : 8;
          g.fillStyle = hex(1); g.fillRect(BX[m] + 3, L.btnY + L.btnH - 13, 50, 10); R.Font.draw(g, t, x, L.btnY + L.btnH - 12 + (S.press === m ? 1 : 0), c, C2);
          t = w === 'believe' ? 'HIT ' + (v.sure ? 0 : U.HIT || 3) : '\u2665-' + (w === 'doubt' ? U.DOUBT || 2 : U.LET || 4); R.Font.draw(g, t, x, L.btnY - 10, w === 'believe' ? v.sure ? 8 : 21 : 19, C2);
        }
      } else if (say_ && !wide) words(g, y + 10);
    };
    function words(g, y) {
      var i, l = say_.l, s, h = 0; for (i = 0; i < l.length; i++) { s = say_.big && R.Font.width(l[i], 2) < 174 ? 2 : 1; R.Font.draw(g, l[i], 90, y + h, say_.col, s === 2 ? CB : C2); h += s === 2 ? 20 : 12; }
    }
    // Over the picture: only when it has the whole screen, and then up where nobody's head is
    api.draw = function (g, wide) {
      var i, y, h, q; if (!wide) return;
      if (say_) { y = 22; g.fillStyle = hex(1); g.fillRect(0, 0, 180, y + 46); g.fillStyle = hex(G[3]); g.fillRect(0, y + 46, 180, 1); words(g, y + 4); }
      if (end) {
        y = 44; if (place_.far < 5) { g.fillStyle = hex(1); g.fillRect(0, y - 8, 180, 64); }
        for (i = 0; i < end.n; i++) { q = end.l[i]; R.Font.draw(g, q[0], 90, y + i * 14, q[1], C2); }
        if (end.tap && M.floor(end.t * 2) & 1) R.Font.draw(g, T('again'), 90, y + 50, 21, C2);
      }
    };
    return api;
  }
  R.Lie7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
