// SHOW ME MY RIVAL - what you took (R.Things7). Pure. Seventh fight, unless it is a pure route.
//
// Each room of fights 1 to 6 holds one thing. Win the room its own way (R.Trials ways[0]) and it is yours; win by force
// and he has it. In the seventh fight every thing works once, for whoever has it, before the moves are chosen.
//
//   use   stand  the owner's posture and guard are whole again
//         both   the next hit deals n more, whoever lands it
//         show   you see his real move; in his hands: he shows no stance this turn
//         push   the other's posture is strained by n, never broken by it
//         shield takes the next hit whole
//         true   you learn whether his stance is true; in his hands: no stance this turn
//         focus  the owner's next hit deals n more
//         drink  heals what the last hit took, n at most
//         again  the last exchange never happened
//   when  when he spends it: 'open' at the start of a turn, 'hurt' as an answer to a hit of HURT or more
(function (R) {
  'use strict';

  var LIST = [
    { room: 'nave', id: 'door', use: 'stand', when: 'open' },
    { room: 'vespers', id: 'bell', use: 'both', n: 4, when: 'open' },
    { room: 'leak', id: 'reflection', use: 'show', when: 'open' },
    { room: 'draught', id: 'wind', use: 'push', n: 4, when: 'open' },
    { room: 'wake', id: 'ghost', use: 'shield', when: 'open' },
    { room: 'moon', id: 'eye', use: 'true', when: 'open' },
    { room: 'kiln', id: 'coal', use: 'focus', n: 3, when: 'open' },
    { room: 'feast', id: 'cup', use: 'drink', n: 5, when: 'open' },
    { room: 'stage', id: 'curtain', use: 'again', when: 'hurt' }
  ];
  // HURT: the hit that makes him pull the curtain. PACE: exchanges between two things of his. FIRST: his first comes no
  // earlier than this turn of a stage. SHIELD: more than any hit.
  var TUNE = { HURT: 5, PACE: 4, FIRST: 2, SHIELD: 20 };
  var byRoom = {}, byId = {};
  LIST.forEach(function (t) { byRoom[t.room] = t; byId[t.id] = t; });
  function other(s) { return s === 'p' ? 'r' : 'p'; }

  // Who holds what after the six fights: { p: [ids], r: [ids] }, in the order of the fights.
  function deal(run) {
    var out = { p: [], r: [] };
    (run.scars || []).forEach(function (s) {
      var t = byRoom[s.room], room = R.Trials && R.Trials.byId[s.room];
      if (t) out[room && (s.way === room.ways[0] || s.way === 'yield') ? 'p' : 'r'].push(t.id);
    });
    return out;
  }
  // On the duel, plain JSON: { p, r: what is left; since: exchanges since his last; hurt: { p, r } what the last hit took from each;
  // bell: it hangs over the next hit; hide: he shows no stance this turn; past: the duel before the last exchange }
  function make(held) { return { p: held.p.slice(), r: held.r.slice(), since: 99, hurt: { p: 0, r: 0 }, bell: 0, hide: false, past: null }; }
  // The stage begins. What is left goes on from the stage before; what has happened there cannot be taken back here.
  function begin(run, duel, old) {
    if (!R.Things7.ON || !duel.altar || duel.altar.soul) return null;
    var t = duel.things = old && old.things ? R.Combat.clone(old.things) : make(deal(run));
    t.past = null; t.bell = 0; t.hide = false; t.hurt = { p: 0, r: 0 };
    return t;
  }
  function sane(t) {
    return !!t && Array.isArray(t.p) && Array.isArray(t.r) && t.p.concat(t.r).every(function (id) { return !!byId[id]; }) && !!t.hurt && t.since >= 0;
  }
  // A held blow, the six and the three endings have their own rules: nothing works there.
  function busy(duel) { var a = duel.altar || {}; return !!(duel.over || a.press || a.red || a.knot || a.echo || a.heave || a.shape || a.six || a.play); }
  // sealed: his committed move, or null before he has chosen (that is when he spends his).
  function able(duel, side, id, sealed) {
    var t = duel.things, d = byId[id], f = duel[side], a = duel.altar || {}, o = other(side);
    if (!t || !d || busy(duel) || t[side].indexOf(id) < 0) return false;
    if (d.use === 'again') return !!t.past;
    if (d.use === 'stand') return !!(f.status.guardBroken || a.poise && a.poise[side] > 0);
    if (d.use === 'push') return !!(a.poise && a.poise[o] < a.max[o] - 1);
    if (d.use === 'drink') return t.hurt[side] > 0 && f.hp < f.maxHp;
    if (d.use === 'show' || d.use === 'true') return side === 'r' ? !a.str && a.toll !== 0 && !t.hide : !!sealed && (d.use === 'show' || !!sealed.shown && !!sealed.tell);
    if (d.use === 'both') return !t.bell;
    if (d.use === 'shield') return !f.status.fortify;
    return true;
  }
  // Spends it. null when it cannot be spent, else { id, side, use, n } for the picture. After 'again' his seal is void: both choose anew.
  function spend(duel, side, id, sealed) {
    var t, d, out, f, past, a = duel.altar || {}, o = other(side);
    if (!able(duel, side, id, sealed)) return null;
    t = duel.things; d = byId[id]; f = duel[side]; out = { id: id, side: side, use: d.use, n: d.n || 0 };
    t[side].splice(t[side].indexOf(id), 1);
    if (side === 'r') t.since = 0;
    if (d.use === 'focus') f.status.focus += d.n;
    else if (d.use === 'both') { duel.p.status.focus += d.n; duel.r.status.focus += d.n; t.bell = d.n; }
    else if (d.use === 'stand') { f.status.guardBroken = 0; if (a.poise) a.poise[side] = 0; }
    else if (d.use === 'push') { out.n = Math.min(d.n, a.max[o] - 1 - a.poise[o]); a.poise[o] += out.n; }
    else if (d.use === 'shield') f.status.fortify = TUNE.SHIELD;
    else if (d.use === 'drink') { out.n = Math.min(d.n, t.hurt[side], f.maxHp - f.hp); f.hp += out.n; t.hurt[side] = 0; }
    else if (side === 'r' && (d.use === 'show' || d.use === 'true')) t.hide = true;
    else if (d.use === 'again') {
      past = t.past; t.past = null; t.hurt = { p: 0, r: 0 }; t.bell = past.bell; past = past.duel;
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
      if (d.when === when && able(duel, 'r', d.id, null)) return d.id;
    }
    return null;
  }

  // Around an exchange: before() just before R.Combat.resolve, after() right behind it.
  function before(duel) {
    var t = duel.things;
    if (!t) return;
    delete duel.things; t.past = { duel: R.Combat.clone(duel), bell: t.bell }; duel.things = t;
    t.hide = false;
  }
  function after(duel, res) {
    var t = duel.things, i, a, l;
    if (!t) return;
    t.since++;
    for (i = 0; i < 2; i++) { a = i ? 'p' : 'r'; l = a === 'p' ? res.dmgP : res.dmgR; if (l > 0) t.hurt[a] = l; }
    if (t.bell && res.winner) { a = duel[other(res.winner)].status; a.focus = Math.max(0, a.focus - t.bell); t.bell = 0; }     // it has rung
    if (busy(duel)) t.past = null;             // a blow is still in the air: there is no way back
  }

  // ON: held back until the fight's own rules are clear to new players. Off, a fight begins without any, and nothing else changes.
  R.Things7 = { ON: false, LIST: LIST, TUNE: TUNE, byId: byId, byRoom: byRoom, deal: deal, make: make, begin: begin, sane: sane, busy: busy, able: able, spend: spend, his: his, before: before, after: after };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
