// A whole night of the built v2/night.html with a finger: from the title through six rooms, the seventh fight and its ending into the first fight of the second night. Every press is a real pointer event on the page.
// On the way it opens the menu, reads the rules, leaves to the title and goes on, starts a fight from the list, and reloads the page in the middle of a fight. It fails on a page error or when nothing moves for 90 seconds of the game.
//   node v2/tools/test_night.js [hunt duel liar cruel first firsthunt firstliar]   SEED=<n>  FROM=seven (begins at the last door)  VIEW=390x844  PAGE=../watch-night.html (the build of --watch)  SEC=<limit a night, 540>
'use strict';
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'), path = require('path');
// first: the slow beginning of a new player, the others have everything at once (?all)
const DEEDS = { hunt: ['break'], duel: ['letup'], liar: ['betray'], cruel: ['break', 'betray'], first: ['letup'], firsthunt: ['break'], firstliar: ['betray'] }, seed = +process.env.SEED || 5, limit = (+process.env.SEC || 540) * 1000, [vw, vh] = (process.env.VIEW || '390x844').split('x').map(Number);
async function night(b, form) {
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: true }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 900)));
  await p.addInitScript(s0 => { let s = s0; window.__now = 1000; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, seed);
  const url = 'file://' + path.resolve(__dirname, process.env.PAGE || '../night.html') + '?seed=' + seed + (/^first/.test(form) ? '' : '&all'), load = async () => { await p.goto(url); await p.waitForTimeout(300); await p.evaluate(boot, [DEEDS[form], form]); };
  function boot([deeds, form]) {
    const R = RIVAL, E = R.Engine, cv = document.getElementById('game'), B = window.B = { sec: 0, sig: '', quiet: 0, log: [], n: 0, ask: null, end: false, deeds, form };
    const ev = (t, x, y) => { const r = cv.getBoundingClientRect(), k = r.width / E.W; window.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: 'touch', clientX: r.left + (x + 0.5) * k, clientY: r.top + (y + 0.5) * k, button: 0, cancelable: true })); };
    const tick = n => { for (let i = 0; i < n; i++) { __now += 1000 / 30; const f = __raf; __raf = null; E.paused = false; if (f) f(__now); B.sec += 1 / 30; } }, tap = (x, y) => { ev('pointerdown', x, y); tick(2); ev('pointerup', x, y); };
    const find = (hit, want) => { const l = []; for (let y = 4; y < E.H; y += 6) for (let x = 5; x < 178; x += 8) if (hit(x, y) === want) l.push([x, y]); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
    const at = b => tap(b.x + b.w / 2, b.y + b.h / 2), any = () => tap(20 + Math.random() * 120, E.H * (0.5 + Math.random() * 0.45));
    window.go = secs => {
      const until = B.sec + secs; while (B.sec < until && !B.end) {
        tick(/^[dl]watch$/.test(E.sceneName) && R.Scenes[E.sceneName].eyes ? 3 : /^[nh]fight$/.test(E.sceneName) && R.Scenes[E.sceneName].F && R.Scenes[E.sceneName].F.watch && R.Scenes[E.sceneName].eyes ? 3 : 16); const n = E.sceneName, sc = R.Scenes[n], G = R.NightGame, st = G.state(), F = sc.F, sig = [n, F && F.turn, (n === 'hfight' || n === 'dwatch') && sc.o.i, n === 'dwatch' && F && F.p + '/' + F.r + sc.cardId + sc.choosing, n === 'lwatch' && F && [sc.i, F.hp, F.cuts, sc.choosing, sc.offer].join('/'), F && F.p && F.p.hp, F && F.t, sc.cardLines && sc.cardLines[0], st.step, st.P && st.P.at, R.SevenRun.n].join();
        if (n !== B.log[B.log.length - 1]) B.log.push(n); B.at = B.at2 || 0; B.at2 = B.sec; if (sig === B.sig) { if ((B.quiet = (B.quiet || 0) + B.sec - B.at) > 90) return 'STUCK ' + sig; } else { B.sig = sig; B.quiet = 0; } if (E.trans || E.fading) continue;
        if (R.NightMenu.open) return 'menu left open'; if (B.ask && B.ask(n, sc)) continue;
        if (n === 'title') { sc.t = Math.max(sc.t, 5); at(sc.bs[0]); }
        else if (n === 'nlist') at(sc.b[sc.b.length - 1]);
        else if (n === 'npath') { if (sc.card || sc.o.far) { any(); continue; } if (sc.gone || sc.from) continue; if (sc.sheet) { const l = sc.b2.filter(b => b.id !== '-' && (b.id !== 'back' || Math.random() < 0.2)), b = l[Math.floor(Math.random() * l.length)]; if (b.id === 'past') B.slips = (B.slips || 0) + 1; at(b); continue; } let w = null; const seen = {}; for (let y = 4; y < E.H; y += 6) for (let x = 5; x < 178; x += 8) { const h = sc.hit(x, y); if (h) (seen[h] = seen[h] || []).push([x, y]); } const ks = Object.keys(seen).filter(k => sc.o.end ? k === 'end' : sc.last ? /^seven/.test(k) : sc.d.includes(k)); w = ks[Math.floor(Math.random() * ks.length)]; const u = sc.d.length && !sc.o.end && { hunt: 0, cruel: 1 }[B.form]; if (ks.length > 1 && (u === 0 || u === 1) && ks.includes(sc.d[u])) w = sc.d[u]; if (w) tap(...seen[w][Math.floor(Math.random() * seen[w].length)]); else any(); }
        else if (n === 'nfight') {
          if (st.night > 1 && (sc.picking || F.watch && sc.open)) { B.end = true; break; }
          if (F.watch && sc.eyes && !sc.cardLines && !sc.choosing) {      // read from his body: the button that beats it, once his foot is down, now and then a wrong one
            const w = F.now && F.now.w, L = R.NightUI.layout(), btn = k => tap(31 + 'SGF'.indexOf(k) * 59, L.cards + L.cardH / 2);
            if (sc.teach) { if (sc.open && !sc.press) btn(sc.only || 'SGF'[Math.random() * 3 | 0]); } else if (sc.vow) { if (!sc.press) btn('G'); }
            else if (sc.open && w && !sc.press && sc.t > w.plant) { if (F.p.hp < 4 && F.room !== 'nave') F.p.hp += 3; if (F.turn > 30) F.r.hp = 1; btn(Math.random() < 0.9 ? R.Watch.ANSWER[w.real] : 'SGF'[Math.random() * 3 | 0]); } continue;
          }
          if (sc.choosing) { const q = find((x, y) => R.NightUI.hit(sc, x, y), B.deeds[B.n % B.deeds.length]); if (q) { tap(...q); if (sc.choice) B.n++; } else any(); }
          else if (sc.picking && !sc.cardLines) { const N = R.Night, v = (sc.more[0] || {}).id; let w; if (/^vow/.test(v)) w = v; else { const ks = N.kinds(F.p.hand); w = ks.find(a => N.winner(F, a, F.now.k) === 'p') || ks[0]; if (F.p.hp < 7 && F.room !== 'nave') F.p.hp += 6; if (F.turn > 24) F.r.hp = 1; } const q = find((x, y) => R.NightUI.hit(sc, x, y), w); if (q) tap(...q); else any(); } else if (Math.random() < 0.3) any();
        }
        else if (n === 'hfight' && F && F.watch) {                         // the Hunt read from his body
          const w = sc.b, L = R.Watch.ui.layout(); if (sc.eyes && !sc.cardLines && !sc.choosing) { if (sc.open && w && !sc.press && sc.t > w.plant - 0.1 && !F.over) { if (F.hp < 6 && F.max) F.hp += 3; tap(31 + 'SGF'.indexOf(Math.random() < 0.92 ? R.Watch.ANSWER[w.real] : 'SGF'[Math.random() * 3 | 0]) * 59, L.cards + L.cardH / 2); } }
          else tap([30, 90, 150][Math.floor(Math.random() * 3)], E.H - 70);
        }
        else if (n === 'hfight') { if (F && !F.over) { F.hp = Math.max(F.hp || 0, 8); if (F.p) F.p.hp = Math.max(F.p.hp || 0, 8); if (F.swords > 1) F.swords = 1; if (F.mine) F.mine = 6; } tap([30, 90, 150][Math.floor(Math.random() * 3)], E.H - 70); }
        else if (n === 'dwatch') {                                         // the Duel read from his body: on his stroke once his foot is down, on yours at a stance he has stood in for a moment
          const b = sc.b, q = sc.q, L = R.Watch.ui.layout(), btn = k => tap(31 + 'SGF'.indexOf(Math.random() < 0.92 ? R.Watch.ANSWER[k] : 'SGF'[Math.random() * 3 | 0]) * 59, L.cards + L.cardH / 2);
          if (sc.choosing) { const l = R.DuelFlow.choices(), d = B.deeds[0]; at(l.find(c => c.id === (sc.choosing === 'deed' ? d : d === 'letup' ? 'wait' : 'cut'))); }
          else if (sc.cardId || !sc.eyes) any();
          else if (sc.open && !sc.press && !F.over) { if (F.p < 3 && F.i < 3) F.p += 3; if (sc.kind === 'yours') { const l = q && q.l[1]; if (l && sc.t > l.t + 0.42 && (!q.l[2] || sc.t < q.l[2].t)) btn(l.k); } else if (b && sc.t > b.plant + 0.05) btn(b.real); }
        }
        else if (n === 'lwatch') {                                         // the Liar read from his body: what the red one of his three stories says, and in the last room what beats what he throws against your lie
          const X = R.LiarWatch, b = sc.b, l = X.ui.rects(), press = i => tap(l[i].x + 20, l[i].y + 20), btn = k => { const w = Math.random() < 0.92 ? R.Watch.ANSWER[k] : 'SGF'[Math.random() * 3 | 0]; for (let i = 0; i < 3; i++) if (X.ui.kindAt(sc, i) === w) { press(i); return; } };
          if (sc.choosing) { const q = find((x, y) => !!X.ui.chosen(y), true); if (q) tap(...q); }
          else if (sc.offer) { if (sc.open) press(1); }
          else if (!sc.eyes || !sc.open || !b) any();
          else if (!sc.press && !F.over) { if (F.hp < 4) F.hp += 3; if (b.yours) { if (sc.shown === null) press(Math.random() * 3 | 0); else if (sc.q && sc.t > sc.q.at + 0.45) btn(sc.q.he); } else if (!b.gun && sc.t > b.know + 0.2 * b.s) btn(b.real); }
        }
        else if (n === 'fight') { if (F && sc.picking && !sc.cardLines) { F.r.hp = Math.min(F.r.hp, 3); if (!F.over) F.p.hp = Math.max(F.p.hp, 12); tap([30, 90, 150][Math.floor(Math.random() * 3)], sc.handY + sc.handH / 2); } else if (Math.random() < 0.5) { const x = 20 + Math.random() * 130, y = E.H * (0.45 + Math.random() * 0.5); ev('pointerdown', x, y); tick(Math.random() < 0.3 ? 80 : 2); ev('pointerup', x, y); } }
        else if (n === 'njournal') { if (sc.t > 0.6) at(Math.random() < 0.15 ? sc.b[0] : sc.b[sc.b.length - 1]); }
        else if (n === 'nfile' || n === 'npage') { if (sc.t > 3) at(sc.b[0]); } else if (sc.up) any();
      } return B.end ? 'END' : '';
    };
    window.menu = id => { const c = [172, (E.safe.top || 0) + 42]; tap(...c); tick(8); if (!R.NightMenu.open) return 'the menu did not open in ' + E.sceneName; const t = E.time; tick(30); if (E.time !== t) return 'the game goes on under the menu'; const h = 22, n = 6, y0 = Math.round((E.H - n * (h + 5)) / 2) + 8, k = ['go', 'how', 'file', 'mute', 'notes', 'out'].indexOf(id); tap(90, y0 + k * (h + 5) + 12); tick(4); if (id === 'how' || id === 'file') { for (let i = 0; i < 12; i++) { tap(90, 60); tick(3); } tap(90, y0 + 12); } tick(4); return R.NightMenu.open ? 'the menu did not close after ' + id : ''; };
  }
  await load(); if (process.env.FROM === 'seven') await p.evaluate(() => { const R = RIVAL; go(1); R.NightGame.fresh(); const S = R.NightGame.state(), P = S.P; for (let i = 0; i < 6; i++) { const k = R.Path.doors(P)[i % 2], d = B.deeds[i % B.deeds.length]; R.Path.won(P, k); S.tonight[k] = d; S.all[d]++; S.deeds.push({ room: P.nodes[k].room, deed: d, hurt: 0.5 }); } if (B.form === 'duel') P.end = -3; if (B.form === 'cruel') P.end = 3; S.step = 'seven'; R.NightGame.step(); });
  const t0 = Date.now(), did = {}; let r = '', bad = '';
  while (!r && !bad && !errs.length && Date.now() - t0 < limit) {
    r = await p.evaluate(() => go(20)); if (r && r !== 'END') { bad = r; break; } if (r) break;
    const s = await p.evaluate(() => ({ n: RIVAL.Engine.sceneName, way: (RIVAL.NightGame.state().P || { way: [] }).way.length, step: RIVAL.NightGame.state().step, busy: RIVAL.Engine.trans || RIVAL.Engine.fading }));
    if (s.busy) continue;
    if (/fight|[dl]watch/.test(s.n) && !did['how ' + s.n]) { did['how ' + s.n] = 1; bad = await p.evaluate(() => menu('how')) || (s.n === 'nfight' ? await p.evaluate(() => menu('file')) : ''); }
    else if (s.n === 'nfight' && s.way >= 2 && !did.out) { did.out = 1; bad = await p.evaluate(() => menu('out')) || await p.evaluate(w => { let q = ''; const R = RIVAL; B.ask = (n, sc) => { if (n === 'title' && !window.listed) { window.listed = 1; sc.t = 5; const b = sc.bs.find(b => b.id === 'list'); const r = document.getElementById('game').getBoundingClientRect(), k = r.width / 180; ['pointerdown', 'pointerup'].forEach(t => window.dispatchEvent(new PointerEvent(t, { pointerId: 1, clientX: r.left + (b.x + 9) * k, clientY: r.top + (b.y + 9) * k }))); return true; } return false; }; q = go(8); if (!window.listed) q = q || 'never came to the title'; B.ask = null; q = q || go(3); const g = R.NightGame.state(); if (!q && (g.P || { way: [] }).way.length !== w) q = 'the night was lost at the title'; return q; }, s.way); }
    else if (s.n === 'nfight' && s.way >= 3 && !did.load) { did.load = 1; await load(); const w = await p.evaluate(() => { go(6); return RIVAL.NightGame.state().P.way.length; }); if (w !== s.way) bad = 'a reload lost the night: ' + w + ' rooms instead of ' + s.way; }
    else if ((s.n === 'hfight' || s.n === 'fight' || s.n === 'dwatch' || s.n === 'lwatch') && !did.load7) { did.load7 = 1; await load(); const w = await p.evaluate(() => { go(14); return RIVAL.Engine.sceneName + ' ' + RIVAL.NightGame.state().step; }); if (!/seven$/.test(w)) bad = 'a reload lost the seventh fight: ' + w; }
  }
  const q = await p.evaluate(() => ({ lesson: RIVAL.Save.data.seen.watch, log: B.log.join(' > ').slice(-300), notes: RIVAL.Notes.text().split('\n').slice(-26).join('\n     '), wait: Object.keys(RIVAL.Audio && RIVAL.Audio._silent || {}) })); await ctx.close();
  const ok = r === 'END' && !errs.length && !bad; console.log((ok ? 'ok    ' : 'WRONG ') + form + (q.lesson ? ', with the lesson' : '') + ' ' + Math.round((Date.now() - t0) / 1000) + ' s ' + (bad || (r ? '' : errs.length ? '' : 'out of time')) + '\n     ' + q.log + '\n     ' + q.notes + (errs.length ? '\n     ' + errs.join('\n     ') : '')); return ok;
}
(async () => { const l = process.argv.slice(2), b = await pw.chromium.launch(), r = await Promise.all((l.length ? l : Object.keys(DEEDS)).map(f => night(b, f).catch(e => { console.log('WRONG ' + f + ' ' + e.message.slice(0, 900)); return false; }))); await b.close(); process.exit(r.every(Boolean) ? 0 : 1); })();
