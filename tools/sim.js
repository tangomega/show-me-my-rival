// SHOW ME MY RIVAL — headless balance sim.
//
//   node tools/sim.js [--runs N] [--seeds K] [--seed S] [--bot name[,name]] [--quick] [--jobs J]
//                     [--unlocks natural|all] [--no-combos] [--combos] [--no-boons]
//                     [--set key=value ...] [--no-timing] [--json] [--label text] [--trace]
//
// --no-timing drops everything machine-dependent (worker count, runs/s, wall clock); results always merge
// in job order, so the output is byte-identical across runs and --jobs values. --json prints one canonical
// JSON document (sorted keys, raw integer counts, no timing) and nothing else. --set boss=all plays every
// face (one job per face x bot x chain, paired seeds) and implies --no-combos unless --combos is given.
// Required as a module (require('./tools/sim.js')) it runs nothing and exports runChain, parseSet, ...
//
// Plays the real logic (core/rng, ai/brain, game/boons, game/combat, game/run) in exactly the order
// the game does (scenes/duel.js turn(), main.js newRun/duelOver/draft). Every chain is N
// SEQUENTIAL runs sharing one brain + one meta, so the Rival learns the bot across runs and unlocks
// arrive the way they would for a person. Deterministic from --seed.
//
// Player bots see only what a human sees: their own state, the Rival's HP / statuses / boons, the
// tension, the shown stance, the Called Shot, the public payoff of each cell and their own history.
// They are never handed `sealed`; the harness reads it for statistics only. Info boons reach a bot
// through view.use() / view.info, which return exactly what the scene would draw.
//
// --set overrides balance numbers for a sweep without editing files, e.g.
//   --set maxhp=24 --set hp=5,6,7,7,8,9,8 --set p2hp=7 --set heal=6 --set p2heal=3 --set exploit=.15,.3,.45,.55,.65,.75,.9
//   --set honesty=.92,.85,.75,.65,.55,.5,.42 --set p2honesty=.35 --set p2exploit=1 --set K.H_TRUST_UP_LATE=0.8
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const WT = require('worker_threads');
const src = path.join(__dirname, '..', 'src');
require(path.join(src, 'core', 'rng.js'));
require(path.join(src, 'ai', 'brain.js'));
require(path.join(src, 'game', 'boons.js'));
require(path.join(src, 'game', 'combat.js'));
require(path.join(src, 'game', 'trials.js'));
require(path.join(src, 'game', 'pages.js'));
require(path.join(src, 'game', 'altar.js'));
require(path.join(src, 'game', 'weigh7.js'));
require(path.join(src, 'game', 'lesson7.js'));
require(path.join(src, 'game', 'press7.js'));
require(path.join(src, 'game', 'red7.js'));
require(path.join(src, 'game', 'knot7.js'));
require(path.join(src, 'game', 'echo7.js'));
require(path.join(src, 'game', 'heave7.js'));
require(path.join(src, 'game', 'shape7.js'));
require(path.join(src, 'game', 'karma.js'));
require(path.join(src, 'game', 'forge.js'));
require(path.join(src, 'game', 'run.js'));
const R = globalThis.RIVAL;
const C = R.Combat, RUN = R.Run, TR = R.Trials, B = R.Boons, ALTAR = R.Altar, PRESS = R.Press7, ROW = R.Red7, KNOT = R.Knot7, ECHO = R.Echo7, HEAVE = R.Heave7, WEIGH = R.Weigh7, SHAPE = R.Shape7, MOVES = R.MOVES, BEATS = R.BEATS, LOSES_TO = R.LOSES_TO, PG = R.Pages;

const BOT_NAMES = ['guard', 'cycle', 'wsls', 'truster', 'habit', 'uniform', 'mixer', 'adaptive', 'reader', 'planner', 'lines'];
const BUCKETS = [[1, 10], [11, 50], [51, 200], [201, 1e9]];
const BUCKET_NAMES = ['1-10', '11-50', '51-200', '201+'];

const FACE_IDS = RUN.BOSSES.map(function (b) { return b.id; });
const MAX_PHASES = 6;                                 // a mixed run's last fight has six stages, a pure one five
const HIST = 64;                                      // turns / decisive-exchange histograms: bins 0..63 (63 = 63 or more)
// "insufficient sample" rules shared by the W/A lines and tools/sim_tables.js
const SAMPLE = { chainArrivals: 30, sdChains: 6, pooledArrivals: 100 };

// ------------------------------------------------------------------ overrides
let LAW = null;                                       // --set law=id: the law of every seventh fight (null = drawn)
let FORM = null, WHEEL = null, LEAD = null;           // --set form=2,5 / wheel=SSGGFF / lead=S: the seventh fight's make-up (null = as in the game)
let BOSS = 'unmasked';                                // --set boss=id (R.Run.BOSSES: there is one)

// --set is strict and typed: the whole list is validated before anything is changed.
//   hp, exploit, honesty           7 values (duels 1..7): hp integers >= 1, exploit / honesty in [0,1]
//   p2hp | p2exploit | p2honesty   1 value: integer >= 1 | [0,1] | [0,1]
//   heal, p2heal | maxhp           1 integer >= 0 | >= 1
//   law                            the law of the seventh fight (R.Altar.LAWS id); default: drawn as in the game
//   T.<k>                          k in R.Altar.TUNE: a finite number, or as many as the array holds; T.<table>.<key> for a table
//   form                           the two middle movements of every seventh fight, in order, e.g. form=2,5 (R.Run.MIDDLE)
//   wheel                          its six blades, letters of S G F B, e.g. wheel=SSGGFF
//   lead                           how it opens: S, G, F or even (R.Run.LEADS)
//   boss                           a boss id (R.Run.BOSSES; there is one) or 'all'
//   K.<k>                          k in R.Brain.K: one finite number, or as many as the array holds (LAMBDA)
//   A.<k>                          k in the adaptive bot's tunables (ADAPT), one finite number
//   M.<id>.<field>                 one field of one movement (R.Run.MOVEMENTS, PHASE_FIELDS); 'null' deletes the field
const PHASE_FIELDS = {
  name: { t: 'text' },
  hp: { t: 'int', min: 1 }, exploit: { t: 'unit' }, honesty: { t: 'unit' },
  heal: { t: 'int', min: 0, later: true }, floor: { t: 'int', min: 0, max: 3 }, fortify: { t: 'int', min: 0 },
  calls: { t: 'bool' }, mimic: { t: 'bool' }, copyBoons: { t: 'bool' }, witch: { t: 'bool' },
  stance: { t: 'enum', of: ['none'] }, change: { t: 'enum', of: ['fall', 'cut', 'unmask', 'toll', 'wager', 'mirror'], later: true },
  act: { t: 'int', min: 1, max: 8 }, maxR: { t: 'int', min: 0 },
  who: { t: 'enum', of: ['rival', 'rival2', 'mirror'] },
  mask: { t: 'id' }, arena: { t: 'id' }, music: { t: 'id' },
  innate: { t: 'boons' }, cards: { t: 'ids' }
};
const TOP_KEYS = {
  hp: { n: 7, t: 'int', min: 1 }, exploit: { n: 7, t: 'unit' }, honesty: { n: 7, t: 'unit' },
  p2hp: { n: 1, t: 'int', min: 1 }, p2exploit: { n: 1, t: 'unit' }, p2honesty: { n: 1, t: 'unit' },
  heal: { n: 1, t: 'int', min: 0 }, p2heal: { n: 1, t: 'int', min: 0 }, maxhp: { n: 1, t: 'int', min: 1 }
};
const NUM_RE = /^[-+]?(\d+(\.\d*)?|\.\d+)([eE][-+]?\d+)?$/;
const ID_RE = /^[a-z0-9_]+$/;
function usageError(msg) { const e = new Error(msg); e.usage = true; return e; }
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function parseNumber(kv, s, spec) {
  if (!NUM_RE.test(s)) throw usageError('--set ' + kv + ': ' + JSON.stringify(s) + ' is not a number');
  const x = Number(s);
  if (!isFinite(x)) throw usageError('--set ' + kv + ': ' + s + ' is not finite');
  if (spec.t === 'int' && Math.floor(x) !== x) throw usageError('--set ' + kv + ': ' + s + ' must be an integer');
  if (spec.t === 'unit' && (x < 0 || x > 1)) throw usageError('--set ' + kv + ': ' + s + ' must lie in [0,1]');
  if (spec.min !== undefined && x < spec.min) throw usageError('--set ' + kv + ': ' + s + ' must be >= ' + spec.min);
  if (spec.max !== undefined && x > spec.max) throw usageError('--set ' + kv + ': ' + s + ' must be <= ' + spec.max);
  return x;
}
function parseList(kv, v, n, spec) {
  const parts = v.split(',');
  if (parts.length !== n) throw usageError('--set ' + kv + ': needs exactly ' + n + ' value' + (n === 1 ? '' : 's') + ', got ' + parts.length);
  return parts.map(function (s) { return parseNumber(kv, s, spec); });
}
function parseField(kv, field, v, k) {
  const spec = PHASE_FIELDS[field];
  if (v === 'null') return { del: true, value: null };
  if (spec.later && k === 1) throw usageError('--set ' + kv + ': ' + field + ' applies to movements 2+ only');
  if (spec.t === 'int' || spec.t === 'unit') return { value: parseList(kv, v, 1, spec)[0] };
  if (spec.t === 'bool') {
    if (v !== 'true' && v !== 'false') throw usageError('--set ' + kv + ': ' + field + ' takes true or false');
    return { value: v === 'true' };
  }
  if (spec.t === 'enum') {
    if (spec.of.indexOf(v) < 0) throw usageError('--set ' + kv + ': ' + field + ' takes one of ' + spec.of.join(', ') + ' (or null)');
    return { value: v };
  }
  if (spec.t === 'text') { if (!v) throw usageError('--set ' + kv + ': empty ' + field); return { value: v }; }
  if (spec.t === 'id') { if (!ID_RE.test(v)) throw usageError('--set ' + kv + ': ' + field + ' must match ' + ID_RE); return { value: v }; }
  const ids = v.split(',');                           // innate / cards
  ids.forEach(function (id) {
    if (!ID_RE.test(id)) throw usageError('--set ' + kv + ': ' + JSON.stringify(id) + ' is not an id');
    if (spec.t === 'boons') {
      const b = B.byId[id];
      if (!b) throw usageError('--set ' + kv + ': unknown boon ' + id);
      if (b.relic || b.who === 'player') throw usageError('--set ' + kv + ': the Rival cannot hold ' + id);
    }
  });
  return { value: ids };
}
// parseSet(list) -> [{ kv, key, kind, target, value, del? }] or throws Error('--set <kv>: <reason>') (err.usage = true).
function parseSet(list) {
  return (list || []).map(function (kv) {
    if (typeof kv !== 'string') throw usageError('--set ' + String(kv) + ': needs key=value');
    const i = kv.indexOf('=');
    if (i <= 0) throw usageError('--set ' + kv + ': needs key=value');
    const k = kv.slice(0, i), v = kv.slice(i + 1);
    if (own(TOP_KEYS, k)) {
      const spec = TOP_KEYS[k], nums = parseList(kv, v, spec.n, spec);
      return { kv: kv, key: k, kind: 'top', target: k, value: spec.n === 1 ? nums[0] : nums };
    }
    if (k === 'boss') {
      if (v !== 'all' && FACE_IDS.indexOf(v) < 0) throw usageError('--set ' + kv + ': unknown boss ' + JSON.stringify(v) + ' (have: ' + FACE_IDS.join(', ') + ', all)');
      return { kv: kv, key: k, kind: 'boss', target: 'boss', value: v };
    }
    if (k === 'law') {
      if (ALTAR.lawIndex(v) < 0) throw usageError('--set ' + kv + ': unknown law ' + JSON.stringify(v) + ' (have: ' + ALTAR.LAWS.map(function (l) { return l.id; }).join(', ') + ')');
      return { kv: kv, key: k, kind: 'law', target: 'law', value: v };
    }
    if (k === 'form') {
      const f = v.split(',').map(Number), op = f.length === 3 && RUN.OPENINGS.indexOf(f[0]) >= 0 ? f.shift() : 1;       // form=3,6 or, with the opening named, form=8,3,6
      if (f.length !== 2 || f[0] === f[1] || f.some(function (x) { return RUN.MIDDLE.indexOf(x) < 0; })) throw usageError('--set ' + kv + ': form takes two different movements of ' + RUN.MIDDLE.join(', '));
      return { kv: kv, key: k, kind: 'form', target: 'form', value: [op, f[0], f[1], 4] };
    }
    if (k === 'wheel') {
      if (!/^[SGFB]{6}$/.test(v)) throw usageError('--set ' + kv + ': wheel takes six letters of S G F B');
      return { kv: kv, key: k, kind: 'wheel', target: 'wheel', value: v.split('') };
    }
    if (k === 'ends') {
      if (!/^[SGFB]{1,6}$/.test(v)) throw usageError('--set ' + kv + ': ends takes one to six letters of S G F B');
      return { kv: kv, key: k, kind: 'ends', target: 'ends', value: v.split('') };
    }
    if (k === 'recall') return { kv: kv, key: k, kind: 'recall', target: 'recall', value: +v };
    if (k === 'lead') {
      if (!own(RUN.LEADS, v)) throw usageError('--set ' + kv + ': lead takes one of ' + Object.keys(RUN.LEADS).join(', '));
      return { kv: kv, key: k, kind: 'lead', target: 'lead', value: v };
    }
    if (k.slice(0, 2) === 'T.') {
      const p = k.split('.'), T = ALTAR.TUNE;
      if (!own(T, p[1]) || p.length > 3 || (p.length === 3) !== (typeof T[p[1]] === 'object' && !Array.isArray(T[p[1]])) || (p.length === 3 && !own(T[p[1]], p[2])))
        throw usageError('--set ' + kv + ': unknown key ' + k + ' (R.Altar.TUNE)');
      const cur = p.length === 3 ? T[p[1]][p[2]] : T[p[1]];
      return { kv: kv, key: k, kind: 'T', target: p.slice(1), value: Array.isArray(cur) ? parseList(kv, v, cur.length, { t: 'num' }) : parseList(kv, v, 1, { t: 'num' })[0] };
    }
    const dot = k.indexOf('.'), pre = dot > 0 ? k.slice(0, dot) : '', name = k.slice(dot + 1);
    if (pre === 'K' || pre === 'A') {
      const tbl = pre === 'K' ? R.Brain.K : ADAPT;
      if (!own(tbl, name)) throw usageError('--set ' + kv + ': unknown key ' + k + ' (have: ' + Object.keys(tbl).map(function (x) { return pre + '.' + x; }).join(', ') + ')');
      const cur0 = tbl[name];
      if (Array.isArray(cur0)) return { kv: kv, key: k, kind: pre, target: name, value: parseList(kv, v, cur0.length, { t: 'num' }) };
      return { kv: kv, key: k, kind: pre, target: name, value: parseList(kv, v, 1, { t: 'num' })[0] };
    }
    if (pre === 'M') {                                // M.<movement 1..7>.<field>, e.g. M.4.floor=2
      const parts = k.split('.');
      if (parts.length !== 3) throw usageError('--set ' + kv + ': expected M.<movement>.<field>');
      if (!/^[1-7]$/.test(parts[1])) throw usageError('--set ' + kv + ': movements are 1..7');
      if (!own(PHASE_FIELDS, parts[2])) throw usageError('--set ' + kv + ': unknown movement field ' + JSON.stringify(parts[2]) + ' (have: ' + Object.keys(PHASE_FIELDS).join(', ') + ')');
      const f = parseField(kv, parts[2], v, +parts[1]);
      return { kv: kv, key: k, kind: 'M', target: { id: +parts[1], field: parts[2] }, value: f.value, del: !!f.del };
    }
    throw usageError('--set ' + kv + ': unknown key ' + JSON.stringify(k));
  });
}
// applySet(list) = parseSet + mutation. 'boss=all' is refused here: only the CLI expands it (one job per face).
function applySet(list) {
  const items = parseSet(list);
  items.forEach(function (it) { if (it.kind === 'boss' && it.value === 'all') throw usageError('--set ' + it.kv + ': only the CLI expands boss=all (give each runChain job its own boss)'); });
  items.forEach(function (it) {
    const k = it.target, x = it.value;
    let n;
    if (it.kind === 'top') {
      if (k === 'hp') for (n = 1; n <= 7; n++) RUN.DUELS[n].rivalHp = x[n - 1];
      else if (k === 'exploit') for (n = 1; n <= 7; n++) RUN.DUELS[n].exploit = x[n - 1];
      else if (k === 'honesty') for (n = 1; n <= 7; n++) RUN.DUELS[n].honesty = x[n - 1];
      else if (k === 'p2hp') RUN.DUELS.phase2.rivalHp = x;
      else if (k === 'p2exploit') RUN.DUELS.phase2.exploit = x;
      else if (k === 'p2honesty') RUN.DUELS.phase2.honesty = x;
      else if (k === 'heal') RUN.HEAL = x;
      else if (k === 'maxhp') RUN.PLAYER_MAX_HP = x;
      else if (k === 'p2heal') RUN.PHASE2_HEAL = x;
    }
    else if (it.kind === 'boss') BOSS = x;
    else if (it.kind === 'law') LAW = x;
    else if (it.kind === 'T') { if (k.length === 2) ALTAR.TUNE[k[0]][k[1]] = x; else ALTAR.TUNE[k[0]] = x; }
    else if (it.kind === 'K') R.Brain.K[k] = Array.isArray(x) ? x.slice() : x;
    else if (it.kind === 'A') ADAPT[k] = x;
    else if (it.kind === 'form') FORM = x;
    else if (it.kind === 'wheel') WHEEL = x;
    else if (it.kind === 'lead') LEAD = x;
    else if (it.kind === 'ends') ENDS = x;
    else if (it.kind === 'recall') RECALL = x;
    else if (it.kind === 'M') {
      const ph = RUN.MOVEMENTS[k.id];
      if (it.del) delete ph[k.field]; else ph[k.field] = Array.isArray(x) ? x.slice() : x;
    }
  });
  return items;
}

// ------------------------------------------------------------------ small helpers
function hash32(a, b, c) {
  let h = 0x811c9dc5;
  const s = a + '|' + b + '|' + c;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  return (h >>> 0) || 1;
}
function argmaxMove(pred, legal) {
  let best = legal[0];
  for (let i = 1; i < legal.length; i++) if (pred[legal[i]] > pred[best]) best = legal[i];
  return best;
}
function sampleDist(p, legal, rng) {
  let total = 0, i;
  for (i = 0; i < legal.length; i++) total += p[legal[i]] > 0 ? p[legal[i]] : 0;
  if (!(total > 0)) return rng.pick(legal);
  let x = rng.next() * total;
  for (i = 0; i < legal.length; i++) { const w = p[legal[i]] > 0 ? p[legal[i]] : 0; x -= w; if (x < 0) return legal[i]; }
  return legal[legal.length - 1];
}
function has(arr, x) { return arr.indexOf(x) >= 0; }
function zeros(n) { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = 0; return a; }

// ------------------------------------------------------------------ drafting policies
// Which move a boon rewards (null = no particular move).
const BOON_MOVE = {
  coiled_riposte: 'S', thorned_guard: 'G', stone_patience: 'G', iron_oath: 'G', serrated_edge: 'S',
  paper_cuts: 'F', vampires_curtsy: 'F', long_con: 'F', turtle_cracker: 'F', debt_collector: 'S', headsman: 'S'
};
// Value of a boon to a player with no strong move preference (hand prior, 0..1).
// Started as a guess; nudged once toward what the first sweeps measured (a person learns this too).
const GENERIC = {
  last_candle: 0.85, first_blood: 0.75, ash_veil: 0.65, thorned_guard: 0.55, paper_cuts: 0.5, iron_oath: 0.5,
  three_faces: 0.45, mirror_etiquette: 0.45, serrated_edge: 0.45, vampires_curtsy: 0.45, coiled_riposte: 0.4,
  stone_patience: 0.4, ash_of_forgetting: 0.4, cornered: 0.4, spite: 0.4, turtle_cracker: 0.4,
  ember_hoard: 0.35, long_con: 0.35, headsman: 0.35, deathblow_creed: 0.35, debt_collector: 0.3, resonance: 0.25,
  salt_the_wound: 0.25, carrion_comfort: 0.25, broken_pattern: 0.4,
  oath_S: 0.7, oath_G: 0.6, oath_F: 0.6, open_vein: 0.8, glass_heart: 0.7, held_breath: 0.6, long_fall: 0.75, restless_hands: 0.6,
  keyhole: 0.85, truth_candle: 0.7, liars_tally: 0.5, stolen_ledger: 0.5, coin_of_fools: 0.6
};
const BLEED_SOURCES = ['serrated_edge', 'paper_cuts', 'relic_rusty_nail'];
// Counter-drafting: the Rival's visible pick -> what a thoughtful player reaches for (id or tag: bonus).
const ANTI = {
  turtle_cracker: { iron_oath: 0.6, EXE: 0.15, TRK: 0.15 }, long_con: { iron_oath: 0.7 }, paper_cuts: { iron_oath: 0.4, ember_hoard: 0.2 },
  debt_collector: { iron_oath: 0.6 }, resonance: { ash_veil: 0.6 }, deathblow_creed: { ash_veil: 0.7 },
  thorned_guard: { TRK: 0.3 }, coiled_riposte: { TRK: 0.3, ash_veil: 0.2 }, stone_patience: { TRK: 0.35 }, mourning_veil: { BLD: 0.35 },
  serrated_edge: { RIP: 0.3, ember_hoard: 0.2 }, first_blood: { RIP: 0.2 }, headsman: { RIP: 0.3, ember_hoard: 0.3, last_candle: 0.2 },
  painted_smile: { truth_candle: 0.4, liars_tally: 0.4, keyhole: 0.3 }, hungry_mask: { CHA: 0.3 },
  no_encores: { three_faces: 0.4 }, sealing_wax: { three_faces: 0.3 }, iron_oath: { EXE: 0.2 }, salt_the_wound: { ember_hoard: 0.2 },
  vampires_curtsy: { RIP: 0.3 }, cornered: {}, spite: {}, three_faces: {}, mirror_etiquette: { ash_veil: 0.3 }, ash_veil: {}, carrion_comfort: {}, spare_mask: {}
};

function softPick(ids, scores, temp, rng) {
  let best = -Infinity, i;
  for (i = 0; i < ids.length; i++) if (scores[i] > best) best = scores[i];
  const w = [];
  for (i = 0; i < ids.length; i++) w.push(scores[i] < 0 && best >= 0 ? 0 : Math.exp((scores[i] - best) / temp));
  return ids[rng.weighted(w)];
}
// usable: set of active boon ids this bot knows how to use; info: can it read info boons.
function draftSimple(o, shares, usable, readsInfo, temp, rng) {
  const ids = o.choices, sc = [];
  const bleeder = o.pBoons.some(function (b) { return has(BLEED_SOURCES, b); });
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i], b = B.byId[id];
    let s;
    if (b.active && !usable[id]) s = -1;
    else if (has(b.tags, 'INF') && !b.active && !readsInfo) s = 0.05;
    else if (BOON_MOVE[id]) s = 0.2 + 1.2 * shares[BOON_MOVE[id]];
    else s = GENERIC[id] === undefined ? 0.35 : GENERIC[id];
    if ((id === 'salt_the_wound' || id === 'carrion_comfort') && bleeder) s += 0.4;
    sc.push(s);
  }
  return softPick(ids, sc, temp, rng);
}
function draftAdaptive(o, rng) {
  const ids = o.choices, sc = [], own = {};
  o.pBoons.forEach(function (id) { const b = B.byId[id]; if (b) b.tags.forEach(function (t) { own[t] = (own[t] || 0) + 1; }); });
  const bleeder = o.pBoons.some(function (b) { return has(BLEED_SOURCES, b); });
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i], b = B.byId[id];
    let s = GENERIC[id] === undefined ? 0.35 : GENERIC[id], k;
    for (k = 0; k < b.tags.length; k++) if (own[b.tags[k]]) s += 0.12;                 // tag synergy
    if ((id === 'salt_the_wound' || id === 'carrion_comfort') && bleeder) s += 0.4;
    if (id === 'debt_collector' && has(o.pBoons, 'long_con')) s += 0.25;
    for (k = 0; k < o.rBoons.length; k++) {                                            // counter-draft, newest pick counts most
      const a = ANTI[o.rBoons[k]];
      if (!a) continue;
      const wgt = k === o.rBoons.length - 1 ? 1 : 0.5;
      if (a[id]) s += wgt * a[id];
      for (let t = 0; t < b.tags.length; t++) if (a[b.tags[t]]) s += wgt * a[b.tags[t]];
    }
    sc.push(s);
  }
  return softPick(ids, sc, 0.22, rng);
}

// ------------------------------------------------------------------ bots
// view = { n, phase, turn, ctx, legalP, legalR, tell, called, payoff, tension, pHp, rHp, pBoons, rBoons,
//          charges, info:{stamp,ledger,tallyH}, known (R.Altar.known or null), mind (act IV: its prediction or null),
//          poise (both postures or null), rng, use(id), ahead() (the value to the Rival of the next exchange after each
//          cell [rm][pm], worked out from public rules on copies of the duel; duel 7 only) }
// bot  = { relic(ownedIds), pick(view) -> move, after(view, pm, rm, res), draft(offerView) -> id, runStart(), duelStart(view),
//         finish(o) -> 'S'|'G'|'F' (o: { act, open: {S,G,F}, hp, maxHp }; default: any open one) }
const CYCLE = ['S', 'G', 'F'];
const NO_ACTIVES = {};
const COIN_ONLY = { coin_of_fools: true };
const ALL_ACTIVES = { coin_of_fools: true, keyhole: true, truth_candle: true };

// A person settles on a favourite relic; `explore` is the share of runs that try another one
// (it keeps the per-relic table populated).
function preferRelic(prefs, rng, explore) {
  return function (owned) {
    if (explore && owned.length && rng.chance(explore)) return rng.pick(owned);
    for (let i = 0; i < prefs.length; i++) if (has(owned, prefs[i])) return prefs[i];
    return owned.length ? rng.pick(owned) : null;
  };
}
// How fights 1 to 6 are ended. Every run has a character of its own (seeded): a favourite it goes for half of the time, else any of
// the four, turning its back the least. --set ends=SGFSGB fixes all six, one letter for all.
let ENDS = null;
function chooseBlow(run) {
  if (ENDS) return ENDS[(run.duelN - 1) % ENDS.length];
  const fav = R.RNG.hash('fav' + run.seed) % 3, h = R.RNG.hash('end' + run.seed + '.' + run.duelN) % 6;
  return h < 3 ? 'SGF'[fav] : 'SGF'[h - 3];
}
// The merciful route (R.Altar, soul G): the word a bot gives, the one he believes least, and how often it then keeps it.
const KEEPS = 0.85;
function wordOf(duel) { const s = ALTAR.soul(duel), l = C.legal(duel, 'p'); if (s.guess) return l[0]; return l.reduce(function (a, b) { return s.belief[b] < s.belief[a] ? b : a; }); }
// The recital: how often a bot remembers what it did (nothing tells it). --set recall=0.7
let RECALL = 0.7;
function randomRelic(rng) { return function (owned) { return owned.length ? rng.pick(owned) : null; }; }
function sharesOf(o) {
  const m = o.moves, n = m.S + m.G + m.F;
  return n > 0 ? { S: m.S / n, G: m.G / n, F: m.F / n } : { S: 1 / 3, G: 1 / 3, F: 1 / 3 };
}
// Safety net from before the Rupture rule was fixed (it used to seal the move, which locked the duel):
// a bot that has clashed this many times in a row at 3 pips presses something at random.
const BORED_AFTER = 9;
function bored(v) {
  const b = v.tension >= 3 && v.clashRun >= BORED_AFTER;
  if (b) v.boredHit = 1;                              // statistics only: counts the escapes (no draw, no decision)
  return b;
}
function basicBot(rng, pick, relicPrefs, usable) {
  return {
    relic: relicPrefs ? preferRelic(relicPrefs, rng, usable ? 0.15 : 0) : randomRelic(rng),
    pick: pick, after: function () {}, runStart: function () {}, duelStart: function () {},
    draft: function (o) { return draftSimple(o, sharesOf(o), usable || NO_ACTIVES, false, usable ? 0.3 : 0.15, rng); }
  };
}

// Tunables of the adaptive bot (also reachable as --set A.NAME=value for sensitivity checks).
const ADAPT = {
  PAGES: 1, FEED: 0,                                  // the pages (R.Pages): 0 = the book stays shut; how often a bot does as a page says, to grow its ink
  PRIOR_N: 5,          // pseudo-observations behind the per-duel honesty prior
  DECAY: 0.97,         // per observation, per duel table
  RECENT_ALPHA: 0.12,  // EMA of the last few stances, across duels
  RECENT_W: 0.25,      // weight of that EMA in the estimate
  TAU: 0.7,            // softmax temperature of the best response (damage units)
  W_BR: 0.75,          // share of the best response; the rest is the equilibrium mix
  CALLED_FEAR: 1.0,    // EV penalty on the called move
  AHEAD: 1.0,          // planner: weight of the next exchange's value
  SURE: 1,             // adaptive: acts on a blow the law has made certain (never on odds, or on the mind)
  MIND: 1,             // reader: uses the open mind of the still water (0: plays it blind)
  WATCH: 0,            // 1: it has learned which of the two signs slips out with a lie (R.Forge.slip)
  LAW: 1,              // reader: uses the law of a string (0: plays it blind)
  STAKES: 5,           // |payoff| that makes an info active worth spending
  FINISH: 0,           // duel 7 finishers: 0 = by its health, 1 / 2 / 3 = always S / G / F when open
  COIN_EDGE: 0.2       // flip the Coin of Fools when it beats the considered mix by this much
};
const PRIOR_H = [0, 0.88, 0.82, 0.72, 0.62, 0.54, 0.48, 0.42, 0.36, 0.5];

function makeBot(name, rng) {
  let mem = { i: 0 };
  if (name === 'guard') {
    return basicBot(rng, function (v) { return has(v.legalP, 'G') ? 'G' : (has(v.legalP, 'S') ? 'S' : v.legalP[0]); },
      ['relic_dented_buckler', 'relic_ashen_flask']);
  }
  if (name === 'cycle') {
    const b = basicBot(rng, function (v) {
      for (let k = 0; k < 3; k++) {
        const m = CYCLE[(mem.i + k) % 3];
        if (has(v.legalP, m)) { mem.i = (mem.i + k + 1) % 3; return m; }
      }
      return v.legalP[0];
    }, ['relic_ashen_flask']);
    b.duelStart = function () { mem.i = 0; };
    return b;
  }
  if (name === 'wsls') {
    return basicBot(rng, function (v) {
      let m = null;
      if (v.ctx.last === 'W') m = v.ctx.prev1;
      else if (v.ctx.last === 'L') m = LOSES_TO[v.ctx.prevR];          // shift to what beats its last move
      return m && has(v.legalP, m) ? m : rng.pick(v.legalP);
    }, ['relic_ashen_flask']);
  }
  if (name === 'truster') {
    return basicBot(rng, function (v) {
      const m = LOSES_TO[v.tell];
      return has(v.legalP, m) ? m : rng.pick(v.legalP);
    }, ['relic_ashen_flask']);
  }
  if (name === 'habit') {
    return basicBot(rng, function (v) {
      const c = v.ctx, lp = v.legalP;
      if (v.room && v.room.id === 'moon' && v.room.eyes >= 2 && rng.chance(0.6)) { const m = LOSES_TO[LOSES_TO[v.room.bet]]; if (has(lp, m)) return m; }   // anyone sees the eyes
      if (c.turn === 1 && has(lp, 'S') && rng.chance(0.7)) return 'S';
      if (c.last === 'L' && has(lp, 'G') && rng.chance(0.7)) return 'G';
      if (c.last === 'W' && c.prev1 && has(lp, c.prev1) && rng.chance(0.6)) return c.prev1;
      const m = LOSES_TO[v.tell || (v.room && v.room.want)];
      if (has(lp, m) && rng.chance(0.7)) return m;
      return rng.pick(lp);
    }, ['relic_ashen_flask']);
  }
  if (name === 'uniform') {
    return basicBot(rng, function (v) {
      if (v.charges.coin_of_fools > 0 && rng.chance(0.5)) { const m = v.use('coin_of_fools'); if (m) return m; }
      return rng.pick(v.legalP);
    }, ['relic_rusty_nail', 'relic_dented_buckler', 'relic_ashen_flask'], COIN_ONLY);
  }
  if (name === 'mixer') {
    return basicBot(rng, function (v) {
      if (bored(v)) return rng.pick(v.legalP);
      if (v.charges.coin_of_fools > 0 && v.legalP.length === 3) { const m = v.use('coin_of_fools'); if (m) return m; }
      const eq = R.Brain.equilibrium(v.payoff, v.legalR, v.legalP);
      return sampleDist(eq.p, v.legalP, rng);
    }, ['relic_rusty_nail', 'relic_dented_buckler', 'relic_ashen_flask'], COIN_ONLY);
  }
  if (name === 'cover') {                             // never asks what wins: the move that ties or wins against the two likeliest blows
    return basicBot(rng, function (v) {
      const lp = v.legalP, lr = v.legalR, t = v.tell || lr[rng.int(lr.length)], e = v.mind ? LOSES_TO[MOVES.reduce(function (a, m) { return v.mind[m] > v.mind[a] ? m : a; }, 'S')] : BEATS[t];
      const m = lr.length === 2 ? (BEATS[lr[0]] === lr[1] ? lr[0] : lr[1]) : t === e ? LOSES_TO[t] : BEATS[t] === e ? t : e;
      return has(lp, m) ? m : rng.pick(lp);
    }, ['relic_ashen_flask']);
  }
  if (name === 'lines') {                             // a player who does what the screen says: the habit it names, the law of a string, the sign of a lie, else what beats the stance
    return Object.assign(basicBot(rng, function (v) {
      const lp = v.legalP, kn = v.known, t = v.tell, not = v.slip && t && !v.two;
      let out = v.two ? [t, v.two] : kn && kn.law && kn.out.length < 3 ? kn.out : v.legalR;
      if (kn && kn.habit && kn.habit.move && !kn.habit.wary) out = [kn.habit.move]; else if (not) out = out.filter(function (m) { return m !== t; }); else if (t && out.length === 3) out = [t];
      const m = out.length === 1 ? LOSES_TO[out[0]] : out.length === 2 ? (BEATS[out[0]] === out[1] ? out[0] : out[1]) : null;      // of two moves, the one that wins or ties
      return m && has(lp, m) ? m : rng.pick(lp);
    }, ['relic_ashen_flask']), { finish: function (o) { return o.open.G && o.hp * 5 < o.maxHp * 3 ? 'G' : o.open.S ? 'S' : 'F'; } });      // hurt: BREATHE, else CUT DEEP
  }
  if (name === 'adaptive') return makeAdaptive(rng, false);
  if (name === 'reader') return makeAdaptive(rng, true);
  if (name === 'planner') return makeAdaptive(rng, true, true);
  throw new Error('unknown bot ' + name);
}

// A strong human: reads the stance through a running estimate of how often it is honest / a trap /
// a double-bluff in each duel, best-responds to that estimate, and always keeps a share of the
// equilibrium mix so that it never becomes a pattern itself.
// reader: the same player, who also uses what the seventh fight gives away: the law and the stances (known()), and in
// act IV the prediction it can see (one level up).
// What a careful player works out from the room (public information only): odds over the Rival's move, or null.
function roomOdds(v) {
  const r = v.room, o = { S: 0, G: 0, F: 0 };
  if (!r) return null;
  if (r.id === 'leak') {
    const k = r.stirred || !r.last ? 0.5 : (r.turned ? 0.4 : 0.6), b = r.last === 'm' ? 1 - k : k;
    o[v.body] = b; o[v.mirror] = 1 - b;
    return o;
  }
  if (v.habit) { const a = TR.oath(r), l = LOSES_TO[v.habit], d = LOSES_TO[l]; o[v.habit] = a.keep; o[has(v.legalR, l) ? l : v.habit] += a.lie; o[has(v.legalR, d) ? d : v.habit] += a.doubt; return o; }
  if (r.want) {                                      // a strong wind: no stance, but the strip says what it wants
    const eq = R.Brain.equilibrium(v.payoff, v.legalR, v.legalP), u = has(v.legalR, r.want) ? TR.TUNE.draught.urge[r.urge] : 0;
    for (const m of v.legalR) o[m] = (1 - u) * eq.r[m];
    if (u) o[r.want] += u;
    return o;
  }
  if (r.id === 'moon') {
    const k = r.bet && has(v.legalR, LOSES_TO[r.bet]) ? TR.TUNE.moon.k[r.eyes] : 0;
    const eq = R.Brain.equilibrium(v.payoff, v.legalR, v.legalP);
    for (const m of v.legalR) o[m] = (1 - k) * eq.r[m];
    const dp = k && r.eyes >= 2 ? TR.TUNE.moon.deep[r.wary] : 0;
    if (k) { o[LOSES_TO[r.bet]] += k * (1 - dp); if (has(v.legalR, r.bet)) o[r.bet] += k * dp; }
    return o;
  }
  return null;
}
// What a move is worth in the wake beyond the board: the trust it cashes, or the trust it earns.
// The page a bot burns: the one with the least ink, the later one if two have as little.
function leastOf(l) { let b = 0; l.forEach(function (p, i) { if (p.ink <= l[b].ink) b = i; }); return b; }
function habitWorth(v, m, p) {
  if (!v.habit || !v.room) return 0;
  const W = TR.TUNE.wake;
  return m === LOSES_TO[v.habit] ? p * W.trust * v.room.trust : m === v.habit && !v.room.trust ? p * W.trust * 0.5 : 0;
}
// The stance a player leans on in the leak: the one that told the truth last time (turned: the other one).
function trusted(v) {
  const r = v.room;
  if (!v.mirror || r.stirred || !r.last) return v.body;
  return (r.last === 'b') !== r.turned ? v.body : v.mirror;
}
// An order for the bell. first: what the bot would have played as a single move.
function orderFor(name, v, duel, first, rng) {
  if (name === 'adaptive' || name === 'reader') {
    const V = TR.flurryPayoff(duel), h = 0.62; let best = -1e9; const ev = [];
    for (let j = 0; j < 6; j++) {
      let x = 0, z = 0;
      for (let i = 0; i < 6; i++) { const w = (TR.ORDERS[i][0] === v.tells[0] ? (v.room.ear > 1 ? 1 : h) : v.room.ear > 1 ? 0 : (1 - h) / 2) * (!v.tells[2] ? 1 : TR.ORDERS[i][2] === v.tells[2] ? h : (1 - h) / 2) * (!v.tells[1] || TR.ORDERS[i][1] === v.tells[1] ? 1 : 0); x -= w * V[i][j]; z += w; }
      x = z > 0 ? x / z : 0; ev.push(x); best = Math.max(best, x);
    }
    return TR.ORDERS[rng.weighted(ev.map(function (x) { return Math.exp((x - best) / 0.8) + 0.03; }))].split('');
  }
  if (v.tells && v.tells[1] && rng.chance(name === 'uniform' ? 0 : 0.8)) {          // it heard the second blow: anyone answers that
    const mid = LOSES_TO[v.tells[1]], o = MOVES.filter(function (m) { return m !== mid; });
    if (o[1] === first || (o[0] !== first && rng.chance(0.5))) o.reverse();
    return [o[0], mid, o[1]];
  }
  const rest = MOVES.filter(function (m) { return m !== first; });
  if (name !== 'cycle' && name !== 'guard' && rng.chance(name === 'habit' ? 0.3 : 0.5)) rest.reverse();
  return [first].concat(rest);
}
// planner: the reader, who also looks one exchange ahead (view.ahead: the wheel, the toll, the stake, the late mirror).
function makeAdaptive(rng, reader, planner) {
  const A = ADAPT;
  const shape = [];                                   // [duel 1..8, 9 = a blow inside a string] -> decayed counts [honest, trap, double-bluff]
  for (let k = 0; k <= 9; k++) shape.push([0, 0, 0]);
  const recent = [0.7, 0.15, 0.15];
  const q = { S: 0, G: 0, F: 0 }, ev = { S: 0, G: 0, F: 0 }, pr = { S: 0, G: 0, F: 0 };
  const FLIP = { W: 'L', L: 'W', C: 'C' };
  const own = { W: { S: 0, G: 0, F: 0 }, L: { S: 0, G: 0, F: 0 }, C: { S: 0, G: 0, F: 0 }, start: { S: 0, G: 0, F: 0 } };

  function estimate(k, out) {
    const c = shape[k], n = c[0] + c[1] + c[2], ph0 = PRIOR_H[k];
    for (let i = 0; i < 3; i++) {
      const prior = i === 0 ? ph0 : (1 - ph0) / 2;
      out[i] = (1 - A.RECENT_W) * (c[i] + A.PRIOR_N * prior) / (n + A.PRIOR_N) + A.RECENT_W * recent[i];
    }
    return out;
  }

  const est = [0, 0, 0];
  // What a player who reads the screen believes about this blow: q, over the Rival's moves.
  function reason(v, q, eq) {
    const kn = v.known, t = v.tell, i = kn.i;
    if (kn.bow && t) { MOVES.forEach(function (m) { q[m] = m === t ? 1 : 0; }); return; }
    if (!A.LAW) { /* blind */ }
    else if (kn.law && kn.out.length < 3) MOVES.forEach(function (m) { q[m] = has(kn.out, m) ? Math.max(0.15, eq.r[m]) : 0; });
    else if (t && (kn.law === 'one_lie' || kn.law === 'one_truth')) {     // nothing is ruled out yet, but the law gives the odds
      const h = i === 1 ? 0.5 : kn.law === 'one_lie' ? 2 / 3 : 1 / 3;
      MOVES.forEach(function (m) { q[m] = m === t ? h : (1 - h) / 2; });
    }
    if (v.mind && A.MIND) {                                     // it shows what it expects: it leans to whatever beats that
      const x = {}; let best = -Infinity;
      MOVES.forEach(function (r) { x[r] = 0; v.legalP.forEach(function (p) { x[r] += v.mind[p] * v.payoff[r][p]; }); best = Math.max(best, x[r]); });
      MOVES.forEach(function (r) { q[r] *= 0.3 + Math.exp((x[r] - best) / 0.6); });
    }
  }
  function pick(v) {
    const k = v.known && v.known.law ? 9 : v.phase >= 2 ? 8 : v.n, t = v.tell, lp = v.legalP, lr = v.legalR;
    if (bored(v)) return rng.pick(lp);
    // It plays as I would in its seat: its last result is the mirror of mine, so weigh its moves by my own record there.
    const mine = v.mimic ? own[FLIP[v.ctx.last] || 'start'] : null;
    const mineN = mine ? mine.S + mine.G + mine.F : 0;
    const eq = R.Brain.equilibrium(v.payoff, lr, lp);
    estimate(k, est);
    if (v.info.tallyH !== null) {                     // Liar's Tally: the game shows its honesty to the nearest 10%
      const h = Math.min(0.95, Math.max(0.05, v.info.tallyH / 100)), rest = est[1] + est[2];
      est[1] = rest > 0 ? (1 - h) * est[1] / rest : (1 - h) / 2;
      est[2] = 1 - h - est[1];
      est[0] = h;
    }
    let i, m, known = false, sum = 0;
    for (i = 0; i < 3; i++) q[MOVES[i]] = 0;
    for (i = 0; i < lr.length; i++) {
      m = lr[i];
      const f = t === null ? 1 : (m === t ? est[0] : (m === BEATS[t] ? est[1] : est[2]));     // no stance shown: nothing to read
      q[m] = Math.max(0.04, eq.r[m]) * f;
      if (mine) q[m] = f * (mine[m] + 1) / (mineN + 3);
      if (v.odds) q[m] = v.odds[m];
      if (v.page) q[m] = v.page.odds[m] * f;             // what the ink says, then what the stance adds
    }
    if (reader && v.known) reason(v, q, eq);
    else if (A.SURE && v.known && v.known.sure) MOVES.forEach(function (m) { q[m] = m === v.known.sure ? 1 : 0; });   // no reasoning about odds, but it takes what the law leaves certain
    if (A.SURE && v.known && v.known.habit && v.known.habit.move && !v.known.habit.wary) { MOVES.forEach(function (m) { q[m] = m === v.known.habit.move ? 1 : 0; }); known = true; }   // a habit he has already shown
    // stakes: the biggest swing on the board this turn
    let stakes = 0;
    const Z = planner && v.known ? v.ahead() : null;  // what the next exchange is worth to him after each cell
    for (i = 0; i < lr.length; i++) for (let j = 0; j < lp.length; j++) stakes = Math.max(stakes, Math.abs(v.payoff[lr[i]][lp[j]]));
    const spend = stakes >= A.STAKES || v.turn >= 4;

    let stamp = v.info.stamp;                         // Liar's Coin relic (turn 1) is free
    if (v.charges.keyhole > 0 && spend) {
      const seen = v.use('keyhole');
      if (seen) { for (i = 0; i < 3; i++) q[MOVES[i]] = 0; q[seen] = 1; known = true; }
    }
    if (!known && stamp === null && v.charges.truth_candle > 0 && spend) stamp = v.use('truth_candle');
    if (!known && stamp === true) { for (i = 0; i < 3; i++) q[MOVES[i]] = 0; q[t] = 1; known = true; }
    else if (!known && stamp === false) q[t] = 0;
    if (v.two && !known) MOVES.forEach(function (m) { q[m] = m === t || m === v.two ? 0.5 : 0; });
    if (A.WATCH && !v.two && !known && t && !(v.known && v.known.law)) MOVES.forEach(function (m) { const o = m === t ? v.slipOdds.truth : v.slipOdds.lie; q[m] *= v.slip === v.liar ? o : 1 - o; });
    if (!known && v.info.ledger && v.info.ledger.dots >= 2) {
      // Stolen Ledger: it expects `top`, so it leans to the move that beats `top`
      const lean = LOSES_TO[v.info.ledger.top];
      if (q[lean] > 0) q[lean] *= v.info.ledger.dots === 3 ? 2.2 : 1.5;
    }
    for (i = 0; i < 3; i++) sum += q[MOVES[i]];
    if (!(sum > 0)) { for (i = 0; i < lr.length; i++) q[lr[i]] = 1 / lr.length; sum = 1; }
    for (i = 0; i < 3; i++) q[MOVES[i]] /= sum;

    let best = -Infinity;
    for (i = 0; i < lp.length; i++) {
      m = lp[i];
      let x = 0;
      for (let j = 0; j < lr.length; j++) x -= q[lr[j]] * (v.payoff[lr[j]][m] + (Z ? A.AHEAD * Z[lr[j]][m] : 0));
      if (v.called === m && !known) x -= A.CALLED_FEAR;
      x += habitWorth(v, m, q[v.habit] || 0);
      ev[m] = x;
      if (x > best) best = x;
    }
    if (known) { for (i = 0; i < lp.length; i++) if (ev[lp[i]] === best) return lp[i]; }
    if (v.page && A.FEED && v.page.ink < 3 && has(lp, v.page.m) && v.pHp > 8 && rng.chance(A.FEED)) return v.page.m;      // plants a lie

    let z = 0, mixEv = 0;
    for (i = 0; i < 3; i++) pr[MOVES[i]] = 0;
    for (i = 0; i < lp.length; i++) { m = lp[i]; pr[m] = Math.exp((ev[m] - best) / A.TAU); z += pr[m]; }
    for (i = 0; i < lp.length; i++) { m = lp[i]; pr[m] = A.W_BR * pr[m] / z + (1 - A.W_BR) * eq.p[m]; mixEv += pr[m] * ev[m]; }

    if (v.charges.coin_of_fools > 0) {                // a coin turn: uniform move, +2 if it wins
      let coinEv = 0;
      for (i = 0; i < lp.length; i++) coinEv += (ev[lp[i]] + 2 * q[BEATS[lp[i]]]) / lp.length;
      if (coinEv > mixEv + A.COIN_EDGE) { const c = v.use('coin_of_fools'); if (c) return c; }
    }
    return sampleDist(pr, lp, rng);
  }

  function after(v, pm, rm) {
    const k = v.known && v.known.law ? 9 : v.phase >= 2 ? 8 : v.n, t = v.tell;
    own[v.ctx.last || 'start'][pm]++;                                   // what I do after a win / loss / clash / at the start
    if (t === null) return;
    const s = rm === t ? 0 : (rm === BEATS[t] ? 1 : 2);
    const c = shape[k];
    c[0] *= A.DECAY; c[1] *= A.DECAY; c[2] *= A.DECAY; c[s] += 1;
    for (let i = 0; i < 3; i++) recent[i] += A.RECENT_ALPHA * ((i === s ? 1 : 0) - recent[i]);
  }

  return {
    finish: function (o) {                            // hurt: breathe; otherwise cut deep, else take its balance
      const want = [null, 'S', 'G', 'F'][A.FINISH];
      if (want && o.open[want]) return want;
      if (o.open.G && o.hp <= o.maxHp * 0.6) return 'G';
      return o.open.S ? 'S' : o.open.F ? 'F' : 'G';
    },
    relic: preferRelic(['relic_liars_coin', 'relic_dented_buckler', 'relic_rusty_nail', 'relic_ashen_flask'], rng, 0.15), pick: pick, after: after, runStart: function () {}, duelStart: function () {},
    draft: function (o) { return draftAdaptive(o, rng); }
  };
}

// A scripted player (in-process only, used by the sim-scene parity check): it replays what a person did.
// script = { runs: [{ seed, now, finishNow, relicId, moves: ['S'|'G'|'F'|'coin'], drafts: [boonId], burns?: [which page burns at a fire, else the first], blows: ['S'|'G'|'F'|'B'] (how fights 1 to 6 were ended), presses?: ['S'|'G'|'F'|'B'] (the storm's held blow, the row of the ruthless), boss?, rngState? }] }
function makeScripted(script) {
  let ri = -1, mi = 0, di = 0, qi = 0, cur = null;
  function noop() {}
  return {
    relic: function () {                              // called once per run, before runStart: advances the run index
      ri++; cur = script.runs[ri]; mi = 0; di = 0; qi = 0;
      if (!cur) throw new Error('script has no run ' + (ri + 1));
      return cur.relicId || null;
    },
    pick: function (v) {
      const m = cur.moves[mi++];
      if (m === undefined) throw new Error('script ran out of moves in run ' + (ri + 1) + ' (duel ' + v.n + ' phase ' + v.phase + ' turn ' + v.turn + ')');
      if (m !== 'coin') return m;
      const c = v.use('coin_of_fools');
      if (!c) throw new Error('script: the Coin of Fools was refused in run ' + (ri + 1) + ' (duel ' + v.n + ' turn ' + v.turn + ')');
      return c;
    },
    press: function () {                              // the storm's held blow: S, G, F or B (break off)
      const m = (cur.presses || [])[qi++];
      if (m === undefined) throw new Error('script ran out of presses in run ' + (ri + 1));
      return m;
    },
    // The bell: first was the scripted move; a fight that ended early recorded fewer blows, so the rest is filled in.
    order: function (first) {
      const o = [first];
      for (let k = 0; k < 2 && MOVES.indexOf(cur.moves[mi + k]) >= 0 && o.indexOf(cur.moves[mi + k]) < 0; k++) o.push(cur.moves[mi + k]);
      return o.concat(MOVES.filter(function (m) { return o.indexOf(m) < 0; }));
    },
    took: function (blows) { mi += blows - 1; },
    draft: function () {
      const id = cur.drafts[di++];
      if (id === undefined) throw new Error('script ran out of drafts in run ' + (ri + 1));
      return id;
    },
    after: noop, runStart: noop, duelStart: noop,
    burn: function () { return cur.burns && cur.burns.length ? cur.burns.shift() : 0; },
    blow: function () { if (!cur.blows || !cur.blows.length) throw new Error('script ran out of finishing blows in run ' + (ri + 1)); return cur.blows.shift(); },
    finish: function () { return cur.finishers && cur.finishers.length ? cur.finishers.shift() : null; }
  };
}

// ------------------------------------------------------------------ statistics
// One segment = one kind of fight (seg[1..7] = duels 1..7 / phase 1 of the final duel, seg[8] = every later phase
// pooled as 'P2+'; ph[1..MAX_PHASES] = each final-duel phase on its own). Stance counters (tells, honest, trap,
// counter, mirror, rWinShown) count only turns on which a stance was shown; exchange counters count every turn.
function newMv() { return { ex: 0, pWin: 0, rWin: 0 }; }
function newSeg() {
  return {
    n: 0, w: 0, deaths: 0, turns: 0, hpIn: 0, hpOut: 0, tells: 0, honest: 0, trap: 0, rWin: 0, pWin: 0, clash: 0, big7: 0, counter: 0, mirror: 0,
    rWinShown: 0, hist: zeros(HIST), dec: 0, decHist: zeros(HIST), le2dec: 0, le2t: 0, ruptDuels: 0, ruptures: 0, lockDuels: 0, poise: 0, stagger: 0,
    bored: 0, boredPhases: 0, maxClashRun: 0, legalSum: 0, mv: { S: newMv(), G: newMv(), F: newMv() }
  };
}
function newStats() {
  const s = {
    chains: 0, runs: 0, wins: 0, bRuns: zeros(4), bWins: zeros(4), bReach: zeros(4), bScore: zeros(4),
    reach: 0, deathAt: zeros(10), seg: [], lenHist: zeros(64), winTurns: 0, winTurnsHist: zeros(64), turns: 0,
    duels: 0, big7: 0, maxHit: 0, hitHist: zeros(10),
    lifeScore: 0, trust: 0, legalSum: 0, legal2: 0,
    pb: {}, rb: {}, bonN: zeros(7), bonW: zeros(7), relic: {},
    healHist: zeros(16), brkN: 0, brkNet: 0, brkDealt: 0, coinN: 0, coinNet: 0, nocoinN: 0, nocoinNet: 0,
    mirrorHeal: 0, ruptureP: 0, ruptures: 0, ruptDuels: 0, lockDuels: 0, ruptLost: 0, unlockRun: {}, ms: 0,
    coerced: 0, bell: 0, ph: [], ways: {}, pages: { turns: 0, open: 0, full: 0, fed: 0, lie: 0, doubt: 0, wrong: 0, fires: 0 },
    fightHist: zeros(HIST), fightWinHist: zeros(HIST), weigh: { edge: { n: 0, yes: 0, ended: 0 }, page: { n: 0, yes: 0, ended: 0 }, its: { n: 0, yes: 0, ended: 0 }, yours: { n: 0, yes: 0, ended: 0 } }, law: {}, fin: { S: 0, G: 0, F: 0 }, sureN: 0, sureWon: 0, mvt: {}, rule: {}, form: {}, wheel: {}, lead: {}, exch7: 0, stag7: 0, bet: { p: 0, r: 0, n: 0 }, late: { W: 0, L: 0, C: 0 }, hp7: [0, 1, 2, 3, 4, 5, 6].map(function () { return zeros(40); }), hit7: zeros(13), hab: { n: 0, named: 0, won: 0 }, press: { n: 0, asked: zeros(3), won: 0, clash: 0, lost: 0, out: 0, fell: 0, ended: 0 }, row: { n: 0, links: 0, fell: { p: 0, r: 0 }, sum: { p: 0, r: 0 }, ended: { p: 0, r: 0 } }, knot: { n: 0, links: 0, out: 0, fell: { p: 0, r: 0, x: 0 }, sum: { p: 0, r: 0, x: 0 }, ended: { p: 0, r: 0 } }, echo: { n: 0, links: 0, out: 0, fell: { p: 0, r: 0, x: 0 }, sum: { p: 0, r: 0, x: 0 }, ended: { p: 0, r: 0 } }, heave: { n: 0, links: 0, fell: { p: 0, r: 0, x: 0 }, sum: { p: 0, r: 0 }, ended: { p: 0, r: 0 } }, shape: { n: 0, links: 0, found: { p: 0, r: 0 }, came: { p: 0, r: 0 }, sum: { p: 0, r: 0 }, ended: { p: 0, r: 0 } }   // the seventh fight as a whole
  };
  for (let k = 0; k <= 8; k++) s.seg.push(newSeg());
  for (let k = 0; k <= MAX_PHASES; k++) s.ph.push(newSeg());
  return s;
}
// Sums, element-wise for arrays, recursively for objects; max for any key named max<Name> or <name>Streak.
const MAX_KEY = /^max[A-Z]|Streak$/;
function merge(a, b) {
  for (const k in b) {
    const v = b[k];
    if (typeof v === 'number') a[k] = MAX_KEY.test(k) ? Math.max(a[k] || 0, v) : (a[k] || 0) + v;
    else if (Array.isArray(v)) {
      if (!a[k]) a[k] = [];
      for (let i = 0; i < v.length; i++) {
        if (typeof v[i] === 'number') a[k][i] = (a[k][i] || 0) + v[i];
        else { if (!a[k][i]) a[k][i] = {}; merge(a[k][i], v[i]); }
      }
    } else if (v && typeof v === 'object') { if (!a[k]) a[k] = {}; merge(a[k], v); }
  }
  return a;
}
function bucketOf(runNo) { for (let i = 0; i < 4; i++) if (runNo >= BUCKETS[i][0] && runNo <= BUCKETS[i][1]) return i; return 3; }
function boonRow(tbl, id) { return tbl[id] || (tbl[id] = { n: zeros(7), w: zeros(7) }); }

// ------------------------------------------------------------------ commit records (sim-scene parity)
// canon(v): object keys sorted at every depth, arrays kept in order (integer-like keys enumerate numerically in JS).
function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') {
    const o = {};
    Object.keys(v).sort().forEach(function (k) { o[k] = canon(v[k]); });
    return o;
  }
  return v;
}
function plain(x) { return x === undefined ? null : JSON.parse(JSON.stringify(x)); }
// commitRecord(q): the exact brain.commit input as plain JSON, taken BEFORE the commit (rngState = the dice state
// the seal will draw from). The scene side of a parity check builds the same record from its own q.
function commitRecord(q) {
  const c = q.ctx || {};
  const qq = { ctx: plain(q.ctx), payoff: plain(q.payoff), legalR: plain(q.legalR), legalP: plain(q.legalP), exploit: q.exploit, honestyBase: q.honestyBase };
  if (q.noTell) qq.noTell = true;
  if (q.mimic) qq.mimic = plain(q.mimic);
  if (q.force) qq.force = plain(q.force);
  return { duel: c.duel, phase: c.phase, turn: c.turn, q: qq, rngState: q.rng && typeof q.rng.state === 'function' ? q.rng.state() : null };
}
// commitInput(q): the same record as one canonical JSON string (what parity compares).
function commitInput(q) { return JSON.stringify(canon(commitRecord(q))); }

function countTurn(g, shown, sealed, pm, res, nLegal) {
  if (shown) {                                        // stance statistics: only turns on which a stance was shown
    g.tells++;
    if (sealed.honest) g.honest++; else if (sealed.move === BEATS[sealed.tell]) g.trap++;
    if (pm === LOSES_TO[sealed.tell]) g.counter++; else if (pm === sealed.tell) g.mirror++;
  }
  const mv = g.mv[pm];
  mv.ex++;
  if (res.clash) g.clash++;
  else if (res.winner === 'r') { g.rWin++; mv.rWin++; if (shown) g.rWinShown++; }
  else { g.pWin++; mv.pWin++; }
  g.legalSum += nLegal;
}
function endFight(g, f) {
  if (f.won) g.w++; else if (f.over === 'r') g.deaths++;
  g.turns += f.turns; g.hpOut += f.hpOut;
  g.hist[Math.min(HIST - 1, f.turns)]++;
  g.dec += f.dec; g.decHist[Math.min(HIST - 1, f.dec)]++;
  if (f.dec <= 2) g.le2dec++;
  if (f.turns <= 2) g.le2t++;
  if (f.big) g.big7++;
  if (f.rupt) g.ruptDuels++;
  g.ruptures += f.rupt;
  if (f.locked) g.lockDuels++;
  g.bored += f.bored; if (f.bored) g.boredPhases++;
  if (f.maxRun > g.maxClashRun) g.maxClashRun = f.maxRun;
}

// ------------------------------------------------------------------ one chain of sequential runs
// job = { bot, tag, seed, runs, unlocks:'natural'|'all', pre:{p:[],r:[]}|null, force:[ids]|null, forceR:[ids]|null, trace:bool,
//         idx: job index (results merge in this order), boss: face id (default: --set boss),
//         noTiming: never reads the clock }
// In-process only (the CLI never sets these):
//   meta       starting meta (deep-copied; seenTutorial is still forced true)
//   brain      a serialized brain for R.Brain.create (default null = a fresh brain)
//   commitLog  true: result.commitLog = commitRecord(q) for every seal, in order, and result.commits = the same as
//              commitInput strings
//   script     { runs: [...] } replays a person's runs (makeScripted); with a script the face comes from meta unless
//              runs[i].boss is given, and RUN.finish uses runs[i].finishNow
//   record     true: result.script = what this chain did, in the script format (replayable; moves and drafts only)
//   tap(info)  called every turn after the bot's view is built and before it picks; it must not mutate anything
function runChain(job) {
  const timing = !job.noTiming;
  const t0 = timing ? Date.now() : 0;
  const face = job.boss || BOSS;
  if (FACE_IDS.indexOf(face) < 0) throw new Error('unknown boss ' + face);
  const st = newStats();
  st.chains = 1;
  let brain = R.Brain.create(job.brain === undefined ? null : job.brain);
  const arrivals = job.arrivals ? [] : null, from = job.from || null;   // see runFinal
  const meta = job.meta ? JSON.parse(JSON.stringify(job.meta)) : RUN.defaultMeta();
  meta.seenTutorial = true;                           // the scripted first duel is not simulated
  if (job.unlocks === 'all') { RUN.UNLOCKS.forEach(function (u) { meta.unlocked[u.id] = true; }); meta.altar.law = ALTAR.LAWS.length; }
  const botRng = R.RNG.create(hash32(job.seed, job.bot, 'bot'));
  const script = job.script || null;
  const bot = script ? makeScripted(script) : makeBot(job.bot, botRng);
  const trace = job.trace ? [] : null;
  const clog = job.commitLog === true ? [] : null, commits = clog ? [] : null;
  if (clog) {                                         // logged where the brain is asked, after the room or the altar has had its say
    const commit0 = brain.commit;
    brain.commit = function (q) { const rec = commitRecord(q); clog.push(rec); commits.push(JSON.stringify(canon(rec))); return commit0.apply(brain, arguments); };
  }
  const recRuns = job.record === true ? [] : null;
  let recRun = null;
  const view = { info: { stamp: null, ledger: null, tallyH: null }, rng: botRng };
  let cur = null;                                     // per-turn harness state reachable from view.use
  view.use = function (id) {                          // as the scene's room.deny: no coin at the bell, no honesty without a stance
    const kind = (B.byId[id].active || {}).kind;
    if (cur.duel.trial && ((kind === 'coin' && cur.sealed.flurry) || (kind === 'honesty' && !cur.sealed.tell))) return null;
    const r = C.useActive(cur.duel, id);
    if (!r || !r.ok) return null;
    if (r.kind === 'coin') { cur.coin = true; cur.forced = cur.rng.pick(cur.legalP); return cur.forced; }   // as the scene: gameplay rng
    if (r.kind === 'glimpse') return cur.sealed.move;
    if (r.kind === 'honesty') return cur.sealed.honest;
    return null;
  };

  // Everything it reads is on the screen: the rules, both fighters, the wheel, the count, the stake, the last move. The
  // blows still sealed in a string are in the copies but nothing below looks at them (payoff() does not depend on them).
  view.ahead = function () {
    const out = {}, lp = view.legalP, lr = view.legalR;
    MOVES.forEach(function (rm) {
      out[rm] = { S: 0, G: 0, F: 0 };
      if (!has(lr, rm)) return;
      lp.forEach(function (pm) {
        const c = C.clone(cur.duel);
        C.resolve(c, pm, rm);
        if (!c.over) C.beginTurn(c);
        if (c.over) return;
        out[rm][pm] = R.Brain.equilibrium(C.payoff(c), C.legal(c, 'r'), C.legal(c, 'p')).value;
      });
    });
    return out;
  };

  // The row of the ruthless (red7.js): the same calls in the same order as src/scenes/_red7.js, and the same view of it as of a held blow.
  function rowOn(run, duel, rng) {
    while (ROW.of(duel)) {
      const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = ROW.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = ROW.odds(duel);
      const m = bot.press ? bot.press() : rowPick(sealed.tell, brain.honesty(o.truth), o, C.legal(duel, 'p'), C.legal(duel, 'r'));
      if (!has(C.legal(duel, 'r'), sealed.move)) throw new Error('the Rival sealed an illegal move ' + sealed.move + ' in a row in turn ' + duel.turn);
      if (recRun) (recRun.presses = recRun.presses || []).push(m);
      st.row.links++;
      const r = m === 'B' ? null : ROW.play(duel, m, sealed.move), f = m === 'B' ? ROW.out(duel) : r.fall;
      if (r) { brain.observe(ctx, sealed.tell, m, sealed.move, MOVES); R.Forge.noteSlip(run, duel, r.turn, sealed); }
      if (f) { st.row.fell[f.side]++; st.row.sum[f.side] += f.n; if (duel.over) st.row.ended[duel.over]++; }
    }
  }
  function rowPick(tell, h, o, lp, lr) {
    if (job.bot === 'uniform') return lp.concat('B')[botRng.int(lp.length + 1)];
    const worth = (mine, n) => mine ? n + (n >= o.hp ? 12 : 0) : -(o.last ? n + (n >= o.php ? 40 : 0) : n * 0.75 + (n / 2 >= o.php ? 40 : 0)), lies = lr.filter(function (r) { return r !== tell; }).length;
    let best = 'B', top = o.side === 'p' ? o.pot : -(o.out + (o.outDead ? 60 : 0));
    lp.forEach(function (m) {
      let v = 0;
      lr.forEach(function (r) { const p = lies === lr.length ? 1 / lies : r === tell ? (lies ? h : 1) : (1 - h) / lies; v += p * (m === r ? worth(o.side === 'p', o.tie) : BEATS[m] === r ? worth(true, o.win) + o.feed : worth(false, o.lose)); });
      if (v > top) { top = v; best = m; }
    });
    return best;
  }

  // The Scale and the Page (weigh7.js): one answer, and all of what it does is on the screen.
  function weighOn(duel) {
    const o = WEIGH.odds(duel), p = duel.p.hp, r = duel.r.hp, full = p / duel.p.maxHp;
    const m = bot.press ? bot.press() : job.bot === 'uniform' ? (botRng.int(2) ? 'S' : 'G') : o.id === WEIGH.EDGE ? (p <= 4 || p < r ? 'S' : 'G') : o.yes.r >= r || (o.id === WEIGH.PAGE ? full > 0.55 : o.who === 'r' ? p > 6 : full > 0.6 || r <= o.yes.r + 2) ? 'S' : 'G';
    if (recRun) (recRun.presses = recRun.presses || []).push(m);
    const k = st.weigh[o.id === WEIGH.EDGE ? 'edge' : o.id === WEIGH.PAGE ? 'page' : o.who === 'r' ? 'its' : 'yours']; k.n++; if (m === 'S') k.yes++;
    WEIGH.play(duel, m); if (duel.over) k.ended++;
  }
  // The house of the Toll (heave7.js): as src/scenes/_heave7.js. What each has left is on the screen, and there is no way out of it. The brain is not told:
  // how much breath somebody takes says nothing about how he strikes.
  function heaveOn(run, duel, rng) {
    while (HEAVE.of(duel)) {
      const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = HEAVE.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = HEAVE.odds(duel), ends = HEAVE.payoff(duel);
      const m = bot.press ? bot.press() : heavePick(sealed.tell, brain.honesty(o.truth), o, ends);
      if (!has(o.his, sealed.move)) throw new Error('the Rival sealed more breath than it has ' + sealed.move + ' in turn ' + duel.turn);
      if (recRun) (recRun.presses = recRun.presses || []).push(m);
      st.heave.links++;
      const r = HEAVE.play(duel, m, sealed.move); R.Forge.noteSlip(run, duel, r.turn, sealed);
      [r.one, r.last].forEach(function (q) { if (!q) return; const side = q.winner === 'p' ? 'r' : q.winner === 'r' ? 'p' : 'x'; st.heave.fell[side]++; if (q.n) st.heave.sum[side] += q.n; });
      if (duel.over) st.heave.ended[duel.over]++;
    }
  }
  function heavePick(tell, h, o, ends) {
    if (job.bot === 'uniform') return o.can[botRng.int(o.can.length)];
    const lies = o.his.filter(function (r) { return r !== tell; }).length; let best = o.can[0], top = -Infinity;
    o.can.forEach(function (m) {
      let v = 0; o.his.forEach(function (r) { v -= (!lies ? 1 : lies === o.his.length ? 1 / lies : r === tell ? h : (1 - h) / lies) * ends[r][m]; });
      if (v > top + 1e-9) { top = v; best = m; }
    });
    return best;
  }

  // The shapes of the Thief (shape7.js): as src/scenes/_shape7.js. Which places are left, what he shows and whether he was heard to step over is on the screen.
  // Where somebody hides says nothing about how he strikes, so the brain is not told.
  function shapeOn(run, duel, rng) {
    let seen = null;                                    // what he showed at the first cut: with the step it says more than the second alone
    while (SHAPE.of(duel)) {
      const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = SHAPE.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = SHAPE.odds(duel), ends = SHAPE.payoff(duel);
      const h = brain.honesty(o.truth), m = bot.press ? bot.press() : shapePick(sealed.tell, h, o, ends, o.n && o.hides === 'r' ? seen : null, sealed.step);
      if (!has(o.can, sealed.move)) throw new Error('the Rival sealed a place that is gone ' + sealed.move + ' in turn ' + duel.turn);
      if (recRun) (recRun.presses = recRun.presses || []).push(m);
      st.shape.links++; seen = { tell: sealed.tell, h: h };
      const r = SHAPE.play(duel, m, sealed.move); R.Forge.noteSlip(run, duel, r.turn, sealed);
      if (r.side) { st.shape[r.found ? 'found' : 'came'][r.side]++; st.shape.sum[r.side] += r.n; }
      if (duel.over) st.shape.ended[duel.over]++;
    }
  }
  function shapePick(tell, h, o, ends, seen, step) {
    if (job.bot === 'uniform') return o.can[botRng.int(o.can.length)];
    const p = {}; let best = o.can[0], top = -Infinity, sum = 0;
    o.can.forEach(function (r) {
      const was = o.can.filter(function (x) { return (x !== r) === !!step; })[0];         // where he stood at the first cut, if he is at r now
      p[r] = (r === tell ? h : (1 - h) / Math.max(1, o.can.length - 1)) * (!seen ? 1 : was === seen.tell ? seen.h : (1 - seen.h) / 2); sum += p[r];
    });
    o.can.forEach(function (m) { let v = 0; o.can.forEach(function (r) { v -= p[r] / sum * ends[r][m]; }); if (v > top + 1e-9) { top = v; best = m; } });
    return best;
  }

  // The same second again (echo7.js): as src/scenes/_echo7.js. Who stands there and what is on its way is on the screen; the bot weighs it as it does the strings.
  function echoOn(run, duel, rng) {
    while (ECHO.of(duel)) {
      const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = ECHO.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = ECHO.odds(duel), ends = ECHO.payoff(duel);
      const m = bot.press ? bot.press() : knotPick(sealed.tell, brain.honesty(o.truth), o, MOVES, MOVES, ends);
      if (recRun) (recRun.presses = recRun.presses || []).push(m);
      st.echo.links++;
      const r = m === 'B' ? null : ECHO.play(duel, m, sealed.move), f = m === 'B' ? ECHO.out(duel) : r.fall;
      if (r) { brain.observe(ctx, sealed.tell, m, sealed.move, MOVES); R.Forge.noteSlip(run, duel, r.turn, sealed); }
      if (f) { st.echo.fell[f.side || 'x']++; st.echo.sum[f.side || 'x'] += f.n; if (m === 'B') st.echo.out++; if (duel.over) st.echo.ended[duel.over]++; }
    }
  }
  // The strings of the Wager (knot7.js): the same calls in the same order as src/scenes/_knot7.js. The bot sees every string, as the player does, and
  // weighs them to the end.
  function knotOn(run, duel, rng) {
    while (KNOT.of(duel)) {
      const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = KNOT.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = KNOT.odds(duel), ends = KNOT.payoff(duel), lp = KNOT.legal(duel, 'p');
      const m = bot.press ? bot.press() : knotPick(sealed.tell, brain.honesty(o.truth), o, lp, KNOT.legal(duel, 'r'), ends);
      if (!has(KNOT.legal(duel, 'r'), sealed.move)) throw new Error('the Rival sealed a move without a string ' + sealed.move + ' in turn ' + duel.turn);
      if (recRun) (recRun.presses = recRun.presses || []).push(m);
      st.knot.links++;
      const r = m === 'B' ? null : KNOT.play(duel, m, sealed.move), f = m === 'B' ? KNOT.out(duel) : r.fall;
      if (r) { brain.observe(ctx, sealed.tell, m, sealed.move, lp); R.Forge.noteSlip(run, duel, r.turn, sealed); }
      if (f) { st.knot.fell[f.side || 'x']++; st.knot.sum[f.side || 'x'] += f.n; if (m === 'B') st.knot.out++; if (duel.over) st.knot.ended[duel.over]++; }
    }
  }
  function knotPick(tell, h, o, lp, lr, ends) {
    if (job.bot === 'uniform') return lp.concat('B')[botRng.int(lp.length + 1)];
    const lies = lr.filter(function (r) { return r !== tell; }).length;
    let best = 'B', top = o.lead > 0 ? o.out : -o.out;
    lp.forEach(function (m) {
      let v = 0;
      lr.forEach(function (r) { v -= (lies === lr.length ? 1 / lies : r === tell ? (lies ? h : 1) : (1 - h) / lies) * ends[r][m]; });
      if (v > top) { top = v; best = m; }
    });
    return best;
  }

  // A blow held in the air (press7.js): the same calls in the same order as src/scenes/_press7.js. The bot sees the stance, how
  // honest he has been and what is on the buttons; a bot that plays at random also breaks off at random.
  function pressOn(run, duel, rng) {
    while (PRESS.of(duel)) {
      const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = PRESS.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = PRESS.odds(duel);
      const m = bot.press ? bot.press() : pressPick(sealed.tell, brain.honesty(o.truth), o, C.legal(duel, 'p'), C.legal(duel, 'r'));
      if (!has(MOVES, sealed.move)) throw new Error('the Rival sealed an illegal move ' + sealed.move + ' under a held blow in turn ' + duel.turn);
      if (recRun) (recRun.presses = recRun.presses || []).push(m);
      st.press.asked[PRESS.of(duel).n]++;
      if (m === 'B') { const x = PRESS.out(duel); st.press.out++; st.press.fell += x.n; if (duel.over) st.press.ended++; break; }
      const r = PRESS.play(duel, m, sealed.move);
      brain.observe(ctx, sealed.tell, m, sealed.move, MOVES);
      R.Forge.noteSlip(run, duel, r.turn, sealed);
      if (r.winner === 'p') st.press.won++; else if (r.clash) st.press.clash++; else st.press.lost++;
      if (r.fall) st.press.fell += r.fall.n;
      if (duel.over) st.press.ended++;
    }
  }
  function pressPick(tell, h, o, lp, lr) {
    if (job.bot === 'uniform') return lp.concat('B')[botRng.int(lp.length + 1)];
    let best = 'B', top = 0;
    const lies = lr.filter(function (r) { return r !== tell; }).length;
    lp.forEach(function (m) {
      let v = 0;
      lr.forEach(function (r) { const p = lies === lr.length ? 1 / lies : r === tell ? (lies ? h : 1) : (1 - h) / lies; if (BEATS[m] === r) v += p * (o.ends ? o.carryWin - o.carry : o.gain); else if (m === r) v -= p * (o.held - o.tie); else v -= p * (o.hit + o.held - o.keep + (o.dead ? 50 : 0)); });
      if (v > top) { top = v; best = m; }
    });
    return best;
  }

  function fight(run, rng, k) {
    const duel = run.duel, seg = st.seg[k], ph = duel.n === 7 ? st.ph[duel.phase] : null;
    const mid = duel.altar ? String(duel.altar.act) : null, mt = mid ? st.mvt[mid] || (st.mvt[mid] = { n: 0, w: 0, t: 0, stagger: 0, poise: 0, resisted: 0, unlearned: 0, held: 0, burned: 0, dmgP: 0, dmgR: 0, hpIn: 0, rang: 0, hist: zeros(HIST) }) : null;
    if (duel.altar) { const h7 = st.hp7[duel.phase]; h7[Math.min(39, duel.p.hp)]++; }
    let rang = 0;
    if (mt) { mt.n++; mt.hpIn += duel.p.hp; }
    let turns = 0, big = false, brkLeft = 0, clashRun = 0, rupt = 0, locked = false, dec = 0, boredN = 0, maxRun = 0;
    seg.n++; seg.hpIn += duel.p.hp;
    if (ph) { ph.n++; ph.hpIn += duel.p.hp; }
    bot.duelStart();
    for (;;) {
      C.beginTurn(duel);
      if (duel.over) break;
      const ctx = C.ctx(duel), legalP = C.legal(duel, 'p'), legalR = C.legal(duel, 'r');
      const cfg = RUN.cfg(run, duel);
      let called = null;
      if (C.callsOf(duel) && duel.turn % 3 === 2) called = argmaxMove(brain.predict(ctx, legalP), legalP);
      duel.intel.called = called;
      if (ADAPT.PAGES) PG.turn(run, duel); else duel.page = null;      // as scenes/_trials.js
      let payoff = C.payoff(duel);
      const noStance = duel.stance === 'none';
      const cq = { ctx: ctx, payoff: payoff, legalR: legalR, legalP: legalP, exploit: cfg.exploit, honestyBase: cfg.honesty, rng: rng };
      if (noStance) cq.noTell = true;                                   // as scenes/duel.js turn()
      if (duel.mimic) cq.mimic = C.ctx(duel, 'r');
      if (duel.altar && (duel.altar.soul === 'G' || duel.altar.guess) && !duel.altar.word) ALTAR.give(duel, wordOf(duel));
      const sealed = duel.altar ? ALTAR.seal(duel, brain, cq) : TR.seal(duel, brain, cq);
      const kn = duel.altar ? ALTAR.known(duel) : null;
      const hidden = noStance || sealed.tell === null || (!!duel.altar && !sealed.shown);       // a string may hide a stance
      if (!has(legalR, sealed.move)) {                                  // the harness never coerces a seal silently
        st.coerced++;
        throw new Error('the Rival sealed an illegal move ' + sealed.move + ' (legal ' + legalR.join(',') + ') in duel ' + duel.n + ' phase ' + duel.phase + ' turn ' + duel.turn);
      }

      // ---- the player's window: public information only
      const inf = C.info(duel);
      if (duel.trial) Object.assign(inf, TR.info(duel, inf));
      view.n = duel.n; view.phase = duel.phase; view.turn = duel.turn; view.ctx = ctx; view.legalP = legalP; view.legalR = legalR;
      view.clashRun = clashRun; if (duel.tension >= 3 && clashRun >= BORED_AFTER) locked = true;
      if (duel.altar) duel.altar.sign = duel.n === 7 && !duel.altar.soul && !duel.altar.play && !!R.Forge.slip(run, duel, duel.turn, sealed);      // the sign that this stance is a lie, as the scene sets it
      if (duel.altar && (duel.altar.sign || duel.altar.lesson && sealed.shown && !sealed.two && sealed.tell)) { duel.intel.tell = sealed.shown && !sealed.two ? sealed.tell : null; if (duel.altar.sign || R.Lesson7.waits(duel)) payoff = C.payoff(duel); duel.intel.tell = null; }      // the buttons say what a tie costs now, and what it waits for
      view.called = called; view.payoff = payoff; view.tension = duel.tension;
      const flur = !!sealed.flurry;
      view.room = TR.view(duel); view.body = sealed.tell; view.mirror = sealed.mirror || null; view.habit = sealed.habit || null; view.tells = sealed.tells || null;
      view.odds = roomOdds(view); view.page = duel.page ? { m: duel.page.m, a: duel.page.a, b: duel.page.b, ink: duel.page.ink, odds: PG.odds(duel) } : null;
      view.tell = sealed.mirror ? trusted(view) : hidden ? null : sealed.tell;
      view.slip = R.Forge.slip(run, duel, duel.turn, sealed); view.liar = ADAPT.WATCH ? R.Forge.slips(run).a : null; view.slipOdds = ADAPT.WATCH ? R.Forge.slipOdds(run, duel) : null;
      view.two = sealed.two || null;                                      // public: he stands there twice
      view.mimic = !!duel.mimic;                                        // public: the rule card says it plays as you do
      view.known = kn; view.mind = duel.altar ? ALTAR.mind(duel, sealed) : null; view.poise = duel.altar ? { p: duel.altar.poise.p, r: duel.altar.poise.r } : null;
      view.pHp = duel.p.hp; view.rHp = duel.r.hp; view.pBoons = duel.p.boons; view.rBoons = duel.r.boons; view.charges = duel.p.charges;
      view.info.stamp = inf.coinTurn1 && !hidden ? sealed.honest : null;
      view.info.ledger = inf.ledger ? { top: sealed.top, dots: sealed.confidence > 0.66 ? 3 : sealed.confidence > 0.33 ? 2 : 1 } : null;
      view.info.tallyH = (!inf.ledger && inf.tally) ? Math.round(brain.honesty(cfg.honesty) * 10) * 10 : null;
      if (job.tap) {
        job.tap({ n: duel.n, phase: duel.phase, turn: duel.turn, called: called, guardBroken: duel.p.status.guardBroken, tension: duel.tension, noStance: noStance, inf: inf,
                  honestyPct: Math.round(brain.honesty(cfg.honesty) * 10) * 10, top: sealed.top, confidence: sealed.confidence, honest: sealed.honest,
                  info: JSON.parse(JSON.stringify(view.info)) });
      }
      cur = { duel: duel, sealed: sealed, legalP: legalP, rng: rng, coin: false, forced: null };
      const coinAvail = duel.p.charges.coin_of_fools > 0;
      view.boredHit = 0;
      let pm = bot.pick(view), order = null;
      if (flur) { order = script ? bot.order(pm) : orderFor(job.bot, view, duel, pm, botRng); pm = order[0]; cur.forced = null; cur.coin = false; }
      if (duel.altar && duel.altar.play && !script && botRng.chance(RECALL)) { const y = duel.altar.play.seq[duel.altar.play.i].blow; if (y !== 'B' && has(legalP, LOSES_TO[y])) pm = LOSES_TO[y]; }      // its own memory of the run, not the seal
      if (duel.altar && duel.altar.word && !script && has(legalP, duel.altar.word) && botRng.chance(KEEPS)) pm = duel.altar.word;
      if (cur.forced) pm = cur.forced;
      if (!flur && !has(legalP, pm)) throw new Error(job.bot + ' picked an illegal move ' + pm);
      if (recRun) recRun.moves.push(cur.coin ? 'coin' : pm);

      duel.intel.honest = sealed.honest; duel.intel.tell = duel.trial ? TR.believed(duel, sealed) : sealed.two || duel.altar && !sealed.shown ? null : sealed.tell || null; duel.intel.pred = sealed.pred; duel.intel.coin = cur.coin;
      TR.open(duel, sealed);
      const rs = flur ? TR.flurry(duel, order, sealed) : [C.resolve(duel, pm, sealed.move)];
      const res = rs[0];
      if (flur) st.bell += rs.length;
      if (flur && script) bot.took(rs.length);
      if (recRun) for (let fi = 1; fi < rs.length; fi++) recRun.moves.push(order[fi]);
      const bad = rs.findIndex(function (r, i) { return r.rm !== (flur ? sealed.flurry[i] : sealed.move) || (r.events || []).some(function (e) { return e && e.t === 'note' && e.side === 'r'; }); });
      if (bad >= 0) {
        st.coerced++;
        throw new Error('the Rival sealed move ' + (flur ? sealed.flurry[bad] : sealed.move) + ' was replaced at resolve by ' + rs[bad].rm + ' in duel ' + duel.n + ' phase ' + duel.phase + ' turn ' + res.turn);
      }
      if (duel.altar) brain.observe(ctx, hidden || sealed.two ? null : sealed.tell, pm, sealed.move, legalP);
      else brain.observe(ctx, hidden || sealed.habit || sealed.mirror ? null : sealed.tell, pm, sealed.move);                    // as scenes/_trials.js
      const sg = RUN.record(run, meta, res, sealed);
      if (!sealed.flurry && duel.n < 7) { st.pages.turns++; if (sg.page) { st.pages.open++; st.pages[sg.page.how]++; if (sg.page.ink === 3) st.pages.full++; } }
      bot.after(view, pm, sealed.move, res);
      if (duel.altar && PRESS.can(duel, res)) { PRESS.open(duel, res); st.press.n++; pressOn(run, duel, rng); }
      if (duel.altar && ROW.can(duel, res)) { ROW.open(duel, res); st.row.n++; rowOn(run, duel, rng); }
      if (duel.altar && KNOT.can(duel, res)) { KNOT.open(duel, res); st.knot.n++; knotOn(run, duel, rng); }
      if (duel.altar && ECHO.can(duel, res)) { ECHO.open(duel, res); st.echo.n++; echoOn(run, duel, rng); }
      if (duel.altar && SHAPE.can(duel, res)) { SHAPE.open(duel, res); st.shape.n++; shapeOn(run, duel, rng); }
      if (duel.altar && WEIGH.of(duel)) weighOn(duel);
      if (duel.altar && HEAVE.can(duel, res)) { HEAVE.open(duel, res); st.heave.n++; heaveOn(run, duel, rng); }
      for (let fi = 1; fi < rs.length; fi++) {
        const fr = rs[fi]; RUN.record(run, meta, fr, null); turns++; if (!fr.clash) dec++;
        countTurn(seg, false, sealed, order[fi], fr, 3);
        if (fr.winner === 'r') { st.hitHist[Math.min(9, fr.dmgP)]++; if (fr.dmgP > st.maxHit) st.maxHit = fr.dmgP; if (fr.dmgP >= 7) big = true; }
      }

      // ---- statistics (the harness may look at everything)
      turns++;
      countTurn(seg, !hidden, sealed, pm, res, legalP.length);
      if (ph) countTurn(ph, !hidden, sealed, pm, res, legalP.length);
      if (ph && res.stagger) ph.stagger++;
      if (ph && res.finish === 'poise') ph.poise++;
      if (mt) { mt.t++; if (res.doubled) rang = 1; st.hit7[Math.min(12, res.dmgP)]++; if (res.habit) { st.hab.n++; if (kn.habit) { st.hab.named++; if (res.winner === 'p') st.hab.won++; } } if (res.stagger) mt.stagger++; if (res.finish === 'poise') mt.poise++; if (res.resisted) mt.resisted++; if (res.unlearned) mt.unlearned++; if (res.held) mt.held++; if (res.burned) mt.burned++; mt.dmgP += res.dmgP; mt.dmgR += res.dmgR; if (res.bet) { st.bet.n++; if (res.bet.won) st.bet[res.bet.won]++; } if (res.late) st.late[res.late.result]++; }
      if (kn && kn.sure) { st.sureN++; if (res.winner === 'p') st.sureWon++; }
      if (!res.clash) dec++;
      if (view.boredHit) boredN++;
      st.legalSum += legalP.length; if (legalP.length === 2) st.legal2++;
      if (res.winner === 'r') {
        st.hitHist[Math.min(9, res.dmgP)]++;
        if (res.dmgP > st.maxHit) st.maxHit = res.dmgP;
        if (res.dmgP >= 7) big = true;
      }
      const net = res.dmgR - res.dmgP;
      if (brkLeft > 0) { st.brkNet += net; st.brkDealt += res.dmgR; brkLeft--; }
      if (res.brokenR > 0) { st.brkN++; brkLeft = res.brokenR; }
      if (cur.coin) { st.coinN++; st.coinNet += net; } else if (coinAvail) { st.nocoinN++; st.nocoinNet += net; }
      clashRun = res.clash ? clashRun + 1 : 0;
      if (clashRun > maxRun) maxRun = clashRun;
      if (res.rupture) { st.ruptureP += res.dmgP; st.ruptures++; rupt++; }
      if (res.clash && res.healP > 0) st.mirrorHeal += res.healP;
      if (trace) trace.push('  d' + duel.n + (duel.phase === 2 ? 'b' : '') + (duel.altar ? 'a' + duel.altar.act : '') + ' t' + res.turn + (sealed.beat === 0 || sealed.beat ? ' [' + kn.law + ' ' + (sealed.beat + 1) + '/3 out ' + kn.out.join('') + ']' : '') + ' tell ' + (hidden ? '-' : sealed.tell) + ' R ' + sealed.move + ' P ' + pm +
        (called ? ' called ' + called : '') + ' -> ' + (res.clash ? 'clash' : res.winner) + ' dmgP ' + res.dmgP + ' dmgR ' + res.dmgR + ' hp ' + duel.p.hp + '/' + duel.r.hp + ' T' + duel.tension + ' ' + sealed.mode + (duel.altar ? ' poise ' + duel.altar.poise.p + '/' + duel.altar.poise.r + (duel.altar.stolen ? ' stolen ' + duel.altar.stolen : '') + (res.finish ? ' ' + res.finish : '') : ''));
      if (turns > 200) {
        throw new Error('duel over 200 turns: ' + JSON.stringify({ n: duel.n, phase: duel.phase, tension: duel.tension, p: duel.p, r: duel.r, payoff: payoff, tell: sealed.tell, move: sealed.move, pm: pm, mode: sealed.mode }));
      }
      if (duel.over) break;
    }
    const won = duel.over === 'p';
    if (duel.trial) { const w = duel.trial.way || 'lost', tw = st.ways[duel.trial.id] || (st.ways[duel.trial.id] = {}); tw[w] = (tw[w] || 0) + 1; if (duel.trial.turned) tw.turned = (tw.turned || 0) + 1; }
    const f = { won: won, over: duel.over, turns: turns, hpOut: Math.max(0, duel.p.hp), dec: dec, big: big, rupt: rupt, locked: locked, bored: boredN, maxRun: maxRun };
    endFight(seg, f);
    if (ph) endFight(ph, f);
    if (mt && won) mt.w++;
    if (mt) { mt.rang += rang; if (won) mt.hist[Math.min(HIST - 1, turns)]++; }
    if (duel.altar && duel.altar.act === 4) { const q4 = st.rule[duel.altar.rule] || (st.rule[duel.altar.rule] = { n: 0, w: 0, t: 0 }); q4.n++; q4.t += turns; if (won) q4.w++; }
    st.lenHist[Math.min(63, turns)]++;
    st.duels++; if (big) st.big7++;
    st.healHist[Math.min(15, duel.tally.healP)]++;
    if (rupt) { st.ruptDuels++; if (!won) st.ruptLost++; }
    if (locked) st.lockDuels++;
    st.turns += turns;
    return duel.over;
  }

  const nRuns = script && typeof job.runs !== 'number' ? script.runs.length : job.runs;
  for (let i = 0; i < nRuns; i++) {
    const sr = script ? script.runs[i] : null;
    if (script && !sr) throw new Error('script has no run ' + (i + 1));
    const seed = sr ? sr.seed : hash32(job.seed, job.bot, i);
    const now = sr ? sr.now : 1.7e12 + i * 600000;
    const finishNow = sr && typeof sr.finishNow === 'number' ? sr.finishNow : now + 300000;
    const runFace = sr ? (sr.boss || null) : face;
    const owned = RUN.relics(meta).map(function (b) { return b.id; });
    const relicId = bot.relic(owned);
    const co = { seed: seed, relicId: relicId, now: now };
    if (runFace) {
      co.boss = runFace; co.anyBoss = true;
      const fm = sr ? sr.form : job.form || FORM, wh = sr ? sr.wheel : job.wheel || WHEEL, ld = sr ? sr.lead : job.lead || LEAD;
      if (fm) co.form = fm; if (wh) co.wheel = wh; if (ld) co.lead = ld;
      if (job.lesson) co.lesson = job.lesson;
      if (sr ? sr.law : LAW) co.law = sr ? sr.law : LAW;
    }
    const run = RUN.create(meta, co);
    brain.beginRun({ days: run.daysAway || 0 });
    const rng = R.RNG.create((seed ^ 0x5bd1e995) >>> 0);
    if (sr && typeof sr.rngState === 'number') rng.setState(sr.rngState);
    bot.runStart();
    if (recRuns) { recRun = { seed: seed, now: now, finishNow: finishNow, boss: run.boss, law: run.law, form: run.form7, wheel: run.wheel7, lead: run.lead7, relicId: relicId, moves: [], presses: [], drafts: [], burns: [], blows: [], finishers: [] }; recRuns.push(recRun); }
    if (job.pre) {
      (job.pre.p || []).forEach(function (id) { if (!has(run.pBoons, id)) run.pBoons.push(id); });
      (job.pre.r || []).forEach(function (id) { if (!has(run.rBoons, id)) run.rBoons.push(id); });
    }
    const picks = [], rpicks = [];                    // [bonfire, id]
    let reached = 1, totalTurns = 0, fightTurns = 0;
    const chooseEnd = function (act) {                // the finisher: a closed one is never offered
      const op = ALTAR.finishers(meta, act), all = MOVES.filter(function (m) { return op[m]; });
      let m = bot.finish ? bot.finish({ act: act, open: op, hp: run.duel.p.hp, maxHp: run.duel.p.maxHp }) : null;
      if (act === 4 || !m) m = m && script ? m : botRng.pick(all);
      if (!op[m]) throw new Error(job.bot + ' chose a closed finisher ' + m);
      if (recRun) recRun.finishers.push(m);
      st.fin[m]++;
      return ALTAR.finish(run.duel, m);
    };
    if (trace) trace.push('run ' + (i + 1) + ' relic ' + relicId);
    if (from) {                                       // only the seventh fight, from a recorded arrival
      const sn = from[i % from.length], keep = { form7: run.form7, wheel7: run.wheel7, lead7: run.lead7, law: run.law, seed: run.seed };
      const fresh = JSON.parse(JSON.stringify(sn.run));
      Object.keys(run).forEach(function (k) { delete run[k]; });
      Object.assign(run, fresh, keep);
      brain = R.Brain.create(sn.brain);
    }
    for (;;) {
      if (arrivals && run.duelN === 7 && arrivals.length < job.arrivals) arrivals.push({ run: JSON.parse(JSON.stringify(Object.assign({}, run, { duel: null }))), brain: brain.serialize() });
      RUN.startDuel(run, brain);
      const room = run.duelN <= 6 && R.Trials ? R.Forge.roomAt(run, run.duelN) : null;
      if (room) { if (!meta.rooms) meta.rooms = {}; meta.rooms[room] = (meta.rooms[room] || 0) + 1; }      // as the scene does on the way in: the next run opens with rooms never seen
      let winner = fight(run, rng, run.duelN);
      reached = run.duelN;
      while (winner === 'p' && run.duelN === 7 && run.phase < RUN.phaseCount(run)) {
        const fin = chooseEnd(run.phase);
        fightTurns += run.duel.p.moves.length;
        RUN.endDuel(run, meta, 'p', null);            // closes the act (the scene's transform())
        RUN.nextPhase(run, { finish: fin });
        reached = 8;
        winner = fight(run, rng, 8);                  // every later phase is counted in the "P2+" column (and in ph[phase])
      }
      if (run.duelN === 7) {
        if (winner === 'p') chooseEnd(run.phase);     // the ending
        fightTurns += run.duel.p.moves.length;
        st.fightHist[Math.min(HIST - 1, fightTurns)]++;
        if (winner === 'p') st.fightWinHist[Math.min(HIST - 1, fightTurns)]++;
        [[st.form, run.form7.slice(1, -1).join(',')], [st.wheel, run.wheel7.join('')], [st.lead, run.lead7]].forEach(function (x) {
          const y = x[0][x[1]] || (x[0][x[1]] = { n: 0, w: 0 });
          y.n++; if (winner === 'p') y.w++;
        });
        const lw = st.law[run.law] || (st.law[run.law] = { n: 0, w: 0, act: zeros(5), won: zeros(5) });
        lw.n++; if (winner === 'p') lw.w++;
        for (let k = 1; k <= run.phase; k++) { lw.act[k]++; if (k < run.phase || winner === 'p') lw.won[k]++; }
      }
      if (winner === 'p' && run.duelN <= 6) {
        const end = script ? bot.blow() : chooseBlow(run);
        R.Forge.endWith(run, end);
        if (recRun) recRun.blows.push(end);
      }
      RUN.endDuel(run, meta, winner, brain.dossier());
      if (run.stage !== 'bonfire') break;
      const off = run.offer;
      for (let e = 0; e < off.events.length; e++) if (off.events[e].t === 'forget') brain.forget(off.events[e].n || 0.5);
      const bf = off.bonfire;
      if (job.forceR && job.forceR[bf - 1] && off.rivalPick) {             // scenario: the Rival's draft is dictated
        const fr = job.forceR[bf - 1];
        if (!has(run.pBoons, fr) && !has(run.rBoons, fr)) { run.rBoons[run.rBoons.length - 1] = fr; off.rivalPick = fr; off.choices = off.choices.filter(function (c) { return c !== fr; }); }
      }
      if (off.rivalPick) rpicks.push([bf, off.rivalPick]);
      if (off.pages) { st.pages.fires++; const bi = script ? bot.burn() : leastOf(off.pages); if (recRun) recRun.burns.push(bi); PG.burn(run, meta, bi); }
      let id;
      if (job.force && job.force[bf - 1] && !has(run.rBoons, job.force[bf - 1]) && !has(run.pBoons, job.force[bf - 1])) {
        id = job.force[bf - 1];
        if (!has(off.choices, id)) off.choices[0] = id;                     // scenario: the player's draft is dictated
      } else {
        id = bot.draft({ choices: off.choices, pBoons: run.pBoons, rBoons: run.rBoons, rivalPick: off.rivalPick, bonfire: bf,
                         moves: run.stats.moves, hp: run.pHp, maxHp: run.pMaxHp });
      }
      if (!RUN.pick(run, id, meta)) throw new Error('draft refused: ' + id);
      if (recRun) recRun.drafts.push(id);
      picks.push([bf, id]);
      if (trace) trace.push(' bonfire ' + bf + ': healed ' + off.healed + ' -> hp ' + run.pHp + ', rival takes ' + off.rivalPick + ', player takes ' + id);
    }
    run.stats.score = brain.runScore();
    const fin = RUN.finish(run, meta, finishNow);
    (fin.unlocks || []).forEach(function (u) { if (st.unlockRun[u.id] === undefined) st.unlockRun[u.id] = i + 1; });

    const won = run.stage === 'won', bk = bucketOf(i + 1), w = won ? 1 : 0;
    totalTurns = run.stats.turns;
    st.runs++; st.wins += w; st.bRuns[bk]++; st.bWins[bk] += w; st.bReach[bk] += reached; st.bScore[bk] += run.stats.score;
    st.reach += reached;
    st.deathAt[won ? 9 : reached]++;
    if (won) { st.winTurns += totalTurns; st.winTurnsHist[Math.min(63, Math.floor(totalTurns / 4))]++; }
    let j;
    for (j = 0; j < picks.length; j++) {
      const r1 = boonRow(st.pb, picks[j][1]); r1.n[picks[j][0]]++; r1.w[picks[j][0]] += w;
      st.bonN[picks[j][0]]++; st.bonW[picks[j][0]] += w;
    }
    for (j = 0; j < rpicks.length; j++) { const r2 = boonRow(st.rb, rpicks[j][1]); r2.n[rpicks[j][0]]++; r2.w[rpicks[j][0]] += w; }
    const rl = st.relic[relicId || 'none'] || (st.relic[relicId || 'none'] = { n: 0, w: 0 });
    rl.n++; rl.w += w;
    if (trace) trace.push(' => ' + (won ? 'WON' : 'died at ' + reached) + ' after ' + totalTurns + ' turns, score ' + run.stats.score);
  }
  st.lifeScore = brain.dossier().predictability;
  st.trust = brain.trust();
  if (timing) st.ms = Date.now() - t0;
  const out = { bot: job.bot, tag: job.tag || job.bot, idx: job.idx, seed: job.seed, boss: face, stats: st, trace: trace };
  if (arrivals) out.arrivals = arrivals;
  if (clog) { out.commitLog = clog; out.commits = commits; }
  if (recRuns) out.script = { runs: recRuns };
  return out;
}

// ------------------------------------------------------------------ worker entry
if (!WT.isMainThread) {
  applySet(WT.workerData.set);
  WT.parentPort.on('message', function (job) {
    let out;
    try { out = runChain(job); } catch (e) { out = { error: String(e && e.stack || e), tag: job.tag || job.bot, idx: job.idx }; }
    WT.parentPort.postMessage(out);
  });
  return;
}

// ------------------------------------------------------------------ main: CLI
// parseArgs(argv) -> normalised options; throws an Error with .usage = true on a bad command line. Never exits.
function parseArgs(argv) {
  const a = { runs: 400, seeds: 6, seed: 1, bots: BOT_NAMES.slice(), quick: false, jobs: Math.max(1, Math.min(os.cpus().length - 1, 16)),
              unlocks: 'natural', combos: true, set: [], label: null, trace: false, boons: true, json: false, timing: true, help: false };
  let combosFlag = null;
  function val(i, k) { if (i >= argv.length) throw usageError(k + ' needs a value'); return argv[i]; }
  function int(i, k, min) {
    const s = val(i, k);
    if (!/^[-+]?\d+$/.test(s)) throw usageError(k + ' needs an integer, got ' + JSON.stringify(s));
    const x = parseInt(s, 10);
    if (min !== undefined && x < min) throw usageError(k + ' must be >= ' + min + ', got ' + x);
    return x;
  }
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--runs') a.runs = int(++i, k, 1);
    else if (k === '--seeds') a.seeds = int(++i, k, 1);
    else if (k === '--seed') a.seed = int(++i, k);
    else if (k === '--bot' || k === '--bots') { const v = val(++i, k); a.bots = v === 'all' ? BOT_NAMES.slice() : v.split(','); }
    else if (k === '--quick') a.quick = true;
    else if (k === '--jobs') a.jobs = int(++i, k, 1);
    else if (k === '--unlocks') { a.unlocks = val(++i, k); if (a.unlocks !== 'natural' && a.unlocks !== 'all') throw usageError('--unlocks takes natural or all, got ' + JSON.stringify(a.unlocks)); }
    else if (k === '--no-combos') combosFlag = false;
    else if (k === '--combos') combosFlag = true;
    else if (k === '--no-boons') a.boons = false;
    else if (k === '--rupture-fix') { /* accepted for old command lines; the rule is fixed in combat.js now */ }
    else if (k === '--set') a.set.push(val(++i, k));
    else if (k === '--label') a.label = val(++i, k);
    else if (k === '--trace') a.trace = true;
    else if (k === '--no-timing') a.timing = false;
    else if (k === '--json') a.json = true;
    else if (k === '--help' || k === '-h') a.help = true;
    else throw usageError('unknown argument ' + k);
  }
  if (a.quick) { a.runs = Math.min(a.runs, 400); a.seeds = Math.min(a.seeds, 2); a.combos = false; }
  a.bots.forEach(function (b) { if (BOT_NAMES.indexOf(b) < 0) throw usageError('unknown bot ' + b + ' (have: ' + BOT_NAMES.join(', ') + ')'); });
  const items = parseSet(a.set);                      // strict: the whole list is checked before anything runs
  let boss = BOSS;
  items.forEach(function (it) { if (it.kind === 'boss') boss = it.value; });
  a.boss = boss;
  a.faces = boss === 'all' ? FACE_IDS.slice() : [boss];
  if (boss === 'all' && combosFlag === null) a.combos = false;                     // boss=all: combos only on request
  if (combosFlag !== null) a.combos = combosFlag;
  if (a.json) a.timing = false;                                                     // --json implies --no-timing
  if (a.json && a.trace) throw usageError('--json cannot be combined with --trace');
  if (a.json && a.label !== null) throw usageError('--json cannot be combined with --label');
  if (a.trace && boss === 'all') throw usageError('--trace needs one face (--set boss=<id>, not all)');
  if (a.label !== null && boss === 'all') throw usageError('--label needs one face (--set boss=<id>, not all)');
  return a;
}

// Runs every job on a pool of workers; results come back in job order (results[job.idx]), never completion order.
function runJobs(jobs, nWorkers, set) {
  return new Promise(function (resolve, reject) {
    const results = new Array(jobs.length);
    let next = 0, live = 0, failed = false;
    if (!jobs.length) return resolve(results);
    function spawn() {
      const w = new WT.Worker(__filename, { workerData: { set: set } });
      live++;
      function feed() {
        if (next >= jobs.length || failed) { w.terminate(); live--; if (!live && !failed) resolve(results); return; }
        const job = jobs[next];
        job.idx = next++;
        w.postMessage(job);
      }
      w.on('message', function (m) {
        if (m.error) { failed = true; reject(new Error(m.tag + ': ' + m.error)); return; }
        results[m.idx] = m; feed();
      });
      w.on('error', function (e) { failed = true; reject(e); });
      feed();
    }
    const n = Math.min(nWorkers, jobs.length);
    for (let i = 0; i < n; i++) spawn();
  });
}

// ------------------------------------------------------------------ report helpers
function pct(a, b, d) { return b > 0 ? (100 * a / b).toFixed(d === undefined ? 1 : d) : ' n/a'; }
function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }
function lpad(s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; }
function quantile(hist, qv, scale) {
  let total = 0, i;
  for (i = 0; i < hist.length; i++) total += hist[i];
  if (!total) return 0;
  let acc = 0;
  for (i = 0; i < hist.length; i++) { acc += hist[i]; if (acc >= qv * total) return i * (scale || 1); }
  return (hist.length - 1) * (scale || 1);
}
function steady(s) { return { n: s.bRuns[2] + s.bRuns[3], w: s.bWins[2] + s.bWins[3] }; }
function uplift(tbl, s) {
  // holders = runs that took the boon at bonfire b; baseline = runs that reached bonfire b and did not take it there
  const out = [];
  for (const id in tbl) {
    const r = tbl[id];
    let n = 0, w = 0, base = 0;
    for (let b = 1; b <= 6; b++) {
      if (!r.n[b]) continue;
      const on = s.bonN[b] - r.n[b], ow = s.bonW[b] - r.w[b];
      if (on <= 0) continue;
      n += r.n[b]; w += r.w[b]; base += r.n[b] * ow / on;
    }
    if (n > 0) out.push({ id: id, n: n, wr: w / n, base: base / n, up: (w - base) / n });
  }
  out.sort(function (a, b) { return b.up - a.up; });
  return out;
}

function headline(byBot, bots, timing) {
  const lines = [];
  lines.push(pad('bot', 10) + lpad('runs', 7) + lpad('win%', 7) + BUCKET_NAMES.map(function (b) { return lpad(b, 8); }).join('') + lpad('51+', 8) +
             lpad('reach', 7) + lpad('life', 6) + lpad('trust', 7) + lpad('7+hit%', 8) + lpad('turns/d', 8) + lpad('rupt%', 7) + lpad('lock%', 7) + (timing ? lpad('runs/s', 8) : ''));
  bots.forEach(function (b) {
    const s = byBot[b];
    if (!s) return;
    const sd = steady(s);
    lines.push(pad(b, 10) + lpad(s.runs, 7) + lpad(pct(s.wins, s.runs), 7) +
      [0, 1, 2, 3].map(function (i) { return lpad(pct(s.bWins[i], s.bRuns[i]), 8); }).join('') + lpad(pct(sd.w, sd.n), 8) +
      lpad((s.reach / s.runs).toFixed(2), 7) + lpad((s.lifeScore / s.chains).toFixed(0), 6) + lpad((s.trust / s.chains).toFixed(2), 7) +
      lpad(pct(s.big7, s.duels, 2), 8) + lpad((s.turns / s.duels).toFixed(2), 8) + lpad(pct(s.ruptDuels, s.duels, 2), 7) + lpad(pct(s.lockDuels, s.duels, 2), 7) + (timing ? lpad((1000 * s.runs / s.ms).toFixed(0), 8) : ''));
  });
  return lines;
}
// f(seg) returns a number, or null when its denominator is 0 (printed '-', as an empty column is)
function segTable(s, f, d) {
  let out = '';
  for (let k = 1; k <= 8; k++) {
    const x = s.seg[k].n ? f(s.seg[k]) : null;
    out += lpad(x === null ? '-' : x.toFixed(d === undefined ? 1 : d), 7);
  }
  return out;
}
function perDuel(byBot, bots) {
  const lines = [];
  const head = '            ' + [1, 2, 3, 4, 5, 6, 7, 'P2+'].map(function (x) { return lpad('d' + x, 7); }).join('');
  const rows = [
    ['duel win %', function (g) { return 100 * g.w / g.n; }],
    ['fights', function (g) { return g.n; }, 0],
    ['turns', function (g) { return g.turns / g.n; }, 2],
    ['HP in', function (g) { return g.hpIn / g.n; }, 2],
    // stance rows: share of the turns on which a stance was shown (tells); exchange rows: share of all turns
    ['honest %', function (g) { return g.tells ? 100 * g.honest / g.tells : null; }],
    ['trap %', function (g) { return g.tells ? 100 * g.trap / g.tells : null; }],
    ['R exch win%', function (g) { return 100 * g.rWin / g.turns; }],
    ['P exch win%', function (g) { return 100 * g.pWin / g.turns; }],
    ['clash %', function (g) { return 100 * g.clash / g.turns; }],
    ['P counters%', function (g) { return g.tells ? 100 * g.counter / g.tells : null; }],
    ['7+ hit duel%', function (g) { return 100 * g.big7 / g.n; }, 2]
  ];
  bots.forEach(function (b) {
    const s = byBot[b];
    if (!s) return;
    lines.push('--- ' + b + '   death duel share: ' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return 'd' + (k === 8 ? 'P2+' : k) + ' ' + pct(s.deathAt[k], s.runs, 0); }).join('  ') + '  won ' + pct(s.deathAt[9], s.runs, 0) +
      '   | mean score by bucket: ' + [0, 1, 2, 3].map(function (i) { return s.bRuns[i] ? (s.bScore[i] / s.bRuns[i]).toFixed(0) : '-'; }).join(' / '));
    lines.push(head);
    rows.forEach(function (r) { lines.push('  ' + pad(r[0], 12) + segTable(s, r[1], r[2])); });
    lines.push('  duel length p50/p90/p99: ' + quantile(s.lenHist, 0.5) + ' / ' + quantile(s.lenHist, 0.9) + ' / ' + quantile(s.lenHist, 0.99) +
      '   winning run turns mean ' + (s.deathAt[9] ? (s.winTurns / s.deathAt[9]).toFixed(1) : '-') + ' (p10 ' + quantile(s.winTurnsHist, 0.1, 4) + ', p90 ' + quantile(s.winTurnsHist, 0.9, 4) + ')' +
      '   max hit on player ' + s.maxHit + '   mean legal moves ' + (s.legalSum / s.turns).toFixed(3));
    let hits = 0, h5 = 0;
    for (let k = 0; k < s.hitHist.length; k++) { hits += s.hitHist[k]; if (k >= 5) h5 += s.hitHist[k]; }
    lines.push('  hits taken by size (share of the exchanges the Rival won): ' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return k + ': ' + pct(s.hitHist[k], hits, 0) + '%'; }).join('  ') + '   (5+: ' + pct(h5, hits) + '%)');
  });
  return lines;
}
function boonTables(byBot, bots) {
  const lines = [];
  bots.forEach(function (b) {
    const s = byBot[b];
    if (!s) return;
    const up = uplift(s.pb, s), rp = uplift(s.rb, s);
    lines.push('--- ' + b + ': player boons, conditional uplift in run win rate (points) = P(win | took it at bonfire b) - P(win | reached b, took something else)');
    let row = '';
    up.forEach(function (u, i) {
      row += pad('  ' + u.id, 21) + lpad((100 * u.up >= 0 ? '+' : '') + (100 * u.up).toFixed(1), 6) + lpad('(' + u.n + ')', 8);
      if (i % 4 === 3) { lines.push(row); row = ''; }
    });
    if (row) lines.push(row);
    lines.push('--- ' + b + ': Rival boons, change in the PLAYER\'s run win rate when the Rival took it (points; negative = it hurts the player)');
    row = '';
    rp.reverse().forEach(function (u, i) {
      row += pad('  ' + u.id, 21) + lpad((100 * u.up >= 0 ? '+' : '') + (100 * u.up).toFixed(1), 6) + lpad('(' + u.n + ')', 8);
      if (i % 4 === 3) { lines.push(row); row = ''; }
    });
    if (row) lines.push(row);
    const rel = Object.keys(s.relic).map(function (id) { return id.replace('relic_', '') + ' ' + pct(s.relic[id].w, s.relic[id].n) + '% (' + s.relic[id].n + ')'; });
    lines.push('  relics (run win rate when carried): ' + rel.join(',  '));
  });
  return lines;
}

// ------------------------------------------------------------------ dangerous combos (DESIGN §8)
function comboJobs(a, runs, seeds) {
  const jobs = [];
  function add(tag, bot, o) {
    for (let s = 0; s < seeds; s++) jobs.push(Object.assign({ tag: tag, bot: bot, seed: a.seed * 1000 + 500 + s, runs: runs, unlocks: 'all' }, o));
  }
  ['mixer', 'adaptive'].forEach(function (b) {
    add('base/' + b, b, {});
    add('c1/' + b, b, { pre: { r: ['coiled_riposte', 'first_blood', 'deathblow_creed', 'resonance'] } });
    add('c3/' + b, b, { pre: { p: ['vampires_curtsy', 'paper_cuts', 'carrion_comfort', 'salt_the_wound'] } });
    add('c4/' + b, b, { pre: { p: ['long_con', 'debt_collector', 'turtle_cracker'] } });
    add('c5/' + b, b, { pre: { r: ['no_encores', 'sealing_wax'] } });
    add('c6/' + b, b, { pre: { r: ['hungry_mask', 'mourning_veil', 'spare_mask'] } });
    add('c9/' + b, b, { pre: { p: ['mirror_etiquette', 'resonance'] } });
  });
  add('c8/adaptive', 'adaptive', { force: ['keyhole', 'truth_candle', 'ash_of_forgetting'] });
  add('base/guard', 'guard', {});
  add('c2/guard', 'guard', { pre: { p: ['stone_patience', 'thorned_guard', 'ash_veil', 'mirror_etiquette'] } });
  add('base/uniform', 'uniform', {});
  add('c7/uniform', 'uniform', { pre: { p: ['coin_of_fools', 'broken_pattern', 'three_faces'] } });
  add('c7/adaptive', 'adaptive', { pre: { p: ['coin_of_fools', 'broken_pattern', 'three_faces'] } });
  return jobs;
}
function comboReport(by) {
  const L = [];
  function wr(t) { return by[t] ? pct(by[t].wins, by[t].runs) + '%' : 'n/a'; }
  function big(t) { return by[t] ? pct(by[t].big7, by[t].duels, 2) + '%' : 'n/a'; }
  function ok(c) { return c ? 'ok' : 'NOT MET'; }
  let s, t;
  L.push('  (all unlocks, fresh brain per chain; "pre" = the boons are held from duel 1 on top of the normal draft)');
  ['mixer', 'adaptive'].forEach(function (b) {
    s = by['c1/' + b];
    if (s) L.push('  1. Rival pre coiled_riposte+first_blood+deathblow_creed+resonance vs ' + b + ': duels with a 7+ hit ' + big('c1/' + b) + ' (baseline ' + big('base/' + b) + '), max hit ' + s.maxHit +
      ', run win ' + wr('c1/' + b) + ' (baseline ' + wr('base/' + b) + ')  [target < 3%: ' + ok(s.big7 / s.duels < 0.03) + ']');
  });
  s = by['c2/guard'];
  if (s) L.push('  2. guard bot pre stone_patience+thorned_guard+ash_veil+mirror_etiquette: run win ' + wr('c2/guard') + ' (baseline ' + wr('base/guard') + '), mean duel reached ' + (s.reach / s.runs).toFixed(2) + '  [must still lose: ' + ok(s.wins / s.runs <= 0.02) + ']');
  ['mixer', 'adaptive'].forEach(function (b) {
    s = by['c3/' + b];
    if (s) {
      let n = 0, sum = 0, over = 0;
      for (let i = 0; i < s.healHist.length; i++) { n += s.healHist[i]; sum += i * s.healHist[i]; if (i > 5) over += s.healHist[i]; }
      L.push('  3. ' + b + ' pre vampires_curtsy+paper_cuts+carrion_comfort+salt_the_wound: heal per duel mean ' + (sum / n).toFixed(2) + ', p95 ' + quantile(s.healHist, 0.95) + ', duels healing > 5: ' + pct(over, n, 2) +
        '%, run win ' + wr('c3/' + b) + ' (baseline ' + wr('base/' + b) + ')  [target <= 5: ' + ok(over / n < 0.01) + ']');
    }
  });
  ['mixer', 'adaptive'].forEach(function (b) {
    s = by['c4/' + b]; t = by['base/' + b];
    if (s) L.push('  4. ' + b + ' pre long_con+debt_collector+turtle_cracker: net swing per guard break ' + (s.brkNet / s.brkN).toFixed(2) + ' (dealt ' + (s.brkDealt / s.brkN).toFixed(2) + '; baseline net ' + (t.brkNet / t.brkN).toFixed(2) +
      '), run win ' + wr('c4/' + b) + ' (baseline ' + wr('base/' + b) + ')  [target <= 4: ' + ok(s.brkNet / s.brkN <= 4) + ']');
  });
  ['mixer', 'adaptive'].forEach(function (b) {
    s = by['c5/' + b];
    if (s) L.push('  5. Rival pre no_encores+sealing_wax vs ' + b + ': player mean legal moves ' + (s.legalSum / s.turns).toFixed(3) + ', turns with only 2 legal ' + pct(s.legal2, s.turns) + '%, run win ' + wr('c5/' + b) +
      ' (baseline ' + wr('base/' + b) + ')  [target >= 2.4: ' + ok(s.legalSum / s.turns >= 2.4) + ']');
  });
  ['mixer', 'adaptive'].forEach(function (b) {
    s = by['c6/' + b];
    if (s) L.push('  6. Rival pre hungry_mask+mourning_veil+spare_mask vs ' + b + ': duel length p50/p99/max ' + quantile(s.lenHist, 0.5) + ' / ' + quantile(s.lenHist, 0.99) + ' / ' + quantile(s.lenHist, 1) +
      ', run win ' + wr('c6/' + b) + ' (baseline ' + wr('base/' + b) + ')  [target p99 <= 25: ' + ok(quantile(s.lenHist, 0.99) <= 25) + ']');
  });
  ['uniform', 'adaptive'].forEach(function (b) {
    s = by['c7/' + b];
    if (s && s.coinN) L.push('  7. ' + b + ' pre coin_of_fools+broken_pattern+three_faces: net damage per coin turn ' + (s.coinNet / s.coinN).toFixed(2) + ' vs ' + (s.nocoinN ? (s.nocoinNet / s.nocoinN).toFixed(2) : 'n/a') +
      ' on turns it held a charge and chose itself (' + s.coinN + ' / ' + s.nocoinN + ' turns): edge ' + (s.nocoinN ? (s.coinNet / s.coinN - s.nocoinNet / s.nocoinN).toFixed(2) : 'n/a') +
      ', run win ' + wr('c7/' + b) + ' (baseline ' + wr('base/' + b) + ')' + (b === 'uniform' ? '  [target edge <= 1.2: ' + ok(s.coinNet / s.coinN - s.nocoinNet / s.nocoinN <= 1.2) + ']' : ''));
  });
  s = by['c8/adaptive']; t = by['base/adaptive'];
  if (s && t) L.push('  8. adaptive drafting keyhole, truth_candle, ash_of_forgetting at bonfires 1-3: run win ' + wr('c8/adaptive') + ' vs ' + wr('base/adaptive') + ' = ' + (100 * (s.wins / s.runs - t.wins / t.runs)).toFixed(1) +
    ' points  [target <= 12: ' + ok(s.wins / s.runs - t.wins / t.runs <= 0.12) + ']');
  ['mixer', 'adaptive'].forEach(function (b) {
    s = by['c9/' + b];
    if (s) L.push('  9. ' + b + ' pre mirror_etiquette+resonance: healed by clashes ' + (s.mirrorHeal / s.duels).toFixed(3) + ' per duel vs Rupture damage taken ' + (s.ruptureP / s.duels).toFixed(3) +
      ' per duel, run win ' + wr('c9/' + b) + ' (baseline ' + wr('base/' + b) + ')');
  });
  return L;
}

// ------------------------------------------------------------------ final duel by phase, raw W/A, --json
function faceDef(face) { return RUN.BOSSES[FACE_IDS.indexOf(face)]; }
function facePhases(face) { return MAX_PHASES; }
// The resolved numbers of one final-duel phase (no run needed: cfg reads only phase).
function phaseCfg(face, k) { return RUN.cfg({ boss: face, duelN: 7, phase: k }, { n: 7, phase: k }); }
// Per-chain rates in percent over chains with at least `min` trials: { sd: sample SD or null, m: chains counted }.
// The SD needs SAMPLE.sdChains counted chains.
function chainSpread(pairs, min) {
  const r = pairs.filter(function (p) { return p[1] >= min; }).map(function (p) { return 100 * p[0] / p[1]; });
  if (r.length < SAMPLE.sdChains) return { sd: null, m: r.length };
  let mean = 0, v = 0;
  r.forEach(function (x) { mean += x; });
  mean /= r.length;
  r.forEach(function (x) { v += (x - mean) * (x - mean); });
  return { sd: Math.sqrt(v / (r.length - 1)), m: r.length };
}
function chainEntry(r, face) {
  const s = r.stats, ph = {};
  for (let k = 1; k <= facePhases(face); k++) ph[String(k)] = { n: s.ph[k].n, w: s.ph[k].w };
  return { seed: r.seed, runs: s.runs, wins: s.wins, final: { a: s.seg[7].n, w: s.deathAt[9] }, phase: ph };
}
// '  mixer     final win | arrival: W/A = p%   chains w1/a1 w2/a2 ...   chain SD x   SE y'
// W = runs won (deathAt[9]); A = runs that reached duel 7 (seg[7].n = deathAt[7] + deathAt[8] + deathAt[9]).
function waLine(name, s, chains) {
  const W = s.deathAt[9], A = s.seg[7].n, p = A ? W / A : 0;
  const pairs = chains.map(function (c) { return [c.final.w, c.final.a]; });
  const sp = chainSpread(pairs, SAMPLE.chainArrivals);
  return '  ' + pad(name, 9) + ' final win | arrival: ' + W + '/' + A + ' = ' + (A ? (100 * p).toFixed(1) + '%' : 'n/a') +
    '   chains ' + pairs.map(function (x) { return x[0] + '/' + x[1]; }).join(' ') +
    '   chain SD ' + (sp.sd === null ? 'insufficient sample (' + sp.m + ' of ' + pairs.length + ' chains with ' + SAMPLE.chainArrivals + '+ arrivals; needs ' + SAMPLE.sdChains + ')' : sp.sd.toFixed(2)) +
    '   SE ' + (A >= SAMPLE.pooledArrivals ? (100 * Math.sqrt(p * (1 - p) / A)).toFixed(2) : 'insufficient sample (' + A + ' arrivals; needs ' + SAMPLE.pooledArrivals + ')');
}
// The seventh fight by movement id, by pair of middle movements, and as a whole.
function movementLines(s) {
  const L = [], fights = s.seg[7].n;
  if (!fights) return L;
  let ex = 0, sg = 0;
  Object.keys(s.mvt).forEach(function (id) { ex += s.mvt[id].t; sg += s.mvt[id].stagger; });
  L.push('  whole fight: won ' + pct(s.deathAt[9], fights) + '%, exchanges when won p10/p50/p95 ' + [0.1, 0.5, 0.95].map(function (x) { return quantile(s.fightWinHist, x); }).join('/') + ', all p50/p95 ' + quantile(s.fightHist, 0.5) + '/' + quantile(s.fightHist, 0.95) + ', staggers ' + (sg / fights).toFixed(2));
  Object.keys(s.mvt).forEach(function (id) {
    const m = s.mvt[id];
    L.push('    ' + pad(RUN.MOVEMENTS[id].name, 18) + lpad(m.n, 6) + ' won ' + lpad(pct(m.w, m.n), 5) + '%  hp in ' + (m.hpIn / m.n).toFixed(1) + '  exch ' + (m.t / m.n).toFixed(1) + '  dmg taken/dealt ' + (m.dmgP / m.n).toFixed(1) + '/' + (m.dmgR / m.n).toFixed(1) + '  posture wins ' + pct(m.poise, m.w, 0) + '%  staggers ' + (m.stagger / m.n).toFixed(2) + '  resisted ' + pct(m.resisted, m.t, 0) + '%  unlearned ' + pct(m.unlearned, m.t, 0) + '%');
  });
  L.push('    form (middle A,B): ' + Object.keys(s.form).sort().map(function (f) { return f + ' ' + pct(s.form[f].w, s.form[f].n, 0) + '% (' + s.form[f].n + ')'; }).join('  '));
  return L;
}
function phaseTable(byBot, bots, face, chainsBy) {
  const L = [], n = facePhases(face), def = faceDef(face);
  L.push('  turns = p10/p50/p90 (mean) per phase; <=2dec = phases settled within 2 decisive (non-clash) exchanges; <=2t = within 2 turns;');
  L.push('  clash% = clashes / turns; 7+%, rupt%, lock% = share of phases with a 7+ hit on the player, a Rupture, ' + BORED_AFTER + '+ clashes in a row at 3 pips;');
  L.push('  bored = escapes (turns / phases); truth% = honest share of the turns on which a stance was shown (shown turns); +-SE over chains');
  L.push('  (chains with ' + SAMPLE.chainArrivals + '+ arrivals, needs ' + SAMPLE.sdChains + ').');
  const alarms = [];
  bots.forEach(function (b) {
    const s = byBot[b];
    if (!s) return;
    L.push('--- ' + b);
    movementLines(s).forEach(function (x) { L.push(x); });
    L.push('  ' + pad('phase', 20) + lpad('arrive', 7) + lpad('win%', 7) + lpad('+-SE', 7) + lpad('turns', 20) + lpad('<=2dec', 8) + lpad('<=2t', 7) +
           lpad('clash%', 8) + lpad('7+%', 7) + lpad('rupt%', 7) + lpad('lock%', 7) + lpad('bored', 8) + '   truth% (shown)');
    for (let k = 1; k <= n; k++) {
      const g = s.ph[k], label = ['', '1 opening', '2 middle A', '3 middle B', '4 middle C', '5 still water'][k];
      if (!g.n) { L.push('  ' + pad(label, 20) + lpad(0, 7) + lpad('-', 7)); continue; }
      const sp = chainSpread((chainsBy[b] || []).map(function (c) { return [c.phase[String(k)].w, c.phase[String(k)].n]; }), SAMPLE.chainArrivals);
      const turns = quantile(g.hist, 0.1) + '/' + quantile(g.hist, 0.5) + '/' + quantile(g.hist, 0.9) + ' (' + (g.turns / g.n).toFixed(2) + ')';
      const truth = g.tells ? pct(g.honest, g.tells) + ' (' + g.tells + ')' : 'n/a (0)';
      L.push('  ' + pad(label, 20) + lpad(g.n, 7) + lpad(pct(g.w, g.n), 7) + lpad(sp.sd === null ? 'n/a' : (sp.sd / Math.sqrt(sp.m)).toFixed(1), 7) + lpad(turns, 20) +
             lpad(pct(g.le2dec, g.n), 8) + lpad(pct(g.le2t, g.n), 7) + lpad(pct(g.clash, g.turns), 8) + lpad(pct(g.big7, g.n), 7) + lpad(pct(g.ruptDuels, g.n), 7) + lpad(pct(g.lockDuels, g.n), 7) +
             lpad(g.bored + '/' + g.boredPhases, 8) + '   ' + truth);
      const ex = phaseCfg(face, k).exploit, h = g.tells ? g.honest / g.tells : null;
      if (g.tells >= 200 && ex >= 0.75 && (h > 0.95 || h < 0.05)) alarms.push('  ALARM ' + b + ' ' + face + ' phase ' + k + ': the stance told the truth on ' + pct(g.honest, g.tells) + '% of ' + g.tells + ' shown turns (exploit ' + ex + ')');
    }
  });
  return L.concat(alarms);
}

function trimHist(h) { let e = h.length; while (e > 0 && !h[e - 1]) e--; return h.slice(0, e); }
function ratio(a, b) { return b > 0 ? Math.round(1e6 * a / b) / 1e6 : null; }
// SEG / PH in --json: raw integer counters, histograms trimmed after their last non-zero bin, q = turn quantiles
// (quantile(): the first bin whose cumulative count reaches q * total) and rate = derived shares (null when the
// denominator is 0: a phase that never shows a stance has tells 0 and truth/trap/counter/mirror null).
function segJson(g) {
  const o = {};
  Object.keys(g).forEach(function (k) { o[k] = g[k]; });
  o.hist = trimHist(g.hist); o.decHist = trimHist(g.decHist);
  o.q = { p10: quantile(g.hist, 0.1), p50: quantile(g.hist, 0.5), p90: quantile(g.hist, 0.9) };
  o.rate = {
    win: ratio(g.w, g.n), turns: ratio(g.turns, g.n), le2dec: ratio(g.le2dec, g.n), le2t: ratio(g.le2t, g.n),
    clash: ratio(g.clash, g.turns), rWin: ratio(g.rWin, g.turns), pWin: ratio(g.pWin, g.turns), legalMean: ratio(g.legalSum, g.turns),
    big7: ratio(g.big7, g.n), rupt: ratio(g.ruptDuels, g.n), lock: ratio(g.lockDuels, g.n),
    truth: ratio(g.honest, g.tells), trap: ratio(g.trap, g.tells), counter: ratio(g.counter, g.tells), mirror: ratio(g.mirror, g.tells)
  };
  return o;
}
function botJson(s, face, chains, withBoons) {
  const o = {};
  Object.keys(s).forEach(function (k) { if (k !== 'ms' && k !== 'seg' && k !== 'ph') o[k] = s[k]; });
  o.lenHist = trimHist(s.lenHist); o.winTurnsHist = trimHist(s.winTurnsHist);
  o.duel = {};
  for (let k = 1; k <= 7; k++) o.duel[String(k)] = segJson(s.seg[k]);
  o.duel['P2+'] = segJson(s.seg[8]);
  o.phase = {};
  for (let k = 1; k <= facePhases(face); k++) o.phase[String(k)] = segJson(s.ph[k]);
  o.final = { a: s.seg[7].n, w: s.deathAt[9] };
  o.perChain = chains;
  o.rate = { win: ratio(s.wins, s.runs), final: ratio(s.deathAt[9], s.seg[7].n), legalMean: ratio(s.legalSum, s.turns) };
  if (!withBoons) ['pb', 'rb', 'bonN', 'bonW', 'relic'].forEach(function (k) { delete o[k]; });
  return o;
}
const RULE_FIELDS = ['hp', 'exploit', 'honesty', 'heal', 'floor', 'calls', 'stance', 'mimic', 'innate', 'fortify', 'copyBoons', 'maxR', 'string'];
function rulesOf(p) { const o = {}; RULE_FIELDS.forEach(function (f) { if (own(p, f)) o[f] = plain(p[f]); }); return o; }
function constantsJson() {
  const D = RUN.DUELS, N = [1, 2, 3, 4, 5, 6, 7], mv = {}, ld = {};
  RUN.MOVEMENTS.forEach(function (p, id) { if (p) mv[id] = rulesOf(p); });
  Object.keys(RUN.LEADS).forEach(function (l) { ld[l] = rulesOf(RUN.LEADS[l]); });
  return {
    rivalHp: N.map(function (n) { return D[n].rivalHp; }), exploit: N.map(function (n) { return D[n].exploit; }), honesty: N.map(function (n) { return D[n].honesty; }),
    phase2: { rivalHp: D.phase2.rivalHp, exploit: D.phase2.exploit, honesty: D.phase2.honesty },
    playerMaxHp: RUN.PLAYER_MAX_HP, heal: RUN.HEAL, phase2Heal: RUN.PHASE2_HEAL, hitCap: C.HIT_CAP,
    altar: plain(ALTAR.TUNE), movements: mv, leads: ld
  };
}

// ------------------------------------------------------------------ main
async function main() {
  let a;
  try { a = parseArgs(process.argv); } catch (e) {
    if (e && e.usage) { console.error('sim: ' + e.message); process.exitCode = 1; return; }
    throw e;
  }
  if (a.help) {
    const head = fs.readFileSync(__filename, 'utf8').replace(/\r\n?/g, '\n').split('\n');
    console.log(head.slice(0, head.indexOf("'use strict';")).join('\n'));
    return;
  }
  const set = parseSet(a.set).filter(function (it) { return !(it.kind === 'boss' && it.value === 'all'); }).map(function (it) { return it.kv; });
  applySet(set);                                      // so that the printed constants are the ones simulated
  const t0 = a.timing ? Date.now() : 0;
  const out = a.json ? function () {} : function (s) { console.log(s); };
  const multi = a.faces.length > 1;
  const D = RUN.DUELS;
  const consts = 'rivalHp ' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return D[n].rivalHp; }).join(',') + ' | p2 ' + D.phase2.rivalHp +
    ' | player max HP ' + RUN.PLAYER_MAX_HP + ' | heal ' + RUN.HEAL + ' | p2heal ' + RUN.PHASE2_HEAL + ' | exploit ' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return D[n].exploit; }).join(',') + ' p2 ' + D.phase2.exploit +
    ' | honesty ' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return D[n].honesty; }).join(',') + ' p2 ' + D.phase2.honesty + ' | hit cap ' + C.HIT_CAP;
  out('SHOW ME MY RIVAL balance sim   seed ' + a.seed + ', ' + a.seeds + ' chains x ' + a.runs + ' sequential runs per bot, unlocks ' + a.unlocks + (a.timing ? ', ' + a.jobs + ' workers' : ''));
  out('constants: ' + consts);
  if (a.set.length) out('overrides: ' + a.set.join('  '));
  if (multi) out('faces: ' + a.faces.join(', ') + ' (one job per face x bot x chain; run seeds are paired across faces)');

  if (a.trace) {
    const tr = runChain({ bot: a.bots[0], seed: a.seed, runs: Math.min(a.runs, 3), unlocks: a.unlocks, trace: true, boss: a.faces[0], noTiming: !a.timing });
    out(tr.trace.join('\n'));
    return;
  }

  const jobs = [];
  a.faces.forEach(function (face) {
    a.bots.forEach(function (b) {
      for (let s = 0; s < a.seeds; s++) jobs.push({ bot: b, tag: b, seed: a.seed * 1000 + s, runs: a.runs, unlocks: a.unlocks, boss: face, noTiming: !a.timing });
    });
  });
  const cj = a.combos ? comboJobs(a, Math.min(a.runs, 300), Math.max(2, Math.min(a.seeds, 4))) : [];
  cj.forEach(function (j) { j.boss = a.faces[0]; j.noTiming = !a.timing; j.combo = true; });
  const all = jobs.concat(cj);
  all.forEach(function (j, i) { j.idx = i; });
  const res = await runJobs(all, a.jobs, set);
  const by = {}, chains = {}, combo = {}, comboChains = {};
  a.faces.forEach(function (f) { by[f] = {}; chains[f] = {}; });
  res.forEach(function (r) {                          // job order, so every float sum and key order is reproducible
    const j = all[r.idx];
    if (j.combo) {
      combo[r.tag] = merge(combo[r.tag] || newStats(), r.stats);
      (comboChains[r.tag] = comboChains[r.tag] || []).push(chainEntry(r, j.boss));
    } else {
      by[j.boss][r.tag] = merge(by[j.boss][r.tag] || newStats(), r.stats);
      (chains[j.boss][r.tag] = chains[j.boss][r.tag] || []).push(chainEntry(r, j.boss));
    }
  });

  let hl0 = null;
  a.faces.forEach(function (face) {
    const byF = by[face];
    if (multi) out('\n##### FACE ' + face + ' (' + faceDef(face).name + ') #####');
    out('\n=== HEADLINE (run win rate %; buckets are the run ordinal inside a chain; 51+ = steady state) ===');
    const hl = headline(byF, a.bots, a.timing);
    if (!hl0) hl0 = hl;
    out(hl.join('\n'));
    out('  reach = mean duel reached (8 = phase 2); life = the Rival\'s lifetime predictability score 0..100; trust = its smoothed COUNTER share at the end;');
    out('  rupt% = duels with at least one Rupture; lock% = duels with ' + BORED_AFTER + '+ clashes in a row at 3 pips (should be about 0).');
    out('  raw final-duel counts: W = runs won, A = runs that reached duel 7, chains in seed order:');
    a.bots.forEach(function (b) { if (byF[b]) out(waLine(b, byF[b], chains[face][b])); });
    out('\n=== PER DUEL ===');
    out(perDuel(byF, a.bots).join('\n'));
    out('\n=== FINAL DUEL BY PHASE (face ' + face + ') ===');
    out(phaseTable(byF, a.bots, face, chains[face]).join('\n'));
    if (a.boons) {
      out('\n=== BOONS ===');
      out(boonTables(byF, a.bots.filter(function (b) { return b === 'mixer' || b === 'adaptive'; })).join('\n'));
    }
  });
  if (a.combos) {
    out('\n=== DANGEROUS COMBOS (DESIGN §8) ===');
    out(comboReport(combo).join('\n'));
  }
  if (a.timing) {
    const secs = (Date.now() - t0) / 1000;
    let totalRuns = 0;
    res.forEach(function (r) { totalRuns += r.stats.runs; });
    out('\n' + totalRuns + ' runs in ' + secs.toFixed(1) + ' s (' + (totalRuns / secs).toFixed(0) + ' runs/s wall clock)');
  }

  if (a.label) {
    const dir = path.join(__dirname, 'out'), b0 = by[a.faces[0]];
    try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { /* exists */ }
    const entry = '\n## ' + a.label + '\n' + consts + (a.set.length ? '\noverrides: ' + a.set.join('  ') : '') + '\n' + a.seeds + ' x ' + a.runs + ' runs, unlocks ' + a.unlocks + '\n```\n' + hl0.join('\n') + '\n' +
      ['mixer', 'adaptive', 'uniform'].filter(function (b) { return b0[b]; }).map(function (b) {
        return pad(b, 9) + ' duel win% ' + segTable(b0[b], function (g) { return 100 * g.w / g.n; }) + '\n' + pad('', 9) + ' honest %  ' + segTable(b0[b], function (g) { return g.tells ? 100 * g.honest / g.tells : null; });
      }).join('\n') + '\n```\n';
    fs.appendFileSync(path.join(dir, 'balance_log.md'), entry);
  }

  if (a.json) {
    const doc = {
      format: 'rival-sim/1',
      args: { seed: a.seed, seeds: a.seeds, runs: a.runs, unlocks: a.unlocks, combos: a.combos, boons: a.boons, bots: a.bots.slice(), faces: a.faces.slice(), set: a.set.slice() },
      constants: constantsJson(),
      results: {}
    };
    a.faces.forEach(function (face) {
      doc.results[face] = {};
      a.bots.forEach(function (b) { if (by[face][b]) doc.results[face][b] = botJson(by[face][b], face, chains[face][b], a.boons); });
    });
    if (a.combos) {
      doc.combos = {};
      Object.keys(combo).forEach(function (t) { doc.combos[t] = botJson(combo[t], a.faces[0], comboChains[t], a.boons); });
    }
    process.stdout.write(JSON.stringify(canon(doc), null, 2) + '\n');
  }
}

module.exports = {
  runChain: runChain, runJobs: runJobs, applySet: applySet, parseSet: parseSet, parseArgs: parseArgs, makeBot: makeBot, makeScripted: makeScripted,
  commitRecord: commitRecord, commitInput: commitInput, canon: canon, merge: merge, newStats: newStats, quantile: quantile, phaseCfg: phaseCfg,
  BOT_NAMES: BOT_NAMES, BORED_AFTER: BORED_AFTER, MAX_PHASES: MAX_PHASES, SAMPLE: SAMPLE, PHASE_FIELDS: PHASE_FIELDS
};
if (require.main === module) main().catch(function (e) { console.error(e); process.exit(1); });
