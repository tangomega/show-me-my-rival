// SHOW ME MY RIVAL — the Forge: what fights 1 to 6 make of the Rival.
// Each of the first six fights leaves one scar on the run: how you ended it. What the endings mean is R.Karma's; the last
// one colours the next fight (R.Boons.byId.grudge_*), and together with how those fights were fought they decide what the
// Rival of the seventh is called (R.Forge.of). Pure: plain JSON in, plain JSON out, no dice, no DOM, no Date.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'];
  var BLOWS = ['S', 'G', 'F', 'B'];               // B: it bled out
  var FIGHTS = 6;                                 // the fights that leave a scar
  // How much each part of a fight weighs in what the Rival becomes. What you do outweighs what happens to work:
  // the moves played in a fight share USED between them, the exchanges won share WON, the last blow adds BLOW, the
  // carried scar CARRY. The blow that ends the sixth fight counts LAST times: the last word is the player's.
  var W = { USED: 1.75, WON: 0.5, BLOW: 1.25, CARRY: 0.75, LAST: 2 };
  var GHOST = 4;                                  // the fight in which the Rival of the last run comes back
  var PURE = 0.62, EVEN = 0.13, BLED = 3;         // share of the leader for 'pure'; spread for 'even'; blood scars for an open wound

  function num(v, d) { return typeof v === 'number' && v === v && isFinite(v) ? v : d; }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function isBlow(b) { return isMove(b) || b === 'B'; }

  // ---------------------------------------------------------------- the notes on the fight in progress (run.seg)

  function newSeg(run) {
    return {
      n: run.duelN, hp: run.pHp, turns: 0, told: 0, trust: 0, lies: 0, read: 0,
      used: { S: 0, G: 0, F: 0 }, won: { S: 0, G: 0, F: 0 }, tension: 0, kill: null
    };
  }
  function begin(run) { run.seg = newSeg(run); }
  function segOf(run) {
    var s = run.seg;
    if (!isObj(s) || s.n !== run.duelN || !isObj(s.used) || !isObj(s.won)) { run.seg = s = newSeg(run); }
    return s;
  }
  // One exchange. `sealed` may be null (tests, scripted turns).
  function note(run, res, sealed) {
    if (!res || !isMove(res.pm)) return;
    var s = segOf(run), pm = res.pm;
    s.turns++;
    s.used[pm]++;
    if (res.winner === 'p') s.won[pm]++;
    s.tension = num(res.tensionBefore, 0);
    if (sealed && sealed.tell && R.LOSES_TO) {
      s.told++;
      if (pm === R.LOSES_TO[sealed.tell]) s.trust++;           // it answered the stance it was shown
    }
    if (sealed && sealed.pred && sealed.pred[pm] > 0.6 && res.winner === 'r') s.read++;
    s.kill = res.over === 'p' && res.winner === 'p' ? pm : null;    // still null when the fight is won: it bled out
  }

  // ---------------------------------------------------------------- scars

  function leanOf(o) {                             // most used of S, G, F; null when nothing was
    var best = null, i;
    for (i = 0; i < 3; i++) if (o[MOVES[i]] > 0 && (best === null || o[MOVES[i]] > o[best])) best = MOVES[i];
    return best;
  }
  function howOf(s, d, lost) {
    var top = leanOf(s.used), p = d.p;
    if (lost <= 0) return 'clean';
    if (p.hp <= Math.ceil(p.maxHp / 4)) return 'desperate';
    if (s.turns >= 5 && s.used[top] / s.turns >= 0.6) return 'stubborn';
    if (s.kill && s.tension >= 3) return 'deathblow';
    if (s.turns <= 4) return 'quick';
    if (s.turns >= 11) return 'long';
    return 'plain';
  }
  // Fight n was won: the scar it leaves. Called once per fight, from R.Run (closing the fight). Returns the scar or null.
  function scar(run) {
    var d = run.duel, n = run.duelN, s, t, lost, out, i;
    if (!d || n < 1 || n > FIGHTS) return null;
    if (!Array.isArray(run.scars)) run.scars = [];
    for (i = 0; i < run.scars.length; i++) if (run.scars[i].n === n) return run.scars[i];
    s = segOf(run); t = isObj(d.trial) ? d.trial : null;
    lost = d.tally ? num(d.tally.lostP, 0) : Math.max(0, s.hp - d.p.hp);
    out = {
      n: n, room: (t && t.id) || roomAt(run, n), way: (t && t.way) || null,
      blow: s.kill || (s.turns === 0 && d.p.results[d.p.results.length - 1] === 'W' && d.p.moves[d.p.moves.length - 1]) || 'B',   // no notes: a fight begun in an older build
      lean: leanOf(s.won) || leanOf(s.used) || s.kill || 'S', how: howOf(s, d, lost),
      won: { S: s.won.S, G: s.won.G, F: s.won.F }, used: { S: s.used.S, G: s.used.G, F: s.used.F },
      turns: s.turns, lost: lost, told: s.told, trust: s.trust, read: s.read
    };
    if (isMove(s.wav) && s.wav !== out.blow) out.wav = s.wav;            // the ending you nearly chose
    run.scars.push(out);
    return out;
  }
  // How many scars of each blow it carries into the fight in front of it (the carried one included).
  function counts(run) {
    var c = { S: 0, G: 0, F: 0, B: 0 }, l = run && run.scars, i;
    if (run && isBlow(run.carry)) c[run.carry]++;
    for (i = 0; l && i < l.length; i++) if (isBlow(l[i].blow)) c[l[i].blow]++;
    return c;
  }
  function tally(blows) { var c = { S: 0, G: 0, F: 0, B: 0 }, i; for (i = 0; i < blows.length; i++) c[blows[i]]++; return c; }
  // The last finished Rival comes back once, in fight GHOST, with the six scars it had then and not the new ones.
  // run.ghost = { key, scars: [one to six blows], won } is stamped when the run is made; won false: it is the one that
  // ended the last run. A run that ended before the first scar leaves nobody. One that was never reached keeps waiting (wait). Returns it in that fight, else null.
  function ghostFrom(meta) {
    var f = repair(meta), l = f.wait || f.last;
    return l && l.scars.length && l.scars.length <= FIGHTS && l.scars.every(isBlow) ? { key: l.key, scars: l.scars.slice(), won: !!l.won } : null;
  }
  function ghostOf(run) { return run && run.ghost && run.duelN === GHOST ? run.ghost : null; }
  // Was the last fight ended with another blow than the one before it (or than the carried one)? The fire then
  // offers one card more. Nothing to compare with after the very first fight: false.
  function fresh(run) {
    var l = (run && run.scars) || [], n = l.length, was = n > 1 ? l[n - 2].blow : isBlow(run && run.carry) ? run.carry : null;
    return n > 0 && was !== null && l[n - 1].blow !== was;
  }
  // The blow that would earn nothing in the fight in front of it: the newest scar, or the carried one. null: none yet.
  function stale(run) { var l = (run && run.scars) || []; return l.length ? l[l.length - 1].blow : isBlow(run && run.carry) ? run.carry : null; }
  // What one more fight fought and ended with each move would make of it: { S: key, G: key, F: key }.
  // of: how fights 1 to n would read with this blow as the last one.
  function ahead(run) {
    var out = {}, l = (run && run.scars) || [], i, m, one, last = l[l.length - 1] || {};
    for (i = 0; i < 3; i++) {
      m = MOVES[i]; one = { S: 0, G: 0, F: 0 }; one[m] = 1;
      out[m] = of(Object.assign({}, run, { scars: l.concat([Object.assign({}, last, { n: l.length + 1, blow: m, used: one, won: one, how: 'plain' })]) })).key;
    }
    return out;
  }
  // The Rival it becomes if the fight just won ends with this blow: the key. Changes nothing.
  function wouldBe(run, blow) {
    var s = segOf(run), kill = s.kill, scars = run.scars, key;
    s.kill = blow === 'B' ? null : blow; run.scars = (scars || []).slice();
    scar(run);
    key = of(run).key;
    s.kill = kill; run.scars = scars;
    return key;
  }
  // How it comes back from the last ending: 'S' | 'G' | 'F', 'B' (unchanged) or null (there was none). The Rival of the last run
  // comes back from the last of its own. Never in the seventh fight.
  function grudge(run) { var g = ghostOf(run); return !run || run.duelN > FIGHTS ? null : g ? g.scars[g.scars.length - 1] : stale(run); }
  function arm(fighter, run) {
    var b = grudge(run), id = 'grudge_' + b;
    if (!isMove(b)) return;
    if (fighter.boons.indexOf(id) < 0) fighter.boons.push(id);
    if (b === 'G') { fighter.counters[id] = R.Karma.TUNE.HOLDS; fighter.counters.yield = R.Karma.TUNE.YIELD; }
  }
  // The seventh fight: what he brings (the ending of fight 3) and what you carry (that of fight 4).
  function arm7(r, run) {
    var b = R.Karma.blow(run.scars, 3), id = 'grudge_' + b;
    if (!b || r.boons.indexOf(id) >= 0) return;
    r.boons.push(id);
    if (b === 'G') r.counters[id] = R.Karma.TUNE.HOLDS;
  }
  function vow(run) { return R.Karma.blow(run.scars, 4); }

  // What the player's own oaths have grown to (boons oath_X): the fights of this run ended with each move.
  function armPlayer(fighter, run) {
    var l = run.scars || [], i, m;
    for (i = 0; i < 3; i++) { m = MOVES[i]; if (fighter.boons.indexOf('oath_' + m) >= 0) fighter.counters['oath_' + m] = l.filter(function (s) { return s.blow === m; }).length; }
  }

  // How it fights you now (R.Boons.byId.manner_*): its temper so far, from fight 3 on. The one that came back fights as it
  // did. The seventh fight has its own answer (the wheel). null: none yet.
  var MANNER_FROM = 3, HONEST = 0.06;
  function habitOf(run) { var p = pairsOf(run)[0]; return p ? { a: p.a, b: p.b } : null; }
  function manner(run) {
    var n = run ? run.duelN : 0, g = ghostOf(run), t;
    if (n < MANNER_FROM || n > FIGHTS) return null;
    t = g ? String(g.key).split('.')[1] : of(run).temper;
    if (TEMPERS.indexOf(t) < 0 || (t === 'read' && !habitOf(run))) t = 'cold';
    return t;
  }
  function armManner(fighter, run) {
    var t = manner(run), h;
    if (!t || !R.Boons.byId['manner_' + t]) return;
    fighter.boons.push('manner_' + t);
    if (t === 'read') { h = habitOf(run); fighter.counters.manner_read = MOVES.indexOf(h.a) * 3 + MOVES.indexOf(h.b) + 1; }
  }
  // The manner with the habit it knows: what the player has to be told again when it changes.
  function mannerSign(run) { var t = manner(run), h = t === 'read' ? habitOf(run) : null; return h ? t + h.a + h.b : t; }
  // What its manner and its grudge add to the share of true stances.
  function mannerHonesty(run) { return (manner(run) === 'cold' ? HONEST : 0) - (grudge(run) === 'F' ? R.Karma.TUNE.LIES : 0); }

  // ---------------------------------------------------------------- the finishing blow
  // Fights 1 to 6 end with the player's choice of blow. What the blow gives at the fire, and what it costs: that scar.
  // S: one card more, or a rare one in place of an ordinary one when four lie there already (full). G: HEAL hp more, or VIGOR
  // more maximum hp when the fire alone fills you up. F: the Rival takes no boon. To
  // turn your back (B) gives nothing, and it comes back unchanged. A challenge met gives R.Karma.TUNE.GIFT max HP besides, whatever the ending.
  // Every room pays in its own coin (PAY, by its three endings); a challenge met doubles it, so the way a fight was won changes the choice.
  // edge: your first hit of the next fight deals more. weak: it begins the next fight hurt. block: your next wound is smaller.
  var HEAL = 3, VIGOR = 2, EDGE = 2, WEAK = 2, BLOCK = 2;
  var PAY = {
    nave: { S: 'edge', G: 'heal', F: 'deny' }, vespers: { S: 'card', G: 'block', F: 'weak' }, leak: { S: 'weak', G: 'heal', F: 'edge' },
    draught: { S: 'edge', G: 'block', F: 'card' }, wake: { S: 'card', G: 'heal', F: 'weak' }, moon: { S: 'weak', G: 'block', F: 'deny' },
    kiln: { S: 'edge', G: 'block', F: 'card' }, feast: { S: 'weak', G: 'heal', F: 'deny' }, stage: { S: 'card', G: 'block', F: 'edge' }
  };
  function payOf(room, blow) { return isMove(blow) ? (PAY[room] || PAY.nave)[blow] : null; }
  // What the ending of the fight before gives in this one: { kind, n }, or null. Read off the scar, so a reload finds it again.
  function keep(run) {
    var l = (run && run.scars) || [], c = l[l.length - 1], k = c && run.duelN === c.n + 1 ? payOf(c.room, c.blow) : null, N = { edge: EDGE, weak: WEAK, block: BLOCK };
    if (k === 'deny' && R.Karma.met(c.room, c.way)) return { kind: 'weak', n: WEAK };                 // it goes away with nothing, and hurt
    return N[k] ? { kind: k, n: N[k] * (R.Karma.met(c.room, c.way) ? 2 : 1) } : null;
  }
  // Called when that fight begins. six: against the six you killed one hit is one of them, so what counts in health waits for the next stage
  // (after: that stage is here).
  function armKeep(p, r, run, six, after) {
    var k = keep(run);
    if (!k || (k.kind === 'block' ? after : six)) return null;
    if (k.kind === 'edge') { p.boons.push('keep_edge'); p.counters.keep_edge = k.n; }
    if (k.kind === 'weak') r.hp = Math.max(1, r.hp - k.n);
    if (k.kind === 'block') p.status.fortify = Math.max(p.status.fortify, k.n);
    return k;
  }
  function reward(run, blow, full) {
    var hp = run.duel && run.duel.p ? run.duel.p.hp : run.pHp;
    var k = payOf(roomAt(run, run.duelN), blow);
    return k === 'card' && full ? 'rare' : k === 'heal' && run.pMaxHp - hp <= R.Run.HEAL ? 'vigor' : k;
  }
  // The fight is won and the finishing blow not chosen yet (the page may have been closed right there).
  function waits(run) { var d = run && run.duel; return !!d && !d.closed && d.over === 'p' && run.duelN >= 1 && run.duelN <= FIGHTS && !!d.trial && segOf(run).open === undefined; }
  function bledOut(run) { var d = run && run.duel, s = run && run.seg; return !!d && d.over === 'p' && !(isObj(s) && s.kill) && s && s.turns > 0; }
  // The choice, on a fight that is won and not closed yet. false: not a choice to make now.
  function endWith(run, blow) {
    var d = run && run.duel;
    if (!d || d.closed || d.over !== 'p' || !(run.duelN >= 1 && run.duelN <= FIGHTS) || !isBlow(blow)) return false;
    var s = segOf(run);
    s.open = true;                                    // chosen
    s.kill = blow === 'B' ? null : blow;
    return true;
  }

  // ---------------------------------------------------------------- what it becomes

  // Bodies: which moves made it. Tempers: how the hands that made it behaved. Names in R.Text.forge.
  var BODIES = ['S', 'G', 'F', 'SG', 'SF', 'GS', 'GF', 'FS', 'FG', 'even', 'B'];
  var TEMPERS = ['trust', 'read', 'blood', 'haste', 'clean', 'cold'];

  // The record of a run so far. Complete once six scars are in; before that it is what it is becoming.
  //   scars   the scars in order (run.scars), carry: the blow carried in from the last win or null
  //   counts  { S, G, F, B } scars per blow, the carried one included      ways: { room: way }
  //   weight  { S, G, F } shares (sum 1)   lead, second: moves   shape: 'pure' | 'split' | 'even'
  //   axes    { trust, read, blood, haste } 0..1   temper: one of TEMPERS   body: one of BODIES
  //   pairs   its three favourite two-move habits of yours this run: [{ a, b, n }]   (run.pairs)
  //   key     body + '.' + temper: the Rival's identity in meta.forge.made
  function of(run, meta) {
    var l = (run && Array.isArray(run.scars)) ? run.scars : [], c = counts(run), w = { S: 0, G: 0, F: 0 };
    var i, j, s, m, sum, turns = 0, told = 0, trust = 0, read = 0, lost = 0, clean = 0, ways = {}, order, body, shape, a;
    if (run && isMove(run.carry)) w[run.carry] += W.CARRY;
    for (i = 0; i < l.length; i++) {
      s = l[i];
      sum = s.won ? s.won.S + s.won.G + s.won.F : 0;
      for (j = 0; j < 3; j++) { m = MOVES[j]; if (sum > 0) w[m] += W.WON * s.won[m] / sum; }
      sum = s.used ? s.used.S + s.used.G + s.used.F : 0;
      for (j = 0; j < 3; j++) { m = MOVES[j]; if (sum > 0) w[m] += W.USED * s.used[m] / sum; }
      if (isMove(s.blow)) w[s.blow] += W.BLOW * (s.n === FIGHTS ? W.LAST : 1);
      turns += num(s.turns, 0); told += num(s.told, 0); trust += num(s.trust, 0); read += num(s.read, 0); lost += num(s.lost, 0);
      if (s.how === 'clean') clean++;
      if (s.room && s.way) ways[s.room] = s.way;
    }
    sum = w.S + w.G + w.F;
    for (j = 0; j < 3; j++) w[MOVES[j]] = sum > 0 ? w[MOVES[j]] / sum : 1 / 3;
    order = MOVES.slice().sort(function (x, y) { return w[y] - w[x] || MOVES.indexOf(x) - MOVES.indexOf(y); });
    if (w[order[0]] >= PURE) shape = 'pure';
    else if (w[order[0]] - w[order[2]] <= EVEN) shape = 'even';
    else shape = 'split';
    body = c.B >= BLED ? 'B' : shape === 'pure' ? order[0] : shape === 'even' ? 'even' : order[0] + order[1];
    a = {
      trust: told ? r2(trust / told) : 0,
      read: turns ? r2(Math.min(1, 4 * read / turns)) : 0,
      blood: l.length ? r2(Math.min(1, lost / (10 * l.length))) : 0,
      haste: l.length ? r2(Math.max(0, Math.min(1, (11 - turns / l.length) / 8))) : 0
    };
    return {
      scars: l, carry: run && isBlow(run.carry) ? run.carry : null, counts: c, ways: ways,
      weight: { S: r2(w.S), G: r2(w.G), F: r2(w.F) }, lead: order[0], second: order[1], shape: shape,
      axes: a, temper: temperOf(a, clean, l.length), body: body, key: body + '.' + temperOf(a, clean, l.length),
      pairs: pairsOf(run), done: l.length >= FIGHTS, seed: num(run && run.seed, 0) >>> 0,
      past: meta ? pastOf(meta) : null
    };
  }
  // The trait that stands furthest above what an ordinary run shows (TY: that ordinary run, and one step above it).
  var TY = { trust: [0.52, 0.15], read: [0.04, 0.10], blood: [0.60, 0.20], haste: [0.36, 0.15] };
  function temperOf(a, clean, n) {
    var best = 'cold', top = 0.45, k, z;
    if (clean >= 2 && clean * 2 >= n) return 'clean';
    for (k in TY) { z = (a[k] - TY[k][0]) / TY[k][1]; if (z > top) { top = z; best = k; } }
    return best;
  }
  function pairsOf(run) {
    var p = run && isObj(run.pairs) ? run.pairs : {}, out = [], i, j, n;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { n = num(p[MOVES[i] + MOVES[j]], 0); if (n > 0) out.push({ a: MOVES[i], b: MOVES[j], n: n }); }
    out.sort(function (x, y) { return y.n - x.n; });
    return out.slice(0, 3);
  }

  // ---------------------------------------------------------------- between runs (meta.forge)

  // last: the last Rival made { key, blow, won, run }. made: { key: { n: times met at the altar, won: times beaten, run } }.
  // ways: { 'room.way': times a fight was won that way }.
  // karma: { blow: times done }, and { 'c' + movement: 1 } once an ending has called it: what the finishing screen may name.
  // carry: the blow that ended the last seventh fight you won; the next run's Rival starts with that scar. A loss clears it.
  function defaults() { return { last: null, wait: null, carry: null, made: {}, ways: {}, karma: {}, map: {} }; }
  function repair(meta) {
    var f = meta.forge, k, e;
    if (!isObj(f)) { meta.forge = defaults(); return meta.forge; }
    if (!isBlow(f.carry)) f.carry = null;
    if (!isObj(f.last) || typeof f.last.key !== 'string') f.last = null;
    else if (!Array.isArray(f.last.scars)) f.last.scars = [];
    if (!isObj(f.wait) || typeof f.wait.key !== 'string' || !Array.isArray(f.wait.scars)) f.wait = null;
    if (!isObj(f.made)) f.made = {};
    if (!isObj(f.ways)) f.ways = {};
    if (!isObj(f.karma)) f.karma = {};
    if (!isObj(f.map)) f.map = {};
    for (k in f.map) {
      e = f.map[k];
      if (!isObj(e) || !R.Karma.spotOf(k)) { delete f.map[k]; continue; }
      e.n = Math.max(1, Math.floor(num(e.n, 1))); e.won = Math.max(0, Math.floor(num(e.won, 0)));
    }
    for (k in f.ways) if (!(f.ways[k] > 0)) delete f.ways[k];
    for (k in f.made) {
      e = f.made[k];
      if (!isObj(e)) { delete f.made[k]; continue; }
      e.n = Math.max(1, Math.floor(num(e.n, 1))); e.won = Math.max(0, Math.floor(num(e.won, 0))); e.run = Math.max(0, Math.floor(num(e.run, 0)));
    }
    return f;
  }
  function pastOf(meta) {
    var f = repair(meta), keys = Object.keys(f.made), won = 0, i;
    for (i = 0; i < keys.length; i++) won += f.made[keys[i]].won;
    return { wins: num(meta.memory && meta.memory.wins, 0), lastKey: f.last ? f.last.key : null, lastBlow: f.carry, met: keys.length, beaten: won, keys: keys };
  }
  // Where the run lies on the map of the three routes (meta.forge.map), marked there: { at, key, first, won, broke, path, odd }, or
  // null. broke: a run of six mercies that killed him after all; its corner is seen, not won.
  function landing(run, f, won, kill) {
    var at = R.Karma.spot(run.scars), key, e, broke;
    if (!at) return null;
    key = R.Karma.spotKey(at); e = f.map[key]; broke = at.G === FIGHTS && (!!run.broke7 || won && kill !== 'G');
    if (!e) f.map[key] = { n: 1, won: won && !broke ? 1 : 0 }; else { e.n++; if (won && !broke) e.won++; }
    return { at: at, key: key, first: !e, won: !!won, broke: broke, late: broke && !!won && kill === 'G', gave: !!(run.duel && run.duel.altar && run.duel.altar.gave), kept: !won && !!(run.duel && run.duel.altar && run.duel.altar.soul === 'G' && run.duel.altar.true9), path: R.Karma.recital(run.scars).map(function (c) { return c.blow; }), odd: R.Karma.odd(run.scars) };
  }
  // Hands that have finished the ruthless route and not yet the merciful one: the last night of mercy asks for more (R.Altar, stain).
  function stained(meta) { var m = repair(meta).map; return !!(m.S6G0F0 && m.S6G0F0.won) && !(m.S0G6F0 && m.S0G6F0.won); }
  // The pure route that the last run finished, or null: the next one begins with a word about it.
  function after(meta) { var l = repair(meta).last, k; if (!l || !l.won || l.scars.length !== FIGHTS) return null; k = l.scars[0]; return R.Karma.CHARS.indexOf(k) >= 0 && l.scars.every(function (b) { return b === k; }) ? k : null; }
  // The run is over. Returns { key, first: this Rival was never met before, rec } for a run that reached the altar, else null.
  function finish(run, meta, won) {
    var f = repair(meta), rec = of(run), e, first, seg = isObj(run.seg) ? run.seg : null, i, row = [], way, land;
    f.carry = won ? ((seg && seg.kill) || 'B') : null;
    for (i = 0; i < rec.scars.length; i++) {
      row.push(rec.scars[i].blow);
      way = rec.scars[i].room && rec.scars[i].way ? rec.scars[i].room + '.' + rec.scars[i].way : null;
      if (way) f.ways[way] = (f.ways[way] || 0) + 1;
    }
    f.last = { key: rec.key, won: !!won, run: num(run.runNo, 0), done: rec.done, scars: row, carry: rec.carry };
    f.wait = run.ghost && run.duelN < GHOST ? { key: run.ghost.key, scars: run.ghost.scars.slice(), won: run.ghost.won } : null;
    if (!rec.done || run.duelN < 7) return null;
    land = landing(run, f, won, f.carry);
    e = f.made[rec.key]; first = !e;
    if (!e) e = f.made[rec.key] = { n: 0, won: 0, run: num(run.runNo, 0) };
    e.n++;
    if (won) e.won++;
    return { key: rec.key, first: first, rec: rec, land: land };
  }

  // ---------------------------------------------------------------- the road: which room each fight is in

  // Room ids are R.Trials' (fights 1 to 6). Without that module every run walks the same road and there are no doors.
  var ROAD = ['nave', 'vespers', 'leak', 'draught', 'wake', 'moon'];
  function roadIds() { return R.Trials && Array.isArray(R.Trials.IDS) ? R.Trials.IDS.slice() : ROAD.slice(); }
  function roomAt(run, n) { var l = run && Array.isArray(run.rooms) ? run.rooms : ROAD; return l[n - 1] || null; }
  // run.rooms: every room there is, in order; the first six are fought in unless a door says otherwise.
  // first: the classic order (the lesson needs the nave). Later runs start in any room; the doors order the rest.
  // seen: { room: times fought in }. Rooms never seen come first, spread over the road, so the doors keep showing new ones.
  function road(rng, first, seen) {
    var ids = roadIds(), fresh, rest, out = [], i, s = isObj(seen) ? seen : {};
    if (first || !R.Trials) return ids;
    ids = rng.shuffle(ids);
    fresh = ids.filter(function (r) { return !(s[r] > 0); }); rest = ids.filter(function (r) { return s[r] > 0; });
    if (!fresh.length || !rest.length) return late(ids);
    for (i = 0; i < ids.length; i++) out.push((i % 2 === 0 || !rest.length) && fresh.length ? fresh.shift() : rest.shift() || fresh.shift());
    return late(out);
  }
  // The wake never opens a run: three ghosts and a word to weigh each turn are too slow a start.
  function late(l) { if (l[0] === 'wake') { l[0] = l[1]; l[1] = 'wake'; } return l; }
  // The two rooms offered after fight n: null when the road is fixed or only one room is left.
  function sane(rooms) {                           // six or more different rooms that this build knows
    var ids = roadIds();
    return Array.isArray(rooms) && rooms.length >= FIGHTS && rooms.every(function (r, i) { return ids.indexOf(r) >= 0 && rooms.indexOf(r) === i; });
  }
  function doors(run, n) {
    if (!R.Trials || !run.freeRoad || !Array.isArray(run.rooms) || n >= FIGHTS || n + 1 >= run.rooms.length) return null;
    return [run.rooms[n], run.rooms[n + 1]];
  }
  function takeDoor(run, n, id) {                  // the next fight is in room id; the other room goes to the end of the road
    var i = run.rooms ? run.rooms.indexOf(id) : -1, l = run.rooms, o;
    if (i <= n - 1) return false;
    o = l[n] === id ? l[n + 1] : l[n];
    l.splice(i, 1); l.splice(n, 0, id);
    if (o !== undefined) { l.splice(l.indexOf(o), 1); l.push(o); }
    return true;
  }

  // ---------------------------------------------------------------- the slip: what its body gives away
  // Every run's Rival has two small signs. One (a) slips out with a lie, though not with every lie; the other (b)
  // comes and goes and means nothing. Which is which has to be learned, and holds for the whole run. In the seventh
  // fight only (a) is left, and the screen says what it means.
  // Public information, read off the seal and the run: no dice, so a reload shows the same sign again.
  var SIGNS = ['breath', 'eye', 'drip', 'feather', 'dust'];
  // LIE: a with a lie, in fights 1 to 6. TRUE: a with a truth there, so that about one in five misleads: a sign that never fails leaves two moves, and
  // one answer to those cannot lose. LIE7: with a lie in the seventh, where it never comes with a truth. IDLE: b with anything.
  var SLIP = { LIE: 0.5, TRUE: 0.07, LIE7: 0.6, WAKE: 0.3, IDLE: 0.3 };      // WAKE: there the screen names the sign while you choose, so it is rarer
  function slips(run) {
    var s = run.slip, n = Math.max(0, num(run.runNo, 0) | 0), a, b;
    if (!isObj(s) || SIGNS.indexOf(s.a) < 0 || SIGNS.indexOf(s.b) < 0 || s.a === s.b || !isObj(s.n)) {
      a = n * 2 % 5; b = (a + 1 + R.RNG.hash('slip' + run.seed) % 4) % 5;                  // never the sign of the run before
      s = run.slip = { a: SIGNS[a], b: SIGNS[b], n: {} };
    }
    [s.a, s.b].forEach(function (k) { var c = s.n[k]; if (!Array.isArray(c) || c.length !== 2 || !(c[0] >= 0) || !(c[1] >= c[0])) s.n[k] = [0, 0]; });     // [lies, times seen]
    return s;
  }
  // How often a comes with a lie and with a truth in this fight: { lie, truth }. Never told; the sim's watcher has learned it.
  function slipOdds(run, duel) { return { lie: duel.n === 7 ? SLIP.LIE7 : duel.trial && duel.trial.id === 'wake' ? SLIP.WAKE : SLIP.LIE, truth: duel.n === 7 ? 0 : SLIP.TRUE }; }
  // Was it a lie? In the wake only the lie that beats a copy is one: a ghost that expects a betrayal is on its guard, which no sign gives away.
  function lied(sealed) { return sealed.honest === false && (!sealed.habit || sealed.move === R.LOSES_TO[sealed.habit]); }
  // The sign that goes with this seal, or null. Nothing where the stance is not one plain claim: hidden, doubled by the
  // water, one of a string or of the bell's three, or while the first fight is still a lesson.
  function slip(run, duel, turn, sealed) {
    if (!run || !duel || !sealed || !sealed.tell || sealed.shown === false || sealed.mirror || sealed.flurry || (sealed.beat !== null && sealed.beat !== undefined)) return null;
    if (sealed.two) return null;                       // two stances: one of them is a lie by the rule of the fight
    if (duel.n === 1 && !run.freeRoad || duel.altar && duel.altar.soul) return null;             // a pure route has signs of its own, or none
    if (/[hew]\d/.test(turn)) return null;             // at the house, in the same second again and among the shapes the screen says how often it is true, and a sign would say something else
    var s = slips(run), h = R.RNG.hash([run.seed, duel.n, duel.phase, turn].join('.')), x = (h >>> 8) % 1000 / 1000, y = (R.RNG.hash('b' + h) >>> 8) % 1000 / 1000;
    var o = slipOdds(run, duel);
    if (sealed.habit && sealed.honest === false && !lied(sealed)) return null;
    if (duel.altar && duel.altar.hid && sealed.honest === false) return s.a;                                   // never two lies in a row without it
    if (x < (lied(sealed) ? o.lie : o.truth)) return s.a;
    return duel.n !== 7 && y < SLIP.IDLE ? s.b : null;       // in the seventh fight it has one sign, and that one counts
  }
  // The exchange is over and the stance has shown what it was: count it. Returns { sign, lie, lies, n } or null.
  function noteSlip(run, duel, turn, sealed) {
    var k = slip(run, duel, turn, sealed), c, lie;
    if (!k) return null;
    c = run.slip.n[k]; lie = lied(sealed); c[1]++; if (lie) c[0]++;
    return { sign: k, lie: lie, lies: c[0], n: c[1] };
  }

  R.Forge = {
    SIGNS: SIGNS, SLIP: SLIP, slips: slips, slip: slip, slipOdds: slipOdds, noteSlip: noteSlip,
    FIGHTS: FIGHTS, BLOWS: BLOWS, BODIES: BODIES, TEMPERS: TEMPERS, W: W, ROAD: ROAD,
    begin: begin, note: note, scar: scar, counts: counts, arm: arm, grudge: grudge, armPlayer: armPlayer, of: of,
    defaults: defaults, repair: repair, finish: finish, stained: stained, after: after,
    manner: manner, armManner: armManner, mannerHonesty: mannerHonesty, mannerSign: mannerSign, arm7: arm7, vow: vow, habitOf: habitOf, wouldBe: wouldBe, waits: waits, reward: reward, endWith: endWith, bledOut: bledOut, HEAL: HEAL, VIGOR: VIGOR,
    ghostFrom: ghostFrom, ghostOf: ghostOf, tally: tally, fresh: fresh, stale: stale, ahead: ahead, GHOST: GHOST, PAY: PAY, EDGE: EDGE, WEAK: WEAK, BLOCK: BLOCK, keep: keep, armKeep: armKeep,
    road: road, saneRoad: sane, doors: doors, takeDoor: takeDoor, roomAt: roomAt
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
