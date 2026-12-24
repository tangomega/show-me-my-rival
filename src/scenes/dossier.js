// SHOW ME MY RIVAL - the dossier: the Rival's book about you, and what you know of it. Five leaves: you (its sketch, the pages
// it holds, the ones it lost), your habits, the Rival itself, the map of endings, and the record. From the title and the fire.
// The hand it is written in follows your endings (R.Karma.mood). Pages: R.Pages, R.ScenePages; words: R.Text.pages, R.Text.dossier*.
(function (R) {
  'use strict';

  var E, G, K, P, S = null;
  var X0 = 12, TW = 156, MOVES = ['S', 'G', 'F'];     // text column on the leaf
  var leaf = 0;                                        // the leaf it was closed on

  // ------------------------------------------------------------------ content of a leaf, built when it is turned to
  function add(it) { it.y = S.contentH; S.items.push(it); S.contentH += it.h; return it; }
  function gap(h) { S.contentH += h; }
  function head(text) { add({ t: 'head', h: 18, text: String(text), w: R.Font.width(String(text)) }); }
  function para(text, col, center) {
    var ls = K.wrap(text, TW, 6);
    if (ls.length) add({ t: 'text', h: ls.length * 9 + 5, lines: ls, col: col, center: !!center });
  }
  function line(stat) { try { return R.Text.dossierLine(stat) || ''; } catch (e) { return ''; } }
  function pageCard(p) {
    var ls = K.wrap(T().line(p, S.lean), TW - 8, 3), sub = p.end ? T().end[p.end] : P.up(R.LOSES_TO[p.m]) + ', ' + T().odds[p.ink];
    add({ t: 'page', h: ls.length * 9 + 24, p: p, lines: ls, sub: sub, name: T().when[p.t] + ': ' + P.up(p.m) });
  }
  function T() { return R.Text.pages; }
  function share(all, sum) { var o = {}; ['S', 'G', 'F'].forEach(function (m) { o[m] = sum ? Math.round(100 * all[m] / sum) + '%' : '?'; }); return o; }

  function you() {
    var b = S.run ? R.Pages.of(S.run) : null, memo = R.Pages.memo(G.meta), all = b && b.all.S + b.all.G + b.all.F > 3 ? b.all : memo.all, sum = all.S + all.G + all.F, live, gone, i;
    head(T().title[S.lean || 'N']);
    add({ t: 'sketch', h: 58, all: all, pct: share(all, sum) });
    para(T().under[S.lean || 'N'], 13, true);
    live = b ? b.live : memo.carry ? [memo.carry] : [];
    head(T().live);
    if (live.length) { para(T().liveHint, 13); for (i = 0; i < live.length; i++) pageCard(live[i]); } else para(T().none, 13);
    gone = b ? b.shut.slice().reverse() : [];
    if (gone.length) { head(T().gone); for (i = 0; i < gone.length; i++) pageCard(gone[i]); }
  }

  function habits() {
    var dos = null, stats, i, st, ls, shown = 0, known = false, score, tell, c, m, u, sum, wc, wm, X = R.Text;
    try { dos = G.brain ? G.brain.dossier() : null; } catch (e) { dos = null; }
    if (!dos || !(dos.samples > 0)) { head(X.dossierHeader('habit', 4)); gap(10); para(X.dossierEmpty[G.crng.int(X.dossierEmpty.length)], 1, true); return; }
    stats = dos.stats || [];
    for (i = 0; i < stats.length; i++) if (stats[i].id === 'predictability') known = true;
    head(X.dossierHeader('habit', 1 + dos.samples % 5));
    score = Math.max(0, Math.min(100, Math.round(dos.predictability || 0)));
    ls = K.wrap(X.predictabilityLine(known ? score : NaN), TW, 4);
    add({ t: 'gauge', h: 34 + ls.length * 9 + 6, frac: known ? score / 100 : 0, num: known ? score + ' OF 100' : '??', col: !known ? 6 : score <= 25 ? 27 : score < 60 ? 25 : 18, lines: ls, label: 'PREDICTABILITY' });
    for (i = 0; i < stats.length && shown < 8; i++) {                // strongest first
      st = stats[i];
      if (st.id === 'predictability' || st.id === 'broken_habit' || st.id === 'record') continue;
      ls = K.wrap(line(st), TW - 10, 4); if (!ls.length) continue;
      add({ t: 'stat', h: ls.length * 9 + 5, lines: ls, col: st.strength > 0 ? 1 : 13, icon: st.strength > 0 && st.move ? P.MINI[st.move] : null, hot: st.strength > 0 }); shown++;
    }
    if (!shown) para(X.dossierEmpty[1], 13);
    tell = dos.tell;
    if (tell && tell.n > 0) {                                        // what you do with a stance
      c = Math.max(0, tell.counter | 0); m = Math.max(0, tell.mirror | 0); u = Math.max(0, tell.under | 0); sum = c + m + u || 1;
      wc = Math.round(TW * c / sum); wm = Math.min(TW - wc, Math.round(TW * m / sum));
      head(X.dossierHeader('tell', tell.n)); para('It shows a stance. You answer with the move that:', 13);
      add({ t: 'tell', h: 45, wc: wc, wm: wm, wu: TW - wc - wm, sc: c + '%', sm: m + '%', su: u + '%' });
    }
    if (dos.broken && (ls = K.wrap(line(dos.broken), TW, 4)).length) { head('A HABIT YOU BROKE'); add({ t: 'text', h: ls.length * 9 + 5, lines: ls, col: 27 }); }
  }

  function rival() {
    var run = S.run, F = R.Run.repairMeta(G.meta).forge, TF = R.Text.forge, i, keys, n, s, l;
    head(T().itTitle[S.lean || 'N']);
    if (run) {
      n = (run.scars || []).length;
      add({ t: 'mask', h: 78, blows: R.SceneForge.blowsOf(run) });
      if (n > 1) { para(TF.name(R.Forge.of(run).key).toUpperCase(), 17, true); para(TF.why(R.Forge.of(run).key), 1, true); }
      head(T().signs); para(T().signHow, 13);
      s = R.Forge.slips(run).n;
      Object.keys(s).sort().forEach(function (k) {                   // both signs, in no telling order: a true stance under one clears it
        if (s[k][1]) add({ t: 'rec', h: 24, label: TF.signName(k), value: T().signRow(s[k][0], s[k][1]), lines: [s[k][0] < s[k][1] ? T().notOnly : T().only], col: s[k][0] < s[k][1] ? 13 : 17 });
      });
      if (!Object.keys(s).some(function (k) { return s[k][1]; })) para(T().signRow(0, 0), 1);
      l = run.stats || {};
      head(T().stances); add({ t: 'rec', h: 14, label: T().caught, value: String(l.liesCaught | 0), lines: [] }); add({ t: 'rec', h: 16, label: T().worked, value: String(l.liesWorked | 0), lines: [] });
    } else { gap(6); para(T().noRun, 1, true); }
    keys = Object.keys(F.made).sort(function (a, b) { return F.made[b].run - F.made[a].run; });
    head(T().met);
    add({ t: 'rec', h: 16, label: keys.length + T().of + R.Forge.BODIES.length * R.Forge.TEMPERS.length, value: '', lines: [] });
    for (i = 0; i < keys.length && i < 8; i++) add({ t: 'rec', h: 14, label: TF.name(keys[i]), value: F.made[keys[i]].won ? 'BEATEN' : TF.unbeaten, lines: [] });
  }

  function map() {
    var m = R.Run.repairMeta(G.meta).forge.map, ls = K.wrap(T().mapHow, TW, 6), n = Object.keys(m).length;
    head(T().mapTitle);
    add({ t: 'map', h: R.SceneMap.H + 78, map: m, path: S.run ? R.SceneForge.blowsOf(S.run).filter(function (b) { return b !== 'B'; }) : [] });
    para(T().places(n, R.Karma.SPOTS), 17, true);
    add({ t: 'text', h: ls.length * 9 + 5, lines: ls, col: 1 });
  }

  function past() {
    var mem = (G.meta && G.meta.memory) || {}, memo = R.Pages.memo(G.meta), rows, i, ls;
    rows = R.Text.recordLines(S.run ? Object.assign({}, mem, { bestDuel: Math.max(mem.bestDuel | 0, S.run.duelN) }) : mem) || [];
    rows.push({ label: T().lies, value: String(memo.lies), jab: jab(T().liesJab, memo.lies) }, { label: T().burnt, value: String(memo.burnt), jab: jab(T().burntJab, memo.burnt) });
    head(R.Text.dossierHeader('record', mem.runs | 0));
    for (i = 0; i < rows.length; i++) { ls = K.wrap(rows[i].jab || '', TW, 3); add({ t: 'rec', h: 10 + ls.length * 9 + 6, label: String(rows[i].label || ''), value: String(rows[i].value || ''), lines: ls }); }
  }
  function jab(l, n) { for (var i = 0; i < l.length; i++) if (n <= l[i][0]) return l[i][1]; return ''; }

  var LEAVES = [you, habits, rival, map, past];
  function turnTo(i, quiet) {
    if (i < 0 || i >= LEAVES.length || (i === leaf && !quiet)) return;
    leaf = i; S.items.length = 0; S.contentH = 6; S.flip = quiet ? 1 : 0;
    if (!quiet) { K.sfx('whoosh_s', { pitch: 1.5, vol: 0.5 }); E.buzz(6); }
    LEAVES[i](); S.contentH += 10;
    S.scroll.y = 0; S.scroll.v = 0; layout();
  }

  function layout() {
    var L = K.layout();
    S.top = L.top; S.bottom = L.bottom; S.tabY = L.top + 3;
    S.viewTop = L.top + 24; S.viewH = L.bottom - 46 - S.viewTop;
    S.scroll.setBounds(S.viewTop, S.viewH, S.contentH);
    S.bBack.set(40, L.bottom - 40, 100, 36);
  }
  // The tabs: as wide as their words, side by side over the whole width.
  function tabAt(x, y) {
    if (y < S.top || y >= S.viewTop) return -1;
    for (var i = 0; i < S.tabs.length; i++) if (x < S.tabs[i].x + S.tabs[i].w) return i;
    return S.tabs.length - 1;
  }

  function goBack() {
    if (S.leaving) return;
    S.leaving = true;
    K.sfx('back');
    E.go(S.from);
  }

  // ------------------------------------------------------------------ drawing
  function rect(g, c, x, y, w, h) { g.fillStyle = K.hex(c); g.fillRect(x, y, w, h); }
  var DARK = { S: 18, G: 27, F: 29 }, PT = { S: [92, 45], G: [81, 28], F: [77, 11] };
  function drawItem(g, it, y) {
    var i, x, m, n, c;
    switch (it.t) {
      case 'head':
        rect(g, 12, X0, y + 8, TW, 1); rect(g, 11, 90 - (it.w >> 1) - 4, y + 4, it.w + 8, 9);
        R.Font.draw(g, it.text, 90, y + 5, 17, K.C);
        break;
      case 'text':
        for (i = 0; i < it.lines.length; i++) R.Font.draw(g, it.lines[i], it.center ? 90 : X0, y + i * 9, it.col, it.center ? K.C : null);
        break;
      case 'sketch':                       // you, drawn from life, with what each limb does and how often
        rect(g, 12, 30, y + 48, 104, 1); rect(g, 12, 44, y + 50, 62, 1);
        n = R.Art.anim('player', 'idle'); R.Art.fighter(g, 'player', 'idle', n ? R.Art.frameAt(n, S.clock * 1000 % n.total) : 0, 74, y + 48, S.fig);
        for (i = 0; i < 3; i++) {
          m = MOVES[i]; x = PT[m]; rect(g, DARK[m], x[0], y + x[1], 108 - x[0], 1); rect(g, DARK[m], x[0] - 1, y + x[1] - 1, 3, 3);
          R.Font.draw(g, P.up(m), 111, y + x[1] - 3, DARK[m]); R.Font.draw(g, it.pct[m], X0 + TW, y + x[1] - 3, 1, K.RT);
        }
        break;
      case 'page':
        c = it.p.end;
        P.sheet(g, X0 - 4, y, TW + 8, it.h - 3, it.p.t.charCodeAt(0) + it.p.from * 5, false, c === 'burnt');
        R.Font.draw(g, it.name, X0 + 2, y + 5, c ? 14 : DARK[it.p.m]);
        if (c) R.Font.draw(g, it.sub, X0 + TW - 2, y + 5, c === 'lie' ? 18 : 14, K.RT); else P.drops(g, X0 + TW - 22, y + 5, it.p.ink, 1);
        for (i = 0; i < it.lines.length; i++) { R.Font.draw(g, it.lines[i], X0 + 2, y + 15 + i * 9, c ? 14 : 1); if (c && c !== 'burnt') rect(g, c === 'lie' ? 18 : 13, X0 + 2, y + 18 + i * 9, R.Font.width(it.lines[i]), 1); }
        break;
      case 'mask':
        rect(g, 2, 54, y, 72, 72); rect(g, 12, 53, y - 1, 74, 1); rect(g, 13, 53, y + 72, 74, 1);
        g.save(); g.beginPath(); g.rect(54, y, 72, 72); g.clip(); R.SceneForge.mask(g, 58, y + 6, it.blows, null); g.restore();
        break;
      case 'map':
        rect(g, 1, 0, y, 180, it.h - 6); rect(g, 12, 0, y - 1, 180, 1); rect(g, 12, 0, y + it.h - 6, 180, 1);
        R.SceneMap.draw(g, y + 36, it.map, it.path, S.clock);
        break;
      case 'gauge':
        R.Font.draw(g, it.label, X0, y, 14); R.Font.draw(g, it.num, X0 + TW, y, 1, K.RT);
        R.UI.bar(g, X0, y + 10, TW, 8, it.frac, it.frac, it.col, null);
        R.Font.draw(g, 'HARD TO READ', X0, y + 21, 27); R.Font.draw(g, 'EASY TO READ', X0 + TW, y + 21, 18, K.RT);
        rect(g, 1, X0 + Math.round(TW * 0.25), y + 10, 1, 8); rect(g, 1, X0 + Math.round(TW * 0.6), y + 10, 1, 8);
        for (i = 0; i < it.lines.length; i++) R.Font.draw(g, it.lines[i], X0, y + 34 + i * 9, 1);
        break;
      case 'stat':
        if (it.icon) { rect(g, 3, X0 - 1, y - 1, 9, 9); R.Art.sprite(g, it.icon, X0, y); } else rect(g, it.hot ? 18 : 12, X0 + 1, y + 2, 3, 3);
        for (i = 0; i < it.lines.length; i++) R.Font.draw(g, it.lines[i], X0 + 11, y + i * 9, it.col);
        break;
      case 'tell':
        rect(g, 1, X0 - 1, y - 1, TW + 2, 11); x = X0;
        rect(g, 28, x, y, it.wc, 9); rect(g, 21, x + it.wc, y, it.wm, 9); rect(g, 30, x + it.wc + it.wm, y, it.wu, 9);
        if (it.wc > 0 && it.wc < TW) rect(g, 1, X0 + it.wc, y, 1, 9);
        if (it.wu > 0 && it.wc + it.wm < TW) rect(g, 1, X0 + it.wc + it.wm, y, 1, 9);
        R.Font.draw(g, 'BEATS IT', 37, y + 13, 27, K.C); R.Font.draw(g, 'TRUST', 37, y + 22, 13, K.C); R.Font.draw(g, it.sc, 37, y + 31, 1, K.C);
        R.Font.draw(g, 'TIES IT', 90, y + 13, 24, K.C); R.Font.draw(g, 'COPYING', 90, y + 22, 13, K.C); R.Font.draw(g, it.sm, 90, y + 31, 1, K.C);
        R.Font.draw(g, 'LOSES TO IT', 139, y + 13, 29, K.C); R.Font.draw(g, 'DOUBT', 139, y + 22, 13, K.C); R.Font.draw(g, it.su, 139, y + 31, 1, K.C);
        break;
      case 'rec':
        R.Font.draw(g, it.label, X0, y, 14); R.Font.draw(g, it.value, X0 + TW, y, 1, K.RT);
        for (i = 0; i < it.lines.length; i++) R.Font.draw(g, it.lines[i], X0, y + 10 + i * 9, it.col || 1);
        break;
    }
  }
  function drawTabs(g) {
    var i, t, on;
    rect(g, 2, 0, 0, 180, S.viewTop); rect(g, 13, 0, S.viewTop - 1, 180, 1);
    for (i = 0; i < S.tabs.length; i++) {
      t = S.tabs[i]; on = i === leaf;
      rect(g, on ? 11 : 14, t.x, S.tabY + (on ? 0 : 3), t.w - 1, on ? 21 : 17); rect(g, on ? 10 : 13, t.x, S.tabY + (on ? 0 : 3), t.w - 1, 1);
      R.Font.draw(g, t.name, t.x + (t.w >> 1), S.tabY + (on ? 7 : 8), on ? 1 : 12, K.C);
    }
  }

  var scene = {
    enter: function (args) {
      E = R.Engine; G = R.Game; K = R.SceneKit; P = R.ScenePages;
      var i, w = 0, x = 0, run = G.run && G.run.stage !== 'dead' && G.run.stage !== 'won' ? G.run : null, last = R.Run.repairMeta(G.meta).forge.last;
      S = {
        clock: 0, from: (args && args.from) || 'title', leaving: false, run: run, flip: 1,
        lean: R.Karma.mood(run ? run.scars : last ? last.scars.map(function (b) { return { blow: b }; }) : []).lean,
        top: 0, bottom: 320, viewTop: 0, viewH: 0, tabY: 0, contentH: 0, items: [], tabs: [], fig: { flip: false },
        scroll: K.scroll(), bBack: K.Button(40, 0, 100, 36, K.ui('back', 'BACK')), btns: null
      };
      S.btns = [S.bBack];
      if (MOVES.indexOf(S.lean) < 0) S.lean = null;
      T().tabs.forEach(function (n) { w += R.Font.width(n); });
      w = Math.floor((180 - w) / T().tabs.length);
      T().tabs.forEach(function (n) { i = R.Font.width(n) + w; S.tabs.push({ name: n, x: x, w: i }); x += i; });
      S.tabs[S.tabs.length - 1].w = 181 - S.tabs[S.tabs.length - 1].x;
      turnTo(S.from === 'bonfire' ? 0 : leaf, true);
    },
    exit: function () { S = null; },
    resize: function () { if (S) layout(); },
    update: function (dt) { if (!S) return; S.clock += dt; if (S.flip < 1) S.flip = Math.min(1, S.flip + dt * 6); S.scroll.update(dt); },
    draw: function (g) {
      if (!S) return;
      var y0 = S.viewTop - S.scroll.off(), i, it, y;
      rect(g, 2, 0, 0, 180, E.H);
      rect(g, 11, 0, S.viewTop, 180, S.viewH);
      rect(g, 12, 0, S.viewTop, 2, S.viewH); rect(g, 12, 178, S.viewTop, 2, S.viewH);
      g.save();
      g.beginPath(); g.rect(0, S.viewTop, 180, S.viewH); g.clip();
      for (i = 0; i < S.items.length; i++) {
        it = S.items[i]; y = y0 + it.y;
        if (y + it.h < S.viewTop || y > S.viewTop + S.viewH) continue;
        drawItem(g, it, y);
      }
      if (S.flip < 1) { i = Math.round(180 * (1 - S.flip)); rect(g, 10, 0, S.viewTop, i, S.viewH); rect(g, 12, i - 2, S.viewTop, 3, S.viewH); }      // the leaf turns
      g.restore();
      S.scroll.drawBar(g);
      drawTabs(g);
      rect(g, 2, 0, S.bottom - 46, 180, E.H - S.bottom + 46); rect(g, 13, 0, S.bottom - 46, 180, 1);
      S.bBack.draw(g);
    },
    down: function (x, y) {
      if (!S || S.leaving) return;
      if (K.press(S.btns, x, y)) return;
      var t = tabAt(x, y);
      if (t >= 0) { turnTo(t); return; }
      S.scroll.down(x, y);
    },
    move: function (x, y) { if (S) S.scroll.move(x, y); },
    up: function (x, y) {
      if (!S || S.leaving) return;
      var b = K.release(S.btns, x, y);
      S.scroll.up();
      if (b === S.bBack) goBack();
    },
    key: function (k) { if (!S) return; if (k === 'OK') goBack(); else if (k === 'S') turnTo(leaf - 1); else if (k === 'F') turnTo(leaf + 1); },
    back: function () { if (S) goBack(); },
    // Test hook: which leaf is open, and how long it is.
    peek: function () { return S ? { leaf: leaf, items: S.items.length, h: S.contentH, lean: S.lean } : null; }
  };

  R.Scenes = R.Scenes || {};
  R.Scenes.dossier = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
