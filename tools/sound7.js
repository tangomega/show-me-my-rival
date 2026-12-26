// Dev-only: puts the game's own sound under a film of tools/film_beat7.js: node tools/sound7.js film.mp4 [out.mp4]     MUSIC=hunt1 the music under it, NEAR=0..3 how full the riff is
'use strict';
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(require('path').join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } })(), fs = require('fs'), path = require('path');
(async () => {
  const s = JSON.parse(fs.readFileSync(process.argv[2].replace(/\.mp4$/, '.json'))), root = path.join(__dirname, '..', 'src', 'audio') + '/', SR = 44100, sec = s.frames / 60;
  const code = ['audio.js', 'rooms.js', 'rooms2.js', 'fight.js', 'impact.js', 'hunt.js', 'hunt_music.js'].map(f => fs.readFileSync(root + f, 'utf8')).join('\n;\n');
  const script = [];
  if (process.env.MUSIC) script.push([0, 'prowl', +(process.env.NEAR || 3)], [0, 'music', process.env.MUSIC, 0.05], [0.3, 'pummel', true]);
  for (const a of s.audio) script.push([Math.max(0, a[0] / 1000), a[1], a[2], a[3]]);
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('about:blank');
  const r = await p.evaluate(async job => {
    let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const off = new OfflineAudioContext(2, Math.ceil(job.sec * job.sr), job.sr), P = OfflineAudioContext.prototype; let tick = null; const errs = [];
    Object.defineProperty(off, 'state', { get() { return 'running'; } }); off.suspend = off.resume = () => Promise.resolve();
    window.AudioContext = function () { return off; }; window.setInterval = f => { tick = f; return 1; }; window.clearInterval = () => { tick = null; };
    window.RIVAL = {}; (0, eval)(job.code); const A = RIVAL.Audio; A.onerror = e => errs.push(String(e && e.stack || e));
    let k = 0; const ev = job.script, fire = t => { while (k < ev.length && ev[k][0] <= t + 1e-6) { (A[ev[k][1]] || (() => {})).apply(A, ev[k].slice(2).map(x => x === null ? (ev[k][1] === 'music' ? null : undefined) : x)); k++; } };
    A.init(); fire(0);
    // stop at every event (to the 128-sample block) and at every 50 ms tick of the game's own scheduler
    const Q = 128 / job.sr, set = new Set(); for (let t = 0.05; t < job.sec - 0.05; t += 0.05) set.add(Math.round(t / Q)); for (const e of ev) if (e[0] > 0.01 && e[0] < job.sec - 0.05) set.add(Math.round(e[0] / Q));
    let nextTick = 0.05;
    for (const n of [...set].filter(n => n > 0).sort((a, b) => a - b)) P.suspend.call(off, n * Q).then(() => { try { const t = off.currentTime; fire(t + Q); if (t >= nextTick - Q) { if (tick) tick(); nextTick += 0.05; } } catch (e) { errs.push(String(e)); } P.resume.call(off); });
    const buf = await P.startRendering.call(off), enc = f => { const i = new Int16Array(f.length); for (let j = 0; j < f.length; j++) i[j] = Math.max(-32768, Math.min(32767, Math.round(f[j] * 32767))); const u = new Uint8Array(i.buffer); let o = ''; for (let j = 0; j < u.length; j += 32768) o += String.fromCharCode.apply(null, u.subarray(j, j + 32768)); return btoa(o); };
    return { l: enc(buf.getChannelData(0)), r: enc(buf.getChannelData(1)), errs: errs.slice(0, 5), fired: k };
  }, { sec, sr: SR, code, script });
  await b.close(); console.log('events', script.length, 'fired', r.fired, 'errors', r.errs);
  const L = Buffer.from(r.l, 'base64'), R = Buffer.from(r.r, 'base64'), n = L.length / 2, w = Buffer.alloc(44 + n * 4);
  w.write('RIFF', 0); w.writeUInt32LE(36 + n * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { L.copy(w, 44 + i * 4, i * 2, i * 2 + 2); R.copy(w, 46 + i * 4, i * 2, i * 2 + 2); }
  const wav = process.argv[2].replace(/\.mp4$/, '.wav'); fs.writeFileSync(wav, w);
  require('child_process').execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', process.argv[2], '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', process.argv[3] || process.argv[2].replace(/\.mp4$/, '_sound.mp4')]);
})();
