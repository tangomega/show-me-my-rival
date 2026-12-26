// SHOW ME MY RIVAL - who takes the thing of a room (R.SceneThings): one short beat between the finishing blow and what it learns.
// The rules of the nine things are in src/game/things7.js, their names in src/text/trials.js. The picture is the sprite
// thing_<id>; DRAFT stands in for one that has not been drawn.
//   create(S, L)      -> { show(room, way, first, who), over(), tap(), update(dt), draw(g) }
//   who()             { p: x of you, r: x of him or null when he has left the picture }
(function (R) {
  'use strict';

  var W = 16, RISE = 0.3, GO = 1.35, GONE = 1.75, FIRST = 1.6, LEAVE = 0.35;       // seconds: it comes up, it goes to whoever has it, it is there; the first one ever stays longer
  // one letter, one colour of R.Pal
  var INK = { k: 1, d: 4, m: 6, a: 8, w: 10, b: 11, u: 13, o: 24, y: 25, l: 21, f: 22, r: 18, e: 19, h: 20, t: 26, c: 27, s: 28, v: 29 };
  var DRAFT = {
    door: ['', '    kkkkkkkk', '   koooooooyk', '   kouuuuuuyk', '   koukkkkuyk', '   koukkkkuyk', '   kouuuuuuyk', '   kouuuuuuyk', '   kouuuulfyk', '   kouuuuuuyk', '   koukkkkuyk', '   koukkkkuyk', '   koukkkkuyk', '   kouuuuuuyk', '   kkkkkkkkkk'],
    bell: ['', '      kkkk', '      kyyk', '     kkyykk', '    koyylyyk', '    koyylyyk', '    koyylyyk', '    koyylyyk', '   kooyylyyyk', '   kooyylyyyk', '  koooyylyyyyk', '  kkkkkkkkkkkk', '      kook', '       kk'],
    reflection: ['', '     kkkkkk', '    kyyyyyyk', '   kyttttccyk', '   kytkkktcyk', '   kytkwwkcyk', '   kytkwkkcyk', '   kyttkkkcyk', '   kytkkkkkyk', '   kytkkkkkyk', '    kyyyyyyk', '     kkyykk', '      kook', '      kook', '       kk'],
    wind: ['', '', '     sss', '    s   s', '        s', '  wwwwwws', '', ' ssssssssssss', '             s', '  wwwwww     s', '        w  ss', '        w', '    s  w', '     ss'],
    ghost: ['', '     kkkkk', '    kaaaaak', '   kawwwwwak', '   kwwwwwwak', '   kwkkwkkak', '   kwkkwkkak', '   kwwwwwwak', '   kwwwwwwak', '   kwwwwwwak', '   kawwwwwak', '   kawwwwaak', '   kakawakak', '    k ka k k', '       k'],
    eye: ['', '', '', '     kkkkkk', '   kkwwwwwwkk', '  kwwwrrrrwwwk', ' kwwwrekkerwwwk', ' kwwwrkkkkrwwwk', ' kwwwrekkerwwwk', '  kwwwrrrrwwwk', '   kkwwwwwwkk', '     kkkkkk'],
    coal: ['', '', '', '      kkkk', '    kkddddkk', '   kddhhddddk', '  kddhfhdddek', '  kdddhhddehk', ' kddeddddehlek', ' kdehedddddeek', ' kddeddhhddddk', '  kddddhfhddk', '   kkddddddk', '     kkkkkk'],
    cup: ['', '   kkkkkkkkkk', '   kreeeeeerk', '   kyrrrrrryk', '   kyylyyyyok', '   kyylyyyyok', '    kylyyyok', '     kyyyok', '      kyok', '      kyok', '      kyok', '     kyyyok', '    kylyyyok', '    kkkkkkkk'],
    curtain: ['', ' kkkkkkkkkkkkkk', ' kyylyylyylyyok', ' kkkkkkkkkkkkkk', '  kerreekreerk', '  kerreekreerk', '  kerreekreerk', '  kerreekreerk', '  kerrek kreek', '  kllllk klllk', '  kerrk   kerk', '  kerek   kerk', '  kerek   kerk', '  kkkkk   kkkk']
  };
  var made = {};
  function draft(id) {
    var c = made[id], g, x, y, s;
    if (c || !DRAFT[id]) return c || null;
    c = made[id] = document.createElement('canvas'); c.width = c.height = W; g = c.getContext('2d');
    for (y = 0; y < DRAFT[id].length; y++) for (s = DRAFT[id][y], x = 0; x < s.length; x++) if (INK[s[x]]) { g.fillStyle = R.Pal.hex[INK[s[x]]]; g.fillRect(x, y, 1, 1); }
    return c;
  }
  // The thing with its middle at x, y.
  function thing(g, id, x, y) {
    var n = 'thing_' + id, m = R.Art.spriteImg && R.Art.spriteImg(n), c;
    if (m) { R.Art.sprite(g, n, x - (m.w >> 1), y - (m.h >> 1)); return; }
    c = draft(id); if (c) g.drawImage(c, Math.round(x) - W / 2, Math.round(y) - W / 2);
  }

  function create(S, L) {
    var q = null, api = {};
    function sfx(n, p) { if (R.Audio) R.Audio.sfx(n, { pitch: p }); }
    api.show = function (room, way, first, who) {
      var t = R.Things7.byRoom[room], held, T = R.Text.things, mine;
      if (!t) return null;
      held = R.Things7.deal({ scars: [{ room: room, way: way }] }); mine = held.p.length > 0;
      q = { id: t.id, mine: mine, who: who, t: 0, line: T.takes(mine, t.id), more: first ? T.first(mine) : null, go: GO + (first ? FIRST : 0) };
      sfx('select', 0.6); return mine ? 'p' : 'r';
    };
    api.over = function () { return !q || q.t >= q.go + GONE - GO + LEAVE; };
    api.tap = function () { if (q && q.t < q.go) q.t = q.go; };
    api.update = function (dt) { var b; if (!q) return; b = q.t; q.t += dt; if (b < q.go && q.t >= q.go) sfx('whoosh_f', q.mine ? 1.1 : 0.7); if (b < q.go + GONE - GO && q.t >= q.go + GONE - GO) { sfx(q.mine ? 'boon' : 'seal', q.mine ? 1 : 0.6); R.Engine.buzz(10); } };
    api.draw = function (g) {
      var y0, x, y, u, w, to, hex = R.Pal.hex, C = { align: 'center' };
      if (!q || api.over()) return;
      y0 = L.arenaY + 62; u = Math.min(1, q.t / RISE); u = 1 - (1 - u) * (1 - u); x = 90; y = L.floorY - 10 + (y0 - L.floorY + 10) * u;
      if (q.t < q.go + GONE - GO) {
        if (q.t > RISE && q.t < q.go) {                          // a dark plate, the words under it, until it goes
          w = Math.max(R.Font.width(q.line), q.more ? R.Font.width(q.more) : 0) / 2 + 5; g.fillStyle = hex[1]; g.fillRect(Math.floor(90 - w), y0 - 11, Math.ceil(w * 2), q.more ? 46 : 36);
          R.Font.draw(g, q.line, 90, y0 + 15, q.mine ? 21 : 19, C); if (q.more) R.Font.draw(g, q.more, 90, y0 + 25, 10, C);
        }
        if (q.t > q.go) { u = (q.t - q.go) / (GONE - GO); u *= u; w = q.who(); to = q.mine ? w.p : w.r === null ? (w.p > 90 ? -12 : 192) : w.r; x += (to - x) * u; y += (L.floorY - 22 - y) * u - Math.sin(u * Math.PI) * 14; }
        thing(g, q.id, x, y);
      }
    };
    return api;
  }

  // ON: false keeps the things out of fights 1 to 6: no stake on the card, no beat after the blow.
  R.SceneThings = { ON: false, create: create, thing: thing };
})(globalThis.RIVAL = globalThis.RIVAL || {});
