// SHOW ME MY RIVAL: the Building. One visit: where you are, what he bets, and what each door you take does.
// Pure: the page draws it and the Node tools play it, both through this file.
(function (B) {
  'use strict';

  var ORDER = { B: 0, D: 1, U: 2, F: 3 };
  B.OUT = 'out'; B.ROOF = '11,5';

  // Turns the map into doors. Every door has a direction, which is all the record keeps of it.
  function World(map) {
    var P = this.P = map.places, D = this.doors = {}, k;
    function dir(a, b) { var A = P[a], Z = P[b]; return Z.y > A.y ? 'U' : Z.y < A.y ? 'D' : Z.x > A.x ? 'F' : 'B'; }
    for (k in P) D[k] = [];
    map.ways.forEach(function (w) {
      D[w.a].push({ from: w.a, to: w.b, dir: dir(w.a, w.b), hid: false, dark: !!w.dark, id: w.a + '>' + w.b });
      D[w.b].push({ from: w.b, to: w.a, dir: dir(w.b, w.a), hid: !!w.hid, dark: !!w.dark, id: w.b + '>' + w.a });
    });
    this.width = {};
    for (k in P) {
      var ds = D[k].sort(function (a, b) { return ORDER[a.dir] - ORDER[b.dir] || P[a.to].x - P[b.to].x; });
      var W = this.width[k] = Math.max(1100, 520 + 430 * ds.length);
      ds.forEach(function (d, i) { d.x = Math.round(230 + (W - 460) * (ds.length === 1 ? (d.dir === 'B' ? 0 : 1) : i / (ds.length - 1))); });
    }
    this.width[B.OUT] = 1500; D[B.OUT][0].x = 1180;
  }
  World.prototype.back = function (at, from) { return this.doors[at].filter(function (d) { return d.to === from; })[0]; };

  function Journey(world, record, rng) {
    this.w = world; this.rec = record; this.rng = rng;
    this.at = B.OUT; this.quiet = 0; this.shown = false; this.path = []; this.bet = null; this.meets = 0;
  }
  Journey.prototype.visible = function (d) { return !d.hid || !!this.rec.known[d.id]; };
  Journey.prototype.doors = function () { var s = this; return this.w.doors[this.at].filter(function (d) { return s.visible(d); }); };
  // You arrive somewhere. If there is more than one direction to go, he bets on one.
  Journey.prototype.arrive = function (k, from) {
    var s = this, back = this.w.back(k, from);
    this.at = k; this.bet = null;
    if (back && back.hid) this.rec.known[back.id] = 1;       // a hidden way stays open once you have come through it
    if (this.quiet > 0) this.quiet--;
    var ds = this.doors(), dirs = [];
    ds.forEach(function (d) { if (dirs.indexOf(d.dir) < 0) dirs.push(d.dir); });
    if (k !== B.OUT && k !== B.ROOF && dirs.length > 1) {
      var q = this.rec.ways.guess(dirs, this.rng), c = ds.filter(function (d) { return d.dir === q.sym; });
      var fresh = c.filter(function (d) { return !s.path.some(function (p) { return p.to === d.to; }); })[0];
      this.bet = { dir: q.sym, sure: q.conf, door: fresh || c[0], dist: q.d };
    }
    return back;
  };
  Journey.prototype.pulled = function () { return !!this.bet && this.bet.sure >= B.SURE && this.quiet <= 0; };
  Journey.prototype.go = function (d, kind) {
    var w = this.w, at = this.at;
    this.path.push({ from: at, to: d.to, kind: kind });
    var other = w.back(d.to, at); if (other && other.hid) this.rec.known[other.id] = 1;
    return kind;
  };
  // You take a door. Going his way does nothing. Crossing a bet he is sure of is a meeting.
  Journey.prototype.take = function (d) {
    if (this.at === B.OUT) { this.rec.visits++; this.path = []; this.quiet = 0; this.shown = false; this.meets = 0; return { kind: this.go(d, 'free') }; }
    if (this.pulled() && d !== this.bet.door) {
      var L = B.Meeting.lineFor(this.w.P[this.at].y);
      var m = new B.Meeting({ L: L, start: B.Meeting.startFor(L, this.bet.sure, this.rec.meets), first: this.rec.lib.length ? 'HIS' : 'YOURS' }, this.rec, this.rng);
      this.rec.meets++; this.meets++;
      return { kind: 'meet', meeting: m, his: this.bet.door, yours: d };
    }
    var withHim = this.bet && d === this.bet.door && this.bet.sure >= 0.25 && this.quiet <= 0;
    this.rec.ways.see(d.dir);
    return { kind: this.go(d, withHim ? 'with' : 'free') };
  };
  // The meeting is over. Won: that weight is lighter and he is down. Lost: he carries you through his door.
  Journey.prototype.settle = function (meet) {
    if (meet.meeting.over === 'you') { this.rec.ways.lighten(this.bet.dir, B.Record.LIGHTER); this.quiet = B.QUIET_CROSSED; return 'down'; }
    this.rec.ways.see(this.bet.dir, B.Record.CARRIED); this.quiet = B.QUIET_CARRIED; this.shown = false;
    this.go(meet.his, 'carried'); return 'carried';
  };
  Journey.prototype.strikeDown = function () { this.rec.struckDown++; this.quiet += 2; };
  // You leave him on the floor, or you waited until he stood and he walks with you.
  Journey.prototype.leaveDown = function (d, heStood) {
    this.rec.ways.see(d.dir); this.shown = !!heStood; if (heStood) this.quiet = 0;
    return this.go(d, 'crossed');
  };
  // Where he stands once he has been seen: at the door he bets on, in plain sight.
  Journey.prototype.heWaits = function () { return this.shown && !!this.bet && this.quiet <= 0; };

  B.World = World; B.Journey = Journey;
})(typeof module !== 'undefined' ? (global.B = global.B || {}) : (window.B = window.B || {}));
