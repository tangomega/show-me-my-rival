// SHOW ME MY RIVAL 2.0 - the colours of the rooms. The look stays soot and bone: the same seven tones, dark to light, the same torn edges and strokes. But every room is
// printed with its own inks, two to five of them, as a woodcut is: what was grey is now the ink of that room. His scarf, blood, fire and the floods of the three deeds
// (red, gold, violet) stay the strongest colours of the game, so no room is red, bright gold or violet.
//
//   R.Grit.color(id, { back, floor, front, sheets: { name: ink }, keys: { name: ink } })
//     back    the wall and what is behind the bodies.   floor, front   if they are printed with another ink than the back
//     sheets  drawings of build() (p.q.<name>) with an ink of their own.   keys   rows of stain.HUES that a room made for itself (the Eclipse: sun)
//     an ink is a name from INKS or seven colours. The steps of light are the same in all of them (about 4 10 22 42 74 88 98 of 100): change the hue, never the step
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
    linen: '0c0f18 23262e 4a4a4c 8b8478 d3c6ac efe4cc fffaee'
  };
  function ink(n) {
    if (Array.isArray(n)) return n; if (MADE[n]) return MADE[n];
    return (MADE[n] = (INKS[n] || n).split(' ').map(function (s) { if (OWN[s]) return OWN[s]; var v = parseInt(s, 16); P.hex.push('#' + s); P.rgb.push([v >> 16 & 255, v >> 8 & 255, v & 255]); return (OWN[s] = P.hex.length - 1); }));
  }
  G.ink = ink; G.INKNAMES = INKS;
  G.color = function (id, q) { ROOMS[id] = q; };
  // the ink of its window on the map: what the room is remembered by
  var DOOR = { nave: 'night', bell: 'rose', stage: 'malachite', hoist: 'sand', oath: 'patina', organ: 'butter', auction: 'rose', kiln: 'clay' };
  G.doorInk = function (id) { return DOOR[id] || ROOMS[id] && ROOMS[id].back || null; };
  G.colorOf = function (id) { return ROOMS[id] || null; };
  function put(m) { for (var j = 0; j < 7; j++) HUES[0][j] = m[j]; }
  // the row "no deed" of the paint is changed in place: every drawing asks for that row, whoever made it
  G.lay = function (id, part) {
    var c = id && ROOMS[id]; G.inked = c || null; if (!c) { put(SOOT); if (id) G.rim = null; return; }
    put(ink(c[part] || c.back)); G.rim = c.rim ? ink(c.rim) : ink(c.back);
  };
  // drawings with an ink of their own, set once after build(): a sheet, a list of them, lists of lists
  function mark(s, m) { if (!s) return; if (s.get) s.own = m; else if (Array.isArray(s)) s.forEach(function (x) { mark(x, m); }); else if (typeof s === 'object' && !s.nodeType) Object.keys(s).forEach(function (k) { mark(s[k], m); }); }
  G.sheetInks = function (id, q) { var c = ROOMS[id], k; if (!c || !q) return q; for (k in c.sheets || {}) mark(q[k], ink(c.sheets[k])); for (k in c.keys || {}) HUES[k] = ink(c.keys[k]); return q; };
  // the palette of one room: what all rooms may use, and its own inks
  G.palOf = function (id, all) { var c = ROOMS[id], l = all.slice(), add = function (n) { if (n) ink(n).forEach(function (x) { if (l.indexOf(x) < 0) l.push(x); }); }, k; if (!c) return all; [c.back, c.floor, c.front, c.rim].forEach(add); for (k in c.sheets || {}) add(c.sheets[k]); for (k in c.keys || {}) add(c.keys[k]); (c.also || []).forEach(add); return l; };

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
  G.color('sleeper', { back: 'ice', floor: 'moss', sheets: { steam: 'rose', skin: 'moss', edge: 'moss' } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
