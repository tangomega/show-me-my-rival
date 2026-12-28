// Dev-only: how long the fight stands still for the player, and why. Plays the rooms on a stepped clock with ordinary hands and counts the seconds in which no press counts, by what was playing then.
// node v2/tools/liar/dead.js page=<watch-night.html> [rooms=1,2,3,4,5,6,7] [seeds=3] [skill=0.8] [seen=1: nothing is explained any more] [rests=1: every rest by itself]
'use strict';
const cp = require('child_process'), path = require('path'), pw = require(cp.execSync('npm root -g').toString().trim() + '/playwright');
const o = { page: '', rooms: '1,2,3,4,5,6,7', seeds: 3, skill: 0.8, seen: 1, rests: 0 }; for (const a of process.argv.slice(2)) { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); }
(async () => {
  const b = await pw.chromium.launch(), one = async (room, seed) => {
    const p = await b.newPage({ viewport: { width: 360, height: 720 } }), err = []; p.on('pageerror', e => err.push(e.stack)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
    await p.addInitScript(seed => { let s = seed; window.__now = 1000; window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = f => { window.__raf = f; return 1; }; performance.now = () => window.__now; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, seed);
    await p.goto('file://' + path.resolve(o.page) + '?liar=' + room + '&seed=' + seed); await p.waitForTimeout(150);
    const r = await p.evaluate(([room, seed, skill, all]) => {
      const R = RIVAL, sc = R.Scenes.lwatch, W = R.Watch, LF = R.LiarFlow, T = {}, N = {}, lost = [], L = [], st = ['rest']; let s = seed * 7919 + 1, k = 0, open = 0, end = null, q0 = null; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      R.Fort.rooms.liar.enter = function* () { yield 0.01; }; R.Liar7.rooms[room].enter = null; if (all) R.Save.data.seen = new Proxy({}, { get: () => true, set: () => true });
      for (const n of ['quick', 'yours', 'his', 'aside', 'still', 'shot', 'again', 'rule', 'won', 'lost', 'show', 'last']) { const f = LF[n]; if (f) LF[n] = function* () { const top = st.length === 1; if (top) { st.push(n); N[n] = (N[n] || 0) + 1; } try { return yield* f.apply(this, arguments); } finally { if (top) st.pop(); } }; }
      R.LiarGame.room = null; for (; k < 60 * 150 && !end; k++) {
        window.__now += 1000 / 60; const f = window.__raf; window.__raf = null; R.Engine.paused = false; f && f(window.__now); if (R.Engine.sceneName !== 'lwatch') continue; if (sc.i !== room - 1 || sc.F.over) { end = sc.F.over ? sc.F.over.winner : 'p'; break; }
        { const S = sc.stage, x0 = S.kit.cam.foc; if (sc.open && !sc.press && sc.i < 6 && sc.t > 0.3 && (Math.abs(S.V.x - x0) > 78 || S.V.hidden || Math.abs(S.V.x - S.P.x) > 110 || S.V.x < S.P.x)) lost.push([room, seed, (k / 60).toFixed(1), S.P.x | 0, S.V.x | 0, x0 | 0].join(' ')); }
        if (sc.open && !sc.press) open++; else { const n = st[st.length - 1] + (st.length === 1 && sc.press ? ' (his blow after your press)' : ''); T[n] = (T[n] || 0) + 1; if (st.length === 1) { if (!q0 || q0.b !== sc.b) { q0 = { b: sc.b, n: 0, t: k, r: sc.b && sc.b.rest, f: sc.b && (sc.b.first ? 'first' : sc.b.gun ? 'gun' : '') }; L.push(q0); } q0.n++; } }
        const q = sc.b; if (!sc.eyes || !sc.open || !q || sc.press) continue; if (q.yours) { if (sc.shown === null) { if (k % 20 === 0) sc.key('sgf'[rnd() * 3 | 0]); } else if (sc.q && sc.t > sc.q.at + 0.45) sc.key(W.ANSWER[sc.q.he].toLowerCase()); continue; }
        if (q.m === undefined) q.m = rnd() < skill; if (q.gun) { if (!q.m && sc.t > 1) sc.key('s'); continue; } const want = q.m ? W.ANSWER[q.real] : W.ANSWER[W.ANSWER[q.real]]; if (sc.t > q.know + 0.25 * q.s) for (let i = 0; i < 3; i++) if (R.LiarWatch.ui.kindAt(sc, i) === want) { const c = R.LiarWatch.ui.rects()[i]; sc.down(c.x + 20, c.y + 20); break; }
      } return { lost, L: L.map(q => q.f + ' ' + (q.n / 60).toFixed(2) + ' of ' + (q.r || 0).toFixed(2)), T, N, open, k, end };
    }, [room, seed, +o.skill, +o.seen]); await p.close(); r.err = err; return r;
  };
  for (const room of o.rooms.split(',').map(Number)) { const T = {}, N = {}; let open = 0, k = 0, e = []; for (let s = +(o.first || 1); s < +(o.first || 1) + +o.seeds; s++) { const r = await one(room, s); for (const n in r.T) T[n] = (T[n] || 0) + r.T[n]; for (const n in r.N) N[n] = (N[n] || 0) + r.N[n]; open += r.open; k += r.k; e = e.concat(r.err); if (r.lost.length) console.log('  OUT OF THE PICTURE (room, seed, second, you, him, camera): ' + r.lost.length + ' times, first ' + r.lost[0]); if (o.rests) console.log('  ' + r.L.join(' | ')); }
    const blows = ['quick', 'yours', 'his', 'aside', 'still', 'shot'].reduce((a, n) => a + (N[n] || 0), 0); console.log(`room ${room}: ${(k / 60 / o.seeds).toFixed(0)} s, ${(blows / o.seeds).toFixed(0)} blows, one every ${(k / 60 / blows).toFixed(1)} s, buttons live ${(100 * open / k).toFixed(0)}%   ` + Object.keys(T).sort((a, b) => T[b] - T[a]).map(n => `${n} ${(T[n] / 60 / o.seeds).toFixed(1)}s` + (N[n] ? ` (${(T[n] / 60 / N[n]).toFixed(1)} each)` : '')).join(', ')); if (e.length) console.log([...new Set(e)].slice(0, 2).join('\n')); }
  await b.close();
})();
