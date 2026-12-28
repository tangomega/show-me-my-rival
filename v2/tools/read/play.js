// Dev-only: "Know him" for a player who sees pictures and takes his time. The world stands still between commands.
//   node v2/tools/read/play.js <port> <dir> [page] [night seed]     then, from a shell:
//   curl localhost:<port>/start            the title's MEET HIM (lesson first)      /tap   a card or line away       /press/title-button name: go lesson slow next title
//   curl localhost:<port>/body             let him begin: waits until his body shows a blow (or something else happens)
//   curl localhost:<port>/blade            wait until the blade comes        /none  give no answer at all
//   curl localhost:<port>/S  /G  /F        answer now. Runs on until he stands before you again
// Each answer: what moment it is, the lines that were shown, and a picture strip <dir>/<n>.png (left to right in time)
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const [port, dir, page, night] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 640 } }), err = []; p.on('pageerror', e => err.push(e.stack)); fs.mkdirSync(dir, { recursive: true });
  await p.addInitScript(() => { window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; });
  await p.goto('file://' + path.resolve(page || path.join(__dirname, '../../read.html')));
  await p.evaluate(night => {
    const R = RIVAL, E = R.Engine, sc = R.Scenes.rfight; if (night) { R.Read.data().seed = +night; R.Read.data().turn = +night % 4; }
    const tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; f && f(window.__now); }; for (let i = 0; i < 20; i++) tick();
    const moment = () => E.sceneName !== 'rfight' ? 'page ' + E.sceneName : sc.card ? 'card: ' + sc.card.join(' / ') : sc.win && sc.quiet ? 'lesson, the world waits for your answer' : sc.win ? { knew: sc.close ? 'he stands too close to see his body. an answer now cuts 5' : 'he stands. an answer now cuts 5', saw: 'his body shows something. an answer now cuts 2', late: 'the blade comes. you can only turn it aside' }[sc.win] : 'running';
    window.go = (cmd) => {
      const cv = document.getElementById('game'), shots = [], lines = []; let f0 = E.sceneName === 'rfight' && sc.F ? sc.F.n : 0, card0 = sc.card, quiet = 0, last = null;
      if (cmd === 'tap') sc.taps++; else if ('SGF'.includes(cmd) && cmd.length === 1) sc.key(cmd); else if (['go', 'lesson', 'slow', 'next', 'title', 'start'].includes(cmd)) { const s = R.Scenes[E.sceneName]; if (cmd === 'start' || cmd === 'go' || cmd === 'next') s.key('OK'); else { const t = { lesson: 1, slow: 2, title: 2 }[cmd], y = E.H - 12 - 90 + t * 30 + 10; s.down(90, y); s.up(90, y); } }
      const w0 = sc.win; for (let i = 1; i < 1500; i++) {
        tick(); if (i % 9 === 0) shots.push(cv.toDataURL('image/jpeg', 0.9)); if (sc.line && sc.line !== last) lines.push(last = sc.line); if (!sc.line) last = null;
        const m = moment(); if (E.sceneName !== 'rfight') { if (++quiet > 60) break; continue; } if (sc.card) { if (sc.card !== card0 && ++quiet > 25) break; continue; }
        if (cmd === 'body') { if (sc.win !== 'knew' && sc.win !== w0 || w0 !== 'knew') { if (++quiet > 22) break; } }
        else if (cmd === 'blade') { if (sc.win === 'late') { if (++quiet > 12) break; } else if (!sc.win && i > 30) break; }
        else if (cmd === 'none') { if (sc.win === 'knew' && i > 30 && sc.F.n > f0) break; } else if (sc.win && !sc.chosen && i > 8) { if (!sc.quiet) break; if (++quiet > 30) break; }
      }
      const cut = shots.length > 9 ? shots.filter((_, i) => i % Math.ceil(shots.length / 9) === 0 || i === shots.length - 1) : shots; shots.length = 0; cut.push(cv.toDataURL('image/jpeg', 0.92));
      return { moment: moment(), lines, you: sc.view && sc.view.p, him: sc.view && sc.view.r, cut };
    };
  }, night);
  let n = 0; const q = http.createServer(async (req, res) => {
    try { const cmd = req.url.slice(1), r = await p.evaluate(c => go(c), cmd), f = path.join(dir, String(++n).padStart(3, '0')); let pics = r.cut; delete r.cut; if (cmd === 'body' || cmd === 'blade') pics = pics.slice(-2); pics.forEach((u, i) => fs.writeFileSync(f + '_' + i + '.jpg', Buffer.from(u.split(',')[1], 'base64')));
      cp.execSync(`ffmpeg -v error -y -framerate 1 -i ${f}_%d.jpg -vf "tile=${Math.min(5, pics.length)}x${Math.ceil(pics.length / 5)}:padding=4" -frames:v 1 ${f}.png`); pics.forEach((u, i) => fs.unlinkSync(f + '_' + i + '.jpg')); r.picture = f + '.png'; if (err.length) r.pageError = err.splice(0); res.end(JSON.stringify(r, null, 1) + '\n'); } catch (e) { res.end(String(e.stack) + '\n'); }
  }).listen(+port, () => console.log('ready')); process.on('SIGTERM', async () => { q.close(); await b.close(); process.exit(0); });
})();
