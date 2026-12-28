// Dev-only: watch-hunt.html by touch at real speed on a phone-sized page: a finger that looks at his hips like a person does. node v2/tools/watch/hunt_touch.js <out dir> [stage 1..5] [seconds 120] [skill 0.92] [page=<a build of your own>]
// skill: how often he reads right; he needs 0.3 to 0.6 seconds from the first lean he can see. Prints stage by stage what his answers did, how long he waited for the next blow, how long a frame took
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [out, stage = 1, sec = 120, skill = 0.92, page] = process.argv.slice(2), b = await pw.chromium.launch(), c = await b.newContext(pw.devices['iPhone 13']), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.stack)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); fs.mkdirSync(out, { recursive: true });
  await p.goto('file://' + path.resolve(page ? page.replace(/^page=/, '') : __dirname + '/../../watch-hunt.html') + '?seed=5&stage=' + stage);
  // The finger lives in the page, so that the way from here to there costs no time: it sends real touches to the picture
  await p.evaluate(skill => {
    const R = RIVAL, W = R.Watch, KS = W.KS, L = window.__l = { frames: [], did: [], idle: [], line: [] }; let l = performance.now(), b = null, at = 0, k = null, end = l, n = 0, cardT = 0;
    const touch = (x, y) => { const cv = document.getElementById('game'), r = cv.getBoundingClientRect(), o = { pointerId: 1, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + x / R.Engine.W * r.width, clientY: r.top + y / R.Engine.H * r.height }; cv.dispatchEvent(new PointerEvent('pointerdown', o)); cv.dispatchEvent(new PointerEvent('pointerup', o)); if (window.__touched !== undefined) window.__touched++; };
    window.__touched = 0;
    (function f() {
      const t = performance.now(), n0 = R.Engine.sceneName, s = R.Scenes.hfight; if (s.eyes) L.frames.push(t - l); l = t; requestAnimationFrame(f); if (n0 !== 'hfight') { if (n0 === 'hend') L.end = true; return; }
      if (s.cardLines) { cardT = cardT || t; if (t - cardT > 1500) { touch(90, 60); cardT = 0; } return; } if (s.choosing) { L.end = true; return; }
      if (s.open && s.b && s.b !== b) { b = s.b; const see = s.def.dark || s.def.id === 'dark' ? b.plant : (b.rest ? 0.16 : 0.24) * b.s; at = see + 0.33 + Math.random() * 0.27; k = Math.random() < skill ? W.ANSWER[b.real] : KS[Math.random() * 3 | 0]; L.idle.push((t - end) / 1000); }
      if (s.open && s.b === b && !s.press && k && s.t >= at) { const y = R.Engine.H - 60, q = { S: 32, G: 90, F: 148 }[k]; touch(q, y); L.did.push([s.o.i + 1, s.press ? s.press.k === k ? 'ok' : 'other button' : 'nothing', +(s.t).toFixed(2), +b.plant.toFixed(2)]); k = null; end = t; }
    })();
  }, +skill);
  const end = Date.now() + sec * 1000; let n = 0; while (Date.now() < end && !(await p.evaluate(() => __l.end))) { await p.waitForTimeout(4000); await p.screenshot({ path: path.join(out, String(n++).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 70 }); }
  const q = await p.evaluate(() => { const L = __l, f = L.frames.sort((a, b) => a - b), id = L.idle.sort((a, b) => a - b), S = RIVAL.HuntGame.state(), t = {}; L.did.forEach(d => t[d[1]] = (t[d[1]] || 0) + 1); return { touches: t, frame: [f[f.length >> 1], f[f.length * 0.95 | 0], f[f.length - 1]], wait: [id[id.length >> 1], id[id.length * 0.9 | 0], id[id.length - 1]], log: S.log, stage: S.i + 1, hp: S.F && S.F.hp, swords: S.F && S.F.swords, end: !!L.end }; });
  console.log(JSON.stringify(q)); console.log(err.join('\n') || 'no page error'); await b.close();
})();
