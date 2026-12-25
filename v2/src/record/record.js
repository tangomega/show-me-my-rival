// SHOW ME MY RIVAL 2.0 - the record of every move (true-ending/RECORD.md, proposal v1).
// Pure: plain Node, no window, document, localStorage, clock or dice. A storage-like object is passed in.
// Never throws: bad input from the core or from storage is dropped or repaired, and a failed write never stops the game.
(function (R) {
  'use strict';

  var KEY = 'rival2.record.v1';
  var BAD_KEY = KEY + '.bad';        // the raw text of a record that could not be read whole, kept once for a human
  var MAX_RUNS = 12;                 // whole runs kept; older ones stay counted in sum
  var ROOMS = ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon', 'seven'];
  var ENDS = ['kill', 'spare', 'betray'];
  var MS_STEP = 250, MS_CAP = 35;    // one base-36 digit per exchange: 0 .. 35 steps of 250 ms (8.75 s and over is 'z')
  var MAX_X = 2000;                  // exchanges kept in one rise, and in one `first`
  var MAX_F = 64, MAX_RISES = 64, MAX_FIRES = 32, MAX_STR = 64;

  var store = null;      // storage-like object or null
  var mem = null;        // last serialized record (stands in when storage cannot be read)
  var lastTxt = null;    // what storage holds under KEY, as far as this module knows
  var data = null;       // the live record; replaced by its repaired self at every write

  // ---------- small checks ----------
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function nat(x) { return typeof x === 'number' && x >= 0 && x <= 9e15 && Math.floor(x) === x; }
  function pos(x) { return nat(x) && x >= 1; }
  function isMove(k) { return k === 'S' || k === 'G' || k === 'F'; }
  function isEnd(x) { return x === 'kill' || x === 'spare' || x === 'betray'; }
  function isRoom(x) { return typeof x === 'string' && x.length > 0 && x.length <= 24 && x !== '__proto__'; }
  function prim(x) {     // a build or a seed: a short string, a finite number, or null
    if (typeof x === 'string') return x.slice(0, MAX_STR);
    if (typeof x === 'number' && isFinite(x)) return x;
    return null;
  }
  function str(x) {      // a rules version: always a string
    if (typeof x === 'string') return x.slice(0, MAX_STR);
    if (typeof x === 'number' && isFinite(x)) return String(x);
    return '';
  }
  // Keys this build does not know are kept, after the known ones, in the order they were found.
  // A known key that held something broken is dropped, not carried along as if it were unknown.
  function extras(src, dst, known) {
    for (var k in src) if (own(src, k) && !own(dst, k) && k !== '__proto__' && known.indexOf(k) < 0) dst[k] = src[k];
    return dst;
  }
  var K_TOP = ['v', 'sum', 'first', 'runs'], K_SUM = ['runs', 'end', 'blows'], K_END = ['kill', 'spare', 'betray'], K_BLOWS = ['S', 'G', 'F'];
  var K_FIRST = ['run', 'rules', 'm', 'by', 'end'], K_RUN = ['n', 'build', 'rules', 'seed', 'done', 'form', 'f', 'fires', 'won', 'cr'];
  var K_FIGHT = ['f', 'room', 'st', 'rises', 'end'], K_RISE = ['m', 'ms', 'down', 'by'];

  // ---------- compact strings ----------
  // m: two letters per exchange, the hood's blow in capitals, the Rival's in small letters. The longest valid head is kept.
  function validM(s) {
    if (typeof s !== 'string') return '';
    var m = /^(?:[SGF][sgf])*/.exec(s)[0];
    return m.length > 2 * MAX_X ? m.slice(0, 2 * MAX_X) : m;
  }
  // ms: one base-36 digit per exchange, made exactly as long as m has exchanges.
  function validMs(s, n) {
    var t = typeof s === 'string' ? /^[0-9a-z]*/.exec(s)[0] : '';
    if (t.length > n) t = t.slice(0, n);
    while (t.length < n) t += '0';
    return t;
  }
  function msDigit(ms) {
    if (typeof ms !== 'number' || !(ms > 0)) return '0';
    var d = Math.round(ms / MS_STEP);
    if (!(d < MS_CAP)) d = MS_CAP;
    return d.toString(36);
  }
  function msList(s) {
    var out = [], i, d;
    if (typeof s !== 'string') return out;
    for (i = 0; i < s.length; i++) { d = parseInt(s.charAt(i), 36); out.push(isNaN(d) ? 0 : d * MS_STEP); }
    return out;
  }
  // The blows of one seat out of an m string: 'p' the hood (capitals), 'r' the Rival (small letters), as capitals.
  function moves(m, seat) {
    var out = [], i, c;
    if (typeof m !== 'string') return out;
    for (i = 0; i < m.length; i++) {
      c = m.charAt(i);
      if (seat === 'r') { if (c === 's' || c === 'g' || c === 'f') out.push(c.toUpperCase()); }
      else if (isMove(c)) out.push(c);
    }
    return out;
  }
  function countInto(m, blows) {
    for (var i = 0; i < m.length; i += 2) blows[m.charAt(i)]++;
  }

  // ---------- repair: any value in, a well-formed record out. A fixed point: repair(repair(x)) writes the same bytes ----------
  function repairRise(x) {
    if (!isObj(x)) return null;
    var m = validM(x.m);
    if (!m) return null;
    var o = { m: m, ms: validMs(x.ms, m.length / 2) };
    if (x.down === 'p' || x.down === 'r') o.down = x.down;
    if (isMove(x.by)) o.by = x.by;
    return extras(x, o, K_RISE);
  }
  function repairFight(x) {
    var i, r, rises = [];
    if (!isObj(x) || !pos(x.f) || x.f > 99 || !isRoom(x.room)) return null;
    if (Array.isArray(x.rises)) {
      for (i = 0; i < x.rises.length && rises.length < MAX_RISES; i++) {
        r = repairRise(x.rises[i]);
        if (r) rises.push(r);
      }
    }
    if (!rises.length) return null;
    var o = { f: x.f, room: x.room, st: nat(x.st) && x.st <= 99 ? x.st : 0, rises: rises };
    if (isEnd(x.end)) o.end = x.end;
    return extras(x, o, K_FIGHT);
  }
  function repairRun(x) {
    var i, f, fs = [], fires = [], s;
    if (!isObj(x) || !pos(x.n)) return null;
    if (Array.isArray(x.f)) {
      for (i = 0; i < x.f.length && fs.length < MAX_F; i++) {
        f = repairFight(x.f[i]);
        if (f) fs.push(f);
      }
    }
    if (Array.isArray(x.fires)) {
      for (i = 0; i < x.fires.length && fires.length < MAX_FIRES; i++) {
        s = x.fires[i];
        fires.push(typeof s === 'string' && s && s.length <= MAX_STR ? s : '-');
      }
    }
    var o = {
      n: x.n, build: prim(x.build), rules: str(x.rules), seed: prim(x.seed),
      done: x.done === 1 || x.done === true ? 1 : 0,
      form: typeof x.form === 'string' && x.form ? x.form.slice(0, 24) : null,
      f: fs, fires: fires
    };
    if (x.won === 1 || x.won === true) o.won = 1; else if (x.won === 0 || x.won === false) o.won = 0;
    if (pos(x.cr) && x.cr !== x.n) o.cr = x.cr;
    return extras(x, o, K_RUN);
  }
  function repairRuns(x) {
    var out = [], i, r, seen = {};
    if (!Array.isArray(x)) return out;
    for (i = 0; i < x.length; i++) {
      r = null;
      try { r = repairRun(x[i]); } catch (e) { r = null; }     // one bad entry never takes the others with it
      if (r && !seen[r.n]) { seen[r.n] = 1; out.push(r); }
    }
    out.sort(function (a, b) { return a.n - b.n; });
    return out.length > MAX_RUNS ? out.slice(out.length - MAX_RUNS) : out;
  }
  // All the exchanges of one run in one room, every stage and rise, in order.
  function roomM(run, room) {
    var m = '', i, j, f;
    for (i = 0; i < run.f.length; i++) {
      f = run.f[i];
      if (f.room === room) for (j = 0; j < f.rises.length; j++) m += f.rises[j].m;
    }
    return m.length > 2 * MAX_X ? m.slice(0, 2 * MAX_X) : m;
  }
  function repairFirst(x, runs) {
    var out = {}, k, e, m, o, i, j, run, f, last;
    if (isObj(x)) {
      for (k in x) {
        if (!own(x, k) || !isRoom(k)) continue;
        e = x[k];
        if (!isObj(e)) continue;
        m = validM(e.m);
        if (!m) continue;
        o = { run: pos(e.run) ? e.run : 0, rules: str(e.rules), m: m };
        if (isMove(e.by)) o.by = e.by;
        if (isEnd(e.end)) o.end = e.end;
        out[k] = extras(e, o, K_FIRST);
      }
    }
    // A room that the kept runs hold and `first` does not (a damaged record): the earliest kept run stands in.
    for (i = 0; i < runs.length; i++) {
      run = runs[i];
      for (j = 0; j < run.f.length; j++) {
        f = run.f[j];
        if (own(out, f.room)) continue;
        o = { run: run.n, rules: run.rules, m: roomM(run, f.room) };
        out[f.room] = o;
      }
      for (j = 0; j < run.f.length; j++) {
        f = run.f[j];
        o = out[f.room];
        if (o.run !== run.n || o.end !== undefined || !f.end || own(o, 'by')) continue;
        if (o.m !== roomM(run, f.room)) continue;              // only a `first` that this very run made
        last = f.rises[f.rises.length - 1];
        if (isMove(last.by)) o.by = last.by;
        o.end = f.end;
      }
    }
    return out;
  }
  function repairSum(x, runs, first) {
    var s = isObj(x) ? x : {}, e = isObj(s.end) ? s.end : {}, b = isObj(s.blows) ? s.blows : {};
    var cnt = { runs: 0, end: { kill: 0, spare: 0, betray: 0 }, blows: { S: 0, G: 0, F: 0 } };
    var i, j, k, f, r;
    // What the kept runs show is the least that sum can hold; a missing or broken number is counted again from them.
    for (i = 0; i < runs.length; i++) {
      r = runs[i];
      if (r.n > cnt.runs) cnt.runs = r.n;
      for (j = 0; j < r.f.length; j++) {
        f = r.f[j];
        if (f.end) cnt.end[f.end]++;
        for (k = 0; k < f.rises.length; k++) countInto(f.rises[k].m, cnt.blows);
      }
    }
    for (k in first) if (own(first, k) && first[k].run > cnt.runs) cnt.runs = first[k].run;
    function atLeast(v, least) { return nat(v) && v > least ? v : least; }
    var o = {
      runs: atLeast(s.runs, cnt.runs),
      end: { kill: atLeast(e.kill, cnt.end.kill), spare: atLeast(e.spare, cnt.end.spare), betray: atLeast(e.betray, cnt.end.betray) },
      blows: { S: atLeast(b.S, cnt.blows.S), G: atLeast(b.G, cnt.blows.G), F: atLeast(b.F, cnt.blows.F) }
    };
    extras(e, o.end, K_END); extras(b, o.blows, K_BLOWS);
    return extras(s, o, K_SUM);
  }
  function repair(raw) {
    var src = isObj(raw) ? raw : {};
    var runs = repairRuns(src.runs);
    var first, sum;
    try { first = repairFirst(src.first, runs); } catch (e) { first = repairFirst(null, runs); }
    try { sum = repairSum(src.sum, runs, first); } catch (e2) { sum = repairSum(null, runs, first); }
    return extras(src, { v: 1, sum: sum, first: first, runs: runs }, K_TOP);
  }

  // ---------- a record that does not parse: keep the longest head that does ----------
  // Cutting valid JSON at a comma and closing what is open gives valid JSON, and if the head up to one comma is sound
  // then so is the head up to every earlier one, so the last sound comma is found by halving.
  function salvage(txt) {
    var stack = [], cuts = [], inStr = false, esc = false, i, c, v, lo, hi, mid, best = null;
    if (typeof txt !== 'string' || !txt) return null;
    function closers() { return stack.slice().reverse().join(''); }
    function tryParse(s) { try { var o = JSON.parse(s); return isObj(o) ? o : null; } catch (e) { return null; } }
    for (i = 0; i < txt.length; i++) {
      c = txt.charAt(i);
      if (inStr) {
        if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false;
      } else if (c === '"') inStr = true;
      else if (c === '{') stack.push('}');
      else if (c === '[') stack.push(']');
      else if (c === '}' || c === ']') { if (stack.length) stack.pop(); }
      else if (c === ',') cuts.push([i, closers()]);
    }
    v = tryParse(txt + (inStr ? '"' : '') + closers());        // cut inside a value: the head of that value is kept too
    if (v) return v;
    lo = 0; hi = cuts.length - 1;
    while (lo <= hi) {
      mid = (lo + hi) >> 1;
      v = tryParse(txt.slice(0, cuts[mid][0]) + cuts[mid][1]);
      if (v) { best = v; lo = mid + 1; } else hi = mid - 1;
    }
    return best;
  }

  // ---------- writing ----------
  function slim(d, keepLast) {
    var o = { v: 1, sum: d.sum, first: d.first, runs: keepLast && d.runs.length ? [d.runs[d.runs.length - 1]] : [] };
    return JSON.stringify(keepLast ? extras(d, o, K_TOP) : o);
  }
  // Writes the record. true when the whole record reached storage. Never throws.
  function commit() {
    var txt;
    Record.wrote = 'none';
    try { data = repair(data); txt = JSON.stringify(data); } catch (e) { return false; }
    if (typeof txt !== 'string') return false;
    mem = txt;
    if (!store || Record.foreign) return false;
    if (txt === lastTxt) { Record.wrote = 'full'; return true; }
    try { store.setItem(KEY, txt); lastTxt = txt; Record.persistent = true; Record.wrote = 'full'; return true; }
    catch (e1) { Record.persistent = false; }
    // No room for the whole record. What the ending needs (sum, first, the latest run) is worth more than the eleven
    // older runs on disk, so a smaller record is tried. Memory keeps everything, and the next write tries the whole again.
    try { txt = slim(data, true); store.setItem(KEY, txt); lastTxt = txt; Record.wrote = 'slim'; return false; } catch (e2) { /* next */ }
    try { txt = slim(data, false); store.setItem(KEY, txt); lastTxt = txt; Record.wrote = 'bare'; return false; } catch (e3) { /* memory only */ }
    return false;
  }

  // ---------- the run in play ----------
  function coreNum(run) { return own(run, 'cr') ? run.cr : run.n; }
  function lastRun() { return data.runs.length ? data.runs[data.runs.length - 1] : null; }
  function newRun(e) {
    var last = lastRun(), n = data.sum.runs;
    if (last && last.n > n) n = last.n;
    n += 1;
    data.sum.runs = n;
    var run = { n: n, build: prim(e.build), rules: str(e.rules), seed: prim(e.seed), done: 0, form: null, f: [], fires: [] };
    // The recorder counts runs itself, so that a save that was erased (the core starts again at run 1) can never be
    // taken for the run that made `first`. The core's own number is kept beside it only when the two differ.
    if (pos(e.run) && e.run !== n) run.cr = e.run;
    data.runs.push(run);
    return run;
  }
  // The run an event belongs to, or null for an event of a run that is already closed.
  function runFor(e, make) {
    var run = lastRun(), cr = pos(e.run) ? e.run : null;
    if (run && !run.done && (cr === null || coreNum(run) === cr)) return run;
    if (run && run.done && cr !== null && coreNum(run) === cr) return null;
    return make ? newRun(e) : null;
  }
  // true while the room has been stood in only in one unbroken stretch of this run (so `first` may still grow).
  function unbroken(run, room) {
    var i, seen = false;
    for (i = 0; i < run.f.length; i++) {
      if (run.f[i].room === room) seen = true;
      else if (seen) return false;
    }
    return true;
  }
  function firstOpen(fr, run, room) {
    return isObj(fr) && fr.run === run.n && fr.end === undefined && unbroken(run, room);
  }

  function runStart(e) {
    var last = lastRun(), cr = pos(e.run) ? e.run : null, seed = prim(e.seed);
    if (last && !last.done && cr !== null && coreNum(last) === cr && (e.seed === undefined || seed === last.seed)) {
      // The same run again (a reload): nothing new starts.
      if (last.build === null) last.build = prim(e.build);
      if (last.rules === '') last.rules = str(e.rules);
      if (last.seed === null) last.seed = seed;
    } else newRun(e);
    return commit();
  }

  function exchange(e) {
    var p = e.p, r = e.r, run, st, i, idx = -1, fight, rises, rise, L, ri, turn, n, pair, fr;
    if (!isObj(p) || !isObj(r) || !isMove(p.k) || !isMove(r.k)) return false;
    if (!isRoom(e.room) || !pos(e.fight) || e.fight > 99) return false;
    run = runFor(e, true);
    if (!run) return false;
    st = nat(e.stage) && e.stage <= 99 ? e.stage : 0;
    for (i = run.f.length - 1; i >= 0; i--) if (run.f[i].f === e.fight && run.f[i].st === st) { idx = i; break; }
    if (idx >= 0 && idx !== run.f.length - 1) return false;            // an exchange of a fight that is over: stale
    if (idx < 0 && run.f.length >= MAX_F) return false;
    fight = idx >= 0 ? run.f[idx] : null;
    rises = fight ? fight.rises : [];
    L = rises.length;
    rise = L ? rises[L - 1] : null;
    ri = nat(e.rise) ? e.rise : null;
    turn = pos(e.turn) ? e.turn : null;
    if (rise) {
      n = rise.m.length / 2;
      if (ri === null) {
        if (rise.down !== undefined) rise = null;
        else if (turn !== null && turn <= n) return false;             // told twice (a reload): already written
      } else if (ri < L - 1) return false;                             // an earlier rise: stale
      else if (ri === L - 1) { if (turn !== null && turn <= n) return false; }
      else rise = null;
    }
    if (!rise && L >= MAX_RISES) return false;
    if (rise && rise.m.length >= 2 * MAX_X) return false;
    if (!fight) { fight = { f: e.fight, room: e.room, st: st, rises: rises }; run.f.push(fight); }
    if (!rise) { rise = { m: '', ms: '' }; rises.push(rise); }
    pair = p.k + r.k.toLowerCase();
    rise.m += pair;
    rise.ms += msDigit(e.ms);
    data.sum.blows[p.k]++;
    if (typeof e.form === 'string' && e.form) run.form = e.form.slice(0, 24);
    fr = own(data.first, fight.room) ? data.first[fight.room] : undefined;
    if (fr === undefined) data.first[fight.room] = { run: run.n, rules: run.rules, m: pair };
    else if (firstOpen(fr, run, fight.room) && fr.m.length < 2 * MAX_X) fr.m += pair;
    return commit();
  }

  function fightEnd(e) {
    var run = runFor(e, false), fight, rise, fr, changed = false;
    if (!run || !run.f.length) return false;
    fight = run.f[run.f.length - 1];
    if (pos(e.fight) && fight.f !== e.fight) return false;
    if (nat(e.stage) && fight.st !== e.stage) return false;
    rise = fight.rises[fight.rises.length - 1];
    if (rise.down === undefined && (e.down === 'p' || e.down === 'r')) {
      rise.down = e.down;
      if (isMove(e.by)) rise.by = e.by;
      changed = true;
    }
    if (isEnd(e.ending) && fight.end === undefined) {
      fight.end = e.ending;
      data.sum.end[e.ending]++;
      fr = own(data.first, fight.room) ? data.first[fight.room] : undefined;
      if (firstOpen(fr, run, fight.room)) {
        if (isMove(e.by)) fr.by = e.by;
        fr.end = e.ending;
      }
      changed = true;
    }
    return changed ? commit() : false;
  }

  function fire(e) {
    var run = runFor(e, false), code, after;
    if (!run) return false;
    code = e.took === 'heal' ? 'h' : e.took === 'mend' ? 'm' : null;
    if (!code) return false;
    if (typeof e.burned === 'string' && e.burned) code += ':' + e.burned.slice(0, 40);
    else if (typeof e.burned === 'number' && isFinite(e.burned)) code += ':' + e.burned;
    after = pos(e.after) ? e.after : null;
    if (after !== null) {
      if (run.fires.length >= after) return false;                     // told twice
      while (run.fires.length < after - 1 && run.fires.length < MAX_FIRES) run.fires.push('-');
    }
    if (run.fires.length >= MAX_FIRES) return false;
    run.fires.push(code);
    return commit();
  }

  function runEnd(e) {
    var run = runFor(e, false);
    if (!run) return false;
    run.done = 1;
    if (typeof e.form === 'string' && e.form) run.form = e.form.slice(0, 24);
    if (e.won === true || e.won === 1) run.won = 1; else if (e.won === false || e.won === 0) run.won = 0;
    return commit();
  }

  // Every handler takes anything and never throws.
  function safe(fn) {
    return function (e) {
      try {
        if (!data) data = repair(null);
        return isObj(e) ? fn(e) : false;
      } catch (err) { return false; }
    };
  }

  var Record = {
    KEY: KEY, BAD_KEY: BAD_KEY, MAX_RUNS: MAX_RUNS, ROOMS: ROOMS, ENDS: ENDS, MS_STEP: MS_STEP,
    persistent: false,     // true once a real storage read or write has succeeded
    damaged: false,        // true when the stored text did not parse and only its head could be kept
    foreign: false,        // true when storage holds a record of a later format: it is read as far as possible, never written
    wrote: 'none',         // what the last write put in storage: 'full', 'slim' (sum, first, latest run), 'bare' (sum, first), 'none'

    init: function (storageLike) {
      var txt = null, raw = null, bad = false;
      store = null; lastTxt = null;
      Record.persistent = false; Record.damaged = false; Record.foreign = false; Record.wrote = 'none';
      try {
        if (storageLike && typeof storageLike.getItem === 'function' && typeof storageLike.setItem === 'function') {
          store = storageLike;
          txt = store.getItem(KEY);
          Record.persistent = true;
        }
      } catch (e) { store = null; Record.persistent = false; }
      if (typeof txt !== 'string') txt = store ? null : mem;           // memory stands in only for storage that cannot be read
      if (txt) {
        try { raw = JSON.parse(txt); } catch (e2) { raw = null; bad = true; }
        if (bad) { try { raw = salvage(txt); } catch (e3) { raw = null; } }
        else if (!isObj(raw)) { raw = null; bad = true; }
      }
      try { data = repair(raw); } catch (e4) { data = repair(null); bad = true; }
      if (isObj(raw) && typeof raw.v === 'number' && raw.v > 1) Record.foreign = true;
      Record.damaged = bad;
      if (store) lastTxt = txt;
      if (bad && store && txt.length <= 200000) { try { store.setItem(BAD_KEY, txt); } catch (e5) { /* ignore */ } }
      return data;
    },

    onRunStart: safe(runStart),
    onExchange: safe(exchange),
    onFightEnd: safe(fightEnd),
    onFire: safe(fire),
    onRunEnd: safe(runEnd),

    commit: function () { try { if (!data) data = repair(null); return commit(); } catch (e) { return false; } },
    serialize: function () { try { return JSON.stringify(repair(data)); } catch (e) { return JSON.stringify(repair(null)); } },
    // Wipes the record (for "erase everything"). The core decides whether that button reaches this far.
    reset: function () {
      data = repair(null); mem = null;
      try { if (store && typeof store.removeItem === 'function') store.removeItem(KEY); } catch (e) { /* ignore */ }
      lastTxt = null;
      return data;
    },

    // Pure helpers.
    repair: function (raw) { try { return repair(raw); } catch (e) { return repair(null); } },
    salvage: function (txt) { try { return salvage(txt); } catch (e) { return null; } },
    moves: moves, msList: msList, msDigit: msDigit, roomM: roomM
  };
  // The live record. It is a new object after every write, so read it through here and do not keep it.
  Object.defineProperty(Record, 'data', { enumerable: true, get: function () { if (!data) data = repair(null); return data; } });

  R.Record = Record;
  if (typeof module !== 'undefined' && module && module.exports) module.exports = Record;
})(globalThis.RIVAL = globalThis.RIVAL || {});
