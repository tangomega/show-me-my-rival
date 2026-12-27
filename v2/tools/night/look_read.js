// Dev-only: do his three blows look different when he is watched? node v2/tools/night/look_read.js <out.png> <room,room..> [signs: red,gap,eye]: a row for each room: he stands, his body shows a Strike, a Guard, a Feint. With signs, the same three as lies with that sign follow.
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), path = require('path'), fs = require('fs'), cp = require('child_process');
const [out, rooms, sign = ''] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(), tmp = out + '.d'; fs.mkdirSync(tmp, { recursive: true });
  await Promise.all(rooms.split(',').map(async (id, n) => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); let err = ''; p.on('pageerror', e => { err += e.stack + '\n'; });
    await p.addInitScript(() => { window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; });
    await p.goto('file://' + (process.env.PAGE || path.resolve(__dirname, '../../night.html')) + '?seed=7&room=' + id); await p.waitForTimeout(200);
    const shots = await p.evaluate(sign => {
      const R = RIVAL, E = R.Engine, sc = R.Scenes.nfight, out = [], tick = () => { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); }, pic = () => out.push(document.getElementById('game').toDataURL('image/jpeg', 0.92)); R.Save.data.seen.rsaw = 5; R.Save.data.seen.rwatch = true;
      for (let i = 0; i < 900 && !(sc.picking && !sc.cardLines); i++) { tick(); if (sc.cardLines && i % 40 === 0) sc.key('x'); } if (sc.F.oath) { R.NightRooms.defs.oath.swear(sc.F, 2); }
      for (let i = 0; i < 60; i++) tick(); pic();
      for (const s of sign ? ['', ...sign.split(',')] : ['']) for (const k of ['S', 'G', 'F']) {
        const F = sc.F; for (let i = 0; i < 900 && !(sc.picking && !sc.phase && !sc.cardLines); i++) { tick(); if (sc.cardLines && i % 40 === 0) sc.key('x'); if (sc.picking && sc.more[0] && /^vow/.test(sc.more[0].id)) R.NightRooms.defs.oath.swear(F, 2), sc.choice = 'x'; }
        F.p.hand = { S: 2, G: 2, F: 2 }; F.r.hand = { S: 2, G: 2, F: 2 }; F.p.hp = F.p.max || 20; F.r.hp = F.r.max || 20; if (F.p.steps) F.p.steps = F.r.steps = 4; if (!F.now) { out.push(out[0]); continue; } F.read.looks = 2; R.Save.data.seen.rsaw = 9; F.read.m.sign = s || 'red'; Object.assign(F.now, { k: s ? R.Night.ANS[R.Night.ANS[k]] : k, show: k, lie: !!s }); sc.choice = 'watch'; let q = 0; for (let i = 0; i < 400 && q < 45; i++) { tick(); if (sc.phase === 'saw') q++; } pic(); sc.key(R.Night.ANS[k]); tick();
      } return out;
    }, sign);
    shots.forEach((u, i) => fs.writeFileSync(`${tmp}/${String(n).padStart(2, '0')}_${String(i).padStart(2, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'))); if (err) console.log(id, err.slice(0, 500)); await p.close();
    cp.execSync(`ffmpeg -v error -y -framerate 1 -i ${tmp}/${String(n).padStart(2, '0')}_%02d.jpg -vf "crop=iw:ih*0.6:0:ih*0.08,scale=230:-1,tile=${shots.length}x1:padding=3" -frames:v 1 ${tmp}/row${String(n).padStart(2, '0')}.png`);
  })); await b.close(); cp.execSync(`ffmpeg -v error -y -framerate 1 -pattern_type glob -i '${tmp}/row*.png' -vf "tile=2x${Math.ceil(rooms.split(',').length / 2)}:padding=4" -frames:v 1 ${out}`);
})();
