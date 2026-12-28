// Dev-only: a seat for a test player who sees the screen and has one finger. It keeps the page open; nothing is translated: a press is a real pointer event at a place on a 390 x 844 screen.
//   PAGE=<file> node v2/tools/night/finger.js serve <port> <out dir> [seed]
//   node v2/tools/night/finger.js <port> "tap 195 700"   |  "hold 195 700 2" (seconds)  |  "drag 200 300 100 300"  |  "wait 3"  |  look
// After every press the game runs on until it waits for you (or some seconds have passed). <out>/NNN-screen.png is the screen now, <out>/NNN-moves.png up to 12 moments on the way, left to right.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), a = process.argv.slice(2);
if (a[0] !== 'serve') { http.get({ port: +a[0], path: '/' + encodeURIComponent(a.slice(1).join(' ') || 'look') }, r => { let s = ''; r.on('data', d => { s += d; }); r.on('end', () => console.log(s)); }).on('error', e => console.log('the seat is empty: ' + e.message)); return; }
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), out = a[2], seed = a[3] || '1';
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true }); let n = 0, err = '', busy = Promise.resolve(); p.on('pageerror', e => { err += e.stack + '\n'; }); fs.mkdirSync(out, { recursive: true });
  await p.addInitScript(() => { window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; });
  await p.goto('file://' + (process.env.PAGE || path.resolve(__dirname, '../../night.html')) + '?seed=' + seed); await p.waitForTimeout(500);
  await p.evaluate(() => {
    const E = RIVAL.Engine, cv = () => document.getElementById('game'); window.shots = []; let k = 0;
    window.ev = (t, x, y) => window.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: 'touch', clientX: x, clientY: y, button: 0, cancelable: true }));
    window.tick = n => { for (let i = 0; i < n; i++) { __now += 1000 / 60; const f = __raf; __raf = null; E.paused = false; if (f) f(__now); if (++k % 15 === 0 && shots.length < 500) { const c = document.createElement('canvas'), s = cv(); c.width = 240; c.height = Math.round(240 * s.height / s.width); c.getContext('2d').drawImage(s, 0, 0, c.width, c.height); shots.push(c); } } };
    // it waits for you: a hand, a card, doors, the three deeds, a page. Everything else goes on by itself
    window.asks = () => { const m = E.sceneName, s = RIVAL.Scenes[m] || {}; if (E.trans || E.fading) return false; if (RIVAL.NightMenu.open || m === 'nlist') return true; if (m === 'title') return s.part === 'wait' ? s.w > 1.5 : s.part === 'title' && s.t > 2.6 && !s.gone; if (m === 'npath') return !s.gone && !s.from && !(s.o.far && !s.card && !s.far) && !s.dive; if (m === 'nfile') return s.t > 8; if (m === 'npage') return s.t > 1.5; if (m === 'njournal') return s.t > (s.o.apex ? 9 : 1.5); if (m === 'nmask') return !!s.ask; return !!(s.picking || s.choosing || s.cardLines); };
    window.sheet = () => { const s = shots; shots = []; if (s.length < 5) return null; const m = Math.min(12, s.length), c = document.createElement('canvas'), W = s[0].width, H = s[0].height; c.width = 6 * W; c.height = Math.ceil(m / 6) * H; const g = c.getContext('2d'); for (let i = 0; i < m; i++) g.drawImage(s[Math.floor(i * (s.length - 1) / (m - 1))], (i % 6) * W, Math.floor(i / 6) * H); return c.toDataURL('image/png'); };
  });
  const act = async s => {
    const q = s.trim().split(/\s+/), v = q.slice(1).map(Number), c = q[0]; if (c === 'tap') await p.evaluate(v => { shots = []; ev('pointerdown', v[0], v[1]); tick(4); ev('pointerup', v[0], v[1]); tick(12); }, v); else if (c === 'hold') await p.evaluate(v => { shots = []; ev('pointerdown', v[0], v[1]); tick(Math.min(10, v[2] || 1) * 60); ev('pointerup', v[0], v[1]); tick(12); }, v);
    else if (c === 'drag') await p.evaluate(v => { shots = []; ev('pointerdown', v[0], v[1]); for (let i = 1; i <= 10; i++) { ev('pointermove', v[0] + (v[2] - v[0]) * i / 10, v[1] + (v[3] - v[1]) * i / 10); tick(2); } ev('pointerup', v[2], v[3]); }, v); else if (c === 'wait') await p.evaluate(v => { shots = []; tick(Math.min(10, v[0] || 1) * 60); }, v); else if (c !== 'look') return 'say: tap X Y, hold X Y SECONDS, drag X Y X Y, wait SECONDS or look';
    let still = 0; if (c !== 'look') for (let i = 0; i < 34 && still < 2; i++) still = await p.evaluate(() => { tick(30); return asks(); }) ? still + 1 : 0;
    const id = String(++n).padStart(3, '0'), r = await p.evaluate(() => ({ u: document.getElementById('game').toDataURL(), m: sheet() })), w = (f, u) => fs.writeFileSync(path.join(out, f), Buffer.from(u.split(',')[1], 'base64')); await p.screenshot({ path: path.join(out, id + '-screen.png') }); if (r.m && c !== 'look') w(id + '-moves.png', r.m); fs.appendFileSync(path.join(out, 'log.txt'), s + '\n');
    return 'screen: ' + path.join(out, id + '-screen.png') + (r.m && c !== 'look' ? '\nhow it moved: ' + path.join(out, id + '-moves.png') : '') + (still || c === 'look' ? '' : '\n(the game is still moving by itself: wait or tap)') + (err ? '\nPAGE ERROR ' + err.slice(0, 600) : '');
  };
  http.createServer((q, s) => { busy = busy.then(() => act(decodeURIComponent(q.url.slice(1)))).catch(e => 'seat error ' + e.message).then(t => { s.end(t); }); }).listen(+a[1], '127.0.0.1', () => console.log('open'));
})();
