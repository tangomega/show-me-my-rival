// Dev-only: films the hunt's scenes and its pictures in play as contact sheets, each alone, on the real stage with what the screen may know made up.
//   node tools/film_hunt7.js <what> [every] [scale] [from] [to]     OUT=<folder>
//   what: enter2..5, turn1..5, play3, play4, play5, blows4 (all nine exchanges of stage 4), grab (your own figure has you), caught, endS endG endF, or several with commas   VIDEO=<file.mp4>: 30 frames a second, 720 wide, instead of a sheet
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const root = path.resolve(__dirname, '..'), out = process.env.OUT || path.join(__dirname, 'out', 'hunt7');
const order = /const ORDER = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8'))[1].replace(/\/\/.*/g, '').match(/'[^']+'/g).map(s => s.slice(1, -1));
const FILES = order.concat(['storm', 'storm_b', 'red', 'beat', 'fall', 'hands', 'hands2', 'huntend', 'hunt'].map(n => 'scenes/scene7_' + n + '.js'), ['scenes/_stage7.js']);
(async () => {
  const a = process.argv.slice(2), S = +a[2] || 1; fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const what of (a[0] || 'enter3').split(',')) {
    const p = await b.newPage({ viewport: { width: 180 * S, height: 330 * S } });
    p.on('pageerror', e => console.log('PAGE', e.stack || e.message)); p.on('console', m => { if (/error|warn/.test(m.type()) && !/GL Driver/.test(m.text())) console.log(m.type(), m.text()); });
    await p.setContent('<style>body{margin:0;overflow:hidden;background:#000}canvas{position:absolute}</style><canvas id="game"></canvas>');
    for (const f of FILES) if (fs.existsSync(path.join(root, 'src', f))) await p.addScriptTag({ path: path.join(root, 'src', f) });
    const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'hunt7')); let nf = 0; await p.exposeFunction('frame', d => { fs.writeFileSync(path.join(tmp, String(nf++).padStart(5, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); });
    const r = await p.evaluate(([what, every, S, from, to, video]) => {
      const R = RIVAL, E = R.Engine; let raf = null, now = 1000, lab = '', st; window.requestAnimationFrame = f => { raf = f; return 1; };
      const n = +(/\d/.exec(what) || [5])[0], v = { gap: n === 5 ? 3 : 2, max: 4, step: 1, near: false, no: null, truth: 0.5, stage: n, likely: null, often: 0, struck: 0, guards: 0, to: { S: 1, G: 3, F: 4, N: 1 }, tie: false, beating: 0, idle: 0, forced: false, chase: n === 5, own: 3, ownMax: 4 };
      R.Altar.soul = () => ({ hunt: v }); let hunt, m0 = null;
      const duel = { altar: { hunt: v }, p: { moves: ['S'] } }, G = { duel, input: false, clock: 0, tapped: false };
      E.scene('demo', { enter() { st = R.Stage.create({ sfx(s) { lab += ' ' + s; }, getFloorY: () => E.lay.floorY, getArena: () => ({ y: 0, h: E.H }) }); hunt = R.Hunt7Scene.create({ S: G, K: { syncHp() {} }, L: {}, st, num() {}, word(t) { lab += ' [' + t + ']'; }, sfx(s) { lab += ' ' + s; }, wide() {}, choose: function* () { yield 0.3; return what.slice(-1); } }); }, update(dt) { G.clock += dt; st.update(dt); hunt.update(dt); }, draw(g) { st.draw(g); } });
      E.init(document.getElementById('game')); Object.defineProperty(document, 'visibilityState', { get: () => 'visible' }); E.start(); E.go('demo', null, 0);
      const tick = ms => { now += ms; const f = raf; raf = null; E.paused = false; f(now); }; for (let i = 0; i < 4; i++) tick(16);
      if (R.Art.way7) { R.Art.way7.step = n - 1; R.Art.way7.u = 1; } st.setAct(8, { souls: 40, k: (n - 1) / 4, karma: { heat: 1, time: 1, trust: 0, step: n - 1, broken: null, found: false, lying: false, sign: null, signs: [] } }); st.p.x = 130; st.r.x = 50; for (let i = 0; i < 60; i++) tick(16);
      const pic = k => { const c = document.getElementById('game'), s = c.width / 180, o = document.createElement('canvas'); o.width = 180 * k; o.height = E.H * k; o.getContext('2d').drawImage(c, 0, 0, 180 * s, E.H * s, 0, 0, o.width, o.height); return o; };
      const ev = o => Object.assign({ pm: 'S', rm: 'F', winner: 'p', clash: false, over: null, dmgP: 0, dmgR: 4 }, o);
      function* play() {
        if (/^enter/.test(what)) return yield* hunt.enter(n);
        if (/^turn/.test(what)) return yield* hunt.turn(n);
        if (what === 'caught') return yield* st.huntLast.caught();
        if (/^end/.test(what)) { yield* st.huntLast.caught(); lab += ' ----'; return yield* st.huntLast.last(what.slice(-1)); }
        if (what === 'blows4') { for (const [pm, rm] of ['GF', 'SG', 'FS', 'SS', 'GG', 'FF', 'SF', 'GS', 'FG']) { const w = pm === rm ? null : ({ S: 'F', F: 'G', G: 'S' })[pm] === rm ? 'p' : 'r'; v.gap = 2; yield* hunt.tell(rm); yield 0.3; lab += ' =' + pm + rm; yield* hunt.exchange(ev({ pm, rm, winner: w, clash: !w, dmgR: w === 'p' ? 4 : 0, events: [] }), { hit() {} }); yield 0.2; } return; }
        yield* hunt.tell('S'); yield 0.7;
        if (n === 3) { v.max = 3; yield* hunt.steps(ev({ events: [{ t: 'road', max: 3 }, { t: 'steps', from: 2, away: 2, to: 1 }] })); v.gap = 1; v.near = true; yield* hunt.tell(null); yield 0.6; v.max = 2; v.gap = 2; v.near = false; yield* hunt.steps(ev({ pm: 'G', events: [{ t: 'steps', from: 1, away: 3, to: 2 }] })); yield 0.5; }
        if (n === 4) for (let i = 1; i < 3; i++) { yield* hunt.steps(ev({ pm: 'G', events: [{ t: 'steps', from: 2, away: 3, to: 2 }] })); v.idle = i; v.forced = i === 2; yield* hunt.tell('G'); yield 0.8; }
        if (n === 5 && what !== 'grab') { yield* hunt.steps(ev({ events: [{ t: 'own', from: 3, to: 3 }, { t: 'steps', from: 3, away: 3, to: 2 }] })); v.gap = 2; yield* hunt.tell('G'); yield 0.5; v.gap = 3; v.own = 2; yield* hunt.steps(ev({ pm: 'G', events: [{ t: 'own', from: 3, to: 2 }, { t: 'steps', from: 2, away: 3, to: 3 }] })); yield* hunt.tell('F'); yield 0.5; v.own = 1; yield* hunt.steps(ev({ winner: 'r', events: [{ t: 'own', from: 2, to: 1 }, { t: 'steps', from: 3, away: 3, to: 3 }] })); yield 0.6; }
        if (what === 'grab') { v.own = 1; yield* hunt.tell('G'); yield 0.4; yield* hunt.exchange(ev({ winner: 'r', rm: 'G', events: [{ t: 'caught', n: 10, beat: 2, by: 'own' }] }), {}, function () { lab += '*'; }); v.own = 3; yield* hunt.tell('G'); yield 0.5; }
      }
      let done = false, k = 0; const fr = [];
      E.co(function* () { yield* play(); done = true; for (let i = 0; i < 6; i++) yield 0.2; done = 2; });
      while (done !== 2 && k < 3600) { tick(1000 / 60); if (video) { if (k % 2 === 0) window.frame(pic(4).toDataURL('image/png')); if (!fr.length) fr.push([pic(1), '']); } else if (k >= from && k <= to && (k - from) % every === 0) { fr.push([pic(S), (k / 60).toFixed(1) + lab]); lab = ''; } k++; if (done && !m0) m0 = k; }
      const cols = Math.max(2, Math.floor(1980 / (180 * S))), w = fr[0][0].width, h = fr[0][0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d'); g.font = '11px monospace';
      fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y, w, 14); g.fillStyle = '#fd8'; g.fillText(l.slice(0, w / 6.7 | 0), x + 2, y + 11); });
      return [o.toDataURL('image/jpeg', 0.85), (done ? '' : 'NEVER ENDED ') + ((m0 || k) / 60).toFixed(1) + 's', o.width + 'x' + o.height];
    }, [what, +a[1] || 12, S, +a[3] || 0, +a[4] || 1e9, !!process.env.VIDEO]);
    if (process.env.VIDEO) require('child_process').spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', tmp + '/%05d.png', '-vf', 'scale=720:-2:flags=neighbor', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.resolve(process.env.VIDEO)], { stdio: 'inherit' }); fs.rmSync(tmp, { recursive: true }); if (process.env.VIDEO) { console.log(process.env.VIDEO, r[2 - 1]); await p.close(); continue; }
    const f = path.join(out, what + (a[3] ? '_' + a[3] : '') + '.jpg'); fs.writeFileSync(f, Buffer.from(r[0].split(',')[1], 'base64')); console.log(f, r[2], r[1]); await p.close();
  }
  await b.close();
})();
