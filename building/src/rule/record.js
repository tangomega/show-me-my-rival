// SHOW ME MY RIVAL: the Building. The record is all the Rival is: three lists of what you did, and a bet on what comes next.
// Pure: no DOM, no clock, no Math.random. Loaded by the page and by the Node tools.
(function (B) {
  'use strict';

  // One list. syms = what can go in it. decay = how much each older act still counts.
  function Pred(syms, decay) { this.syms = syms; this.decay = decay || 0.93; this.t = [{}, {}, {}]; this.h = []; }
  Pred.PRIOR = 0.3;     // what he assumes of you before he has seen anything
  Pred.prototype.key = function (o) { return o === 0 ? '' : this.h.slice(-o).join(''); };
  // How likely each allowed act is: what you do most, what you do after your last act, and after your last two.
  Pred.prototype.dist = function (allowed) {
    var al = allowed || this.syms, score = {}, self = this, sum = 0;
    al.forEach(function (s) { score[s] = Pred.PRIOR; });
    for (var o = 0; o < 3; o++) {
      if (this.h.length < o) continue;
      var row = this.t[o][this.key(o)]; if (!row) continue;
      var tot = 0; al.forEach(function (s) { tot += (row[s] || 0); });
      if (tot <= 0) continue;
      var w = (o + 1) * Math.min(1, tot / 3);      // a longer pattern counts more once he has seen it three times
      al.forEach(function (s) { score[s] += w * (row[s] || 0) / tot; });
    }
    al.forEach(function (s) { sum += score[s]; });
    al.forEach(function (s) { score[s] /= sum; });
    return score;
  };
  // His bet. sharp = 0: his top guess (doors). sharp > 0: in proportion to how sure he is (fights),
  // so nobody can play his own model back against him for free.
  Pred.prototype.guess = function (allowed, rng, sharp) {
    var d = this.dist(allowed), ks = Object.keys(d), best = null, b = -1, second = 0, i, v;
    if (sharp && rng) {
      var tot = 0, x;
      for (i = 0; i < ks.length; i++) tot += Math.pow(d[ks[i]], sharp);
      x = rng() * tot;
      for (i = 0; i < ks.length; i++) { x -= Math.pow(d[ks[i]], sharp); if (x <= 0) return { sym: ks[i], p: d[ks[i]], conf: 0, d: d }; }
    }
    for (i = 0; i < ks.length; i++) {
      v = d[ks[i]] + (rng ? rng() * 1e-6 : 0);
      if (v > b) { second = b; b = v; best = ks[i]; } else if (v > second) second = v;
    }
    return { sym: best, p: b, conf: b - Math.max(second, 0), d: d };   // conf = the gap between his first and second guess
  };
  Pred.prototype.see = function (s, weight) {
    var w = weight == null ? 1 : weight;
    for (var o = 0; o < 3; o++) {
      if (this.h.length < o) continue;
      var k = this.key(o), row = this.t[o][k] || (this.t[o][k] = {});
      for (var x in row) row[x] *= this.decay;
      row[s] = (row[s] || 0) + w;
    }
    this.h.push(s); if (this.h.length > 8) this.h.shift();
  };
  // A weight you crossed gets lighter.
  Pred.prototype.lighten = function (s, f) {
    for (var o = 0; o < 3; o++) for (var k in this.t[o]) { var row = this.t[o][k]; if (row[s]) row[s] *= f; }
  };
  Pred.prototype.dump = function () { return { t: this.t, h: this.h }; };
  Pred.prototype.load = function (o) { if (o && o.t && o.h) { this.t = o.t; this.h = o.h; } };

  var WAYS = ['F', 'B', 'U', 'D'], BLOWS = ['S', 'G', 'F'], MOMENTS = ['E', 'F', 'L'];

  function Record() {
    this.ways = new Pred(WAYS, 0.95);      // the direction you took at each choice
    this.leads = new Pred(BLOWS, 0.93);    // each blow you led with
    this.times = new Pred(MOMENTS, 0.93);  // when you answered him: early, on his foot, late
    this.lib = [];                         // the blows he may lead with: only ones you led with
    this.visits = 0; this.meets = 0; this.struckDown = 0; this.known = {};
  }
  Record.LIGHTER = 0.6;   // a crossed weight keeps 60%
  Record.CARRIED = 2;     // a way that carried you counts double
  Record.prototype.led = function (b) { this.leads.see(b); this.lib.push(b); if (this.lib.length > 24) this.lib.shift(); };
  Record.prototype.dump = function () {
    return { v: 1, w: this.ways.dump(), l: this.leads.dump(), t: this.times.dump(), lib: this.lib, visits: this.visits, meets: this.meets, struck: this.struckDown, known: this.known };
  };
  Record.prototype.load = function (o) {
    if (!o || o.v !== 1) return false;
    this.ways.load(o.w); this.leads.load(o.l); this.times.load(o.t);
    this.lib = (o.lib || []).filter(function (b) { return BLOWS.indexOf(b) >= 0; });
    this.visits = o.visits || 0; this.meets = o.meets || 0; this.struckDown = o.struck || 0; this.known = o.known || {};
    return true;
  };

  B.Pred = Pred; B.Record = Record; B.WAYS = WAYS; B.BLOWS = BLOWS; B.MOMENTS = MOMENTS;
})(typeof module !== 'undefined' ? (global.B = global.B || {}) : (window.B = window.B || {}));
