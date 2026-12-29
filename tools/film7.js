// Dev-only: films the seventh fight as a phone shows it, light and all, by stepping the real engine and stage in a browser.
//   node tools/film7.js stills [acts]              one 720 px wide still of each movement -> tools/out/film7/still_<act>.png
//   node tools/film7.js strip <act> <cells> [every] [scale]   frames of real exchanges as a contact sheet; cells like SF,SS,GS (player, Rival), tells included
//   node tools/film7.js key <act> [option]        the one picture staged by tools/key7_<act>.js (st, tick, R, opt), 1080 px wide
//   node tools/film7.js scene <id> [every] [scale]  a long scene as a contact sheet (no id: their names)
//   node tools/film7.js scenereel <id>            a long scene as numbered pictures, 30 a second
//   node tools/film7.js reel <act> <cells> [karma as json|json] [end: v:clip:seconds,w:seconds]   a film at 30 pictures a second, as numbered files
//   node tools/film7.js bench <act> [cells]        milliseconds a frame while they fight. SLOW=4 slows the processor like a phone's; PLAIN=1 leaves the chip's part out (it is painted by the processor here)
//   node tools/film7.js thing <id> [act] [who r]  the act of one thing of the rooms (src/art/things7art.js) as a contact sheet, and half a second of what stays. MORE=S the 4th argument (false: a lie), SWAP=1 the other way round, DIST=72, EVERY=4, SCALE=2
//   node tools/film7.js things                 the small pictures of all nine: 1, 2 and 6 times, on a button and on a dark bar
//   PLAIN=1 no WebGL.  WHO=<body id> puts that body in the Rival's place.  SPOKES=SGSFBG the wheel.  TALL=390 the whole phone screen.
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'film7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.filter(f => /^(core|art|gfx)\//.test(f)).concat(['scenes/_stage7.js', 'scenes/soul7_merciful.js', 'scenes/soul7_deceitful.js', 'scenes/_meet9.js']).filter(f => f !== 'game/scenes7.js');
if (/^scene/.test(process.argv[2])) FILES.splice(FILES.indexOf('scenes/_stage7.js'), 0, 'game/scenes7.js', ...fs.readdirSync(path.join(root, 'src/scenes')).filter(f => /^scene7_/.test(f)).sort().map(f => 'scenes/' + f));
(async () => {
  const [cmd, ...a] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), S = cmd === 'strip' ? (+a[3] || 2) : 4;
  const p = await b.newPage({ viewport: { width: 180 * S, height: Math.max(330, +process.env.TALL || 0) * S } });
  p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text()); });
  await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
  for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
  await p.evaluate(t => { window.TALL = t; }, +process.env.TALL || 0);
  await p.evaluate(([plain, who, spokes, GRID]) => {
    const R = RIVAL, E = R.Engine; R.Lens7.plain = plain; if (R.Lens7.grid && GRID) R.Lens7.grid(GRID); let raf = null, now = 1000; window.requestAnimationFrame = f => { raf = f; return 1; };
    E.scene('demo', { enter() { window.st = R.Stage.create({ sfx() {}, getFloorY: () => window.TALL ? TALL - 100 : E.lay.floorY, getArena: () => window.TALL ? { y: 0, h: TALL } : { y: E.lay.arenaY, h: E.lay.arenaH } }); }, update(dt) { st.update(dt); }, draw(g) { st.draw(g); } });
    E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
    window.tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
    
    window.act = n => { st.setAct(n, { souls: 40, who: who || undefined }); st.setWheel({ spokes: spokes.split(''), i: 0 }); for (let i = 0; i < 90; i++) tick(16); };
    const BEATS = { S: 'F', G: 'S', F: 'G' };
    window.mk = (pm, rm) => { const w = pm === rm ? null : BEATS[pm] === rm ? 'p' : 'r', d = { S: 3, G: 2, F: 2 }[w === 'p' ? pm : rm]; return { pm, rm, clash: !w, winner: w, dmgP: w === 'r' ? d : 0, dmgR: w === 'p' ? d : 0, guardBreak: w && (w === 'p' ? pm : rm) === 'F' ? (w === 'p' ? 'r' : 'p') : null, over: null, events: [] }; };
    window.pic = (k, f) => { const c = document.getElementById('game'), L = window.TALL ? { arenaY: 0, arenaH: TALL } : E.lay, s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = L.arenaH * k; o.getContext('2d').drawImage(c, 0, L.arenaY * s, c.width, L.arenaH * s, 0, 0, o.width, o.height); return f ? o.toDataURL('image/jpeg', 0.92) : o; };
  }, [!!process.env.PLAIN, process.env.WHO || '', process.env.SPOKES || 'SGSFBG', +process.env.GRID || 0]);
  const save = (n, d) => { const f = path.join(out, n + (/^data:image\/png/.test(d) ? '.png' : '.jpg')); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(f); };
  if (cmd === 'stills') for (const n of (/,/.test(a[0]) || +a[0] === 10 ? a[0].split(',') : a[0] || '1234567')) save('still_' + n, await p.evaluate(n => { act(+n); return pic(4, 1); }, n));
  else if (cmd === 'key') { const f = fs.readFileSync(path.join(__dirname, 'key7_' + a[0] + '.js'), 'utf8'); save('key_' + a[0] + (a[1] || ''), await p.evaluate(([n, f, o]) => { act(+n); new Function('st', 'tick', 'R', 'opt', f)(st, tick, RIVAL, o); return pic(6, 1); }, [a[0], f, a[1] || ''])); }
  else if (cmd === 'strip') save('strip_' + a[0], await p.evaluate(([n, cells, every, S]) => {
    act(+n); const E = RIVAL.Engine, fr = []; let k = 0, lab = '', done = false;
    E.co(function* () { for (const c of cells.split(',')) { lab = c + ' tell'; yield* st.tell(c[1], {}); yield 0.25; lab = c; yield* st.exchange(mk(c[0], c[1]), { pm: c[0], rm: c[1], act: +n, hit() { lab = c + ' HIT'; } }); yield 0.1; } done = true; });
    while (!done && k < 1500) { tick(1000 / 60); if (k++ % every === 0) fr.push([pic(S), lab]); }
    const cols = Math.max(2, Math.floor(1500 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.fillStyle = '#f0f'; g.fillRect(0, 0, o.width, o.height); g.font = '12px monospace';
    fr.forEach(([c, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(c, x, y); g.fillStyle = '#fd8'; g.fillText(i * every + ' ' + l, x + 4, y + 13); }); return o.toDataURL('image/jpeg', 0.9);
  }, [a[0], a[1] || 'SF,SS,GS', +a[2] || 4, S]));
  else if (cmd === 'scene') {                                    // one long scene (R.Scenes7) as a contact sheet. LOSE=1: he wins it. TALL=390 as in the game
    const r = await p.evaluate(([id, every, S, lose]) => {
      const q = RIVAL.Scenes7.all().filter(z => z.id === id)[0]; if (!q) return RIVAL.Scenes7.all().map(z => z.id).join(' ');
      const n = +q.acts[0], c = q.cell, beat = { S: 'F', G: 'S', F: 'G' }, pm = c.length > 1 ? c[0] : lose ? beat[c] : c, rm = c.length > 1 ? c[1] : lose ? c : beat[c], fr = []; act(n); let done = false, k = 0;
      RIVAL.Engine.co(function* () { yield* st.exchange(mk(pm, rm), { pm, rm, act: n, scene: q, hit() {} }); yield 0.4; done = true; });
      while (!done && k < 1100) { tick(1000 / 60); if (k++ % every === 0) fr.push(pic(S)); }
      const cols = Math.floor(1900 / (180 * S)), w = fr[0].width, h = fr[0].height, o = document.createElement('canvas'), g = o.getContext('2d'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); g.font = '11px monospace';
      fr.forEach((f, i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(f, x, y); g.fillStyle = '#fd8'; g.fillText(i * every, x + 4, y + 13); }); return o.toDataURL('image/jpeg', 0.9);
    }, [a[0], +a[1] || 8, +a[2] || 1, !!process.env.LOSE]); if (/^data/.test(r)) save('scene_' + a[0] + (process.env.LOSE ? '_lose' : ''), r); else console.log(r);
  }
  else if (cmd === 'scenereel') {                                // the same as a film: numbered pictures, 30 a second
    const dir = path.join(out, 'reel_' + a[0]); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    await p.evaluate(([id, lose]) => {
      const q = RIVAL.Scenes7.all().filter(z => z.id === id)[0], n = +q.acts[0], c = q.cell, beat = { S: 'F', G: 'S', F: 'G' }, pm = c.length > 1 ? c[0] : lose ? beat[c] : c, rm = c.length > 1 ? c[1] : lose ? c : beat[c]; act(n); st.setWheel(null); window.over = false;
      RIVAL.Engine.co(function* () { yield 0.4; yield* st.exchange(mk(pm, rm), { pm, rm, act: n, scene: q, hit() {} }); yield 0.5; window.over = true; });
    }, [a[0], !!process.env.LOSE]);
    for (let f = 0, done = false; !done && f < 600;) {
      const r = await p.evaluate(() => { const o = []; for (let i = 0; i < 12 && !over; i++) { tick(1000 / 60); tick(1000 / 60); o.push(pic(4, 1)); } return [o, over]; });
      for (const d of r[0]) fs.writeFileSync(path.join(dir, String(f++).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); done = r[1];
    } console.log(dir, fs.readdirSync(dir).length);
  }
  else if (cmd === 'reel') {                                     // a silent film: frames as numbered pictures, for ffmpeg
    const dir = path.join(out, 'reel_' + a[0]); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    await p.evaluate(([n, cells, karma, end]) => {
      act(+n); const E = RIVAL.Engine, K = karma ? karma.split('|') : [], P = st.p, V = st.r; let i = 0; window.over = false; if (+n > 7) st.setWheel(null);
      const set = k => { if (!K.length) return; const o = JSON.parse(K[Math.min(k, K.length - 1)]); if (o.k !== undefined) st.opts.k = o.k; st.opts.karma = o; };
      set(0); E.co(function* () { yield 0.5; for (const c of cells.split(',')) { set(i++); yield* st.tell(c[1], {}); yield 0.45; yield* st.exchange(mk(c[0], c[1]), { pm: c[0], rm: c[1], act: +n, hit() {} }); }
        yield 0.3; set(i); for (const q of end ? end.split(',') : []) { const [w, name, t] = q.split(':'), b = w === 'p' ? P : V; if (w === 'w') { yield +name; continue; } st.act_ ? st.act_(b, name) : (d => { b.anim = b.clip = name; b.def = d; b.f0 = 0; b.f1 = d.n - 1; b.seg = 0; b.pre = 0; b.t = 0; b.stance = null; })(RIVAL.Art.anim(b.who, name)); if (t) yield +t; }
        yield 0.5; window.over = true; });
    }, [a[0], a[1], a[2] || '', a[3] || '']);
    for (let f = 0, done = false; !done && f < 900;) {
      const r = await p.evaluate(() => { const o = []; for (let i = 0; i < 12 && !over; i++) { tick(1000 / 60); tick(1000 / 60); o.push(pic(4, 1)); } return [o, over]; });
      for (const d of r[0]) fs.writeFileSync(path.join(dir, String(f++).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); done = r[1];
    } console.log(dir, fs.readdirSync(dir).length);
  }
  else if (cmd === 'thing') save(['thing', a[0], a[1] || 1, a[2] || 'p', process.env.TALL ? 't' : 's', process.env.SWAP ? 'x' : ''].join('_') + (process.env.MORE || ''), await p.evaluate(([id, n, who, more, swap, dist, every, S]) => {
    act(+n); const R = RIVAL, P = st.p, V = st.r, b = who === 'r' ? V : P, f = b === P ? V : P, fr = [], s = swap ? -1 : 1; let done = false, k = 0, t = 0, worst = 0, sec = 0;
    P.x = P.px = 90 - s * dist / 2; V.x = V.px = 90 + s * dist / 2; P.flip = s < 0; V.flip = s > 0; for (let i = 0; i < 40; i++) tick(1000 / 60); const was = [st.cam.hold, st.cam.zf, st.cam.fast, R.Engine.timeScale, st.busy].join();
    R.Engine.co(function* () { if (id === 'eye' || id === 'reflection') { yield* st.tell('G', {}); yield 0.5; } t = R.Engine.time; yield* R.ThingArt[id](st, b, f, more === 'false' ? false : more || (id === 'eye' ? true : undefined)); sec = R.Engine.time - t; if (was !== [st.cam.hold, st.cam.zf, st.cam.fast, R.Engine.timeScale, st.busy].join()) console.warn('not as found'); t = -1; yield 0.3; R.ThingArt.off(st, id, b); yield 0.5; done = true; });
    while (!done && k < 600) { const q = performance.now(); tick(1000 / 60); worst = Math.max(worst, performance.now() - q); if (t && k++ % every === 0) fr.push([pic(S), t < 0 ? 'after' : (R.Engine.time - t).toFixed(2)]); }
    const cols = Math.floor(1900 / (180 * S)), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'), g = o.getContext('2d'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); g.font = '11px monospace';
    fr.forEach(([c, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(c, x, y); g.fillStyle = '#f0f'; g.fillText(l, x + 4, y + 13); }); console.warn(id + ' seconds ' + sec.toFixed(2) + ', worst frame ' + worst.toFixed(1) + ' ms'); return o.toDataURL('image/png');
  }, [a[0], a[1] || '1', a[2] || 'p', process.env.MORE || '', !!process.env.SWAP, +process.env.DIST || 72, +process.env.EVERY || 4, +process.env.SCALE || 2]));
  else if (cmd === 'things') save('things', await p.evaluate(() => {
    const A = RIVAL.Art, ids = ['door', 'bell', 'reflection', 'wind', 'ghost', 'eye', 'coal', 'cup', 'curtain'], o = document.createElement('canvas'), g = o.getContext('2d'); let y = 0; o.width = 9 * 26 * 6; o.height = 900; g.imageSmoothingEnabled = false; g.fillStyle = '#555'; g.fillRect(0, 0, o.width, o.height);
    for (const z of [6, 2, 1]) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 234; c.height = 62; q.fillStyle = '#403e52'; q.fillRect(0, 0, 234, 62);
      ids.forEach((id, i) => { const x = i * 26 + 2; q.fillStyle = RIVAL.Pal.hex[25]; q.fillRect(x, 2, 22, 22); q.fillStyle = RIVAL.Pal.hex[3]; q.fillRect(x + 2, 4, 18, 18); A.sprite(q, 'thing_' + id, x + 5, 7); q.fillStyle = RIVAL.Pal.hex[1]; q.fillRect(x - 2, 27, 26, 15); q.fillRect(x - 2, 45, 26, 12); A.sprite(q, 'thing_' + id, x + 5, 28); A.sprite(q, 'thing_' + id + '_s', x + 7, 47); });
      g.drawImage(c, 0, y, 234 * z, 62 * z); y += 62 * z + 8; }
    return o.toDataURL('image/png');
  }));
  else if (cmd === 'bench') {
    const cdp = await p.context().newCDPSession(p); await p.evaluate(n => { act(+n); if (+n > 7) st.setWheel(null); }, a[0] || '1');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW || 1 });
    console.log('act ' + a[0], JSON.stringify(await p.evaluate(([n, cells]) => {
      const E = RIVAL.Engine, T = []; let done = false, k = 0;
      E.co(function* () { for (const c of cells.split(',')) { yield* st.tell(c[1], {}); yield 0.25; yield* st.exchange(mk(c[0], c[1]), { pm: c[0], rm: c[1], act: +n, hit() {} }); } done = true; });
      while (!done && k++ < 900) { const t = performance.now(); tick(1000 / 60); T.push(performance.now() - t); }
      const o = T.slice().sort((x, y) => x - y), q = f => +o[Math.floor(f * (o.length - 1))].toFixed(1); return { frames: T.length, median: q(0.5), p95: q(0.95), p99: q(0.99), worst: q(1), over16: T.filter(x => x > 16.6).length, over33: T.filter(x => x > 33).length };
    }, [a[0] || '1', a[1] || 'SF,GS,FG'])));
  }
  await b.close();
})();
