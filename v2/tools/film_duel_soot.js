// Dev-only: films a written duel (soot and bone) in the built 2.0 page on a stepped clock, 60 pictures a second, with a note of every sound call.
//   node v2/tools/film_duel_soot.js '{"stage":1,"out":"/tmp/x/1","blows":["S>F climb 5 26:20", ...],"after":10}'
// a blow: yours>his, then the id of a move or -, its weight, and (optional) the healths before it, yours:his. The hands are made full before every blow: a film, not a test of the rule.
// job: page, stage 1..4, view '390x844', cap N every Nth picture, deed 'letup' (stage 4), intro true, lift true (you cut him at his fall), after: seconds after the fight is over, hud: false no bars, buttons or lines (for a trailer), sheet [cols, rows] a contact sheet of all of it
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const J = JSON.parse(process.argv[2].trim()[0] === '{' ? process.argv[2] : fs.readFileSync(process.argv[2], 'utf8'));
(async () => {
  const b = await pw.chromium.launch(), [vw, vh] = (J.view || '390x844').split('x').map(Number), p = await b.newPage({ viewport: { width: vw, height: vh } }); let err = '';
  p.on('pageerror', e => { err += e.stack + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += m.text() + '\n'; });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, J.seed || 7);
  await p.goto('file://' + path.resolve(J.page || path.resolve(__dirname, '../index.html')) + '?fight=duel' + J.stage + 'p'); await p.waitForTimeout(300); fs.mkdirSync(J.out, { recursive: true });
  await p.evaluate(J => {
    const R = RIVAL, E = R.Engine, K = window.K = { k: 0, i: 0, wait: 0, log: [], au: [], left: null, n: 0 };
    for (const f of ['sfx', 'music', 'place', 'duck']) if (typeof R.Audio[f] === 'function') { const o = R.Audio[f]; R.Audio[f] = function (...a) { K.au.push([K.k, f, ...a.map(x => x === undefined ? null : x)]); return o.apply(this, a); }; }
    R.Save.data.seen = new Proxy({}, { get: (t, k) => !(J.intro && k === 'duelI'), set: () => true, has: () => true });
    const RR = R.Rule.resolve; R.Rule.resolve = function (G, a, c) { const sc = R.Scenes.fight; if (G === sc.F && K.his !== undefined) { c = K.his; K.his = undefined; } return RR.call(this, G, a, c); };
    const mind = R.Duel.unseal; R.Duel.unseal = (F, m) => null;
    if (J.hud === false) { const S = R.Scenes.fight, dr = S.draw; S.draw = function (g) { const h = S.hud, l = S.line; S.hud = false; S.line = null; try { dr.call(S, g); } finally { S.hud = h; S.line = l; } }; }
    window.stepTo = (n, cap) => {
      const fr = [], cv = document.getElementById('game');
      for (let i = 0; i < n && !K.done; i++) {
        window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); K.k++; const sc = R.Scenes.fight, F = sc.F, st = sc.stage;
        if (E.sceneName !== 'fight') { K.done = 1; break; }
        if (sc.cardLines) { if (++K.wait > 6) { sc.taps++; K.wait = 0; } continue; }
        const q = R.Duel.picking(sc), d = R.Duel.deeds && R.Duel.deeds();
        if (q && ++K.wait > 70) { sc.def.tap(sc, q[0].x + 5, q[0].y + 5); K.wait = 0; }
        if (d && J.deed && ++K.wait > 90) { const x = d.find(z => z.id === J.deed); sc.def.tap(sc, x.x + 5, x.y + 5); K.wait = 0; K.left = 60 * (J.after || 14); }
        if (R.Duel.thumbing() === 'r') { K.th = (K.th || 0) + 1; sc.held = J.lift ? K.th > 40 && K.th < 80 : K.th > 40; } else if (K.th) { sc.held = false; K.th = 0; }
        if (F.over && K.left === null && !J.deed) K.left = 60 * (J.after || 10);
        if (sc.picking && sc.choice === null && !st.busy() && !F.over && ++K.wait > (J.think || 55)) {
          const w = (J.blows[K.i++] || '').split(' '); if (!w[0]) { K.done = 1; break; } K.wait = 0;
          const N = +(w[2] || 1); if (w[3]) { const h = w[3].split(':'); F.p.hp = +h[0]; F.r.hp = +h[1]; }
          ['p', 'r'].forEach(s => { F[s].slots.forEach(x => { x.spent = false; }); F[s].thrown = Math.max(0, N - 1); F.pot = 0; }); sc.sealed = 0;
          const a = w[0][0], c = w[0][2]; K.his = F.r.slots.findIndex(x => x.k === c && !x.from); if (K.his < 0) K.his = F.r.slots.findIndex(x => x.k === c); st.S.want = w[1] && w[1] !== '-' ? w[1] : null; K.log.push([K.k, w.join(' ')]); sc.choice = a;
        }
        if (K.left !== null && --K.left <= 0) K.done = 1;
        if (cap && K.k % cap === 0) fr.push([K.n++, cv.toDataURL('image/jpeg', 0.97)]);
      }
      return { fr, done: K.done, k: K.k };
    };
  }, J);
  const cap = J.cap === undefined ? 1 : J.cap; let r = { k: 0 };
  while (r.k < 60 * 240) { r = await p.evaluate(c => stepTo(40, c), cap); r.fr.forEach(q => fs.writeFileSync(path.join(J.out, 'f' + String(q[0]).padStart(5, '0') + '.jpg'), Buffer.from(q[1].split(',')[1], 'base64'))); if (r.done || err) break; }
  const log = await p.evaluate(() => ({ log: K.log, au: K.au, k: K.k, n: K.n })); fs.writeFileSync(path.join(J.out, 'log.json'), JSON.stringify(log));
  if (J.sheet) cp.execSync(`ffmpeg -v error -y -framerate 60 -i ${J.out}/f%05d.jpg -vf "select='not(mod(n\\,${Math.max(1, Math.floor(log.n / (J.sheet[0] * J.sheet[1])))}))',scale=180:-1:flags=area,tile=${J.sheet[0]}x${J.sheet[1]}:padding=2" -frames:v 1 ${J.out}/sheet.png`);
  console.log(JSON.stringify(log.log), log.k, err.slice(0, 1500) || 'ok'); await b.close();
})();
