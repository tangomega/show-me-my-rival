// SHOW ME MY RIVAL — render the audio offline in Chromium and measure it (we cannot listen, so we look).
//   node tools/render_audio.js [cues|sfx|breath|dials|compare|all] [name ...] [--sec 40] [--src file] [--x 0.2,0.6,1] [--full]
// Writes spectrogram PNGs (log frequency 30 Hz - 16 kHz, 90 dB range) and WAVs into tools/out/audio/.
//   cues     altar1..7 at each intensity plus the old cues once; RMS, peak, crest, centroid, onsets, limiter, bar similarity
//   sfx      every sound: length, peak, RMS, centroid
//   breath   how far breath(), silence and screen_cut pull the mix down and how fast it comes back
//   dials    altar5 at each tollCount, altar6 at each stake, altar7's mirror (lag and level of the far side), worst-case mixes
//   rooms    the nine rooms over their whole form at x 0.25, 0.5, 0.75, 0.9: loudness (LUFS, BS.1770 gated), spread over the rooms, peak,
//            quietest and loudest 2 s, share of energy in 400-4000 Hz; and their sfx (roomsfx for the sfx alone)
//   takes    every take of every blow (audio/fight.js) at no place, then each blow at every place: level against the first take, centroid,
//            and how unlike each other two takes are (1 - correlation of their spectra over time)
//   hunt     the hunt's music (audio/hunt_music.js): each part at each distance, and a beating, on full speakers and on a phone
//   compare  --src OLD: renders the seven original cues and 26 original sfx from both files with a seeded RNG, prints max sample difference
'use strict';
const fs = require('fs'), path = require('path');
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')).chromium; }
const { writePNG } = require('../../tools/png.js');
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(__dirname, 'out', 'audio'), SRC = path.join(ROOT, 'src', 'audio', 'audio.js'), ROOM_SRC = ['rooms.js', 'rooms2.js'].map((f) => path.join(ROOT, 'src', 'audio', f)).filter((f) => fs.existsSync(f)), FIGHT = ['fight.js', 'impact.js', 'hunt.js', 'hunt_music.js'].map((f) => path.join(ROOT, 'src', 'audio', f))
  .concat(process.env.SYNTH ? [] : [path.join(ROOT, 'v2', 'src', 'audio', 'samples.js')].filter((f) => fs.existsSync(f)));      // the recorded kit of the 2.0 page; SYNTH=1 leaves it out
const av = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < av.length; i++) { if (av[i] === '--full') opt.full = true; else if (av[i].startsWith('--')) opt[av[i].slice(2)] = av[++i]; else pos.push(av[i]); }
const mode = pos.shift() || 'all', only = pos, SEC = +(opt.sec || 40), XS = (opt.x || '0.2,0.6,1').split(',').map(Number), SR = 44100;
const OLD = ['title', 'drone', 'bonfire', 'boss', 'boss2', 'death', 'credits'], ALTAR = ['altar1', 'altar2', 'altar3', 'altar4', 'altar5', 'altar6', 'altar7'];
const OLDSFX = ['whoosh_s', 'whoosh_f', 'guard_up', 'hit', 'clang', 'clash_s', 'clash_g', 'clash_f', 'guard_break', 'seal', 'crack', 'tick',
  'select', 'back', 'heal', 'boon', 'rival_draft', 'deathblow', 'final_blow', 'you_died', 'phase2', 'bell', 'type', 'unlock', 'step', 'ember'];
const NEWSFX = ['parry', 'lock', 'cut_big', 'dash', 'leap', 'land', 'splash', 'thunder', 'glass_storm', 'posture', 'string', 'lie', 'truth', 'steal', 'give_back',
  'screen_cut', 'mask_off', 'mind', 'bow',
  'clank', 'wheel_arm', 'resist', 'unlearned', 'toll', 'tick_low', 'bet', 'bet_win', 'bet_lose', 'yank', 'curtain', 'late', 'title_false', 'eye'];

// seconds per form, a little over
const FORM = { room_nave: 107, room_vespers: 90, room_leak: 133, room_draught: 78, room_wake: 115, room_moon: 78, room_kiln: 101, room_feast: 104, room_stage: 100 };
const ROOMSFX = ['quench', 'iron_glow', 'glass_clink', 'cup_pour', 'toast', 'lamp_on', 'lamp_off', 'curtain_fall', 'applause'];
function biquad(d, b0, b1, b2, a1, a2) { const o = new Float32Array(d.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const y = b0 * d[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = d[i]; y2 = y1; y1 = o[i] = y; } return o; }
function shelfHp(d) {                                      // the K weighting at 44.1 kHz
  let f = 1681.9745, G = 3.99984, Q = 0.7071752, k = Math.tan(Math.PI * f / SR), V = Math.pow(10, G / 20), B = Math.pow(V, 0.4996667), a = 1 + k / Q + k * k;
  d = biquad(d, (V + B * k / Q + k * k) / a, 2 * (k * k - V) / a, (V - B * k / Q + k * k) / a, 2 * (k * k - 1) / a, (1 - k / Q + k * k) / a);
  k = Math.tan(Math.PI * 38.13547 / SR); Q = 0.5003270; a = 1 + k / Q + k * k;
  return biquad(d, 1, -2, 1, 2 * (k * k - 1) / a, (1 - k / Q + k * k) / a);
}
function lufs(L, R) {
  const a = shelfHp(L), b = shelfHp(R), n = 0.4 * SR | 0, z = [], lu = (x) => -0.691 + 10 * Math.log10(Math.max(x, 1e-12)), mean = (v) => v.reduce((x, y) => x + y, 0) / Math.max(1, v.length);
  for (let p = 0; p + n <= a.length; p += n >> 2) { let s = 0; for (let i = p; i < p + n; i++) s += a[i] * a[i] + b[i] * b[i]; z.push(s / n); }
  const g = z.filter((x) => lu(x) > -70), rel = lu(mean(g)) - 10; return lu(mean(g.filter((x) => lu(x) > rel)));
}

// Runs in the page. script: [[time, method, ...args]]. The game's 50 ms timer is replaced by OfflineAudioContext.suspend points.
async function pageRender(job) {
  let seed = 12345; Math.random = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const off = new OfflineAudioContext(2, Math.ceil(job.sec * job.sr), job.sr), P = OfflineAudioContext.prototype;
  let comp = null, tick = null, minRed = 0; const log = [], errs = [];
  Object.defineProperty(off, 'state', { get() { return 'running'; } });
  off.suspend = off.resume = function () { return Promise.resolve(); };
  off.createDynamicsCompressor = function () { comp = P.createDynamicsCompressor.call(off); return comp; };
  window.AudioContext = function () { return off; };
  window.setInterval = function (f) { tick = f; return 1; }; window.clearInterval = function () { tick = null; };
  window.RIVAL = {}; (0, eval)(job.code);
  const A = window.RIVAL.Audio; A.onerror = function (e) { errs.push(String(e && e.stack || e)); };
  const ev = job.script.slice(); let k = 0;
  function fire(t) { while (k < ev.length && ev[k][0] <= t + 1e-6) { A[ev[k][1]].apply(A, ev[k].slice(2)); k++; } }
  A.init();
  if (A._hunt && A._hunt.load) for (let i = 0; i < 400 && !A._hunt.load(); i++) await new Promise(function (r) { setTimeout(r, 20); });      // recordings are read before the clock starts
  fire(0);
  for (let t = 0.05; t < job.sec - 0.01; t += 0.05) {
    P.suspend.call(off, t).then(function () {
      try { fire(off.currentTime + 0.003); if (tick) tick(); if (comp && off.currentTime > 0.6) { minRed = Math.min(minRed, comp.reduction); } log.push(A._dbg().live); } catch (e) { errs.push(String(e)); }
      P.resume.call(off);
    });
  }
  const t0 = performance.now(), buf = await P.startRendering.call(off), ms = performance.now() - t0;
  function b64(f) { const u = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }
  return { l: b64(buf.getChannelData(0)), r: b64(buf.getChannelData(1)), red: minRed, errs: errs.slice(0, 3), ms: ms };
}

const N = 2048, HANN = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + len / 2, xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c;
      re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi;
    }
  }
}
const db = (x) => 20 * Math.log10(Math.max(x, 1e-6));
function rmsOf(m, a, b) { let s = 0; a = Math.max(0, a | 0); b = Math.min(m.length, b | 0); for (let i = a; i < b; i++) s += m[i] * m[i]; return Math.sqrt(s / Math.max(1, b - a)); }
function analyse(L, R, hop) {
  const m = new Float32Array(L.length); let pk = 0;
  for (let i = 0; i < m.length; i++) { m[i] = (L[i] + R[i]) / 2; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
  const frames = [], cent = [], flux = []; let prev = null;
  for (let p = 0; p + N <= m.length; p += hop) {
    const re = new Float64Array(N), im = new Float64Array(N), mag = new Float32Array(N / 2); let a = 0, b = 0, fx = 0;
    for (let i = 0; i < N; i++) re[i] = m[p + i] * HANN[i];
    fft(re, im);
    for (let i = 1; i < N / 2; i++) { mag[i] = Math.hypot(re[i], im[i]) / (N / 4); a += mag[i] * i; b += mag[i]; if (prev) { const d = Math.log1p(300 * mag[i]) - Math.log1p(300 * prev[i]); if (d > 0) fx += d; } }
    frames.push(mag); cent.push(b > 1e-5 ? a / b * SR / N : 0); flux.push(fx); prev = mag;
  }
  let on = 0;                                              // onsets: flux peaks well over the local mean
  for (let i = 3; i < flux.length - 3; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 12); j < Math.min(flux.length, i + 13); j++) { s += flux[j]; c++; } if (flux[i] > 1.5 * s / c && flux[i] > 6 && flux[i] >= Math.max(flux[i - 1], flux[i + 1], flux[i - 2], flux[i + 2])) on++; }
  return { m, pk, rms: rmsOf(m, 0, m.length), frames, cent, on: on / (m.length / SR) };
}
function spectro(file, an, hop, marks) {
  const W = Math.min(1600, an.frames.length), H = 300, px = new Uint8Array(W * H * 4), st = an.frames.length / W;
  for (let x = 0; x < W; x++) {
    const f = an.frames[x * st | 0];
    for (let y = 0; y < H; y++) {
      const hz = 30 * Math.pow(16000 / 30, 1 - y / H), hz2 = 30 * Math.pow(16000 / 30, 1 - (y - 1) / H), a = hz * N / SR, b = Math.max(a + 1, hz2 * N / SR); let v = 0;
      for (let k = a | 0; k < b && k < N / 2; k++) v = Math.max(v, f[k]);
      const q = Math.max(0, Math.min(1, (db(v) + 90) / 80)), o = (y * W + x) * 4;
      px[o] = 255 * Math.min(1, q * 1.8); px[o + 1] = 255 * Math.max(0, q * 1.7 - 0.6); px[o + 2] = 255 * (q < 0.4 ? q * 1.2 : q < 0.7 ? 0.48 - (q - 0.4) : Math.max(0.18, Math.min(1, (q - 0.7) * 3))); px[o + 3] = 255;
    }
  }
  (marks || []).forEach(function (t) { const x = Math.round(t * SR / hop / st); if (x < W) for (let y = 0; y < 8; y++) { const o = (y * W + x) * 4; px[o] = px[o + 1] = px[o + 2] = 255; } });
  writePNG(file, W, H, px);
}
function wav(file, L, R) {
  const b = Buffer.alloc(44 + L.length * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(L.length * 4, 40);
  const q = (x) => Math.max(-32768, Math.min(32767, Math.round(x * 32767)));
  for (let i = 0; i < L.length; i++) { b.writeInt16LE(q(L[i]), 44 + i * 4); b.writeInt16LE(q(R[i]), 46 + i * 4); }
  fs.writeFileSync(file, b);
}
const BAR_S = { altar1: 240 / 76, altar2: 240 / 148, altar3: 14 * 15 / 96, altar4: 4, altar5: 240 / 63, altar6: 180 / 172 * 1.0275, altar7: 240 / 54 }, LOOP = { altar1: 24, altar2: 32, altar3: 24, altar4: 32, altar5: 32, altar6: 64, altar7: 24 };
function chroma(an, hop, a, b) {                           // onset-shaped spectrum of one bar: 8 slices x 36 log bands
  const v = []; for (let s = 0; s < 8; s++) { const o = new Float64Array(36), f0 = (a + (b - a) * s / 8) * SR / hop | 0, f1 = (a + (b - a) * (s + 1) / 8) * SR / hop | 0;
    for (let f = f0; f < f1 && f < an.frames.length; f++) for (let k = 3; k < 400; k++) o[Math.min(35, Math.log2(k / 3) * 5 | 0)] += an.frames[f][k]; for (let k = 0; k < 36; k++) v.push(Math.log1p(200 * o[k] / Math.max(1, f1 - f0))); }
  const mean = v.reduce((x, y) => x + y) / v.length; return v.map((x) => x - mean);
}
function cos(a, b) { let s = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return s / Math.sqrt(x * y || 1); }
const pad = (s, n) => String(s).padEnd(n), f1 = (x) => x.toFixed(1);

(async function () {
  fs.mkdirSync(OUT, { recursive: true });
  const code = fs.readFileSync(SRC, 'utf8'), browser = await chromium.launch(), page = await browser.newPage();
  await page.goto('about:blank');
  async function render(sec, script, src) {
    const r = await page.evaluate(pageRender, { sec, sr: SR, script, code: src || code });
    const dec = (s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
    if (r.errs.length) { console.log('   ERRORS: ' + r.errs.join('\n')); process.exitCode = 1; }
    return { L: dec(r.l), R: dec(r.r), red: r.red, ms: r.ms };
  }
  if (mode === 'cues' || mode === 'all') {
    console.log(pad('cue', 9) + pad('x', 5) + pad('RMS dB', 8) + pad('peak', 7) + pad('crest', 7) + pad('limiter', 9) + pad('centroid Hz per fifth of the render', 38) + pad('onsets/s', 9) + 'render x realtime');
    for (const name of (only.length ? only : OLD.concat(ALTAR))) for (const x of (ALTAR.includes(name) ? XS : [0])) {
      const sec = opt.full && LOOP[name] ? BAR_S[name] * LOOP[name] + 1 : SEC, r = await render(sec, (x ? [[0, 'intensity', x]] : []).concat([[0, 'music', name, 0.05]])), an = analyse(r.L, r.R, 1024), c = [];
      for (let q = 0; q < 5; q++) { const s = an.cent.slice(an.cent.length * q / 5 | 0, an.cent.length * (q + 1) / 5 | 0); c.push(Math.round(s.reduce((a, b) => a + b, 0) / s.length)); }
      console.log(pad(name, 9) + pad(x || '-', 5) + pad(f1(db(an.rms)), 8) + pad(an.pk.toFixed(2), 7) + pad(f1(db(an.pk) - db(an.rms)), 7) + pad(f1(r.red), 9) + pad(c.join(' '), 38) + pad(an.on.toFixed(2), 9) + f1(sec * 1000 / r.ms));
      const base = path.join(OUT, name + (x ? '_x' + x : '')), bs = BAR_S[name];
      spectro(base + '.png', an, 1024, bs ? Array.from({ length: Math.ceil(sec / bs) }, (_, i) => 0.05 + i * bs) : null);
      if (bs && x === XS[XS.length > 1 ? 1 : 0]) {
        wav(path.join(OUT, name + '.wav'), r.L, r.R);
        const nb = Math.min(LOOP[name], sec / bs | 0), bars = []; for (let b = 0; b < nb; b++) bars.push(chroma(an, 1024, 0.05 + b * bs, 0.05 + (b + 1) * bs));
        const mean = bars[0].map((_, k) => bars.reduce((s, b) => s + b[k], 0) / nb); bars.forEach((b) => b.forEach((_, k) => { b[k] -= mean[k]; }));   // what every bar shares says nothing
        const lag = (d) => { let s = 0, n = 0, mx = -1; for (let b = 0; b + d < nb; b++) { const q = cos(bars[b], bars[b + d]); s += q; n++; mx = Math.max(mx, q); } return n ? (s / n).toFixed(2) : '-'; };
        console.log('          bar RMS dB: ' + bars.map((_, b) => Math.round(db(rmsOf(an.m, (0.05 + b * bs) * SR, (0.05 + (b + 1) * bs) * SR)))).join(' '));
        console.log('          bar similarity (0 = unrelated, 1 = the same bar) at lag 1 / 2 / 4 / 8 / 16: ' + [1, 2, 4, 8, 16].map(lag).join(' / '));
      }
    }
  }
  if (mode === 'sfx' || mode === 'all') {
    console.log('\n' + pad('sfx', 13) + pad('len -50dB', 10) + pad('peak', 7) + pad('RMS 0.3s', 9) + pad('centroid', 9) + pad('limiter', 8));
    const cells = [];
    for (const name of (only.length ? only : OLDSFX.concat(NEWSFX))) {
      const r = await render(name === 'toll' || name === 'title_false' ? 7 : 3.6, [[0.1, 'sfx', name]]), an = analyse(r.L, r.R, 128); let last = 0, e = 0, w = 0;
      for (let i = 0; i < an.m.length; i++) if (Math.abs(an.m[i]) > 0.003) last = i;
      const lo = 0.1 * SR / 128 | 0; for (let i = lo; i < Math.min(an.frames.length, lo + 260); i++) { let s = 0; for (let k = 1; k < N / 2; k++) s += an.frames[i][k]; e += an.cent[i] * s; w += s; }
      let best = 0; for (let p = 0; p < 3 * SR; p += 2000) best = Math.max(best, rmsOf(an.m, p, p + 0.3 * SR));
      console.log(pad((NEWSFX.includes(name) ? '* ' : '  ') + name, 13) + pad((last / SR - 0.1).toFixed(2), 10) + pad(an.pk.toFixed(2), 7) + pad(f1(db(best)), 9) + pad(Math.round(e / (w || 1)), 9) + pad(f1(r.red), 8));
      if (NEWSFX.includes(name)) { spectro(path.join(OUT, 'sfx_' + name + '.png'), an, 128); wav(path.join(OUT, 'sfx_' + name + '.wav'), r.L, r.R); }
    }
    // a parry flurry climbing over the storm: the loudest honest moment
    const fl = [[0, 'intensity', 1], [0, 'music', 'altar2', 0.05]]; [1, 1.122, 1.189, 1.335, 1.498, 1.587, 1.782, 2].forEach((p, i) => { fl.push([2 + i * 0.25, 'sfx', 'parry', { pitch: p }], [2 + i * 0.25, 'sfx', 'cut_big']); });
    fl.push([4.2, 'sfx', 'posture'], [4.2, 'sfx', 'hit'], [6, 'sfx', 'thunder'], [6, 'sfx', 'glass_storm'], [6, 'sfx', 'final_blow']);
    const r = await render(9, fl), an = analyse(r.L, r.R, 256);
    console.log('  storm + 8 parries + 8 cuts + posture + thunder/glass/final blow: peak ' + an.pk.toFixed(2) + ', limiter ' + f1(r.red) + ' dB');
    spectro(path.join(OUT, 'mix_storm.png'), an, 256); wav(path.join(OUT, 'mix_storm.wav'), r.L, r.R);
  }
  if (mode === 'breath' || mode === 'all') {
    for (const [label, sec, script, probes] of [
      ['breath 4-7 s', 10, [[4, 'breath', true], [7, 'breath', false]], [[2, 4], [5, 7], [7, 7.05], [7.08, 7.2], [7.2, 9]]],
      ['breath in Deathblow, duck released first', 10, [[2, 'heartbeat', 100], [4, 'breath', true], [6, 'heartbeat', 0], [7, 'breath', false]], [[1, 2], [3, 4], [5, 6], [6.5, 7], [8, 10]]],
      ['breath in Deathblow, breath released first', 10, [[2, 'heartbeat', 100], [4, 'breath', true], [6, 'breath', false], [7, 'heartbeat', 0]], [[1, 2], [3, 4], [5, 6], [6.5, 7], [8, 10]]],
      ['altar4 resolve at 6 s', 60, [[0, 'music', 'altar4', 0.05], [6, 'resolve']], [[0, 8], [8, 24], [24, 40], [44, 60]]],
      ['silence 0.8 at 4 s', 8, [[4, 'sfx', 'silence', { sec: 0.8 }]], [[2, 4], [4.05, 4.8], [4.9, 5.2], [6, 8]]],
      ['screen_cut at 4 s', 8, [[4, 'sfx', 'screen_cut']], [[2, 4], [4, 4.2], [4.25, 4.6], [4.65, 5], [6, 8]]],
      ['posture then silence then screen_cut', 9, [[4, 'sfx', 'posture'], [4.1, 'sfx', 'silence', { sec: 1 }], [4.6, 'sfx', 'screen_cut']], [[2, 4], [4.2, 5], [5.05, 5.18], [5.3, 6], [7, 9]]]
    ]) {
      const r = await render(sec, [[0, 'intensity', 0.6], [0, 'music', 'altar2', 0.05]].concat(script)), an = analyse(r.L, r.R, 256);
      const cen = (a, b) => { const s = an.cent.slice(a * SR / 256 | 0, b * SR / 256 | 0); return Math.round(s.reduce((x, y) => x + y, 0) / Math.max(1, s.length)); };
      console.log(pad(label, 44) + probes.map((p) => p[0] + '-' + p[1] + 's ' + f1(db(rmsOf(an.m, p[0] * SR, p[1] * SR))) + ' dB ' + cen(p[0], p[1]) + ' Hz').join(' | '));
      spectro(path.join(OUT, 'mix_' + label.replace(/[^a-z0-9]+/gi, '_') + '.png'), an, 256);
    }
  }
  if (mode === 'dials' || mode === 'all') {
    const line = (label, r, an) => console.log(pad(label, 40) + 'RMS ' + pad(f1(db(an.rms)), 7) + 'peak ' + pad(an.pk.toFixed(2), 6) + 'limiter ' + pad(f1(r.red), 7) + 'centroid ' + pad(Math.round(an.cent.reduce((a, b) => a + b, 0) / an.cent.length), 6) + 'onsets/s ' + an.on.toFixed(2));
    for (const [cue, fn, ns] of [['altar5', 'tollCount', [3, 2, 1, 0]], ['altar6', 'stake', [1, 2, 3]]]) for (const n of ns) for (const x of XS) {
      const r = await render(SEC, [[0, 'intensity', x], [0, fn, n], [0, 'music', cue, 0.05]]), an = analyse(r.L, r.R, 1024);
      line(cue + ' ' + fn + ' ' + n + ' x ' + x, r, an); spectro(path.join(OUT, cue + '_' + fn + n + '_x' + x + '.png'), an, 1024);
      if (x === XS[1]) wav(path.join(OUT, cue + '_' + fn + n + '.wav'), r.L, r.R);
    }
    {                                                      // a whole count, as the fight will play it
      const r = await render(40, [[0, 'intensity', 0.7], [0, 'music', 'altar5', 0.05], [8, 'tollCount', 2], [16, 'tollCount', 1], [24, 'tollCount', 0], [34, 'tollCount', 3]]), an = analyse(r.L, r.R, 1024);
      console.log('count 3 2 1 0 3: ' + [[0, 8], [9, 16], [17, 24], [24.1, 24.88], [24.9, 25.4], [26, 28], [30, 34], [34.5, 40]].map((p) => p[0] + '-' + p[1] + 's ' + f1(db(rmsOf(an.m, p[0] * SR, p[1] * SR)))).join(' | ') + ' peak ' + an.pk.toFixed(2) + ' limiter ' + f1(r.red));
      spectro(path.join(OUT, 'mix_count.png'), an, 1024); wav(path.join(OUT, 'mix_count.wav'), r.L, r.R);
    }
    {                                                      // the mirror: how late is the right channel, and how much of it is there
      const r = await render(60, [[0, 'intensity', 0.6], [0, 'music', 'altar7', 0.05]]), h = 441, env = (d) => { const o = []; for (let p = 0; p + h < d.length; p += h) o.push(rmsOf(d, p, p + h)); return o.map((v, i) => Math.max(0, db(v) - db(o[Math.max(0, i - 8)] || 1e-4))); }, a = env(r.L), b = env(r.R);
      let best = 0, at = 0; for (let lag = -200; lag <= 200; lag++) { if (Math.abs(lag) < 25) continue; let s = 0; for (let i = 200; i < a.length - 200; i++) s += a[i] * b[i + lag]; if (s > best) { best = s; at = lag; } }
      console.log('altar7 far side: ' + (at / 100).toFixed(2) + ' s late (want 1.11), level ' + f1(db(rmsOf(r.R, 0, r.R.length)) - db(rmsOf(r.L, 0, r.L.length))) + ' dB against the near side');
      const pk = (d, t) => { const M = 65536, re = new Float64Array(M), im = new Float64Array(M); for (let i = 0; i < M; i++) re[i] = d[(t * SR | 0) + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / M)); fft(re, im); let b = 0, v = 0; for (let k = 560 * M / SR | 0; k < 620 * M / SR; k++) { const m = Math.hypot(re[k], im[k]); if (m > v) { v = m; b = k; } } return b * SR / M; };
      const T = 0.05 + 8 * 60 / 54, l = pk(r.L, T + 0.2), rr = pk(r.R, T + 60 / 54 + 0.2);   // bar 2: a held D5
      console.log('altar7 held D: near ' + l.toFixed(1) + ' Hz, far ' + rr.toFixed(1) + ' Hz = ' + (1200 * Math.log2(rr / l)).toFixed(0) + ' cents (want -50)');
    }
    const cut = (t) => [[t, 'sfx', 'cut_big'], [t, 'sfx', 'parry'], [t + 0.05, 'sfx', 'clank']];
    for (const [label, script] of [
      ['toll at 1: cuts, clank, unlearned, zero', [[0, 'intensity', 1], [0, 'tollCount', 1], [0, 'music', 'altar5', 0.05]].concat(cut(2), cut(2.3), [[3, 'sfx', 'unlearned'], [3, 'sfx', 'hit'], [3.1, 'sfx', 'clank'], [5, 'tollCount', 0], [5.9, 'sfx', 'unlearned'], [5.9, 'sfx', 'posture'], [5.95, 'sfx', 'cut_big']])],
      ['stake 3: cuts, coins, laugh, wheel', [[0, 'intensity', 1], [0, 'stake', 3], [0, 'music', 'altar6', 0.05]].concat(cut(2), cut(2.3), [[3, 'sfx', 'bet_lose'], [3, 'sfx', 'hit'], [3, 'sfx', 'yank'], [3.05, 'sfx', 'clank'], [5, 'sfx', 'bet_win'], [5, 'sfx', 'unlearned'], [5, 'sfx', 'final_blow'], [5.05, 'sfx', 'clank']])],
      ['mirror: the blow and its echo', [[0, 'intensity', 1], [0, 'music', 'altar7', 0.05]].concat(cut(2), [[3, 'sfx', 'late'], [3, 'sfx', 'resist'], [3.05, 'sfx', 'clank'], [5, 'sfx', 'final_blow'], [5, 'sfx', 'unlearned'], [5, 'sfx', 'late'], [5, 'sfx', 'wheel_arm']])]
    ]) { const r = await render(9, script), an = analyse(r.L, r.R, 256); line(label, r, an); spectro(path.join(OUT, 'mix_' + label.slice(0, 4).trim() + '4.png'), an, 256); }
  }
  if (mode === 'rooms' || mode === 'roomsfx') {
    const all = [code].concat(ROOM_SRC.map((f) => fs.readFileSync(f, 'utf8'))).join('\n;\n'), xs = opt.x ? XS : [0.25, 0.5, 0.75, 0.9], lv = xs.map(() => []);
    const mids = (an) => { let a = 0, b = 0; for (const f of an.frames) for (let k = 1; k < N / 2; k++) { const e = f[k] * f[k], hz = k * SR / N; b += e; if (hz >= 400 && hz <= 4000) a += e; } return Math.round(100 * a / (b || 1)) + '%'; };
    if (mode === 'rooms') console.log(pad('room', 14) + pad('x', 6) + pad('LUFS', 8) + pad('peak', 7) + pad('limiter', 9) + pad('2 s min/max dB', 16) + pad('400-4k', 8) + pad('centroid', 9) + 'onsets/s');
    if (mode === 'rooms') for (const name of (only.length ? only : Object.keys(FORM))) for (let j = 0; j < xs.length; j++) {
      const r = await render(opt.full || !opt.sec ? FORM[name] : SEC, [[0, 'intensity', xs[j]], [0, 'music', name, 0.05]], all), an = analyse(r.L, r.R, 2048), l = lufs(r.L, r.R); let lo = 0, hi = -99;
      for (let p = 0.5; p + 2 < an.m.length / SR; p += 0.5) { const q = db(rmsOf(an.m, p * SR, (p + 2) * SR)); lo = Math.min(lo, q); hi = Math.max(hi, q); }
      lv[j].push(l);
      console.log(pad(name, 14) + pad(xs[j], 6) + pad(f1(l), 8) + pad(an.pk.toFixed(2), 7) + pad(f1(r.red), 9) + pad(f1(lo) + ' / ' + f1(hi), 16) + pad(mids(an), 8) + pad(Math.round(an.cent.reduce((a, b) => a + b, 0) / an.cent.length), 9) + an.on.toFixed(2));
      if (an.pk >= 0.99 || lo < -50) { console.log('   FAIL: ' + (an.pk >= 0.99 ? 'clips' : 'dead air')); process.exitCode = 1; }
      spectro(path.join(OUT, name + '_x' + xs[j] + '.png'), an, 2048); if (xs[j] > 0.45) wav(path.join(OUT, name + '_x' + xs[j] + '.wav'), r.L, r.R);
    }
    if (mode === 'rooms') console.log('spread over the rooms in LU: ' + xs.map((x, j) => x + ': ' + f1(Math.max(...lv[j]) - Math.min(...lv[j]))).join('  '));
    console.log(pad('sfx', 14) + pad('len -50dB', 11) + pad('peak', 7) + pad('RMS 0.3s', 10) + pad('400-4k', 8) + pad('centroid', 9) + 'limiter');
    for (const name of (mode === 'rooms' ? (only.length ? [] : ROOMSFX) : only.length ? only : ROOMSFX)) {
      const r = await render(4.5, [[0.1, 'sfx', name]], all), an = analyse(r.L, r.R, 256); let last = 0, best = 0, e = 0, w = 0;
      for (let i = 0; i < an.m.length; i++) if (Math.abs(an.m[i]) > 0.003) last = i;
      for (let p = 0; p < 3 * SR; p += 2000) best = Math.max(best, rmsOf(an.m, p, p + 0.3 * SR));
      an.frames.forEach((f, i) => { let s = 0; for (const v of f) s += v; e += an.cent[i] * s; w += s; });
      console.log(pad(name, 14) + pad((last / SR - 0.1).toFixed(2), 11) + pad(an.pk.toFixed(2), 7) + pad(f1(db(best)), 10) + pad(mids(an), 8) + pad(Math.round(e / (w || 1)), 9) + f1(r.red));
      spectro(path.join(OUT, 'sfx_' + name + '.png'), an, 256); wav(path.join(OUT, 'sfx_' + name + '.wav'), r.L, r.R);
    }
  }
  if (mode === 'hunt') {                                   // audio/hunt_music.js: each part at each distance, beside the altar's cues, on full speakers and on a phone (nothing under 280 Hz)
    const all = [code].concat(ROOM_SRC, FIGHT).map((f, i) => i ? fs.readFileSync(f, 'utf8') : f).join('\n;\n'), LEN = +(opt.sec || 24);
    const phone = (d) => { const w = 2 * Math.PI * 280 / SR, c = Math.cos(w), a = Math.sin(w) / 1.414, f = (x) => biquad(x, (1 + c) / 2 / (1 + a), -(1 + c) / (1 + a), (1 + c) / 2 / (1 + a), -2 * c / (1 + a), (1 - a) / (1 + a)); return f(f(d)); };
    const row = async (label, sec, script, file) => {
      const r = await render(sec, [[0, 'place', 1], [0, 'intensity', 0.6]].concat(script), all), L = r.L.slice(SR * 1.5 | 0), R = r.R.slice(SR * 1.5 | 0), an = analyse(L, R, 512); let e = 0, w = 0;
      if (r.errs && r.errs.length) { console.log('   FAIL: ' + r.errs[0]); process.exitCode = 1; }
      an.frames.forEach((f, i) => { let s = 0; for (const v of f) s += v; e += an.cent[i] * s; w += s; });
      console.log(pad(label, 24) + pad(f1(lufs(L, R)), 8) + pad(f1(lufs(phone(L), phone(R))), 8) + pad(an.pk.toFixed(2), 7) + pad(f1(r.red), 9) + pad(Math.round(e / (w || 1)), 9) + an.on.toFixed(1));
      if (an.pk >= 0.99) { console.log('   FAIL: clips'); process.exitCode = 1; }
      if (file) { spectro(path.join(OUT, file + '.png'), an, 512); wav(path.join(OUT, file + '.wav'), r.L, r.R); }
    };
    console.log(pad('', 24) + pad('LUFS', 8) + pad('phone', 8) + pad('peak', 7) + pad('limiter', 9) + pad('centroid', 9) + 'onsets/s');
    for (const n of ['altar1', 'altar2', 'altar4']) if (!only.length) await row(n, LEN, [[0, 'music', n, 0.05]]);
    for (const p of only.length ? only : ['1', '2', '3', '4', '5']) for (const n of opt.near ? opt.near.split(',').map(Number) : [0, 1, 2, 3]) await row('hunt' + p + ' near ' + n, LEN, [[0, 'prowl', n], [0, 'music', 'hunt' + p, 0.05]], 'hunt' + p + '_' + n);
    const up = [[2, 'pummel', true], [2, 'sfx', 'hunt_silence']]; for (let i = 0; i < 30; i++) up.push([2.6 + i * 0.12, 'sfx', 'hit', { pitch: 0.75 + i * 0.022 }]); up.push([7.4, 'sfx', 'final_blow', { pitch: 0.6, to: 'p' }], [9.5, 'pummel', false]);
    await row('he has you', 13, [[0, 'prowl', 3], [0, 'music', 'hunt1', 0.05]].concat(up), 'hunt_pummel'); await row('  the same without music', 13, up.filter((x) => x[1] === 'sfx'));
  }
  if (mode === 'takes') {
    const all = [code].concat(ROOM_SRC, FIGHT).map((f, i) => i ? fs.readFileSync(f, 'utf8') : f).join('\n;\n') + '\n;RIVAL.Audio.force = RIVAL.Audio._fight.force;';
    require(SRC); ROOM_SRC.concat(FIGHT).forEach((f) => require(f)); const FT = globalThis.RIVAL.Audio._fight, places = Object.keys(FT.PLACES);
    const print = (an) => { const v = []; for (let i = 0; i < 60; i++) { const f = an.frames[i + 14]; for (let b = 0; b < 24; b++) { let s = 0, a = Math.max(b + 1, Math.round(Math.pow(2, b / 2.6 + 1))), z = Math.max(a + 1, Math.round(Math.pow(2, (b + 1) / 2.6 + 1))); for (let k = a; k < z && f && k < f.length; k++) s += f[k]; v.push(Math.log10(1e-3 + s)); } } return v; };
    const unlike = (a, b) => { const m = (x) => x.reduce((p, q) => p + q, 0) / x.length, ma = m(a), mb = m(b); let ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) { ab += (a[i] - ma) * (b[i] - mb); aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; } return 1 - ab / Math.sqrt(aa * bb || 1); };
    const one = async (name, k, where, o) => { const r = await render(1.6, [[0, 'place', where], [0, 'force', k], [0.1, 'sfx', name, o]], all), an = analyse(r.L, r.R, 256); let best = 0, e = 0, w = 0; for (let p = 0; p < SR; p += 1000) best = Math.max(best, rmsOf(an.m, p, p + 0.15 * SR)); an.frames.forEach((f, i) => { let s = 0; for (const v of f) s += v; e += an.cent[i] * s; w += s; }); return { lv: db(best), pk: an.pk, hz: Math.round(e / (w || 1)), v: print(an) }; };
    let least = 9, loud = 0;
    for (const name of only.length ? only : Object.keys(FT.TAKES)) {
      const t = []; for (let k = 0; k < FT.TAKES[name]; k++) t.push(await one(name, k, null, name === 'hit' ? { dmg: 3 } : undefined));
      const d = []; for (let i = 0; i < t.length; i++) for (let j = 0; j < i; j++) d.push(unlike(t[i].v, t[j].v));
      if (d.length) least = Math.min(least, Math.min(...d));
      const pl = []; for (const w of places) pl.push(await one(name, 1, w, name === 'hit' ? { dmg: 6 } : undefined));
      [].concat(t, pl).forEach((x) => { loud = Math.max(loud, x.pk); });
      console.log(pad(name, 12) + 'dB to first ' + pad(t.map((x) => f1(x.lv - t[0].lv)).join(' '), 26) + 'Hz ' + pad(t.map((x) => x.hz).join(' '), 26) + 'unlike ' + pad(d.length ? Math.min(...d).toFixed(2) + '..' + Math.max(...d).toFixed(2) : '-', 12) + 'places dB ' + f1(Math.min(...pl.map((x) => x.lv)) - t[0].lv) + '..' + f1(Math.max(...pl.map((x) => x.lv)) - t[0].lv) + ' Hz ' + Math.min(...pl.map((x) => x.hz)) + '..' + Math.max(...pl.map((x) => x.hz)) + (opt.each ? '\n   ' + places.map((w, i) => w + ' ' + f1(pl[i].lv - t[0].lv)).join('  ') : ''));
    }
    for (const x of only.length ? [] : ['end_ruthless', 'end_merciful', 'end_deceitful']) for (const deep of [0, 3]) { const r = await render(5, [[0.1, 'sfx', 'final_blow'], [0.2, 'sfx', x, { deep }]], all), an = analyse(r.L, r.R, 256); loud = Math.max(loud, an.pk); console.log(pad(x + ' ' + deep, 18) + 'over a last blow: peak ' + an.pk.toFixed(2) + ' limiter ' + f1(r.red)); wav(path.join(OUT, x + deep + '.wav'), r.L, r.R); }
    console.log('least unlike pair ' + least.toFixed(2) + ', loudest peak ' + loud.toFixed(2));
  }
  if (mode === 'compare') {
    const old = fs.readFileSync(opt.src, 'utf8'); let worst = 0;
    const diff = (a, b) => { let d = 0; for (let i = 0; i < a.L.length; i++) d = Math.max(d, Math.abs(a.L[i] - b.L[i]), Math.abs(a.R[i] - b.R[i])); worst = Math.max(worst, d); return d; };
    for (const n of OLD) { const s = [[0, 'music', n, 0.3], [6, 'heartbeat', 100], [9, 'heartbeat', 0]]; console.log(pad(n, 12) + diff(await render(SEC, s), await render(SEC, s, old))); }
    let d = 0; for (const n of OLDSFX) d = Math.max(d, diff(await render(2.5, [[0.1, 'sfx', n]]), await render(2.5, [[0.1, 'sfx', n]], old)));
    console.log('original sfx ' + d + '\nmax difference ' + worst); if (worst > 1e-4) process.exitCode = 1;
  }
  await browser.close();
})();
