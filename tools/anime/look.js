// the two bodies from many sides: node look.js out.png
const { sheet } = require('./load.js'), R = RIVAL, c = R.Cam7.create(180, 200), P = R.Fig7.pose, pics = [];
const poses = { ash: [P({}), P({ hy: 20, le: 24, L: [13, -4, 0, 0], R: [-12, 5, 0, 50], g: [6, 42, 5], el: 130, az: 10, tw: 30 })], spared: [P({ el: 90, g: [9, 28, 1] }), P({ hy: 21, L: [14, -3, 0, 0], R: [-10, 5, 0, 50], le: 18, g: [16, 26, 0], el: -5 })] };
const cams = [{ p: [10, 30, 90], t: [2, 26, 0] }, { p: [80, 34, 30], t: [0, 28, 0] }, { p: [-60, 60, -60], t: [0, 26, 0] }, { p: [45, 6, 25], t: [0, 34, 0], f: 0.7 }, { p: [22, 46, 10], t: [0, 46, 0], f: 0.9 }];
let t = Date.now(), n = 0;
for (const w of ['ash', 'spared']) for (const p of poses[w]) { const a = R.Fig7.make(w); a.set(p); for (let i = 0; i < 40; i++) a.cloth(1 / 24, () => [-60, 0, 10], 0); for (const q of cams) { c.begin(q); c.px.fill(R.Pal.R7.teal[2]); a.draw(c); c.end(R.Pal.R7.night[0]); pics.push(new Uint8Array(c.px)); n++; } }
console.log((Date.now() - t) / n, 'ms each'); sheet(process.argv[2], pics, 180, 200, 5, 2);
