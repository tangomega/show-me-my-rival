// SHOW ME MY RIVAL - the pages (R.Pages, DOSSIER.md). At the fires after fights 1 to 5 the Rival lays out what it wrote about you:
// one habit a page, "when hit: Guard". You burn one, it keeps the others, and what it keeps it uses. On a turn a page is
// about, it plays the blow that beats your habit as often as the ink says. Do as it is written and the ink grows. Do the
// one thing that beats its answer while it gives it, and you lied on paper: the hit lands harder and the page is done.
// Pure: no DOM. All of it is public but the seal itself: page, ink, odds and stakes are on the screen before you choose.
//   run.book = { live: [page], shut: [page], n: { trigger: { S, G, F } }, lies, all: { S, G, F } }   page = { t, m, ink, from, seen, of, end, at }
//   duel.page = { t, m, a, b, ink }   the page this turn is about: m your habit, a its answer, b what beats the answer
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'];
  var IDS = ['open', 'hurt', 'hit', 'tie', 'S', 'G', 'F'];          // first turn, after a hit on you, after a hit of yours, after a clash, after your own Strike, Guard, Feint
  var TUNE = {
    ODDS: [0, 1 / 3, 1 / 2, 1],                                     // how often it answers the habit, by ink
    INK: 3, KEEP: 2, TABLE: 3, FRESH: 2,                            // most ink; pages it keeps; pages on the table; new ones at a fire
    SURE: 0.7, SURE_N: 4,                                           // a habit seen this often starts with two drops
    CARRY: 2                                                        // ink a page can bring into the next run
  };

  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function has(l, x) { return l.indexOf(x) >= 0; }
  function int(v, a, b, d) { return typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : d; }

  function sane(p) {
    if (!isObj(p) || !has(IDS, p.t) || !isMove(p.m)) return null;
    return { t: p.t, m: p.m, ink: int(p.ink, 1, TUNE.INK, 1), from: int(p.from, 0, 7, 0), seen: int(p.seen, 0, 999, 0), of: int(p.of, 0, 999, 0), end: p.end === 'lie' || p.end === 'wrong' || p.end === 'burnt' ? p.end : null, at: int(p.at, 0, 7, 0) };
  }
  function counts() { var o = {}; IDS.forEach(function (t) { o[t] = { S: 0, G: 0, F: 0 }; }); return o; }
  function three(o) { var r = {}; MOVES.forEach(function (m) { r[m] = isObj(o) ? int(o[m], 0, 1e6, 0) : 0; }); return r; }      // how often each move was made
  // The book of a run, repaired in place (a run from an older build has none).
  function of(run) {
    var b = run.book, n;
    if (!isObj(b)) b = run.book = {};
    b.live = (Array.isArray(b.live) ? b.live : []).map(sane).filter(function (p, i, l) { return p && !p.end && !l.some(function (q, j) { return q && j < i && q.t === p.t; }); }).slice(0, TUNE.TABLE);
    b.shut = (Array.isArray(b.shut) ? b.shut : []).map(sane).filter(function (p) { return p && p.end; }).slice(-24);
    n = counts();
    IDS.forEach(function (t) { MOVES.forEach(function (m) { n[t][m] = isObj(b.n) && isObj(b.n[t]) ? int(b.n[t][m], 0, 999, 0) : 0; }); });
    b.n = n; b.lies = int(b.lies, 0, 999, 0); b.all = three(b.all);
    return b;
  }
  // What it remembers beyond a run: one page, and how often you have fooled it.
  function memo(meta) {
    var m = isObj(meta.book) ? meta.book : (meta.book = {});
    m.carry = sane(m.carry); if (m.carry && m.carry.end) m.carry = null;
    m.lies = int(m.lies, 0, 1e6, 0); m.burnt = int(m.burnt, 0, 1e6, 0); m.all = three(m.all);
    return m;
  }
  function begin(run, meta, first) {
    var c = memo(meta).carry, b = of(run);
    if (c && !first) { c.ink = Math.min(TUNE.CARRY, c.ink); c.from = 0; b.live.push(c); }
    meta.book.carry = null;
  }
  // The run is over: the page with the most ink goes along.
  function finish(run, meta) {
    var b = of(run), m = memo(meta), p = b.live.slice().sort(function (x, y) { return y.ink - x.ink; })[0];
    m.carry = p ? sane(p) : null;
  }

  // ---------------------------------------------------------------- a turn
  // Which triggers this turn meets, from what both have done in this fight.
  function now(duel) {
    var pm = duel.p.moves, r = duel.p.results, last = r[r.length - 1];
    if (!pm.length) return ['open'];
    return [last === 'L' ? 'hurt' : last === 'W' ? 'hit' : 'tie', pm[pm.length - 1]];
  }
  // Turns that already have a rule about what it plays: there the book stays shut.
  function asleep(duel) {
    var t = duel.trial, T = R.Trials;
    if (duel.n > 6 || duel.altar || !t || t.lesson) return true;
    if (t.art && t.art.left === 1) return true;                      // the heavy blow is about to fall: one thing at a time
    if (t.id === 'leak' || t.id === 'wake' || T.flurryDue(duel) || T.bigWind(duel) || T.view(duel).hides) return true;
    return t.id === 'moon' && t.eyes > 0;
  }
  // Open the page this turn is about, or none. Before the payoff and the seal, once a turn.
  function turn(run, duel) {
    duel.page = null;
    if (asleep(duel)) return null;
    var T = now(duel), lp = R.Combat.legal(duel, 'p'), lr = R.Combat.legal(duel, 'r'), best = null;
    if (lp.length < 3 || lr.length < 3) return null;
    of(run).live.forEach(function (p) { if (has(T, p.t) && (!best || p.ink > best.ink)) best = p; });
    if (best) duel.page = { t: best.t, m: best.m, a: R.LOSES_TO[best.m], b: R.LOSES_TO[R.LOSES_TO[best.m]], ink: best.ink };
    return duel.page;
  }
  // After its own mind is made up (R.Trials.seal): as often as the ink says it answers the page instead, and otherwise it does not.
  // Whether its stance is true stays as it was.
  function seal(duel, sealed, rng) {
    var p = duel.page, o, w;
    if (!p) return sealed;
    o = rng.next() < TUNE.ODDS[p.ink];
    if (o) sealed.move = p.a;
    else if (sealed.move === p.a) { w = MOVES.filter(function (m) { return m !== p.a; }); sealed.move = rng.pick(w); }
    if (sealed.tell) sealed.tell = sealed.honest ? sealed.move : rng.pick(MOVES.filter(function (m) { return m !== sealed.move; }));
    return sealed;
  }
  // What the ink adds to a hit: only when its answer meets the habit, or what beats the answer.
  function bonus(duel, w, pm, rm) {
    var p = duel.page;
    return p && rm === p.a && pm === (w === 'r' ? p.m : p.b) ? p.ink : 0;
  }
  // The odds of its three moves for whoever reads the page and nothing else.
  function odds(duel) {
    var p = duel.page, o = {};
    if (!p) return null;
    MOVES.forEach(function (m) { o[m] = m === p.a ? TUNE.ODDS[p.ink] : (1 - TUNE.ODDS[p.ink]) / 2; });
    return o;
  }

  // After the exchange (R.Run.record, which has the moves of this turn in duel already): count, and settle the open page.
  // Returns { how: 'lie' | 'fed' | 'doubt' | 'wrong', page, ink } or null.
  function note(run, meta, res) {
    var d = run.duel, b, pm, r, k, t, q, p, i, how = null;
    if (!d || d.n > 6 || !res || !res.pm) return null;
    b = of(run); q = d.page; d.page = null;
    if (d.trial && !d.trial.lesson && res.beat === undefined) {
      pm = d.p.moves; r = d.p.results; k = pm.length - 2;                  // the turn before this one
      t = k < 0 ? ['open'] : [r[k] === 'L' ? 'hurt' : r[k] === 'W' ? 'hit' : 'tie', pm[k]];
      t.forEach(function (x) { b.n[x][res.pm]++; });
      b.all[res.pm]++; if (meta) memo(meta).all[res.pm]++;
    }
    if (!q) return null;
    for (i = 0; i < b.live.length; i++) if (b.live[i].t === q.t) p = b.live[i];
    if (!p) return null;
    p.of++;
    if (res.pm === p.m) { p.seen++; p.ink = Math.min(TUNE.INK, p.ink + 1); how = 'fed'; }
    else if (res.rm === q.a && res.pm === q.b) { how = 'lie'; b.lies++; if (meta) memo(meta).lies++; close(b, p, 'lie', d.n); }
    else if (--p.ink < 1) { p.ink = 1; how = 'wrong'; close(b, p, 'wrong', d.n); }
    else how = 'doubt';
    return { how: how, page: p, ink: q.ink };
  }
  function close(b, p, end, n) { b.live = b.live.filter(function (x) { return x !== p; }); p.end = end; p.at = n; b.shut.push(p); forgetCount(b, p.t); }
  function forgetCount(b, t) { b.n[t] = { S: 0, G: 0, F: 0 }; }

  // ---------------------------------------------------------------- the fire
  // The pages on the table after fight n: those it still keeps and what is new, up to three. Null when there is nothing to choose from.
  function table(run, n, rng) {
    var b = of(run), l, out = b.live.slice(0, TUNE.KEEP);
    if (n > 5) return null;
    l = fresh(b, n, rng, out, Math.min(TUNE.FRESH, TUNE.TABLE - out.length));
    if (!l.length || out.length + l.length < 2) { b.live = out.concat(l); return null; }      // nothing to weigh: what there is, it keeps
    return out.concat(l);
  }
  // A fire where nothing burns: it fills what is missing by itself. How many it wrote.
  function write(run, n, rng) {
    var b = of(run), l = n > 5 ? [] : fresh(b, n, rng, b.live, TUNE.KEEP - b.live.length);
    b.live = b.live.concat(l);
    return l.length;
  }
  // Up to `room` new pages about what is not in `out` yet, the clearest habits first.
  function fresh(b, n, rng, out, room) {
    var l = [];
    IDS.forEach(function (t) {
      if (out.some(function (p) { return p.t === t; })) return;
      var c = b.n[t], all = c.S + c.G + c.F, m = MOVES.slice().sort(function (x, y) { return c[y] - c[x] || MOVES.indexOf(x) - MOVES.indexOf(y); })[0];
      if (all < (t === 'open' ? 1 : 2) || c[m] / all <= 0.4) return;
      l.push({ p: { t: t, m: m, ink: c[m] / all >= TUNE.SURE && all >= TUNE.SURE_N ? 2 : 1, from: n, seen: c[m], of: all, end: null, at: 0 }, w: c[m] / all * Math.min(1, (all + 1) / 5) + rng.next() * 0.25 });
    });
    l.sort(function (x, y) { return y.w - x.w; });
    return l.slice(0, Math.max(0, room)).map(function (x) { return x.p; });
  }
  // Page i of the table goes into the fire, the others stay in the book.
  function burn(run, meta, i) {
    var o = run.offer, b = of(run), p;
    if (run.stage !== 'bonfire' || !o || !Array.isArray(o.pages) || !o.pages[i]) return null;
    p = sane(o.pages[i]);
    b.live = o.pages.filter(function (x, j) { return j !== i; }).map(sane);
    p.end = 'burnt'; p.at = run.duelN; b.shut.push(p); forgetCount(b, p.t);
    if (meta) memo(meta).burnt++;
    o.pages = null; o.burnt = p;
    return p;
  }
  function saneTable(l) { return Array.isArray(l) && l.length >= 2 && l.length <= TUNE.TABLE && l.every(function (p) { return !!sane(p); }) ? l.map(sane) : null; }

  R.Pages = { IDS: IDS, TUNE: TUNE, of: of, memo: memo, begin: begin, finish: finish, now: now, asleep: asleep, turn: turn, seal: seal, bonus: bonus, odds: odds, note: note, table: table, write: write, burn: burn, saneTable: saneTable };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
