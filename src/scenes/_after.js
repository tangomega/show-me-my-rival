// SHOW ME MY RIVAL — what the two end screens share (R.SceneAfter): the Rival one fight away, the portrait that
// lands, the unlock cascade. Words are R.Text.forge's. Nothing here allocates per frame.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'];

  // ---------------------------------------------------------------- the Rival it almost was

  // The key had fights a..b (indices) ended with m; whole: been fought with m alone.
  function keyWith(rec, a, b, m, whole) {
    var one = { S: 0, G: 0, F: 0 }, i, l = rec.scars.slice();
    one[m] = 1;
    for (i = a; i <= b; i++) l[i] = Object.assign({}, l[i], whole ? { blow: m, used: one, won: one } : { blow: m });
    return R.Forge.of({ scars: l, carry: rec.carry }).key;
  }
  // The nearest other Rival to a finished record: { key, n, k, move, whole, met } or null. One never met wins over one
  // met, a changed last blow over a changed fight, a later fight over an earlier one.
  function near(rec, meta) {
    var made = meta.forge.made, best = null, top = 0, i, j, w, k, key, v, n = rec.scars.length;
    if (!rec.done) return null;
    for (w = 0; w < 2; w++) for (i = n - 1; i >= 0; i--) for (j = 0; j < 3; j++) {
      if (rec.scars[i].blow === MOVES[j] && !w) continue;
      key = keyWith(rec, i, i, MOVES[j], !!w);
      if (key === rec.key) continue;
      v = (made[key] ? 0 : 100) + (w ? 0 : 50) + i + 1;
      if (v > top) { top = v; best = { key: key, n: i + 1, k: 1, move: MOVES[j], whole: !!w, met: !!made[key] }; }
    }
    for (k = 2; !best && k <= n; k++) for (j = 0; j < 3 && !best; j++) {
      key = keyWith(rec, n - k, n - 1, MOVES[j], true);
      if (key !== rec.key) best = { key: key, n: n - k + 1, k: k, move: MOVES[j], whole: true, met: !!made[key] };
    }
    return best;
  }

  // ---------------------------------------------------------------- the portrait

  // The scarred mask centred on (cx, cy) at any scale. since: as in R.SceneForge.mask.
  function portrait(g, cx, cy, scale, blows, since) {
    if (scale === 1) { R.SceneForge.mask(g, Math.round(cx) - 32, Math.round(cy) - 32, blows, since); return; }
    g.save();
    g.translate(Math.round(cx), Math.round(cy)); g.scale(scale, scale);
    R.SceneForge.mask(g, -32, -32, blows, since);
    g.restore();
  }
  // A mask 12 x 11 with nobody in it yet.
  function shade(g, x, y, c, eye) {
    g.fillStyle = R.Pal.hex[c]; g.fillRect(x + 1, y, 10, 1); g.fillRect(x, y + 1, 12, 7); g.fillRect(x + 2, y + 8, 8, 2); g.fillRect(x + 4, y + 10, 4, 1);
    g.fillStyle = R.Pal.hex[eye]; g.fillRect(x + 2, y + 4, 3, 1); g.fillRect(x + 7, y + 4, 3, 1);
  }

  // ---------------------------------------------------------------- the unlock cascade

  // Every unlock is one tile in a strip; they fall in one after another, then the panel below reads them out in turn.
  // A tile that is tapped stays. Usage: c.start(); c.update(dt); c.draw(g, y); c.tap(x, y) -> took it.
  var STEP = 0.12, MAX = 4, READ = 2.6;
  function Cascade(unlocks) {
    var K = R.SceneKit, F = R.Text.forge, i, o, l = unlocks || [];
    this.items = [];
    for (i = 0; i < l.length && i < MAX; i++) {
      o = K.unlockInfo(l[i], 160, 160);
      o.lines = o.type === 'mask' ? [F.wearMask] : o.type === 'arena' ? [F.wearArena] : o.desc ? K.wrap(o.desc, 160, 2) : o.howLines;
      this.items.push(o);
    }
    this.n = this.items.length; this.h = this.n ? 58 : 0;
    this.t = -1; this.shown = 0; this.cur = -1; this.hold = 0; this.pinned = false; this.y = 0;
    this.w = this.n ? Math.min(24, Math.floor(172 / this.n)) : 0;
    this.x = 90 - ((this.n * this.w) >> 1);
    this.head = K.ui('unlocked', 'UNLOCKED') + (l.length > MAX ? ' ' + l.length + ', FOUR OF THEM' : l.length > 1 ? ' ' + l.length : '');
  }
  Cascade.prototype.start = function () { if (this.t < 0) this.t = 0; };
  Cascade.prototype.update = function (dt) {
    if (!this.n || this.t < 0) return;
    this.t += dt;
    while (this.shown < this.n && this.t >= this.shown * STEP) {
      this.cur = this.shown++;
      R.SceneKit.sfx('unlock', { pitch: 0.8 + this.cur * 0.07 }); R.Engine.buzz(8);
    }
    if (this.shown < this.n || this.pinned || this.n === 1) return;
    this.hold += dt;
    if (this.hold >= (this.cur === this.n - 1 ? READ * 0.7 : READ)) { this.hold = 0; this.cur = (this.cur + 1) % this.n; }
  };
  Cascade.prototype.tap = function (x, y) {
    var i = Math.floor((x - this.x) / this.w);
    if (this.t < 0 || y < this.y || y >= this.y + 26 || i < 0 || i >= this.shown) return false;
    this.cur = i; this.pinned = true; R.SceneKit.sfx('tick');
    return true;
  };
  Cascade.prototype.draw = function (g, y) {
    var K = R.SceneKit, i, x, age, it, ty = y + 9;
    this.y = y;
    if (!this.n || this.t < 0) return;
    R.Font.draw(g, this.head, 90, y, 21, K.CS);
    for (i = 0; i < this.n; i++) {
      x = this.x + i * this.w + ((this.w - 12) >> 1); age = this.t - i * STEP;
      if (i >= this.shown) { g.fillStyle = K.hex(4); g.fillRect(x + 5, ty + 6, 2, 2); continue; }
      if (age < 0.06) { g.fillStyle = K.hex(23); g.fillRect(x - 1, ty - 1, 14, 14); continue; }
      if (i === this.cur) { g.fillStyle = K.hex(22); g.fillRect(x - 1, ty - 1, 14, 14); g.fillStyle = K.hex(2); g.fillRect(x, ty, 12, 12); }
      K.icon(g, this.items[i], x, ty - (age < 0.12 ? 2 : 0));
    }
    it = this.items[this.cur];
    if (!it) return;
    R.UI.panel(g, 4, y + 24, 172, 34, 'dark');
    R.Font.draw(g, it.name, 10, y + 28, 10);
    R.Font.draw(g, it.typeLabel, 170, y + 28, it.typeCol, K.RT);
    for (i = 0; i < it.lines.length; i++) R.Font.draw(g, it.lines[i], 10, y + 38 + i * 9, 21);
  };

  R.SceneAfter = { L2: { scale: 2, shadow: 1 }, near: near, portrait: portrait, shade: shade, cascade: function (u) { return new Cascade(u); } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
