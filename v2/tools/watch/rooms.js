// Dev-only: plays a room of the night where he is read from his body, on a stepped clock, and lays its pictures on one sheet. node v2/tools/watch/rooms.js <room> <out dir> [level] [every n pictures] [skill 0..1] [height] [win|lose]
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const [room, out, level = 2, every = 12, skill = 0.75, height = 780, seed = 7] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: +height } }), err = []; p.on('pageerror', e => err.push(e.stack)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(seed => { let s = seed; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    window.step = n => { while (n--) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; RIVAL.Engine.paused = false; f && f(window.__now); } }; }, +seed);
  await p.goto('file://' + path.resolve(__dirname, '../../watch-night.html') + '?seed=' + seed); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  await p.evaluate(([room, level, skill]) => {
    const R = RIVAL, G = R.NightGame; step(10); G.level = level; R.Save.data.seen.watch = true; window.__log = []; window.__end = null; G.room(room, { back(r) { window.__end = r.won ? 'WON ' + r.F.over.by : 'LOST ' + r.F.over.by; } }); step(30);
    window.bot = () => { const E = R.Engine, sc = R.Scenes.nfight, W = R.Watch; if (E.sceneName !== 'nfight') return; if (sc.cardLines) { sc.down(90, 40); sc.up(90, 40); return; } if (sc.choosing) { if (sc.choice === null) sc.key('2'); return; } if (sc.vow) { if (!sc.press) sc.key('g'); return; }
      const F = sc.F, b = F.now && F.now.w; if (!sc.open || !b || sc.press) return; if (b.__m === undefined) { b.__m = Math.random() < skill; b.__h = Math.random() < 0.45 && !b.change; const w = R.NightWatch.wants[F.room], k = W.ANSWER[b.real]; b.__late = !!w && !w(F, k).length || Math.random() < 0.1; } const at = b.__m ? b.__late ? b.swing + 0.05 : b.__h ? b.start + 0.25 : b.plant + 0.12 : b.sword + 0.35; if (sc.t > at) { const k = b.__m ? W.ANSWER[b.real] : W.ANSWER[W.ANSWER[b.real]]; sc.key(k.toLowerCase()); window.__log.push([b.real, k, +sc.t.toFixed(2)].join('')); } };
  }, [room, +level, +skill]);
  let n = 0, t = 0, last = 0; const t0 = await p.evaluate(() => __now);
  for (let i = 0; i < 1500 && !err.length; i++) {
    const e = await p.evaluate(m => { for (let j = 0; j < m; j++) { step(1); bot(); } return __end; }, +every);
    const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/jpeg', 0.9)); fs.writeFileSync(path.join(out, 'a' + String(n++).padStart(4, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); if (e && ++last > 2) break;
  }
  const cols = 14; for (let k = 0, i = 0; k < n; k += cols * 4, i++) cp.execSync(`ffmpeg -v error -y -framerate 1 -start_number ${k} -i ${out}/a%04d.jpg -vf "scale=140:-1:flags=area,tile=${cols}x4:padding=2" -frames:v 1 ${out}/sheet${i}.jpg`);
  console.log(room, 'level', level, await p.evaluate(() => { const F = RIVAL.Scenes.nfight.F; return JSON.stringify([__end, Math.round((__now - 1000) / 1000) + 's', F.turn + ' blows', F.p.hp, F.r.hp, __log.length]); }), n, 'pictures', err.slice(0, 2).join('\n') || 'no page error'); await b.close();
})();
