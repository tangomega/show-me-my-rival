// looks at one of the liar's rooms without a browser. node v2/tools/beats/liar_room.js <out.png> <room 1..7> [what] [zoom=1]
//   what: life (the room by itself and as it reacts, default) | enter | lost (the wrapped blow lands on you) | won (you beat it) | beat (what a won stage pays; BLOW=S|G|F) | end (the unmasking's opening, if the last room has one)
'use strict';
const path = require('path'), root = path.resolve(__dirname, '../../..'), fs = require('fs'), { sheet } = require('./sheet.js'), R = globalThis.RIVAL;
const [out, nn = '1', what = 'life', zoom = '1'] = process.argv.slice(2), n = +nn, W = 180, H = 211;
R.Save = { data: { liar: { hole: process.env.HOLE || 'S' }, seen: {} } }; R.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
const dir = path.join(root, 'v2/src/fights'); for (const f of fs.readdirSync(dir).filter(f => /^_liar_stage.*\.js$/.test(f)).sort((a, b) => (a < b ? -1 : 1))) require(path.join(dir, f));
const LS = R.LiarStage, ar = R.Places7.arena('liar', {}); ar.over = LS.over; ar.pose = LS.pose; const up = ar.update; ar.update = dt => { const a = LS.tick(dt); return up(dt) || a; };
const st = R.Beats.stage({ W, H, place: ar }), S = LS.begin(n, n - 1), GAP = [70, 56, 42, 28, 14, 0, 0]; st.dress('he', { ink: 'blade', mask: 'ink', red: 'blade' });
const lock = () => st.lock({ size: 'wide', gap: GAP[n - 1] }), pics = [], snap = () => { const f = st.frame(); pics.push({ px: Uint8Array.from(f.px), rgb: f.rgb }); }, run = s => { for (let t = 0; t < s; t += 1 / 60) st.update(1 / 60); };
const sc = { stage: st, view: {}, say() {}, L: {}, rect: { x: 0, y: 16, w: W, h: H } }, r = LS.room(n) || {};
S.got = { p: { S: 0, G: 0, F: 0 }, r: { S: 0, G: 0, F: 0 } };
const api = { sfx() {}, pic: LS.pic, P: LS.P, shake() {}, stop() {}, say() {}, hit() { this.did = true; } };
let sec = 0; const play = g => { st.lock(null); for (const x of g) { const s = typeof x === 'number' ? x : 0.1; sec += s; run(Math.max(s, 1 / 60)); if (s >= 0.05) snap(); } LS.done(sc); lock(); };
lock();
if (what === 'life') {      // at rest; a thumb down on each button; he is hit; you are hit; half his hand gone; nearly beaten
  run(0.6); snap(); run(1); snap(); run(1); snap();
  for (const k of ['S', 'G', 'F']) { S.pick = k; S.pickT = S.t; run(0.35); snap(); S.pick = null; run(0.4); }
  S.thrown = 3; S.turn = 3; S.got.p.G = 1; S.hit = { who: 'r', n: 5, t: S.t }; S.hits.r++; S.hp.r = 0.7; run(0.12); snap(); run(1); snap();
  S.thrown = 5; S.turn = 5; S.got.r.S = S.got.r.F = 1; S.hit = { who: 'p', n: 7, t: S.t }; S.hits.p++; S.hp.p = 0.6; run(0.12); snap(); run(1); snap();
  S.hits.r = 4; S.hits.p = 3; S.turn = 11; S.hp.r = 0.2; S.hp.p = 0.3; S.cloth = false; S.out = true; run(0.5); snap(); run(1.5); snap();
  for (const q of [{ you: 'S', he: 'F', won: 'you', weight: 4 }, { you: 'S', he: 'G', won: 'he', weight: 4 }]) { const p = st.play(q); run(p.sec * 0.35); snap(); run(p.sec * 0.2); snap(); run(p.sec * 0.6); snap(); }
} else if (what === 'enter') { if (r.enter) play(r.enter(sc, S, api)); }
else if (what === 'beat') { R.Engine = { shake() {} }; play(LS.won(sc, null, { size: (n - 1) / 6, blow: process.env.BLOW || 'S' })); }
else if (what === 'end') { if (LS.unmask) play(LS.unmask(sc, api)); }
else { const lost = what === 'lost', res = { won: lost ? 'r' : 'p', dmg: 6, pot: 0, p: { k: lost ? 'G' : 'S', w: 5 }, r: { k: 'F', w: 6 }, ev: [], lie: process.env.LIE ? { shows: 'G', truth: 'F' } : undefined }; if (r.wrapped) play(r.wrapped(sc, res, S, api)); if (!api.did) console.log('api.hit() was not called'); }
sheet(out, pics, W, H, 6, +zoom); console.log('room ' + n + ' ' + what + ': ' + pics.length + ' pictures' + (sec ? ', ' + sec.toFixed(1) + ' s' : ''));
