// Dev-only: shows the three places of a room (z_deep.js): the fight standing, both at rest, and the way from one to the next. node v2/tools/watch/grounds.js <out dir> <room> [room ...] ; page: v2/watch-night.html, or PAGE=path
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const [out, ...rooms] = process.argv.slice(2), page = path.resolve(process.env.PAGE || path.join(__dirname, '../../watch-night.html'));
async function one(b, room) {
  const p = await b.newPage({ viewport: { width: 390, height: 780 } }), err = [], dir = path.join(out, room); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  p.on('pageerror', e => err.push(e.stack)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(() => { let s = 7; window.__now = 1000; window.__pn = performance.now.bind(performance); window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; window.step = n => { let w = 0; while (n--) { window.__now += 1000 / 60; const f = window.__raf, t = __pn(); window.__raf = null; RIVAL.Engine.paused = false; f && f(window.__now); w = Math.max(w, __pn() - t); } return w; }; });
  await p.goto('file://' + page + '?seed=7'); let n = 0; const list = [], shot = async () => { const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/png')), f = path.join(dir, 'a' + String(n++).padStart(2, '0') + '.png'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
  await p.evaluate(room => { const R = RIVAL, G = R.NightGame; step(10); G.level = 2; R.Save.data.seen.watch = true; G.room(room, { back() { } }); step(30); }, room);
  await p.evaluate(() => { const sc = RIVAL.Scenes.nfight; for (let i = 0; i < 900 && !(sc.open && !sc.vow); i++) { step(1); if (sc.cardLines) { sc.down(90, 40); sc.up(90, 40); } if (sc.vow && !sc.press) sc.key('g'); } });
  for (let g = 0; g < 3; g++) {
    const ms = await p.evaluate(g => { const S = RIVAL.Scenes.nfight.stage; S.o.ground = g; if (S.church) { const F = RIVAL.Scenes.nfight.F, a = F.p.steps + F.r.steps; F.r.steps = Math.round(a * [0.93, 0.5, 0.1][g]); F.p.steps = a - F.r.steps; const x = S.mid = RIVAL.NightSets.at(F); S.P.x = x - 29; S.V.x = x + 29; } RIVAL.Deep && RIVAL.Deep.finish(); step(4); RIVAL.Deep && RIVAL.Deep.finish(); const t = __pn(); step(20); return (__pn() - t) / 20; }, g); list.push(ms.toFixed(1) + 'ms'); await shot();
    await p.evaluate(() => { const S = RIVAL.Scenes.nfight.stage; RIVAL.Scenes.nfight.wide = 1; S.kit.cam.zf = 1; S.kit.cam.hold = S.mid; step(45); }); await shot(); await p.evaluate(() => { const S = RIVAL.Scenes.nfight.stage; RIVAL.Scenes.nfight.wide = 0; S.kit.cam.zf = 0; S.kit.cam.hold = null; step(20); });
  }
  cp.execSync(`ffmpeg -v error -y -framerate 1 -i ${dir}/a%02d.png -vf "scale=360:-1:flags=neighbor,tile=6x1:padding=3" -frames:v 1 -q:v 3 ${out}/${room}.jpg`); console.log(room, list.join(' '), err.slice(0, 2).join('\n') || 'no page error'); await p.close();
}
(async () => { const b = await pw.chromium.launch(); await Promise.all(rooms.map(r => one(b, r).catch(e => console.log(r, String(e).slice(0, 600))))); await b.close(); })();
