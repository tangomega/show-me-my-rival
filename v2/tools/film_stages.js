// Dev-only: films the hunt's stages 2 to 7 as they play in the 2.0 page, as contact sheets, and the chain ?seven=SSSSSS.
//   node v2/tools/film_stages.js [hunt2 ... hunt7 | seven]      OUT=<folder, /tmp/v2screen>  H=<screen height, 330>  SEED=<n>
// Stepped clock, random legal taps. A stage is played until he has caught you once and (on a road) a step has broken,
// 70 exchanges at most. Checks: no page error, the HUD is back after a beating, the fight asks for a blow again.
'use strict';
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }
const page = path.resolve(__dirname, '..', 'index.html'), out = process.env.OUT || '/tmp/v2screen', HH = +process.env.H || 330, SEED = +process.env.SEED || 4242;
async function open(b, query) {
  const p = await b.newPage({ viewport: { width: 180, height: HH } }); p.err = '';
  p.on('pageerror', e => { p.err += 'PAGE ' + (e.stack || e.message) + '\n'; }); p.on('console', m => { if (m.type() === 'error') p.err += 'console: ' + m.text() + '\n'; });
  await p.addInitScript(seed => {
    let s = seed; window.__now = 1000; window.__raf = null;
    window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now;
    Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    Object.defineProperty(document, 'visibilityState', { get: () => 'visible' });
    try { localStorage.clear(); } catch (e) { /* none */ }
    window.__kit = () => {
      const R = RIVAL, E = R.Engine, K = { k: 0, fr: [] };
      K.tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); K.k++; };
      K.shot = l => { const c = document.getElementById('game'), s = c.width / E.W, o = document.createElement('canvas'); o.width = E.W; o.height = E.H; o.getContext('2d').drawImage(c, 0, 0, E.W * s, E.H * s, 0, 0, E.W, E.H); K.fr.push([o, l]); };
      K.sheet = cols => { const fr = K.fr, w = E.W, h = E.H, c = document.createElement('canvas'); c.width = cols * (w + 3); c.height = Math.ceil(fr.length / cols) * (h + 3); const g = c.getContext('2d'); g.fillStyle = '#444'; g.fillRect(0, 0, c.width, c.height); g.font = '11px monospace';
        fr.forEach(([q, l], i) => { const x = i % cols * (w + 3), y = (i / cols | 0) * (h + 3); g.drawImage(q, x, y); g.fillStyle = '#000'; g.fillRect(x, y + h - 13, w, 13); g.fillStyle = '#fd8'; g.fillText(l.slice(0, 26), x + 2, y + h - 3); }); return c.toDataURL('image/png'); };
      return K;
    };
  }, SEED);
  await p.goto('file://' + page + query);
  return p;
}
function save(name, url) { const f = path.join(out, name + '.png'); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; }

async function stage(b, id) {
  const p = await open(b, '?fight=' + id);
  const r = await p.evaluate(id => {
    const R = RIVAL, E = R.Engine, sc = R.Scenes.fight, HS = R.HuntShow, K = window.__kit(), log = [];
    for (let i = 0; i < 30 && !sc.def; i++) K.tick();
    if (!sc.def || sc.def.id !== id) return { err: 'the page opened ' + (sc.def && sc.def.id) + ', not ' + id };
    let intro = 0, turns = 0, caught = 0, broke = 0, pulls = 0, picks = 0, beatShots = 0, wasBusy = false, brkShots = 0, okAfter = true, lines = [], lastLine = null, pullShots = 0;
    for (let i = 0; i < 2400 && !(sc.picking && !sc.cardLines); i++) {
      if (sc.cardLines) { if (i % 20 === 0) { if (!sc.__s) { K.shot('CARD'); sc.__s = 1; } sc.key('x'); } } else if (!sc.hud && sc.cover && intro < 9 && i % 22 === 0) { K.shot('INTRO ' + (i / 60).toFixed(1)); intro++; }
      K.tick();
    }
    if (!sc.picking) return { err: 'the fight never asked for a blow' };
    K.shot('START gap ' + sc.F.room.gap + '/' + sc.F.room.gapMax);
    const kind = sc.def.kind;
    for (let n = 0; n < 9000 && !sc.F.over && turns < 70; n++) {
      if (sc.picking && !sc.cardLines && sc.choice === null) {
        if (wasBusy) { wasBusy = false; if (!sc.hud || sc.cover) okAfter = false; K.shot('AFTER hud ' + sc.hud + ' hp ' + sc.F.p.hp); }
        else if (picks < 7 && turns % 2 === 1) { K.shot('T' + turns + ' gap ' + sc.F.room.gap + '/' + sc.F.room.gapMax); picks++; }
        if (caught && (kind !== 'road' || broke) && turns > 3) break;
        const L = R.Rule.legal(sc.F, 'p'); sc.key(L[Math.floor(Math.random() * L.length)]); turns++;
      } else if (sc.cardLines && n % 20 === 0) sc.key('x');
      K.tick();
      if (sc.line && sc.line !== lastLine && /ROAD|HELD|KICKED|HAD YOU/.test(sc.line)) lines.push(sc.line); lastLine = sc.line;
      if (sc.brk) { if (!broke || brkShots < 8) { if (K.k % 9 === 0) { K.shot('BREAK ' + sc.brk.t.toFixed(2)); brkShots++; } } broke = Math.max(broke, 1); }
      if (sc.pullT > 0 && pullShots < 2 && K.k % 8 === 0) { K.shot('PULL'); pullShots++; pulls++; }
      if (HS && HS.busy) {
        if (!wasBusy) { wasBusy = true; caught++; }
        if (caught <= 2 && beatShots < 7 * caught && K.k % 70 === 0) { K.shot('BEATING ' + caught + (sc.hud ? ' HUD!' : '')); beatShots++; }
        const br = HS.brace; if (br && br.open && caught % 2 === 1 && !br.__t) { br.__t = 1; for (let j = 0; j < 12; j++) K.tick(); sc.up(90, 150); }      // the first hold-on is made, the second missed
      } else if (wasBusy && sc.line && /YOU/.test(sc.line) && !sc.__l) { sc.__l = 1; K.shot('LINE'); }
    }
    if (sc.F.over) { for (let i = 0; i < 60; i++) K.tick(); K.shot('OVER ' + sc.F.over.winner); }
    return { url: K.sheet(8), n: K.fr.length, turns, caught, broke, okAfter, lines, room: sc.F.room, over: sc.F.over && sc.F.over.winner, hp: [sc.F.p.hp, sc.F.r.hp], music: sc.def.music };
  }, id);
  const err = p.err; await p.close();
  if (r.err || err) { console.log(id, 'FAILED', r.err || '', err); return false; }
  console.log(save(id, r.url), r.n + ' pictures', 'turns ' + r.turns, 'caught ' + r.caught, 'broke ' + r.broke, 'hud back ' + r.okAfter, 'over ' + r.over, 'hp ' + r.hp, 'music ' + r.music, JSON.stringify(r.lines), JSON.stringify(r.room));
  return r.okAfter && (r.caught > 0 || r.over);
}
async function seven(b) {
  const p = await open(b, '?seven=SSSSSS');
  const r = await p.evaluate(() => {
    const R = RIVAL, E = R.Engine, sc = R.Scenes.fight, S = R.SevenRun, K = window.__kit(), seen = [];
    if (!S || !S.plan) return { err: 'no chain started' };
    const play = (want, cap) => {            // tick until the stage number is `want` and its fight asks for a blow; taps cards away; cheats health so fights end
      for (let i = 0; i < cap; i++) {
        K.tick();
        if (i % 50 === 10 && K.fr.length < 30 && !(R.HuntShow && R.HuntShow.busy)) K.shot('n' + S.n + ' falls ' + S.falls);
        if (sc.cardLines && i % 20 === 0) sc.key('x');
        if (sc.F && sc.picking && !sc.cardLines && sc.choice === null && sc.def && sc.def.stage === S.n) { if (S.n === want.n && S.falls === want.falls) return true; const L = R.Rule.legal(sc.F, 'p'); if (want.falls > S.falls) { sc.F.p.hp = 1; sc.F.room.teach = 0; sc.F.room.struck = sc.F.room.bought = 1; } else sc.F.r.hp = 1; sc.key(L.indexOf('S') >= 0 && want.falls === S.falls ? 'S' : L[Math.floor(Math.random() * L.length)]); }
        else if (R.HuntShow && R.HuntShow.busy && i % 30 === 0) sc.up(90, 150);
      }
      return false;
    };
    const steps = [{ n: 1, falls: 0 }, { n: 2, falls: 0 }, { n: 2, falls: 1 }, { n: 3, falls: 0 }, { n: 4, falls: 0 }];
    for (const w of steps) { const ok = play(w, 14000); seen.push([w.n, w.falls, ok, sc.def && sc.def.id, sc.F && sc.F.sentence, sc.F && sc.F.r.hp, sc.F && sc.F.p.hp]); if (!ok) break; K.shot('STAGE ' + S.n + ' ' + sc.def.id); }
    return { url: K.sheet(8), seen, plan: S.plan.stages.map(s => s.kind + s.step), run: !!R.Game.run };
  });
  const err = p.err; await p.close();
  if (r.err || err) { console.log('seven FAILED', r.err || '', err); if (!r.url) return false; }
  console.log(save('seven', r.url), JSON.stringify(r.seen), r.plan.join(' '));
  return !err && r.seen.length === 5 && r.seen.every(s => s[2]);
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const list = process.argv.slice(2).length ? process.argv.slice(2) : ['hunt2', 'hunt3', 'hunt4', 'hunt5', 'hunt6', 'hunt7', 'seven'], b = await pw.chromium.launch(); let i = 0, bad = 0;
  const worker = async () => { while (i < list.length) { const w = list[i++]; try { if (!(await (w === 'seven' ? seven(b) : stage(b, w)))) bad++; } catch (e) { bad++; console.log(w, 'FAILED', e.message); } } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  await b.close(); if (bad) { console.log(bad + ' film(s) failed'); process.exit(1); }
})();
