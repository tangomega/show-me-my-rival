// SHOW ME MY RIVAL — render the music of v2/src/audio/music_bosses.js (duel, liar, cruel) offline in Chromium and measure it. Nobody can listen, so we count.
//   node v2/tools/render_bosses.js [levels|windup|lie|sour|all] [--x 0.2,0.6,1] [--sec 44]
// Everything is rendered in the place of the seventh fight (place 1: the engine holds the music back there), as tools/render_audio.js does for the hunt.
//   levels   each cue at each intensity: loudness (LUFS, BS.1770 gated) full range and on a phone (high-passed at 280 Hz), peak, limiter, centroid,
//            and for duel and liar the gaps between first beats as heard against the tempo as written
//   windup   duel: windup(true) at four moments, how loud 60 and 100 ms later and until the return, when it returns against the beat and the accent clock
//   lie      liar: lie() once, the gaps between first beats before and after, the accent clock against what is heard
//   sour     cruel: sour(0..8) in one render, six seconds each: how deep the tone beats and how wide it is
// WAVs and spectrograms (log frequency 30 Hz - 16 kHz) go to tools/out/audio/v2b_*.
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { writePNG } = require('../../tools/png.js');
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(__dirname, 'out', 'audio'), SR = 44100;
const CODE = ['src/audio/audio.js', 'src/audio/fight.js', 'src/audio/impact.js', 'v2/src/audio/music_bosses.js'].map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');
const av = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < av.length; i++) { if (av[i].startsWith('--')) opt[av[i].slice(2)] = av[++i]; else pos.push(av[i]); }
const mode = pos[0] || 'all', XS = (opt.x || '0.2,0.6,1').split(',').map(Number), SEC = +(opt.sec || 44), T0 = 0.05;      // a cue's first step is 50 ms after music()
const BEAT = { duel: 60 / 72, liar: 60 / 138 };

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
function pass(d, type, hz, q) {                            // one biquad, 'hp' or 'lp'
  const w = 2 * Math.PI * hz / SR, c = Math.cos(w), a = Math.sin(w) / (2 * (q || 0.707)), b1 = type === 'hp' ? -(1 + c) : 1 - c, b0 = Math.abs(b1) / 2;
  return biquad(d, b0 / (1 + a), b1 / (1 + a), b0 / (1 + a), -2 * c / (1 + a), (1 - a) / (1 + a));
}
const phone = (d) => pass(pass(d, 'hp', 280), 'hp', 280);  // a phone's speaker: 24 dB an octave under 280 Hz

// Runs in the page. script: [[time, method, ...args]]. The game's 50 ms timer is replaced by OfflineAudioContext.suspend points. acc: log this cue's accent clock at every tick
async function pageRender(job) {
  let seed = 12345; Math.random = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const off = new OfflineAudioContext(2, Math.ceil(job.sec * job.sr), job.sr), P = OfflineAudioContext.prototype;
  let comp = null, tick = null, minRed = 0; const errs = [], acc = [];
  Object.defineProperty(off, 'state', { get() { return 'running'; } });
  off.suspend = off.resume = function () { return Promise.resolve(); };
  off.createDynamicsCompressor = function () { comp = P.createDynamicsCompressor.call(off); return comp; };
  window.AudioContext = function () { return off; };
  window.setInterval = function (f) { tick = f; return 1; }; window.clearInterval = function () { tick = null; };
  window.RIVAL = {}; (0, eval)(job.code);
  const A = window.RIVAL.Audio; A.onerror = function (e) { errs.push(String(e && e.stack || e)); };
  const ev = job.script.slice(); let k = 0;
  function fire(t) { while (k < ev.length && ev[k][0] <= t + 1e-6) { A[ev[k][1]].apply(A, ev[k].slice(2)); k++; } }
  A.init(); fire(0);
  for (let t = 0.05; t < job.sec - 0.01; t += 0.05) {
    P.suspend.call(off, t).then(function () {
      try { fire(off.currentTime + 0.003); if (tick) tick(); if (comp && off.currentTime > 0.6) minRed = Math.min(minRed, comp.reduction); if (job.acc) acc.push([off.currentTime, A._accents[job.acc](off.currentTime)]); } catch (e) { errs.push(String(e)); }
      P.resume.call(off);
    });
  }
  const buf = await P.startRendering.call(off);
  function b64(f) { const u = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }
  return { l: b64(buf.getChannelData(0)), r: b64(buf.getChannelData(1)), red: minRed, errs: errs.slice(0, 3), acc: acc };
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
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), pad = (s, n) => String(s).padEnd(n), f1 = (x) => x.toFixed(1), ms = (x) => Math.round(x * 1000);
function mono(L, R) { const m = new Float32Array(L.length); for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2; return m; }
function rmsOf(m, a, b) { let s = 0; a = Math.max(0, a | 0); b = Math.min(m.length, b | 0); for (let i = a; i < b; i++) s += m[i] * m[i]; return Math.sqrt(s / Math.max(1, b - a)); }
function peakOf(L, R, a, b) { let p = 0; for (let i = Math.max(0, a | 0); i < Math.min(L.length, b | 0); i++) p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); return p; }
function frames(m, hop) {                                  // magnitude spectra, one each `hop` samples; the time of frame i is its middle
  const out = [];
  for (let p = 0; p + N <= m.length; p += hop) { const re = new Float64Array(N), im = new Float64Array(N), mag = new Float32Array(N / 2); for (let i = 0; i < N; i++) re[i] = m[p + i] * HANN[i]; fft(re, im); for (let i = 1; i < N / 2; i++) mag[i] = Math.hypot(re[i], im[i]) / (N / 4); out.push(mag); }
  return out;
}
function centroid(fr) { let a = 0, b = 0; for (const f of fr) for (let i = 1; i < N / 2; i++) { a += f[i] * i; b += f[i]; } return a / (b || 1) * SR / N; }
// Onsets inside a band (Hz): where the rise of the band's spectrum peaks, well over the local mean. Returns seconds
function onsets(fr, hop, lo, hi, gap) {
  const a = Math.max(1, Math.round(lo * N / SR)), b = Math.round(hi * N / SR), flux = [0], out = [];
  for (let i = 1; i < fr.length; i++) { let s = 0; for (let k = a; k <= b; k++) { const d = Math.log1p(300 * fr[i][k]) - Math.log1p(300 * fr[i - 1][k]); if (d > 0) s += d; } flux.push(s); }
  const w = Math.round(0.25 * SR / hop), g = Math.round(gap * SR / hop), top = Math.max(...flux);
  for (let i = 2; i < flux.length - 2; i++) {
    let s = 0, c = 0, best = true; for (let j = Math.max(0, i - w); j < Math.min(flux.length, i + w); j++) { s += flux[j]; c++; }
    for (let j = Math.max(0, i - g); j <= Math.min(flux.length - 1, i + g); j++) if (flux[j] > flux[i]) best = false;
    if (best && flux[i] > 2 * s / c && flux[i] > 0.25 * top) out.push((i * hop + N / 2) / SR);
  }
  return out;
}
function spectro(file, fr) {
  const W = Math.min(1600, fr.length), Hh = 300, px = new Uint8Array(W * Hh * 4), stp = fr.length / W;
  for (let x = 0; x < W; x++) for (let y = 0, f = fr[x * stp | 0]; y < Hh; y++) {
    const a = 30 * Math.pow(16000 / 30, 1 - y / Hh) * N / SR, b = Math.max(a + 1, 30 * Math.pow(16000 / 30, 1 - (y - 1) / Hh) * N / SR); let v = 0;
    for (let k = a | 0; k < b && k < N / 2; k++) v = Math.max(v, f[k]);
    const q = Math.max(0, Math.min(1, (db(v) + 90) / 80)), o = (y * W + x) * 4; px[o] = 255 * Math.min(1, q * 1.8); px[o + 1] = 255 * Math.max(0, q * 1.7 - 0.6); px[o + 2] = 255 * (q < 0.4 ? q * 1.2 : 0.3); px[o + 3] = 255;
  }
  writePNG(file, W, Hh, px);
}
function wav(file, L, R) {
  const b = Buffer.alloc(44 + L.length * 4), q = (x) => Math.max(-32768, Math.min(32767, Math.round(x * 32767)));
  b.write('RIFF', 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(L.length * 4, 40);
  for (let i = 0; i < L.length; i++) { b.writeInt16LE(q(L[i]), 44 + i * 4); b.writeInt16LE(q(R[i]), 46 + i * 4); }
  fs.writeFileSync(file, b);
}
function fail(msg) { console.log('   FAIL: ' + msg); process.exitCode = 1; }
function gaps(t) { return t.slice(1).map((x, i) => x - t[i]); }
// the first beats as heard: duel, the big drum (30-130 Hz, the strongest rise within 1.2 s either way); liar, the bass (85-190 Hz). Found to about 25 ms
function firsts(name, m) { return (name === 'duel' ? onsets(frames(m, 256), 256, 30, 130, 1.2) : onsets(frames(m, 256), 256, 85, 190, 0.5)).filter((t) => t < m.length / SR - 1.4); }      // near the end a lighter beat has no first beat after it to lose against

(async function () {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage(); await page.goto('about:blank');
  async function render(sec, script, acc) {
    const r = await page.evaluate(pageRender, { sec, sr: SR, script: [[0, 'place', 1]].concat(script), code: CODE, acc: acc || null }), dec = (s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
    if (r.errs.length) fail(r.errs.join('\n'));
    return { L: dec(r.l), R: dec(r.r), red: r.red, acc: r.acc };
  }
  const all = mode === 'all';

  if (all || mode === 'levels') {
    console.log(pad('cue', 8) + pad('x', 5) + pad('LUFS', 8) + pad('phone', 8) + pad('peak', 7) + pad('limiter', 9) + pad('centroid', 10) + 'first beats: gaps heard, in ms (written)');
    for (const name of ['duel', 'liar', 'cruel']) for (const x of name === 'cruel' ? [0, 4, 8] : XS) {
      const r = await render(SEC, name === 'cruel' ? [[0, 'sour', x], [0, 'music', name, 0.05]] : [[0, 'intensity', x], [0, 'music', name, 0.05]]), a = SR * 1.5 | 0, L = r.L.slice(a), Rr = r.R.slice(a), m = mono(L, Rr), fr = frames(m, 1024), pk = peakOf(L, Rr, 0, L.length);
      let tail = '';
      if (BEAT[name]) { const g = gaps(firsts(name, m)).sort((p, q) => p - q), bar = 3 * BEAT[name]; tail = g.length + ' gaps, median ' + ms(g[g.length >> 1]) + ', ' + ms(g[0]) + ' to ' + ms(g[g.length - 1]) + ' (' + ms(bar) + ')'; if (Math.abs(g[g.length >> 1] - bar) > 0.012) fail('the bar is not ' + ms(bar) + ' ms long'); }
      console.log(pad(name, 8) + pad(x, 5) + pad(f1(lufs(L, Rr)), 8) + pad(f1(lufs(phone(L), phone(Rr))), 8) + pad(pk.toFixed(2), 7) + pad(f1(r.red), 9) + pad(Math.round(centroid(fr)), 10) + tail);
      if (pk >= 0.99) fail('clips');
      spectro(path.join(OUT, 'v2b_' + name + '_' + x + '.png'), fr); if (x === XS[1] || name === 'cruel') wav(path.join(OUT, 'v2b_' + name + '_' + x + '.wav'), r.L, r.R);
    }
  }

  if (all || mode === 'windup') {
    console.log('\nduel, windup(true) at T, windup(false) at T + hold (both on a 50 ms tick of the game; 10.05 is a first beat itself). Levels are dB full scale of both channels: RMS of 10 ms, and the highest sample until the return');
    console.log(pad('T', 7) + pad('hold', 6) + pad('before', 8) + pad('+60 ms', 8) + pad('+100 ms', 9) + pad('peak after +100', 17) + pad('back at', 9) + pad('next beat', 11) + pad('clock said', 12) + pad('clock off', 11) + 'bars after the return, ms');
    const e2 = BEAT.duel;
    for (const [T, hold] of [[6.2, 1.8], [10.05, 0.3], [13.9, 2.5], [20.85, 0.9]]) {
      const r = await render(T + hold + 10, [[0, 'intensity', 0.8], [0, 'music', 'duel', 0.05], [T, 'windup', true], [T + hold, 'windup', false]], 'duel'), m = mono(r.L, r.R), at = (t) => db(rmsOf(m, t * SR, (t + 0.01) * SR));
      let back = -1; for (let i = (T + 0.1) * SR | 0; i < m.length; i++) if (Math.abs(m[i]) > 0.003) { back = i / SR; break; }      // the first sample over -50 dB
      const beat = T0 + Math.ceil((T + hold - T0) / e2 - 1e-6) * e2, pk = db(peakOf(r.L, r.R, (T + 0.1) * SR, (back - 0.03) * SR)), said = r.acc.filter((a) => a[0] >= T + hold - 1e-6)[0],
        later = firsts('duel', m.slice(back * SR - 4096 | 0)).map((t) => t + back - 4096 / SR), g = gaps(later).map(ms);
      let worst = 0; r.acc.forEach((a) => { if (a[0] < back + 0.2 || a[0] > later[later.length - 1] - 0.2) return; worst = Math.max(worst, Math.min(...later.map((t) => Math.abs(t - N / 2 / SR - a[1])))); });
      console.log(pad(T, 7) + pad(hold, 6) + pad(f1(db(rmsOf(m, (T - 0.3) * SR, T * SR))), 8) + pad(f1(at(T + 0.06)), 8) + pad(f1(at(T + 0.1)), 9) + pad(f1(pk), 17) + pad(back.toFixed(3), 9) + pad(beat.toFixed(3), 11) + pad(said ? said[1].toFixed(3) : '-', 12) + pad(ms(worst) + ' ms', 11) + g.join(' '));
      if (worst > 0.04) fail('the accent clock is off after the return');
      if (at(T + 0.1) > -60 || pk > -60) fail('not silent');
      if (back < beat - 0.03 || back > beat + e2 + 0.03 || Math.abs((back - T0) / e2 - Math.round((back - T0) / e2)) * e2 > 0.03) fail('it does not come back on a beat');
      if (said && Math.abs(said[1] - back) > 0.03) fail('the accent clock said ' + said[1]);
      if (g.some((x) => Math.abs(x - 2500) > 15)) fail('the bars after the return are not whole');
      if (T === 6.2) { wav(path.join(OUT, 'v2b_duel_windup.wav'), r.L, r.R); spectro(path.join(OUT, 'v2b_duel_windup.png'), frames(m, 512)); }
    }
  }

  if (all || mode === 'lie') {
    console.log('\nliar, lie() once at T: gaps between the first beats (the bass) as heard, ms. A whole bar is ' + ms(3 * BEAT.liar) + ', a bar of two ' + ms(2 * BEAT.liar));
    for (const [T, x] of [[6.0, 0.6], [11.33, 1], [3.95, 0.2]]) {
      const r = await render(T + 12, [[0, 'intensity', x], [0, 'music', 'liar', 0.05], [T, 'lie'], [T + 0.01, 'lie']], 'liar'), m = mono(r.L, r.R), on = firsts('liar', m).filter((t) => t > 1), g = gaps(on).map(ms),
        short = g.filter((v) => Math.abs(v - 2000 * BEAT.liar) < 15).length, whole = g.filter((v) => Math.abs(v - 3000 * BEAT.liar) < 15).length;
      let worst = 0; r.acc.forEach((a) => { if (a[0] < 1.2 || a[1] > on[on.length - 1] + 0.1) return; const d = Math.min(...on.map((t) => Math.abs(t - N / 2 / SR - a[1]))); worst = Math.max(worst, d); });      // an onset is found about half a window late
      console.log('T ' + pad(T, 6) + 'x ' + pad(x, 4) + g.join(' ') + '   | bars of two: ' + short + ', whole: ' + whole + ', other: ' + (g.length - short - whole) + ' | accent clock off from a heard first beat by at most ' + ms(worst) + ' ms');
      if (short !== 1 || whole !== g.length - 1) fail('not exactly one bar of two'); if (worst > 0.04) fail('the accent clock is off');
      if (T === 6) { wav(path.join(OUT, 'v2b_liar_lie.wav'), r.L, r.R); spectro(path.join(OUT, 'v2b_liar_lie.png'), frames(m, 512)); }
    }
  }

  if (all || mode === 'sour') {
    console.log('\ncruel, sour(0..8) in one render, 6 s each, measured over the last 4 s of each. The tone alone is the band 250-700 Hz.');
    console.log('beat depth: deviation over mean of its loudness in 25 ms windows. beat rate: the centre of that loudness curve\'s own spectrum, 0.3-40 Hz. width: mean distance of its energy from D4, A4, D5 as written');
    console.log(pad('n', 4) + pad('dB RMS', 9) + pad('beat depth', 12) + pad('beat rate Hz', 14) + pad('width Hz', 10) + 'onsets/s (all bands)');
    const sc = [[0, 'sour', 0], [0, 'music', 'cruel', 0.05]]; for (let n = 1; n <= 8; n++) sc.push([n * 6, 'sour', n]);
    const r = await render(54, sc), m = mono(r.L, r.R), band = pass(pass(pass(pass(m, 'hp', 250), 'hp', 250), 'lp', 700), 'lp', 700), fr = frames(m, 512), on = onsets(fr, 512, 60, 8000, 0.08); let last = -1;
    for (let n = 0; n <= 8; n++) {
      const a = (n * 6 + 2) * SR, b = (n * 6 + 6) * SR, env = []; for (let p = a; p + 1102 <= b; p += 551) env.push(rmsOf(band, p, p + 1102));      // 25 ms windows
      const mean = env.reduce((x, y) => x + y) / env.length, depth = Math.sqrt(env.reduce((x, y) => x + (y - mean) * (y - mean), 0) / env.length) / mean;
      const ev = [], EN = 1024; for (let p = a; p + 220 <= b && ev.length < EN; p += 110) ev.push(rmsOf(band, p, p + 220));      // 5 ms windows, 400 a second
      const er = new Float64Array(EN), ei = new Float64Array(EN), em = ev.reduce((x, y) => x + y) / ev.length; for (let i = 0; i < ev.length; i++) er[i] = (ev[i] - em) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / EN)); fft(er, ei);
      let ra = 0, rb = 0; for (let k = 1; k < EN / 2; k++) { const hz = k * (SR / 110) / EN, pw = er[k] * er[k] + ei[k] * ei[k]; if (hz >= 0.3 && hz <= 40) { ra += pw * hz; rb += pw; } }
      const NN = 65536, re = new Float64Array(NN), im = new Float64Array(NN); for (let i = 0; i < NN; i++) re[i] = band[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / NN)); fft(re, im);
      let s0 = 0, s1 = 0, s2 = 0; const k0 = 250 * NN / SR | 0, k1 = 700 * NN / SR | 0, P = []; for (let k = k0; k < k1; k++) { P[k] = re[k] * re[k] + im[k] * im[k]; s0 += P[k]; }
      // width: how far the energy lies from the nearest of the three tones as written (D4, A4, D5), power-weighted, in Hz
      for (let k = k0; k < k1; k++) { const hz = k * SR / NN, d = Math.min(Math.abs(hz - 293.66), Math.abs(hz - 440.49), Math.abs(hz - 587.32)); s1 += P[k] * d; } s2 = s1 / s0;
      console.log(pad(n, 4) + pad(f1(db(rmsOf(m, a, b))), 9) + pad(depth.toFixed(3), 12) + pad((ra / rb).toFixed(2), 14) + pad(s2.toFixed(2), 10) + (on.filter((t) => t * SR >= a && t * SR < b).length / 4).toFixed(2));
      if (n && s2 <= last) fail('step ' + n + ' is not wider than ' + (n - 1)); last = s2;
    }
    wav(path.join(OUT, 'v2b_cruel_sour.wav'), r.L, r.R); spectro(path.join(OUT, 'v2b_cruel_sour.png'), fr);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
