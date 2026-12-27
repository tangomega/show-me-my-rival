// Renders one track of the trailer with the game's own audio code, without speakers: node sound.js track.json track.wav
// track.json: { sec, script: [[seconds, 'sfx' | 'music' | 'place' | 'H.on' | 'H.state' ..., ...arguments]] }, in order of time. H is the sound of the Hunt (src/thehunt/hunt_sound.js).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..', '..', '..'), SR = 44100;
const { chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')), [, , IN, OUT] = process.argv, JOB = JSON.parse(fs.readFileSync(IN, 'utf8'));
const ls = (d) => fs.readdirSync(d).filter((f) => f.endsWith('.js')).sort((a, b) => (a === 'audio.js' ? -1 : b === 'audio.js' ? 1 : a < b ? -1 : 1)).map((f) => path.join(d, f));
const files = ls(path.join(ROOT, 'src', 'audio')).concat(ls(path.join(ROOT, 'v2', 'src', 'audio')), ['hunt.rule.js', 'hunt_stages.js', 'hunt_sound.js'].map((f) => path.join(ROOT, 'v2', 'src', 'thehunt', f)));

async function render(job) {
  let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const P = OfflineAudioContext.prototype, off = new OfflineAudioContext(2, Math.ceil(job.sec * job.sr), job.sr), errs = [], Q = 128 / job.sr; let tick = null;
  Object.defineProperty(off, 'state', { get() { return 'running'; } }); off.suspend = off.resume = () => Promise.resolve();
  window.AudioContext = function () { return off; }; window.setInterval = (f) => { tick = f; return 1; }; window.clearInterval = () => { tick = null; };
  window.RIVAL = {}; (0, eval)(job.code); const A = RIVAL.Audio, H = RIVAL.HuntSound; A.onerror = (e) => errs.push(String(e && e.stack || e)); A.init();
  for (let i = 0; i < 4000 && !H._.work(); i++) await new Promise((r) => setTimeout(r, 1));
  for (let i = 0; A._hunt.load && i < 400 && !A._hunt.load(); i++) await new Promise((r) => setTimeout(r, 20));
  let k = 0, next = 0.05; const ev = job.script, at = new Set(), un = (f, a) => a.map((x) => (x === null && f !== 'music' && f !== 'place' ? undefined : x));
  const fire = (t) => { while (k < ev.length && ev[k][0] <= t + 1e-6) { const [, name, ...a] = ev[k++], q = name.split('.'), o = q[0] === 'H' ? H : A, f = q[q.length - 1]; try { o[f](...un(f, a)); } catch (e) { errs.push(name + ' ' + e); } } };
  fire(0); for (let t = 0.05; t < job.sec - 0.03; t += 0.05) at.add(Math.round(t / Q)); ev.forEach((e) => { if (e[0] > 0.01 && e[0] < job.sec - 0.03) at.add(Math.round(e[0] / Q)); });
  for (const n of [...at].sort((a, b) => a - b)) P.suspend.call(off, n * Q).then(() => { try { const t = off.currentTime; fire(t + Q); if (t >= next - Q) { if (tick) tick(); next += 0.05; } } catch (e) { errs.push(String(e && e.stack || e)); } P.resume.call(off); });
  const b = await P.startRendering.call(off), b64 = (f) => { const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  return { l: b64(b.getChannelData(0)), r: b64(b.getChannelData(1)), errs: [...new Set(errs)].slice(0, 6), fired: k };
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('about:blank');
  const r = await p.evaluate(render, { sec: JOB.sec, sr: SR, script: JOB.script, code: files.map((f) => fs.readFileSync(f, 'utf8')).join('\n;\n') }); await b.close();
  const L = Buffer.from(r.l, 'base64'), R = Buffer.from(r.r, 'base64'), w = Buffer.alloc(L.length * 2); for (let i = 0; i < L.length; i += 4) { L.copy(w, i * 2, i, i + 4); R.copy(w, i * 2 + 4, i, i + 4); }
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', OUT], { input: w });
  console.log(path.basename(OUT), JOB.sec.toFixed(1) + ' s, calls', JOB.script.length, 'fired', r.fired, 'errors', JSON.stringify(r.errs)); process.exit(r.errs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
