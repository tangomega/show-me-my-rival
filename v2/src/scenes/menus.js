// SHOW ME MY RIVAL 2.0 - the small scenes around the fights of the first playable: title, fire, a card, the end.
(function (R) {
  'use strict';
  R.Scenes = R.Scenes || {};
  function sfx(n) { try { R.Audio.sfx(n); } catch (e) { /* silent */ } }
  function btn(g, b, label, down) { var D = R.D; D.rect(g, b.x, b.y, b.w, b.h, down ? 10 : 4); D.rect(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, down ? 10 : 2); R.Font.draw(g, label, b.x + (b.w >> 1), b.y + ((b.h - 7) >> 1), down ? 1 : 10, { align: 'center' }); }
  function inside(b, x, y) { return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; }

  function away() { var e = R.Game.run && R.Game.run.endings; return e && e[e.length - 1] === 'F' ? 18 : 0; }      // betrayed, he sits further from you

  var title = {
    enter: function () { var E = R.Engine; title.b = [{ id: 'go', x: 30, y: E.H - 112, w: 120, h: 26 }, { id: 'new', x: 30, y: E.H - 80, w: 120, h: 20 }, { id: 'snd', x: 30, y: E.H - 54, w: 120, h: 20 }]; title.pr = null; try { R.Audio.music('title', 1); } catch (e) { /* silent */ } },
    draw: function (g) {
      var E = R.Engine, D = R.D, t = E.time, run = R.Game.resumable();
      D.rect(g, 0, 0, E.W, E.H, 1);
      // The one drawing of his mask, close, cut by the red of his scarf. Every run he was beaten in has cracked it, three at most.
      var hx = R.Pal.hex, wins = Math.min(3, (R.Save.data.meta && R.Save.data.meta.wins) || 0), sway = Math.round(Math.sin(t * 0.7) * 2);
      D.disc(g, 90, 84, 66, 18);
      D.poly(g, [20, 156, 36, 96, 52, 40, 74, 14, 92, 8, 112, 16, 130, 42, 144, 98, 160, 156], 1);      // the hood
      if (R.Mask) R.Mask.draw(g, 90, 84, 104, { col: hx[10], edge: hx[2], crack: wins, tilt: sway * 0.5 });
      D.poly(g, [38, 134, 90, 146, 142, 134, 148, 148, 90, 160, 32, 148], 18);
      D.poly(g, [132, 138, 172, 126 + sway, 180, 136 + sway * 2, 180, 144 + sway * 2, 136, 150], 16);
      R.Font.draw(g, 'SHOW ME MY', 90, 170, 10, { align: 'center' });
      R.Font.draw(g, 'RIVAL', 90, 183, 10, { align: 'center', scale: 3 });
      btn(g, title.b[0], run ? 'GO ON' : 'FIGHT', title.pr === 'go');
      if (run) btn(g, title.b[1], 'START AGAIN', title.pr === 'new');
      btn(g, title.b[2], R.Save.data.settings.muted ? 'SOUND: OFF' : 'SOUND: ON', title.pr === 'snd');
      R.Font.draw(g, 'Developed by tangoSHELL \u00b7 2026', 90, E.H - 16 - (E.safe ? E.safe.bottom || 0 : 0), 6, { align: 'center' });
    },
    down: function (x, y) { title.pr = null; for (var i = 0; i < 3; i++) if (inside(title.b[i], x, y)) title.pr = title.b[i].id; },
    up: function (x, y) {
      var d = title.pr, hit = null; title.pr = null;
      for (var i = 0; i < 3; i++) if (inside(title.b[i], x, y)) hit = title.b[i].id;
      if (!d || d !== hit) return;
      sfx('select');
      if (d === 'snd') { var s = R.Save.data.settings; s.muted = !s.muted; try { R.Audio.setMuted(s.muted); } catch (e) { /* silent */ } R.Save.commit(); }
      else if (d === 'go') R.Game.resumable() ? R.Game.resume() : R.Game.newRun();
      else if (d === 'new' && R.Game.resumable()) R.Game.newRun();
    },
    key: function () { R.Game.resumable() ? R.Game.resume() : R.Game.newRun(); }
  };

  // E.go('card', { head, lines:[...], next:function, button:'GO ON', fire:bool, hand:bool })
  var card = {
    enter: function (a) { var E = R.Engine; card.a = a || {}; card.b = { x: 30, y: E.H - 60, w: 120, h: 26 }; card.pr = false; card.armed = false; card.want = false; R.Engine.after(0.4, function () { card.armed = true; if (card.want) { card.want = false; card.armed = false; if (card.a.next) card.a.next(); } }); if (card.a.music !== undefined) { try { R.Audio.music(card.a.music, 1); } catch (e) { /* silent */ } } },
    draw: function (g) {
      var E = R.Engine, D = R.D, a = card.a, y = 40, i, t = E.time;
      D.rect(g, 0, 0, E.W, E.H, 1);
      if (a.fire) {
        var f = Math.floor(t * 7) % 3; y = 126;
        D.poly(g, [70, 104, 78, 64 - f * 2, 90, 44 + f * 3, 102, 66 - f, 110, 104], 20); D.poly(g, [79, 104, 84, 78 + f, 90, 64 - f * 2, 97, 80, 101, 104], 22);
        D.rect(g, 62, 104, 56, 3, 13);
        R.Fig.draw(g, { who: 'p', pose: 'kneel', x: 40, y: 107, s: 1, cols: { body: 3, inner: 4, dark: 1 }, noBlade: true });
        R.Fig.draw(g, { who: 'r', pose: 'kneel', x: 142 + away(), y: 107, s: 1, flip: true, t: Math.floor(t * 12) / 12, cols: { body: 2, inner: 2, mask: 10, scarf: 18, blade: 8, spent: 5 }, hand: R.Rule.makeHand(R.Cfg.hand), noBlade: false });
        if (R.Karma && R.Game.run && R.Game.run.endings.length) R.Karma.drawMaskSign(g, 132 + away(), 40, R.Game.run.endings);      // what he carries
      }
      if (a.head) { R.Font.draw(g, a.head, 90, y, 23, { align: 'center' }); y += 16; }
      for (i = 0; i < (a.lines || []).length; i++) y += R.D.para(g, a.lines[i], 90, y, 160, 10) + 6;
      if (a.hand && R.Game.run) {
        var m = R.Game.run.marks, tr = R.Game.run.tears, ks = ['S', 'G', 'F']; y += 4;
        for (i = 0; i < 3; i++) { var x = 34 + i * 44, c = tr[ks[i]] ? 7 : m[ks[i]] ? [18, 27, 29][i] : 10; D.icon(g, ks[i], x, y, c, 2); D.icon(g, ks[i], x + 17, y, c, 2); R.Font.draw(g, (m[ks[i]] ? '+' + m[ks[i]] * R.Cfg.mark : '') + (tr[ks[i]] ? ' -' + tr[ks[i]] : '') || ' ', x + 15, y + 18, c, { align: 'center' }); }
      }
      btn(g, card.b, a.button || 'GO ON', card.pr);
    },
    down: function (x, y) { card.pr = inside(card.b, x, y); },
    up: function (x, y) { var d = card.pr; card.pr = false; if (d && !card.armed && inside(card.b, x, y)) card.want = true;      // a tap before the card is ready is kept, not lost
      if (d && card.armed && inside(card.b, x, y)) { sfx('select'); card.armed = false; if (card.a.next) card.a.next(); } },
    key: function () { if (card.armed) { card.armed = false; if (card.a.next) card.a.next(); } }
  };
  R.Scenes.title = title; R.Scenes.card = card;
})(globalThis.RIVAL = globalThis.RIVAL || {});
