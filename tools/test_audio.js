// SHOW ME MY RIVAL — R.Audio test against a strict mock AudioContext.   node tools/test_audio.js   (exit 1 on failure)
// The mock THROWS (and records) on: non-finite param values, exponential ramps to/from <= 0, anything
// scheduled before currentTime - 1 ms, double start, stop before start, out-of-range filter/pan/rate values.
'use strict';
const path = require('path');
const fs = require('fs');
const FILE = path.join(__dirname, '..', 'src', 'audio', 'audio.js');
const ROOMS_FILE = path.join(__dirname, '..', 'src', 'audio', 'rooms.js'), ROOMS2_FILE = path.join(__dirname, '..', 'src', 'audio', 'rooms2.js'), FIGHT_FILE = path.join(__dirname, '..', 'src', 'audio', 'fight.js'), IMPACT_FILE = path.join(__dirname, '..', 'src', 'audio', 'impact.js'), HUNT_FILE = path.join(__dirname, '..', 'src', 'audio', 'hunt.js'), HUNTM_FILE = path.join(__dirname, '..', 'src', 'audio', 'hunt_music.js');

let fails = 0, passes = 0;
function ok(cond, msg) { if (cond) passes++; else { fails++; console.log('    FAIL: ' + msg); } }
function section(t) { console.log('\n=== ' + t + ' ==='); }
function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }

// ------------------------------------------------------------------ fake timers
const timers = new Map(); let timerSeq = 0;
globalThis.setInterval = function (fn) { timers.set(++timerSeq, fn); return timerSeq; };
globalThis.clearInterval = function (id) { timers.delete(id); };

// ------------------------------------------------------------------ mock Web Audio
let W;
function world() {
  W = { now: 0, created: 0, events: 0, ctxs: 0, liveSrc: new Set(), connected: new Set(), errors: [], buffers: [], curves: [],
    freqs: null, starts: null, lockResume: false, ooo: 0 };
}
function bad(msg) { const e = new Error('MOCK: ' + msg); W.errors.push(e.message); throw e; }
const fin = Number.isFinite;

class Param {
  constructor(v, name, lo, hi) { this._v = v; this._last = v; this._lastT = -1; this.name = name; this.lo = lo; this.hi = hi; }
  get value() { return this._v; }
  set value(v) { this._range(v, 'value='); this._v = v; this._last = v; this._log(v); }
  _log(v) { if (W.freqs && this.name === 'osc.frequency') W.freqs.push(v); }
  _range(v, what) {
    if (!fin(v)) bad(this.name + ' ' + what + ' non-finite ' + v);
    if (this.lo !== undefined && (v < this.lo || v > this.hi)) bad(this.name + ' ' + what + ' out of range ' + v);
  }
  _ev(v, t, what) {
    this._range(v, what);
    if (!fin(t) || t < W.now - 0.001) bad(this.name + '.' + what + ' in the past: t=' + t + ' now=' + W.now);
    if (t < this._lastT - 1e-6) W.ooo++;
    this._lastT = t; W.events++;
  }
  setValueAtTime(v, t) { this._ev(v, t, 'setValueAtTime'); this._last = v; this._log(v); return this; }
  linearRampToValueAtTime(v, t) { this._ev(v, t, 'linearRamp'); this._last = v; return this; }
  exponentialRampToValueAtTime(v, t) {
    this._ev(v, t, 'expRamp');
    if (v <= 0) bad(this.name + ' exponential ramp TO ' + v);
    if (this._last <= 0) bad(this.name + ' exponential ramp FROM ' + this._last);
    this._last = v; return this;
  }
  setTargetAtTime(v, t, tc) {
    this._ev(v, t, 'setTarget');
    if (!fin(tc) || tc < 0) bad(this.name + ' setTarget timeConstant ' + tc);
    this._last = v; if (W.targets && this.name === 'osc.frequency') W.targets.push(v);
    return this;
  }
  cancelScheduledValues(t) { if (!fin(t)) bad('cancel non-finite'); return this; }
}
class Node {
  constructor(kind) { this.kind = kind; W.created++; }
  connect(dst) {
    if (!(dst instanceof Node) && !(dst instanceof Param)) bad(this.kind + '.connect to a non-node');
    W.connected.add(this); return dst;
  }
  disconnect() { W.connected.delete(this); }
}
class Source extends Node {
  constructor(kind) { super(kind); this.onended = null; this._started = false; this._t1 = Infinity; }
  start(when, offset) {
    if (when === undefined) when = W.now;
    if (this._started) bad(this.kind + ' started twice');
    if (!fin(when) || when < W.now - 0.001) bad(this.kind + '.start in the past: ' + when + ' now=' + W.now);
    if (this.kind === 'buffer') {
      if (!this.buffer) bad('buffer source started without a buffer');
      if (offset !== undefined && (!fin(offset) || offset < 0 || offset > this.buffer.duration)) bad('bad buffer offset ' + offset);
      if (!this.loop) this._t1 = when + (this.buffer.duration - (offset || 0)) / this.playbackRate.value;
      if (W.starts) W.starts.push([when, this.buffer]);
    }
    this._started = true; this._t0 = when; W.liveSrc.add(this);
  }
  stop(when) {
    if (!this._started) bad(this.kind + '.stop before start');
    if (when === undefined) when = W.now;
    if (!fin(when) || when < W.now - 0.001) bad(this.kind + '.stop in the past: ' + when);
    this._t1 = Math.min(this._t1, Math.max(when, this._t0));
  }
}
const OSC_TYPES = { sine: 1, square: 1, sawtooth: 1, triangle: 1 };
const BQ_TYPES = { lowpass: 1, highpass: 1, bandpass: 1, lowshelf: 1, highshelf: 1, peaking: 1, notch: 1, allpass: 1 };
class Ctx {
  constructor() { W.ctxs++; W.ctx = this; this.sampleRate = 44100; this.state = 'suspended'; this.destination = new Node('destination'); }
  get currentTime() { return W.now; }
  resume() { if (!W.lockResume) this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  createGain() { const n = new Node('gain'); n.gain = new Param(1, 'gain.gain'); return n; }
  createOscillator() {
    const n = new Source('osc'); let ty = 'sine';
    n.frequency = new Param(440, 'osc.frequency', -22050, 22050); n.detune = new Param(0, 'osc.detune');
    Object.defineProperty(n, 'type', { get() { return ty; }, set(v) { if (!OSC_TYPES[v]) bad('bad osc type ' + v); ty = v; } });
    n.setPeriodicWave = function (w) { if (!w || !w._pw) bad('bad periodic wave'); ty = 'custom'; };
    return n;
  }
  createBufferSource() {
    const n = new Source('buffer');
    n.buffer = null; n.loop = false; n.playbackRate = new Param(1, 'buffer.playbackRate', 0.01, 64); n.detune = new Param(0, 'buffer.detune');
    return n;
  }
  createBiquadFilter() {
    const n = new Node('biquad'); let ty = 'lowpass';
    n.frequency = new Param(350, 'biquad.frequency', 1, 22050); n.Q = new Param(1, 'biquad.Q', -100, 100);
    n.gain = new Param(0, 'biquad.gain'); n.detune = new Param(0, 'biquad.detune');
    Object.defineProperty(n, 'type', { get() { return ty; }, set(v) { if (!BQ_TYPES[v]) bad('bad biquad type ' + v); ty = v; } });
    return n;
  }
  createConvolver() { const n = new Node('convolver'); n.buffer = null; n.normalize = true; return n; }
  createDynamicsCompressor() {
    const n = new Node('compressor');
    n.threshold = new Param(-24, 'comp.threshold', -100, 0); n.knee = new Param(30, 'comp.knee', 0, 40);
    n.ratio = new Param(12, 'comp.ratio', 1, 20); n.attack = new Param(0.003, 'comp.attack', 0, 1); n.release = new Param(0.25, 'comp.release', 0, 1);
    return n;
  }
  createWaveShaper() {
    const n = new Node('shaper'); let c = null;
    Object.defineProperty(n, 'curve', { get() { return c; }, set(v) { if (!(v instanceof Float32Array)) bad('curve not Float32Array'); c = v; W.curves.push(v); } });
    n.oversample = 'none'; return n;
  }
  createStereoPanner() { const n = new Node('panner'); n.pan = new Param(0, 'panner.pan', -1, 1); return n; }
  createDelay(max) { const n = new Node('delay'); n.delayTime = new Param(0, 'delay.delayTime', 0, max || 1); return n; }
  createBuffer(ch, len, sr) {
    if (!(ch >= 1) || !Number.isInteger(len) || len < 1 || !fin(sr)) bad('createBuffer(' + ch + ',' + len + ',' + sr + ')');
    const data = []; for (let i = 0; i < ch; i++) data.push(new Float32Array(len));
    const b = { numberOfChannels: ch, length: len, sampleRate: sr, duration: len / sr, getChannelData(c) { return data[c]; } };
    W.buffers.push(b); return b;
  }
  createPeriodicWave(re, im) { if (re.length !== im.length) bad('periodic wave arrays differ'); return { _pw: true }; }
}

function advance(dt) {
  if (W.ctx && W.ctx.state !== 'running') return;
  W.now += dt;
  for (const s of Array.from(W.liveSrc)) {
    if (s._t1 <= W.now) {
      W.liveSrc.delete(s);
      if (s.onended) { try { s.onended.call(s, { type: 'ended' }); } catch (e) { W.errors.push('onended threw: ' + e.message); } }
    }
  }
}
function step(dt) { advance(dt); for (const fn of Array.from(timers.values())) fn(); }
function run(sec, dt, each) {
  dt = dt || 0.05;
  const n = Math.round(sec / dt);
  for (let i = 0; i < n; i++) { step(dt); if (each) each(i, i * dt); }
}

const swallowed = [];
function load(opts) {
  opts = opts || {};
  world(); timers.clear();
  delete globalThis.RIVAL; delete require.cache[require.resolve(FILE)]; delete require.cache[require.resolve(ROOMS_FILE)]; delete require.cache[require.resolve(ROOMS2_FILE)]; delete require.cache[require.resolve(FIGHT_FILE)]; delete require.cache[require.resolve(IMPACT_FILE)]; delete require.cache[require.resolve(HUNT_FILE)]; delete require.cache[require.resolve(HUNTM_FILE)];
  if (opts.noAC) { delete globalThis.AudioContext; delete globalThis.webkitAudioContext; }
  else if (opts.webkit) { delete globalThis.AudioContext; globalThis.webkitAudioContext = Ctx; }
  else globalThis.AudioContext = Ctx;
  globalThis.RIVAL = {};
  if (opts.save) globalThis.RIVAL.Save = opts.save;
  require(FILE); require(ROOMS_FILE); require(ROOMS2_FILE); require(FIGHT_FILE); require(IMPACT_FILE); require(HUNT_FILE); require(HUNTM_FILE);
  const A = globalThis.RIVAL.Audio;
  A.onerror = function (e) { swallowed.push((e && e.stack) || String(e)); };
  return A;
}
function clean(label) {
  ok(W.errors.length === 0, label + ': mock violations: ' + W.errors.slice(0, 3).join(' | '));
  ok(swallowed.length === 0, label + ': swallowed exceptions: ' + swallowed.slice(0, 2).join(' | '));
  W.errors.length = 0; swallowed.length = 0;
}

const SFX = ['whoosh_s', 'whoosh_f', 'guard_up', 'hit', 'clang', 'clash_s', 'clash_g', 'clash_f', 'guard_break', 'seal', 'crack', 'tick',
  'select', 'back', 'heal', 'boon', 'rival_draft', 'deathblow', 'final_blow', 'you_died', 'phase2', 'bell', 'type', 'unlock', 'step', 'ember',
  'door_burst', 'big_bell', 'water_rise', 'plash', 'splash', 'gust', 'wind_turn', 'ghost_rest', 'eye_open', 'eye_shut', 'eclipse', 'ring_out', 'shove',
  'tide', 'stone', 'candle_out', 'wind_spend', 'trust', 'charge',
  'quench', 'iron_glow', 'glass_clink', 'cup_pour', 'toast', 'lamp_on', 'lamp_off', 'curtain_fall', 'applause',
  'parry', 'lock', 'cut_big', 'dash', 'leap', 'land', 'thunder', 'glass_storm', 'posture', 'string', 'lie', 'truth', 'steal', 'give_back',
  'end_ruthless', 'end_merciful', 'end_deceitful',
  'screen_cut', 'mask_off', 'mind', 'bow', 'clash', 'draw', 'swing', 'bell_far',
  'clank', 'wheel_arm', 'resist', 'unlearned', 'toll', 'tick_low', 'bet', 'bet_win', 'bet_lose', 'yank', 'curtain', 'late', 'title_false', 'eye'];                // 'silence' makes no sound of its own: section 5
const ROOMS = ['room_nave', 'room_vespers', 'room_leak', 'room_draught', 'room_wake', 'room_moon', 'room_kiln', 'room_feast', 'room_stage'];
const CUES = ['title', 'drone', 'bonfire', 'boss', 'boss2', 'death', 'credits', 'altar1', 'altar2', 'altar3', 'altar4', 'altar5', 'altar6', 'altar7'].concat(ROOMS);
const API = ['init', 'setMuted', 'suspend', 'resume', 'sfx', 'music', 'heartbeat', 'intensity', 'breath', 'resolve', 'tollCount', 'stake', 'tension'];
function pokeAll(A) {
  A.setMuted(true); A.setMuted(false); A.suspend(); A.resume();
  SFX.forEach(function (n) { A.sfx(n); A.sfx(n, { pitch: 2, vol: 0.5 }); });
  A.sfx('nope'); A.sfx(); A.sfx(null, null); A.sfx('constructor'); A.sfx({}, 3);
  A.sfx('silence'); A.sfx('silence', { sec: NaN }); A.sfx('silence', { sec: -4 }); A.sfx('silence', { sec: 1e9 }); A.sfx('silence', null);
  A.intensity(0.7); A.intensity(NaN); A.intensity(); A.intensity('x'); A.intensity(-9); A.intensity(9); A.intensity(0.4);
  A.breath(true); A.breath(1); A.breath(false); A.breath(); A.breath(true); A.resolve(); A.music('altar4', 1); A.resolve(); A.breath(0);
  [0, 3, 2, 1, 0, 1, NaN, undefined, 'x', -4, 99].forEach(function (n) { A.tollCount(n); A.stake(n); }); A.tollCount(0, NaN); A.tollCount(3, 1e9); A.stake(1);
  A.music('boss', 1); A.music('nope'); A.music(null); A.music(); A.heartbeat(100); A.heartbeat(0); A.heartbeat(NaN); A.heartbeat('x');
  A.intensity(0.5); A.intensity(NaN); A.intensity('x'); A.intensity(); A.intensity(9); A.intensity(-1);
}

// ================================================================== 0. no Web Audio at all
section('0. no AudioContext');
(function () {
  const A = load({ noAC: true });
  let threw = null;
  try { pokeAll(A); A.init(); A.init(); pokeAll(A); } catch (e) { threw = e; }
  ok(!threw, 'throws without AudioContext: ' + threw);
  ok(API.every(function (k) { return typeof A[k] === 'function'; }), 'API incomplete');
  ok(A.ready === false && W.created === 0, 'did something without AudioContext');
  clean('no AC');
})();

// ================================================================== 1. before init / init / mute from save
section('1. before init, init, unlock, mute');
(function () {
  let A = load({ webkit: true, save: { data: { settings: { muted: true } } } }), threw = null;
  try { pokeAll(A); } catch (e) { threw = e; }
  ok(!threw, 'throws before init: ' + threw);
  ok(W.created === 0 && W.ctxs === 0 && timers.size === 0, 'created nodes / context / timers before init');
  A = load({ webkit: true, save: { data: { settings: { muted: true } } } });
  A.music('title');
  A.init();
  ok(A.ready === true && W.ctxs === 1, 'init did not create exactly one context (webkit prefix)');
  ok(A.muted === true, 'initial mute not read from R.Save');
  ok(W.ctx.state === 'running', 'context not resumed by init');
  ok(A._dbg().cue === 'title', 'cue requested before init did not start at init');
  const n0 = W.created; A.sfx('clang'); A.sfx('type');
  ok(W.created === n0, 'muted sfx still built nodes');
  A.init(); A.init();
  ok(W.ctxs === 1, 'init not idempotent');
  A.setMuted(false); A.sfx('clang');
  ok(W.created > n0 && A.muted === false, 'unmute did not restore sfx');
  run(3);
  clean('init');
  W.buffers.forEach(function (b, i) {
    let pk = 0, good = true;
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let k = 0; k < d.length; k++) { if (!fin(d[k])) good = false; if (Math.abs(d[k]) > pk) pk = Math.abs(d[k]); } }
    ok(good, 'buffer ' + i + ' has non-finite samples');
    ok(b.length === 1 || (pk > 0.05 && pk < 4), 'buffer ' + i + ' (' + b.duration.toFixed(2) + ' s) peak ' + pk.toFixed(3));
  });
  console.log('    generated buffers: ' + W.buffers.map(function (b) { return b.duration.toFixed(2) + 's'; }).join(', '));

  // a context that refuses to resume must not queue a burst
  A = load(); W.lockResume = true; A.init();
  for (let i = 0; i < 50; i++) A.sfx(SFX[i % SFX.length]);
  ok(A._dbg().live <= 3, 'locked context queued ' + A._dbg().live + ' voices');
  W.lockResume = false; A.sfx('tick'); run(6);
  ok(A._dbg().live === 0 && W.liveSrc.size === 0, 'voices stuck after unlock');
  clean('locked context');
})();

// ================================================================== 2. every SFX
section('2. every SFX at pitch 0.5 / 1 / 2 (nodes, sources, length)');
const A = load();
A.init(); run(0.3);
A.place(1); A.place(null); run(1);                          // the punch's own chain (audio/impact.js) is built once
const BASE = W.connected.size;
ok(W.liveSrc.size === 0, 'sources alive after init: ' + W.liveSrc.size);
console.log('    persistent graph: ' + BASE + ' connected nodes, ' + W.created + ' created at init');
(function () {
  const rows = [];
  SFX.forEach(function (name) {
    [0.5, 1, 2].forEach(function (p) {
      const c0 = W.created, t0 = W.now; let srcs = 0, len = 0;
      A.sfx(name, { pitch: p });
      srcs = W.liveSrc.size;
      ok(srcs > 0, name + ' @' + p + ' made no sound');
      for (let i = 0; i < 160 && W.liveSrc.size; i++) { step(0.05); len = W.now - t0; }
      ok(W.liveSrc.size === 0 && W.connected.size === BASE && A._dbg().live === 0 && A._dbg().type === 0,
        name + ' @' + p + ' leaked: src ' + W.liveSrc.size + ' connected +' + (W.connected.size - BASE) + ' live ' + A._dbg().live);
      if (p === 1) rows.push(pad(name, 12) + pad(W.created - c0, 4) + pad(srcs, 4) + len.toFixed(2) + 's');
    });
  });
  for (let i = 0; i < rows.length; i += 3) console.log('    ' + rows.slice(i, i + 3).map(function (r) { return pad(r, 30); }).join(''));
  // odd options, unknown names
  const c1 = W.created;
  ['nope', '', 'constructor', '__proto__', 'toString'].forEach(function (n) { A.sfx(n); A.sfx(n, { pitch: 2 }); });
  A.sfx(); A.sfx(null); A.sfx(42); A.sfx({});
  ok(W.created === c1, 'unknown sfx names built nodes');
  SFX.forEach(function (n) {
    [{ pitch: NaN }, { pitch: Infinity, vol: -1 }, { pitch: 0, vol: 0 }, { pitch: -3 }, { pitch: '2', vol: 'x' }, { vol: 1e9, pitch: 1e9 }, null, 7, 'x',
      { n: 3 }, { rarity: 'rare' }, { n: 99 }].forEach(function (o) { A.sfx(n, o); });
    run(0.2);
  });
  run(8);
  ok(W.liveSrc.size === 0 && W.connected.size === BASE, 'leak after odd options');
  // pile-up: polyphony cap
  let peak = 0;
  for (let i = 0; i < 300; i++) { A.sfx(SFX[i % SFX.length], { pitch: 0.5 + (i % 7) * 0.25 }); peak = Math.max(peak, A._dbg().live); }
  console.log('    300 sfx in one frame -> peak live voices ' + peak + ', sources ' + W.liveSrc.size);
  ok(peak <= 36, 'polyphony cap exceeded: ' + peak);
  run(8);
  ok(W.liveSrc.size === 0 && W.connected.size === BASE && A._dbg().live === 0, 'leak after pile-up');
  clean('sfx');
})();

// ================================================================== 2b. the blows: takes, places, heat (audio/fight.js)
section('2b. every take of every blow at every place');
(function () {
  const F = A._fight, names = Object.keys(F.TAKES), places = [null].concat(Object.keys(F.PLACES));
  let most = 0, n = 0;
  places.forEach(function (w) {
    A.place(w);
    names.forEach(function (name) {
      for (let k = 0; k < F.TAKES[name]; k++) [undefined, { pitch: 0.4, dmg: 9 }, { pitch: 2.5, vol: 0.3, dmg: 1, sec: 0.3 }].forEach(function (o) {
        F.force(k); A.sfx(name, o); n++; most = Math.max(most, W.liveSrc.size); ok(W.liveSrc.size > 0, name + ' take ' + k + ' at ' + w + ' made no sound');
        for (let i = 0; i < 80 && W.liveSrc.size; i++) step(0.1);
      });
    });
    ok(W.liveSrc.size === 0 && W.connected.size === BASE && A._dbg().live === 0, 'leak at place ' + w);
  });
  F.force(null);
  console.log('    ' + n + ' blows, at most ' + most + ' sources for one');
  ok(most <= 60, 'one blow uses ' + most + ' sources');
  // chance never gives the same take twice in a row, and none is left out
  names.forEach(function (name) {
    if (F.TAKES[name] < 2) return;
    const seen = {}; let prev = -1, twice = 0;
    for (let i = 0; i < 120; i++) { A.sfx(name); const k = F.last[name][F.last[name].length - 1]; if (k === prev) twice++; prev = k; seen[k] = 1; run(4, 0.5); }
    ok(twice === 0, name + ' repeated a take ' + twice + ' times'); ok(Object.keys(seen).length === F.TAKES[name], name + ' never played some takes');
  });
  // every place of the game has a sound, and names that are none do no harm
  ROOMS.forEach(function (r) { A.place(r.slice(5)); ok(F.here() === r.slice(5) && F.PLACES[r.slice(5)], r + ' has no floor'); });
  ['nope', 'constructor', NaN, undefined, {}, 0].forEach(function (x) { A.place(x); A.sfx('step'); A.sfx('hit', { dmg: 9 }); }); run(6);
  A.place('kiln'); A.music('room_kiln', 0.1); ok(F.here() === 'kiln', 'the music of a fight took its floor away');
  A.music('bonfire', 0.1); ok(F.here() === null, 'the fire kept the floor of the last fight'); A.music(null, 0.1); run(8);
  // heat: a flurry warms, a pause cools
  for (let i = 0; i < 12; i++) { A.sfx('parry'); run(0.2); } const warm = F.heat(); run(10); A.sfx('whoosh_s');
  ok(warm > 0.6 && F.heat() < 0.05, 'heat ' + warm.toFixed(2) + ' after a flurry, ' + F.heat().toFixed(2) + ' after a pause'); run(4);
  [0, 1, 2, 3, NaN, 99].forEach(function (d) { ['end_ruthless', 'end_merciful', 'end_deceitful'].forEach(function (x) { A.sfx(x, { deep: d }); run(6, 0.1); }); });
  ok(W.liveSrc.size === 0 && W.connected.size === BASE, 'leak after the blows');
  A.place(null); clean('blows');
})();

// ================================================================== 2c. the seventh fight hits harder (audio/impact.js)
section('2c. the punch: only in the seventh fight, by weight, one a frame, and everything comes back');
(function () {
  const g = A._kit.graph(), P = Param.prototype, orig = P.setTargetAtTime, last = new Map();
  P.setTargetAtTime = function (v, t, tc) { last.set(this, [v, t]); return orig.call(this, v, t, tc); };
  const cost = function (n, o) { const c = W.created; A.sfx(n, o); const r = W.created - c; run(8, 0.1); return r; };
  const rest = function (v, label) { ok(last.get(g.sfx.gain)[0] === v, label + ': the small sounds end at ' + last.get(g.sfx.gain)[0] + ', not ' + v); };
  const FIXED = { hit: { dmg: 6 }, final_blow: {}, step: {} };
  A._fight.force(0);
  ok(!A._impact.on(), 'on without a place');
  A.place('kiln'); ok(!A._impact.on(), 'on in a room of fights 1 to 6'); last.clear();
  Object.keys(FIXED).forEach(function (n) { cost(n, FIXED[n]); }); ok(!last.has(g.sfx.gain), 'fights 1 to 6 changed');
  A.place(1); ok(A._impact.on(), 'off in the seventh fight'); ok(last.get(g.mus.gain)[0] < 0.55, 'the music does not stand back'); rest(0.7, 'place 1');
  Object.keys(A._impact.WEIGHT).forEach(function (n) { [undefined, { to: 'p', dmg: 9 }, { to: 'r', dmg: 1, vol: 0.2, pitch: 2 }, { dmg: NaN, vol: 0 }].forEach(function (o) { cost(n, o); }); rest(0.7, n); });
  // one frame, one punch; and a heavier one still gets through
  A.sfx('cut_big'); const c0 = W.created; A.sfx('clank'); const light = W.created - c0; run(8, 0.1); ok(cost('clank') > light, 'two blows of one frame punched twice');
  // the hunt (audio/hunt.js), with and without sense in the options
  [undefined, { near: 0, left: 0, rate: 0, pan: -1 }, { near: 3, left: 1, rate: 1, pan: 1 }, { near: NaN, left: 'x', rate: -4, pan: 9 }].forEach(function (o) {
    ['hunt_step', 'hunt_breath', 'hunt_heart', 'hunt_silence'].forEach(function (n) { A.sfx(n, o); ok(W.liveSrc.size > 0, n + ' made no sound'); run(3, 0.1); ok(W.liveSrc.size === 0, n + ' does not end'); });
  });
  // the hunt's music (audio/hunt_music.js): every part at every distance; his blows play the guitars; nothing of it is left behind
  A.breath(false);
  ['hunt1', 'hunt2', 'hunt3', 'hunt4', 'hunt5'].forEach(function (n) {
    A.music(n, 0.1); ok(A._dbg().cue === n, n + ' did not start'); ok(A._impact.on(), n + ' took the punch away');
    [0, 1, 2, 3, NaN, 9, undefined].forEach(function (d) { A.prowl(d); let most = 0; run(40, 0.05, function () { most = Math.max(most, W.liveSrc.size); }); ok(most > 0, n + ' is silent at ' + d); });
    A.breath(true); ok(!A._dbg().breath, 'the held breath puts out ' + n); A.breath(false);
  });
  ok(A._hunt.kit() !== null, 'the sounds of the hunt are never ready');
  A.sfx('hit', { dmg: 4, to: 'p' }); const plain = cost('hit', { dmg: 4, to: 'p' }); rest(0.7, 'a hit over the riff');
  A.pummel(true); run(3, 0.05); const struck = cost('hit', { dmg: 4, to: 'p' }); ok(struck > plain, 'a blow of a beating does not strike the guitars: ' + struck + ' to ' + plain);
  ['final_blow', 'land', 'door_burst'].forEach(function (n) { A.sfx(n, { pitch: 0.4 }); run(1, 0.05); }); A.pummel(false); run(3, 0.05); ok(!A._hunt.beaten(), 'still beaten');
  A.pummel(true); A.music(null, 0.1); ok(!A._hunt.beaten(), 'the beating outlives its music'); run(8, 0.1); ok(W.liveSrc.size === 0, 'the hunt leaves ' + W.liveSrc.size + ' sources behind');
  A._hunt.PART[5].form.forEach(function (f) { ok(f[0].length > 4 && f[0][0], 'a riff that begins with nothing'); });
  // the blows go around the limiter, so mute has to hold them too
  A.setMuted(true); ok(last.get(g.loud.gain)[0] === 0, 'muted, and the blows still sound'); A.setMuted(false); ok(last.get(g.loud.gain)[0] > 0, 'the blows stay mute'); run(1);
  // a light blow does not end the hole of the last one
  A.sfx('final_blow'); const end = last.get(g.sfx.gain)[1]; step(0.1); A.sfx('clash'); ok(last.get(g.sfx.gain)[1] >= end - 1e-6, 'a clash ended the silence of the last blow'); run(8, 0.1);
  // it hit you: the world goes dull, and clears
  last.clear(); A.sfx('hit', { dmg: 4, to: 'p' }); ok(Array.from(last.values()).some(function (x) { return x[0] === 18000; }), 'the world does not clear again'); run(8, 0.1);
  [0, 1, 2, 3, NaN].forEach(function (d) { ['end_ruthless', 'end_deceitful'].forEach(function (x) { A.sfx(x, { deep: d }); run(8, 0.1); rest(0.7, x); }); });
  A.music('altar2', 0.1); ok(A._impact.on(), 'the music of the seventh fight took the punch away'); A.music('bonfire', 0.1);
  ok(!A._impact.on() && last.get(g.mus.gain)[0] === 0.55, 'the fire is quieter after the seventh fight'); rest(1, 'the fire');
  A.music(null, 0.1); run(9); P.setTargetAtTime = orig; A._fight.force(null); A.place(null);
  ok(W.liveSrc.size === 0 && W.connected.size === BASE, 'leak after the punches: ' + W.liveSrc.size + ' ' + (W.connected.size - BASE)); clean('punches');
})();

// ================================================================== 3. music
section('3. music: 120 s per cue, cross-fades, heartbeat, suspend/resume');
function pcs(list) {            // pitch classes relative to D, counting only values within 6 cents of a tempered pitch
  const set = {};
  list.forEach(function (f) { if (!(f > 20)) return; const x = 12 * Math.log2(f / 293.66), r = Math.round(x); if (Math.abs(x - r) < 0.06) set[((r % 12) + 12) % 12] = 1; });
  return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
}
// boss2's lead is doubled a tritone below, so its allowed set is D Locrian plus D Locrian transposed by 6
const SCALE = { boss: [0, 1, 3, 5, 7, 8, 10], boss2: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], credits: [0, 2, 3, 4, 5, 7, 9, 10],
  room_nave: [0, 2, 3, 4, 5, 7, 8, 9, 10, 11], room_vespers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], room_leak: [0, 2, 3, 5, 7, 9, 10],
  room_draught: [0, 1, 2, 3, 5, 7, 8, 10, 11], room_wake: [0, 2, 3, 5, 7, 8, 9, 10, 11], room_moon: [0, 1, 2, 4, 5, 6, 7, 8, 11],
  // kiln: D Phrygian dominant. feast: any key once drunk; section 3c holds it to D major and its borrowed chords while sober. stage: Hungarian minor, a D7 and an E flat
  room_kiln: [0, 1, 4, 5, 7, 8, 10], room_feast: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], room_stage: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11],
  // no F sharp (4) in any altar cue before the last bar of altar4 (bar 32, past the 120 s rendered here); C sharp (11) only over the dominant
  altar1: [0, 1, 3, 5, 6, 7, 8, 10], altar2: [0, 1, 2, 3, 5, 6, 7, 8, 10, 11], altar3: [0, 1, 2, 3, 5, 6, 7, 8, 10], altar4: [0, 1, 2, 3, 5, 7, 8, 10, 11],
  altar5: [0, 1, 2, 3, 5, 6, 7, 8, 10, 11], altar6: [0, 1, 2, 3, 5, 6, 7, 8, 10, 11], altar7: [0, 1, 2, 3, 5, 7, 8, 10] };
const NAT = [0, 1, 2, 3, 5, 7, 8, 10];
const stats = {};
(function () {
  let hbBuf = null;
  CUES.forEach(function (name, ci) {
    W.freqs = []; W.targets = []; W.starts = [];
    const c0 = W.created, e0 = W.events; let peakSrc = 0, peakConn = 0, mid = 0, t0 = W.now, susp = 0, sfxN = 0, sfxE = 0;
    A.intensity(1);                                        // the rooms at their fullest
    A.music(name, ci % 2 ? 1 : 0.3);
    ok(A._dbg().cue === name, name + ' did not start');
    const n1 = W.created; A.music(name, 1);
    ok(W.created === n1, 'music(' + name + ') while already playing rebuilt the cue');
    const built = W.freqs; W.freqs = null;                 // the old cue is still fading: do not log its notes
    run(120, 0.05, function (i, t) {
      if (i === 30) W.freqs = built;
      if (A._dbg().live === 0) {                           // the cue's own voices, not the sfx played over it
        if (W.liveSrc.size > peakSrc) peakSrc = W.liveSrc.size;
        if (W.connected.size > peakConn) peakConn = W.connected.size;
      }
      if (i === 400) A.heartbeat(66);
      if (i === 700) A.heartbeat(100);
      if (i === 900) A.heartbeat(0);
      if (i === 1000) {                                    // tab hidden for a while
        A.suspend(); const tn = W.now, cr = W.created;
        for (let k = 0; k < 100; k++) step(0.05);
        A.sfx('clang'); A.heartbeat(80); A.heartbeat(0);
        ok(W.now === tn && timers.size === 0, name + ': clock/scheduler ran while suspended');
        ok(W.created === cr, name + ': built nodes while suspended');
        A.resume(); susp++;
        ok(W.ctx.state === 'running' && timers.size === 1 && A._dbg().cue === name, name + ': did not resume');
      }
      if (i === 1200) mid = W.connected.size;
      if (i % 97 === 0) {                                  // sfx over the music, kept out of the cue's own statistics
        const fq = W.freqs, cn = W.created, en = W.events; W.freqs = null;
        A.sfx(SFX[(i / 97) % SFX.length | 0]);
        W.freqs = fq; sfxN += W.created - cn; sfxE += W.events - en;
      }
    });
    const p = pcs(W.freqs), bars = W.targets.length, pp = pcs(W.targets);   // pp: pad chord tones
    stats[name] = { peakSrc: peakSrc, perMin: (W.created - c0 - sfxN) / 2, evMin: (W.events - e0 - sfxE) / 2, pcs: p, steady: W.connected.size - mid };
    ok(Math.abs(W.now - t0 - 120) < 0.01, name + ': clock');
    ok(Math.abs(W.connected.size - mid) < 40, name + ': connected nodes drift ' + mid + ' -> ' + W.connected.size);
    const allowed = SCALE[name] || NAT;
    ok(p.every(function (x) { return allowed.indexOf(x) >= 0; }), name + ': out-of-scale pitch classes ' + p.join(','));
    if (name.indexOf('altar') === 0) {
      ok(pp.every(function (x) { return allowed.indexOf(x) >= 0; }), name + ': out-of-scale glides ' + pp.join(','));
      ok([0, 3, 7].every(function (x) { return pp.indexOf(x) >= 0; }), name + ': no D minor in it: ' + pp.join(','));
      ok(stats[name].perMin < 1500, name + ' builds ' + stats[name].perMin + ' nodes/min');
    }
    if (name === 'boss') { ok(p.indexOf(7) >= 0 && p.indexOf(1) >= 0 && pp.indexOf(7) >= 0 && pp.indexOf(4) < 0 && pp.indexOf(6) < 0, 'boss pad/lead not D Phrygian: ' + pp.join(',')); ok(Math.abs(bars / 6 - 48) <= 1, 'boss tempo: ' + bars / 6 + ' bars in 120 s (want 48 = 96 bpm)'); }
    if (name === 'boss2') { ok(pp.indexOf(6) >= 0 && pp.indexOf(7) < 0 && pp.indexOf(4) < 0, 'boss2 pad is not Locrian (Ab, no A): ' + pp.join(',')); ok(Math.abs(bars / 6 - 66) <= 1, 'boss2 tempo: ' + bars / 6 + ' bars (want 66 = 132 bpm)'); }
    if (name === 'credits') { ok(pp.indexOf(4) >= 0 && p.indexOf(4) >= 0, 'credits never reaches F sharp (D major)'); ok(Math.abs(bars / 4 - 33) <= 1, 'credits tempo: ' + bars / 4 + ' bars (want 33 = 66 bpm)'); }
    if (name !== 'credits' && name !== 'boss2' && ROOMS.indexOf(name) < 0) ok(p.indexOf(4) < 0, name + ' contains a major third (F sharp)');
    if (!hbBuf) { const h = W.starts.filter(function (s) { return Math.abs(s[1].duration - 0.34) < 0.01; }); ok(h.length > 20, name + ': heartbeat did not play (' + h.length + ')'); hbBuf = h.length ? h[0][1] : null; }
    console.log('    ' + pad(name, 8) + ' peak sources ' + pad(peakSrc, 4) + ' peak connected ' + pad(peakConn, 4) + ' nodes/min ' + pad(stats[name].perMin, 7) +
      ' param events/min ' + pad(Math.round(stats[name].evMin), 6) + ' pitch classes [' + p.join(' ') + ']' + (pp.length ? ' pad [' + pp.join(' ') + ']' : ''));
    clean(name);
  });
  // heartbeat timing, across a music change
  W.starts = []; A.heartbeat(66); const tA = W.now;
  run(10); A.music('drone', 0.5); run(10); const tB = W.now; A.heartbeat(100); run(12); A.music('boss', 0.5); A.heartbeat(0); run(3);
  const beats = W.starts.filter(function (s) { return s[1] === hbBuf; }).map(function (s) { return s[0]; });
  const slow = beats.filter(function (t) { return t < tB; }).length, fast = beats.length - slow;
  let gapMin = 9, gapMax = 0;
  for (let i = 1; i < beats.length; i++) { gapMin = Math.min(gapMin, beats[i] - beats[i - 1]); gapMax = Math.max(gapMax, beats[i] - beats[i - 1]); }
  console.log('    heartbeat: ' + slow + ' beats in 20 s at 66, ' + fast + ' in 12 s at 100, gaps ' + gapMin.toFixed(3) + '..' + gapMax.toFixed(3) + ' s');
  ok(Math.abs(slow - 22) <= 1 && Math.abs(fast - 20) <= 1, 'heartbeat counts ' + slow + '/' + fast);
  ok(gapMin > 0.59 && gapMax < 0.92, 'heartbeat retime not smooth');
  ok(beats.length && beats[beats.length - 1] <= tB + 12.2 && beats[0] - tA < 0.1, 'heartbeat start/stop');
  // rapid switching and starved timers
  for (let i = 0; i < 60; i++) { A.music(i % 5 === 4 ? null : CUES[i % CUES.length], i % 3 ? 0.1 : 2); step(0.03 + (i % 4) * 0.05); }
  ok(A._dbg().dying <= 3, 'dying cues pile up');
  A.music('boss2', 0.3); A.heartbeat(100);
  for (let i = 0; i < 300; i++) step(i % 9 === 0 ? 1.7 : i % 5 === 0 ? 0.31 : 0.016);
  clean('stress');
  W.freqs = W.targets = W.starts = null;
  A.music(null, 1); A.heartbeat(0); A.setMuted(true); A.setMuted(false);
  run(15);
  ok(timers.size === 0, 'scheduler still running in silence');
  ok(W.liveSrc.size === 0, 'sources alive after music(null): ' + W.liveSrc.size);
  ok(W.connected.size === BASE, 'connected nodes ' + W.connected.size + ' != baseline ' + BASE + ' after everything stopped');
  ok(A._dbg().live === 0 && A._dbg().dying === 0, 'voices/cues left over');
  console.log('    after everything: ' + W.liveSrc.size + ' live sources, connected ' + W.connected.size + ' (baseline ' + BASE + '), out-of-order param events ' + W.ooo);
  clean('teardown');
})();

// ================================================================== 3b. intensity
section('3b. intensity: every room, swept while it plays');
(function () {
  ROOMS.forEach(function (name) {
    let peak = 0;
    const made = [0, 0.5, 1].map(function (x) {
      A.intensity(x); A.music(name, 0.1); run(1);
      const c0 = W.created, e0 = W.events; run(60, 0.05, function () { peak = Math.max(peak, W.liveSrc.size); });
      const r = [W.created - c0, W.events - e0]; A.music(null, 0.1); run(7);
      ok(W.liveSrc.size === 0 && W.connected.size === BASE, name + ' @' + x + ' leaked ' + W.liveSrc.size + ' sources');
      return r;
    });
    ok(made[0][1] < made[1][1] && made[1][1] < made[2][1], name + ': intensity adds no parts: ' + made.join(' / '));
    ok(peak <= 36, name + ': ' + peak + ' sources at once');        // no heavier than boss2
    A.music(name, 0.1); run(1); A.intensity(1);
    const e1 = W.events; A.intensity(1); A.intensity(1.001); A.intensity(NaN);
    ok(W.events === e1, name + ': a repeated intensity schedules events');
    A.intensity(0); ok(W.events - e1 >= 3, name + ': fewer than three gates moved');
    run(120, 0.05, function (i) { A.intensity(0.5 + 0.5 * Math.sin(i * 0.02)); });
    A.music(null, 0.1); run(7);
    ok(W.liveSrc.size === 0 && W.connected.size === BASE, name + ': leak after a sweep');
    console.log('    ' + pad(name, 13) + ' nodes/param events per minute at 0, 0.5, 1 (peak sources ' + peak + '): ' + made.map(function (r) { return r.join('/'); }).join('  '));
    clean(name + ' sweep');
  });
  A.intensity(0.4);
})();

// ================================================================== 3c. the feast keeps its manners until it has drunk
section('3c. the feast: D major while sober, other keys once drunk');
(function () {
  const heard = function (x) {
    A.intensity(x); A.music('room_feast', 0.1); run(1); W.freqs = []; W.targets = []; run(31);
    const p = pcs(W.freqs.concat(W.targets)); W.freqs = W.targets = null; A.music(null, 0.1); run(7); return p;
  };
  const sober = heard(0.3), drunk = heard(0.75), MAJ = [0, 2, 4, 5, 7, 9, 11];
  ok(sober.every(function (n) { return MAJ.indexOf(n) >= 0; }) && sober.indexOf(4) >= 0, 'the sober feast leaves D major: ' + sober.join(' '));
  ok(drunk.some(function (n) { return MAJ.indexOf(n) < 0; }), 'the drunk feast never modulates');
  A.intensity(0.4); clean('feast keys');
})();

// ================================================================== 4. typewriter spam
section('4. two minutes of `type` at 18 Hz');
(function () {
  const c0 = W.created; let peakSrc = 0, peakConn = 0;
  A.music('drone', 0.2); run(2);
  const b = W.connected.size, s0 = W.liveSrc.size;
  run(120, 1 / 18, function (i) {
    A.sfx('type', i % 40 < 20 ? undefined : { pitch: 0.5 });
    peakSrc = Math.max(peakSrc, W.liveSrc.size - s0); peakConn = Math.max(peakConn, W.connected.size - b);
  });
  console.log('    peak extra sources ' + peakSrc + ', peak extra connected nodes ' + peakConn + ', nodes created ' + (W.created - c0) + ' (' + ((W.created - c0) / 2160).toFixed(2) + ' per blip incl. drone bells)');
  ok(peakSrc <= 12 && peakConn <= 24, 'type spam not bounded');
  A.music(null, 0.2); run(8);
  ok(W.liveSrc.size === 0 && W.connected.size === BASE, 'leak after type spam');
  clean('type');
})();

// ================================================================== 5. the seventh fight: intensity, breath, silence, resolve
section('5. intensity, breath, silence, resolve');
(function () {
  const quiet = function (label) { A.breath(false); A.heartbeat(0); A.music(null, 0.2); run(8); ok(W.liveSrc.size === 0 && W.connected.size === BASE && timers.size === 0, label + ' leaked: src ' + W.liveSrc.size + ' connected +' + (W.connected.size - BASE) + ' timers ' + timers.size); clean(label); };
  ok(A._dbg().x === 0.4, 'default intensity is not 0.4: ' + A._dbg().x);
  A.music('altar2', 0.1); run(2);
  let e0 = W.events; A.intensity(0.4); run(5); const still = W.events - e0;
  e0 = W.events; run(5, 0.05, function (i) { for (let k = 0; k < 4; k++) A.intensity(0.4 + 0.3 * Math.sin(i / 6 + k / 24)); });
  const busy = W.events - e0; A.intensity(0.4);
  console.log('    altar2 5 s: ' + still + ' param events idle, ' + busy + ' with intensity() called 4x per tick');
  ok(busy > still && busy - still < 100 * 14, 'intensity(): not applied, or not rate-limited');
  A.intensity(0); run(1); A.intensity(1); run(1); A.intensity(0.4); quiet('intensity');

  // breath: every interleaving with the Deathblow duck, on every kind of cue, and spam
  ['altar1', 'altar2', 'altar3', 'altar4', 'altar5', 'altar6', 'altar7', 'boss2', null].forEach(function (n) {
    A.music(n, 0.1); run(1);
    A.breath(true); const s1 = W.liveSrc.size, c1 = W.created; A.breath(true); ok(W.created === c1, 'breath(true) twice rebuilt the air');
    ok(A._dbg().breath === true, 'breath flag'); run(1);
    A.heartbeat(100); run(1); A.breath(false); run(0.5); A.breath(true); A.heartbeat(0); run(0.5); A.breath(false); run(1);
    ok(s1 > 0 && A._dbg().breath === false, 'breath on ' + n);
  });
  for (let i = 0; i < 200; i++) { A.breath(!(i & 1)); step(0.016); }
  ok(A._dbg().dying <= 12, 'breath spam piles up: ' + A._dbg().dying);
  quiet('breath');
  A.music('altar1', 0.1); A.breath(true); A.music('altar2', 0.1); ok(A._dbg().breath === true, 'an act change must not end the breath');
  A.music('credits', 0.1); ok(A._dbg().breath === false, 'leaving the altar cues must end the breath'); quiet('breath across cues');

  // the mix always comes back after hush: overlap everything, then read the final target of the gains that were touched
  const P = Param.prototype, orig = P.setTargetAtTime, last = new Map();
  P.setTargetAtTime = function (v, t, tc) { if (this.name === 'gain.gain' && tc !== undefined) last.set(this, v); return orig.call(this, v, t, tc); };
  const c0 = W.created; A.sfx('silence', { sec: 0.5 }); ok(W.created === c0 && last.size === 2, 'silence should only move two gains: ' + last.size);
  const hushed = Array.from(last.keys());
  step(0.05); A.sfx('posture'); step(0.05); A.sfx('screen_cut'); step(0.05); A.sfx('silence', { sec: 0.1 }); A.sfx('silence'); A.sfx('silence', { sec: 'x' });
  ok(hushed.every(function (p) { return last.get(p) === 1; }), 'the mix does not come back after overlapping silences');
  P.setTargetAtTime = orig; quiet('silence');

  // altar4: D major only in bar 32, or at the barline after resolve(), and then for good
  const major = function () { const h = pcs(W.freqs.concat(W.targets)).indexOf(4) >= 0; W.freqs = []; W.targets = []; return h; };
  W.freqs = []; W.targets = [];
  A.resolve(); A.music('altar4', 0.1); run(123); ok(!major(), 'altar4 turned major before its last bar');
  run(5); ok(major(), 'altar4 never turned major'); run(100); ok(!major(), 'altar4 is major after the loop');
  A.resolve(); run(6); ok(major(), 'resolve() did not turn major within a bar and a half'); run(60);
  W.freqs = []; W.targets = []; run(30); ok(W.targets.length === 0, 'the resolved chord moved'); ok(A._dbg().cue === 'altar4', 'resolved cue stopped');
  W.freqs = W.targets = null; quiet('resolve');
})();

// ================================================================== 6. the dials: the count and the stake
section('6. tollCount and stake');
(function () {
  const quiet = function (label) { A.music(null, 0.2); run(9); ok(W.liveSrc.size === 0 && W.connected.size === BASE && timers.size === 0, label + ' leaked: src ' + W.liveSrc.size + ' connected +' + (W.connected.size - BASE)); clean(label); };
  A.tollCount(2); A.stake(3); A.music('altar5', 0.1); run(1);
  ok(A._dbg().toll === 2 && A._dbg().stake === 3, 'a dial set before its cue was lost');
  let v0 = A._dbg().live; A.tollCount(0); ok(A._dbg().live === v0 + 1, 'zero did not strike the bell once: ' + (A._dbg().live - v0));
  A.tollCount(0); ok(A._dbg().live === v0 + 1, 'zero struck twice');
  run(12); ok(A._dbg().live === 0, 'the strike never ended');
  let c0 = W.created; run(10); ok(W.created === c0, 'the silence after the strike is building ' + (W.created - c0) + ' nodes');
  A.tollCount(3); c0 = W.created; run(16); ok(W.created > c0, 'the count did not begin again after zero');
  for (let i = 0; i < 400; i++) { A.tollCount([3, 2, 1, 0, 2, 0, 3, 1][i % 8], (i % 5) * 0.3); step(0.02 + (i % 3) * 0.05); if (i % 50 === 49) run(9); }
  A.setMuted(true); A.tollCount(3); v0 = A._dbg().live; A.tollCount(0); ok(A._dbg().live === v0, 'muted zero still built the bell'); A.setMuted(false);
  A.music('altar1', 0.1); ok(A._dbg().toll === 3, 'the count outlived its cue'); quiet('tollCount');
  A.stake(1); A.music('altar6', 0.1); run(2);
  for (let i = 0; i < 300; i++) { A.stake(1 + i % 3); step(0.05); }
  ok(A._dbg().dying === 0, 'stake() rebuilt the cue'); A.music('altar2', 0.1); ok(A._dbg().stake === 1, 'the stake outlived its cue'); quiet('stake');
  c0 = W.created; A.tollCount(1); A.tollCount(0); A.stake(2); ok(W.created === c0 && timers.size === 0, 'a dial without its cue built nodes'); A.tollCount(3); A.stake(1);
  clean('dials');
})();

// ================================================================== 7. five minutes of the seventh fight
section('7. a five-minute fight: blows, dips, the drawn breath, one sound per blow');
(function () {
  const B0 = W.connected.size, P = Param.prototype, orig = P.setTargetAtTime;
  // the music is sunk by draw, a blow lets it back, and nothing leaves it down
  const last = new Map(); P.setTargetAtTime = function (v, t, tc) { if (this.name === 'gain.gain') last.set(this, [v, t]); return orig.call(this, v, t, tc); };
  A.music('altar2', 0.1); run(1); last.clear(); A.sfx('draw', { sec: 2 }); const sunk = Array.from(last.keys());
  ok(sunk.length === 2 && sunk.every(function (p) { return last.get(p)[0] === 1 && last.get(p)[1] >= W.now + 1.9; }), 'draw does not sink the music for its length');
  run(0.4); A.sfx('final_blow'); ok(sunk.every(function (p) { return last.get(p)[0] === 1 && last.get(p)[1] < W.now + 0.6; }), 'the blow does not end the drawn breath');
  last.clear(); run(3); A.sfx('hit', { dmg: 5 }); ok(sunk.every(function (p) { return last.has(p); }), 'a hit does not dip the music');
  A.music('boss', 0.1); run(1); last.clear(); A.sfx('hit'); A.sfx('draw'); ok(!sunk.some(function (p) { return last.has(p); }), 'the dip leaks into another duel');
  P.setTargetAtTime = orig; run(3);
  // two callers on one frame are one blow; the next frame is another
  let v0 = A._dbg().live; A.sfx('parry', { pitch: 1.01 }); A.sfx('parry', { pitch: 0.99, vol: 0.5 }); ok(A._dbg().live === v0 + 1, 'a doubled parry sounded twice');
  step(0.05); A.sfx('parry'); ok(A._dbg().live === v0 + 2, 'a flurry lost a parry'); run(3);
  A.music('altar5', 0.1); run(1); v0 = A._dbg().live; A.tollCount(0, 0.58); step(0.05); A.sfx('toll'); run(0.55); A.sfx('toll'); ok(A._dbg().live === v0 + 1, 'the great bell struck ' + (A._dbg().live - v0) + ' times at zero'); run(8);
  // clashes climb with the tension, and within a flurry
  const pitch = function (n) { W.freqs = []; A.sfx(n); const f = Math.max.apply(null, W.freqs); W.freqs = null; return f; };
  A.music('altar1', 0.1);
  for (let k = 0; k < A._fight.TAKES.clash; k++) {         // whichever take it is
  A._fight.force(k); const rise = [0, 1, 2, 3].map(function (n) { A.tension(n); run(1); return pitch('clash'); });
  ok(rise[1] === rise[0] && rise[2] > rise[1] * 1.15 && rise[3] > rise[2] * 1.2, 'clashes do not climb with tension (take ' + k + '): ' + rise.map(Math.round));
  }
  A._fight.force(0);
  A.tension(0); run(1); const fl = [0, 1, 2].map(function () { const f = pitch('clash'); step(0.09); return f; }); ok(fl[0] < fl[1] && fl[1] < fl[2], 'a flurry does not climb');
  A.tension(3); A.music('credits', 0.1); ok(A._dbg().tension === 0, 'tension outlived the altar'); A.tension(NaN); A.tension(9); A.tension(-2); run(3);
  // the fight itself: an exchange every 2.6 s, all seven movements, everything the scene fires around a blow
  A._fight.force(null);
  const c0 = W.created; let peakLive = 0, peakSrc = 0, peakConn = 0, n = 0;
  for (let m = 0; m < 7; m++) {
    A.music('altar' + (m + 1), 0.25); A.place(m + 1); A.intensity(0.3 + m * 0.1);
    run(43, 0.05, function (i) {
      const k = i % 52, w = n % 3;
      if (k === 0) { n++; A.sfx('seal'); A.breath(true); A.tension(n % 4); if (m === 4) A.tollCount(3 - n % 4, 0.58); if (m === 5) A.stake(1 + n % 3); }
      if (k === 16) { A.breath(false); A.sfx('select'); A.sfx('crack'); if (n % 4 === 3) A.sfx('draw'); }
      if (k === 20 || k === 22 || k === 24) { A.sfx('swing', { sec: 0.07 }); A.sfx('parry'); if (w) A.sfx('clash'); A.sfx('clash_s', { pitch: 1.2 }); }
      if (k === 28) { A.sfx('cut_big'); A.sfx('hit', { dmg: 1 + n % 7 }); A.sfx('unlearned'); A.sfx('clank'); if (n % 5 === 0) A.sfx('final_blow'); if (n % 7 === 0) A.sfx('posture'); if (m === 6) A.sfx('late'); }
      if (k === 32) { A.sfx('clank'); A.sfx('tick_low'); A.sfx('bell_far'); A.sfx('bet'); A.sfx('yank'); }
      peakLive = Math.max(peakLive, A._dbg().live); peakSrc = Math.max(peakSrc, W.liveSrc.size); peakConn = Math.max(peakConn, W.connected.size);
    });
  }
  console.log('    ' + n + ' exchanges in 301 s: peak voices ' + peakLive + ', peak sources ' + peakSrc + ', peak connected ' + peakConn + ', nodes/min ' + Math.round((W.created - c0) / 5.02));
  ok(peakLive <= 25 && peakSrc < 420 && peakConn < 1200,           // from 24 voices on sfx() drops what is not critical
     'a fight piles up: voices ' + peakLive + ' sources ' + peakSrc + ' nodes ' + peakConn);
  A.music('altar4', 0.1); A.sfx('draw', { sec: 2 }); A.resolve(); A.resolve(); run(6); A.music(null, 0.2); run(9); A.intensity(0.4);
  ok(W.liveSrc.size === 0 && W.connected.size === B0 && A._dbg().live === 0 && timers.size === 0, 'five minutes leave something behind: src ' + W.liveSrc.size + ' connected +' + (W.connected.size - B0));
  clean('five minutes');
})();

const size = fs.statSync(FILE).size;
console.log('\naudio.js ' + (size / 1024).toFixed(1) + ' KB; boss creates ' + stats.boss.perMin + ' nodes/min, boss2 ' + stats.boss2.perMin + ' nodes/min');
ok(size < 112 * 1024, 'audio.js is ' + size + ' bytes');
console.log(passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
