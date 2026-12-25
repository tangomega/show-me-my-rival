// Films the duel in the built page with a stepped clock and saves contact sheets (JPEG, whole-number scaling).
//   node v2/tools/film_duel.js [--out dir] [six w9 w9he hand hand3 ladder fallhe fallyou cut steps poses ...]   (no names: all)
// The page's own frame loop is held and stepped 1/30 s at a time, so a run costs little and gives the same pictures every time.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('--out', '/mnt/project-files/merciful-duel/v3/built/');
const ALL = ['six', 'w9', 'w9he', 'hand', 'hand3', 'ladder', 'fallhe', 'fallyou', 'cut', 'steps'];
const want = process.argv.slice(2).filter((a, i, l) => !a.startsWith('--') && l[i - 1] !== '--out' && l[i - 1] !== '--pre');
const jobs = want.length ? want : ALL;

function inPage() {
  // the stepped clock: the engine asks for a frame, we keep the callback and call it ourselves
  let cb = null, ts = 1000; window.requestAnimationFrame = f => { cb = f; return 1; };
  window.__step = n => { for (let i = 0; i < (n || 1); i++) { ts += 1000 / 30; const f = cb; if (f) f(ts); } };
  window.__grab = () => { const R = RIVAL, sc = R.Scenes.fight, c = document.getElementById('game'), k = c.width / R.Engine.W, o = document.createElement('canvas'); o.width = 180; o.height = sc.rect.h; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, sc.rect.y * k, 180 * k, sc.rect.h * k, 0, 0, 180, sc.rect.h); return o; };
  window.__ready = () => { const R = RIVAL, sc = R.Scenes.fight; let n = 0; while (!(R.Engine.sceneName === 'fight' && sc.picking && !sc.cardLines) && n++ < 3000) { if (sc.cardLines) sc.taps++; window.__step(1); } return n < 3000; };
  // put a fighter where his next own blow weighs w (1..5, or 9 for the last of the hand)
  window.__weigh = (side, w, keep) => { const R = RIVAL, F = R.Scenes.fight.F; ['p', 'r'].forEach(q => { const f = F[q]; let n = q !== side ? 0 : w >= 9 ? 5 : w - 1, kept = false, i; f.thrown = n + R.Duel.away(F, q);
    for (i = 0; i < f.slots.length; i++) { const s = f.slots[i]; s.spent = false; if (s.from) continue; if (s.k === keep && !kept) { kept = true; continue; } if (n > 0) { s.spent = true; n--; } } }); R.Scenes.fight.stage.sync(); };
  // one exchange: you throw pk, he throws rk. o.hold: at his fall keep the thumb down; o.lift: lift it after that many frames
  window.__ex = (pk, rk, o) => {
    o = o || {}; const R = RIVAL, sc = R.Scenes.fight, F = sc.F, fr = []; let n = 0, th = 0, s;
    if (!window.__ready()) return fr;
    s = R.Rule.slotOf(F, 'r', rk); if (s < 0) s = R.Rule.slotOf(F, 'r', R.Rule.legal(F, 'r')[0]);
    if (R.Rule.left(F, 'p', pk) <= 0) pk = R.Rule.legal(F, 'p')[0];
    if (!R.Rule.__raw) { R.Rule.__raw = R.Rule.resolve; R.Rule.resolve = function (G, pm, rm) { if (G === R.Scenes.fight.F && window.__his !== undefined && window.__his !== null) { rm = window.__his; window.__his = null; } return R.Rule.__raw.call(this, G, pm, rm); }; }
    window.__his = s; sc.choice = pk;
    const log = [], t0 = R.Engine.time; let was = '';
    do {
      window.__step(1); n++; { const st = sc.stage, now = (sc.cardLines ? 'card' : sc.picking ? 'pick' : st.busy() ? 'stage' : 'wait') + ':' + (sc.line || '').slice(0, 14); if (now !== was) { was = now; log.push((R.Engine.time - t0).toFixed(2) + ' ' + now); } }
      if (sc.cardLines) { sc.taps++; continue; }
      if (R.Duel.thumbing() === 'r') { th++; sc.held = o.lift ? th > 20 && th < o.lift : th > 20; }
      fr.push(window.__grab());
    } while (!(sc.picking && !sc.cardLines) && !F.over && n < 900);
    sc.held = false; window.__log = log; return fr;
  };
  // (moments B) one exchange in a choosing stage: frames from the choosing on. o.box: which box is tapped (after o.wait frames)
  window.__exc = (pk, rk, o) => {
    o = o || {}; const R = RIVAL, sc = R.Scenes.fight, F = sc.F, fr = []; let n = 0, w = 0, from = -1, stood = -1, s;
    if (!window.__ready()) return { fr, from, stood };
    s = R.Rule.slotOf(F, 'r', rk); if (s < 0) s = R.Rule.slotOf(F, 'r', R.Rule.legal(F, 'r')[0]);
    if (R.Rule.left(F, 'p', pk) <= 0) pk = R.Rule.legal(F, 'p')[0];
    if (!R.Rule.__raw) { R.Rule.__raw = R.Rule.resolve; R.Rule.resolve = function (G, pm, rm) { if (G === R.Scenes.fight.F && window.__his !== undefined && window.__his !== null) { rm = window.__his; window.__his = null; } return R.Rule.__raw.call(this, G, pm, rm); }; }
    window.__his = s; sc.choice = pk;
    do {
      window.__step(1); n++;
      if (sc.cardLines) { sc.taps++; continue; }
      if (from < 0 && sc.stage.st.chose) from = fr.length;
      if (stood < 0 && sc.duelStood) stood = fr.length;
      const pb = R.Duel.picking(sc); if (pb && ++w === (o.wait || 20)) { const b = pb[Math.min(pb.length - 1, o.box || 0)]; sc.def.tap(sc, b.x + 5, b.y + 5); }
      fr.push(window.__grab());
    } while (!(sc.picking && !sc.cardLines) && !F.over && n < 1200);
    return { fr, from, stood };
  };
  // a sheet of frames, scaled by a whole number
  window.__sheet = (fr, cols, scale) => { const h = fr[0].height, rows = Math.ceil(fr.length / cols), c = document.createElement('canvas'); c.width = cols * (180 * scale + 2); c.height = rows * (h * scale + 2); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#ff00ff'; g.fillRect(0, 0, c.width, c.height);
    fr.forEach((f, i) => g.drawImage(f, 0, 0, 180, h, (i % cols) * (180 * scale + 2), Math.floor(i / cols) * (h * scale + 2), 180 * scale, h * scale)); return c.toDataURL('image/jpeg', 0.9); };
  window.__pick = (fr, n) => { const o = []; for (let i = 0; i < n; i++) o.push(fr[Math.min(fr.length - 1, Math.round(i * (fr.length - 1) / (n - 1)))]); return o; };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(), errors = [];
  const open = async step => { const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1 }), page = await ctx.newPage();
    page.on('pageerror', e => errors.push(String(e && e.stack || e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(inPage); await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?plain&fight=duel' + step + 'p');
    await page.evaluate(() => { window.__step(20); return window.__ready(); }); return page; };
  const save = (name, url) => { const f = path.join(OUT, name + '.jpg'); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote ' + f); };
  for (const job of jobs) {
    let page, url, secs = '';
    if (job === 'six') {             // six exchanges in a row in step 1: 8 pictures each
      page = await open(1);
      const r = await page.evaluate(() => { const all = [], len = []; [['S', 'F'], ['G', 'F'], ['F', 'G'], ['G', 'G'], ['F', 'S'], ['S', 'S']].forEach(m => { const fr = window.__ex(m[0], m[1]); len.push((fr.length / 30).toFixed(1)); window.__pick(fr, 8).forEach(f => all.push(f)); }); return { url: window.__sheet(all, 8, 1), len }; });
      url = r.url; secs = 'seconds per exchange: ' + r.len.join(' ');
    } else if (job === 'w9' || job === 'w9he') {      // a last blow of a hand, weight 9
      page = await open(job === 'w9' ? 1 : 5);
      const r = await page.evaluate(he => { window.__weigh(he ? 'r' : 'p', 9, 'S'); const fr = window.__ex(he ? 'F' : 'S', he ? 'S' : 'F'); return { url: window.__sheet(window.__pick(fr, 24), 8, 1), len: (fr.length / 30).toFixed(1) }; }, job === 'w9he');
      url = r.url; secs = 'seconds: ' + r.len;
    } else if (job === 'hand' || job === 'hand3') {   // the hand-over, picture by picture (every second frame from the hit on)
      page = await open(job === 'hand' ? 3 : 4);
      url = await page.evaluate(w => { window.__weigh('p', w, 'S'); const fr = window.__ex('S', 'F'), a = Math.round(fr.length * 0.3); return window.__sheet(fr.slice(a).filter((f, i) => i % 2 === 0).slice(0, 40), 10, 1); }, job === 'hand' ? 2 : 3);
    } else if (job === 'ladder') {    // the six sizes, him hit (left half of a row) and you hit (right half)
      page = await open(2);
      url = await page.evaluate(() => { const all = []; [1, 2, 3, 4, 5, 9].forEach(w => { ['p', 'r'].forEach(s => { const sc = RIVAL.Scenes.fight; sc.F.p.hp = 30; sc.F.r.hp = sc.F.r.max; sc.F.room.fell = { p: true, r: true }; window.__weigh(s, w, 'S'); const fr = window.__ex(s === 'p' ? 'S' : 'F', s === 'p' ? 'F' : 'S'), a = Math.round(fr.length * 0.22), b = Math.round(fr.length * 0.6); window.__pick(fr.slice(a, b), 4).forEach(f => all.push(f)); }); }); return window.__sheet(all, 8, 1); });
    } else if (job === 'fallhe' || job === 'fallyou' || job === 'cut') {
      page = await open(job === 'fallyou' ? 6 : job === 'cut' ? 7 : 3);
      const r = await page.evaluate(job => { const sc = RIVAL.Scenes.fight, F = sc.F, you = job === 'fallyou'; if (you) F.p.hp = 16; else F.r.hp = Math.ceil(F.r.max / 2) + 1; window.__weigh(you ? 'r' : 'p', 2, 'S');
        const fr = window.__ex(you ? 'F' : 'S', you ? 'S' : 'F', { lift: job === 'cut' ? 34 : 0 }), a = Math.round(fr.length * 0.28); return { url: window.__sheet(window.__pick(fr.slice(a), 24), 8, 1), len: (fr.length / 30).toFixed(1) }; }, job);
      url = r.url; secs = 'seconds with the exchange: ' + r.len;
    } else if (job === 'choosep' || job === 'chooser') {      // (moments B) the choosing, first time and again: you choose his, or he chooses yours
      page = await open(4);
      const r = await page.evaluate(he => { const out = [], len = []; for (let i = 0; i < 2; i++) { const sc = RIVAL.Scenes.fight; sc.F.p.hp = 30; sc.F.r.hp = sc.F.r.max; sc.F.room.fell = { p: true, r: true }; const x = window.__exc(he ? 'S' : 'F', he ? 'F' : 'S', { box: 1 }), fr = x.fr.slice(Math.max(0, x.from - 8)); len.push((fr.length / 30).toFixed(1)); if (!i) window.__big = [fr[Math.round(fr.length * (he ? 0.3 : 0.42))], fr[Math.round(fr.length * (he ? 0.5 : 0.52))], fr[Math.round(fr.length * (he ? 0.62 : 0.6))]]; const m = i ? 20 : 50; window.__pick(fr, m).forEach(f => out.push(f)); } return { url: window.__sheet(out, 10, 1), big: window.__sheet(window.__big, 3, 3), len }; }, job === 'chooser');
      url = r.url; save(arg('--pre', '') + job + '-big', r.big); secs = 'seconds from the choosing to the next press (first, later; yours includes 0.7 s of waiting for the tap): ' + r.len.join(' ');
    } else if (job === 'standoff' || job === 'standoff7') {   // (moments B) the last stage: each holds a blade of the other
      page = await open(job === 'standoff' ? 6 : 7);
      const r = await page.evaluate(() => { const sc = RIVAL.Scenes.fight; sc.F.room.fell = { p: true, r: true }; window.__exc('S', 'F', {}); const x = window.__exc('F', 'S', { box: 0 }), fr = x.fr.slice(Math.max(0, x.stood - 4)); return { url: window.__sheet(window.__pick(fr, 30), 10, 1), big: window.__sheet([fr[Math.round(fr.length * 0.45)], fr[Math.round(fr.length * 0.72)]], 2, 3), len: (fr.length / 30).toFixed(1), stood: x.stood }; });
      url = r.url; secs = 'seconds: ' + r.len + ' (stood at frame ' + r.stood + ')'; save(arg('--pre', '') + job + '-big', r.big);
    } else if (job === 'steps') {     // the first picture of all seven steps
      const urls = [];
      for (let s = 1; s <= 7; s++) { const p = await open(s); urls.push(await p.evaluate(() => window.__grab().toDataURL('image/png'))); await p.context().close(); }
      page = await open(1);
      url = await page.evaluate(async urls => { const fr = []; for (const u of urls) { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = 180; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); fr.push(c); } return window.__sheet(fr, 7, 1); }, urls);
    } else if (job === 'poses') {     // every pose of both, held (for whoever sets them)
      page = await open(5);
      url = await page.evaluate(() => { const R = RIVAL, sc = R.Scenes.fight, st = sc.stage, fr = [], names = Object.keys(R.DuelStage.PL); names.forEach(n => { st.idle(); st.show('p', n); if (R.DuelStage.RV[n]) st.show('r', n); window.__step(1); fr.push(window.__grab()); }); return window.__sheet(fr, 10, 1); });
    } else { console.log('unknown sheet ' + job); continue; }
    save((arg('--pre', '')) + job, url); if (secs) console.log('  ' + secs);
    await page.context().close();
  }
  await browser.close();
  if (errors.length) { console.log('PAGE ERRORS\n' + errors.slice(0, 8).join('\n')); process.exit(1); }
})();
