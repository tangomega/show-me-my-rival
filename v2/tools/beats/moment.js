// looks at a staged moment without a browser. node v2/tools/beats/moment.js out.png <bell|wake|moon|nave|kiln|feast> [ending S|G|F] [zoom] [height, 330 = a whole phone screen]   SIDE=r: the version in which he wins   (out.rgb: a film at 30 a second)
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '../../..'), dir = path.join(root, 'v2/src/beats');
globalThis.RIVAL = globalThis.RIVAL || {}; require(path.join(root, 'v2/src/art/mask.js')); for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) require(path.join(dir, f));
const { sheet } = require('./sheet.js'), B = RIVAL.Beats;
const PAL = {   // the rooms' own colours (v2/src/fights/<room>.js)
  bell: { paper: '#bcc6d6', mid: '#5f6b8c', ink: '#10131e', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#d7a544', edge: '#10131e' },
  wake: { paper: '#d8d3c3', mid: '#8c897b', ink: '#15130f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#e4b24e', edge: '#15130f' },
  nave: { paper: '#cfd2d4', mid: '#8a9099', ink: '#14161b', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#ecc66c', edge: '#14161b' },
  feast: { paper: '#e7d3a6', mid: '#a9783b', ink: '#1b120c', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#f6f1e2', edge: '#1b120c' },
  kiln: B.places && B.places.kiln && B.places.kiln.pal,
  moon: { paper: '#e2c8b6', mid: '#a4655b', ink: '#160c0f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#b3312b', edge: '#160c0f' } };
const [out, room = 'bell', ending = '', zoom = '1', high = '330'] = process.argv.slice(2), W = 180, H = +high;
const st = B.stage({ W, H, form: room, place: { pal: PAL[room], back: d => { d.fill('paper'); d.floor('ink'); } } });
const shots = B.moments[room]({ side: process.env.SIDE || 'p', ending: ending || null, W, H }), r = st.reel(shots), pics = [];
console.log(room, shots.length, 'drawings,', r.sec.toFixed(2), 's', r.cues.map(c => c.name + '@' + c.t.toFixed(2)).join(' '));
if (out.endsWith('.rgb')) { const fd = fs.openSync(out, 'w'), fb = Buffer.alloc(W * H * 3); for (let t = 0; t < r.sec; t += 1 / 30) { st.update(1 / 30); const f = st.frame(); for (let i = 0; i < W * H; i++) { const c = f.rgb[f.px[i]]; fb[i * 3] = c[0]; fb[i * 3 + 1] = c[1]; fb[i * 3 + 2] = c[2]; } fs.writeSync(fd, fb); } }
else { let last = -1; st.update(0.0001); for (let t = 0; t < r.sec; t += 1 / 120) { const d = st.drawn(), f = st.frame(); if (st.drawn() !== d) pics.push({ px: Uint8Array.from(f.px), rgb: f.rgb }); st.update(1 / 120); } sheet(out, pics, W, H, Math.min(8, pics.length), +zoom); console.log(pics.length, 'pictures'); }
