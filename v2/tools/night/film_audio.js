// renders the sound calls of a film offline with the game's own audio code: node film_audio.js film  (reads plan.json in the working directory, writes wav/film.wav, 3 s of tail kept)
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
const G = path.resolve(__dirname, '../../..') + '/', ls = (d, first) => fs.readdirSync(G + d).filter(f => f.endsWith('.js')).sort((a, b) => a === first ? -1 : b === first ? 1 : a < b ? -1 : 1).map(f => G + d + '/' + f);
const code = ls('src/audio', 'audio.js').concat(ls('v2/src/audio'), [G + 'v2/src/thehunt/hunt_sound.js']).map(f => fs.readFileSync(f, 'utf8')).join('\n;\n'), SR = 44100, PL = JSON.parse(fs.readFileSync('plan.json')), plan = [{ id: 'film', n: PL.n, audio: PL.audio }];
(async () => { const b = await chromium.launch({ args: ['--disable-gpu'] }); fs.mkdirSync('wav', { recursive: true });
  await Promise.all(process.argv.slice(2).map(async id => {
    const c = plan.find(x => x.id === id), sec = c.n / 60 + 3, script = c.audio.map(a => [a[0] / 60, ...a.slice(1)]), p = await b.newPage(); await p.goto('about:blank');
    const r = await p.evaluate(async job => {
      let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const off = new OfflineAudioContext(2, Math.ceil(job.sec * job.sr), job.sr), P = OfflineAudioContext.prototype; let tick = null; const errs = [], pend = [];
      const dec = P.decodeAudioData; off.decodeAudioData = (u, ok, no) => { const q = dec.call(off, u).then(x => { ok && ok(x); return x; }, e => { errs.push('decode ' + e); no && no(e); }); pend.push(q); return q; };
      Object.defineProperty(off, 'state', { get() { return 'running'; } }); off.suspend = off.resume = () => Promise.resolve();
      window.AudioContext = function () { return off; }; const si = window.setInterval; window.setInterval = f => { tick = f; return 1; }; window.clearInterval = () => { tick = null; };
      window.RIVAL = {}; (0, eval)(job.code); const A = RIVAL.Audio; A.onerror = e => errs.push(String(e && e.stack || e));
      let k = 0; const ev = job.script, fire = t => { while (k < ev.length && ev[k][0] <= t + 1e-6) { const f = ev[k][1]; if (f === 'huntstate') { RIVAL.HuntSound.on(); RIVAL.HuntSound.state(ev[k][2]); } else if (f === 'huntbreath') RIVAL.HuntSound.breath(ev[k][2] === null ? undefined : ev[k][2]); else if (A[f]) A[f].apply(A, ev[k].slice(2).map(x => x === null ? (f === 'music' || f === 'place' ? null : undefined) : x)); else errs.push('no ' + f); k++; } };
      A.init(); const hunts = ev.some(e => e[1] === 'music' && /^hunt/.test(e[2])); if (hunts) { const h = ev.find(e => e[1] === 'music' && /^hunt/.test(e[2])); A.music(h[2], 0.05); for (let i = 0; i < 40; i++) { if (tick) tick(); await Promise.all(pend); await new Promise(r => setTimeout(r, 20)); } if (h[0] > 0.02) A.music(null, 0.02); }
      if (ev.some(e => e[1] === 'huntstate' || e[1] === 'sfx' && /^h_/.test(e[2])) && RIVAL.HuntSound) for (let i = 0; i < 1500 && !(RIVAL.HuntSound.ready() && RIVAL.HuntSound._.kit()); i++) { if (tick) tick(); await new Promise(r => setTimeout(r, 20)); }      // the Hunt's own sounds are made bit by bit after the page opens
      if (A._score && A._orchestra) { A._score.load(); for (let i = 0; i < 1500 && !A._score.ready(); i++) await new Promise(r => setTimeout(r, 20)); }      // the recorded orchestra is read before the first note
      fire(0); const Q = 128 / job.sr, set = new Set(); for (let t = 0.05; t < job.sec - 0.05; t += 0.05) set.add(Math.round(t / Q)); for (const e of ev) if (e[0] > 0.01 && e[0] < job.sec - 0.05) set.add(Math.round(e[0] / Q));
      let next = 0.05; for (const n of [...set].filter(n => n > 0).sort((a, b) => a - b)) P.suspend.call(off, n * Q).then(async () => { try { const t = off.currentTime; fire(t + Q); if (t >= next - Q) { if (tick) tick(); next += 0.05; } } catch (e) { errs.push(String(e)); } P.resume.call(off); });
      const buf = await P.startRendering.call(off), enc = f => { const i = new Float32Array(f), u = new Uint8Array(i.buffer); let o = ''; for (let j = 0; j < u.length; j += 32768) o += String.fromCharCode.apply(null, u.subarray(j, j + 32768)); return btoa(o); };
      return { l: enc(buf.getChannelData(0)), r: enc(buf.getChannelData(1)), errs: [...new Set(errs)].slice(0, 5), fired: k, dec: pend.length };
    }, { sec, sr: SR, code, script });
    await p.close(); const L = Buffer.from(r.l, 'base64'), R = Buffer.from(r.r, 'base64'), n = L.length / 4, w = Buffer.alloc(n * 8); for (let i = 0; i < n; i++) { L.copy(w, i * 8, i * 4, i * 4 + 4); R.copy(w, i * 8 + 4, i * 4, i * 4 + 4); }
    fs.writeFileSync('wav/' + id + '.f32', w); require('child_process').execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', '' + SR, '-ac', '2', '-i', 'wav/' + id + '.f32', '-c:a', 'pcm_f32le', 'wav/' + id + '.wav']); fs.unlinkSync('wav/' + id + '.f32');
    console.log(id, sec.toFixed(1) + 's', 'calls', script.length, 'fired', r.fired, 'samples', r.dec, 'errors', r.errs);
  })); await b.close(); })();
