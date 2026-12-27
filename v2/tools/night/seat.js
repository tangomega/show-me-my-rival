// Dev-only: a seat for a test player who cannot hold a phone. It keeps one game open and answers each press with what was said and a picture.
//   node v2/tools/night/seat.js serve <port> <out dir> [seed]       keeps the game open
//   node v2/tools/night/seat.js <port> <press>                       S G F | look (a closer look: ask for 'closer') | bet let eat burn yield | break letup betray | up down whole lastdoor | ok (tap) | look
// Every press writes <out>/NNN-screen.png (the screen now) and, when something moved, <out>/NNN-moves.png (up to 12 moments on the way, left to right).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), a = process.argv.slice(2);
if (a[0] !== 'serve') { http.get({ port: +a[0], path: '/' + encodeURIComponent(a[1] || 'look') }, r => { let s = ''; r.on('data', d => { s += d; }); r.on('end', () => console.log(s)); }).on('error', e => console.log('the seat is empty: ' + e.message)); return; }
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), out = a[2], seed = a[3] || '1';
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); let n = 0, err = '', busy = Promise.resolve();
  p.on('pageerror', e => { err += e.stack + '\n'; }); fs.mkdirSync(out, { recursive: true });
  await p.addInitScript(() => { window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; const t = Date.now(); Date.now = () => t + window.__now; });
  await p.goto('file://' + (process.env.PAGE || path.resolve(__dirname, '../../night.html')) + '?seed=' + seed + (process.env.QUERY ? '&' + process.env.QUERY : '')); await p.waitForTimeout(500);
  await p.evaluate(() => {
    const R = RIVAL, E = R.Engine, c = () => document.getElementById('game'); window.said = []; let last = null, card = null;
    const small = () => { const k = document.createElement('canvas'), s = c(); k.width = 240; k.height = Math.round(240 * s.height / s.width); k.getContext('2d').drawImage(s, 0, 0, k.width, k.height); return k; };
    window.state = () => { const S = R.Scenes, n = E.sceneName, f = S.nfight; if (E.trans || E.fading) return null;
      if (n === 'title') return ['ok', 'mute']; if (n === 'nmap') return S.nmap.gone ? null : S.nmap.s.open.slice(); if (n === 'npath') { const q = S.npath; return q.gone ? null : q.far && q.o.far ? null : q.card ? ['ok'] : q.o.end ? ['ok'] : q.sheet ? q.b2.filter(b => b.id !== '-').map(b => ({ fight: 'goin', slip: 'slippast', back: 'back' }[b.id])) : q.last ? ['lastdoor'] : ['up', 'down', 'whole']; } if (n === 'nfile') return S.nfile.t > 8 ? ['ok'] : null; if (n === 'njournal') return S.njournal.t > 3 ? ['ok'] : null; if (n === 'npage') return S.npage.t > 1.5 ? ['ok'] : null; if (n === 'nmask') return S.nmask.ask ? ['ok'] : null;
      if (n === 'fight') { const q = S.fight; if (q.cardLines) return ['ok']; const d = R.Duel.deeds && R.Duel.deeds(), k = q.def.form === 'duel' && R.Duel.asks(q); if (d) return d.map(b => b.id); if (k && k.pick) return k.pick.map(b => b.k); if (k && k.thumb) return ['hold', 'cut']; if (q.cover && q.F.room.open) return ['tap', 'hold']; return q.picking && q.choice === null ? ['S', 'G', 'F'].filter(b => R.Rule.can(q.F, 'p', b)).concat(k && k.let ? ['letgo'] : [], k && k.own ? ['other'] : []) : null; }
      if (n === 'nfight') { if (f.cardLines) return ['ok']; if (f.choosing) return ['break', 'letup', 'betray'].filter(q => f.kneel[q]); const h = R.Night.kinds(f.F.p.hand); if (f.picking) return h.concat(f.more.filter(m => !m.off).map(m => m.id === 'look' ? 'closer' : m.id)); } return null; };
    window.press = k => { const S = R.Scenes, n = E.sceneName, f = S.nfight, q = state() || []; if (q.indexOf(k) < 0) return 'you cannot press that now. You can press: ' + q.join(' '); window.shots = []; window.idle = 0; window.still = 0; if (k === 'closer') k = 'look';
      if (n === 'fight') { const q = S.fight, d = R.Duel.deeds && R.Duel.deeds(), z = q.def.form === 'duel' && R.Duel.asks(q), at = b => { q.down(b.x + 9, b.y + 9); q.up(b.x + 9, b.y + 9); }; if (q.cardLines) q.key('x'); else if (d) at(d.find(b => b.id === k)); else if (z && z.pick) at(z.pick.find(b => b.k === k)); else if (k === 'hold') { q.held = true; window.hold = 9999; } else if (k === 'cut') { q.held = true; window.hold = 12; } else if (k === 'letgo') at(z.let); else if (k === 'other') at(z.own); else q.key(k); return ''; }
      if (n === 'title') S.title.press('go'); else if (n === 'nmap') S.nmap.leave(k); else if (n === 'npath') S.npath.key(S.npath.sheet && ({ goin: '1', slippast: '2', back: String(S.npath.b2.length) })[k] || { up: '1', down: '2', whole: 'w', lastdoor: '1', ok: 'x' }[k]); else if (n === 'nfight' && 'SGF'.indexOf(k) < 0 && !f.cardLines && !f.choosing) { const L = R.NightUI.layout(), m = f.more, i = m.map(x => x.id).indexOf(k), w = 176 / m.length; f.down(2 + (i + 0.5) * w, L.more + 6); f.up(2 + (i + 0.5) * w, L.more + 6); }
      else S[n].key({ break: '1', letup: '2', betray: '3' }[k] || k); return ''; };
    window.go = N => { for (let i = 0; i < N; i++) { window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; E.paused = false; if (f) f(window.__now); window.idle++; if (window.hold && (--window.hold <= 0 || window.idle > 40 && !(state() || []).includes('hold'))) { window.hold = 0; R.Scenes.fight.held = false; } window.still = state() ? (window.still || 0) + 1 : 0; const sc = E.scene || R.Scenes[E.sceneName], F = R.Scenes[E.sceneName] || {}; if (F.line && F.line !== last) { said.push(F.line); last = F.line; } if (!F.line) last = null; if (F.cardLines && F.cardLines !== card) { card = F.cardLines; said.push('CARD: ' + card.join(' / ')); }
      if (idle % 12 === 0 && shots.length < 400) shots.push(small()); if (still > 55 && !window.hold) return true; } return false; };
    window.shots = []; window.idle = 0;
    window.sheet = () => { let s = shots; if (s.length < 4) return null; const m = Math.min(12, s.length), k = document.createElement('canvas'), W = s[0].width, H = s[0].height; k.width = 6 * W; k.height = Math.ceil(m / 6) * H; const g = k.getContext('2d'); for (let i = 0; i < m; i++) g.drawImage(s[Math.floor(i * (s.length - 1) / (m - 1))], (i % 6) * W, Math.floor(i / 6) * H); shots = []; return k.toDataURL('image/png'); };
  });
  const save = (f, u) => fs.writeFileSync(path.join(out, f), Buffer.from(u.split(',')[1], 'base64'));
  const act = async k => {
    let t = ''; if (k !== 'look') { t = await p.evaluate(x => press(x), k); if (t) return t; }
    for (let i = 0; i < 90; i++) if (await p.evaluate(() => go(120)) || err) break;
    const id = String(++n).padStart(3, '0'), r = await p.evaluate(() => ({ said: said.splice(0), can: state(),  u: document.getElementById('game').toDataURL('image/png'), m: sheet() }));
    save(id + '-screen.png', r.u); if (r.m && k !== 'look') save(id + '-moves.png', r.m); fs.appendFileSync(path.join(out, 'log.txt'), k + '\n' + r.said.map(s => '   ' + s).join('\n') + '\n');
    return (r.said.length ? 'said: ' + r.said.join('\n      ') + '\n' : '') + 'screen: ' + path.join(out, id + '-screen.png') + (r.m && k !== 'look' ? '\nhow it moved: ' + path.join(out, id + '-moves.png') : '') + '\nyou can press: ' + (r.can || []).join(' ') + (err ? '\nPAGE ERROR ' + err.slice(0, 600) : '');
  };
  http.createServer((q, s) => { busy = busy.then(() => act(decodeURIComponent(q.url.slice(1)))).catch(e => 'seat error ' + e.message).then(t => { s.end(t); }); }).listen(+a[1], '127.0.0.1', () => console.log('open'));
})();
