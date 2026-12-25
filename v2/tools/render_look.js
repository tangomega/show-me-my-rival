// Draws the Cruel's stage for one step without a browser: a strip of moments (still, wind-up, strike, hit, after,
// rest, then the same won by the player, then five frames of the look's `become`).
//   node v2/tools/render_look.js <step 1..7> [out.png] [endings=SFSSFS] [most=S] [scale=2]
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..');
const { canvas, png } = require('./render_under.js'), R = globalThis.RIVAL;
const step = +(process.argv[2] || 1), out = process.argv[3] || path.join(__dirname, 'out', 'look' + step + '.png'), args = {};
process.argv.slice(4).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
R.Font = { draw(g, s, x, y, c, o) { const k = (o && o.scale) || 1; R.D.rect(g, x - String(s).length * 2 * k, y, String(s).length * 4 * k, 6 * k, c); }, wrap(s) { return [s]; } };      // the real font needs a browser: text is a bar here
R.Engine = { W: 180, H: 320, time: 0, shake() {}, hitStop() {}, co() {} }; R.Save = { data: { seen: {} } }; R.Fights = { add(d) { return d; } }; R.Game = {}; R.Rule = R.Rule || {}; R.Cruel = R.Cruel || { pinOf() { return null; }, left() { return 6; }, why() { return null; } };
const fdir = path.join(root, 'v2/src/fights');
['_unmask.js', 'cruel.js'].concat(fs.readdirSync(fdir).filter(f => /^cruel_look.*\.js$/.test(f)).sort()).forEach(f => require(path.join(fdir, f)));
const W = 180, H = 199, rec = { endings: (args.endings || 'SFSSFS').split(''), most: args.most || 'S', open: 'S' };
const stage = R.CruelScreen.stage({ W, H }, rec, step), frames = [];
const wrap = c => { c.g.save = c.g.restore = c.g.beginPath = c.g.rect = c.g.clip = function () {}; return c; };
function adv(sec) { for (let t = 0; t < sec - 1e-9; t += 1 / 60) { R.Engine.time += 1 / 60; stage.update(1 / 60); } }
function snap(label) { const c = wrap(canvas(W, H)); stage.draw(c.g, 0, 0); frames.push(c); }
stage.rival('hold', 'G'); adv(0.6); snap('still'); adv(0.5); snap('still2');
let p = stage.play({ you: 'G', he: 'S', won: 'he', weight: 6, shown: 6 }), hit = p.cues[1].t;
adv(0.2); snap(); adv(hit - 0.2 - 0.05); snap(); adv(0.1); snap(); adv(0.3); snap(); adv(p.sec - hit - 0.35 + 0.3); snap();
p = stage.play({ you: 'S', he: 'F', won: 'you', weight: 4, shown: 4 }); hit = p.cues[1].t;
adv(hit - 0.05); snap(); adv(0.1); snap(); adv(p.sec - hit + 0.4); snap();
const look = R.CruelLooks[step];
if (look && look.become) {                                             // run the generator as the engine would
  const sc = { stage, rect: { x: 0, y: 0, w: W, h: H }, say() {}, tapped() { return false; }, taps: 0, held: false, hud: true }, gen = look.become(sc, stage.st), shots = []; let total = 0, wait = 0, cond = null, done = false, guard = 0;
  const tick = () => { R.Engine.time += 1 / 60; stage.update(1 / 60); total += 1 / 60; };
  const all = [];
  while (!done && guard++ < 60 * 30) { if (wait > 0) { wait -= 1 / 60; tick(); } else if (cond && !cond()) tick(); else { cond = null; const r = gen.next(); if (r.done) done = true; else if (typeof r.value === 'function') cond = r.value; else { wait = +r.value || 0; if (!wait) tick(); } } if (guard % 6 === 0) { const c = wrap(canvas(W, H)); stage.draw(c.g, 0, 0); all.push(c); } }
  for (let i = 1; i <= 5; i++) frames.push(all[Math.min(all.length - 1, Math.floor(all.length * i / 5.2))] || frames[0]);
  console.log('become: ' + total.toFixed(1) + ' s');
}
const sheet = canvas(W * frames.length + (frames.length - 1) * 2, H);
frames.forEach((f, i) => { for (let y = 0; y < H; y++) f.d.copy(sheet.d, (y * sheet.w + i * (W + 2)) * 3, y * W * 3, (y + 1) * W * 3); });
png(sheet, +(args.scale || 2), out); console.log(out + '  ' + frames.length + ' frames');
