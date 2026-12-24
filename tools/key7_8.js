// He is in the air, the blade behind his head, calm; you are under him. opt: a number is k, a letter another instant;
// h<heat>t<time>k<k>, such as h2t0.4k0.5: the two of them in stance, and the red that far on; d0 .. d9: his end, so far on
var P = st.p, V = st.r, i, o = opt || 'a';
st.setWheel(null); st.opts.k = /^[\d.]+$/.test(o) ? +o : 0.5; R.Art.wind7 = 60;
function put(a, clip, t, x, y, flip) { var d = R.Art.anim(a.who, clip); a.x = a.px = x; a.y = y; a.flip = flip; a.anim = a.clip = clip; a.def = d; a.f0 = 0; a.f1 = d.n - 1; a.seg = 0; a.pre = 0; a.t = t; a.rate = 0; a.md = 0; a.yd = 0; }
var m = /^h(\d)t([\d.]+)(?:k([\d.]+))?$/.exec(o), dd = /^d(\d)$/.exec(o); if (m) { st.opts.karma = { heat: +m[1], time: +m[2] }; st.opts.k = m[3] ? +m[3] : 0; o = 'h'; } if (dd) { st.opts.k = 1; o = 'd9'; }
var S = { a: ['tell_G', 700, 62, 'air', 100, 108, -20, 0], b: ['clash', 60, 62, 'air', 60, 108, -15, 156, 10], c: ['tell_G', 700, 62, 'tell_S', 800, 108, 0, 144, 10], d: ['slash2', 170, 58, 'air', 60, 102, -18, 156, 8], e: ['idle', 0, 60, 'idle', 0, 118, 0, 144, 12], i: ['idle', 0, 60, 'idle', 0, 120, 0, 0], h: ['idle', 0, 52, 'tell_S', 800, 122, 0, 0], S: ['idle', 0, 52, 'tell_S', 900, 122, 0, 0], G: ['idle', 0, 52, 'tell_G', 900, 122, 0, 0], F: ['idle', 0, 52, 'tell_F', 900, 122, 0, 0], s: ['idle', 0, 52, 'idle', 0, 122, 0, 0] }[/^[a-zA-Z]/.test(o) ? o[0] : 'a'];
var show = R.Lens7.show; R.Lens7.show = function (c, x, y, s, v) { if (S[7]) { v.sw = S[7]; v.sh = v.h * S[7] / 180; v.sx = S[8]; v.sy = R.Lens7.look.fogY * (1 - S[7] / 180); } return show.call(R.Lens7, c, x, y, s, v); };      // the eye half way in to a blow
if (dd) S = ['idle', 0, 60, 'death', dd[1] * 220, 112, 0, 156, 14];
for (i = 0; i < 90; i++) { put(P, S[0], S[1], S[2], 0, false); put(V, S[3], S[4], S[5], S[6], true); tick(16); }
// S, G, F: a threat as it is held. shed: how one of them leaves him when k passes a half, and how the last four do when he falls (a sheet)
if (o === 'shed') {
  var fr = [], sheet = document.createElement('canvas'), sg = sheet.getContext('2d'), j; st.opts.k = 0.3; for (i = 0; i < 70; i++) tick(16); st.opts.k = 0.6; for (i = 0; i < 24; i++) { tick(16); if (i % 3 === 0) fr.push(pic(2)); }
  st.opts.k = 1; for (i = 0; i < 96; i++) { put(V, 'death', i * 22, 122, 0, true); tick(16); if (i % 6 === 0) fr.push(pic(2)); }
  sheet.width = 6 * 363; sheet.height = 4 * 363; for (j = 0; j < fr.length; j++) sg.drawImage(fr[j], j % 6 * 363, (j / 6 | 0) * 363); window.pic = function () { return sheet.toDataURL('image/png'); };
}
