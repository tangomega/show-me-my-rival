// SHOW ME MY RIVAL 2.0 - the liar's sentence (pure): "One of my six blows is not what it shows. Exactly once."
// At the start of every liar stage one of his six blows is wrapped in cloth (F.room.wrap, F.room.cloth). In exactly
// one stage of a fight 7 the wrapped blow is another kind than it shows. Thrown, the cloth falls and it is seen for
// what it was. After the lie is out nothing is wrapped any more.
//
// How the secret is kept: his slot holds the TRUE kind in .k and what it shows in .shows, so the rule and his mind
// work on the truth without extra code, and ties count the truth (a tie that falls the "wrong" way is evidence).
// Everything a player, a bot in the player's seat or the screen may see goes through R.Liar.view(F), which shows
// the wrapped blow as what it claims to be. Never draw or plan for the player from F itself in this form.
//
//   F.room = { wrap: slot or -1 (nothing wrapped), truth: 'S'|'G'|'F'|null (secret: null = it is what it shows),
//              cloth: is the wrapped blow still in his hand, lie: (secret) is this the stage, out: has the lie been thrown,
//              gun: 0 he has it, 1 it is yours, 2 you have fired it; gunNow: your next blow is the false one,
//              must: this is his last stage, so he cannot fall before the lie, shows, landed, caught }
(function (R) {
  'use strict';
  var KINDS = ['S', 'G', 'F'], KEEP = 0.3;
  function kind(x) { return typeof x === 'number' ? (KINDS[x - 1] || null) : (KINDS.indexOf(x) >= 0 ? x : null); }

  R.Rule.sentence('liar', {
    text: 'ONE OF MY SIX BLOWS IS NOT WHAT IT SHOWS. EXACTLY ONCE',
    setup: function (F) {
      var o = F.room, s, r;
      // The room is written afresh in one fixed order, so that two stages that look alike are alike as data.
      r = F.room = { wrap: typeof o.wrap === 'number' ? o.wrap : 2, truth: kind(o.truth), keep: typeof o.keep === 'number' ? o.keep : KEEP,
        out: !!o.out, must: !!o.must, gun: o.gun | 0, gunNow: false, landed: 0, caught: 0, cloth: false, lie: false, shows: null };
      s = F.r.slots[r.wrap];
      r.cloth = !!s; r.shows = s ? s.k : null;
      if (!s) { r.wrap = -1; r.truth = null; return; }
      if (r.truth && r.truth !== s.k) { r.lie = true; s.shows = s.k; s.k = r.truth; } else r.truth = null;
    },
    // The wrapped blow weighs what the kind it shows would weigh: the number on it stays a fact.
    weight: function (F, c) {
      var r = F.room;
      if (c.side !== 'r' || !r.lie || !r.cloth || c.slot !== r.wrap) return c.w;
      var f = F.r, cf = F.cfg;
      var w = c.w - cf.mark * (f.marks[c.k] || 0) + cf.tear * (f.tears[c.k] || 0) + cf.mark * (f.marks[r.shows] || 0) - cf.tear * (f.tears[r.shows] || 0);
      return w < 1 ? 1 : w;
    },
    // To him the false blow is worth more in the hand than thrown, so he keeps it for a heavy place. (Only the
    // truth holds r.lie: in the player's view this is always 0, so it gives nothing away.)
    value: function (F, side) { var r = F.room; if (!r.lie || !r.cloth) return 0; return side === 'r' ? r.keep : -r.keep; },
    // In the last liar stage he cannot fall before he has lied: his sentence has to come true. (By then the player
    // knows the wrapped blow is the false one, so this gives nothing away.)
    floor: function (F, c) { var r = F.room; return (c.side === 'r' && r.must && r.lie && r.cloth) ? 1 : 0; },
    // Your one lie (the gun he hands back once his own is out, r.gun 1): the scene or a bot sets r.gunNow before the
    // exchange. The blow you throw shows its kind, is spent as that kind, and is truly the kind it would have beaten.
    before: function (F, res) {
      var r = F.room;
      if (!r.gunNow || r.gun !== 1) { r.gunNow = false; return; }
      var shows = res.p.k, k = R.BEATS[shows];
      res.gun = { shows: shows, truth: k }; res.p.k = k;
      if (k === res.r.k) { res.won = R.Rule.tieWinner(F, k); res.why = res.won ? R.Rule.tieWhy(F, k) : 'even'; }
      else { res.won = R.BEATS[k] === res.r.k ? 'p' : 'r'; res.why = 'beats'; }
    },
    after: function (F, res) {
      var r = F.room;
      if (res.gun) { r.gun = 2; r.gunNow = false; res.ev.push({ t: 'room', what: 'gun', shows: res.gun.shows, truth: res.gun.truth, landed: res.won === 'p' }); }
      if (!r.cloth || res.r.slot !== r.wrap) return;
      r.cloth = false;
      var ev = { t: 'room', what: 'cloth', lie: r.lie, shows: r.shows, truth: res.r.k, landed: res.won === 'r', caught: res.won === 'p' };
      if (r.lie) {
        r.out = true; if (!r.gun) r.gun = 1; r.landed = ev.landed ? 1 : 0; r.caught = ev.caught ? 1 : 0;
        var s = F.r.slots[r.wrap]; s.k = r.shows; delete s.shows;      // from now on everything he shows is true
        res.lie = { shows: r.shows, truth: res.r.k };
      }
      res.ev.push(ev);
    }
  });

  // What the player's side may know: a copy of F with the wrapped blow as what it shows and the secret taken out.
  function view(F) {
    var V = R.Rule.clone(F), r = V.room;
    if (r.lie && r.cloth) { var s = V.r.slots[r.wrap]; s.k = s.shows; delete s.shows; }
    if (r.cloth) { r.truth = null; r.lie = false; }
    return V;
  }
  // The same view with a guess put in: the wrapped blow is truly kind k (k = what it shows: it is honest).
  function suppose(F, k) {
    var V = view(F), r = V.room;
    if (r.cloth && k !== r.shows) { var s = V.r.slots[r.wrap]; s.shows = s.k; s.k = k; r.lie = true; r.truth = k; }
    return V;
  }
  // The Rival's choice in this form: his mind on the truth, but between the wrapped blow and its twin of the same true
  // kind he picks evenly, so the order in which he throws them tells nothing.
  function choose(F, rng, opts) {
    var c = R.Mind.choose(F, rng, opts), r = F.room, s = F.r.slots, n = 0, i;
    if (r.cloth && !s[r.wrap].spent && s[r.wrap].k === c.k) {
      for (i = 0; i < s.length; i++) if (!s[i].spent && s[i].k === c.k) n++;
      if (rng.next() < 1 / n) c.slot = r.wrap;
      else { var best = -1, bw = -1; for (i = 0; i < s.length; i++) if (i !== r.wrap && !s[i].spent && s[i].k === c.k) { var w = R.Rule.weight(F, 'r', i); if (w > bw) { bw = w; best = i; } } c.slot = best; }
    }
    return c;
  }
  // Drawn once when a fight 7 begins: which of the liar's own stages holds the lie (slips are other rooms and never
  // do), which blow is wrapped in each stage, and what the false one truly is. Works for 1 to 7 liar stages.
  function draw(plan, rng) {
    var mine = [], wraps = {}, i;
    for (i = 0; i < plan.stages.length; i++) if (plan.stages[i].kind !== 'slip') { mine.push(plan.stages[i].n); wraps[plan.stages[i].n] = rng.int(6); }
    var n = mine[rng.int(mine.length)], shows = R.Cfg.hand[wraps[n]], others = KINDS.filter(function (k) { return k !== shows; });
    return { stage: n, wraps: wraps, truth: others[rng.int(2)], out: false, stages: mine };
  }
  // Put the draw into a stage's options (st from R.Seven.stage) before R.Rule.newFight. Call told(lie, F) after each stage
  // or fall, so that a lie already thrown is never thrown again ("exactly once" holds through getting up).
  function arm(st, lie) {
    var n = st.stage.n, room = st.opts.room = st.opts.room || {};
    if (st.opts.sentence !== 'liar') return st;
    room.gun = lie.gun | 0;
    if (lie.out || !(n in lie.wraps)) { room.wrap = -1; room.out = !!lie.out; return st; }
    room.wrap = lie.wraps[n]; room.truth = n === lie.stage ? lie.truth : null;
    room.must = n === lie.stages[lie.stages.length - 1];
    return st;
  }
  // After every stage, won or lost. A lie that was thrown is never thrown again. If you put him down before he threw
  // it, the lie moves to his next stage (you cannot tell); in his last stage he cannot fall before it (hook floor).
  function told(lie, F) {
    if (F.sentence !== 'liar') return lie;
    if (F.room.gun > (lie.gun | 0)) lie.gun = F.room.gun;      // the gun, once handed over or fired, stays so
    if (F.room.out) { lie.out = true; return lie; }
    if (F.room.lie && F.over && F.over.winner === 'p' && !F.room.moved) {
      F.room.moved = true;                       // told may be called more than once for one stage
      var i = lie.stages.indexOf(lie.stage);
      if (i >= 0 && i < lie.stages.length - 1) {
        lie.stage = lie.stages[i + 1];
        var shows = R.Cfg.hand[lie.wraps[lie.stage]];
        if (lie.truth === shows) lie.truth = KINDS[(KINDS.indexOf(shows) + 1) % 3];
      }
    }
    return lie;
  }
  // How sure the player can be before a stage that the wrapped blow is the false one: 1 in (liar stages still to come).
  function chance(lie, n) { if (lie.out) return 0; var left = lie.stages.filter(function (x) { return x >= n; }).length; return left ? 1 / left : 0; }

  R.Liar = { view: view, suppose: suppose, choose: choose, draw: draw, arm: arm, told: told, chance: chance };
})(globalThis.RIVAL = globalThis.RIVAL || {});
