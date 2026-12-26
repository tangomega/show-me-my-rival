// SHOW ME MY RIVAL 2.0 - the Sleeper: his entrance, his blows, how you lose. Options: sleeper_place.js
// A = him, L = you, d the way from him to you.
// The tone: huge slow gestures without a sound, a hole of silence, one crack; then everybody listens.
(function (R) {
  'use strict';
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, STEEL = Q.steel, WOOD = Q.wood, ID = 'sleeper', MT = R.Grit.stain.HUES[0];
  var S, k, st, cam, o, T = 0, BL = 25;  // BL: your blade, from the guard to the tip
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); };
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; }
  function Z(n, a, b, c) { var q = F.sleeper && F.sleeper[n]; if (q) try { return q(a, b, c); } catch (e) { /* the place is still being made */ } }

  // == bodies (units and letters: show/art/poses7.js)
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function _(s) { var o = {}; s.replace(/([a-z]+)([-.\d,]+)/g, function (a, k, v) { o[k] = v.indexOf(',') < 0 ? +v : v.split(',').map(Number); }); return o; }  // a pose as one word: 'h1,2r5' is { h: [1, 2], r: 5 }
  function mix(a, b) { var r = {}, i; for (i in a) r[i] = a[i]; for (i in b) r[i] = b[i]; return r; }
  function wob(p, n, h) { var L = [], i, q, s; for (i = 0; i < n; i++) { s = M.sin(i / n * PI * 2); q = mix(p, {}); q.h = [p.h[0] + s * 0.7 * h, p.h[1] + 0.3 * h * M.cos(i / n * PI * 4)]; q.n = [p.n[0] - s * 1.5 * h, p.n[1]]; q.r = (p.r || 0) + s * 4 * h; q.s = (p.s || 0) + s * 6 * h; if (p.o) q.o = [p.o[0] - s * h, p.o[1] + s * 1.6 * h]; L.push(q); } return L; }  // nobody stands quite still on one leg
  // your own clips without the sword
  function bare(n) { var e = G7.EXTRA[n], q = {}, i; for (i in e) q[i] = e[i]; G7.clip('sl0_' + n, e.dur, q); P7['sl0_' + n] = P7[n].map(function (p) { var r = mix(p, { l: 0 }); delete r.in; return r; }); V7['sl0_' + n] = V7[n]; }
  ['slam', 'caught', 'crouchland', 'undone', 'walk'].forEach(bare);
  var BACK = { a: [-13, 21], s: 196 }, HUSH = { o: [6, 31], oe: 1, of: 1 };  // the blade far away from everything, the finger before the mask
  // on his toes: finger up, the blade held out behind him like something that could spill
  clip('sl_hush', [260, 260, 260, 260], { loop: true, fast: 0.16 }, wob(mix(mix(BACK, HUSH), _('h0,17n0.6,28.4b0.2f3,1.4g-3,1.4r-4')), 4, 0.5));
  // on one leg, the other drawn up to the belly
  clip('sl_crane', [230, 230, 230, 230], { loop: true, fast: 0.16 }, wob(mix(mix(BACK, HUSH), _('h-0.6,17.4n-0.4,28.8b0.3f7,13g0,1.4r-2')), 4, 1));
  // the great tiptoe: knee to the chest, a long reach with the toe, and the weight goes over it without a sound
  function tip(f, g, y, s, lean) { return { h: [0, 15.4 + y], n: [3 + lean, 25.8 + y], b: -0.8, f: f, g: g, a: [-11 - s * 2, 24 + s * 4], s: 176 + s * 14, o: [12, 27 - s * 5], of: 1, fg: 1, r: -8 }; }
  clip('sl_tip', [130, 130, 130, 130, 130, 130], { loop: true, even: 1, feet: 1, fast: 0.12 }, [tip([8, 0.6], [-8, 2], 0, 1, 0), tip([2.7, 1], [2, 14], 1.6, 0.2, -1.4), tip([-2.7, 1.4], [10, 10], 1, -0.8, -0.6), tip([-8, 2], [8, 0.6], 0, -1, 0), tip([2, 14], [2.7, 1], 1.6, -0.2, -1.4), tip([10, 10], [-2.7, 1.4], 1, 0.8, -0.6)]);
  // the blade straight up over him, on one leg, for as long as it takes. Then down with all of him
  clip('sl_up', [150, 150, 150, 150], { loop: true, fast: 0.18 }, wob(_('h-1,17n-2.4,28.2b1.4f6,11g0,1.4a-1,43s96o1.4,40.6of1r8'), 4, 1));
  clip('sl_chop', [60, 90, 700], { contact: 1, quiet: false, snap: [0.4, 0, 0], fast: 0.03 }, [_('h0,17n-1,28b1.4f9,6g-4,0a2,42s104o4,40of1r6'), _('h4,9n10,17.4b-1.6f13,0g-11,0.6a16,13s-8o13,13.6of1r-14'), _('h4,8.6n10,16.6b-1.8f13,0g-11,0.6a16,12s-12o13,12.6of1r-8')]);
  // he looks round, and it was you
  clip('sl_you', [220, 260, 260, 260], { loop: true, loopFrom: 2, fast: 0.12 }, [mix(mix(BACK, HUSH), _('h-3,13n-4.4,23.6b1.2f6,0g-8,0r6')), _('h-3,14.6n-3.4,25.6b0.8f6,0g-7,0a-14,19s200o12.6,26of1oe-1r0'), _('h-3,14.6n-3,25.8b0.7f6,0g-7,0a-14,19.6s204o13,25of1oe-1r-6'), _('h-3,14.4n-3.6,25.4b0.9f6,0g-7,0a-14,18.6s198o12.8,27.4of1oe-1r3')]);
  // in the air for a long time, knees up, everything spread
  clip('sl_sail', [160, 160, 160, 160], { loop: true, fast: 0.12, rise: 1 }, wob(_('h0,16n0,27b0.6f7,13g2,11a-13,32s160o13,33of1fg1r-10'), 4, 1));
  clip('sl_bat', [200, 200, 60, 90, 500], { contact: 3, quiet: false, snap: [0, 0.5, 0, 0, 0], fast: 0.08 }, [_('h-3,13n-4,24b0.8f7,0g-8,0a-9,31s118o-5,30of1r6y-20'), _('h-4,12.4n-6,23.4b1f8,5g-8,0a-11,30s142o-7,30of1r10y-40'), _('h2,12n3,23b0f12,0g-9,0a8,24s20o7,25of1r0y10'), _('h4,12n5,23b0.4f12,0g-10,0.6a14,30s34o12,29of1r4y40'), _('h3,13n2,25b1.4f11,0g-7,1a1,40s128o3,38of1r10y60')]);
  // he takes your measure: the padded blade laid to the knee, the hip, the hood
  function laid(y, s, h) { return { h: [1, h], n: [4, h + 10.4], b: -0.6, f: [9, 0], g: [-7, 0], a: [12.4, y], s: s, o: [-7, h + 12], oe: 1, fg: 1, r: -14 }; }
  clip('sl_size', [260, 200, 260, 200, 260], { fast: 0.12 }, [laid(12, -22, 11), laid(17, 20, 12), laid(18, -2, 13), laid(25, 34, 14), laid(27, 6, 15)]);
  clip('sl_hug', [160, 300, 300], { loop: true, loopFrom: 1, fast: 0.06 }, [_('h-1,13n-1,24b0f6,0g-6,0a6,18s84o6,30of1r-10'), _('h-1,12n0,22.4b-0.6f5,0g-6,0a5,15s86o6,27of1r-20'), _('h-1,12.4n-0.4,23b-0.4f5,0g-6,0a5,15.4s84o6,27.6of1r4')]);
  // his own blade under his arm, and both palms free
  var ARM = { w: [1, 21], s: 186, l: 17 };
  clip('sl_palms', [110, 60, 240, 240], { contact: 1, loop: true, loopFrom: 2, snap: [0.4, 0, 0, 0], fast: 0.05 }, [mix(ARM, _('h-1,14n-1,25b0.6f7,0g-7,0a10,38o12,24of1fg1r4')), mix(ARM, _('h-1,12.4n0,23.4b0.2f8,0g-9,0a13,31.6o13,29.4of1fg1r6')), mix(ARM, _('h-2,12n-1,23b0.4f8,0g-9,0a12,31o12,28.8of1fg1r8')), mix(ARM, _('h0,12.4n1,23.4b0f8,0g-9,0a13.4,31.6o13.4,29.4of1fg1r2'))]);
  clip('sl_cradle', [200, 200], { loop: true, fast: 0.14 }, [mix(ARM, _('h0,15n1,26b-0.4f5,0.6g-5,0.6a9,19o6,18of1r-22')), mix(ARM, _('h0,15.4n0.4,26.4b-0.2f5,0.6g-5,0.6a9,20.6o6,18of1r-26'))]);
  clip('sl_lay', [240, 200, 200, 200], { loop: true, loopFrom: 2, fast: 0.12 }, [mix(ARM, _('h-3,9n4,18b-1.4f7,0g-9,0a13,8o10,6of1r-26')), mix(ARM, _('h-3,6.4n5,14b-2f7,0g-10,0a13,2o10,2of1r-30')), mix(ARM, _('h-3,6.4n4.6,14.4b-2f7,0g-10,0a12,3.4o6,17oe1of1r-26')), mix(ARM, _('h-3,6.4n4.8,14.2b-2f7,0g-10,0a15,2.6o6,17oe1of1r-28'))]);
  clip('sl_overknee', [90, 80, 200, 200], { contact: 1, loop: true, loopFrom: 2, snap: [0.5, 0, 0, 0], fast: 0.04 }, [mix(ARM, _('h-3,8n2,17b-1f6,0g-10,0a14,13o12,10of1r-10')), mix(ARM, _('h0,16n-2,27b1.4f11,10g-3,0.6a14,24o10,12of1r4')), mix(ARM, _('h-0.6,16n-1,27b1f11,9.6g-3,1.4a15,23o6,31oe1of1r-8')), mix(ARM, _('h0.4,16n-1.6,27b1.2f11,9.6g-3,1.4a14.4,23.6o6,31oe1of1r-4'))]);
  // a hand over your mouth, and far behind him one leg in the air
  function toe(n, g, o1, h, r) { return { h: [0, h], n: n, b: 0.8, f: [0, 0.6], g: g, a: [-6, h + 1], s: 236, l: 12, o: o1, of: 1, fg: 1, r: r }; }
  clip('sl_toe', [150, 220, 220, 220], { loop: true, loopFrom: 1, fast: 0.07 }, [toe([7, 25], [-11, 8], [16.6, 23], 15, -6), toe([8, 23], [-16, 17], [17.4, 19], 15.6, 6), toe([8.6, 22.6], [-15.4, 18], [17.4, 18.6], 15.4, 10), toe([7.6, 23.2], [-16.4, 16.4], [17.4, 19.4], 15.8, 2)]);
  clip('sl_toedown', [80, 260, 260], { contact: 0, loop: true, loopFrom: 1, fast: 0.05 }, [toe([11, 13], [-13, 27], [17, 3.4], 14.6, 10), toe([11, 12.6], [-12.6, 28], [16.6, 2.6], 14.4, 16), toe([11.4, 12], [-13.4, 26.6], [16.6, 2.4], 14.2, 6)]);
  // winding you up in the cloth of his blade, and pulling you out of it again
  clip('sl_wind', [110, 110, 110, 110], { loop: true, fast: 0.08 }, [0, 1, 2, 3].map(function (i) { var c = M.cos(i * PI / 2), s = M.sin(i * PI / 2); return { h: [-1 + c * 0.6, 14], n: [0 + c, 25], b: 0.2, f: [7, 0], g: [-7, 0], a: [11 + c * 3, 25 + s * 6], s: 14 + s * 10, o: [10 - c * 2, 20 - s * 5], of: 1, r: -4 }; }));
  clip('sl_poke', [160, 90, 260, 260], { contact: 1, loop: true, loopFrom: 2, snap: [0.6, 0, 0, 0], fast: 0.1 }, [_('h-1,16.6n-0.6,27.6b0.4f4,1.4g-4,1.4a-12,18s200o5,30oe1of1r2'), _('h1.6,16.4n3.4,27.2b-0.2f6,0.6g-6,2a-13,20s196o17,25of1r-6'), _('h1,16.4n2.6,27.2b0f6,0.6g-6,2a-13,21s192o15.6,26of1r-2'), _('h1.4,16.4n3,27.2b0f6,0.6g-6,2a-13,20s198o16,25of1r-8')]);
  clip('sl_haul', [160, 160], { loop: true, fast: 0.08 }, [_('h-3,12n-6,22.4b0.8f8,0g-8,0a6,20s40o12,21of1r6'), _('h-4,11.4n-8,21.6b1.2f8,0g-9,0a-6,21s120o5,23of1r10')]);
  // the pebble: shown, thrown from under the hand
  clip('sl_lob', [260, 200, 90, 260, 260], { contact: 2, loop: true, loopFrom: 3, fast: 0.1 }, [mix(BACK, _('h0,16.4n-0.6,27.6f4,1.4g-4,1.4o9,32oe-1of1r10')), mix(BACK, _('h-2,14n-3.4,24.6b0.4f7,0g-6,0o-6,13oe-1of1r-6')), mix(BACK, _('h1,17n0,28.4b1.4f6,0.6g-5,2o12,36oe1of1fg1r12')), mix(BACK, _('h0,16.8n-0.4,28b0.8f5,1.4g-5,1.4o9,36.6oe1of1fg1r14')), mix(BACK, _('h0,17n0.4,28b0.6f5,1.4g-5,1.4o10,35oe1of1fg1r4'))]);
  // you by the scruff, at the end of a long arm
  clip('sl_scruff', [120, 200, 200], { loop: true, loopFrom: 1, fast: 0.08 }, [_('h2,13n6,23b-0.6f9,0g-8,0a-12,18s204o15,24of1r-10'), _('h-1,16.6n-1,27.6b0.6f4,1g-5,1a-13,18s206o11.6,36of1r4'), _('h-1,16.4n-0.6,27.4b0.5f4,1g-5,1a-13,19s202o11.8,35of1r-2')]);
  clip('sl_foot', [90, 80, 300, 200], { contact: 1, snap: [0.5, 0, 0, 0], fast: 0.05 }, [mix(BACK, _('h-2,15n-4,25.6b1f-4,11g-3,0o10,30of1r0')), mix(BACK, _('h1,16n-7,24.4b1.4f19,14.6g-2,1.4o-2,33oe1r6')), mix(BACK, _('h0.6,16n-6,25b1.2f18,13g-2,1.4o2,34oe1r8')), mix(BACK, _('h0,16n-1,27b0.4f8,6g-3,0.6o6,31oe1of1r-4'))]);
  // he points at your foot, the other hand before the mask: no. Oh no
  clip('sl_there', [180, 240, 240, 240], { loop: true, loopFrom: 1, fast: 0.12 }, [_('h-2,15n-4,25.6b1.2f6,0g-7,0a-10,21s210o4.6,30oe1of1fg1r8'), _('h-3,13.6n-1,24b-0.4f7,0g-8,0a-10,26s206o13,12.4of1r-20'), _('h-3,13.4n-0.4,23.6b-0.5f7,0g-8,0a-10,27s200o13.6,10of1r-26'), _('h-3,13.8n-1.4,24.2b-0.3f7,0g-8,0a-10,25s212o12.4,14of1r-12')]);
  clip('sl_lever', [120, 80, 500], { contact: 1, snap: [0.5, 0, 0], fast: 0.05 }, [_('h0,9n7,17b-1.4f9,0g-9,0a-7,14s210o17,11of1fg1r-14'), _('h0,16.6n-2,27.6b1.4f7,0g-6,1a-13,20s206o8,41of1fg1r14'), _('h0,16.4n-1.4,27.4b1f6,0g-6,1a-13,21s200o6,42of1fg1r18')]);
  // he catches somebody, lets him down, and tucks him in
  function down(h, nx, ny, ox, oy, r) { return mix(ARM, { h: [-4, h], n: [nx, ny], b: -1.6, f: [7, 0], g: [-10, 0], a: [ox - 6, oy], o: [ox, oy], of: 1, fg: 1, r: r }); }
  clip('sl_hold', [140, 420, 420, 420], { loop: true, loopFrom: 2, fast: 0.12 }, [down(9.4, 3, 18, 16, 13, -20), down(8, 3.6, 16.4, 16, 9, -30), down(6.6, 4.6, 14.4, 15.6, 4.4, -34), down(6.4, 4.4, 14, 15.6, 4, -28)]);
  clip('sl_tuck', [420, 420], { loop: true, fast: 0.2 }, [down(6.6, 5, 14.2, 17, 7, -30), down(6.2, 3.4, 14, 11, 5, -34)]);
  // flat along a fold, a line in the hide; then on his feet, joint by joint
  clip('sl_scar', [700, 700], { loop: true, fast: 0.3 }, [_('h-3,2.6n9,3.4b0f-17,0g-19,0.6a-8,2.4s180o4,1.4r-84'), _('h-3,2.8n9,3.8b0.2f-17,0g-19,0.6a-8,2.4s180o4,1.4r-82')]);
  clip('sl_wake', [420, 380, 340, 320, 320], { fast: 0.2 }, [_('h-3,2.8n9,4b0.2f-17,0g-19,0.6a-8,2.4s180o12,17.4oe1of1r-60'), _('h-3,3.4n7,9.4b1.8f-15,0g-18,0a-8,5s184o12.4,14oe1of1r-10'), _('h-7,9n2,16b-1f2,0g-14,0a-15,13s186o7.4,19oe1of1r-8'), _('h-3,14n0,24.6b-0.4f3,1g-5,1a-14,19s192o6,28oe1of1r-6'), mix(mix(BACK, HUSH), _('h0,17n0.6,28.4b0.2f3,1.4g-3,1.4r-4'))]);
  // here
  clip('sl_please', [240, 300, 300], { loop: true, loopFrom: 1, fast: 0.16 }, [mix(BACK, _('h-1,15.6n0,26.6f5,0.6g-5,0.6o12,25of1fg1r-8')), mix(BACK, _('h-3,13n3,22.6b-1.4f6,0g-7,0o15,13of1fg1r-22')), mix(BACK, _('h-3,13.4n2.4,23b-1.2f6,0g-7,0o15.6,14.6of1fg1r-14'))]);

  // ---- you
  clip('sl_sneak', [130, 130, 130, 130, 130, 130], { loop: true, even: 1, feet: 1, fast: 0.1 }, null, [[[6, 0.4], [-6, 1.4]], [[2, 0.6], [2, 7]], [[-2, 1], [7, 5]], [[-6, 1.4], [6, 0.4]], [[2, 7], [2, 0.6]], [[7, 5], [-2, 1]]].map(function (q, i) { return { h: [-0.4, 9 + (i % 3 ? 1 : 0)], n: [2.6, 17 + (i % 3 ? 1 : 0)], b: -1, f: q[0], g: q[1], a: [9, 15], s: 60 + (i & 1) * 8, o: [6, 12], of: 1, r: -10 }; }));
  clip('sl_ups', [170, 190, 170, 190], { loop: true, fast: 0.1 }, null, wob(_('h-1,9.6n-2.4,18b1.2f5,0g-5,0a6,10s20o-7,14fg1r34'), 4, 0.7));  // eyes up
  clip('sl_ups0', [170, 190, 170, 190], { loop: true, fast: 0.1 }, null, wob(_('h-1,9.6n-2.4,18b1.2f5,0g-5,0a8,19l0o6,22fg1r34'), 4, 0.7));
  clip('sl_stork', [150, 150, 150, 150], { loop: true, fast: 0.1 }, null, wob(_('h0,10.4n0.4,19b0f5,7g0,0a-8,17s150o9,19of1fg1r2'), 4, 1));  // one foot in the air: it cannot be put down
  clip('sl_sole', [190, 170, 170], { loop: true, loopFrom: 1, fast: 0.1 }, null, [_('h-1,10n2,18.4b-0.8f3,0g-3,0a-5,12s210o5,11of1r-34'), _('h-2,10n2,17.6b-1.4f9,9g-1,0a-8,14s200o8,9.6of1r-30'), _('h-1.4,10n1.4,17.8b-1.2f9.6,9.6g-1,0a-8,16s190o8.6,10of1r-24')]);
  clip('sl_nail', [80, 80, 80, 80], { loop: true, fast: 0.03 }, null, [-1, 1, -0.7, 0.7].map(function (s) { return { h: [0, 2.6], n: [s * 1.6, 10.6], b: 0, f: [3, 0], g: [-3, 0], a: [8 + s, 14 - s], s: 62 + s * 12, o: [-8 + s, 14 + s], fg: 1, r: s * 12 }; }));
  clip('sl_post', [90, 90, 90, 90], { loop: true, fast: 0.05 }, null, wob(_('h0,10.8n0,19.8b0f1,0g-1,0a2.6,11s-86l9o-2,11r4'), 4, 0.7));  // wound up: straight as a post
  clip('sl_plank', [120, 120], { loop: true, fast: 0.03 }, null, [0, 2].map(function (e) { return { h: [-10.6, 3.6], n: [-19, 3.4 + e * 0.2], b: 0, f: [2, 3.4], g: [1, 1.6], a: [-11, 5], s: 0, l: 9, o: [-10, 1.6], r: 86 }; }));
  clip('sl_stuck', [110, 110], { loop: true, fast: 0.04 }, null, [0, 1].map(function (e) { return { h: [-3 - e, 7.4], n: [-1.6 - e, 16], b: 0.6, f: [7, 0], g: [-8, 0], a: [6.4, 19], s: 46, o: [4, 17.4], of: 1, r: 14 + e * 6 }; }));  // it does not come out of his hands
  clip('sl_gag', [150, 150], { loop: true, fast: 0.05 }, null, [0, 1].map(function (e) { return { h: [1.4, 9.4], n: [-2, 17.6], b: 1.4, f: [5, 0], g: [-4, 1 + e], a: [6 + e, 18 - e], l: 0, o: [6, 20 + e], of: 1, fg: 1, r: 20 - e * 5 }; }));  // a hand on your mouth, both of yours on it
  clip('sl_scruffed', [130, 130, 130, 130], { loop: true, even: 1, fast: 0.05, rise: 1 }, null, [[6, -1], [2, 2], [-4, 2], [1, -1]].map(function (f, i, a) { var g = a[(i + 2) % 4]; return { h: [1, 8.4], n: [0, 17], b: 0.4, f: [f[0], f[1] + 1], g: [g[0], g[1] + 1], a: [9, 14], s: 78, o: [8, 12], of: 1, r: -4 }; }));  // you still walk. There is only nothing under your feet
  clip('sl_belly', [140, 140], { loop: true, fast: 0.03 }, null, [0, 1].map(function (e) { return { h: [-3, 11], n: [6, 7.4 - e], b: -4, f: [-11, 0.6 + e], g: [-9, -1], a: [9, -1 + e], l: 0, o: [7, -2 + e], of: 1, r: -62 }; }));  // over a knee, like washing
  clip('sl_sag', [160, 500, 500], { loop: true, loopFrom: 1, fast: 0.12 }, null, [_('h2,9n-6,14b1.8f6,0g1,0a2,9l0o-9,8r30'), _('h2,5.4n-7,9.4b1.8f9,0g5,0a0,3l0o-10,3r50'), _('h2,3.4n-7.4,5.4b1f10,0g6,0a-1,1.4l0o-11,1.6r66')]);  // let down

  // == things drawn here
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, w), M.max(0.5, h)); }
  function hs(a, b) { return R.Grit.h(a | 0, b | 0, R.Grit.beat() % 3 + 40); }
  // where a point of a pose of somebody lies in the world
  function at(a, x, y) { var h = a === S.V, B = G7.BODY[a.who], c = B ? B.scale : h ? [1.42, 1.58] : [1.32, 1.42]; return [a.x + (a.flip ? -1 : 1) * x * c[0], a.y - y * c[1]]; }
  // your sword without you. x, y the middle of its grip, a where the point is (0 right, -PI/2 up)
  function sword(g, x, y, a) { var c = M.cos(a), s = M.sin(a), i, e; for (e = 0; e < 2; e++) { for (i = -5; i < BL; i++) fill(g, e ? i < 1 ? WOOD[2] : i & 7 ? BONE[5] || BONE[4] : BONE[3] : INK, x + c * i - (e ? 1 : 2), y + s * i - (e ? 1 : 2), e ? 2 : 4, e ? 2 : 4); for (i = -4; i <= 4; i++) fill(g, e ? BONE[2] : INK, x + c * 2 - s * i - (e ? 0.5 : 1), y + s * 2 + c * i - (e ? 0.5 : 1), e ? 1 : 2, e ? 1 : 2); } }
  // a hump of the hide before somebody: w wide, h high about x (sleeper_yours.js)
  function lip(g, x, fy, w, h, lean) { R.Sleep7.fold(g, { x: x, w: w, h: h, lean: lean || 0 }, 0, fy); }
  function seg(g, c, x0, y0, x1, y1, w, w1, dry) { R.Sleep7.seg(g, c, x0, y0, x1, y1, w, w1, dry); }
  // cloth round you from the feet up: n of 9 turns
  function bands(g, x, fy, y, n, fallen, dir) {
    var i, j, w, z, u, c, b; for (z = 0; z < 2; z++) for (i = 0; i < n; i++) { w = [10, 11, 13, 14, 13, 14, 12, 11, 10][i] + hs(i, 4) * 2; b = (i & 1 ? 1 : -1) * (0.5 + hs(i, 8) * 0.8); for (j = 0; j < w; j++) { u = j / w - 0.5; if (z && hs(i * 9 + (j >> 1), 7) < 0.13) continue; c = z ? hs(j >> 2, i) > 0.62 ? MT[4] : j < 2 || j > w - 3 ? MT[3] : i % 3 ? MT[5] : MT[6] : INK;
      if (fallen) fill(g, c, x - dir * (28 - (8 - i) * 3.7 + b * u * 2) - (z ? 1.2 : 2), fy + y - 1 - j * 0.9, z ? 2.6 : 4, 1.5); else fill(g, c, x - w / 2 + j, fy + y - 4 - i * 3.7 + b * u * 2 + 1.6 * (0.25 - u * u) * 4 - (z ? 0 : 0.8), 1, z ? 3.1 : 4.6); } }
  }
  function ribbon(g, x0, y0, x1, y1, sag, w) { var n = M.max(6, M.hypot(x1 - x0, y1 - y0) | 0), i, u, x, y, e; for (e = 0; e < 2; e++) for (i = 0; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u + sag * M.sin(u * PI) + M.sin(u * 11 - T * 16) * 1.6 * M.sin(u * PI); fill(g, e ? hs(i >> 2, 6) > 0.4 ? MT[5] : MT[4] : INK, x - (e ? 1 : 1.6), y - w / 2 - (e ? 0 : 0.7), e ? 2 : 3.2, w + (e ? 0 : 1.4)); } }

  // == words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick;
      st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; A.drift = L.drift = 0; };
      try { yield* R.Sleep7.run(fn(c, A, L, d), c, o, A, L, s); } finally { st.tick = tick; A.airborne = L.airborne = false; A.land = L.land = ''; o.hush = 0; delete o.cloudT; }
    });
  }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.sink = false; if (a.y !== 0) a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y !== 0; a.land = ''; }
  function toes(a, x, t) { k.play(a, a === S.V ? 'sl_tip' : 'sl_sneak'); k.go(a, x, t, k.eIO); }
  function soft(x, v) { o.dent = { x: x, k: v || 1 }; k.puff(x - 7, -40, false); k.puff(x + 7, 40, false); sfx('land', 0.45, 0.35); }  // into the hide as into a mattress
  function hole(t) { o.hush = 1; sfx('silence', 1, 0.6); return t; }  // everything holds its breath
  function home(A, d, t) { var x = S.mid - d * 33; A.flip = d < 0; k.play(A, 'sl_tip'); k.go(A, x, t || M.max(0.3, M.abs(x - A.x) / 80), k.eIO); }
  function* up(L, d, t, how, h) { off(L); L.flip = d > 0; k.play(L, how || 'rise', t); if (h) k.hop(L, S.mid + d * 33, h, t); else k.go(L, S.mid + d * 33, t, k.eIO); yield t; off(L); }  // each time another way back to your feet

  // == S: his Strike beats your Feint. The loud ones
  // On one leg, the blade over his head, he waits until it breathes out; under that noise he drives you into the hide like a nail.
  add('S', 'underthebreath', '', function* (c, A, L, d) {
    var q = { h: 0, x: 0 }, i, x = L.x; S.fx.front.push(function (g, ox, fy) { if (q.h > 0.5) lip(g, q.x - ox, fy, 19, q.h); });
    near(1.18); k.play(A, 'sl_up'); sfx('curtain', 1.7, 0.3); k.play(L, 'sl_sneak'); k.go(L, A.x + d * 54, 0.4, k.eIO); yield 0.4; k.play(L, 'feint', 0.24, 0, 4); sfx('whoosh_f', 1.6, 0.25); yield 0.22; k.play(L, 'flip', 0.24, 1, 5); k.hop(L, A.x + d * 70, 12, 0.24); yield 0.24; k.play(L, 'dash', 0.1); k.go(L, A.x + d * 44, 0.18, k.eIn); yield 0.18;  // your little lies. He only sways
    k.play(L, 'sl_ups'); near(1.4, (A.x + L.x) / 2); o.cloudT = 1; Z('exhale', S); sfx('hunt_breath', 0.4, 0.9); k.go(A, A.x + d * 4, 0.5, k.eIO); yield 0.36; hole(); yield 0.16;
    k.cut(A, 'sl_chop', 0.045); yield 0.045; o.hush = 0; x = q.x = L.x; H.land(c, S, d); L.x = x; k.play(L, 'sl_nail'); q.h = 13; sfx('crack', 0.5, 1); sfx('slam', 0.7, 1); Z('ring', S, x, 0.6); k.shake(6); k.kick(0, 9); st.top = 'r'; yield 0.16; loose(1.1);
    k.play(A, 'sl_you', 0.5); k.go(A, A.x - d * 16, 0.3, k.eOut); yield 0.5; sfx('step', 1.6, 0.3); yield 0.2;
    k.play(L, 'launch', 0.4, 1, 4); L.airborne = true; k.hop(L, S.mid + d * 33, 46, 0.5); L.trail = 0.2; sfx('leap', 0.6, 0.8); for (i = 9; i >= 0; i--) { q.h = 13 * i / 10 + (i === 8 ? 6 : 0); yield 0.022; } home(A, d, 0.4); yield 0.29; off(L); soft(L.x, 0.6); k.play(L, 'crouchland', 0.24, 1, 3); yield 0.2;
  });

  // A fold rises under him like a wave. He jumps off it, long, and lands beside you. The hide throws you up, and he swings.
  add('S', 'trampoline', 'h', function* (c, A, L, d) {
    var x = A.x, y = 34, X = L.x - d * 30, i, q = { h: 0, x: x - d * 4 }; S.fx.back.push(function (g, ox, fy) { if (q.h > 1) lip(g, q.x - ox, fy, 40, q.h); });
    near(1.05); k.play(A, 'sl_crane'); A.airborne = true; k.lift(A, -y, 0.62, k.eIO); sfx('hunt_breath', 0.5, 0.7); k.play(L, 'sl_sneak'); k.go(L, L.x - d * 8, 0.5, k.eIO); X = L.x - d * 36; for (i = 1; i <= 14; i++) { q.h = -A.y + 1; if (i === 9) k.play(L, 'sl_ups'); yield 0.045; }
    k.play(A, 'sl_sail'); k.hop(A, X, 44, 0.66); A.trail = 0.1; hole(); sfx('curtain', 0.8, 0.4); for (i = 1; i <= 12; i++) { q.h = (y + 1) * (1 - i / 12); yield 0.035; } o.hush = 0; yield 0.23;
    off(A); k.play(A, 'crouchland', 0.2, 1, 2); st.top = 'r'; soft(X, 1.6); sfx('slam', 0.45, 1); sfx('stone', 0.5, 0.6); Z('ring', S, X, 1); k.shake(6); k.kick(0, 9); yield 0.05;
    off(L); L.airborne = true; k.play(L, 'flung'); L.flip = d > 0; k.go(L, X + d * 47, 0.4, k.eOut); k.lift(L, -84, 0.4, k.eOut); L.trail = 0.3; sfx('leap', 0.5, 0.9); near(1, X + d * 24); yield 0.14; k.play(A, 'sl_bat', 0.4, 0, 1); yield 0.27;
    k.play(L, 'undone', 0.4, 0, 2); k.lift(L, -80, 0.14, k.eIO); hole(); yield 0.14; k.lift(L, -8, 0.26, k.eIn); yield 0.2; k.cut(A, 'sl_bat', 0.05); yield 0.05; o.hush = 0;
    k.halt(L); L.y = -12; H.land(c, S, d); L.airborne = true; L.y = -12; sfx('crack', 0.7, 1); sfx('deathblow', 1.2, 0.8); k.line(A.x + d * 10, -28, L.x + d * 40, -40, 4, 0.16, MT[6], MT[4]); yield 0.05; k.play(L, 'flung'); k.hop(L, S.mid + d * 60, 26, 0.36); L.trail = 0.3; loose(1);
    k.play(A, 'whirl'); k.go(A, A.x + d * 5, 0.3); yield 0.24; k.play(A, 'sl_crane'); yield 0.1; off(L); soft(L.x, 1); k.play(L, 'slam', 0.1, 1, 2); yield 0.12; k.hop(L, L.x - d * 5, 8, 0.2); yield 0.2; off(L); home(A, d, 0.5); yield* up(L, d, 0.36, 'flip', 18);  // he had some swing left over, and has to stop it on one toe
  });

  // You stand on one leg and dare not put the other down. He takes your measure three times and hits you once.
  add('S', 'measured', '', function* (c, A, L, d) {
    var i, x;
    near(1.25); k.play(L, 'sl_sneak'); k.go(L, A.x + d * 60, 0.24, k.eIO); yield 0.24; k.play(L, 'sl_stork'); sfx('glass_clink', 0.7, 0.4); Z('shiver', 0.4); L.hurt = 0.05; toes(A, L.x - d * 51, 0.34); yield 0.34;  // something under your foot gave a sound
    near(1.55, L.x - d * 20); k.play(A, 'sl_size', 1.0); for (i = 0; i < 3; i++) { yield 0.12; L.hurt = 0.05; sfx('step', 1.5 + i * 0.25, 0.3); yield 0.2; }
    k.play(A, 'sl_bat', 0.36, 0, 1); k.go(A, A.x - d * 6, 0.3, k.eIO); near(1.3, L.x - d * 16); yield 0.2; hole(); yield 0.2; k.cut(A, 'sl_bat', 0.045); k.go(A, L.x - d * 48, 0.045); yield 0.045; o.hush = 0;
    H.land(c, S, d); sfx('crack', 0.8, 1); sfx('slam', 0.9, 0.8); Z('ring', S, L.x, 0.5); st.top = 'r'; loose(1.1); yield 0.04; x = S.mid + d * 40; k.play(L, 'whirl'); L.flip = d > 0; k.go(L, x, 0.62, k.eOut); L.trail = 0.3; sfx('whoosh_s', 1.3, 0.7);  // you turn, and turn
    k.play(A, 'sl_hug', 0.2, 0, 1); yield 0.2; k.play(A, 'sl_hug'); sfx('curtain', 1.8, 0.3); yield 0.4; off(L); L.flip = d > 0; k.play(L, 'stagger', 0.3, 0, 3); k.puff(L.x, 0, false); home(A, d, 0.42); yield 0.42;  // and he holds the blade tight until it has stopped humming
  });

  // == G: his Guard beats your Strike. Without a sound
  // Two padded palms, before it can ring. He takes your sword away from you, lays it down like a child that has just gone to sleep, and folds you over his knee.
  add('G', 'lullaby', 'h', function* (c, A, L, d) {
    var q = { on: false, x: 0, y: 0, a: 0, held: true }, i, p, x; S.fx.front.push(function (g, ox, fy) { if (!q.on) return; if (q.held) { p = at(A, 8, A.clip === 'sl_lay' ? 3.4 : 20.6); q.x = p[0] - d * 8; q.y = p[1]; } sword(g, q.x - ox, fy + q.y, q.a); });
    near(1.3); k.play(A, 'sl_palms', 0.3, 0, 0); k.play(L, 'leap', 0.1); L.trail = 0.2; k.hop(L, A.x + d * 45, 24, 0.24); k.cut(L, 'strike', 0.24); sfx('whoosh_s', 1, 0.7); yield 0.2; k.cut(A, 'sl_palms', 0.04); yield 0.04; sfx('silence', 1, 0.6); sfx('curtain', 0.6, 0.5); k.shake(1.5); k.hold(0.05); k.play(L, 'sl_stuck'); near(1.6, (A.x + L.x) / 2); yield 0.1;
    for (i = 0; i < 2; i++) { k.go(L, L.x + d * 4, 0.1, k.eOut); L.hurt = 0.04; yield 0.11; k.go(L, L.x - d * 4, 0.08); yield 0.09; }  // it does not come out
    q.on = true; q.a = d > 0 ? 0 : PI; k.play(L, 'sl0_caught', 0.12, 0, 0); k.play(A, 'sl_cradle'); near(1.3); k.go(A, A.x - d * 4, 0.3, k.eIO); k.play(L, 'sl_ups0'); sfx('string', 1.6, 0.2); yield 0.34;
    k.play(A, 'sl_lay'); yield 0.3; q.held = false; q.y = -1; soft(q.x, 0.4); near(1.45, A.x + d * 24); k.play(L, 'sl0_walk'); k.go(L, A.x + d * 38, 0.3, k.eIO); yield 0.42; hole(); yield 0.16;  // he strokes it once. You come nearer to look
    k.cut(A, 'sl_overknee', 0.06); k.go(A, L.x - d * 25, 0.06, k.eIn); yield 0.06; o.hush = 0; H.land(c, S, d); L.y = -8; L.airborne = true; k.play(L, 'sl_belly'); sfx('shove', 0.6, 0.8); st.top = 'r'; near(1.4, A.x + d * 16); x = A.x; st.each = (function (e) { return function (dt) { if (e) e(dt); if (q.k) { L.x = L.px = A.x + d * 29; L.y = -13 + M.sin(T * 9) * 1.4; L.airborne = true; } }; })(st.each); q.k = 1; yield 0.44;
    q.k = 0; loose(1.05); k.play(A, 'sl_foot', 0.4, 2, 3); k.play(L, 'sl0_slam', 0.3, 0, 3); k.hop(L, S.mid + d * 26, 12, 0.3); L.trail = 0.1; yield 0.3; off(L); soft(L.x, 0.9); yield 0.06;
    x = q.x; k.play(A, 'sl_please', 0.3, 0, 1); for (i = 1; i <= 6; i++) { q.x = x + (L.x - d * 4 - x) * i / 6; yield 0.03; } sfx('step', 1.5, 0.3); q.on = false; home(A, d, 0.4); yield* up(L, d, 0.36);  // and you get it back, along the floor
  });

  // Your sword flies up. Nothing will be louder than when it comes down. He shuts your mouth, stretches a leg out behind him, and it lands on his toe.
  add('G', 'onhistoe', 'h', function* (c, A, L, d) {
    var q = { on: false, x: 0, y: 0, a: 0 }, i, u, p, x0, y0; S.fx.front.push(function (g, ox, fy) { if (!q.on) return; if (q.toe) { p = A.clip === 'sl_toedown' ? at(A, -13, 29) : at(A, -16, 19); q.x = p[0] + d * 2; q.y = p[1] - 2; q.a = M.sin(T * 8) * 0.13 + (d > 0 ? 0 : PI); } sword(g, q.x - (q.toe ? M.cos(q.a) * 8 : 0) - ox, fy + q.y, q.a); });
    near(1.25); k.play(A, 'guard', 0.2, 0, 1); k.cut(L, 'slash2', 0.24); L.trail = 0.2; k.go(L, A.x + d * 44, 0.24, k.eIn); yield 0.2; k.cut(A, 'uppercut', 0.04); yield 0.04; sfx('curtain', 0.8, 0.6); sfx('whoosh_f', 0.8, 0.6); k.hold(0.04); k.shake(2); near(0.95);
    q.on = true; k.play(L, 'sl_ups0'); x0 = (A.x + L.x) / 2; for (i = 1; i <= 10; i++) { u = i / 10; q.y = -34 - 100 * u * (2 - u); q.x = x0 - d * 6 * u; q.a = -PI / 2 + u * 9; if (i === 5) k.play(A, 'sl_ups'); if (i % 3 === 0) sfx('whoosh_f', 1.5 + u, 0.2); yield 0.034; }
    A.flip = d < 0; k.play(A, 'sl_there', 0.2, 0, 0); hole(); for (i = 0; i < 4; i++) { q.a += 0.5; q.y += [-1, 0, 2, 5][i]; yield 0.045; }  // both of you understand
    k.go(L, L.x - d * 4, 0.1); k.play(A, 'sl_toe'); k.go(A, L.x - d * 30, 0.16, k.eIO); L.hurt = 0.08; st.top = 'r'; k.play(L, 'sl_gag'); near(1.05, L.x - d * 26); x0 = q.x; y0 = q.y; for (i = 1; i <= 8; i++) { u = i / 8; p = at(A, -16, 19); q.x = x0 + (p[0] + d * 2 - x0) * u; q.y = y0 + (p[1] - 2 - y0) * u * u; q.a += 0.66; yield 0.03; }
    q.toe = true; sfx('tick', 0.8, 0.5); o.hush = 0; near(1.35, A.x); yield 0.5;
    hole(); yield 0.12; k.play(A, 'sl_toedown'); L.x = L.px = A.x + d * 32; o.hush = 0; H.land(c, S, d); k.play(L, 'sl0_slam', 0.1, 1, 1); soft(L.x, 1.4); sfx('shove', 0.45, 0.9); k.kick(0, 6); st.top = 'r'; near(1.25, A.x + d * 8); yield 0.3; sfx('step', 1.7, 0.2); yield 0.34;  // down you go, and it is still balanced
    q.toe = false; loose(1.05); x0 = q.x; y0 = q.y; k.play(A, 'sl_foot', 0.3, 2, 3); L.y = 0; k.play(L, 'sl0_crouchland', 0.3, 3, 3); k.go(L, S.mid + d * 26, 0.3, k.eIO); for (i = 1; i <= 9; i++) { u = i / 9; q.x = x0 + (L.x + d * 4 - x0) * u; q.y = y0 + (-16 - y0) * u - M.sin(u * PI) * 40; q.a = (d > 0 ? 0 : PI) + d * u * 5.2; yield 0.034; } q.on = false; sfx('lock', 1.6, 0.3); home(A, d, 0.4); yield* up(L, d, 0.3, 'land');
  });

  // The cloth of his blade runs round your sword, and then round you. When you are wound up like a spindle he tips you over with one finger.
  add('G', 'spindle', '', function* (c, A, L, d) {
    var q = { n: 0, t: false, r: 0, f: false }, i, X; S.fx.front.push(function (g, ox, fy) { var a, b; if (q.t) { a = at(A, 13, A.clip === 'sl_haul' ? 21 : 25); b = q.f ? [L.x - d * 10, L.y - 5] : [L.x, L.y - 4 - q.n * 3.7]; ribbon(g, a[0] - ox, fy + a[1], b[0] - ox, fy + b[1], q.f ? 7 : 2, 3); } if (q.n) bands(g, L.x - ox, fy, L.y, q.n, q.f, -d); });
    near(1.35); k.play(A, 'guard', 0.2, 0, 1); k.cut(L, 'thrust', 0.24); L.trail = 0.2; k.go(L, A.x + d * 46, 0.24, k.eIn); yield 0.24; sfx('curtain', 1, 0.7); sfx('step', 0.6, 0.5); k.shake(1.5); k.hold(0.04); k.play(A, 'sl_wind'); q.t = true; q.n = 1; k.play(L, 'lock', 0.1); yield 0.1;
    k.play(L, 'whirl'); near(1.5); for (i = 2; i <= 8; i++) { q.n = i; sfx('curtain', 1 + i * 0.12, 0.4); if (i === 5) k.play(L, 'sl_post'); k.go(L, L.x - d * 1, 0.06); if (i > 4) L.flip = !L.flip; yield 0.085; } L.flip = d > 0; q.n = 9; q.t = false; sfx('lock', 1.4, 0.4);
    k.play(L, 'sl_post'); k.play(A, 'sl_hush'); k.go(A, L.x - d * 32, 0.28, k.eIO); yield 0.34; hole(); k.play(A, 'sl_poke', 0.3, 0, 0); near(1.2, L.x + d * 6); yield 0.2; k.cut(A, 'sl_poke', 0.05); yield 0.05; o.hush = 0;
    H.land(c, S, d); k.play(L, 'sl_post'); L.flip = d > 0; sfx('tick', 0.6, 0.8); yield 0.1; L.x += d * 2; k.play(L, 'sl_plank'); L.airborne = true; q.f = true; k.hop(L, L.x + d * 2, 6, 0.16); yield 0.14; off(L); soft(L.x + d * 22, 1); yield 0.2;
    q.t = true; loose(1.05); k.play(A, 'sl_haul', 0.4); sfx('yank', 1.3, 0.6); X = S.mid + d * 40; L.airborne = true; k.go(L, X, 0.44, k.eOut); for (i = 8; i >= 0; i--) { q.n = i; L.y = i & 1 ? -4 : 0; if (i === 3) { q.f = false; L.y = 0; k.play(L, 'tumble', 0.3, 1, 4); } sfx('curtain', 1.9 - i * 0.1, 0.3); if (i % 3 === 0) k.puff(L.x, d * 30, false); yield 0.045; } off(L); q.t = false; home(A, d, 0.4); yield* up(L, d, 0.4, 'whirl');  // he needs his cloth back
  });

  // == F: his Feint beats your Guard. A little noise, somewhere else
  // A pebble, thrown over your head. He takes you by the scruff while you are still walking towards it.
  add('F', 'pebble', '', function* (c, A, L, d) {
    var q = { on: false, x: 0, y: 0 }, i, u, X = L.x + d * 42, p, h = false; S.fx.front.push(function (g, ox, fy) { if (q.on) { for (var j = 1; q.x0 && j < 4; j++) fill(g, MT[6 - j], q.x - (q.x - q.x0) * j * 0.9 - ox - 1, fy + q.y - (q.y - q.y0) * j * 0.9 - 1, 2, 2); fill(g, INK, q.x - ox - 2.5, fy + q.y - 2.5, 5, 5); fill(g, MT[6], q.x - ox - 1.5, fy + q.y - 1.5, 3, 3); } });
    S.fx.hook = function () { if (h) { p = at(A, 11.6, 35.4); L.x = L.px = p[0] + d * 2; L.y = p[1] + 27; L.airborne = true; } };
    near(1.25); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'sl_lob', 0.5, 0, 1); q.on = true; for (i = 0; i < 6; i++) { p = at(A, 9, 34); q.x = p[0]; q.y = p[1]; yield 0.05; } sfx('whoosh_f', 1.8, 0.3); k.play(A, 'sl_lob', 0.2, 2, 2); near(1.0); k.play(L, 'sl_ups');
    for (i = 1; i <= 12; i++) { u = i / 12; q.x0 = q.x; q.y0 = q.y; q.x = A.x + d * 17 + (X - A.x - d * 17) * u; q.y = -54 * (1 - u) - M.sin(u * PI) * 62; if (i === 7) { L.flip = d < 0; k.play(A, 'sl_lob', 0.5, 3, 4); } yield 0.036; }
    q.on = false; sfx('stone', 1.8, 0.8); Z('ring', S, X, 0.35); Z('shiver', 0.5); L.flip = d < 0; k.play(L, 'guard', 0.2, 0, 2); near(1.15, L.x); yield 0.16; toes(A, L.x - d * 24, 0.5); k.play(L, 'sl_sneak'); k.go(L, L.x + d * 8, 0.5, k.eLin); yield 0.5;
    k.play(A, 'sl_scruff'); st.top = 'r'; yield 0.1; L.flip = d < 0; k.play(L, 'sl_scruffed'); h = true; sfx('curtain', 1.4, 0.4); near(1.4, A.x + d * 12); yield 0.6;
    hole(); L.flip = d > 0; L.hurt = 0.08; k.play(L, 'caught', 0.2, 2, 3); yield 0.2; h = false; k.play(A, 'sl_foot', 0.12, 0, 0); L.airborne = true; k.lift(L, -10, 0.12, k.eIn); k.go(L, A.x + d * 30, 0.1); yield 0.08; k.cut(A, 'sl_foot', 0.04); yield 0.04; o.hush = 0; k.halt(L); L.y = -8;
    H.land(c, S, d); L.airborne = true; L.y = -8; sfx('shove', 0.8, 0.8); loose(1.05); yield 0.04; k.play(L, 'flung'); k.hop(L, X, 22, 0.34); L.trail = 0.2; yield 0.34; off(L); soft(X, 0.9); k.play(L, 'tumble', 0.26); yield 0.12; home(A, d, 0.44); yield* up(L, d, 0.42, 'sl_sneak');
  });

  // He goes into the hide on one side of you, and a long arm comes out on the other.
  add('F', 'inthefolds', 'h', function* (c, A, L, d) {
    var x = L.x, a = A.x, B = x + d * 22, q = { h: 0, x: a, w: 31, b: 0, m: 0, mw: 15, mx: a, arm: 0 }, i, u;
    S.fx.front.push(function (g, ox, fy) {
      var i, y, n, u; if (q.h > 1) lip(g, q.x - ox, fy, q.w, q.h, 0.1 * d); if (q.m > 1) lip(g, q.mx - ox, fy, q.mw, q.m);
      if (q.b > 1) {      // what goes on in there: one lump that runs up and down in it, and now and then a foot or an end of red sticks out
        lip(g, B - ox, fy, 44, q.b, -0.3 * d); if (q.k) { i = M.floor(T * 11); y = [0.1, 0.55, 0.3, 0.75, 0.2][i % 5]; n = B + d * [16, -9, 20, 2, -18][i % 5] - ox; lip(g, n, fy - q.b * y, 11, 11, 0.3 * d); u = B + d * (30 - (i % 3) * 7) - ox; if (i % 4 === 1) { seg(g, INK, u, fy - 26, u + d * 11, fy - 33, 6, 6); seg(g, Q.wood[4], u, fy - 26, u + d * 9, fy - 32, 3, 3); seg(g, INK, u + d * 11, fy - 35, u + d * 12, fy - 29, 4, 4); } if (i % 4 === 3) { u = B - d * 26 - ox; seg(g, INK, u, fy - 24, u - d * 14, fy - 29, 6, 4); seg(g, Q.cloth[4], u, fy - 24, u - d * 13, fy - 29, 3.4, 2, 3); } }
      }
      if (q.arm > 0) {      // his arm, bent, in torn cloth, and one long finger
        var s0 = B - d * 14 - ox, s1 = s0 - d * 15 * q.arm, s2 = s0 - d * 30 * q.arm, y1 = fy - 20 - 26 * q.arm, y2 = fy - 26 - 5 * q.arm; seg(g, INK, s0, fy - 16, s1, y1, 8, 6.4); seg(g, INK, s1, y1, s2, y2, 6.4, 5); for (i = 1; i < 4; i++) { u = i / 4; n = s1 + (s2 - s1) * u; y = y1 + (y2 - y1) * u; seg(g, MT[i & 1 ? 4 : 3], n - 1, y - 3, n + d * 1.6, y + 3, 1.6, 1.4, i); } seg(g, MT[3], s0 - d * 6, fy - 26, s0 - d * 3, fy - 20, 1.4, 1.4, 5); seg(g, MT[4], s1, y1 + 2, s1 + d * 2, y1 + 11, 1.6, 0.8, 7);
        seg(g, INK, s2, y2 - 1, s2 - d * 2, y2 + 2, 7, 6); seg(g, INK, s2 - d, y2 - 2, s2 - d * 2, y2 - 15, 4.4, 3.6); seg(g, MT[6], s2 - d, y2 - 2, s2 - d * 2, y2 - 14, 2, 1.4); seg(g, MT[4], s2 - d * 1, y2, s2 - d * 3, y2 + 1, 2.4, 2);
      }
    });
    near(1.15); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'sl_hush'); yield 0.24; k.play(A, 'sl_please', 0.4); sfx('curtain', 0.5, 0.6); for (i = 1; i <= 9; i++) { q.h = 62 * i / 9; yield 0.036; }
    A.hidden = true; k.play(L, 'sl_sneak'); k.go(L, x - d * 10, 0.4, k.eIO); for (i = 1; i <= 8; i++) { q.h = 62 * (1 - i / 8); yield 0.026; } q.h = 0; k.play(L, 'guard', 0.2, 1, 2);
    sfx('stone', 0.4, 0.4); for (i = 0; i <= 12; i++) { u = i / 12; q.m = 13 * M.sin(u * PI); q.mx = a + (B - a) * u; if (i === 5 || i === 9) { L.y = i === 5 ? -7 : 0; sfx('step', 0.5, 0.4); } yield 0.032; } L.y = 0; q.m = 0;  // something goes by under you
    k.play(L, 'sl_ups'); for (i = 1; i <= 8; i++) { q.b = 50 * i / 8; if (i > 3) q.arm = (i - 3) / 5; yield 0.03; } sfx('silence', 1, 0.5); near(1.45, x); yield 0.18; k.go(L, x - d * 9, 0.1); yield 0.14;  // from the wrong side, a finger
    L.hurt = 0.1; k.play(L, 'caught', 0.3, 1, 3); L.airborne = true; k.go(L, B, 0.17, k.eIn); sfx('yank', 0.8, 0.8); for (i = 5; i >= 0; i--) { q.arm = i / 6; yield 0.028; } q.arm = 0; L.hidden = true; q.k = 1; near(1.25, B);
    for (i = 0; i < 5; i++) { sfx(i & 1 ? 'land' : 'shove', 0.5 + i * 0.13, 0.5); k.shake(1.5 + i * 0.3); k.puff(B + (i - 2) * 9, 0, i & 1); yield 0.095; }
    q.k = 0; hole(); yield 0.2; o.hush = 0; L.hidden = false; put(L, B, -34); L.y = 0; H.land(c, S, d); st.top = 'r'; put(L, B, -40); k.play(L, 'flung'); k.go(L, S.mid + d * 48, 0.5, k.eLin); k.hop(L, S.mid + d * 48, 58, 0.5); L.trail = 0.3; sfx('shove', 0.6, 1); loose(1);
    put(A, S.mid - d * 33, 0); A.flip = d < 0; k.play(A, 'sl_hush'); for (i = 1; i <= 13; i++) { u = i / 13; q.b = 50 * M.max(0, 1 - u * 1.6); q.mx = B + (A.x - B) * M.min(1, u * 1.6); q.m = i < 9 ? 14 : 14 + (i - 8) * 10; q.mw = i < 9 ? 15 : 15 + (i - 8) * 3; yield 0.038; } A.hidden = false; off(L); soft(L.x, 1); k.play(L, 'tumble', 0.26); for (i = 7; i >= 0; i--) { q.m = 64 * i / 8; yield 0.034; } yield* up(L, d, 0.38);  // it gives you back; he comes up where he went in, tidy
  });

  // He points at your foot, a hand before the mask: do you know what you are standing on? You lift it to look.
  add('F', 'yourfoot', '', function* (c, A, L, d) {
    var i; near(1.3); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'sl_there'); sfx('silence', 1, 0.4); yield 0.34; near(1.6, (A.x + L.x) / 2 + d * 8); k.go(A, L.x - d * 50, 0.3, k.eIO); L.hurt = 0.05; yield 0.2; k.play(L, 'sl_sole'); yield 0.3; Z('shiver', 0.3); sfx('glass_clink', 0.6, 0.25); toes(A, L.x - d * 38, 0.4); yield 0.4;
    k.play(A, 'sl_lever', 0.16, 0, 0); k.go(A, L.x - d * 36, 0.12, k.eIO); hole(); yield 0.2; k.cut(A, 'sl_lever', 0.05); yield 0.05; o.hush = 0; H.land(c, S, d); st.top = 'r'; loose(1.1); L.airborne = true; k.play(L, 'flung'); k.hop(L, S.mid + d * 40, 44, 0.46); L.trail = 0.3; sfx('whoosh_f', 0.6, 0.8); sfx('shove', 1, 0.7); yield 0.3;
    k.play(A, 'sl_hush'); yield 0.16; off(L); soft(L.x, 1); k.play(L, 'slam', 0.1, 1, 2); yield 0.1; k.hop(L, L.x, 9, 0.22); yield 0.2; off(L); home(A, d, 0.36); yield* up(L, d, 0.34, 'flip', 12);
  });

  // == how he waits
  // Black. A breath, and there is a hill. One of its scars lifts a finger.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, X = s.mid + 26, i, t, b0 = st.front, q = { e: 190, h: 9 };
    st.front = function (g, ox, fy, h) { var i, y, e; if (q.h > 0.5) { lip(g, X - ox, fy, 40, q.h); for (i = -25; i < 26; i++) { y = fy - q.h * 0.62 + M.sin(i * 0.2) * 1.6; fill(g, MT[6], X + i - ox, y, 1, 1.5); if (i % 7 === 0) fill(g, MT[5], X + i - ox, y - 3, 1, 7); } } if (q.e > 0) for (y = 0; y < 420; y += 3) { e = q.e + (hs(y / 3, 9) + hs(y / 12, 3) * 3) * 9 - 24; if (q.e < 185) fill(g, INK, 0, y, e, 3); else fill(g, INK, 0, y, 180, 3); } if (b0) b0(g, ox, fy, h); };
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    try {
      P.free = V.free = true; P.hidden = V.hidden = true; put(P, s.mid - 92, 0); P.flip = false; put(V, X, 0); V.flip = true; k.play(V, 'sl_scar'); jump(1, s.mid - 10); sfx('hunt_breath', 0.35, 1); yield 0.2;
      o.cloudT = 1; Z('exhale', s); yield 0.3; for (i = 0; i <= 20; i++) { q.e = 190 - i * 9.6; yield 0.04; } q.e = 0;  // its breath comes in along the ground, and brings the light
      { var w = { p: { x: 34, pose: 1 }, high: 4 }; R.Engine.tween(w.p, 'x', 52, 1.1); R.Engine.tween(w, 'high', 10, 1.1, 'io'); yield* F.sleeper.wide(s, w, 1.1); }  // so big it is, and one very small comes over it
      delete o.cloudT; sfx('hunt_breath', 0.3, 0.8);
      P.hidden = false; k.play(P, 'walk'); k.go(P, s.mid - 58, 0.85, k.eLin); yield 0.42; sfx('step', 0.9, 0.6); yield 0.4; sfx('step', 0.6, 1); sfx('stone', 0.8, 0.8); k.shake(2.5); Z('ring', s, P.x, 0.5); Z('shiver', 0.8); sfx('glass_clink', 0.8, 0.6); k.play(P, 'sl_ups'); yield 0.6;  // one step too many
      jump(1.7, X - 14); sfx('silence', 1, 0.6); yield 0.3; V.hidden = false; k.play(V, 'sl_scar'); yield 0.05; k.play(V, 'sl_wake', 0.4, 0, 0); sfx('curtain', 1.5, 0.3); yield 0.7; k.play(V, 'sl_wake', 1.0, 1, 4); near(1.35, X - 10); for (i = 1; i <= 20; i++) { q.h = 9 * (1 - i / 20); yield 0.05; } q.h = 0; k.play(V, 'sl_hush'); yield 0.3;  // it was no scar
      near(1.02, s.mid - 14); k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'sl_tip'); t = 1.5; k.go(V, P.x + 36, t, k.eLin); for (i = 0; i < 5; i++) { sfx('curtain', 1.9 + (i & 1) * 0.2, 0.12); yield t / 5; }
      near(1.45, P.x + 18); k.play(V, 'sl_please'); k.play(P, 'sl_ups'); yield 0.7; k.play(P, 'sl_sneak'); near(1.12, s.mid - 6); k.go(P, s.mid - 33, 0.7, k.eIO); k.play(V, 'sl_tip'); V.flip = true; k.go(V, s.mid + 33, 0.9, k.eIO); yield 0.9; k.play(V, 'sl_hush'); k.play(P, 'guard', 0.24, 0, 1); yield 0.4;  // if you please: here
    } finally {
      st.front = b0 || null; delete o.cloudT; st.tick = tick; P.hidden = V.hidden = P.free = V.free = false; put(P, s.mid - 33, 0); put(V, s.mid + 33, 0); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6; o.hush = 0;
    }
  }

  // == how you lose
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, f0 = st.front, b0 = st.behind, q = { h: 0, sw: 0, x: 0 }, i, n, x;
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }
    st.front = function (g, ox, fy, h) { if (gone()) { st.front = f0 || null; st.behind = b0 || null; return; } if (q.h > 0.5) if (P.hidden) for (var j = 0; j < 2; j++) R.Sleep7.fold(g, { x: q.x + n * (j ? -9 : 9), w: j ? 17 : 26, h: q.h * (j ? 1.05 : 0.6), e: 0.55 }, ox, fy + 1); else R.Sleep7.fold(g, { x: q.x, w: 30, h: q.h, e: 0.7 }, ox, fy + 1); if (q.sw) { g.save(); g.beginPath(); g.rect(0, 0, 180, fy); g.clip(); sword(g, q.sx - ox, fy + q.sy, q.sa); g.restore(); lip(g, q.sx - ox + 2, fy, 9, 4); } if (f0) f0(g, ox, fy, h); };
    if (R.Art.hit7) R.Art.hit7.clear(); if (R.Scenes.nfight) { R.Scenes.nfight.hud = false; R.Scenes.nfight.line = null; }
    P.free = V.free = true; off(P); off(V); P.hidden = V.hidden = false; st.top = 'r'; P.flip = V.x < P.x; V.flip = V.x > P.x; n = V.x > P.x ? 1 : -1;  // n: the way from you to him
    if (o.end === 'wake' || o.end !== 'dead' && o.noise >= 12) yield* taken(P, V, n, q); else yield* tucked(P, V, n, q);
    st.tick = tick;
  }
  // It wakes. He points at you: him. Then there is no you, and he stands on the smooth place and waits until the last quill lies down.
  function* taken(P, V, n, q) {
    var x, i, N = 12;
    k.play(P, 'sl_ups'); k.play(V, 'sl_hush'); near(1.05, (P.x + V.x) / 2); hole(); yield 0.2; k.play(V, 'sl_you'); k.go(V, P.x + n * 58, 0.3, k.eIO); yield 0.4; k.play(P, 'sl_sole'); k.play(V, 'sl_tip'); V.flip = n < 0; k.go(V, P.x + n * 82, 0.4, k.eIO); yield 0.16;
    x = P.x; if (!o.woke) { var w = Z('wake', S, 'p'); if (w && w.next) yield* w; else { for (i = 1; i <= 20; i++) { q.x = x; q.h = 70 * i / 20; yield 0.05; } P.hidden = true; for (i = 20; i >= 0; i--) { q.h = 70 * i / 20; yield 0.04; } } }
    P.hidden = true; o.hush = 0; q.sw = 1; q.sx = x - n * 14; q.sy = 26; q.sa = -PI / 2 - n * 0.3; for (i = 0; i <= 8; i++) { q.sy = 26 - 37 * i / 8; yield 0.03; } sfx('stone', 1.2, 0.4);  // one more old blade in the hide
    near(1.05, x + n * 24); V.flip = n > 0; V.airborne = false; V.y = 0; k.play(V, 'sl_tip'); k.go(V, x + n * 8, 0.8, k.eIO); yield 0.8; near(1.15, x + n * 6); k.play(V, 'sl_crane'); N = M.max(1, M.round(o.noise || 12));
    for (i = N; i > 1; i--) { o.noise = i - 1; sfx('glass_clink', 0.5 + i * 0.07, 0.35); yield 0.13; } yield 0.5;
    k.play(V, 'sl_please', 0.5, 0, 1); near(1.3, x); yield 0.5; o.noise = 0; sfx('glass_clink', 0.4, 0.3); yield 0.3; k.play(V, 'sl_hush'); near(1, x); cam.fast = 1.5; Z('exhale', S); yield 0.8; yield* F.sleeper.wide(S, { r: { x: 96, pose: 2, flip: n > 0 }, high: 6 }, 1.2, true);  // and alone
  }
  // You fall. He is there before the floor is, lets you down without a sound, and pulls the hide up over you like a blanket.
  function* tucked(P, V, n, q) {
    var x = P.x, i, a0 = st.tick;
    st.tick = function (dt) { a0(dt); if (q.b) q.h = 15 + M.sin(T * 2.4) * 1.5; };
    near(1.3, x + n * 10); k.play(P, 'sl0_undone', 0.9, 0, 1); hole(); k.play(V, 'sl_tip'); V.flip = n > 0; k.go(V, x + n * 27, 0.28, k.eIn); sfx('curtain', 0.8, 0.5); yield 0.28; k.play(V, 'sl_hold'); k.play(P, 'sl_sag'); near(1.8, x + n * 13); sfx('shove', 1.6, 0.25); yield 0.75; soft(x, 0.5); o.hush = 0;
    q.sw = 1; q.sx = x - n * 17; q.sa = -PI / 2 - n * 0.3; q.sy = -6; sfx('hunt_breath', 0.4, 0.7); k.play(V, 'sl_tuck'); q.x = x - n * 2; for (i = 1; i <= 20; i++) { q.h = 15 * i / 20; if (i % 8 === 1) sfx('curtain', 0.6 + i * 0.02, 0.3); yield 0.04; } q.b = 1; T = 0; P.hidden = true; yield 0.25;
    k.play(V, 'sl_wake', 0.5, 2, 4); near(1.3, x + n * 14); yield 0.45; k.play(V, 'sl_tip'); V.flip = n < 0; k.go(V, x + n * 46, 0.7, k.eLin); near(1.15, x + n * 28); yield 0.7; V.flip = n > 0; k.play(V, 'sl_hush'); near(1.9, x + n * 34); cam.fast = 3; yield 0.3; Z('exhale', S); yield 2;  // a finger on the mask, and its breath goes out behind him
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
