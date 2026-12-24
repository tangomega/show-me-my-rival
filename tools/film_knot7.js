// Dev-only: films the strings of the Wager as a contact sheet, from the real stage.
//   node tools/film_knot7.js <path> [every] [scale] [from] [to]
//   path: who opens it, then your move and his, one pair a link, and the last pair by itself: p:SF.GG.FS.GF   o: let go. OUT=<folder>
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/scene7_storm.js', 'scenes/scene7_storm_b.js', 'scenes/scene7_knot.js', 'scenes/_stage7.js']);
(async () => {
  const a = process.argv.slice(2), S = +a[2] || 2; fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 180 * S, height: 330 * S } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  const url = await p.evaluate(([seq, every, S, from, to, flip, STAGE_K, VARY]) => {
    const R = RIVAL, E = R.Engine; let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; }; let st;
    E.scene('demo', { enter() { st = R.Stage.create({ sfx() {}, getFloorY: () => E.lay.floorY, getArena: () => ({ y: E.lay.arenaY, h: E.lay.arenaH }) }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    st.setAct(6, { souls: 40, k: +(STAGE_K) || 0.55 });
    const pic = k => { const c = document.getElementById('game'), L = E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = L.arenaH * k; o.getContext('2d').drawImage(c, 0, L.arenaY * s, 180 * s, L.arenaH * s, 0, 0, o.width, o.height); return o; };
    let lab = '', done = false, k = 0, t0 = 0; const fr = [], marks = [], [op, rest] = seq.split(':');
    const c = { hit() { lab += '*'; }, fall() { lab += '!'; }, hurt() { lab += 'X'; } }, mark = n => { marks.push(n + ' ' + ((k - t0) / 60).toFixed(2) + 's'); t0 = k; };
    E.co(function* () {
      const T = st.knot; T.vary = +VARY; const L = rest.split('.'), B = { S: 'F', G: 'S', F: 'G' }, won = q => q[0] === q[1] ? null : B[q[0]] === q[1] ? 'p' : 'r', sorted = t => t.split('').sort().join(''), pairs = L.filter(q => q !== 'o');
      const kn = { p: sorted(pairs.map(q => q[0]).join('')), r: sorted(pairs.map(q => q[1]).join('')), n: 0 }; let lead = op[0] === 'p' ? 1 : -1, ah = op[0], i; while (kn.p.length < 4) { kn.p += 'S'; kn.r += 'F'; }
      c.mark = n => { lab += n; }; lab = 'open'; yield* T.open(op[0], op[1] || 'S', kn, c); mark('open');
      for (i = 0; i < 3; i++) {
        T.freeze(kn, ah); lab = 'POSE ' + i; yield 0.5; t0 = k; const q = L[i];
        if (q === 'o') { lab = 'out'; yield* (lead > 0 ? T.cutloose(c) : lead < 0 ? T.fall('p', c, true) : T.down(c)); mark('out'); break; }
        const w = won(q); lead += w === 'p' ? 1 : w === 'r' ? -1 : 0; ah = w || ah; lab = i + ' ' + q; yield* T.link(i, { pm: q[0], rm: q[1], winner: w }, ah, c); kn.p = kn.p.replace(q[0], ''); kn.r = kn.r.replace(q[1], ''); kn.n++; mark(lab);
        if (i === 2) { const z = L[3], y = won(z); lead += y === 'p' ? 1 : y === 'r' ? -1 : 0; lab = 'last ' + z; yield* T.last({ pm: z[0], rm: z[1], winner: y }, ah, c); mark('last'); lab = 'fall ' + lead; yield* (lead ? T.fall(lead > 0 ? 'r' : 'p', c) : T.both(c)); mark('fall'); }
      }
      yield 0.3; done = true;
    });
    while (!done && k < 3000) { tick(1000 / 60); if (k >= from && k <= to && (k - from) % every === 0) fr.push([pic(S), k + ' ' + lab]); k++; }
    if (!done) marks.push('NEVER ENDED');
    const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '12px monospace';
    fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#fd8'; g.fillText(l, x + 4, y + 13); });
    return [o.toDataURL('image/jpeg', 0.85), marks.join(' | '), o.width + 'x' + o.height];
  }, [a[0] || 'p:SF.GG.FS.GF', +a[1] || 8, S, +a[3] || 0, +a[4] || 1e9, !!process.env.FLIP, +process.env.K || 0, +process.env.VARY || 0]);
  const f = path.join(out, 'knot_' + (a[0] || 'p:SF.GG.FS.GF').replace(/\W/g, '') + '.jpg'); fs.writeFileSync(f, Buffer.from(url[0].split(',')[1], 'base64')); console.log(f, url[2], url[1]);
  await b.close();
})();
