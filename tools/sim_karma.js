// SHOW ME MY RIVAL - balance of the seventh fight by its six endings (KARMA.md), for bots made for the pure routes.
//   node tools/sim_karma.js [--runs 600] [--ends SSSSSS,GGGGGG,FFFFFF,SGFSGF] [--skill good,plain,first] [--hp 24] [--no-boons] [--trace]
// Every run gets its six endings and drafts at every fire, then fights the seventh. The bots see only what the screen shows:
// the stance, the signs, their own word and what each move would do (R.Altar.forecast). good: weighs all of it; plain: weighs it,
// now and then a blunder; first: someone who has not understood the route's rule yet.
'use strict';
const path = require('path');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/knot7', 'game/echo7', 'game/heave7', 'game/shape7', 'game/run'].forEach(f => require(path.join(__dirname, '..', 'src', f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, A = R.Altar, K = R.Karma, RUN = R.Run, M = R.MOVES, LOSES = R.LOSES_TO;
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, flag = n => process.argv.indexOf('--' + n) >= 0;
// --set TRUST=0,8,9,10,12 --set RAGE=2: another number for one of R.Karma.TUNE's.
if (process.env.HUNT) Object.assign(R.Hunt7.TUNE, JSON.parse(process.env.HUNT));
process.argv.forEach((x, i, l) => { if (l[i - 1] === '--set') { const [k, v] = x.split('='), o = k.indexOf('.') > 0 ? [K.TUNE[k.split('.')[0]], k.split('.')[1]] : [K.TUNE, k]; if (o[0][o[1]] === undefined) throw Error('no ' + k); o[0][o[1]] = v.indexOf(',') < 0 ? +v : v.split(',').map(Number); } });
if (process.env.RED) Object.assign(R.Red7.TUNE, JSON.parse(process.env.RED));
const SAME = arg('same', null);          // --same S: the merciful bot always gives this word
const BLUNDER = { good: 0.02, plain: 0.12, first: 0.12 };

// A run that has won six fights with these endings, one card taken at every fire.
function arrive(ends, seed, hp) {
  const meta = RUN.defaultMeta(), rng = R.RNG.create(seed * 31 + 7), run = RUN.create(meta, { seed, now: 1 });
  RUN.UNLOCKS.forEach(u => { meta.unlocked[u.id] = true; });
  for (let n = 1; n <= 6; n++) {
    RUN.startDuel(run); run.duel.over = 'p'; run.duel.trial.way = rng.chance(0.4) ? R.Trials.byId[run.duel.trial.id].ways[0] : 'blood';
    run.seg.kill = ends[n - 1]; RUN.endDuel(run, meta, 'p', null);
    if (run.offer) { if (run.offer.doors) RUN.takeDoor(run, rng.pick(run.offer.doors)); let g = 0; while (run.offer && run.stage === 'bonfire' && g++ < 3) RUN.pick(run, flag('no-boons') ? null : rng.pick(run.offer.choices), meta); }
  }
  run.pHp = Math.min(run.pMaxHp, hp + rng.int(5) - 2);
  if (flag('hunt')) run.hunt7 = true;                    // hunt7.js: all five stages
  RUN.startDuel(run);
  return { run, meta, rng };
}
// What the screen lets you believe about his move: { S, G, F }.
function odds(d, tell, shown, mem, first) {
  const legal = C.legal(d, 'r'), p = { S: 0, G: 0, F: 0 }, s = A.soul(d);
  let h = !shown ? null : mem.h;
  if (s && s.hunt && !first) {                                                             // the hunt: how often the stance is true, or what the shadow rules out and what he has seen you do
    const v = s.hunt, l = legal.filter(m => m !== v.no); if (!v.near && !v.forced) { l.forEach(m => { p[m] = m === tell ? v.truth : (1 - v.truth) / (l.length - 1); }); return p; }
    const x = v.likely; l.forEach(m => { p[m] = !x ? 1 / l.length : m === x ? v.often : (1 - v.often) / (l.length - 1); }); return p;
  }
  if (s && s.echo && !first) { h = s.echo === 'L' ? 1 : s.echo === 'W' ? 0 : 0.35; if (!h) { const x = LOSES[tell]; p[x] = 0.4; p[LOSES[x]] = 0.6; legal.indexOf(x) < 0 && (p[x] = 0); legal.indexOf(LOSES[x]) < 0 && (p[LOSES[x]] = 0); return p; } }
  else if (s && s.count && !first) h = s.count.length > 2 || !s.count.length ? 1 / 3 : s.count.indexOf(true) >= 0 ? 0 : s.count.length === 2 ? 1 : 0.5;
  else if (s && s.code && !first) {                                                       // a sign for each blow, and after the turn for one he does not play
    h = 0.33; const c = s.signs[0] && s.code[s.signs[0]];
    if (c) { legal.forEach(m => { p[m] = s.half ? (m === c ? 0 : m === tell ? 0.4 : 0.6) : m === c ? 1 : 0; }); const n = p.S + p.G + p.F; if (n) { M.forEach(m => { p[m] /= n; }); return p; } }
  } else if (s && s.k === 'F' && !first) {
    const T = K.TUNE, sh = T.SHOWS[d.altar.stage], dc = T.DECOY, on = k => s.signs.indexOf(k) >= 0;
    if (mem.set !== s.all.join()) { mem.set = s.all.join(); mem.past = []; }
    if (s.flip) {                                                                      // the other way round: a sign that is left means the truth
      const open = s.all.filter(k => s.out.indexOf(k) < 0), n = open.filter(on).length; h = open.length === 1 ? (n ? 1 : 0.08) : 0.1 + 0.6 * n / open.length;
    } else if (mem.exact) {                                                                  // everything the signs have said so far, weighed
      let lie = 0, truth = 0;
      for (const k of s.all) {
        let w = 1; mem.past.forEach(q => { const o = q.signs.indexOf(k) >= 0; w *= q.honest ? (o ? 0 : 1 / dc) : o ? sh / dc : (1 - sh) / (1 - dc); });
        const others = s.all.reduce((v, x) => x === k ? v : v * (on(x) ? dc / (1 - dc) : (1 - dc) / dc), 1);
        lie += w * others * (on(k) ? sh : 1 - sh); truth += w * (on(k) ? 0 : 1);
      }
      h = truth / (lie + truth);
    } else {                                                                          // the crossed-out ones aside: more signs, more of a lie
      const open = s.all.filter(k => s.out.indexOf(k) < 0), n = open.filter(on).length;
      h = open.length === 1 ? (n ? 0 : 0.8) : 0.75 - 0.6 * n / open.length;
    }
  }
  legal.forEach(m => { p[m] = h === null ? 1 / legal.length : legal.length === 1 ? 1 : m === tell ? h : (1 - h) / (legal.length - (legal.indexOf(tell) >= 0 ? 1 : 0)); });
  return p;
}
function value(d, f) { return (f.dead ? -60 : 0) + (f.over === 'p' ? 40 : 0) + f.r - f.p * (d.p.hp <= 8 ? 1.5 : 1.1); }
function choose(d, tell, p, rng, noisy) {
  const l = C.legal(d, 'p'); let best = l[0], top = -1e9;
  for (const m of l) { let v = rng.next() * noisy; M.forEach(r => { if (p[r] > 0) v += p[r] * value(d, A.forecast(d, tell, m, r)); }); if (v > top) { top = v; best = m; } }
  return best;
}
// The hunt (hunt7.js), solved: how likely he who reads everything and never slips wins the whole fight from here, by { stage, gap, hp, his hp, x, y }. x: the Strikes he remembers;
// y: what else the stage counts: 3 the road, 4 the turns without a Strike, 5 the steps of your own figure. Cards aside. KICK: how often a player kicks out of the pin of stage 4 in time.
// Its choice is what "best" means below. Every loss is a step down in health and every wound in his, so one health after the other can be settled.
const KICK = +arg('kick', 0.8), HP = 40, HS = Math.max.apply(null, R.Hunt7.TUNE.BODY), NX = R.Hunt7.TUNE.BORN + 1, NY = 4, NG = R.Hunt7.TUNE.MAX + 1;
let solved = null;
function solve() {
  const H = R.Hunt7.TUNE, V = [1, 2, 3, 4, 5, 6].map(() => new Float64Array(NG * (HP + 1) * (HS + 1) * NX * NY)); V.unshift(null);
  const ix = (g, p, r, x, y) => (((p * (HS + 1) + r) * NG + g) * NX + x) * NY + y, begin = (st, p, x) => st > 5 ? 1 : V[st][ix(H.START[st], Math.max(p, H.REST[st]), H.BODY[st], st === 2 ? H.BORN : x, st === 3 ? H.MAX - H.LEAST : st === 5 ? H.BEHIND - 1 : 0)];
  const at = [0, 1, 2, 3, 4, 5].map(k => H.BODY[k] * K.TUNE.TURN);
  const next = (st, g, p, r, x, y, m, z) => {                                             // what is worth what after this exchange
    const half = r <= at[st], w = m === z ? 0 : R.BEATS[m] === z ? 1 : -1, nr = g <= H.NEAR, gets = w > 0 && m !== 'S', step = Math.max(st < 5 && g >= H.MAX ? H.LONG : 1, half && st === 1 ? H.RUN : 1), max = st === 3 ? y + H.LEAST : st === 2 && half ? H.WALL : H.MAX, hit = w > 0 && m === 'S' && (st < 5 || nr);
    let q, dead = false; if (st > 1) x = gets ? Math.max(0, x - H.FADE) : w > 0 ? Math.min(H.BORN, x + 1) : x;
    if (st === 5) {
      const own = y + 1, to = w > 0 && m === 'G' ? Math.min(H.OWN, own + H.BACK) : Math.max(w > 0 ? 1 : 0, own - 1); dead = !to || half && w < 0 && nr; y = (to || H.LATER) - 1;
      q = w > 0 && m === 'S' ? nr ? H.LOOSE : Math.max(0, g - H.CLOSE) : w > 0 && m === 'F' && !nr ? g - 1 : g;
    } else {
      q = gets ? m === 'F' ? max : Math.min(max, g + H.AWAY) : Math.max(0, g - step); if (w < 0 ? nr : !w && g === 0) { dead = true; q = Math.min(H.AFTER, max); } else if (w < 0 && m === 'S') q = 0;
      if (st === 4) { y = m === 'S' ? 0 : Math.min(H.PULLS[0], y + 1); if (due(4, r, y)) q = Math.min(q, H.NEAR); }
      if (st === 3 && y > 0 && (hit || half && w < 0 && m === 'S')) { y--; q = Math.min(q, y + H.LEAST); }
    }
    if (dead && st === 4) { if (p <= 1) return 0; p = Math.max(1, p - H.BEATING[4]); return KICK * V[4][ix(q, p, r, x, y)] + (1 - KICK) * (p > H.PIN ? V[4][ix(q, p - H.PIN, r, x, y)] : 0); }
    if (!dead && !w && st < 5 && g === H.NEAR) { p -= H.GRAZE; if (p <= 0) return 0; }
    if (dead || w < 0) { p -= dead ? H.BEATING[st] : H.BLADE; if (p <= 0) return 0; }
    if (!hit) return V[st][ix(q, p, r, x, y)];
    let s = r - H.HIT[nr ? 1 : 0]; if (!half && s <= 0) s = 1; if (s <= 0) return begin(st + 1, p, x);
    if (st === 4 && s <= at[4] && due(4, s, y)) q = Math.min(q, H.NEAR);
    return V[st][ix(!half && s <= at[st] && st === 2 ? Math.min(q, H.WALL) : q, p, s, x, y)];
  };
  const due = (st, r, y) => st === 4 && y >= H.PULLS[r <= at[4] ? 1 : 0];
  const cases = (st, g, r, x, y) => {                                                   // what the screen can say: { p: his moves, l: yours, w: how often }
    const q = st > 1 ? H.WARY[x] : 1 / 3, some = f => { const p = {}; M.forEach(m => { p[m] = f(m); }); return p; };
    if (due(st, r, y)) return [{ w: 1, l: ['S'], p: some(m => m === 'G' ? q : (1 - q) / 2) }];
    if (g > H.NEAR) return M.map(t => { const h = H[st === 5 ? 'TRUE_5' : 'TRUE'][g]; return { w: t === 'G' ? q : (1 - q) / 2, l: M, p: some(m => m === t ? h : (1 - h) / 2) }; });
    const nos = st > 1 && x >= H.SURE ? ['S', 'F'] : M; return nos.map(no => { const h = R.Hunt7.start(st, 0, null, x); h.gap = g; h.no = no; h.struck = x; const v = R.Hunt7.view({ altar: { hunt: h }, p: { status: { sealed: {} } } }); return { w: 1 / nos.length, l: M, p: some(m => m === no ? 0 : m === v.likely ? v.often : 1 - v.often) }; });
  };
  for (let st = 5; st >= 1; st--) { const X = st === 1 ? 1 : NX, Y = st === 3 ? H.MAX - H.LEAST + 1 : st === 5 ? H.OWN : st === 4 ? H.PULLS[0] + 1 : 1, mem = {};
    for (let p = 1; p <= HP; p++) for (let r = 1; r <= H.BODY[st]; r++) for (let n = 0, d = 1; n < 300 && d > 1e-4; n++) { d = 0;
      for (let y = 0; y < Y; y++) for (let g = 0; g <= (st === 3 ? y + H.LEAST : H.MAX); g++) for (let x = 0; x < X; x++) {
        const k = g + ' ' + x + ' ' + y + (r <= at[st]), l = mem[k] || (mem[k] = cases(st, g, r, x, y)); let v = 0;
        for (const o of l) { let b = 0; for (const m of o.l) { let q = 0; for (const z of M) if (o.p[z]) q += o.p[z] * next(st, g, p, r, x, y, m, z); if (q > b) b = q; } v += b * o.w; }
        const i = ix(g, p, r, x, y); d = Math.max(d, Math.abs(v - V[st][i])); V[st][i] = v;
      } } }
  return { V, next, begin };
}
function best7(d, p, l) {
  solved = solved || solve(); const h = d.altar.hunt, st = h.stage, r = Math.min(HS, d.r.hp), hp = Math.min(HP, d.p.hp), x = h.struck, y = st === 3 ? h.max - R.Hunt7.TUNE.LEAST : st === 4 ? h.idle : st === 5 ? h.own - 1 : 0; let b = l[0], top = -1;
  for (const m of l) { let v = 0; M.forEach(z => { if (p[z]) v += p[z] * solved.next(st, h.gap, hp, r, st === 1 ? 0 : x, y, m, z); }); if (v > top + 1e-9) { top = v; b = m; } } return b;
}
// Who knows only one thing. safe: never a move that can lose, else what answers the stance; striker: a Strike whenever he may; runner: gets away whenever he can; fighter: only Strikes, but not into a Guard he sees; rand: anything
function simple7(skill, d, tell, p, l, rng) {
  const has = m => l.indexOf(m) >= 0, win = m => p[R.BEATS[m]] || 0, lose = m => p[LOSES[m]] || 0, by = f => l.slice().sort((a, b) => f(b) - f(a))[0];
  // Three like the people who have played it. masher: a Strike, unless it cannot win. careful: far away what answers the stance, close by the cheapest button, then the likeliest. reader: the best
  // odds by all that the screen says; what a turn can cost counts against it, and a little more than nothing for a hit
  const f = m => M.map(r => p[r] > 0 ? { p: p[r], f: A.forecast(d, tell, m, r) } : null).filter(Boolean), bill = m => f(m).reduce((v, q) => v + q.p * (q.f.p + q.f.bled), 0);
  if (skill === 'masher') return has('S') && win('S') > 0 ? 'S' : by(win);
  if (skill === 'careful') { const v = A.soul(d).hunt; if (!v.near && !v.forced) return by(win); return by(m => win(m) - Math.max.apply(null, f(m).map(q => q.f.p + q.f.bled))); }
  if (skill === 'reader') return by(m => win(m) * (R.Hunt7.hit(d.altar.hunt, m) ? 6 : 4) - bill(m));
  if (skill === 'striker') return has('S') ? 'S' : by(win);
  if (skill === 'safe') return by(m => win(m) - 9 * (R.Hunt7.near(d.altar.hunt) ? lose(m) : 0));
  if (skill === 'odds') return by(win);
  if (skill === 'runner') return by(m => win(m) * (m === 'S' ? 0.4 : 1));
  if (skill === 'fighter') return has('S') && win('S') >= 0.3 && lose('S') < 0.5 ? 'S' : by(win);
  return rng.pick(l);
}
const BEST = { by: [0, 1, 2, 3, 4, 5].map(() => ({ S: 0, G: 0, F: 0, same: 0, forced: 0 })), caught: [0, 0, 0, 0, 0, 0, 0] };      // by stage: the best button, how often it was also the likeliest to win, forced turns
// The merciful route: a word first, then keep it, unless it would kill one of you.
function word(d, rng, first) {
  if (d.altar.guess) return rng.pick(C.legal(d, 'p'));      // which stance hardly matters: what you do with it does
  const s = A.soul(d), l = C.legal(d, 'p');
  if (SAME === 'ROT') { const k = M[(M.indexOf(d.altar.said) + 1) % 3]; return l.indexOf(k) >= 0 ? k : l[0]; }      // always the same order
  if (SAME) return l.indexOf(SAME) >= 0 ? SAME : l[0];
  if (first) return rng.pick(l);
  let best = l[0], top = -1e9;
  if (s.bleeds && d.r.hp <= 3 && l.indexOf('G') >= 0) return 'G';
  for (const m of l) { const b = s.belief[m], f = A.forecast(d, null, m, LOSES[m]), g = A.forecast(d, null, m, m), v = b * (value(d, f) + 4) + (1 - b) * (value(d, g) + 2) - (m === s.said ? 2.5 : 0) + rng.next() * 0.5; if (v > top) { top = v; best = m; } }
  return best;
}
function keep(d, tell, w, rng, first) { if (d.altar.frail === 1) return C.legal(d, 'p').filter(m => m !== w)[0] || w; 
  const T = K.TUNE, l = C.legal(d, 'p'), f = {}, st = d.altar.stage; let r = tell;
  l.forEach(m => { f[m] = A.forecast(d, null, m, r); });
  const danger = m => f[m].dead || (f[m].over === 'p' && !(d.altar.trust + 2 >= d.altar.need) && f[m].r >= d.r.hp);
  if (first && rng.chance(0.25)) return rng.pick(l);
  if (d.altar.tempt && d.altar.trust <= 6 && d.p.hp <= 10) { const s = l.filter(m => m !== w && !danger(m) && !(f[m].r > 0)); if (s.length) return s[0]; }
  if (st === T.BLEEDS && f[w].r > 0 && w !== 'G' && d.r.hp - f[w].r <= 2) { const s = l.filter(m => !(f[m].r > 0) && !danger(m)); if (s.length) return s[0]; }
  if (!danger(w)) return w;
  const safe = l.filter(m => !danger(m) && !(f[m].r > 0)); if (safe.length) return safe[0];
  return l.filter(m => !danger(m))[0] || w;
}
// The row of the ruthless (red7.js). What each choice would leave hanging, weighed one exchange ahead; whoever is under it wants out.
const ROW = R.Red7, rowOut = out => out.row || (out.row = { n: 0, by: { p: 0, r: 0 }, links: 0, fell: { p: 0, r: 0 }, sum: { p: 0, r: 0 }, asked: [], out: [], gave: 0, stop: 0, killed: 0, died: 0, flips: 0 });
function row(d, p, brain, cfg, rng, skill, out, trace) {
  const w = rowOut(out); w.n++; w.by[p.side]++; const hp0 = d.p.hp;
  const worth = (side, pot, last) => side === 'p' ? pot + (pot >= d.r.hp ? 12 : 0) : -(last ? pot + (pot >= d.p.hp ? 40 : 0) : pot * 0.75 + (Math.ceil(pot / 2) >= d.p.hp ? 40 : 0));
  while (ROW.of(d)) {
    const ctx = C.ctx(d), o = ROW.odds(d), x = ROW.seal(d, brain, { ctx, exploit: cfg.exploit, rng }), h = o.truth, lp = C.legal(d, 'p'), lr = C.legal(d, 'r');
    let pm = 'B', top = o.side === 'p' ? o.pot : -(o.out + (o.outDead ? 60 : 0));
    w.asked[p.n + p.side] = (w.asked[p.n + p.side] || 0) + 1;
    lp.forEach(m => { let v = 0; lr.forEach(q => { const u = q === x.tell ? h : (1 - h) / 2, z = m === q ? 0 : R.BEATS[m] === q ? 1 : -1; v += u * (z > 0 ? worth('p', o.win, o.last) + 1.3 * o.feed : z ? worth('r', o.lose, o.last) : worth(o.side, o.tie, o.last)); }); if (v > top) { top = v; pm = m; } });
    if (skill === 'first' || rng.chance(BLUNDER[skill])) pm = rng.pick(lp.concat(skill === 'first' ? ['B'] : []));
    if (skill === 'press') pm = LOSES[LOSES[x.tell]] && lp.indexOf(LOSES[x.tell]) >= 0 ? LOSES[x.tell] : lp[0];
    let f;
    if (trace) console.log('   row', JSON.stringify(ROW.of(d)), 'tell', x.tell, 'he', x.move, 'you', pm);
    if (pm === 'B') { w.out[p.n + p.side] = (w.out[p.n + p.side] || 0) + 1; f = ROW.out(d); if (f.gave) w.gave++; else w.stop++; }
    else { const r = ROW.play(d, pm, x.move); w.links++; if (r.side !== r.was) w.flips++; brain.observe(ctx, x.tell, pm, x.move, M); f = r.fall; }
    if (f) { w.fell[f.side]++; w.sum[f.side] += f.n; if (d.over === 'p') w.killed++; if (d.over === 'r') w.died++; }
  }
}
function fight(ends, seed, skill, hp, out, trace) {
  const { run, meta, rng } = arrive(ends, seed, hp), brain = R.Brain.create({}), first = skill === 'first', mem = { h: 0.5, past: [], exact: skill === 'good' };
  brain.beginRun({ days: 0 }); let guard = 0, honest = 1, seen = 2, last = null;
  for (;;) {
    let d = run.duel, t = 0; const st = out.st[run.phase]; st.n++; st.hp += d.p.hp;
    while (!d.over && guard++ < 600) {
      C.beginTurn(d); if (d.over) break;
      const ctx = C.ctx(d), lp = C.legal(d, 'p'), cfg = RUN.cfg(run, d); let w = null;
      if (d.altar.soul === 'G') { w = word(d, rng, first); A.give(d, w); }
      if (d.altar.guess) { w = word(d, rng, first); A.give(d, w); }
      const x = A.seal(d, brain, { ctx, payoff: C.payoff(d), legalR: C.legal(d, 'r'), legalP: lp, exploit: cfg.exploit, honestyBase: cfg.honesty, rng }), tell = x.shown ? x.tell : null;
      let pm;
      const kn = A.known(d), s7 = A.soul(d); mem.h = honest / seen;
      if (skill === 'good' && !s7 && x.shown) { const o = R.Forge.slipOdds(run, d), on = R.Forge.slip(run, d, d.turn, x) === R.Forge.slips(run).a, a = mem.h * (on ? o.truth : 1 - o.truth), b = (1 - mem.h) * (on ? o.lie : 1 - o.lie); mem.h = a / (a + b); }      // it has learned what the sign means here
      if (d.altar.guess) {                                        // what he expects is on the screen
        const g = d.altar.guess, p = { S: 0, G: 0, F: 0 }, lr = C.legal(d, 'r'); M.forEach(m => { const c = LOSES[m]; if (lr.indexOf(c) >= 0) p[c] += g[A.bluff(w, m)]; else lr.forEach(q => { p[q] += g[A.bluff(w, m)] / lr.length; }); });
        pm = first ? rng.pick(lp) : choose(d, null, p, rng, 1.5);
      } else if (w) pm = keep(d, tell, w, rng, first);
      else { const p = odds(d, tell, x.shown, mem, first); if (x.two) { const hi = LOSES[tell] === x.two ? x.two : tell, h = skill === 'good' ? mem.two || 0.6 : 0.5; mem.two = (mem.two || 0.6) * 0.7 + (x.move === hi ? 0.3 : 0); M.forEach(m => { p[m] = m === hi ? h : m === tell || m === x.two ? 1 - h : 0; }); } if (s7 && s7.wont && s7.wont.now && !first) { const T = K.TUNE, w = s7.wont.hit.map(n => Math.pow(T.WONT + (1 - T.WONT) / 3, n) * Math.pow((1 - T.WONT) * 2 / 3, s7.wont.n - n)), all = w.reduce((v, x) => v + x, 0), q = { S: 0, G: 0, F: 0 }; w.forEach((x, i) => { q[s7.wont.now[i]] += x / all; }); let n = 0; M.forEach(m => { p[m] *= q[m] * 0.83 + (1 - q[m]) * 0.08; n += p[m]; }); M.forEach(m => { p[m] /= n; }); } if (s7 && s7.k === 'S' && d.r.status.guardBroken > 0) { p.G = 0; p.S = 0.55; p.F = 0.45; }
        const ag = s7 && (s7.wont || d.r.status.guardBroken > 0) ? null : s7 && s7.hunts ? R.LOSES_TO[d.p.moves[d.p.moves.length - 1]] || null : s7 && s7.k === 'S' && d.p.results.length && d.p.results[d.p.results.length - 1] === 'L' ? d.r.moves[d.r.moves.length - 1] : null; if (ag && !first) { let n = 0; const G7 = s7.hunts ? K.TUNE.HUNT : K.TUNE.AGAIN[d.altar.stage]; M.forEach(m => { p[m] *= m === ag ? G7 + 0.12 : (1 - G7) / 2; n += p[m]; }); M.forEach(m => { p[m] /= n; }); } if (kn.n || kn.bow) { M.forEach(m => { if (kn.out.indexOf(m) < 0) p[m] = 0; }); if (kn.bow) M.forEach(m => { p[m] = m === tell ? 1 : 0; }); }
        if (d.altar.play) { const y = d.altar.play.seq[d.altar.play.i].blow; if (rng.chance(0.7)) M.forEach(m => { p[m] = m === y ? 1 : 0; }); }
        pm = choose(d, tell, p, rng, 1.5); }
      if (d.altar.hunt && x) {
        const q = out.hunt || (out.hunt = { turns: 0, free: 0, ties: 0, hurt: 0, wt: [0, 0, 0, 0, 0, 0], wn: [0, 0, 0, 0, 0, 0] }), lr = M.filter(m => m !== d.altar.hunt.no); q.turns++; if (lp.every(m => lr.every(r => { const f = A.forecast(d, tell, m, r); return !(f.p + f.bled); }))) q.free++;
        const p = odds(d, tell, x.shown, mem, false), o = best7(d, p, lp), z = BEST.by[run.phase];
        if (skill === 'good') { pm = o; if (lp.length < 2) z.forced++; else { z[o]++; if (o === lp.slice().sort((a, b) => p[R.BEATS[b]] - p[R.BEATS[a]])[0]) z.same++; } } else if (skill !== 'plain' && skill !== 'first') pm = simple7(skill, d, tell, p, lp, rng); else if (skill === 'first') pm = rng.pick(lp);
      }
      if (!w && rng.chance(BLUNDER[skill] || 0)) pm = last && lp.indexOf(last) >= 0 ? last : rng.pick(lp);          // a slip
      d.intel = { honest: x.honest, tell: x.two ? null : tell, pred: x.pred, coin: false };
      const now = d.altar.liar && d.altar.liar.now; const r = C.resolve(d, pm, x.move); brain.observe(ctx, x.two ? null : tell, pm, x.move, lp); RUN.record(run, meta, r, x); last = pm; t++; if (out.hunt) { if (!r.winner) out.hunt.ties++; if (r.dmgP) out.hunt.hurt++; } if (d.altar.hunt && d.altar.hunt.pin && rng.chance(KICK)) R.Hunt7.kick(d);
      if (!flag('no-row') && ROW.can(d, r)) row(d, ROW.open(d, r), brain, cfg, rng, skill, out, trace);
      if (d.altar.soul === 'F' && now) mem.past.push({ signs: now, honest: x.honest });
      if (x.shown && !x.two) { honest = honest * 0.9 + (x.honest ? 1 : 0); seen = seen * 0.9 + 1; }
      if (r.finish) st.fin[r.finish] = (st.fin[r.finish] || 0) + 1;
      if (trace) console.log(run.phase, 't' + t, w ? 'word ' + w : '', 'tell', tell, 'he', x.move, 'you', pm, (r.winner || 'clash'), '-' + r.dmgP, '-' + r.dmgR, 'hp', d.p.hp, d.r.hp, 'poise', d.altar.poise.p, d.altar.poise.r, 'T' + d.tension, JSON.stringify(A.soul(d)), r.finish || '');
    }
    st.t += t; st.hist.push(t);
    if (out.hunt && d.over === 'p') { out.hunt.wt[run.phase] += t; out.hunt.wn[run.phase]++; }
    if (d.over !== 'p') { out.died[run.phase]++; return; }
    if (d.altar.slain) out.slain++;
    if (run.phase >= RUN.phaseCount(run)) { out.won++; if (d.altar.hunt) BEST.caught[Math.min(6, d.altar.hunt.caught)]++; if (!run.broke7 && !d.altar.slain) out.pure++; out.left += d.p.hp; return; }
    const open = A.finishers(meta, d), so = d.altar.soul, m = A.finish(d, so === 'S' ? 'S' : open.G ? 'G' : 'S');
    RUN.endDuel(run, meta, 'p', null); RUN.nextPhase(run, { finish: m });
  }
}
function table(ends, skill, runs, hp) {
  const out = { won: 0, pure: 0, left: 0, slain: 0, died: [0, 0, 0, 0, 0, 0], st: [0, 1, 2, 3, 4, 5].map(() => ({ n: 0, t: 0, hp: 0, fin: {}, hist: [] })) };
  for (let i = 0; i < runs; i++) fight(ends, i + 1, skill, hp, out, false);
  const f = x => x.toFixed(1);
  console.log((ends + ' ' + skill).padEnd(14) + 'wins ' + String(Math.round(100 * out.won / runs)).padStart(3) + '%  hp left ' + f(out.left / Math.max(1, out.won)) + '  turns by stage ' + [1, 2, 3, 4, 5].filter(k => out.st[k].n).map(k => f(out.st[k].t / Math.max(1, out.st[k].n))).join(' ') + '  hp on entry ' + [1, 2, 3, 4, 5].filter(k => out.st[k].n).map(k => f(out.st[k].hp / Math.max(1, out.st[k].n))).join(' ') + '  died in ' + out.died.slice(1).join(' ') + (out.slain ? '  killed him ' + out.slain + ', won without ' + Math.round(100 * out.pure / runs) + '%' : ''));
  if (flag('hunt')) {
    if (skill === 'good') BEST.by.forEach((o, k) => { const n = o.S + o.G + o.F; if (n) console.log('   stage ' + k + ': best button ' + M.map(m => m + ' ' + Math.round(100 * o[m] / n) + '%').join(' ') + ', also the likeliest to win ' + Math.round(100 * o.same / n) + '%' + (o.forced ? ', only a Strike open ' + Math.round(100 * o.forced / (n + o.forced)) + '%' : '')); });
    if (out.hunt) { const q = out.hunt; console.log('   turns of a won stage ' + [1, 2, 3, 4, 5].map(k => q.wn[k] ? f(q.wt[k] / q.wn[k]) : '-').join(' ') + ', every button free ' + Math.round(100 * q.free / q.turns) + '%, ties ' + Math.round(100 * q.ties / q.turns) + '%, turns that cost health ' + Math.round(100 * q.hurt / q.turns) + '%, deaths of those who came ' + [1, 2, 3, 4, 5].map(k => out.st[k].n ? Math.round(100 * out.died[k] / out.st[k].n) + '%' : '-').join(' ')); }
    console.log('   beatings in a won fight, 0 1 2 ..: ' + BEST.caught.join(' ')); BEST.caught.fill(0); BEST.by.forEach(o => { for (const k in o) o[k] = 0; }); }
  if (out.row) console.log('   row', JSON.stringify(Object.assign({}, out.row, { asked: Object.assign({}, out.row.asked), out: Object.assign({}, out.row.out) })));
  return out;
}
if (require.main === module) {
  const ends = arg('ends', 'SSSSSS,GGGGGG,FFFFFF,SGFSGF').split(','), skills = arg('skill', 'good,plain,first').split(','), runs = +arg('runs', 600), hp = +arg('hp', 24);
  if (flag('trace')) fight(ends[0], +arg('seed', 1), skills[0], hp, { won: 0, left: 0, slain: 0, died: [0, 0, 0, 0, 0, 0], st: [0, 1, 2, 3, 4, 5].map(() => ({ n: 0, t: 0, hp: 0, fin: {}, hist: [] })) }, true);
  else for (const e of ends) for (const s of skills) table(e, s, runs, hp);
}
module.exports = { arrive, fight, table, solve };
