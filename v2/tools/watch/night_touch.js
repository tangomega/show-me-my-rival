// Dev-only: watch-night.html by touch at real speed on a phone-sized page, from an empty save: title, doors, his file, the lesson, the first room. node v2/tools/watch/night_touch.js <out dir> [seconds 100]
// Every press is a finger on the picture. Prints which pages came, how long a frame took and what the presses did
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [out, sec = 100] = process.argv.slice(2), b = await pw.chromium.launch(), c = await b.newContext(pw.devices['iPhone 13']), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.stack)); fs.mkdirSync(out, { recursive: true });
  await p.goto('file://' + path.resolve(__dirname, '../../watch-night.html') + '?seed=5'); await p.evaluate(() => { window.__f = []; let l = performance.now(); (function f() { const t = performance.now(), s = RIVAL.Scenes.nfight; if (s && s.open) __f.push(t - l); l = t; requestAnimationFrame(f); })(); });
  // where a finger would go now, in game pixels, or null
  const want = () => p.evaluate(() => {
    const R = RIVAL, E = R.Engine, n = E.sceneName, s = R.Scenes[n], mid = q => [q.x + q.w / 2, q.y + q.h / 2]; let at = null, sig = n;
    if (n === 'nfight') {
      const F = s.F, w = F.now && F.now.w, W = R.Watch, btn = k => { const L = R.NightUI.layout(true), q = (L.b || L.btns || []).find(q => q.k === k); return q ? mid(q) : [{ S: 32, G: 90, F: 148 }[k], E.H - 60]; };
      if (s.cardLines) { sig = 'card ' + s.cardLines[0]; at = [90, 60]; } else if (s.choosing) { sig = 'kneel'; }
      else if (s.teach) { sig = 'lesson ' + (s.line || ''); if (s.open && !s.press) at = btn(s.only || { 'HE LEA': /BACK/.test(s.line) ? 'G' : 'S', 'HE SIN': 'F', 'HIS SW': 'F' }[(s.line || '').slice(0, 6)] || 'S'); }
      else if (s.open && w && !s.press) { sig = 'open'; if (s.t > w.plant + 0.05) at = btn(W.ANSWER[w.real]); } else sig = 'fight';
    } else if (n === 'title') at = s.bs && s.bs.length ? mid(s.bs.find(q => /new|go/.test(q.id)) || s.bs[0]) : [90, 100];
    else if (s && s.b && s.b[0]) { if (n !== 'npath' || !s.gone) at = mid(s.b.find(q => q.id !== 'far' && q.id !== 'map' && q.id !== 'back' && q.id !== 'you' && q.h > 20) || s.b[0]); if (s.sheet) { sig += ' sheet'; at = mid(s.b2[0]); } if (s.card) { sig += ' card'; at = [90, 120]; } } else at = [90, E.H - 60];
    const r = document.getElementById('game').getBoundingClientRect(); return { sig, at: at && [r.left + at[0] / E.W * r.width, r.top + at[1] / E.H * r.height] };
  });
  const end = Date.now() + sec * 1000, seen = {}, hits = []; let n = 0, last = '', t = 0;
  while (Date.now() < end) {
    const q = await want(); if (q.sig !== last) { last = q.sig; t = Date.now(); } const page = !/^(open|fight|lesson)/.test(q.sig);
    if (!seen[q.sig] && Date.now() - t > (page ? 1100 : 150)) { seen[q.sig] = 1; await p.screenshot({ path: path.join(out, String(n++).padStart(2, '0') + '.png') }); console.log(n - 1, q.sig); }
    if (/^lesson/.test(q.sig) && Date.now() - t < 700) { await p.waitForTimeout(16); continue; } if (q.at && (!page || seen[q.sig] && Date.now() - t > 1300)) { await p.touchscreen.tap(q.at[0], q.at[1]); hits.push(q.sig.slice(0, 6)); await p.waitForTimeout(page ? 500 : 120); } else await p.waitForTimeout(16);
  }
  const f = await p.evaluate(() => __f.sort((a, b) => a - b)); console.log('taps', hits.length, 'frames', f.length, 'ms: middle', f[f.length >> 1], 'slowest twentieth', f[f.length * 0.95 | 0]); console.log(await p.evaluate(() => { const F = RIVAL.NightGame.state().F; return JSON.stringify([F && F.room, F && F.turn, F && F.p.steps, F && F.over]); }), err.join('\n') || 'no page error'); await b.close();
})();
