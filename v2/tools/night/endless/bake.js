// SHOW ME MY RIVAL 2.0 - bakes the views of the endless structure into v2/src/night/night_endless_plates.js: node v2/tools/night/endless/bake.js [name ...]  (all, or only these; g_hunt, g_duel, g_liar, g_cruel are the entrances of gates.js, 390 rows, the second color channel is the ink: 0 petrol, 1 red, 2 white, 3 black; needs a built v2/watch-night.html)
// A plate is a gray picture of tones (0 to 7, 24 steps; the game puts the brush and the ink on it), with the places of the doors and of the walk on it.
'use strict';
const fs = require('fs'), path = require('path'), pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const v2 = path.resolve(__dirname, '../../..'), out = path.join(v2, 'src/night/night_endless_plates.js'), only = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), old = {}; if (only.length && fs.existsSync(out)) Object.assign(old, JSON.parse(fs.readFileSync(out, 'utf8').match(/PLATES = (\{[\s\S]*\});/)[1]));
  async function page() { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => console.log(e.stack)); await p.goto('file://' + path.join(v2, 'watch-night.html')); await p.waitForTimeout(400); for (const f of ['march.js', 'views.js', 'gates.js']) await p.addScriptTag({ path: path.join(__dirname, f) }); return p; }
  const first = await page(), names = (only.length ? only : await first.evaluate(() => Object.keys(V).filter(k => V[k].length === 3 && !/^(smin|smax|glow)$/.test(k)).concat(['g_hunt', 'g_duel', 'g_liar', 'g_cruel']))), pages = [first].concat(await Promise.all([1, 2, 3].map(page))), todo = names.slice();
  await Promise.all(pages.map(async p => { while (todo.length) { const n = todo.shift(); old[n] = await p.evaluate(n => {
    if (n.slice(0, 2) === 'g_') {
      const k = n.slice(2), c = document.createElement('canvas'), B = GATE.bake = {}, R1 = v => Math.round(v * 10) / 10; c.width = 180; c.height = 390; const g = c.getContext('2d'); GATE[k](g); const d = g.createImageData(180, 390), I = GATE.info[k], pr = a => Br.project(GATE.o, a);
      B.F.forEach((f, i) => { let b = 0; while (f > 50) { f -= 100; b++; } d.data.set([b > 1 ? 0 : Math.round((Math.max(-0.6, Math.min(6.4, f)) + 0.6) / 0.25) * 9, b * 80, 0, 255], i * 4); }); g.putImageData(d, 0, 0);
      const w = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(f => { const e = f * (I.way.length - 1), j = Math.min(I.way.length - 2, Math.floor(e)), z = pr(I.way[j].map((v, i) => v + (I.way[j + 1][i] - v) * (e - j))); return [R1(z[0]), R1(z[1])]; });
      return { h: 390, low: I.low, src: c.toDataURL('image/png').split(',')[1], doors: [{ box: I.box, foot: [(I.box[0] + I.box[2]) / 2, I.box[3]] }], way: w };
    }
    const c = document.createElement('canvas'), h0 = n === 'well' ? 390 : 340; c.width = 180; c.height = h0; const g = c.getContext('2d'), q = V[n](180, n === 'well' ? 390 : 300, g), r = q.r, d = g.createImageData(r.w, r.h), R1 = v => Math.round(v * 10) / 10;
    for (let i = 0; i < r.F.length; i++) { const v = Math.round((Math.max(-0.6, Math.min(6.4, r.F[i])) + 0.6) / 0.25) * 9; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0);
    const P = a => { const z = Br.project(q.o, a); return [R1(z[0]), R1(z[1])]; };
    return { h: r.h, src: c.toDataURL('image/png').split(',')[1], doors: q.ds.map(e => { const t = P([e.x - e.s, e.y + (e.hh || e.s * 2), e.z]), u = P([e.x + e.s, e.y, e.z]); return { box: [t[0], t[1], u[0], u[1]], foot: P([e.x, e.y, e.z - 7]), mir: n === 'low' ? [P([0, -e.y, e.z])[1], P([0, -e.y - e.s * 2, e.z])[1]] : undefined }; }), way: q.a ? [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(f => P(q.a.map((k, i) => k + (q.J[i] - k) * f))) : [] };
  }, n); console.log(n, old[n].src.length); } }));
  const keys = Object.keys(old).sort(), o = {}; keys.forEach(k => { o[k] = old[k]; });
  fs.writeFileSync(out, '// SHOW ME MY RIVAL 2.0 - the baked views of the endless structure. Written by v2/tools/night/endless/bake.js, not by hand\n(function (R) {\n  R.PLATES = ' + JSON.stringify(o) + ';\n})(globalThis.RIVAL = globalThis.RIVAL || {});\n'); console.log((fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
