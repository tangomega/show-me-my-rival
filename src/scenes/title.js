// SHOW ME MY RIVAL — title: the mask in the ash, the logo, universal rival carousel, one big button.
(function (R) {
  'use strict';

  var E, G, K, S = null;
  var CANDLE_X = 133;                       // where the title backdrop stands its candle (embers rise from it)

  function memory() { return (G.meta && G.meta.memory) || {}; }
  function curRival() {
    if (G && typeof G.selectedRival === 'function') return G.selectedRival();
    var st = R.Save && R.Save.data && R.Save.data.settings;
    return R.Rivals ? R.Rivals.get(st && st.rival).id : (st && st.rival === 'neon' ? 'neon' : 'classic');
  }
  function setRival(id) {
    if (G && typeof G.selectRival === 'function') G.selectRival(id);
    else if (R.Save && R.Save.data && R.Save.data.settings) { R.Save.data.settings.rival = id; R.Save.commit(); }
  }
  function rivalDef(id) { return R.Rivals ? R.Rivals.get(id) : { id: 'classic', name: 'ORIGINAL', accent: 18, isClassic: true }; }
  function rivalPres(id) { return R.Rivals ? R.Rivals.getPres(id) : null; }

  // (Re)reads the game state: which buttons exist and what they say.
  function refresh() {
    var L = K.layout(), runs = memory().runs | 0, has = !!G.hasRun(), by, id = curRival();
    var rv = rivalDef(id), pr = rivalPres(id), custom = !rv.isClassic;
    var count = R.Rivals ? R.Rivals.list.length : 1;
    var showPick = !has && count > 1;
    S.top = L.top; S.bottom = L.bottom;
    S.floorY = L.top + Math.round(L.h * 0.54);
    S.first = runs === 0 && !has;
    S.has = has;
    S.rivalId = id;
    S.rv = rv;
    S.pr = pr;
    S.canNew = has && typeof G.abandon === 'function';
    by = S.first ? L.bottom - 66 : L.bottom - 78;
    if (S.canNew) { S.bMain.set(8, by, 108, 36); S.bNew.set(120, by, 52, 36); }
    else S.bMain.set(14, by, 152, 36);
    S.bMain.label = has ? K.ui('continue', K.ui('cont', 'CONTINUE'))
      : S.first ? K.ui('tapToBegin', 'TAP TO BEGIN') : K.ui('begin', 'BEGIN');
    S.bMain.st.accent = custom ? (rv.accent || 31) : 0;
    S.bNew.hidden = !S.canNew;
    S.bNew.label = S.arm > 0 ? K.ui('sure', 'SURE?') : K.ui('newRun', 'NEW RUN');
    S.bNew.st.accent = S.arm > 0 ? 18 : 0;
    S.bNew.st.glow = S.arm > 0;
    // Universal rival carousel: works cleanly for 2 rivals or 20+ rivals
    S.bPrev.set(4, by - 26, 24, 22);
    S.bRival.set(30, by - 26, 120, 22);
    S.bNext.set(152, by - 26, 24, 22);
    S.bPrev.hidden = S.bRival.hidden = S.bNext.hidden = !showPick;
    S.bRival.label = rv.name;
    S.bRival.st.glow = custom;
    S.bRival.st.accent = rv.accent || (custom ? 31 : 18);
    S.bDos.set(4, L.bottom - 38, 56, 24); S.bUnl.set(62, L.bottom - 38, 56, 24); S.bSet.set(120, L.bottom - 38, 56, 24);
    S.bDos.hidden = S.bUnl.hidden = S.bSet.hidden = S.first;
    if (custom) {
      S.remember = pr && typeof pr.titleLine === 'function' ? pr.titleLine(G.meta, K)
        : (rv.tagline || rv.name);
      S.rememberCol = rv.accent || 31;
    } else {
      S.remember = runs >= 1 ? K.fill(K.ui('titleRemembers', 'It remembers {runs} of you.'), { runs: runs }) : null;
      S.rememberCol = 8;
    }
    S.maskSprite = (pr && pr.maskSprite) || 'title_mask';
    S.candleFx = (pr && pr.burstFx) || 'ember';
    S.bgOpts.neon = !!(pr && pr.titleNeon);
    S.bgOpts.rival = id;
    if (pr && typeof pr.titleBgOpts === 'function') pr.titleBgOpts(S.bgOpts);
    var amb = (pr && pr.ambientFx) || 'ash';
    S.fx.ambient('ash', amb === 'ash' ? 4 : 0);
    S.fx.ambient('volt', amb === 'volt' ? 5 : 0);
    if (amb !== 'ash' && amb !== 'volt') S.fx.ambient(amb, 4);
  }

  function cycleRival(dir) {
    if (!R.Rivals || R.Rivals.list.length <= 1) return;
    var next = R.Rivals.nextId(S.rivalId, dir);
    if (next === S.rivalId) return;
    setRival(next);
    var pr = rivalPres(next);
    K.sfx((pr && pr.selectSfx) || 'select');
    E.buzz(pr && pr.selectSfx ? 10 : 6);
    if (pr && pr.burstFx) S.fx.burst(pr.burstFx, 90, S.floorY - 28, 12);
    refresh();
  }

  function begin() {
    if (S.leaving) return;
    S.leaving = true;
    K.sfx((S.pr && S.pr.selectSfx) || 'select'); E.buzz(10);
    G.startFlow();
  }

  function activate(b) {
    if (S.leaving) return;
    if (b === S.bMain) { begin(); return; }
    if (b === S.bPrev) { cycleRival(-1); return; }
    if (b === S.bNext || b === S.bRival) { cycleRival(1); return; }
    if (b === S.bNew) {
      if (S.arm > 0) {                                  // second tap: the current run is abandoned
        S.arm = 0;
        K.sfx('select'); E.buzz(20);
        G.abandon();
        if (!G.hasRun()) { S.leaving = true; G.startFlow(); }
        else refresh();
      } else { S.arm = 3; refresh(); }
      return;
    }
    K.sfx('select');
    S.leaving = true;
    E.go(b === S.bDos ? 'dossier' : b === S.bUnl ? 'unlocks' : 'settings', S.fromArgs);
  }

  var scene = {
    enter: function () {
      E = R.Engine; G = R.Game; K = R.SceneKit;
      S = {
        clock: 0, top: 0, bottom: 320, floorY: 180, first: false, has: false, canNew: false, leaving: false,
        rivalId: 'classic', rv: null, pr: null, maskSprite: 'title_mask', candleFx: 'ember',
        arm: 0, emberT: 0, remember: null, rememberCol: 8, anyDown: false,
        credit: K.ui('credit', 'Developed by tangoSHELL · 2026'),
        fx: R.FX.create(96), bgOpts: { floorY: 0, neon: false, rival: 'classic' }, fromArgs: { from: 'title' },
        bMain: K.Button(14, 0, 152, 36, '', { glow: true }),
        bNew: K.Button(120, 0, 52, 36, ''),
        bPrev: K.Button(4, 0, 24, 22, '<'),
        bRival: K.Button(30, 0, 120, 22, 'ORIGINAL'),
        bNext: K.Button(152, 0, 24, 22, '>'),
        bDos: K.Button(4, 0, 56, 24, K.ui('dossier', 'DOSSIER')),
        bUnl: K.Button(62, 0, 56, 24, K.ui('unlocks', 'UNLOCKS')),
        bSet: K.Button(120, 0, 56, 24, K.ui('settings', 'SETTINGS')),
        btns: null
      };
      S.btns = [S.bPrev, S.bRival, S.bNext, S.bMain, S.bNew, S.bDos, S.bUnl, S.bSet];
      refresh();
      K.music('title', 1.5);
    },
    exit: function () { S = null; },
    resize: function () { if (S) refresh(); },
    update: function (dt) {
      if (!S) return;
      S.clock += dt;
      if (S.arm > 0) { S.arm -= dt; if (S.arm <= 0) { S.arm = 0; refresh(); } }
      S.emberT += dt;
      if (S.emberT >= 0.7) { S.emberT -= 0.7; S.fx.burst(S.candleFx, CANDLE_X, S.floorY - 8, S.candleFx === 'ember' ? 1 : 2); }
      S.fx.update(dt);
    },
    draw: function (g) {
      if (!S) return;
      var i;
      S.bgOpts.floorY = S.floorY;
      R.Art.bg(g, 'title', S.clock, S.bgOpts);
      R.Art.sprite(g, S.maskSprite, 58, S.floorY - 58);
      S.fx.draw(g);
      R.Art.sprite(g, 'logo', 30, S.top + 10);
      if (S.remember) R.Font.draw(g, S.remember, 90, S.top + 50, S.rememberCol, K.CS);
      for (i = 0; i < S.btns.length; i++) S.btns[i].draw(g);
      R.Font.draw(g, S.credit, 90, S.bottom - 10, 7, K.C);
    },
    down: function (x, y) {
      if (!S || S.leaving) return;
      S.anyDown = true;
      K.press(S.btns, x, y);
    },
    up: function (x, y) {
      if (!S || S.leaving) return;
      var was = S.anyDown, b = K.release(S.btns, x, y);
      S.anyDown = false;
      if (b) activate(b);
      else if (S.first && was && x > -999) begin();     // first launch: the whole screen is the button
    },
    key: function (k) { if (S && k === 'OK') begin(); },
    back: function () { if (S && S.arm > 0) { S.arm = 0; refresh(); } }
  };

  R.Scenes = R.Scenes || {};
  R.Scenes.title = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
