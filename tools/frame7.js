// Dev-only: does the camera of the seventh fight keep the heads in the picture? Plays phrases on the real stage, with a canvas that paints nothing.
//   node tools/frame7.js [acts=1,2,...,10] [phrases per cell=3] [list]     list: the worst phrases, one a line
//   Each act: every cell, light and heavy, then the set pieces (posture, stagger, deathblows).   TALL=306 the height of the phone in game pixels (330)
//   PART=1/3 only the first third of the acts.   SRC=<folder> another copy of src (before / after)
// A head is out when its middle has left the picture, cropped when any of the 7 units round it has; no air above: fewer than 6 units over the hood. The shake is counted as it is shown.
// Not counted: the drawn impact pictures (they are no camera), a body that is hidden or sunk, or one the scene has let go of (cam.hold, a.free, st.rise).
'use strict';
const fs = require('fs'), path = require('path'), src = path.resolve(process.env.SRC || path.join(__dirname, '..', 'src'));
let acts = (process.argv[2] || '1,2,3,4,5,6,7,8,9,10').split(',').map(Number), per = +process.argv[3] || 3, list = process.argv[4] === 'list';
if (process.env.PART) { const [i, n] = process.env.PART.split('/').map(Number); acts = acts.filter((a, k) => k % n === i - 1); }
if (acts.length > 1 && !process.env.CHILD) {                      // one process an act, four at a time
  const cp = require('child_process'), t0 = Date.now(), all = [], q = acts.slice(); let run = 0;
  const next = () => { if (!q.length) { if (!run) total(all, t0); return; } const a = q.shift(); run++; let o = ''; const c = cp.spawn(process.execPath, [__filename, a, per, list ? 'list' : ''], { env: Object.assign({}, process.env, { CHILD: 1, PART: '' }) });
    c.stdout.on('data', d => o += d); c.stderr.on('data', d => process.stderr.write(d)); c.on('close', () => { run--; o.split('\n').forEach(l => { if (l[0] === '{') all.push(JSON.parse(l)); else if (l) console.log(l); }); next(); }); };
  for (let i = 0; i < 4; i++) next();
} else play(acts[0]);
function pc(a, b) { return (100 * a / Math.max(1, b)).toFixed(1).padStart(5) + '%'; }
function row(n, r) { console.log(String(n).padEnd(6) + String(r.n).padStart(6) + ' frames   head out ' + pc(r.out, r.n) + '   cropped ' + pc(r.crop, r.n) + '   no air above ' + pc(r.tight, r.n) + '   feet out ' + pc(r.feet, r.n) + '   blow out ' + pc(r.hit, r.hn) + '   longest out ' + (r.long / 60).toFixed(2) + ' s   size steps ' + (r.steps / r.n * 60).toFixed(2) + ' /s, back at once ' + r.flut); }
function total(all, t0) { const T = { n: 0, out: 0, crop: 0, tight: 0, feet: 0, hit: 0, hn: 0, long: 0, steps: 0, flut: 0 }; all.sort((a, b) => a.act - b.act); all.forEach(r => { row('act ' + r.act, r); for (const k in T) T[k] = k === 'long' ? Math.max(T.long, r.long) : T[k] + r[k]; }); row('ALL', T); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s'); }

function play(act) {
  let seed = 7 + act; Math.random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const no = () => {}, G = globalThis;
  function ctx(cv) { const o = { canvas: cv, getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), measureText: () => ({ width: 5 }) }; o.createImageData = (w, h) => o.getImageData(0, 0, w, h); o.createLinearGradient = o.createRadialGradient = o.createPattern = () => ({ addColorStop: no }); return new Proxy(o, { get: (t, k) => k in t ? t[k] : no, set: (t, k, v) => { t[k] = v; return true; } }); }
  function canvas() { const c = { width: 1, height: 1, style: {}, addEventListener: no, getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 2 * (+process.env.TALL || 330) }), appendChild: no, removeChild: no, setAttribute: no, remove: no, offsetHeight: 0, offsetWidth: 0, toDataURL: () => '' }; let g; c.getContext = k => /gl/.test(k) ? null : g || (g = ctx(c)); return c; }
  let raf = null, now = 1000; const set = (k, v) => Object.defineProperty(G, k, { value: v, writable: true, configurable: true });
  set('window', G); set('innerWidth', 360); set('innerHeight', 2 * (+process.env.TALL || 330)); set('devicePixelRatio', 1); set('addEventListener', no); set('ImageData', class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } });
  set('document', { createElement: canvas, addEventListener: no, visibilityState: 'visible', documentElement: { style: {} }, body: canvas(), getElementById: () => null, fonts: null }); set('navigator', { userAgent: '' }); set('localStorage', { getItem: () => null, setItem: no, removeItem: no });
  set('requestAnimationFrame', f => { raf = f; return 1; }); set('getComputedStyle', () => ({ getPropertyValue: () => '0' })); set('matchMedia', () => ({ matches: false, addEventListener: no, addListener: no }));
  set('performance', { now: () => now });
  const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1)).filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/_stage7.js']);
  for (const f of order) if (fs.existsSync(path.join(src, f))) require(path.join(src, f));
  const R = G.RIVAL, E = R.Engine; let st; const V0 = {};
  E.scene('demo', { enter() { st = R.Stage.create({ sfx: no, getFloorY: () => E.lay.floorY, getArena: () => ({ y: E.lay.arenaY, h: E.lay.arenaH }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
  E.init(canvas()); E.start(); E.go('demo', null, 0);
  const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
  const BEATS = { S: 'F', G: 'S', F: 'G' }, mk = (pm, rm) => { const w = pm === rm ? null : BEATS[pm] === rm ? 'p' : 'r', d = { S: 3, G: 2, F: 2 }[w === 'p' ? pm : rm]; return { pm, rm, clash: !w, winner: w, dmgP: w === 'r' ? d : 0, dmgR: w === 'p' ? d : 0, guardBreak: w && (w === 'p' ? pm : rm) === 'F' ? (w === 'p' ? 'r' : 'p') : null, over: null, events: [] }; };
  st.setAct(act, { souls: 40 }); st.setWheel({ spokes: 'SGSFBG'.split(''), i: 0 }); for (let i = 0; i < 60; i++) tick(16);
  const T = { act, n: 0, out: 0, crop: 0, tight: 0, feet: 0, hit: 0, hn: 0, long: 0, steps: 0, flut: 0 }, each = []; let run = 0, sw = 0, dir = 0, at = 0, tm = 0;
  function look(o, blow) {
    const v = R.Lens7.state(), O = R.Lens7.over; tm++; if (R.Lens7.look.whole || O && O.cover) return;
    if (sw && v.sw !== sw) { T.steps++; const d = v.sw > sw ? 1 : -1; if (dir && d !== dir && tm - at < 9) T.flut++; dir = d; at = tm; } sw = v.sw;
    let out = 0, crop = 0, tight = 0, feet = 0, low = -999; const lx = v.sx + st.camX(), ly = v.sy - st.camF(), hold = st.cam.hold !== null;
    for (const a of [st.p, st.r]) {
      if (a.hidden || a.sink || a.off || a.eyeX === undefined || a.y > 0) continue; const x = a.x + (a.flip ? -1 : 1) * (a.eyeX - 4) - lx, y = a.y - a.eyeY + 1 - ly;
      if (!(a.free || hold && (x < 0 || x > v.sw))) { if (x < 0 || y < 0 || x > v.sw || y > v.sh) out = 1; if (x < 7 || y < 7 || x > v.sw - 7 || y > v.sh - 7) crop = 1; if (y < 12.5) tight = 1; } low = Math.max(low, a.y);
    }
    if (low > -999 && low - ly > v.sh + 1) feet = 1;
    T.n++; T.out += out; T.crop += crop; T.tight += tight; T.feet += feet; o.n++; o.out += out; o.crop += crop; run = out ? run + 1 : 0; if (run > T.long) T.long = run;
    if (blow && !hold && !st.p.hidden && !st.r.hidden) { T.hn++; const x = (st.p.x + st.r.x) / 2 - lx, y = (st.p.y + st.r.y) / 2 - 26 - ly; if (x < 0 || y < 0 || x > v.sw || y > v.sh) T.hit++; }
  }
  // the camera's place, from what the stage last handed to the lens: the world's column at the left edge of the layers, and the row of the floor
  st.camX = () => R.Lens7.look.camX; st.camF = () => R.Lens7.look.fogY;
  const jobs = [];
  for (const cell of ['SS', 'SG', 'SF', 'GS', 'GG', 'GF', 'FS', 'FG', 'FF']) for (let i = 0; i < per; i++) jobs.push([null, h => (function* () { yield* st.tell(cell[1], {}); yield 0.1; yield* st.exchange(mk(cell[0], cell[1]), { pm: cell[0], rm: cell[1], act, heavy: i % 3 === 2, hit: h }); yield 0.1; })()]);
  for (const s of ['p', 'r']) jobs.push(['posture ' + s, () => st.posture(s)], ['stagger ' + s, () => st.stagger(s)]);
  for (const m of 'SGF') jobs.push(['finish ' + m, () => (function* () { yield* st.finisher(m, act, false); st.setAct(act, { souls: 40 }); st.p.x = 60; st.r.x = 120; yield 0.3; })()]);
  for (const [name, job] of jobs) {
    const o = { n: 0, out: 0, crop: 0 }; let done = false, blow = 0, k = 0;
    E.co(function* () { yield* job(() => { blow = 6; }); done = true; });
    while (!done && k++ < 900) { tick(1000 / 60); look(o, blow-- > 0); } o.id = name || st.last; each.push(o);
  }
  if (process.env.CHILD) { if (list) each.sort((a, b) => b.out + b.crop / 9 - a.out - a.crop / 9).slice(0, 4).forEach(o => { if (o.crop) console.log('  act ' + act + ' ' + o.id.padEnd(14) + ' out ' + pc(o.out, o.n) + ' cropped ' + pc(o.crop, o.n)); }); console.log(JSON.stringify(T)); }
  else { each.sort((a, b) => b.out - a.out || b.crop - a.crop).forEach(o => console.log('  ' + o.id.padEnd(14) + ' out ' + pc(o.out, o.n) + '   cropped ' + pc(o.crop, o.n))); row('act ' + act, T); }
  process.exit(0);
}
