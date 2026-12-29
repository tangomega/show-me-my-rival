// Dev-only: a seat for a test player who cannot hold a phone. The fight stands still until the player says what to press; every answer is a sheet of what was on the screen since then.
// node v2/tools/liar/seat.js page=<watch-night.html> out=/tmp/seat port=8123 [room=1] [seed=7] [every=5]      then:  curl 'localhost:8123/look'      /press/1 /press/2 /press/3 (the button at that place, from the left)      /wait (touch nothing)      /tap
//   The clock stops in every blow at the moment his body has said all it will say. /wait lets the blow come down.
'use strict';
const cp = require('child_process'), fs = require('fs'), path = require('path'), http = require('http'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright');
const o = { page: '', out: '/tmp/seat', port: 8123, room: 1, seed: 7, every: 5 }; for (const a of process.argv.slice(2)) { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); }
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 780 } }), err = []; p.on('pageerror', e => err.push(e.stack)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(seed => { let s = seed; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, +o.seed);
  await p.goto('file://' + path.resolve(o.page) + '?seed=' + o.seed + '&liar=' + o.room); await p.waitForTimeout(200); fs.mkdirSync(o.out, { recursive: true }); let turn = 0, stopped = null;
  const step = n => p.evaluate(n => { const R = RIVAL, sc = R.Scenes.lwatch; let id = null; while (n--) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; R.Engine.paused = false; f && f(window.__now); if (R.Engine.sceneName !== 'lwatch') { if (window.IN) return 'over'; continue; } window.IN = 1;
    const b = sc.b; if (sc.choosing) return 'choose'; if (sc.offer && sc.open && !sc.press) return 'offer'; if (!sc.open || sc.press || !b || !sc.eyes) continue; if (b.yours) { if (sc.shown === null) return 'show' + sc.F.turn; if (sc.q && sc.t > sc.q.at + 0.45) return 'throw' + sc.F.turn; continue; } if (b.seat !== 1 && sc.t > b.know + 0.12 * b.s) { b.id = window.SEAT = (window.SEAT || 0) + 1; b.seat = 1; } if (b.seat && !b.waited) return 'blow' + b.id; } return null; }, n);
  async function run() {
    const dir = path.join(o.out, 't' + String(++turn).padStart(3, '0')); fs.mkdirSync(dir, { recursive: true }); let n = 0, s = null; while (n < 260) { s = await step(+o.every); const u = await p.evaluate(() => document.getElementById('game').toDataURL('image/jpeg', 0.92)); fs.writeFileSync(path.join(dir, 'a' + String(n++).padStart(4, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); if (s && s !== stopped) break; if (s === 'over') break; }
    stopped = s; const sheets = []; for (let i = 0; i < n; i += 24) { const f = `${dir}/sheet${i / 24}.jpg`; cp.execSync(`ffmpeg -v error -y -framerate 1 -start_number ${i} -i ${dir}/a%04d.jpg -vf "scale=196:-1:flags=area,tile=8x3:padding=2" -frames:v 1 ${f}`); sheets.push(f); }
    const last = path.join(o.out, 't' + String(turn).padStart(3, '0') + '_now.jpg'); fs.renameSync(`${dir}/a${String(n - 1).padStart(4, '0')}.jpg`, last); fs.readdirSync(dir).filter(f => f[0] === 'a').forEach(f => fs.unlinkSync(path.join(dir, f)));
    return { stands: { of: 'he offers something', ch: 'three rows to choose from', sh: 'your turn', th: 'your turn again', bl: 'he strikes', ov: 'the fight is over' }[(s || '').slice(0, 2)] || 'nothing asked of you', what_happened: sheets, one_picture_is: (+o.every / 60).toFixed(3) + ' s', now: last, errors: err.splice(0) };
  }
  http.createServer(async (q, r) => {
    const [, w, n] = q.url.split('/'); if (w === 'press') { stopped = null; await p.evaluate(i => { const sc = RIVAL.Scenes.lwatch, x = RIVAL.LiarWatch.ui; if (sc.choosing) { sc.key('sgf'[i]); return; } const c = x.rects()[i]; sc.down(c.x + 20, c.y + 20); }, n - 1); }
    else if (w === 'wait') { await p.evaluate(() => { const b = RIVAL.Scenes.lwatch.b; if (b) b.waited = 1; }); stopped = null; } else if (w === 'tap') await p.evaluate(() => { RIVAL.Scenes.lwatch.taps++; });
    r.end(JSON.stringify(await run(), null, 1) + '\n');
  }).listen(+o.port, '127.0.0.1', () => console.log('ready'));
})();
