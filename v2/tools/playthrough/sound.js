// Dev-only: the sound of a night played by play.js, made with the game's own audio code, without speakers:  node v2/tools/playthrough/sound.js run.json out.wav [only=<part>]
//   The night is cut where another piece of music begins, the parts are rendered three at a time, and each part's last sounds ring on under the next one.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..', '..', '..'), SR = 44100, TAIL = 3;
const { chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')), [, , IN, OUT, only] = process.argv, RUN = JSON.parse(fs.readFileSync(IN, 'utf8'));
const ls = d => fs.readdirSync(d).filter(f => f.endsWith('.js')).sort((a, b) => (a === 'audio.js' ? -1 : b === 'audio.js' ? 1 : a < b ? -1 : 1)).map(f => path.join(d, f));
const files = ls(path.join(ROOT, 'src', 'audio')).concat(ls(path.join(ROOT, 'v2', 'src', 'audio')), ['hunt.rule.js', 'hunt_stages.js', 'hunt_sound.js'].map(f => path.join(ROOT, 'v2', 'src', 'thehunt', f)));
const code = files.map(f => fs.readFileSync(f, 'utf8')).join('\n;\n');

function parts() {
  const au = RUN.au.filter(e => !/^(H\.)?(init|setMuted|ready|onerror|suspend|resume)$/.test(e[1])).map(e => [e[0] / 60, ...e.slice(1)]), cuts = [0]; let now = null;
  // a room says where it is just before its music: both belong to the new part
  au.forEach((e, i) => { if (e[1] !== 'music') return; if (e[2] && e[2] !== now && e[0] - cuts[cuts.length - 1] > 40) cuts.push(e[0]); now = e[2]; });
  return cuts.map((t0, n) => {
    const t1 = cuts[n + 1] === undefined ? RUN.k / 60 : cuts[n + 1], script = []; let place = null, on = null;
    au.forEach(e => { if (e[0] < t0) { if (e[1] === 'place') place = e; if (e[1] === 'H.on') on = e; } });
    if (on) script.push([0, ...on.slice(1)]); script.push([0, 'place', place ? place[2] : null]);
    au.forEach(e => { if (e[0] >= t0 && e[0] < t1) script.push([e[0] - t0, ...e.slice(1)]); }); script.push([t1 - t0, 'music', null, 0.8]);
    return { t0, sec: t1 - t0 + TAIL, script };
  });
}
async function render(job) {
  let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const P = OfflineAudioContext.prototype, off = new OfflineAudioContext(2, Math.ceil(job.sec * job.sr), job.sr), errs = [], Q = 128 / job.sr, pend = []; let tick = null;
  const dec = P.decodeAudioData; off.decodeAudioData = (u, ok, no) => { const q = dec.call(off, u).then(x => { if (ok) ok(x); return x; }, e => { errs.push('decode ' + e); if (no) no(e); }); pend.push(q); return q; };
  Object.defineProperty(off, 'state', { get() { return 'running'; } }); off.suspend = off.resume = () => Promise.resolve();
  window.AudioContext = function () { return off; }; window.setInterval = f => { tick = f; return 1; }; window.clearInterval = () => { tick = null; };
  window.RIVAL = {}; (0, eval)(job.code); const A = RIVAL.Audio, H = RIVAL.HuntSound; A.onerror = e => errs.push(String(e && e.stack || e)); A.init();
  if (job.script.some(e => /^H\./.test(e[1]))) { for (let i = 0; i < 4000 && !H._.work(); i++) await new Promise(r => setTimeout(r, 1)); for (let i = 0; A._hunt.load && i < 400 && !A._hunt.load(); i++) await new Promise(r => setTimeout(r, 20)); }
  await Promise.all(pend);
  let k = 0, next = 0.05; const ev = job.script, at = new Set(), un = (f, a) => a.map(x => (x === null && f !== 'music' && f !== 'place' ? undefined : x));
  const fire = t => { while (k < ev.length && ev[k][0] <= t + 1e-6) { const [, name, ...a] = ev[k++], q = name.split('.'), o = q[0] === 'H' ? H : A, f = q[q.length - 1]; try { o[f](...un(f, a)); } catch (e) { errs.push(name + ' ' + e); } } };
  fire(0); for (let t = 0.05; t < job.sec - 0.03; t += 0.05) at.add(Math.round(t / Q)); ev.forEach(e => { if (e[0] > 0.01 && e[0] < job.sec - 0.03) at.add(Math.round(e[0] / Q)); });
  for (const n of [...at].filter(n => n > 0).sort((a, b) => a - b)) P.suspend.call(off, n * Q).then(() => { try { const t = off.currentTime; fire(t + Q); if (t >= next - Q) { if (tick) tick(); next += 0.05; } } catch (e) { errs.push(String(e && e.stack || e)); } P.resume.call(off); });
  const b = await P.startRendering.call(off), b64 = f => { const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  return { l: b64(b.getChannelData(0)), r: b64(b.getChannelData(1)), errs: [...new Set(errs)].slice(0, 6), fired: k };
}
(async () => {
  const b = await chromium.launch(), list = parts(), all = new Float32Array(Math.ceil((RUN.k / 60 + TAIL) * SR) * 2); let i = 0, bad = 0;
  const work = async () => { while (i < list.length) { const n = i++, J = list[n]; if (only && +only.split('=')[1] !== n) continue; const p = await b.newPage(); await p.goto('about:blank'); const r = await p.evaluate(render, { sec: J.sec, sr: SR, script: J.script, code }); await p.close();
    const f = s => { const q = Buffer.from(s, 'base64'); return new Float32Array(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); }, L = f(r.l), Q = f(r.r), at = Math.round(J.t0 * SR); let m = 0, e = 0;
    for (let j = 0; j < L.length && (at + j) * 2 + 1 < all.length; j++) { all[(at + j) * 2] += L[j]; all[(at + j) * 2 + 1] += Q[j]; m = Math.max(m, Math.abs(L[j]), Math.abs(Q[j])); e += L[j] * L[j]; }
    bad += r.errs.length; console.log('part', n, J.t0.toFixed(1), '+' + J.sec.toFixed(1), (J.script.find(x => x[1] === 'music') || [])[2], 'calls', J.script.length, 'fired', r.fired, 'peak', m.toFixed(2), 'rms', (10 * Math.log10(e / L.length + 1e-9)).toFixed(1), JSON.stringify(r.errs)); } };
  await Promise.all([work(), work(), work()]); await b.close(); const w = Buffer.from(all.buffer);
  await new Promise(ok => { const ff = cp.spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', OUT], { stdio: ['pipe', 'inherit', 'inherit'] }); ff.on('close', ok); ff.stdin.end(w); }); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
