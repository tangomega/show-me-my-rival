// SHOW ME MY RIVAL — unlocks: the Rivals you made (R.Forge: 11 bodies x 6 tempers), the ways you won each room, then every R.Run.UNLOCKS entry, grouped by type. Locked ones show how to earn them.
(function (R) {
  'use strict';

  var E, G, K, S = null;
  var GROUPS = [['boon', 'BOONS'], ['relic', 'RELICS'], ['mask', 'MASKS'], ['arena', 'ARENAS']];
  var ROW_H = 26, DET_H = 60, CELL_H = 13, CELL_X = 34, CELL_W = 23;

  function build() {
    var U = (R.Run && R.Run.UNLOCKS) || [], un = (G.meta && G.meta.unlocked) || {}, gi, i, n, got, all = 0, have = 0, head, o;
    S.rows.length = 0; S.contentH = 2;
    // the Rivals you made: one cell each, a row per body and a column per temper
    var F = R.Run.repairMeta(G.meta).forge, TF = R.Text.forge, keys = R.Forge.BODIES.length * R.Forge.TEMPERS.length, j, key, e, ids, w, tag;
    var last = G.last && G.last.rec, goal = last ? R.SceneAfter.near(last, G.meta) : null, mine = F.last && F.last.done ? F.last.key : null;
    goal = goal && !goal.met ? goal.key : null;
    head = { t: 'head', y: S.contentH, h: 18, text: TF.gallery, count: Object.keys(F.made).length + ' / ' + keys };
    S.rows.push(head); S.contentH += 18;
    for (i = 0; i < R.Forge.BODIES.length; i++) {
      o = { t: 'rivals', y: S.contentH, h: CELL_H, body: R.Forge.BODIES[i], cells: [] };
      for (j = 0; j < R.Forge.TEMPERS.length; j++) {
        key = o.body + '.' + R.Forge.TEMPERS[j]; e = F.made[key] || null;
        tag = key === goal ? TF.nearHead(1) : key === mine ? TF.lastMade : '';
        o.cells.push({ key: key, met: !!e, won: e ? e.won : 0, open: !!e, goal: key === goal, last: key === mine, tag: tag, name: TF.name(key), note: e ? (e.won ? 'BEATEN ' + e.won : TF.unbeaten) : S.unmet, typeCol: e && e.won ? 21 : 19,
          descLines: K.wrap(TF.made(key), 160, 2), howLines: e ? K.wrap(TF.why(key), 160, 3) : K.wrap(TF.steerBody(key), 160, 1).concat(K.wrap(TF.steerTemper(key), 160, 2)) });
        if (S.sel < 0 && key === (goal || mine)) { S.sel = S.rows.length; S.cell = j; }        // opens on the one to hunt
      }
      S.rows.push(o); S.contentH += CELL_H;
    }
    S.contentH += 4;
    // the ways each room was won
    ids = (R.Trials && R.Trials.IDS) || []; n = 0;
    head = { t: 'head', y: S.contentH, h: 18, text: 'WAYS TO WIN', count: '' };
    S.rows.push(head); S.contentH += 18;
    for (i = 0; i < ids.length; i++) {
      w = R.Trials.byId[ids[i]]; got = 0; o = [];
      for (j = 0; j < w.ways.length; j++) { e = F.ways[ids[i] + '.' + w.ways[j]]; if (e) got++; if (e || j) o.push(e ? TF.WAYS[ids[i]][w.ways[j]] : '? ? ?'); else o = K.wrap('Not yet: ' + w.goal, 160, 2); }
      n += got;
      S.rows.push({ t: 'way', y: S.contentH, h: 14, open: true, name: w.name, count: got + ' / ' + w.ways.length, note: got + ' / ' + w.ways.length, typeCol: 21, full: got === w.ways.length, descLines: o, howLines: [] });
      S.contentH += 14;
    }
    head.count = n + ' / ' + ids.length * 2;
    S.contentH += 4;
    for (gi = 0; gi < GROUPS.length; gi++) {
      n = 0; got = 0;
      head = { t: 'head', y: S.contentH, h: 18, text: GROUPS[gi][1], count: '' };
      S.rows.push(head); S.contentH += 18;
      for (i = 0; i < U.length; i++) {
        if (U[i].type !== GROUPS[gi][0]) continue;
        o = K.unlockInfo(U[i], 146, 160);
        o.t = 'row'; o.y = S.contentH; o.h = ROW_H; o.open = !!un[U[i].id];
        o.sub = o.title ? o.title.toUpperCase() : o.typeLabel;
        o.note = o.open ? o.typeLabel : S.lockedText;
        S.rows.push(o); S.contentH += ROW_H + 2;
        n++; if (o.open) got++;
      }
      head.count = got + ' / ' + n;
      all += n; have += got;
      S.contentH += 4;
    }
    S.total = have + ' / ' + all;
  }

  function layout() {
    var L = K.layout();
    S.top = L.top; S.bottom = L.bottom;
    S.detY = L.bottom - 44 - DET_H - 2;
    S.viewTop = L.top + 19; S.viewH = S.detY - 2 - S.viewTop;
    S.scroll.setBounds(S.viewTop, S.viewH, S.contentH);
    S.bBack.set(40, L.bottom - 40, 100, 36);
  }

  function rowAt(x, y) {
    if (!S.scroll.inView(x, y) || x < 4 || x >= 176) return -1;
    var cy = y - S.viewTop + S.scroll.off(), i, r;
    for (i = 0; i < S.rows.length; i++) {
      r = S.rows[i];
      if (r.t !== 'head' && cy >= r.y && cy < r.y + r.h) return i;
    }
    return -1;
  }

  function cellAt(r, x) { var i = Math.floor((x - CELL_X) / CELL_W); return i >= 0 && i < r.cells.length ? i : -1; }
  function selected() { var r = S.sel >= 0 ? S.rows[S.sel] : null; return r && r.t === 'rivals' ? r.cells[S.cell] || null : r; }

  function goBack() {
    if (S.leaving) return;
    S.leaving = true;
    K.sfx('back');
    E.go(S.from);
  }

  // One body: its blows on the left, then a small mask per temper: a dot unmet, an outline met, whole when beaten.
  function drawRivals(g, r, y, sel) {
    var i, x, c, two = r.body.length === 2 ? r.body.charAt(1) : null, a = r.body.charAt(0), FX = R.SceneForge;
    if (r.body === 'even') { FX.mark(g, 6, y + 3, 'S'); FX.mark(g, 14, y + 3, 'G'); FX.mark(g, 22, y + 3, 'F'); }
    else { FX.mark(g, 6, y + 3, a); if (two) FX.mark(g, 14, y + 3, two); }
    if (r.body === 'even') { a = 'S'; two = 'G'; }
    for (i = 0; i < r.cells.length; i++) {
      c = r.cells[i]; x = CELL_X + i * CELL_W;
      if (sel && i === S.cell) { g.fillStyle = K.hex(25); g.fillRect(x + 4, y, 14, 13); }
      if (c.goal && (S.clock * 2.5 & 1) === 0) { g.fillStyle = K.hex(22); g.fillRect(x + 4, y, 14, 13); g.fillStyle = K.hex(2); g.fillRect(x + 5, y + 1, 12, 11); }
      if (!c.met) { R.SceneAfter.shade(g, x + 5, y + 1, sel && i === S.cell || c.goal ? 6 : 4, 2); continue; }
      g.fillStyle = K.hex(1); g.fillRect(x + 5, y + 1, 12, 11);
      g.fillStyle = K.hex(c.won ? 11 : 5); g.fillRect(x + 6, y + 2, 10, 7); g.fillRect(x + 8, y + 9, 6, 2);
      if (!c.won) { g.fillStyle = K.hex(2); g.fillRect(x + 7, y + 3, 8, 5); g.fillRect(x + 9, y + 8, 4, 2); }
      g.fillStyle = K.hex(FX.LIT[a]); g.fillRect(x + 7, y + 4, 3, 2);
      g.fillStyle = K.hex(FX.LIT[two || a]); g.fillRect(x + 12, y + 4, 3, 2);
    }
  }

  function drawRow(g, r, y, sel) {
    var i;
    if (r.t === 'rivals') { drawRivals(g, r, y, sel); return; }
    if (r.t === 'way') {
      if (sel) { g.fillStyle = K.hex(4); g.fillRect(4, y, 170, r.h); }
      R.Font.draw(g, r.name, 6, y + 4, r.full ? 10 : 8); R.Font.draw(g, r.count, 172, y + 4, r.full ? 21 : 7, K.RT);
      return;
    }
    if (r.t === 'head') {
      g.fillStyle = K.hex(5); g.fillRect(4, y + 14, 170, 1);
      R.Font.draw(g, r.text, 6, y + 5, 21);
      R.Font.draw(g, r.count, 172, y + 5, 10, K.RT);
      return;
    }
    g.fillStyle = K.hex(1); g.fillRect(4, y, 170, r.h);
    g.fillStyle = K.hex(sel ? 25 : r.open ? r.rarCol : 4); g.fillRect(5, y + 1, 168, r.h - 2);
    g.fillStyle = K.hex(r.open ? 3 : 2); g.fillRect(6, y + 2, 166, r.h - 4);
    if (r.open) {
      K.icon(g, r, 10, y + (r.type === 'mask' ? 6 : 7));
      R.Font.draw(g, r.name, 28, y + 5, 10);
      R.Font.draw(g, r.sub, 28, y + 15, 7);
    } else {
      R.Art.sprite(g, 'lock', 12, y + 9);
      for (i = 0; i < r.howLines.length; i++) R.Font.draw(g, r.howLines[i], 26, y + (r.howLines.length > 1 ? 4 : 9) + i * 9, 8);
    }
  }

  function drawDetail(g) {
    var r = selected(), i, y = S.detY + 5, lines;
    R.UI.panel(g, 4, S.detY, 172, DET_H, 'dark');
    if (!r) {
      for (i = 0; i < S.hint.length; i++) R.Font.draw(g, S.hint[i], 90, S.detY + 20 + i * 9, 7, K.C);
      return;
    }
    R.Font.draw(g, r.open || r.met === false ? r.name : '? ? ?', 10, y, r.open ? 10 : 12);
    R.Font.draw(g, r.note, 170, r.met === undefined ? y : S.detY + DET_H - 11, r.open ? r.typeCol : 18, K.RT);
    if (r.tag) R.Font.draw(g, r.tag, 10, S.detY + DET_H - 11, 21);
    y += 11;
    lines = r.open ? r.descLines : r.howLines;
    for (i = 0; i < lines.length && i < 3; i++) { R.Font.draw(g, lines[i], 10, y, r.open ? 10 : 8); y += 9; }
    if (r.open) {
      y += 2;
      for (i = 0; i < r.howLines.length && y < S.detY + DET_H - 10; i++) { R.Font.draw(g, r.howLines[i], 10, y, 7); y += 9; }
    }
  }

  var scene = {
    enter: function (args) {
      E = R.Engine; G = R.Game; K = R.SceneKit;
      S = {
        clock: 0, from: (args && args.from) || 'title', leaving: false,
        top: 0, bottom: 320, viewTop: 0, viewH: 0, detY: 0, contentH: 0, rows: [], sel: -1, cell: 0, unmet: 'NOT MET', pressRow: -1, total: '',
        title: K.ui('unlocks', 'UNLOCKS'), lockedText: K.ui('locked', 'LOCKED'),
        hint: K.wrap('Tap an entry to read it.', 160, 2),
        scroll: K.scroll(),
        bBack: K.Button(40, 0, 100, 36, K.ui('back', 'BACK')),
        btns: null
      };
      S.btns = [S.bBack];
      build();
      layout();
    },
    exit: function () { S = null; },
    resize: function () { if (S) layout(); },
    update: function (dt) {
      if (!S) return;
      S.clock += dt;
      S.scroll.update(dt);
    },
    draw: function (g) {
      if (!S) return;
      var y0 = S.viewTop - S.scroll.off(), i, r, y;
      g.fillStyle = K.hex(2); g.fillRect(0, 0, 180, E.H);
      g.save();
      g.beginPath(); g.rect(0, S.viewTop, 180, S.viewH); g.clip();
      for (i = 0; i < S.rows.length; i++) {
        r = S.rows[i]; y = y0 + r.y;
        if (y + r.h < S.viewTop || y > S.viewTop + S.viewH) continue;
        drawRow(g, r, y, i === S.sel);
      }
      g.restore();
      S.scroll.drawBar(g);
      K.topBar(g, S.title, S.total);
      g.fillStyle = K.hex(2); g.fillRect(0, S.detY - 2, 180, E.H - S.detY + 2);
      g.fillStyle = K.hex(5); g.fillRect(0, S.detY - 2, 180, 1);
      drawDetail(g);
      S.bBack.draw(g);
    },
    down: function (x, y) {
      if (!S || S.leaving) return;
      if (K.press(S.btns, x, y)) return;
      if (S.scroll.down(x, y)) S.pressRow = rowAt(x, y);
    },
    move: function (x, y) { if (S) S.scroll.move(x, y); },
    up: function (x, y) {
      if (!S || S.leaving) return;
      var b = K.release(S.btns, x, y), dragged = S.scroll.up(), r;
      if (b === S.bBack) goBack();
      else if (!dragged && S.pressRow >= 0) {
        r = rowAt(x, y);
        if (r === S.pressRow) {
          if (S.rows[r].t === 'rivals') { b = cellAt(S.rows[r], x); if (b >= 0) { S.sel = r; S.cell = b; K.sfx('tick'); } }
          else { S.sel = r; K.sfx('tick'); }
        }
      }
      S.pressRow = -1;
    },
    key: function (k) { if (S && k === 'OK') goBack(); },
    back: function () { if (S) goBack(); }
  };

  R.Scenes = R.Scenes || {};
  R.Scenes.unlocks = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
