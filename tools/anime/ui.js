// letters, move signs and drawn effects on the finished picture
'use strict';
const fs = require('fs'), path = require('path'), R = RIVAL, M = Math, src = f => fs.readFileSync(path.resolve(__dirname, '../../src/art', f), 'utf8');
const FONT = (0, eval)('({' + /var G = \{([\s\S]*?)\n  \};/.exec(src('font.js'))[1] + '})'), Q = R.Pal.R7, C = R.Pal.C;
const ICON = {}; for (const k of 'SGF') ICON[k] = (0, eval)('[' + new RegExp('icon_' + k + ': \\[([\\s\\S]*?)\\]').exec(src('icons.js'))[1] + ']');
const IC = { j: 10, i: 9, 9: 9, 8: 7, p: 24, d: 25, s: 28, r: 27, q: 26, u: 30, t: 29 }, MC = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
const set = (c, x, y, i) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < c.W && y < c.H) c.px[y * c.W + x] = i; }, box = (c, x, y, w, h, i) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) set(c, x + a, y + b, i); };
const width = s => [...s].reduce((n, k) => n + (k === ' ' ? 3 : FONT[k].split('/')[0].length) + 1, -1);
function text(c, s, x, y, i, back) { const w = width(s); x = M.round(x - w / 2); if (back !== undefined) box(c, x - 3, y - 2, w + 6, 11, back); for (const k of s) { if (k === ' ') { x += 4; continue; } const g = FONT[k].split('/'); g.forEach((r, b) => [...r].forEach((q, a) => { if (q === '#') set(c, x + a, y + b, i); })); x += g[0].length + 1; } }
// his stance and your three buttons. down: the button pressed
function choice(c, tell, down, up) {
  const y0 = c.H - 74 + M.round((1 - up) * 80); box(c, 0, y0 - 6, c.W, 90, 1); box(c, 0, y0 - 6, c.W, 1, 5);
  'SGF'.split('').forEach((k, i) => { const x = 6 + i * 57, on = down === k, y = y0 + (on ? 2 : 0); box(c, x, y, 54, 60, on ? MC[k] : down ? 4 : 25); box(c, x + 1, y + 1, 52, 58, on ? 4 : 2); if (on) box(c, x + 2, y + 2, 50, 56, 3); ICON[k].forEach((r, b) => [...r].forEach((q, a) => { if (IC[q]) box(c, x + 17 + a * 2, y + 9 + b * 2, 2, 2, down && !on ? 5 : IC[q]); })); text(c, WORD[k], x + 27, y + 38, down && !on ? 5 : 10); box(c, x + 6, y + 53, 42, 1, down && !on ? 4 : MC[k]); });
  if (tell && up > 0.9) text(c, 'STANCE: ' + WORD[tell], 90, 26, MC[tell], 1);
}
// a star with hand-set, uneven rays: the moment steel meets steel
const RAYS = [[0, 1], [11, .22], [28, .62], [50, .2], [74, .85], [96, .24], [121, .5], [143, .2], [171, .95], [196, .25], [214, .7], [233, .2], [262, 1.1], [281, .22], [305, .55], [330, .2]];
function star(c, x, y, r, a, cols) { cols.forEach((col, k) => { const s = r * (1 - k * 0.34), p = RAYS.map(([d, l]) => [x + M.cos((d + a) / 57.3) * l * s, y + M.sin((d + a) / 57.3) * l * s]); poly(c, p, col); }); }
function poly(c, p, col) { let lo = 1e9, hi = -1e9; for (const q of p) { lo = M.min(lo, q[1]); hi = M.max(hi, q[1]); } for (let y = M.max(0, M.floor(lo)); y <= M.min(c.H - 1, hi); y++) { const a = []; p.forEach((q, i) => { const n = p[(i + 1) % p.length]; if (q[1] <= y + .5 !== n[1] <= y + .5) a.push(q[0] + (y + .5 - q[1]) * (n[0] - q[0]) / (n[1] - q[1])); }); a.sort((m, n) => m - n); for (let i = 0; i + 1 < a.length; i += 2) for (let x = M.round(a[i]); x < M.round(a[i + 1]); x++) set(c, x, y, col); } }
module.exports = { text, choice, star, poly, box, set };
