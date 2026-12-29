// Pictures of stage 9 (merciful) for film7.js key 9 <opt>. '' he lays the sword down before the sun; a number 0..1: that much trust, guard and all;
// 'up' he stands without sword and mask; 'arise' 'laydown' 'flinch' 'offer' one clip as a sheet; 'peak' the whole end; 'broken' a broken word from high trust;
// 'climb' trust from 0 to 1; 'guards' standing and the three tells, a row for each step 0..3; 'hands' after a blow.
var i, num = opt === '' || !isNaN(+opt), KR = { trust: 1, step: 3, broken: null }, SHEET = [];
function pose(a, clip, t) { a.clip = a.anim = clip; a.def = R.Art.anim(a.who, clip); a.t = t || 0; a.f0 = 0; a.f1 = a.def.n - 1; a.seg = 0; a.next = ''; a.pre = 0; a.rate = 1; }
function set(trust, step, px, rx) { KR.trust = trust; KR.step = step; KR.broken = null; st.setAct(9, { k: trust, souls: 40, karma: KR }); st.opts.karma = KR; st.setWheel(null); st.p.x = st.p.px = px || 40; st.r.x = st.r.px = rx || 128; st.r.flip = true; st.p.flip = false; pose(st.p, 'idle'); pose(st.r, 'idle'); KR.snap = true; run(30); KR.snap = false; run(20); }
function run(n, f) { for (var j = 0; j < n; j++) { if (f) f(j); tick(16.7); } }
function shoot(l) { SHEET.push([window.pic(2), l]); }
function sheet(cols, crop) {
  var w = 360, h = SHEET[0][0].height, o = document.createElement('canvas'), g, y0 = crop ? h * crop | 0 : 0; h -= y0; o.width = cols * (w + 3); o.height = Math.ceil(SHEET.length / cols) * (h + 3); g = o.getContext('2d'); g.font = '12px monospace';
  SHEET.forEach(function (q, j) { var x = j % cols * (w + 3), y = (j / cols | 0) * (h + 3); g.drawImage(q[0], 0, y0, w, h, x, y, w, h); g.fillStyle = '#fff'; g.fillText(q[1], x + 4, y + 12); });
  window.pic = function () { return o.toDataURL('image/png'); };
}
function clip(a, name, every) { var n = 0, T; pose(a, name); T = a.def.total + 200; while (n * 16.7 < T) { if (n % every === 0) shoot(name + ' ' + Math.round(n * 16.7)); tick(16.7); n++; } }
if (num) {
  var k = opt === '' ? 1 : +opt; set(k, Math.min(3, Math.floor(k * 4)), k === 1 ? 36 : 40, k === 1 ? 131 : 128);
  if (opt === '') { pose(st.p, 'offer', 2400); pose(st.r, 'laydown', 3300); run(60, function (j) { st.p.t = 2400; st.r.t = 3300 + j; }); }
} else if (opt === 'up') { set(1, 3, 40, 128); pose(st.p, 'offer', 2400); pose(st.r, 'arise', 0); run(330, function () { st.p.t = 2400; }); }
else if (opt === 'offer') { set(1, 3); clip(st.p, 'offer', 12); sheet(4); }
else if (opt === 'laydown' || opt === 'arise' || opt === 'flinch') { set(opt === 'flinch' ? 0.5 : 1, opt === 'flinch' ? 1 : 3); clip(st.r, opt, opt === 'flinch' ? 4 : 14); sheet(5, 0.3); }
else if (opt === 'peak') { set(0.92, 3); KR.trust = 1; run(60, function (j) { if (j % 15 === 0) shoot('trust 1 ' + j); }); pose(st.p, 'offer'); clip(st.r, 'laydown', 25); st.p.t = 2400; clip(st.r, 'arise', 25); sheet(6); }
else if (opt === 'again') { set(1, 3); KR.trust = 0; run(90, function (j) { KR.broken = j / 60; }); KR.broken = null; run(20); shoot('alone'); for (i = 1; i < 12; i++) { KR.trust = i / 12; run(40); shoot('' + i); } sheet(4); }
else if (opt === 'broken') { [0, 0.2, 0.5, 0.8].forEach(function (k) { set(k, 0); }); set(1, 3); shoot('before'); KR.trust = 0; KR.step = 0; run(130, function (j) { KR.broken = j / 60; if (j % 6 === 5) shoot(KR.broken.toFixed(2)); }); KR.broken = null; run(30); shoot('later'); sheet(6); }
else if (opt === 'climb') { set(0, 0); run(700, function (j) { KR.trust = Math.min(1, Math.floor(j / 100) / 6); KR.step = Math.min(3, Math.floor(KR.trust * 4)); if (j % 25 === 0) shoot(KR.trust.toFixed(2)); }); sheet(7); }
else if (opt === 'guards') { for (i = 0; i < 4; i++) { set([0.05, 0.35, 0.6, 0.9][i], i); shoot('step ' + i); ['tell_S', 'tell_G', 'tell_F'].forEach(function (c) { pose(st.r, c); run(70); shoot(i + ' ' + c); }); } sheet(4, 0.3); }
else if (opt === 'hands') { set(0.6, 2, 60, 110); pose(st.r, 'strike'); run(30, function (j) { if (j % 6 === 0) shoot('strike ' + j); }); pose(st.r, 'idle'); run(110, function (j) { if (j % 10 === 0) shoot('idle ' + j); }); sheet(4, 0.3); }
// 'meet' he takes your hand and pulls you up, 'meetyou' the other way round: the whole of it, every 4th frame (meet8: every 8th), and what a ruler says: do hands meet, do feet slide.
// 'flip' in the name: he stands on the left. 'far': 140 apart. 'slow': as a slow machine draws it. 'poster' 'posteryou' the held end alone
else if (/^meet|^poster/.test(opt)) {
  var you = /you/.test(opt), every = +opt.replace(/\D/g, '') || 4, done = false, n = 0, D0 = {}, far = 0, slide = 0, sword = [], was = {}, late = 0; if (/flip/.test(opt)) set(1, 3, 130, 40); else set(1, 3, /far/.test(opt) ? 20 : 44, /far/.test(opt) ? 160 : 132);
  ['ash7', 'k9'].forEach(function (id) { var B = R.Rig7.BODY[id], d = B.draw; B.draw = function (C, K) { d.call(B, C, K); D0[id] = { h: K.handF.slice(), f: [K.ft.slice(), K.ftF.slice()], g: K.grip.slice(), k: [K.hipN, K.hipF].map(function (h, i) { var f = i ? K.ftF : K.ft; return Math.hypot(h[0] - f[0], h[1] - f[1] - 2) - B.leg[0] - B.leg[1]; }) }; }; });
  st.kit.cam.zf = st.kit.cam.zt = 1.25; st.kit.cam.hold = 88; if (you) { pose(st.p, 'stand'); pose(st.r, 'laydown', 5600); } else { pose(st.p, 'offer', 3000); pose(st.r, 'bare'); } if (/flip/.test(opt)) { st.r.flip = false; st.p.flip = true; } run(30, function () { if (you) st.r.t = 5600; });
  R.Engine.co(function* () { yield 0.1; yield* R.Meet9(st.kit, st, you ? 'you' : 'he'); done = true; });
  var log = []; while (!done || late++ < (every > 0 && /^poster/.test(opt) ? 90 : 40)) {
    if (/^meet/.test(opt) && n % every === 0) shoot(n + ' ' + st.r.clip + ' ' + Math.round(st.r.t)); if (/slow/.test(opt)) R.Engine.thrift = 3; tick(16.7); n++;
    var q = [st.p, st.r].map(function (a) { var o = D0[a.who], e = a.flip ? -1 : 1, x = Math.round(a.rig7.px * R.Rig7.C.D) / R.Rig7.C.D; return { h: [x + e * o.h[0], o.h[1]], f: o.f.map(function (f) { return [x + e * f[0], f[1]]; }), g: x + e * o.g[0], k: o.k }; });
    if ((you ? st.r.clip === 'raised9' && st.r.t > 985 : st.r.clip === 'given9' && st.r.t > 205)) { var dd = Math.hypot(q[0].h[0] - q[1].h[0], q[0].h[1] - q[1].h[1]); if (dd > far) { far = dd; log[0] = 'hands ' + dd.toFixed(2) + ' at ' + Math.round(st.r.t); } }
    q.forEach(function (z, i) { z.f.forEach(function (f, j) { var w = was[i + '' + j]; if (w && f[1] < 0.05 && w[1] < 0.05) { w = Math.abs(f[0] - w[0]); if (w > slide) { slide = w; log[1] = 'foot ' + i + j + ' slides ' + w.toFixed(2) + ' in ' + [st.p, st.r][i].clip + ' ' + Math.round([st.p, st.r][i].t); } } was[i + '' + j] = f; if (z.k[j] > 0.6 && !(log[2] && z.k[j] < log[2].v)) { log[2] = { v: z.k[j], toString: function () { return 'leg ' + i + j + ' too long ' + this.v.toFixed(1) + ' in ' + this.c; }, c: [st.p, st.r][i].clip + ' ' + Math.round([st.p, st.r][i].t) }; } }); });
    if (q[1].g < 1e4) { sword[0] = Math.min(sword[0] === undefined ? 1e9 : sword[0], q[1].g); sword[1] = Math.max(sword[1] === undefined ? -1e9 : sword[1], q[1].g); }
  }
  console.warn('MEET ' + n + ' frames; ' + log.map(String).join('; ') + '; his sword ' + sword.map(function (v) { return v.toFixed(2); }).join(' .. ')); if (/^meet/.test(opt)) sheet(window.TALL ? 10 : 7, window.TALL ? 0.42 : 0.1);
}
