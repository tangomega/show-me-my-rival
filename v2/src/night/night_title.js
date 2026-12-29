// SHOW ME MY RIVAL 2.0 - the scene 'title': the opening (R.Opening), once for everybody who comes for the first time, and the picture of the game with its buttons.
// Three parts. 'wait': black, one light, until a finger wakes the sound (a phone lets a page make no sound before that). 'film': the opening; a touch ends it. 'title': the picture.
// Whoever touches the lit window in his eye sees the opening again.
(function (R) {
  'use strict';
  var S = R.Soot, M = Math, Op = R.Opening, E, T, NAME = 2.4, RATE = 32000, snd = null;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n, f) { try { R.Audio.music(n, f === undefined ? 1.2 : f); } catch (e) { /* silent */ } }

  // ------------------------------------------------------------------ the sound of the opening: made while the light waits, a few thousandths of a second in every picture
  function make(ms) { var t = Date.now(); if (!snd) { snd = R.OpeningSound(Op.SHOTS, RATE); snd.i = 0; } while (snd.i < snd.jobs.length && Date.now() - t < ms) snd.jobs[snd.i++](); return snd.i >= snd.jobs.length; }
  function play() {
    var K = R.Audio && R.Audio._kit, c = K && K.ctx(), g = K && K.graph(), b, l; hush(0); if (!c || !g || !c.createBuffer) return;
    try { if (!snd.b) { l = snd.out(); b = c.createBuffer(2, l[0].length, RATE); b.getChannelData(0).set(l[0]); b.getChannelData(1).set(l[1]); snd.b = b; snd.jobs = []; snd.i = 0; snd.out = null; } ti.g = c.createGain(); ti.g.gain.value = 1; ti.n = c.createBufferSource(); ti.n.buffer = snd.b; ti.n.connect(ti.g); ti.g.connect(g.sfx); ti.at = c.currentTime + 0.03; ti.n.start(ti.at); } catch (e) { ti.n = null; }
  }
  function hush(sec) { var c, n = ti.n; ti.n = null; if (!n) return; try { c = R.Audio._kit.ctx().currentTime; ti.g.gain.setValueAtTime(1, c); ti.g.gain.linearRampToValueAtTime(0, c + sec + 0.02); n.stop(c + sec + 0.05); } catch (e) { /* it has ended */ } }
  // the picture goes by the clock of the sound, so that every cut falls on its blow
  function clock(t) { var c; try { c = ti.n && R.Audio._kit.ctx(); if (c && c.state === 'running') { c = c.currentTime - ti.at; if (M.abs(c - t) > 0.05 && c >= 0 && c < ti.n.buffer.duration) return c; } } catch (e) { /* silent */ } return t; }

  var ti = {
    enter: function (o) {
      E = R.Engine; T = R.NightUI.T; ti.o = o; ti.pressed = null; ti.ask = false; ti.gone = false; ti.t = 0; ti.w = 0; Op.load();
      if (R.Save.data.seen.opening) { ti.part = 'title'; if (ti.seen) ti.t = NAME; else sfx('big_bell', 0.5, 0.7); music('title'); } else { ti.part = 'wait'; music(null, 0.3); } ti.seen = true; ti.make();
    },
    exit: function () { hush(0.3); },
    make: function () {
      var y = E.H - 24 - M.min(8, E.safe.bottom || 0), m = R.Save.data.settings.muted, row = [{ id: 'list', s: 'PICK A FIGHT' }, { id: 'mute', s: m ? 'SOUND: OFF' : 'SOUND: ON' }], w;
      if (ti.ask) { row = [{ id: 'erase', s: 'START OVER' }, { id: 'keep', s: 'KEEP IT' }]; if (R.NightGame.knows()) row.unshift({ id: 'skip', s: 'ALL AT ONCE' }); } else if (ti.o.goon) row.unshift({ id: 'new', s: 'NEW GAME' });
      w = M.floor((174 - (row.length - 1) * 3) / row.length); row.forEach(function (b, i) { b.x = 3 + i * (w + 3); b.y = y; b.w = w; b.h = 18; b.soft = true; }); if (ti.o.goon && !ti.ask) row[1].s = 'ANY FIGHT';
      ti.bs = ti.ask ? row : [{ id: 'go', s: ti.o.goon ? 'GO ON' : 'GO IN', x: 3, y: y - 24, w: 174, h: 21 }].concat(row);
    },
    lay: function () { return { safe: E.safe.top || 0, foot: E.H - 48 - M.min(8, E.safe.bottom || 0) }; },
    start: function () { ti.part = 'film'; ti.t = 0; ti.play = false; ti.w = 0; music(null, 0.3); },
    // the opening is over, or somebody had enough of it
    end: function (cut) { if (ti.part === 'title') return; R.Save.data.seen.opening = true; R.Save.commit(); ti.part = 'title'; ti.t = 0; ti.w = 0; if (cut) { hush(0.12); sfx('big_bell', 0.5, 0.7); music('title'); } },
    update: function (dt) {
      ti.w += dt;
      if (ti.part === 'wait') { make(7); return; }
      if (ti.part === 'film') { if (!ti.play) { if ((!make(14) || !Op.ready()) && ti.w < 8) return; ti.play = true; if (make(0)) play(); } ti.t = clock(ti.t + dt); if (ti.t >= Op.WALK.T) Op.walked = true; if (ti.t >= Op.CUT) ti.end(false); return; }
      ti.t += dt; if (ti.n && ti.t > 5.4) { ti.n = null; music('title', 2.5); }      // the last chord of the opening goes over into the music of the title
    },
    draw: function (g) {
      var i, e, o; if (ti.part === 'wait' || ti.part === 'film' && !ti.play) { R.D.rect(g, 0, 0, 180, E.H, S.INK); i = Op.light(E.H); e = ti.part === 'film' || M.sin(ti.w * 2.1) > -0.92; if (e) R.D.rect(g, i[0] - 2, i[1] - 3, 4, 6, S.WHITE); if (ti.part === 'wait' && ti.w > 1.2) T(g, 'TOUCH THE LIGHT', 90, E.H - 40, M.sin(ti.w * 2.1) > 0 ? S.WHITE : S.BONE, 'center'); return; }
      if (ti.part === 'film') { Op.film(g, E.H, ti.t); if (ti.t > 0.6) { R.D.rect(g, 149, E.H - 21 - M.min(8, E.safe.bottom || 0), 28, 13, S.INK); T(g, 'SKIP', 163, E.H - 18 - M.min(8, E.safe.bottom || 0), S.BONE, 'center'); } return; }
      o = ti.lay(); Op.title(g, E.H, ti.t, o); if (ti.t < NAME) return;
      if (ti.ask) { S.slab(g, ti.bs[0].y - 25, 60, true); T(g, 'YOUR NIGHT IN THE FORTRESS WILL', 90, ti.bs[0].y - 21, S.WHITE, 'center'); T(g, 'BE GONE. START OVER?', 90, ti.bs[0].y - 11, S.WHITE, 'center'); }
      for (i = 0; i < ti.bs.length; i++) R.NightMap.button(g, ti.bs[i], ti.pressed === ti.bs[i].id);
    },
    again: function (x, y) { var w = Op.window(E.H, ti.lay()); return !ti.ask && M.abs(x - w[0]) < 14 && M.abs(y - w[1]) < 11; },
    down: function (x, y) { ti.fresh = false; if (ti.part === 'wait') { ti.start(); return; } if (ti.part === 'film') { if (ti.play && ti.t > 0.6) ti.end(true); return; } if (ti.t < NAME) { ti.t = NAME; ti.pressed = null; return; } ti.pressed = R.NightMap.hitB(ti.bs, x, y); ti.fresh = !ti.pressed && ti.again(x, y); },
    up: function (x, y) { if (ti.gone || ti.part !== 'title') return; var k = R.NightMap.hitB(ti.bs, x, y), p = ti.pressed; ti.pressed = null; if (ti.fresh && ti.again(x, y)) { ti.fresh = false; ti.start(); return; } if (k && k === p) ti.press(k); },
    key: function (k) { if (ti.part === 'wait') { ti.start(); return; } if (ti.part === 'film') { ti.end(true); return; } if (ti.ask) { ti.press(k === 'y' ? 'erase' : 'keep'); return; } ti.press(k === 'n' && ti.o.goon ? 'new' : 'go'); },
    press: function (k) {
      if (ti.gone) return; ti.end(true); ti.t = M.max(ti.t, NAME); sfx('select');
      if (k === 'mute') { var s = R.Save.data.settings; s.muted = !s.muted; R.NightGame.mute(); R.Save.commit(); ti.make(); return; }
      if (k === 'new' && ti.o.goon || k === 'keep') { ti.ask = k === 'new'; ti.make(); return; } if (k === 'erase') k = 'new';
      if (k === 'go' && !ti.o.goon) sfx('gust', 0.7, 0.8); if (k === 'go' && !ti.o.goon) ti.gone = true; hush(0.3); ti.o.done(k);
    }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.title = ti;
})(globalThis.RIVAL = globalThis.RIVAL || {});
