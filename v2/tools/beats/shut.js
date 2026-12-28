// looks at any scene of held drawings without a browser. node v2/tools/beats/shut.js out.png <id, e.g. shut_kiln or win> <blow S|G|F> [size 0..1] [zoom] [height]
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '../../..'), dir = path.join(root, 'v2/src/beats');
globalThis.RIVAL = globalThis.RIVAL || {}; require(path.join(root, 'v2/src/art/mask.js')); for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) require(path.join(dir, f));
const { sheet } = require('./sheet.js'), B = RIVAL.Beats;
const PAL = {   // the rooms' own colours (v2/src/fights/<room>.js)
  bell: { paper: '#bcc6d6', mid: '#5f6b8c', ink: '#10131e', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#d7a544', edge: '#10131e' },
  wake: { paper: '#d8d3c3', mid: '#8c897b', ink: '#15130f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#e4b24e', edge: '#15130f' },
  moon: { paper: '#e2c8b6', mid: '#a4655b', ink: '#160c0f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#b3312b', edge: '#160c0f' } };
const [out, id = 'win', blow = 'S', size = '0.5', zoom = '1', high = '390'] = process.argv.slice(2), W = 180, H = +high;
const R7 = RIVAL.Places7 && RIVAL.Places7.look.rooms || {}, short = id.replace(/^shut_/, ''), key = short === 'tower' ? 'bell' : short;
const pal = Object.assign({}, PAL.wake, R7[key] && R7[key].pal || {}), room = id;
const st = B.stage({ W, H, place: { pal: pal, back: d => { d.fill('paper'); d.floor('ink'); } } });
const shots = B.moments[id]({ blow, ending: 'G', size: +size, n: 3, of: 6, W, H }), r = st.reel(shots), pics = [];
console.log(room, shots.length, 'drawings,', r.sec.toFixed(2), 's', r.cues.map(c => c.name + '@' + c.t.toFixed(2)).join(' '));
if (out.endsWith('.rgb')) { const fd = fs.openSync(out, 'w'), fb = Buffer.alloc(W * H * 3); for (let t = 0; t < r.sec; t += 1 / 30) { st.update(1 / 30); const f = st.frame(); for (let i = 0; i < W * H; i++) { const c = f.rgb[f.px[i]]; fb[i * 3] = c[0]; fb[i * 3 + 1] = c[1]; fb[i * 3 + 2] = c[2]; } fs.writeSync(fd, fb); } }
else { let last = -1; st.update(0.0001); for (let t = 0; t < r.sec; t += 1 / 120) { const d = st.drawn(), f = st.frame(); if (st.drawn() !== d) pics.push({ px: Uint8Array.from(f.px), rgb: f.rgb }); st.update(1 / 120); } sheet(out, pics, W, H, Math.min(8, pics.length), +zoom); console.log(pics.length, 'pictures'); }
