// SHOW ME MY RIVAL 2.0 - the detailed fight: a room of 2.0 fought by the first game's stage (v2/show/scenes/_stage7.js), which builds shaded,
// live-clothed bodies anew for every picture. The rules, the bars and the texts stay the fight scene's; this file lends them the bodies and the place.
//
//   S = R.Classic.stage(sc, set)      set = a room's set, R.Classic.sets.<name>:
//       { arena: () => R.Art.xxxArena, who: 'smith', pwho: 'ash7', near: 78 (the distance they stand at), far: 104, walk: 'smithWalk', walkSpeed: 24, moves: [phrase...], rest(S, dt) }
//   *S.exchange(res, { hit })         plays one exchange of the shared rule; calls hit() once, at the contact
//   S.update(dt), S.draw(g)           the whole height of the screen, floor at S.floor
//   S.pose(who, name)                 'kneel', 'down', 'stand' ...: how a fight ends
//   S.live                            the place's own reactions (flare, jolt, heat); S.flare(v, sec), S.jolt(v)
//
//   R.Classic.add(set, cell, id, who, flags, fn)   cell S G F (that kind won) SS GG FF (the same from both). who: 'p' 'r' (who wins it) or 'x'.
//       flags: h heavy (4 or more), z only the last blow of a fight, l light only. fn* (c, A, L, d, S): A wins, L loses, d is the way from A to L (1 or -1); S.kit is the
//       first game's vocabulary (play, cut, go, hop, blow, settle, arc ...), S.st its stage. c.done must be made true by blow(c, ...) or c.fire().
(function (R) {
  'use strict';
  var C = R.Classic = { sets: {}, ON: true, seen: {}, tick: 0 }, st = null, own = {}, AR = { y: 0, h: 0 }, FLOOR = 196, LOW = 240, FL = [FLOOR, LOW], fl = FLOOR;

  C.set = function (name, q) { q.name = name; q.moves = (C.sets[name] && C.sets[name].moves) || q.moves || []; C.sets[name] = q; return q; };
  C.add = function (name, cell, id, who, flags, fn) { var s = C.sets[name] || (C.sets[name] = { name: name, moves: [] }); s.moves.push({ cell: cell, id: id, who: who, heavy: flags.indexOf('h') >= 0, last: flags.indexOf('z') >= 0, light: flags.indexOf('l') >= 0, fn: fn, used: -99 }); };
  C.ready = function (name) { var E = R.Engine, s = C.sets[name]; return !!(C.ON && s && s.arena && s.arena() && s.moves.length && E && E.W === 180 && R.Stage && R.Stage.create && R.Lens7 && R.Rig7 && R.Art && R.Art.anim(s.who, 'idle')); };

  // set.own: a stage of its own, for a room that brings phrases of its own or takes some away (the Nave)
  function base(name) {
    if (name) { if (!own[name]) own[name] = make(); return own[name]; }
    if (!st) st = make(); return st;
  }
  function make() {
    return R.Stage.create({ sfx: function (n, q) { try { R.Audio.sfx(n, q); } catch (e) { /* no sound is not a fault */ } }, getArena: function () { AR.y = 0; AR.h = R.Engine.H; return AR; }, getFloorY: function () { return fl; } });
  }
  function nothing() { /* the flat stage's word, not needed here */ }

  C.stage = function (sc, name) {
    var set = C.sets[name], s = base(set.own && name), k = s.kit, P = s.p, V = s.r, E = R.Engine, ar = set.arena(), mid = set.mid === undefined ? 90 : set.mid, tick = 0, idle = 0, plan = null;
    var S = { st: s, kit: k, P: P, V: V, set: set, classic: true, sides: !!sc.sides, floor: FLOOR, mid: mid,      // mid: where in the place the two of them stand; a room may move it (the Nave: the steps to the gate)
      live: ar.live || {}, busy: false, over: null, wound: nothing, setHand: nothing, hands: nothing, form: nothing, skip: nothing };
    var arena = {}, q; for (q in ar) arena[q] = ar[q]; arena.opts = { who: set.who, pwho: set.pwho, souls: 0, k: 0 }; arena.bold = function (y) { return (fl - 30) / (74 - y); }; arena.ghost = set.ghost || [28, 20]; s.lamp = set.lamp || null; s.tone = set.tone ? set.tone() : null; fl = FLOOR; if (set.act) s.setAct(set.act, set.actOpts); else s.setArena(arena); if (set.act) { P.who = R.Art.body7(set.pwho, 'player'); }
    P.hidden = V.hidden = false; P.y = V.y = 0; P.x = P.px = mid - (set.near || 78) / 2; V.x = V.px = mid + (set.near || 78) / 2; s.cam.foc = mid; s.cam.hold = null; s.cam.zf = 0; P.flip = false; V.flip = true; P.mt = P.md = V.mt = V.md = 0; k.play(P, 'idle'); k.play(V, 'idle');
    if (ar.prime) ar.prime(); s.breathe(true);

    S.flare = function (v, sec) { S.live.flare = Math.max(S.live.flare || 0, v); S.flareT = sec || 0.8; };
    S.jolt = function (v) { S.live.jolt = Math.max(S.live.jolt || 0, v); };
    S.where = function (who) { var a = who === 'he' ? V : P; return { x: a.x, y: fl + a.y - 30 }; };

    // between the blows nobody stands still: he paces, you give and take ground. plan: { t: how long until the next step }
    function rest(dt) {
      var gap, want, a, x, t, c;
      if (S.over) return;
      idle += dt; if (!plan) plan = { t: 0.5 + Math.random() * 0.6, n: 0 };
      if ((plan.t -= dt) > 0) return;
      plan.n++; gap = V.x - P.x; c = (V.x + P.x) / 2; want = plan.n & 1 ? (set.far || 100) : (set.near || 78);
      if (V.mt >= V.md && V.clip !== 'idle') k.play(V, 'idle', 0.2); if (P.mt >= P.md && P.clip !== 'idle') k.play(P, 'idle', 0.2);
      if (plan.n % 3 === 0) { a = P; x = P.x + (Math.abs(gap) - want) * (gap > 0 ? 1 : -1) * 0.6 + (S.mid - c) * 0.3; if (Math.abs(x - P.x) < 5) x += 7 * (gap > 0 ? -1 : 1); t = Math.abs(x - a.x) / 34; }
      else { a = V; x = P.x + (gap > 0 ? want : -want); if (Math.abs(x - V.x) < 5) x += 9 * (gap > 0 ? 1 : -1); t = Math.abs(x - a.x) / (set.walkSpeed || 26); }
      k.play(a, a === V ? set.walk || 'walk' : 'walk'); k.go(a, x, t, k.eLin); a.flip = a === V ? gap > 0 : gap < 0; plan.a = a; plan.end = t; plan.t = t + 0.02;
      plan.n2 = 1; S.pace = { a: a, t: t };
    }
    S.update = function (dt) {
      var u = sc.wideK || 0, l = S.live; q = sc.floors || FL; fl = q[0] + Math.round((q[1] - q[0]) * u * u * (3 - 2 * u)); S.floor = fl; s.update(dt);      // your hand slides away, the floor sinks, and there is air above for a leap
      if (l.flare > 0) l.flare = Math.max(0, l.flare - dt / (S.flareT || 0.8)); if (l.jolt > 0) l.jolt = Math.max(0, l.jolt - dt * 1.4);
      if (S.held && set.ground) set.ground(S, dt);      // one of them is held on the ground while you choose: the set keeps the two of them alive there
      else if (!S.busy) { if (S.pace && (S.pace.t -= dt) <= 0) { k.play(S.pace.a, 'idle', 0.24); S.pace = null; plan.t = 0.7 + Math.random() * 1.3; } if (!S.pace) rest(dt); if (set.rest) set.rest(S, dt); }
    };
    S.draw = function (g) { s.draw(g); };

    S.pick = function (cell, side, o) {
      if (set.once) {
        // Nothing twice on this stage while another phrase of the cell has not been seen on it; of those left, the one seen longest ago (C.seen: over all stages of the page). Weight only decides between equals
        var i, m, w, q, best = null, bw = -1e15, U = S.used || (S.used = {});
        for (i = 0; i < set.moves.length; i++) {
          m = set.moves[i]; if (m.cell !== cell || (m.who !== 'x' && m.who !== side) || (m.last && !o.last)) continue;
          q = cell + ':' + m.id; w = Math.random() * 2 - (U[q] || 0) * 1e8 + (C.seen[q] ? C.tick - C.seen[q] : 1e6); if (m.last) w += 1e10; if (m.heavy !== !!o.heavy) w -= m.heavy ? 2.5 : 1.2; if (m.light && o.heavy) w -= 4; if (o.id && m.id === o.id) w += 1e12;
          if (w > bw) { bw = w; best = m; }
        }
        if (best) { q = cell + ':' + best.id; U[q] = (U[q] || 0) + 1; C.seen[q] = ++C.tick; } return best;
      }
      i = m = w = 0; best = null; bw = -99;
      for (i = 0; i < set.moves.length; i++) {
        m = set.moves[i]; if (m.cell !== cell || (m.who !== 'x' && m.who !== side) || (m.last && !o.last && !S.finish)) continue;
        w = Math.random() + Math.min(3, (tick - m.used) * 0.5); if (m.last) w += 9; if (m.heavy !== !!o.heavy) w -= m.heavy ? 2.5 : 1.2; if (m.light && o.heavy) w -= 4; if (o.id || S.want) w += m.id === (o.id || S.want) ? 99 : 0;
        if (w > bw) { bw = w; best = m; }
      }
      if (set.own && set.phrases !== false && best && !best.last && !(o.id || S.want) && Math.random() < 0.3) return null;      // a room with phrases of its own on its stage still plays them now and then (phrases: false, never)
      if (S.want && best && best.id !== S.want) best = null;
      if (best) best.used = ++tick; return best;
    };
    // res: { p: 'S'|'G'|'F', r: ..., won: 'p'|'r'|null, w: how hard (1 to 12), dmg, last: this ends the fight }
    S.exchange = function* (res, x) {
      var same = res.p === res.r, side = res.won || 'x', cell = same ? res.p + res.r : res[res.won], heavy = res.w >= 4, m = S.pick(cell, side, { heavy: heavy, last: !!res.last, id: x && x.id }), hit = x && x.hit, done = false, n = 0;
      function once() { if (done) return; done = true; if (hit) hit(); }
      S.busy = true; S.pace = null; plan = null; s.breathe(false); k.halt(P); k.halt(V); S.last = cell + ':' + (m ? m.id : '-');
      var old = { pm: res.p, rm: res.r, winner: same ? 'clash' : res.won, clash: same, dmgP: res.won === 'r' ? Math.max(1, res.w * 0.5) : 0, dmgR: res.won === 'p' ? Math.max(1, res.w * 0.5) : 0, heavy: heavy, over: res.last ? res.won : null, events: [] };
      yield* s.exchange(old, { push: x && x.push, hit: once, last: !!res.last, heavy: heavy, fatal: !!res.last, scene: m ? { id: S.last, fn: function* (c, A, L, d) { c.fire = function () { if (!c.done) { c.done = true; once(); } }; if (same && res.won) { A = res.won === 'p' ? P : V; L = A === P ? V : P; d = L.x > A.x ? 1 : -1; } c.w = res.w; c.won = res.won; yield* m.fn(c, A, L, d, S); } } : undefined });
      once();
      if (res.last) { S.over = res.won; } else if (S.stay) S.stay = false; else yield* S.settle();      // stay: the phrase goes on in a scene of its own (the bare hands of the Hunt)
      S.busy = false; s.breathe(true);
    };
    // back to a distance from which the next blow can start, on their feet and by their own steps
    S.settle = function* () {
      var g = V.x - P.x, d = g >= 0 || S.sides ? 1 : -1, near = set.near || 78, m = S.moved ? S.mid : Math.max(S.mid - 30, Math.min(S.mid + 30, (P.x + V.x) / 2)), a = m - d * near / 2, b = m + d * near / 2, t = 0;
      [P, V].forEach(function (f) { if (f.down || f.clip === 'tumble' || f.clip === 'slam' || f.clip === 'launch' || f.clip === 'kneel') { k.play(f, 'rise'); t = Math.max(t, set.brisk ? 0.28 : 0.45); } });
      if (t) yield t;
      if (Math.abs(P.x - a) > 6) { k.play(P, Math.abs(P.x - a) > 30 ? 'dash' : 'walk', 0.1); P.flip = Math.abs(P.x - a) > 30 ? a < P.x : d < 0; k.go(P, a, Math.min(set.brisk ? 0.28 : 0.36, Math.abs(P.x - a) / (set.brisk ? 130 : 90)), k.eIO); }
      if (Math.abs(V.x - b) > 6) { k.play(V, set.walk || 'walk', 0.12); V.flip = d > 0; k.go(V, b, Math.min(set.brisk ? 0.32 : 0.5, Math.abs(V.x - b) / (set.brisk ? 120 : 70)), k.eIO); }
      t = 0; while ((P.mt < P.md || V.mt < V.md) && t++ < 70) { yield 0.016; if (P.mt >= P.md && P.clip !== 'idle') { P.flip = d < 0; k.play(P, 'idle', 0.14); } if (V.mt >= V.md && V.clip !== 'idle') { V.flip = d > 0; k.play(V, 'idle', 0.18); } }
      P.flip = d < 0; V.flip = d > 0; if (P.clip !== 'idle') k.play(P, 'idle', 0.18); if (V.clip !== 'idle') k.play(V, 'idle', 0.18);
    };
    S.pose = function (who, n) { var a = who === 'he' ? V : P; S.over = S.over || (a === V ? 'p' : 'r'); S.pace = null; if (n === 'down') { if (!a.down && a.clip !== 'slam' && a.clip !== 'death') k.play(a, 'death'); } else if (n === 'kneel') { if (!a.down && a.clip !== 'death' && a.clip !== 'kneel') k.play(a, 'kneel'); } else k.play(a, n === 'stand' ? 'idle' : n); };
    S.play = function () { return { sec: 0.6, cues: [{ name: 'hit', t: 0.3 }] }; };      // only for a room's own scene that asks the flat stage for a drawing
    S.skip = nothing;
    return S;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
