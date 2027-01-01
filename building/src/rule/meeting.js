// SHOW ME MY RIVAL: the Building. One meeting: a fight over two doors, with three blows and no health.
// The floor between his door (0) and yours (L) is a line of steps. You win by reaching yours.
// Pure: no DOM, no clock, no Math.random.
(function (B) {
  'use strict';

  var BEAT = { S: 'G', G: 'F', F: 'S' };      // BEAT[x] is the blow that beats x: guard beats strike, feint beats guard, strike beats feint
  var VAL = { S: 3, G: 2, F: 2 };             // steps a landed blow is worth
  var EARLY = { E: 3, F: 2, L: 1 };           // steps for a right answer, by the moment you gave it
  var CAUGHT = 2, LOCK_MAX = 3;

  function legal(b) { return b === 'S' || b === 'G' || b === 'F'; }

  // cfg: L = steps, start = where you begin, first = who moves first, sharp = how he bets.
  function Meeting(cfg, record, rng) {
    this.L = cfg.L; this.pos = cfg.start; this.lock = 0; this.mode = cfg.first || 'HIS';
    this.rec = record; this.rng = rng; this.sharp = cfg.sharp || 2.5;
    this.noGuard = { you: false, him: false }; this.n = 0; this.over = null; this.bet = null;
  }
  // He leads only with blows you have led with, in the proportions you used them.
  Meeting.prototype.hisBlow = function () {
    var lib = this.rec.lib, b = lib.length ? lib[Math.floor(this.rng() * lib.length)] : 'S';
    if (this.noGuard.him && b === 'G') b = 'S';
    return b;
  };
  // The one moment he is ready for this time.
  Meeting.prototype.hisBet = function () { return (this.bet = this.rec.times.guess(B.MOMENTS, this.rng, this.sharp).sym); };
  Meeting.prototype.move = function (who, steps) {
    steps += this.lock; this.lock = 0; this.pos += who === 'you' ? steps : -steps;
    if (this.pos >= this.L) { this.pos = this.L; this.over = 'you'; } else if (this.pos <= 0) { this.pos = 0; this.over = 'him'; }
    return steps;
  };
  // He moves first. shown = his blow. tau = when you answered (E, F, L). ans = your blow, or null if you gave none.
  // caught: pass it when the real-time game already knows (he was ready for that moment); leave undefined to let the rule decide.
  Meeting.prototype.his = function (tau, ans, shown, caught) {
    if (ans != null && !legal(ans)) throw new Error('a blow is strike, guard or feint');
    this.n++;
    var bet = this.bet || this.hisBet(), res; this.bet = null;
    this.rec.times.see(tau);
    if (caught === undefined ? bet === tau : caught) { res = { k: 'caught', by: -this.move('him', CAUGHT) }; this.mode = 'HIS'; }
    else if (ans === BEAT[shown]) {
      res = { k: 'read', by: this.move('you', EARLY[tau]) };
      this.mode = tau === 'L' ? 'HIS' : 'YOURS';   // a late answer lands, but he keeps the lead
    }
    else if (ans && ans === shown) { this.lock = Math.min(LOCK_MAX, this.lock + 1); res = { k: 'clash', by: 0 }; }
    else { res = { k: 'hit', by: -this.move('him', VAL[shown]) }; this.mode = 'HIS'; }
    this.noGuard.you = false;
    return res;
  };
  // You move first. Both commit at once; he throws what beats the blow he bets you lead with.
  Meeting.prototype.yours = function (a) {
    if (!legal(a)) throw new Error('a blow is strike, guard or feint');
    this.n++;
    if (this.noGuard.you && a === 'G') a = 'S';
    var p = this.rec.leads.guess(B.BLOWS, this.rng, this.sharp).sym, h = BEAT[p], res;
    if (this.noGuard.him && h === 'G') h = 'S';
    this.rec.led(a);
    this.noGuard.you = this.noGuard.him = false;
    if (a === h) { this.lock = Math.min(LOCK_MAX, this.lock + 1); res = { k: 'clash', by: 0, a: a, h: h }; }
    else if (BEAT[h] === a) { res = { k: 'won', by: this.move('you', VAL[a]), a: a, h: h }; if (a === 'F') this.noGuard.him = true; this.mode = 'YOURS'; }
    else { res = { k: 'lost', by: -this.move('him', VAL[h]), a: a, h: h }; if (h === 'F') this.noGuard.you = true; this.mode = 'HIS'; }
    return res;
  };

  // Where things are in the Building changes the shape of a meeting, never its rule.
  Meeting.lineFor = function (y) { return y >= 3 ? 10 : y >= 1 ? 12 : y === 0 ? 14 : 18; };
  // A heavier weight starts you nearer his door; each meeting may start at most two steps further back than the last.
  Meeting.startFor = function (L, sure, meetsSoFar) {
    var off = sure > 0.8 ? 4 : sure > 0.65 ? 2 : 0;
    return Math.round(L / 2) - Math.min(off, 2 * meetsSoFar);
  };

  B.Meeting = Meeting; B.BEAT = BEAT; B.VAL = VAL;
  B.SURE = 0.5;             // he comes when the gap between his first and second guess is at least this
  B.QUIET_CROSSED = 4;      // places he stays behind you after you cross him
  B.QUIET_CARRIED = 3;      // places he is satisfied for after he carries you
})(typeof module !== 'undefined' ? (global.B = global.B || {}) : (window.B = window.B || {}));
