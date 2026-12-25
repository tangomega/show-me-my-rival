// SHOW ME MY RIVAL — render the 2.0 room music (v2/src/audio/music_rooms.js) offline in Chromium and measure it. Nobody can listen here, so we count.
//   node v2/tools/render_rooms.js [kiln nave ...] [--sec 42] [--wav]
// For every cue at intensity 0 (the motif alone) and 1 (with the break layer): loudness (LUFS, BS.1770 gated) on full speakers and on a phone
// (high-passed at 280 Hz), peak, limiter, spectral centroid, onsets a minute against the notes the cue means to play, and how many of the heard onsets
// fall on the cue's own grid. Then: how level 1 differs from level 0, and how the six rooms differ from each other. Exit 1 on a failed check.
// --wav writes WAVs into v2/tools/out/audio/. The measuring code is taken from tools/render_audio.js.
'use strict';
const fs = require('fs'), path = require('path');
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')).chromium; }
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(__dirname, 'out', 'audio'), FILES = [path.join(ROOT, 'src', 'audio', 'audio.js'), path.join(ROOT, 'v2', 'src', 'audio', 'music_rooms.js')];
const av = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < av.length; i++) { if (av[i] === '--wav') opt.wav = true; else if (av[i].startsWith('--')) opt[av[i].slice(2)] = av[++i]; else pos.push(av[i]); }
const SEC = +(opt.sec || 42), SR = 44100, T0 = 0.05, NAMES = ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon'];

// what the cues mean to play: the file is loaded against an empty kit, which is enough for its tables
const ROOMS = (function () { const g = { Audio: { _kit: { cseq: 1, mono: 1, CUES: {} } } }; new Function('globalThis', fs.readFileSync(FILES[1], 'utf8'))({ RIVAL: g }); return g.Audio._v2rooms; })();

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
const phone = (d) => { const w = 2 * Math.PI * 280 / SR, c = Math.cos(w), a = Math.sin(w) / 1.414, f = (x) => biquad(x, (1 + c) / 2 / (1 + a), -(1 + c) / (1 + a), (1 + c) / 2 / (1 + a), -2 * c / (1 + a), (1 - a) / (1 + a)); return f(f(d)); };

// Runs in the page. The game's 50 ms timer is replaced by OfflineAudioContext.suspend points. clock: [time, name] asks the accent clock there.
async function pageRender(job) {
  let seed = 12345; Math.random = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const off = new OfflineAudioContext(2, Math.ceil(job.sec * job.sr), job.sr), P = OfflineAudioContext.prototype;
  let comp = null, tick = null, minRed = 0, most = 0; const errs = [], acc = [];
  Object.defineProperty(off, 'state', { get() { return 'running'; } });
  off.suspend = off.resume = function () { return Promise.resolve(); };
  off.createDynamicsCompressor = function () { comp = P.createDynamicsCompressor.call(off); return comp; };
  let made = 0; ['createOscillator', 'createBufferSource'].forEach(function (k) { off[k] = function () { made++; return P[k].call(off); }; });
  window.AudioContext = function () { return off; };
  window.setInterval = function (f) { tick = f; return 1; }; window.clearInterval = function () { tick = null; };
  window.RIVAL = {}; (0, eval)(job.code);
  const A = window.RIVAL.Audio; A.onerror = function (e) { errs.push(String(e && e.stack || e)); };
  const ev = job.script.slice(); let k = 0;
  function fire(t) { while (k < ev.length && ev[k][0] <= t + 1e-6) { A[ev[k][1]].apply(A, ev[k].slice(2)); k++; } }
  A.init(); fire(0);
  for (let t = 0.05; t < job.sec - 0.01; t += 0.05) {
    P.suspend.call(off, t).then(function () {
      try {
        fire(off.currentTime + 0.003); if (tick) tick(); if (comp && off.currentTime > 0.6) minRed = Math.min(minRed, comp.reduction);
        if (job.clock && Math.round(off.currentTime * 20) % 7 === 0) acc.push([off.currentTime, A._accents[job.clock](off.currentTime), A._accents[job.clock](off.currentTime, true)]);
      } catch (e) { errs.push(String(e)); }
      P.resume.call(off);
    });
  }
  const buf = await P.startRendering.call(off);
  function b64(f) { const u = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }
  return { l: b64(buf.getChannelData(0)), r: b64(buf.getChannelData(1)), red: minRed, errs: errs.slice(0, 3), acc: acc, made: made };
}

const N = 2048, HOP = 256, HANN = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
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
// peak, centroid (weighted by level), share of the energy under 280 Hz, the times of the onsets, and the long-term spectrum in 40 log bands
function analyse(L, R) {
  const m = new Float32Array(L.length); let pk = 0, ce = 0, cw = 0, low = 0, all = 0;
  for (let i = 0; i < m.length; i++) { m[i] = (L[i] + R[i]) / 2; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
  const flux = [], bands = new Float64Array(40); let prev = null;
  for (let p = 0; p + N <= m.length; p += HOP) {
    const re = new Float64Array(N), im = new Float64Array(N), mag = new Float32Array(N / 2); let fx = 0;
    for (let i = 0; i < N; i++) re[i] = m[p + i] * HANN[i];
    fft(re, im);
    for (let i = 1; i < N / 2; i++) {
      const v = mag[i] = Math.hypot(re[i], im[i]) / (N / 4), hz = i * SR / N;
      ce += v * hz; cw += v; all += v * v; if (hz < 280) low += v * v;
      if (hz >= 60 && hz < 12000) bands[Math.min(39, Math.log2(hz / 60) * 5.2 | 0)] += v * v;
      if (prev) { const d = Math.log1p(300 * v) - Math.log1p(300 * prev[i]); if (d > 0) fx += d; }
    }
    flux.push(fx); prev = mag;
  }
  const on = [];                                           // onsets: flux peaks well over the local mean, at least 90 ms apart
  for (let i = 3; i < flux.length - 3; i++) {
    let s = 0, c = 0; for (let j = Math.max(0, i - 40); j < Math.min(flux.length, i + 41); j++) { s += flux[j]; c++; }
    if (flux[i] > 1.6 * s / c && flux[i] > 5 && flux[i] >= Math.max(flux[i - 1], flux[i + 1], flux[i - 2], flux[i + 2], flux[i - 3], flux[i + 3])) {
      const t = (i * HOP + N / 2) / SR; if (!on.length || t - on[on.length - 1] > 0.09) on.push(t);
    }
  }
  const sp = Array.from(bands, (x) => Math.log10(x + 1e-9)), mean = sp.reduce((a, b) => a + b, 0) / 40;
  return { pk, cent: ce / (cw || 1), low: low / (all || 1), on, sp: sp.map((x) => Math.max(x, mean - 3) - mean) };
}
function cosd(a, b) { let s = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return 1 - s / Math.sqrt(x * y || 1); }
// share of the onsets that sit within 45 ms of a grid of this step (the analysis frame makes an onset look up to about 25 ms early)
function onGrid(on, step) { let n = 0; for (const t of on) { const d = (t - T0 + 0.012) / step, e = Math.abs(d - Math.round(d)) * step; if (e < 0.045) n++; } return on.length ? n / on.length : 0; }
// which pulse between 60 and 100 a minute fits the onsets best, tried in steps of 1, with the room's own division of the beat
function bestBpm(on, div) { let best = 0, at = 0; for (let b = 60; b <= 100; b++) { const g = onGrid(on, 60 / b / div); if (g > best + 1e-9) { best = g; at = b; } } return at; }
function wav(file, L, R) {
  const b = Buffer.alloc(44 + L.length * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(L.length * 4, 40);
  const q = (x) => Math.max(-32768, Math.min(32767, Math.round(x * 32767)));
  for (let i = 0; i < L.length; i++) { b.writeInt16LE(q(L[i]), 44 + i * 4); b.writeInt16LE(q(R[i]), 46 + i * 4); }
  fs.writeFileSync(file, b);
}
const pad = (s, n) => String(s).padEnd(n), f1 = (x) => x.toFixed(1);
let bad = 0;
function check(ok, msg) { if (!ok) { bad++; console.log('   FAIL: ' + msg); process.exitCode = 1; } }
// notes a minute that the tables hold: the motif, or the motif and the layer (two at the same step count once)
function meant(r, withLayer) { const s = new Set(); for (let j = 0; j < r.motif.length; j += 4) s.add(r.motif[j]); if (withLayer) for (let j = 0; j < r.layer.length; j += 4) s.add(r.layer[j]); return s.size / (r.form * r.step) * 60; }

(async function () {
  const code = FILES.map((f) => fs.readFileSync(f, 'utf8')).join('\n;\n'), browser = await chromium.launch(), page = await browser.newPage(), res = {};
  await page.goto('about:blank');
  async function render(sec, script, clock) {
    const r = await page.evaluate(pageRender, { sec, sr: SR, script, code, clock });
    const dec = (s) => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
    check(!r.errs.length, 'errors: ' + r.errs.join(' | '));
    return { L: dec(r.l), R: dec(r.r), red: r.red, acc: r.acc, made: r.made };
  }
  const names = pos.length ? pos : NAMES;
  console.log('file ' + fs.statSync(FILES[1]).size + ' bytes; ' + SEC + ' s of each cue; x 0 = the motif alone, x 1 = with the break layer\n');
  console.log(pad('cue', 7) + pad('x', 3) + pad('LUFS', 7) + pad('phone', 7) + pad('peak', 6) + pad('limiter', 8) + pad('centroid', 9) + pad('<280Hz', 7) + pad('onsets/min', 11) + pad('meant', 7) + pad('on grid', 8) + pad('pulse found', 12) + pad('meant', 6) + 'sources/min');
  for (const name of names) {
    const rm = ROOMS[name]; res[name] = [];
    for (const x of [0, 1]) {
      const r = await render(SEC, [[0, 'intensity', x], [0, 'music', name, 0.05]], name), an = analyse(r.L, r.R), l = lufs(r.L, r.R), ph = lufs(phone(r.L), phone(r.R)),
        opm = an.on.length / SEC * 60, want = meant(rm, x), grid = onGrid(an.on, rm.step), div = Math.round(60 / rm.bpm / rm.step), found = bestBpm(an.on, div);
      res[name].push({ l, ph, an, opm, r });
      console.log(pad(name, 7) + pad(x, 3) + pad(f1(l), 7) + pad(f1(ph), 7) + pad(an.pk.toFixed(2), 6) + pad(f1(r.red), 8) + pad(Math.round(an.cent), 9) + pad(Math.round(an.low * 100) + '%', 7) + pad(f1(opm), 11) + pad(f1(want), 7) +
        pad(Math.round(grid * 100) + '%', 8) + pad(found, 12) + pad(rm.bpm, 6) + Math.round(r.made / SEC * 60));
      check(an.pk < 0.99, name + ' clips'); check(r.red > -3.2, name + ' pushes the limiter ' + f1(r.red) + ' dB');   // Chromium's compressor reads -2.9 when it does nothing: every cue of the game does
      check(x ? l <= -17.5 : l >= -22.5 && l <= -19.5, name + ' x ' + x + ' is at ' + f1(l) + ' LUFS');
      check(l - ph < 3, name + ' x ' + x + ' loses ' + f1(l - ph) + ' LU on a phone');
      check(grid >= 0.8, name + ' x ' + x + ': only ' + Math.round(grid * 100) + '% of the onsets are on its grid');
      check(Math.abs(opm - want) <= want * 0.25, name + ' x ' + x + ': ' + f1(opm) + ' onsets a minute, meant ' + f1(want));
      // the accent clock, asked every 0.35 s during the render: never in the past, never further than a bar, on the grid, and the accents are steps of it
      let late = 0, off = 0; const bar = rm.bar * rm.step;
      for (const a of r.acc) { const d = (a[1] - T0) / rm.step, s = ((Math.round(d) % rm.bar) + rm.bar) % rm.bar; if (a[1] < a[0] - 1e-6 || a[1] > a[0] + bar + 1e-6 || a[2] < a[0] - 1e-6 || a[2] > a[1] + 1e-6) late++; if ((Math.abs(d - Math.round(d)) > 1e-3 && a[1] > a[0] + 1e-6) || rm.accents.indexOf(s) < 0) off++; }
      check(r.acc.length > 50 && !late && !off, name + ' accent clock: ' + late + ' out of range, ' + off + ' off the accents, of ' + r.acc.length);
      if (opt.wav) { fs.mkdirSync(OUT, { recursive: true }); wav(path.join(OUT, 'v2_' + name + '_x' + x + '.wav'), r.L, r.R); }
    }
  }
  console.log('\nthe break: level 1 against level 0');
  console.log(pad('cue', 7) + pad('LUFS', 8) + pad('phone', 8) + pad('centroid', 10) + pad('onsets/min', 12) + 'spectrum distance (0 = the same)');
  for (const name of names) {
    const a = res[name][0], b = res[name][1], d = cosd(a.an.sp, b.an.sp);
    console.log(pad(name, 7) + pad('+' + f1(b.l - a.l), 8) + pad('+' + f1(b.ph - a.ph), 8) + pad((b.an.cent > a.an.cent ? '+' : '') + Math.round(b.an.cent - a.an.cent) + ' Hz', 10) + pad((b.opm >= a.opm ? '+' : '') + f1(b.opm - a.opm), 12) + d.toFixed(3));
    check(b.l - a.l >= 1 && b.ph - a.ph >= 0.7, name + ': the break adds only ' + f1(b.l - a.l) + ' LU (' + f1(b.ph - a.ph) + ' on a phone)');
  }
  if (names.length > 1) {
    console.log('\nthe rooms against each other, motif alone: spectrum distance (0 = the same)');
    console.log(pad('', 7) + names.map((n) => pad(n, 7)).join(''));
    let least = 9, who = '';
    for (const a of names) console.log(pad(a, 7) + names.map((b) => { const d = cosd(res[a][0].an.sp, res[b][0].an.sp); if (a < b && d < least) { least = d; who = a + ' and ' + b; } return pad(a === b ? '-' : d.toFixed(2), 7); }).join(''));
    console.log('closest pair: ' + who + ' at ' + least.toFixed(2));
    console.log('\nshare of each room\'s onsets (motif alone) that would also sit on another room\'s grid; its own is on the diagonal');
    console.log(pad('', 7) + names.map((n) => pad(n, 7)).join(''));
    for (const a of names) console.log(pad(a, 7) + names.map((b) => pad(Math.round(onGrid(res[a][0].an.on, ROOMS[b].step) * 100) + '%', 7)).join(''));
    console.log('\n' + pad('', 7) + pad('pulse', 7) + pad('bar s', 7) + pad('form s', 8) + pad('centroid', 10) + 'onsets/min');
    for (const a of names) console.log(pad(a, 7) + pad(ROOMS[a].bpm, 7) + pad(f1(ROOMS[a].bar * ROOMS[a].step), 7) + pad(f1(ROOMS[a].form * ROOMS[a].step), 8) + pad(Math.round(res[a][0].an.cent), 10) + f1(res[a][0].opm));
  }
  if (opt.onsets) for (const n of names) console.log(n + ' onsets, in steps from the start: ' + res[n][+opt.onsets].an.on.map((t) => ((t - T0) / ROOMS[n].step).toFixed(2)).join(' '));
  await browser.close();
  console.log(bad ? '\n' + bad + ' checks FAILED' : '\nall checks passed');
})();
