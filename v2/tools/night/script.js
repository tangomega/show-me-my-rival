// Dev-only: plays a written script of the fortress in the real page on a stepped clock, films it, notes its sound calls, makes contact sheets.
//   node v2/tools/night/script.js <job.json | '{...}'>
// job: { out: '/tmp/x',                 a directory of your own
//   page: path of a night.html          default v2/night.html (build your own with build_night.js --out)
//   from: {...}                         start state for R.NightGame.fresh (default the Nave of night one, no cards, no entrance)
//   intro: true                         with entrance and cards
//   room: 'bell'                        a room of src/rooms by itself, on the plain rule; hp: [20, 20] your health, his. With intro: true his entrance
//   state: { stones: 1, edge: 'r' }     fields of the rule's state set before the first pick (for a room with a goal, or { turn: 5 })
//   steps: [4, 3]                       your steps, his steps
//   lab: true                           hands are refilled before every blow, so any script is legal
//   blows: ['S>F his_id', 'G>S', ...]   your kind > his kind, then the id of a move (optional), then 'bet' (you bet) or 'hebets'; 'act:same' presses a room's own button first
//   low: 2                              before the third blow his health is 1, so that it ends the fight
//   bets: true                          the bet is allowed (in the game it comes with the second night); your own bets are never refused here
//   title: 200                          begins on the title and goes in after so many frames
//   only: 'break'|'letup'|'betray'      only the scene that shows what the deed changed (R.NaveDeeds.after)      say: a line under it
//   scene: ['nledger', {page: 1}]       only this scene (its o may hold no functions)
//   deed: 'break'|'letup'|'betray'      what you do when he kneels
//   after: 4                            seconds still filmed when the script is over        think: 50  frames before each pick
//   cap: 0|1|N                          1 every frame (jpg), N every Nth frame, 0 none      sheet: [t0, t1, cols, rows]  a contact sheet of this span (seconds)
//   sheets: true                        one contact sheet for each blow, 24 pictures evenly spread from its start to its end
//   capFrom: 4000                       pictures only from this frame on
//   doors: 300, door: 1 or 2          after a title: so many frames before the two doors, then this one is taken (1); map: 200  the whole map is opened after so many      max: 900  stops after so many frames
//   hud: false                         no bars, cards or lines over the picture (for a trailer)
//   keys: [[460, 'x'], ...]            after so many frames this key is given to the scene that is open
//   ms: 7, seed: 5, view: '390x844', scale: 1 }
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = process.argv[2], J = JSON.parse(arg.trim()[0] === '{' ? arg : fs.readFileSync(arg, 'utf8'));
(async () => {
  const b = await pw.chromium.launch(), [vw, vh] = (J.view || '390x844').split('x').map(Number), p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: J.scale || 1 }); let err = '';
  p.on('pageerror', e => { err += e.stack + '\n'; }); p.on('console', m => { if (m.type() === 'error') err += m.text() + '\n'; });
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Date.now = () => 1.7e12 + window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; try { localStorage.clear(); } catch (e) { /* none */ } }, J.ms || 7);
  await p.goto('file://' + path.resolve(J.page || path.resolve(__dirname, '../../night.html')) + '?seed=' + (J.seed || 5)); await p.waitForTimeout(300); fs.mkdirSync(J.out, { recursive: true });
  await p.evaluate(J => {
    const R = RIVAL, E = R.Engine, K = window.K = { k: 0, last: 0, i: 0, log: [], au: [], done: 0, left: null };
    for (const f of ['sfx', 'music', 'place', 'sour', 'pummel', 'beat', 'heat', 'duck']) if (typeof R.Audio[f] === 'function') { const o = R.Audio[f]; R.Audio[f] = function (...a) { K.au.push([K.k, f, ...a.map(x => x === undefined ? null : x)]); return o.apply(this, a); }; }
    if (J.hud === false) for (const f of ['top', 'hand', 'line']) R.NightUI[f] = () => {};
    if (!J.intro) R.Save.data.seen = new Proxy({}, { get: () => true, set: () => true, has: () => true });
    R.NightGame.fresh(Object.assign(J.intro ? {} : { again: true }, J.from || {})); if (J.room) R.NightGame.room(J.room, { intro: J.intro ? 'long' : 'none' }); else if (J.title) { K.title = J.title; R.NightGame.title(); } else R.NightGame.step();
    R.Night.heYields = (h => function (F, g) { return J.bets ? false : h(F, g); })(R.Night.heYields);
    if (J.scene) { K.left = (J.after || 6) * 60; E.go(J.scene[0], Object.assign({ done: () => {} }, J.scene[1])); }
    K.only = () => { K.left = (J.after || 8) * 60; const sc = R.Scenes.nfight; K.log.push([K.k, 'only']); E.co(function* () { sc.hud = false; sc.hudOff = true; sc.picking = false; sc.strip = null; sc.more = []; if (J.say) sc.line = J.say; sc.lineC = J.sayC || 0; yield* (sc.stage.fort ? sc.stage.fort.after : R.NaveDeeds.after)(sc.stage, J.only); }); };
    window.stepTo = (n, cap) => {
      const fr = [], cv = document.getElementById('game');
      for (let i = 0; i < n && !K.done; i++) {
        window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); K.k++;
        const S = R.Scenes, sc = S.nfight, is = q => E.sceneName === q, wait = K.k - K.last > (J.think || 50);
        if (K.title && --K.title <= 0 && is('title')) { K.title = 0; S.title.press('go'); }
        if (is('npath')) { K.dk = (K.dk || 0) + 1; if (J.map && K.dk === J.map) S.npath.key('w'); if (J.doors && K.dk === J.doors) S.npath.key(String(J.door || 1)); }
        for (const q of J.keys || []) if (q[0] === K.k && S[E.sceneName].key) S[E.sceneName].key(q[1]);
        if (J.max && K.k >= J.max) K.done = 1;
        if (J.only && K.only && is('nfight') && sc.picking) { K.only(); K.only = null; }
        if (is('nfight') && sc.F && !J.only) {
          if (J.bets) sc.F.bets = true; if (J.hp && !K.set) { K.set = 1; sc.F.p.hp = J.hp[0]; sc.F.r.hp = J.hp[1]; sc.view = R.Night.clone(sc.F); }
          if (J.state && !K.st && sc.picking) { K.st = 1; Object.assign(sc.F, J.state); sc.view = R.Night.clone(sc.F); if (sc.stage.fort && sc.stage.fort.start) sc.stage.fort.start(sc.stage, sc.F); }
          if (J.steps && !K.set) { K.set = 1; sc.F.p.steps = J.steps[0]; sc.F.r.steps = J.steps[1]; sc.F.p.max = J.steps[0]; sc.F.r.max = J.steps[1]; sc.stage.mid = R.NightSets.at(sc.F); R.NightSets.place(sc.stage, sc.stage.mid, 38); if (!J.intro) sc.view = R.Night.clone(sc.F); }
          if (sc.cardLines !== K.cl) { K.cl = sc.cardLines; K.ck = K.k; } if (!!sc.choosing !== K.cho) { K.cho = !!sc.choosing; K.chk = K.k; }
          if (sc.line !== K.ln) { K.ln = sc.line; K.lk = K.k; } if (sc.hudOff && sc.line && !sc.choosing && K.k - K.lk === (J.text || 1e9)) sc.taps++;
          if (sc.choosing && J.deed && K.k - K.chk === (J.ponder || 100) - 26) sc.pressed = J.deed;
          if (sc.cardLines && K.k - K.ck > (J.card || 100) + (sc.cardLines.length > 3 ? 45 : 0)) { K.last = K.k; sc.key('x'); }
          else if (sc.choosing && K.k - K.chk > (J.ponder || 100)) { if (J.deed) { sc.pressed = null; K.last = K.k; K.log.push([K.k, 'deed ' + J.deed]); sc.key({ break: '1', letup: '2', betray: '3' }[J.deed]); K.left = (J.after || 14) * 60; J.deed = null; } else if (K.left === null) K.left = (J.after || 4) * 60; }
          else if (sc.picking && !sc.cardLines && sc.choice === null && wait) {
            if (K.open) { K.open.push(K.k, sc.stage.last); K.open = null; }
            const q = J.blows[K.i]; if (!q) { if (K.left === null) K.left = (J.after || 1) * 60; }
            else { K.i++; K.last = K.k; if (J.low === K.i - 1) sc.F.r.hp = 1; const w = q.split(' '), a = w[0][0], c = w[0][2], F = sc.F, id = w.slice(1).find(x => x !== 'bet' && x !== 'hebets' && x.indexOf(':') < 0) || null; if (J.lab) { F.p.hand = { S: 2, G: 2, F: 2 }; F.r.hand = { S: 2, G: 2, F: 2 }; F.t = 1; }
              if (!(F.r.hand[c] > 0) || !(F.p.hand[a] > 0)) { K.log.push([K.k, 'ILLEGAL ' + q + ' you ' + JSON.stringify(F.p.hand) + ' he ' + JSON.stringify(F.r.hand)]); K.done = 1; break; }
              F.now.k = c; F.now.bet = w.includes('hebets'); sc.stage.want = id; if (w.includes('bet')) sc.key('b'); w.forEach(x => { if (x.indexOf('act:') === 0) R.NightRooms.of(F).act(F, x.slice(4), sc); }); K.log.push([K.k, q, F.p.steps + ':' + F.r.steps]); sc.key({ S: 's', G: 'g', F: 'f' }[a]); K.open = K.log[K.log.length - 1]; }
          }
          if (K.open && sc.stage.last && !sc.stage.busy && sc.choice === null && K.k - K.open[0] > 30) { K.open.push(K.k, sc.stage.last); K.open = null; }
        }
        if (E.sceneName !== K.sn) { K.sn = E.sceneName; K.log.push([K.k, 'scene ' + K.sn]); }
        if (K.left !== null && --K.left <= 0) K.done = 1;
        if (cap && K.k >= (J.capFrom || 0) && K.k % cap === 0) fr.push([K.k, cv.toDataURL('image/jpeg', 0.96)]);
      }
      return { fr, done: K.done, k: K.k };
    };
  }, J);
  const cap = J.cap === undefined ? (J.sheet || J.sheets ? 2 : 0) : J.cap; let r = { k: 0 };
  while (r.k < 60 * 400) { r = await p.evaluate(c => stepTo(40, c), cap); r.fr.forEach(q => fs.writeFileSync(path.join(J.out, 'f' + String(q[0]).padStart(5, '0') + '.jpg'), Buffer.from(q[1].split(',')[1], 'base64'))); if (r.done || err) break; }
  const log = await p.evaluate(() => ({ log: K.log, au: K.au, k: K.k })); fs.writeFileSync(path.join(J.out, 'log.json'), JSON.stringify(log));
  function sheet(a, z, cols, rows, name) { const n = cols * rows, fs1 = []; for (let i = 0; i < n; i++) { let k = Math.round(a + (z - a) * i / Math.max(1, n - 1)); k -= k % cap; const f = path.join(J.out, 'f' + String(k).padStart(5, '0') + '.jpg'); if (fs.existsSync(f)) fs1.push("file '" + f + "'"); } fs.writeFileSync(J.out + '/l.txt', fs1.join('\n')); cp.execSync(`ffmpeg -v error -y -f concat -safe 0 -i ${J.out}/l.txt -vf "scale=200:-1:flags=area,tile=${cols}x${rows}:padding=2" -frames:v 1 ${J.out}/${name}`); }
  if (J.sheet) sheet(J.sheet[0] * 60, Math.min(log.k, J.sheet[1] * 60), J.sheet[2] || 8, J.sheet[3] || 3, 'sheet.png');
  if (J.sheets) log.log.forEach((q, i) => { if (q.length > 3 && q[4]) sheet(q[0], q[3], 8, 3, 'blow' + i + '_' + q[4].replace(/\W/g, '-') + '.png'); });
  console.log(JSON.stringify(log.log), log.k, err.slice(0, 2500) || 'ok'); await b.close();
})();
