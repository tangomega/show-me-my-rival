// SHOW ME MY RIVAL 2.0 - the Duel as a page of its own, to be played early (node v2/tools/build_night.js --duel): a title, the four hours to begin at, and what came of it. Not in the fortress.
(function (R) {
  'use strict';
  var A = R.DuelPage = {}, HOUR = ['BEFORE DAY', 'SUNRISE', 'NOON', 'LAST LIGHT'], END = { break: 'YOU BROKE HIM.', letup: 'YOU LET HIM UP.', betray: 'YOU BETRAYED HIM.' }, res = null, held = null, t0 = 0;
  A.open = function () { R.Engine.go('dtitle', {}, 0.3); };
  function on() { var d = R.Save.data.duelw; return d && d.i < 4 && (d.i > 0 || d.F) ? d : null; }
  function play(h) { if (h !== undefined) { R.Save.data.duelw = null; ['truth', 'habit', 'yours', 'song', 'either', 'terms', 'guess'].forEach(function (q) { if (h === 0) delete R.Save.data.seen['d_' + q]; }); } R.DuelRun.page = null; R.DuelRun.join(R.Game.rng, function (q) { res = q; A.open(); }, h === undefined ? {} : { hour: h }); }
  function list() {
    var E = R.Engine, b = E.H - Math.max(8, E.safe.bottom || 0), y = b - 78, l = [], g = on(), i;
    if (g) l.push({ id: 'on', s: 'GO ON: ' + HOUR[g.i], x: 3, y: y - 32, w: 174, h: 28 }, { id: 0, s: 'FROM THE START', x: 3, y: y, w: 174, h: 24, quiet: true }); else l.push({ id: 0, s: 'HE IS WAITING', x: 3, y: y - 6, w: 174, h: 30 });
    for (i = 0; i < 4; i++) l.push({ id: i + 10, s: HOUR[i], x: 3 + (i & 1) * 88, y: b - 48 + (i >> 1) * 25, w: 86, h: 23, quiet: true }); return l;
  }
  function at(x, y) { return list().filter(function (b) { return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; })[0]; }
  R.Scenes.dtitle = {
    enter: function () { t0 = 0; held = null; var L = R.Watch.ui.layout(); this.floors = [L.y - 60, L.y - 60]; R.Grit.use('ash'); var S = this.stage = R.Classic.stage(this, 'f_duel'); R.Fort.make(S, 'f_duel'); R.DuelRoom.hour(S, on() ? on().i : 0); S.busy = true; S.st.breathe(false); S.P.x = S.P.px = 118; S.V.x = S.V.px = 242; S.st.cam.foc = 180; S.o.dawn = 0.6; try { R.Audio.music('duel', 0.5); } catch (e) { /* silent */ } },
    update: function (dt) { t0 += dt; this.stage.busy = true; this.stage.update(dt); },
    draw: function (g) {
      var E = R.Engine, K = R.Soot, top = E.safe.top || 0, l = list(); this.stage.draw(g); K.slab(g, 0, top + 56, false); K.big(g, 'THE DUEL', 90, top + 7, 26, K.WHITE, { align: 'center' }); R.Watch.ui.T(g, res ? END[res.end] + ' YOU FELL ' + res.falls + (res.falls === 1 ? ' TIME' : ' TIMES') : 'HIS BODY NEVER LIES', 82, top + 42, K.ASH, 'center');
      K.slab(g, l[0].y - 6, E.H - l[0].y + 6, true); l.forEach(function (b) { R.Watch.ui.button(g, b, held === b.id); });
    },
    down: function (x, y) { var b = at(x, y); held = b ? b.id : null; },
    up: function (x, y) { var b = at(x, y), h = held; held = null; if (!b || b.id !== h || t0 < 0.3) return; if (h === 'on') play(); else play(h >= 10 ? h - 10 : h); },
    key: function () { if (t0 > 0.3) { if (on()) play(); else play(0); } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
