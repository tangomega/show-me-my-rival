// SHOW ME MY RIVAL 2.0 - every piece of music of the 2.0 page, played in a browser without speakers (an offline render in Chromium):
// it starts, makes sound, throws nothing, keeps a clock for R.Audio.accent(), and is silent once R.Audio.music(null) was called.
// Also: the recorded kit of the hunt is read, and the hunt still plays when v2/src/audio/samples.js is left out.   node v2/tools/test_music.js
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), old = path.join(ROOT, 'src', 'audio'), neu = path.join(ROOT, 'v2', 'src', 'audio');
const ls = (d) => fs.readdirSync(d).filter((f) => f.endsWith('.js')).sort((a, b) => (a === 'audio.js' ? -1 : b === 'audio.js' ? 1 : a < b ? -1 : 1)).map((f) => path.join(d, f));
const code = (skip) => ls(old).concat(ls(neu)).filter((f) => !skip || !f.endsWith(skip)).map((f) => fs.readFileSync(f, 'utf8')).join('\n;\n');
const CUES = ['kiln', 'nave', 'bell', 'wake', 'feast', 'moon', 'hunt1', 'hunt2', 'hunt3', 'hunt4', 'hunt5', 'duel', 'liar', 'cruel', 'scales', 'quarry', 'oath', 'ice', 'duel_night', 'duel_noon', 'duel_light', 'bonfire', 'title'];

async function play(job) {                                 // runs in the page
  const SR = 22050, SEC = 9, off = new OfflineAudioContext(2, SEC * SR, SR), P = OfflineAudioContext.prototype, errs = [], acc = [];
  let tick = null, seed = 7; Math.random = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  Object.defineProperty(off, 'state', { get() { return 'running'; } });
  off.suspend = off.resume = function () { return Promise.resolve(); };
  window.AudioContext = function () { return off; };
  window.setInterval = function (f) { tick = f; return 1; }; window.clearInterval = function () { tick = null; };
  window.RIVAL = {}; (0, eval)(job.code);
  const A = window.RIVAL.Audio; A.onerror = function (e) { errs.push(String(e && e.stack || e)); };
  A.init();
  if (A._hunt && A._hunt.load) for (let i = 0; i < 400 && !A._hunt.load(); i++) await new Promise(function (r) { setTimeout(r, 20); });
  if (A._score && A._orchestra) { A._score.load(); for (let i = 0; i < 400 && !A._score.ready(); i++) await new Promise(function (r) { setTimeout(r, 20); }); }
  const parts = [], say = (o) => { A.fight(o); parts.push(A._score.state()); };
  if (A.sour) A.sour(3); if (A.prowl) A.prowl(3); A.intensity(1); A.music(job.cue, 0.05);
  for (let t = 0.05; t < SEC - 0.01; t += 0.05) {
    P.suspend.call(off, t).then(function () {
      try {
        if (tick) tick(); acc.push(A.accent ? A.accent(9) : -1);
        if (Math.abs(off.currentTime - 2) < 0.02) { if (A.stagger) A.stagger(); if (A.lie) A.lie(); if (A.windup) { A.windup(true); A.windup(false); } }
        if (job.fight) for (const q of job.fight) if (Math.abs(off.currentTime - q[0]) < 0.02) say(q[1]);
        if (Math.abs(off.currentTime - 5) < 0.02) A.music(null, 0.1);
      } catch (e) { errs.push(String(e && e.stack || e)); }
      P.resume.call(off);
    });
  }
  const buf = await P.startRendering.call(off), x = buf.getChannelData(0);
  const rms = (a, b) => { let s = 0; for (let i = a * SR | 0; i < b * SR; i++) s += x[i] * x[i]; return Math.sqrt(s / ((b - a) * SR)); };
  return { errs, parts, on: rms(1, 5), off: rms(7.5, 9), acc: acc.slice(20, 90), rec: !!(A._hunt && A._hunt.recorded()), names: Object.keys(A._accents || {}) };
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(); let bad = 0, n = 0;
  const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
  const all = code(), bare = code('samples.js');
  for (const cue of CUES) {
    const r = await page.evaluate(play, { code: all, cue });
    ok(r.errs.length === 0, cue + ' throws: ' + r.errs[0]);
    ok(r.on > (cue === 'cruel' ? 0.0005 : 0.004), cue + ' makes no sound (' + r.on.toExponential(1) + ')');
    ok(r.off < 0.0006, cue + ' goes on after music(null) (' + r.off.toExponential(1) + ')');
    if (cue !== 'bonfire' && cue !== 'title') ok(r.names.indexOf(cue) >= 0, cue + ' keeps no clock for accent()');
    ok(r.acc.every((d) => d >= 0 && d < 9 && isFinite(d)), cue + ': accent() gives a time that cannot be');
    if (['cruel', 'bonfire', 'title'].indexOf(cue) < 0) ok(r.acc.some((d) => d > 0.02), cue + ': accent() never waits for a beat');
    if (cue === 'hunt1') ok(r.rec, 'the recorded kit was not read');
    console.log(cue.padEnd(6) + ' level ' + (20 * Math.log10(r.on)).toFixed(1) + ' dB, after the stop ' + (20 * Math.log10(r.off + 1e-9)).toFixed(0) + ' dB');
  }
  // the music of a room follows the fight: he waits, he hits you, he lets you breathe, your blow turns it, one blow back does not end it, two do
  const F = [[0.5, { start: true }, 'stand'], [0.8, { p: 0.8, r: 1, hit: 'r' }, 'lose'], [3, { p: 0.8, r: 1, tide: 'lull' }, 'wait'], [3.3, { p: 0.8, r: 0.9, hit: 'p' }, 'drive'], [3.6, { p: 0.6, r: 0.9, hit: 'r' }, 'drive'], [4, { p: 0.4, r: 0.9, hit: 'r' }, 'lose'], [4.4, { p: 1, r: 1, start: true }, 'stand'], [4.7, { p: 1, r: 0.9, hit: 'p' }, 'press']];
  const f = await page.evaluate(play, { code: all, cue: 'kiln', fight: F });
  ok(f.errs.length === 0 && f.parts.join() === F.map((q) => q[2]).join(), 'the music does not follow the fight: ' + f.parts.join(' ') + ' ' + (f.errs[0] || ''));
  const old = await page.evaluate(play, { code: code('orchestra.js'), cue: 'kiln' });
  ok(old.errs.length === 0 && old.on > 0.004, 'without orchestra.js the Kiln does not play its older piece: ' + (old.errs[0] || old.on));
  const r = await page.evaluate(play, { code: bare, cue: 'hunt1' });
  ok(r.errs.length === 0 && r.on > 0.004 && !r.rec, 'without samples.js the hunt does not fall back to its own kit: ' + (r.errs[0] || r.on));
  await browser.close();
  console.log(bad ? bad + ' of ' + n + ' checks FAILED' : 'all ' + n + ' checks passed');
  process.exit(bad ? 1 : 0);
})();
