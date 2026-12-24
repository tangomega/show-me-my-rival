// SHOW ME MY RIVAL - what you took (R.Things7). Pure. A proposal for the seventh fight: nothing in the game calls it yet.
//
// Each room of fights 1 to 6 holds one thing. Win the room its own way (R.Trials ways[0]) and it is yours; win by force
// and he has it. The rooms never say so. In the seventh fight every thing works once, for whoever has it.
//
//   use      what holding it does when its owner spends it, before the moves are chosen
//            focus: the owner's next hit deals that much more; both: so does the other's, and the first to land takes it;
//            pips: that much tension at once; shield: takes the next hit whole; twice: plays two moves, the better one counts;
//            skip: this exchange does not happen; again: the last exchange never happened; true: his next stance is no lie
//            (in his hands: it is hidden)
//   when     when he spends it: 'open' at the start of a turn, 'hurt' as an answer to a hit of HURT or more
(function (R) {
  'use strict';

  var LIST = [
    { room: 'nave', id: 'door', use: 'skip', when: 'open' },
    { room: 'vespers', id: 'bell', use: 'both', n: 4, when: 'open' },
    { room: 'leak', id: 'reflection', use: 'twice', when: 'open' },
    { room: 'draught', id: 'wind', use: 'pips', n: 3, when: 'open' },
    { room: 'wake', id: 'ghost', use: 'shield', when: 'open' },
    { room: 'moon', id: 'eye', use: 'true', when: 'open' },
    { room: 'kiln', id: 'coal', use: 'focus', n: 3, when: 'open' },
    { room: 'feast', id: 'cup', use: 'drink', when: 'open' },
    { room: 'stage', id: 'curtain', use: 'again', when: 'hurt' }
  ];
  // HURT: the hit that makes him pull the curtain. PACE: exchanges between two things of his. FIRST: his first comes no
  // earlier than this turn of a movement. CUP: the most the cup gives back. SHIELD: more than any hit.
  var TUNE = { HURT: 5, PACE: 4, FIRST: 2, CUP: 5, SHIELD: 20 };
  var byRoom = {}, byId = {}, BEATS = { S: 'F', G: 'S', F: 'G' };
  LIST.forEach(function (t) { byRoom[t.room] = t; byId[t.id] = t; });
  function other(s) { return s === 'p' ? 'r' : 'p'; }

  // Who holds what after the six fights: { p: [ids], r: [ids] }, in the order of the fights.
  function deal(run) {
    var out = { p: [], r: [] };
    (run.scars || []).forEach(function (s) {
      var t = byRoom[s.room], room = R.Trials && R.Trials.byId[s.room];
      if (t) out[room && s.way === room.ways[0] ? 'p' : 'r'].push(t.id);
    });
    return out;
  }
  // On the duel, plain JSON: { p, r: what is left; since: exchanges since his last; hurt: { p, r } the last hit each took;
  // bell: it hangs over the next hit; twice, clear: who plays two moves, whose stance is laid open; past: the duel before the last exchange }
  function begin(duel, held) {
    duel.things = { p: held.p.slice(), r: held.r.slice(), since: 99, hurt: { p: 0, r: 0 }, bell: false, twice: null, clear: null, past: null };
    return duel.things;
  }
  function able(duel, side, id) {
    var t = duel.things, d = byId[id];
    if (!t || !d || duel.over && d.use !== 'again' || t[side].indexOf(id) < 0) return false;
    if (d.use === 'again') return !!t.past;
    if (d.use === 'pips') return duel.tension < d.n;
    if (d.use === 'drink') return t.hurt[side] > 0;
    if (d.use === 'twice' || d.use === 'true') return !t.twice && !t.clear;
    if (d.use === 'both') return !t.bell;
    return true;
  }
  // Spends it. Returns null when it cannot be spent, else { id, side, use, n } for the picture. After 'again' and 'skip' the
  // seal is void: he chooses anew.
  function spend(duel, side, id) {
    var t, d, out, f, past;
    if (!able(duel, side, id)) return null;
    t = duel.things; d = byId[id]; f = duel[side]; out = { id: id, side: side, use: d.use, n: d.n || 0 };
    t[side].splice(t[side].indexOf(id), 1);
    if (side === 'r') t.since = 0;
    if (d.use === 'focus') f.status.focus += d.n;
    else if (d.use === 'both') { duel.p.status.focus += d.n; duel.r.status.focus += d.n; t.bell = d.n; }
    else if (d.use === 'pips') duel.tension = d.n;
    else if (d.use === 'shield') f.status.fortify += TUNE.SHIELD;
    else if (d.use === 'drink') { out.n = Math.min(TUNE.CUP, t.hurt[side]); f.status.focus += out.n; }
    else if (d.use === 'twice') t.twice = side;
    else if (d.use === 'true') t.clear = side;
    else if (d.use === 'skip') { duel.turn++; duel.begun = duel.turn; }
    else if (d.use === 'again') {
      past = t.past; t.past = null;
      Object.keys(duel).forEach(function (k) { if (k !== 'things') delete duel[k]; });
      Object.assign(duel, past);
    }
    return out;
  }
  // What he does with his, now: an id or null. The same for everyone in the same place: no dice.
  function his(duel, when) {
    var t = duel.things, i, d;
    if (!t || !t.r.length) return null;
    if (when === 'open' && (t.since < TUNE.PACE || duel.turn < TUNE.FIRST)) return null;
    if (when === 'hurt' && t.hurt.r < TUNE.HURT) return null;
    for (i = 0; i < t.r.length; i++) {
      d = byId[t.r[i]];
      if (d.when !== when || !able(duel, 'r', d.id)) continue;
      return d.id;
    }
    return null;
  }

  // The exchange with everything that lies on it. pm2, rm2: the second move of whoever plays two. Returns what R.Combat does.
  function resolve(duel, pm, rm, pm2, rm2) {
    var t = duel.things, past, res, a, i, l;
    if (!t) return R.Combat.resolve(duel, pm, rm);
    delete duel.things; past = R.Combat.clone(duel); duel.things = t;
    if (t.twice === 'p' && pm2 && rank(pm2, rm) > rank(pm, rm)) pm = pm2;
    if (t.twice === 'r' && rm2 && rank(rm2, pm) > rank(rm, pm)) rm = rm2;
    t.twice = t.clear = null;
    res = R.Combat.resolve(duel, pm, rm);
    t.past = past; t.since++;
    for (i = 0; i < 2; i++) { a = i ? 'p' : 'r'; l = a === 'p' ? res.dmgP : res.dmgR; if (l > 0) t.hurt[a] = l; else if (res.winner === a) t.hurt[a] = 0; }
    if (t.bell && res.winner) { a = duel[other(res.winner)].status; a.focus = Math.max(0, a.focus - t.bell); t.bell = false; }     // it has rung
    return res;
  }
  function rank(m, foe) { return BEATS[m] === foe ? 2 : m === foe ? 1 : 0; }

  R.Things7 = { LIST: LIST, TUNE: TUNE, byId: byId, byRoom: byRoom, deal: deal, begin: begin, able: able, spend: spend, his: his, resolve: resolve };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
