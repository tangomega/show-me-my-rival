// The pictures of the deceitful. opt = "[k][,word...]", e.g. "0", "1", "0.5,true", "film,risen", "film,late".
//   k: how far it has gone (1 = above and below have changed places). Words: free (his sign is not found yet), lie (not found, and he lies: must be the same
//   picture as free), true (found, he means it), hand / look / late (which small thing is wrong before that). Without a word: found, and he lies.
//   film,<what>[,words]: a contact sheet of the real thing in place of one picture: turn (he begins to lie, then stops), risen (the pretended death), swap (the last
//   step of k behind a blow), copy, praise. It is laid over the page, so OUT=... node tools/film7.js key 10 film,risen gives the sheet.
//   signs[,words]: the five signs over idle and the three tells, cut out round him; with gold every sign is the found one, with big the drawings are twice the size, with wheel his wheel is behind him as in the fight (also for the other pictures).
//   sign:<id>[+<id>][,S|G|F|idle][,gold]: the one picture with those signs on (breath, eye, drip, feather, dust). film,sign:<id>: that sign in time, 15 a second.
const W = String(opt || '0').split(','), has = w => W.includes(w), film = W[0] === 'film', p = st.p, r = st.r, E = R.Engine;
st.rise = -34; st.setWheel(null); st.opts.k = film ? +(W.find(w => /^[\d.]+$/.test(w)) || 0) : +W[0] || 0; p.x = p.px = 57; r.x = r.px = 123; p.flip = false; r.flip = true;
const SG = (W.find(w => w.startsWith('sign:')) || 'sign:').slice(5).split('+').filter(Boolean);
function karma(f, l) { st.opts.karma = { found: f, lying: l, sign: has('gold') ? SG[0] : null, signs: SG }; }
function set(a, clip, end) { const d = R.Art.anim(a.who, clip); a.anim = a.clip = clip; a.def = d; a.f0 = 0; a.f1 = d.n - 1; a.seg = 0; a.pre = 0; a.t = end ? d.total - 20 : 0; }
karma(!has('free') && !has('lie') && !has('late') && !has('hand') && !has('look'), !has('true') && !has('free')); st.opts.blows = has('hand') ? 1 : has('look') ? 2 : 0;
function away() { for (let i = 0; i < 2; i++) R.Art.LOOK7[10]({}, 0, 0, 0, {}, null); tick(16); }                 // a cut: the place may change
if (has('wheel')) st.setWheel({ spokes: 'SGSFBG'.split(''), i: 0 });
away(); const pose = has('idle') ? 'idle' : has('S') ? 'tell_S' : has('G') ? 'tell_G' : has('F') ? 'tell_F' : has('dead') ? 'death' : 'host10';
if (W[0] === 'signs') {
  const S = has('big') ? 4 : 2, all = ['breath', 'eye', 'drip', 'feather', 'dust'], T = ['idle', 'tell_S', 'tell_G', 'tell_F'], cw = 76 * S, ch = 112 * S, o = document.createElement('canvas'), g = o.getContext('2d'); o.width = all.length * (cw + 3); o.height = T.length * (ch + 3);
  T.forEach((c, j) => all.forEach((id, i) => {
    st.opts.karma = { found: false, lying: true, signs: [] }; r.flip = true; set(r, c, c !== 'idle'); for (let n = 0; n < 60; n++) { set(r, c, c !== 'idle'); r.x = 123; tick(16); }
    st.opts.karma = { found: has('gold'), lying: false, signs: [id], sign: has('gold') ? id : null }; for (let n = 0; n < { breath: 21, eye: 20, drip: 33, feather: 38, dust: 70 }[id]; n++) { set(r, c, c !== 'idle'); r.x = 123; tick(16); }
    g.drawImage(pic(S), 90 * S, 40 * S, cw, ch, i * (cw + 3), j * (ch + 3), cw, ch);
  }));
  const url = o.toDataURL('image/png'); window.pic = () => url;
} else if (!film) for (let i = 0; i < 130; i++) { set(r, pose, pose !== 'idle'); p.x = 57; r.x = 123; tick(16); }
else {
  const fr = [], S = 2, shot = () => { const c = pic(S); fr.push(c); }, run = (ms, every) => { for (let t = 0, n = 0; t < ms; t += 1000 / 60, n++) { tick(1000 / 60); if (n % every === 0) shot(); } };
  const play = (a, c) => { st.kit && st.kit.play ? st.kit.play(a, c) : set(a, c); };
  play(r, 'idle'); play(p, 'idle'); if (has('turn')) karma(true, false);
  for (let i = 0; i < 50; i++) tick(16);
  if (SG.length) { play(r, has('S') ? 'tell_S' : has('G') ? 'tell_G' : has('F') ? 'tell_F' : 'idle'); run(2400, 6); }
  else if (has('turn')) { play(r, 'tell_S'); run(500, 6); karma(true, true); run(500, 3); run(300, 9); karma(true, false); run(500, 3); }
  else if (has('risen')) { p.x = 80; play(r, 'death'); run(1700, 6); play(r, 'risen10'); run(2700, 7); }
  else if (has('praise')) { play(r, 'hit'); r.hurt = 0.1; run(300, 5); play(r, 'idle'); run(1900, 5); }
  else if (has('copy')) { play(r, 'tell_S'); run(900, 6); play(r, 'strike'); play(p, 'guard'); run(500, 4); play(r, 'idle'); play(p, 'idle'); run(1000, 6); }
  else if (has('swap')) { E.co(function* () { yield* st.tell('G', {}); yield 0.2; st.opts.k = 1; yield* st.exchange(mk('S', 'F'), { pm: 'S', rm: 'F', act: 10, hit() {} }); }); run(4200, 6); }
  const cols = 6, w = fr[0].width, h = fr[0].height, o = document.createElement('canvas'); o.width = cols * (w + 3); o.height = Math.ceil(fr.length / cols) * (h + 3); const g = o.getContext('2d');
  g.fillStyle = '#f0f'; g.fillRect(0, 0, o.width, o.height); fr.forEach((c, i) => g.drawImage(c, i % cols * (w + 3), (i / cols | 0) * (h + 3))); const url = o.toDataURL('image/jpeg', 0.92); window.pic = () => url;
}
