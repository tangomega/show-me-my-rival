// SHOW ME MY RIVAL 2.0 - bakes the views of the endless structure into v2/src/night/night_endless_plates.js: node v2/tools/night/endless/bake.js [name ...]  (all, or only these; g_hunt, g_duel, g_liar, g_cruel are the entrances of gates.js, 390 rows, 16 more for every ink: petrol, red, white, black; e1 to e7 and i0 to i6 are the way in, enter.js; needs a built v2/watch-night.html)
// A plate is a gray picture of tones (16 steps from -0.6 to 6.4; the game puts the brush and the ink on it), with the places of the doors and of the walk on it.
'use strict';
const fs = require('fs'), path = require('path'), pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const v2 = path.resolve(__dirname, '../../..'), out = path.join(v2, 'src/night/night_endless_plates.js'), only = process.argv.slice(2);
// the smallest gray picture: 4 bits a dot (the browser gives back 17 times the tone), 8 where there is more than one ink; the best of the simple filters
const zlib = require('zlib'), CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function png(d, h) {
  const deep = d.some(v => v > 15), bpl = deep ? 180 : 90, row = j => { const o = Buffer.alloc(bpl); for (let i = 0; i < 180; i++) if (deep) o[i] = d[j * 180 + i]; else o[i >> 1] |= d[j * 180 + i] << (i & 1 ? 0 : 4); return o; };
  let best = null; for (const f of [0, 1, 2, 4]) { const l = []; let up = Buffer.alloc(bpl); for (let j = 0; j < h; j++) { const r = row(j), o = Buffer.alloc(bpl + 1); o[0] = f; for (let i = 0; i < bpl; i++) { const a = i ? r[i - 1] : 0, b = up[i], c = i ? up[i - 1] : 0, q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); o[i + 1] = r[i] - (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : pa <= pb && pa <= pc ? a : pb <= pc ? b : c); } l.push(o); up = r; } for (const strategy of [0, 1, 2]) { const z = zlib.deflateSync(Buffer.concat(l), { level: 9, memLevel: 9, strategy }); if (!best || z.length < best.length) best = z; } }
  const chunk = (t, b) => { const x = Buffer.concat([Buffer.from(t), b]), o = Buffer.alloc(b.length + 12); let c = 0xffffffff; for (const v of x) c = CRC[(c ^ v) & 255] ^ (c >>> 8); o.writeUInt32BE(b.length, 0); x.copy(o, 4); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 8); return o; }, H = Buffer.alloc(13); H.writeUInt32BE(180, 0); H.writeUInt32BE(h, 4); H[8] = deep ? 8 : 4;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('IDAT', best), chunk('IEND', Buffer.alloc(0))]).toString('base64');
}
(async () => {
  const b = await pw.chromium.launch(), old = {}; if (only.length && fs.existsSync(out)) Object.assign(old, JSON.parse(fs.readFileSync(out, 'utf8').match(/PLATES = (\{[\s\S]*\});/)[1]));
  async function page() { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => console.log(e.stack)); await p.goto('file://' + path.join(v2, 'watch-night.html')); await p.waitForTimeout(400); for (const f of ['march.js', 'views.js', 'gates.js', 'enter.js']) await p.addScriptTag({ path: path.join(__dirname, f) }); return p; }
  const first = await page(), names = (only.length ? only : await first.evaluate(() => Object.keys(V).filter(k => V[k].length === 3 && !/^(smin|smax|glow)$/.test(k)).concat(['g_hunt', 'g_duel', 'g_liar', 'g_cruel', 'e1', 'e2', 'e4', 'e5', 'e6', 'e7', 'i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6']))), pages = [first].concat(await Promise.all([1, 2, 3].map(page))), todo = names.slice();
  await Promise.all(pages.map(async p => { while (todo.length) { const n = todo.shift(); old[n] = await p.evaluate(n => {
    const tone = f => Math.round((Math.max(-0.6, Math.min(6.4, f)) + 0.6) / 7 * 15);
    if (/^[ei]\d$/.test(n)) {
      const B = ENTERBAKE(n), d = Array.from(B.F, tone);
      return { h: 390, low: 390, src: d, doors: [], way: [], door: B.door, me: B.me, D: B.D };
    }
    if (n.slice(0, 2) === 'g_') {
      const k = n.slice(2), c = document.createElement('canvas'), B = GATE.bake = {}, R1 = v => Math.round(v * 10) / 10; c.width = 180; c.height = 390; const g = c.getContext('2d'); GATE[k](g); const d = [], I = GATE.info[k], pr = a => Br.project(GATE.o, a);
      B.F.forEach((f, i) => { let b = 0; while (f > 50) { f -= 100; b++; } d[i] = (b > 1 ? 0 : tone(f)) + 16 * b; });
      const w = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(f => { const e = f * (I.way.length - 1), j = Math.min(I.way.length - 2, Math.floor(e)), z = pr(I.way[j].map((v, i) => v + (I.way[j + 1][i] - v) * (e - j))); return [R1(z[0]), R1(z[1])]; });
      return { h: 390, low: I.low, src: d, doors: [{ box: I.box, foot: [(I.box[0] + I.box[2]) / 2, I.box[3]] }], way: w };
    }
    const c = document.createElement('canvas'), h0 = n === 'well' ? 390 : 340; c.width = 180; c.height = h0; const g = c.getContext('2d'), q = V[n](180, n === 'well' ? 390 : 300, g), r = q.r, d = Array.from(r.F, tone), R1 = v => Math.round(v * 10) / 10;
    const P = a => { const z = Br.project(q.o, a); return [R1(z[0]), R1(z[1])]; };
    return { h: r.h, src: d, doors: q.ds.map(e => { const t = P([e.x - e.s, e.y + (e.hh || e.s * 2), e.z]), u = P([e.x + e.s, e.y, e.z]); return { box: [t[0], t[1], u[0], u[1]], foot: P([e.x, e.y, e.z - 7]), mir: n === 'low' ? [P([0, -e.y, e.z])[1], P([0, -e.y - e.s * 2, e.z])[1]] : undefined }; }), way: q.a ? [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(f => P(q.a.map((k, i) => k + (q.J[i] - k) * f))) : [] };
  }, n); old[n].src = png(old[n].src, old[n].h); console.log(n, old[n].src.length); } }));
  const keys = Object.keys(old).sort(), o = {}; keys.forEach(k => { o[k] = old[k]; });
  fs.writeFileSync(out, '// SHOW ME MY RIVAL 2.0 - the baked views of the endless structure. Written by v2/tools/night/endless/bake.js, not by hand\n(function (R) {\n  R.PLATES = ' + JSON.stringify(o) + ';\n})(globalThis.RIVAL = globalThis.RIVAL || {});\n'); console.log((fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
