// checks the places of fight 7: node v2/tools/test_places7.js
'use strict';
const path = require('path'), fs = require('fs'), dir = path.resolve(__dirname, '../src/beats');
globalThis.RIVAL = {}; for (const f of fs.readdirSync(dir).sort()) if (f.endsWith('.js')) require(path.join(dir, f));
const B = RIVAL.Beats, P = RIVAL.Places7; let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const run = (st, sec) => { for (let t = 0; t < sec; t += 1 / 60) { st.update(1 / 60); st.frame(); } };
const count = f => { const s = new Set(); for (let i = 0; i < f.px.length; i++) s.add(f.px[i]); return s; };
for (const form of P.forms) for (const H of [200, 240, 280]) {
  const own = Object.keys(P.look.arenas[form].pal).length;                                // colours above this number belong to a room
  for (let b = 0; b < 4; b++) { const st = B.stage({ W: 180, H, place: P.arena(form, { broken: b }) }), f = st.frame(); ok(f.px.length === 180 * H, form + ' size'); ok(!count(f).has(0), form + ' ' + b + ' leaves no pixel unpainted'); ok(f.rgb.every(c => c && c.length === 3 && c.every(v => v >= 0 && v <= 255)), form + ' colours'); }
  for (const room of P.rooms) for (const side of [1, -1]) {
    const place = P.arena(form), st = B.stage({ W: 180, H, place }), before = Uint8Array.from(st.frame().px);
    ok(place.slip(room, { x: 10 * side, y: 44, ang: 70, side }) > 0, 'slip returns its length'); ok(place.slipping() === room, 'slipping');
    run(st, 0.5); const f = st.frame(); let other = 0, sideOk = 0;
    for (let i = 0; i < f.px.length; i++) if (f.px[i] > own) { other++; if ((i % 180 > 90) === (side > 0)) sideOk++; }
    ok(other > 180 * H * 0.2 && other < 180 * H * 0.8, form + '/' + room + ' stands on about half the picture (' + other + ')'); ok(sideOk > other * 0.7, form + '/' + room + ' stands on his side');
    st.play({ you: 'S', he: 'F', won: 'you', weight: 5 }); run(st, 2);
    place.close(); run(st, 0.5); ok(place.slipping() === null && place.broken === 1, 'closed, one step broken');
    const g = st.frame(); let diff = 0, room2 = 0; for (let i = 0; i < g.px.length; i++) { if (g.px[i] !== before[i]) diff++; if (g.px[i] > own) room2++; }
    ok(room2 === 0, 'nothing of the room is left'); ok(diff > 0, 'the arena is not as it was');
  }
  const place = P.arena(form), st = B.stage({ W: 180, H, place });
  for (let k = 0; k < 5; k++) { place.slip('kiln', { x: k * 5 }); run(st, 0.4); place.close(); run(st, 0.4); }
  ok(place.broken === 3 && place.scars().length === 3, 'at most three steps broken and three scars');
  const copy = P.arena(form); copy.set(place.broken, place.scars()); const st2 = B.stage({ W: 180, H, place: copy }); st.skip(); st.setSize('mid'); st2.setSize('mid'); st.setStance('A'); st2.setStance('A');
  ok(Buffer.compare(Buffer.from(st.render(st.timeline() ? null : { you: B.stances.A, he: Object.assign({}, B.stances.A, { x: 60, f: -1 }), cam: { x: 0, y: 46, z: 1 }, fx: {} }).px), Buffer.from(st2.render({ you: B.stances.A, he: Object.assign({}, B.stances.A, { x: 60, f: -1 }), cam: { x: 0, y: 46, z: 1 }, fx: {} }).px)) === 0, form + ' set() stands a saved arena exactly');
  const w = P.walk({ tapped: () => false }, place, {}); let steps = 0, r; while (!(r = w.next()).done) { steps++; st.update(1 / 60); st.frame(); }
  ok(r.value === true && steps >= 170 && steps <= 190, 'the walk takes three seconds (' + steps + ' frames)');
  const w2 = P.walk({ tapped: () => true }, place, { skip: true }); w2.next(); ok(w2.next().done || w2.next().done, 'a tap skips the walk');
  place.moon(true); place.gun(0); st.frame(); ok(true, 'moon and gun draw');
}
console.log(bad ? bad + ' of ' + n + ' checks FAILED' : 'places7: all ' + n + ' checks passed'); process.exit(bad ? 1 : 0);
