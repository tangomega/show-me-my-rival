// SHOW ME MY RIVAL 2.0 - bakes what the opening needs into v2/src/night/night_opening_art.js: node v2/tools/night/opening/bake.js <folder with the room frames of rooms.js> [name ...]
// w1 to w9: the gate you walk into, from further and further away; title: the city whole, 16 tones and 16 more for red; r_<room>: a frame of the real room, r_garden: the garden of gates.js, 32 colors
'use strict';
const fs = require('fs'), path = require('path'), png = require('./png.js'), pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const [frames, ...only] = process.argv.slice(2), v2 = path.resolve(__dirname, '../../..'), out = path.join(v2, 'src/night/night_opening_art.js'), E = path.join(v2, 'tools/night/endless/');
const NEAR = [23, 28, 38, 56, 85, 130, 200, 320, 500], ROOMS = { nave: 8, bell: 8, wake: 8, kiln: 14, oath: 20, stage: 18, feast: 14, draught: 10, moon: 10, ice: 10, leak: 14, organ: 6, sleeper: 6 };
(async () => {
  const b = await pw.chromium.launch(), old = {}; if (only.length && fs.existsSync(out)) Object.assign(old, JSON.parse(fs.readFileSync(out, 'utf8').match(/OpeningArt = (\{[\s\S]*\});/)[1]));
  const all = only.length ? only : ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'title', 'r_garden'].concat(Object.keys(ROOMS).map(r => 'r_' + r)), todo = all.slice();
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage(); p.on('pageerror', e => console.log(e.stack)); await p.goto('file://' + path.join(v2, 'watch-night.html')); await p.waitForTimeout(300);
    for (const f of [E + 'march.js', 'pre.js', E + 'views.js', E + 'gates.js', 'lib.js', 'city.js']) await p.addScriptTag({ path: f[0] === '/' ? f : path.join(__dirname, f) });
    while (todo.length) {
      const n = todo.shift(); let q;
      if (n.slice(0, 2) === 'r_') {
        const garden = n === 'r_garden' && await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 180; c.height = 390; ZZ.z = 1; GATE.garden(c.getContext('2d')); return c.toDataURL('image/png'); }), dir = path.join(frames, n.slice(2)), f = garden || fs.readdirSync(dir).sort()[ROOMS[n.slice(2)]];
        q = await p.evaluate(async src => {
          const im = new Image(); await new Promise(r => { im.onload = r; im.src = src; }); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, n = {}, k = [];
          for (let i = 0; i < d.length; i += 4) { const v = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; k.push(v); n[v] = (n[v] || 0) + 1; }
          const P = Object.keys(n).map(Number).sort((a, b) => n[b] - n[a]).slice(0, 32).map(v => [v >> 16, v >> 8 & 255, v & 255]), near = {};      // the rare colors go to the nearest of the 32
          for (const v in n) { let e = 0, m = 1e9; P.forEach((q, i) => { const a = q[0] - (v >> 16), b = q[1] - (v >> 8 & 255), c = q[2] - (v & 255), l = a * a + b * b + c * c; if (l < m) { m = l; e = i; } }); near[v] = e; }
          return { h: c.height, src: k.map(v => near[v]), P };
        }, garden || 'data:image/png;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64'));
        old[n] = { h: q.h, src: png(q.src, 180, q.h, q.P) };
      } else {
        q = await p.evaluate(([n, near]) => {
          const tone = f => Math.round((Math.max(-0.6, Math.min(6.4, f)) + 0.6) / 7 * 15), R1 = v => Math.round(v * 100) / 100; ZZ.z = 1;
          window.CITY = near ? Object.assign({ hide: 1, bare: 1, gate: 1, near }, RIVAL.Opening.at(near)) : {}; const r = T.city(null, 180, 400, near ? 1 : 2); delete r.win;
          return { h: 400, src: Array.from(r.F, (f, i) => tone(f) + 16 * r.B[i]), eye: near ? undefined : r.eye.map(R1), near: near || undefined, at: near ? undefined : r.at };
        }, [n, n[0] === 'w' ? NEAR[+n[1] - 1] : 0]);
        old[n] = Object.assign(q, { src: png(q.src, 180, q.h) });
      }
      console.log(n, old[n].src.length, JSON.stringify(old[n].at || ''));
    }
  }));
  const o = {}; Object.keys(old).filter(k => all.includes(k) || only.length && !/^n\d$/.test(k)).sort().forEach(k => { o[k] = old[k]; });
  fs.writeFileSync(out, '// SHOW ME MY RIVAL 2.0 - the pictures of the opening and of the title. Written by v2/tools/night/opening/bake.js, not by hand\n(function (R) {\n  R.OpeningArt = ' + JSON.stringify(o) + ';\n})(globalThis.RIVAL = globalThis.RIVAL || {});\n'); console.log((fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
