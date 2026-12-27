// SHOW ME MY RIVAL 2.0 - the colours of the rooms. The look stays soot and bone: the same seven tones, dark to light, the same torn edges and strokes. But every room is
// printed with its own inks, two to five of them, as a woodcut is: what was grey is now the ink of that room. His scarf, blood, fire and the floods of the three deeds
// (red, gold, violet) stay the strongest colours of the game, so no room is red, bright gold or violet.
//
//   R.Grit.color(id, { back, floor, front, sheets: { name: ink }, keys: { name: ink } })
//     back    the wall and what is behind the bodies.   floor, front   if they are printed with another ink than the back
//     sheets  drawings of build() (p.q.<name>) with an ink of their own.   keys   rows of stain.HUES that a room made for itself (the Eclipse: sun)
//     an ink is a name from INKS or seven colours. The steps of light are the same in all of them (about 4 10 22 42 74 88 98 of 100): change the hue, never the step
//     by(o)   a fight with several places (the Duel, the Liar, the Cruel): the names of the colours of the place it is in now, and of any other that can be seen too: [now, other]. o: the options of its place
//     an ink 'night/rose' takes its four dark steps from one ink and its three light steps from another: a dark sky and the light in it
//   R.Grit.ink(name) -> seven palette numbers.   A colour is laid on with G.lay(id, 'back' | 'floor' | 'front') and taken off with G.lay(null): place7_grit_kit.js and the Nave do that
(function (R) {
  'use strict';
  if (!R.Grit || !R.Grit.stain) return;
  var G = R.Grit, HUES = G.stain.HUES, SOOT = HUES[0].slice(), P = R.Pal, OWN = {}, MADE = {}, ROOMS = {}, i;
  var INKS = {
    sea: '04151a 07303a 0f5560 33908a 86cdb2 c9ecd0 f6fbe6',        // green water
    deep: '05101f 0b2440 134a70 3c84a0 90c6cc d2ebe2 f8fcf2',        // blue water
    night: '060b20 101c4a 1f3a80 4d6db2 9db9de d2e2ee f7faf8',       // a clear night
    butter: '080c1e 1b2648 46506a 938c68 dfcb84 f5e9b0 fffbe2',      // moonlight, straw
    moss: '0a130b 172b1b 2f5030 6b8449 b9c57c e2e2ae fbf8e0',
    malachite: '05130f 0a2c23 135541 3e8867 a2cda2 daeac6 fbfaea',
    patina: '06141a 0f3436 1f6058 4e9c86 98d0b4 d0ead2 f6fbec',      // old bronze
    sand: '140f0d 2d211c 5c4633 9c7e5c d8bf94 efe0bd fdf6e2',
    clay: '150e0b 3a2216 70462c ae7c50 dfb78e f2dec2 fdf6e8',        // earth
    petrol: '06121a 0c2b3b 18495f 4a8090 a2c4c4 d8e4da fbfaf0',
    ice: '04101e 0a2946 185480 5a9cbc a8dae0 d8f3ee f8fffb',
    rose: '110c18 2c1f38 553f60 a27f92 e4bcb4 f6decf fff7ea',        // the hour before the sun
    sulfur: '0f1109 2a2d13 575b1f 98983e d2cf70 ebe9a8 fbf9dc',
    smoke: '0c0e12 1f2426 41494a 7c837c bfc2b2 e2e2d0 faf8ec',
    slate: '090d16 1a2636 34495e 6d8296 b4c4cc dde4e2 fafaf2',
    rust: '120d10 33211f 654036 a8785e e0b99c f4dfca fef7ea',
    linen: '0c0f18 23262e 4a4a4c 8b8478 d3c6ac efe4cc fffaee',
    // for the Cruel: the dark stays as black as soot, only the light has a colour
    bile: '04070f 0b0e14 2c3018 7a7a34 c4c266 e8e6a8 fbf9dc', cold: '04070f 08111b 123a50 3f7c94 98ced6 d2efec f8fffb', mould: '04070f 07121a 0f3f34 3a8064 98c89a d6e8c4 fbfaea', tallow: '04070f 120f14 4a3020 9a6c48 dcb48c f2dec2 fdf6e8', drowned: '04070f 0a1026 1c3470 4c6cb0 9cb8de d2e2ee f7faf8'
  };
  function ink(n) {
    var q; if (Array.isArray(n)) return n; if (MADE[n]) return MADE[n]; if (n.indexOf('/') > 0) { q = n.split('/'); return (MADE[n] = ink(q[0]).slice(0, 4).concat(ink(q[1]).slice(4))); }
    return (MADE[n] = (INKS[n] || n).split(' ').map(function (s) { if (OWN[s]) return OWN[s]; var v = parseInt(s, 16); P.hex.push('#' + s); P.rgb.push([v >> 16 & 255, v >> 8 & 255, v & 255]); return (OWN[s] = P.hex.length - 1); }));
  }
  G.ink = ink; G.INKNAMES = INKS;
  G.color = function (id, q) { ROOMS[id] = q; };
  // the ink of its window on the map: what the room is remembered by
  var DOOR = { nave: 'night', bell: 'rose', stage: 'malachite', hoist: 'sand', oath: 'patina', organ: 'butter', auction: 'rose', kiln: 'clay' };
  G.doorInk = function (id) { return DOOR[id] || ROOMS[id] && ROOMS[id].back || null; };
  function of(id, o) { var c = ROOMS[id]; return c && c.by ? ROOMS[c.by(o || {})[0]] || null : c || null; }
  G.colorOf = of;
  // rows that a place made out of the row "no deed" (the Duel's nights): they follow it. steps: which tone stands where
  var DERIVED = []; G.derive = function (row, steps) { DERIVED.push([row, steps]); };
  function put(m) { var j, i, d; for (j = 0; j < 7; j++) HUES[0][j] = m[j]; for (i = 0; i < DERIVED.length; i++) { d = DERIVED[i]; for (j = 0; j < 7; j++) HUES[d[0]][j] = m[d[1][j]]; } }
  // the row "no deed" of the paint is changed in place: every drawing asks for that row, whoever made it
  G.lay = function (id, part, o) {
    var c = id && of(id, o); G.inked = c || null; if (!c) { put(SOOT); if (id) G.rim = null; return; }
    put(ink(c[part] || c.back)); G.rim = c.rim ? ink(c.rim) : ink(c.back);
  };
  // under which name a drawing keeps its picture in this row: the row and the ink that lies there now
  G.inkKey = function (hue) { var m = HUES[hue]; return hue > 0 && hue < 4 ? hue : hue + ':' + m[2] + ':' + m[5]; };
  // drawings with an ink of their own, set once after build(): a sheet, a list of them, lists of lists
  function mark(s, m) { if (!s) return; if (s.get) s.own = m; else if (Array.isArray(s)) s.forEach(function (x) { mark(x, m); }); else if (typeof s === 'object' && !s.nodeType) Object.keys(s).forEach(function (k) { mark(s[k], m); }); }
  G.sheetInks = function (id, q) { var c = ROOMS[id], k; if (!c || !q) return q; for (k in c.sheets || {}) mark(q[k], ink(c.sheets[k])); for (k in c.keys || {}) HUES[k] = ink(c.keys[k]); return q; };
  // the palette of one room: what all rooms may use, and its own inks (of every place that can be seen now, if it has several)
  var PALS = {};
  G.palOf = function (id, all, o) {
    var c = ROOMS[id], ids = c && c.by ? c.by(o || {}) : [id], key = ids.join(), l, add; if (!c) return all; if (PALS[key]) return PALS[key]; l = PALS[key] = all.slice();
    add = function (n) { if (n) ink(n).forEach(function (x) { if (l.indexOf(x) < 0) l.push(x); }); };
    ids.concat(c.by ? [id] : []).forEach(function (i) { var c = ROOMS[i], k; if (!c) return; [c.back, c.floor, c.front, c.rim].forEach(add); for (k in c.sheets || {}) add(c.sheets[k]); for (k in c.keys || {}) add(c.keys[k]); (c.also || []).forEach(add); }); return l;
  };

  G.color('nave', { back: 'night', floor: 'sand', sheets: { sun: 'butter', pier: 'slate', rub: 'slate', leaf: 'clay', end: 'slate', pews: 'clay' } });
  G.color('kiln', { back: 'petrol', floor: 'rust' });
  G.color('bell', { back: 'rose', floor: 'petrol', sheets: { bell: 'patina', near: 'petrol', deck: 'petrol' } });
  G.color('wake', { back: 'moss', floor: 'clay', sheets: { sky: 'petrol', dusk: 'petrol', tree: 'petrol', low: 'clay', heap: 'clay', rubble: 'clay', loose: 'clay' } });
  G.color('feast', { back: 'malachite', floor: 'linen', front: 'linen' });
  G.color('moon', { back: 'butter', floor: 'deep' });
  G.color('leak', { back: 'sea', front: 'sea' });
  G.color('stage', { back: 'petrol', floor: 'sand', sheets: { sky: 'ice', wv: 'sea', gate: 'rust', night: 'night', moon: 'butter', tr: 'moss', cur: 'malachite', top: 'malachite', brick: 'clay', hall: 'clay', seats: 'malachite' } });
  G.color('draught', { back: 'ice', floor: 'clay', sheets: { far: 'slate', mid: 'slate', near: 'slate' } });
  G.color('ice', { back: 'ice', sheets: { wall: 'clay' } });
  G.color('bridge', { back: 'patina', sheets: { gap: 'patina', walls: 'patina', left: 'clay', right: 'clay' }, front: 'clay' });
  G.color('bones', { back: 'patina', floor: 'clay', sheets: { hot: 'butter' } });
  G.color('oath', { back: 'clay', floor: 'patina' });
  G.color('sundial', { back: 'sand', keys: { sun: 'sand', sunN: 'night' } });
  G.color('cloister', { back: 'slate', floor: 'deep', sheets: { garden: 'moss', floor: 'deep' } });
  G.color('scales', { back: 'rust', floor: 'petrol' });
  G.color('auction', { back: 'malachite', floor: 'clay', sheets: { wall: 'rose' } });
  G.color('organ', { back: 'slate', sheets: { lit: 'butter', ray: 'butter', dark: 'patina' } });
  G.color('penance', { back: 'clay', floor: 'deep', front: 'clay' });
  G.color('hoist', { back: 'petrol', floor: 'petrol', sheets: { lit: 'sand', dusk: 'sand' } });
  G.color('quarry', { back: 'rust' });
  G.color('fever', { back: 'sulfur' });
  G.color('outer', { back: 'slate', floor: 'clay', front: 'slate', sheets: { sky: 'rose', court: 'butter', spill: 'butter' } });
  // the four last fights. The Duel is one day: night with the first rose in it, a green morning, a cold noon, the last warm light
  G.color('duel', { by: function (o) { var n = Math.max(0, Math.min(3, o.hour | 0)); return ['duel' + n].concat(o.turn > 0 && n < 3 ? ['duel' + (n + 1)] : []); }, sheets: { pave: 'clay', hilt: 'patina', guard: 'patina', white3: 'sand', mount: 'slate' } });
  G.color('duel0', { back: 'night/rose' });
  G.color('duel1', { back: 'patina/butter' });
  G.color('duel2', { back: 'deep/ice' });
  G.color('duel3', { back: 'night/clay' });
  // the Liar: every room another stage set, none of them true
  G.color('liar', { by: function (o) { return ['liar' + (o.room || 1)].concat(o.rip ? ['liar' + o.rip.to] : []); } });
  G.color('liar1', { back: 'moss', sheets: { sun: 'butter' } });
  G.color('liar2', { back: 'malachite/linen' });
  G.color('liar3', { back: 'night/butter' });
  G.color('liar4', { back: 'rose', sheets: { floor: 'clay' } });
  G.color('liar5', { back: 'petrol/sand', floor: 'rust/sand' });
  G.color('liar6', { back: 'petrol/sulfur' });
  G.color('liar7', { back: 'sea/ice' });
  // the Cruel: black, and one light that is a little wrong
  G.color('cruel', { by: function (o) { return ['cruel' + (o.form || 1)]; } });
  G.color('cruel1', { back: 'bile' });
  G.color('cruel2', { back: 'cold' });
  G.color('cruel3', { back: 'mould' });
  G.color('cruel4', { back: 'tallow' });
  G.color('cruel5', { back: 'drowned' });
  G.color('sleeper', { back: 'ice', floor: 'moss', sheets: { steam: 'rose', skin: 'moss', edge: 'moss' } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
