// SHOW ME MY RIVAL — the rooms (R.Trials): the rules of duels 1 to 6. Design and contract: ROOMS.md.
// Pure (no DOM, no Date, no Math.random). All state is duel.trial (plain JSON); a duel without it is untouched.
//
// Fairness: everything the Rival chooses is chosen in seal(), before the player's buttons light. view() is what may be
// on screen and is computed from public state only: the shown stances, the count, the wind, the eyes, past exchanges.
(function (R) {
  'use strict';

  var MOVES = R.MOVES || ['S', 'G', 'F'];
  var BEATS = R.BEATS || { S: 'F', G: 'S', F: 'G' };
  var LOSES_TO = R.LOSES_TO || { S: 'G', G: 'F', F: 'S' };

  // =====================================================================================
  // TUNE — every number of the rooms' rules (honesty, exploit and the slot's health are in R.Run).
  // hp: the Rival's health here, as a share of the slot's. RALLY: it gets back half of what it is short of this share when its room turns, so every
  // fight has a second half. COOL: how much less honest its stances are from then on.
  // OWED: the most that comes back in the player's next hit of what the turn stopped or gave back. BAIT: after two true stances in a row,
  // how much less likely each further one is to be true.
  // CORNER: win `at` exchanges in a row and it is cornered: it hides its stance for one turn, and until it lands one or the
  // blades clash its hit deals `hit` more and yours `take` more: whoever wins the next one wins a lot.
  // REVENGE: how often it then goes for the move that beats your last one, instead of choosing (the screen says so).
  // CRACK: with a broken guard the Rival can still Guard (the dead in the wake cannot: there its word is the question), or Strike would never lose to it; but a Feint that beats that Guard deals this much more.
  // LUNGE: with its guard broken a side has nothing to lose: Strike against its Strike costs the other this much, but never its last health.
  var RALLY = 0.4, COOL = 0.1, OWED = 8, BAIT = 0.16, BROKEN = 0.25, REVENGE = 0.35, CORNER = { at: 2, hit: 3, take: 2 }, LUNGE = 2, CRACK = 4;
  // ART: the heavy blow it gathers, in every room (ROOMS.md §1b). first, rest: exchanges before the first one and between two. wind: how many exchanges
  // it takes, before and after the room turned. locks: how many moves of yours it asks for. hit: what it deals, by fight; turned: more after the turn.
  // soft: where it hits less, for that room costs you enough already. stagger: what breaking it adds to your next hit. fear: how much a blow one exchange further away is worth to it.
  var ART = { first: 2, rest: 2, wind: [3, 4], locks: [1, 2], hit: [2, 3, 3, 4, 5, 5], turned: 2, stagger: 3, fear: 0.6, value: 0.7, soft: { wake: 2, leak: 1 } };
  var TUNE = {
    // drive: paces won by the first, second and third Strike in a row. cut: damage by the winning move. pillars: how many stand along
    // the way; each one passed adds 1 to every hit of yours. hurt: the most a lost row adds (1 for each Strike in it). back: paces lost with a loss.
    nave: { hp: 2, paces: 0.42, bluff: 0.14, behind: 1, drive: [2, 3, 4], cut: { S: -1, G: 0, F: 0 }, pillars: 3, hurt: 2, turned: 1, back: 1, value: 0.6 },
    vespers: { hp: 1.55, every: 3, turned: 2, quick: 1, sweep: 2, sure: 0.75 },  // quick: each blow of a flurry deals this much less; sweep: all three landed
    // keep: chance that the same one is true again. breath: what a clash costs you, and `dearer` more for each one right before it. tide: what each level adds to the next hit on top
    // of the ordinary tension. deep: the tide a drowning needs. strong: chance that the truth is the stronger of the two stances shown, so
    // that the careful answer only clashes; meek: how much more for each time you gave that answer, up to `most`, less for each time you did not; deepens: how much less right
    // after a clash, when everybody turns bold. twice: its hit adds this much, for both of its images land.
    leak: { hp: 1.5, keep: [0.58, 0.66], breath: 2, dearer: 1, twice: 1, tide: 1, deep: 2, strong: 0.56, meek: 0.1, most: 3, deepens: 0.12 },
    // grow: what the wind gathers in an exchange, before and after the turn. big: from here on no stance is shown, and spending
    // it to kill is the room's own way. urge: by fight, how often it does what the wind makes it want.
    draught: { hp: 1.5, slack: 0.06, grow: 1, turned: 2, cap: 6, big: 3, urge: [0.4, 0.5, 0.6], hold: 0.5, value: 0.35 },
    // Its word is the move it announces. word: by trust, how often it keeps it, breaks it (and beats whoever kept faith) or doubts you (and
    // beats whoever breaks faith). wary: how much more it doubts you, instead of lying, at the trust at which you last broke faith. tired: for each time after the first in a row
    // that you kept faith, how much more it lies instead of doubting you. trust: what each level adds to
    // your hit when you break faith, and betrayed: to its own. hurt: what each hit of its deals more. gentle: how much less a copy deals when it wins, so it cuts for 1. most: the deepest trust. need: ghosts killed while they trusted you.
    wake: { hp: 0.42, ghosts: 3, word: [[0.36, 0.34, 0.3], [0.38, 0.38, 0.24], [0.32, 0.42, 0.26]], wary: 0.2, tired: 0.1, trust: 3, betrayed: 2, hurt: 0, gentle: 8, most: 2, need: 2 },
    // deep: share of its bets that expect you to break the pattern, before and after you did. stall: exchanges it will stand
    // waiting for a first eye before the sky turns without one.
    moon: { hp: 1.7, k: [0, 0.36, 0.52, 0.7], eclipse: 0.44, pay: [0, 2, 4, 6], curse: [0, 0, 1, 2], deep: [0.25, 0.45], value: 0.4, nerve: 0.5, stall: 2 },
    // heat: what a win deals for the heat of the move, yours and its. rest: how much a move you leave alone heats up.
    kiln: { hp: 1.75, top: 3, start: 1, rest: 1, turned: 2, pay: { p: [-1, 0, 1, 3], r: [-1, 0, 1, 2] }, value: 0.3, nerve: 0.55 },
    // pour: what a win adds to the loser's cup. quick: how much less it deals at once. brim: both cups together, from which a toast is called.
    feast: { hp: 1.8, pour: 2, quick: 1, brim: 5, cap: 7, turned: 1, value: 0.7, deep: 3, nerve: 0.8 },
    // act: health its first act leaves it at most, as a share. value: what one lamp is worth to it.
    stage: { hp: 1.7, value: 0.8, heat: 2, nerve: 0.55 }
  };
  // =====================================================================================

  // line: the rule. goal: what the room's own way of winning asks for. turn: what changes at the turning point.
  var LIST = [
    { id: 'nave', name: 'The Nave', art: 'The Procession', fall: 'It drives you back 3 paces.', line: 'Win with Strike to push it toward the doors, further each time in a row. Each pillar you pass adds 1 to all your hits. Lose and you slip back.', goal: 'Drive it out of the doors.', turn: 'The doors are open. Every win drives it one pace more, and a Strike that kills throws it out.', ways: ['doors', 'blood'] },
    { id: 'vespers', name: 'Vespers', art: 'The Hour', fall: 'The bell rings at once.', line: 'Every third turn the bell rings. Then you and it each put all three moves in order. Win the turns before it to hear part of its order.', goal: 'Kill it on the bell.', turn: 'The bell will not wait. It rings every second turn.', ways: ['bell', 'silence'] },
    { id: 'leak', name: 'The Leak', art: 'The Undertow', fall: 'The tide comes in: the next hit deals 4 more.', line: 'Its body shows one move, its reflection another. One is always true. A clash costs you 2, then 3, then 4, but the next hit deals 2 more.', goal: 'Clash twice in a row, then kill it with the next hit.', turn: 'The world turns over. Now the truth likes to change sides.', ways: ['drowned', 'shallow'] },
    { id: 'draught', name: 'Draught', art: 'The Long Breath', fall: 'The wind is its, and 3 stronger.', line: 'Win and the wind is yours. It grows every turn, until a winning Strike spends it all as damage. Lose a turn and it is the Rival\'s.', goal: 'Kill it with a Strike that spends 3 or more.', turn: 'The wall is gone. The wind grows twice as fast.', ways: ['gust', 'calm'] },
    { id: 'wake', name: 'The Wake', art: 'The Last Rites', fall: 'Nobody trusts you any more. Keep faith and it waits. A betrayed trust breaks it, with any move.', line: 'Your dead say their next move. Copy it to earn trust. Betray it for 3 more damage per trust. But they may lie to beat your copy, or expect the betrayal.', goal: 'Kill two of the three by betraying them while they trust you.', turn: 'The last one says the move you just made, if it can.', ways: ['habit', 'force'] },
    { id: 'moon', name: 'Blood Moon', art: 'The Third Lid', fall: 'Two eyes open on your last move.', line: 'Play the same move twice and an eye opens: it hides its stance and bets you repeat again. Win with another move to hit harder.', goal: 'Kill it by breaking a pattern under two eyes.', turn: 'Eclipse. One eye never closes, but under one eye it must stand. A clash burns you both for 1.', ways: ['betrayal', 'blind'] },
    { id: 'kiln', name: 'The Kiln', art: 'The Pour', fall: 'All its moves are white hot.', line: 'A move you do not use heats up and hits harder. Use it and it goes cold and hits weaker. Its moves do the same.', goal: 'Kill it with a white-hot move.', turn: 'The fire is out of its cage. Moves heat up twice as fast.', ways: ['white', 'ash'] },
    { id: 'feast', name: 'The Feast', art: 'The Last Serving', fall: 'It pours 3 into your cup.', line: 'Every win fills the loser\'s cup. A clash swaps the cups. At 5 in all comes a toast: whoever loses it drinks their cup as damage.', goal: 'Kill it with its own cup.', turn: 'The host pours for both of you now, every turn.', ways: ['toast', 'hunger'] },
    { id: 'stage', name: 'The Stage', art: 'The Blackout', fall: 'Every lamp goes out.', line: 'Win with a move to light its lamp. Light all three and the act ends. Lose, and the last lamp goes out.', goal: 'Light all three lamps again in the second act. The curtain kills it.', turn: 'Second act. With two lamps lit, every hit deals 2 more, yours and its.', ways: ['curtain', 'walkout'] }
  ];
  var byId = {}, IDS = [];
  LIST.forEach(function (x) { byId[x.id] = x; IDS.push(x.id); });

  var ORDERS = ['SGF', 'SFG', 'GSF', 'GFS', 'FSG', 'FGS'];

  function isMove(m) { return m === 'S' || m === 'G' || m === 'F'; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function has(a, m) { return a.indexOf(m) >= 0; }
  function top(p) { return p.S >= p.G && p.S >= p.F ? 'S' : (p.G >= p.F ? 'G' : 'F'); }

  // The Rival's health in this room, from the health of the slot.
  function hpOf(id, slotHp) { return Math.max(2, Math.round(slotHp * (TUNE[id] ? TUNE[id].hp : 1))); }

  // hp: the Rival's health in this room (hpOf). brain: read once, for the first ghost's habit table. seed: any whole number;
  // it picks what differs from fight to fight (how greedy the wind makes it).
  function make(id, hp, brain, seed) {
    if (!byId[id]) return null;
    var t = { id: id, turned: false, way: null, hp: hp, full: hp }, ask, last;
    t.rest = ART.first; t.pick = Math.abs(Math.floor(seed || 0)) % 3;               // rest: exchanges until it gathers. pick: which move it asks for when you used them all alike
    if (id === 'nave') { t.d = t.d0 = Math.max(4, Math.round(hp * TUNE.nave.paces)); t.max = t.d0 + TUNE.nave.behind; t.run = 0; }        // run: Strikes won in a row
    if (id === 'vespers') { t.count = 0; t.beat = -1; t.ear = 0; }        // ear: quiet turns won since the last bell
    if (id === 'leak') { t.last = null; t.stirred = false; t.meek = t.row = 0; }
    if (id === 'draught') { t.wind = null; t.pot = 0; t.urge = Math.abs(Math.floor(seed || 0)) % TUNE.draught.urge.length; t.wary = { p: 0, r: 0 }; }   // wary: its urge failed last time, while p or r held the wind
    if (id === 'wake') {
      ask = function (last) { return brain ? top(brain.predict({ last: last }, MOVES)) : (last === 'W' ? 'S' : last === 'L' ? 'G' : 'F'); }; last = Math.abs(Math.floor(seed || 0)) % 6;
      t.ghost = 0; t.known = 0; t.laid = []; t.hit = t.soft = false; t.trust = t.kept = 0; t.told = null;      // laid: which ghosts died trusting you; told: at which trust you last broke faith. They talk to each other
      t.after = { W: ask('W'), L: ask('L'), C: ask('C') };
      if (last > 2 || (t.after.W === t.after.L && t.after.L === t.after.C)) { ask = ORDERS[last]; t.after = { W: ask[0], L: ask[1], C: ask[2] }; }   // half the time a stranger's habits, so it is not always the same first ghost
    }
    if (id === 'moon') { t.eyes = 0; t.bet = null; t.wary = 0; t.seen = false; t.wait = 0; t.off = false; }      // off: you cannot make the move it bets on, so there is no bet
    if (id === 'kiln') { t.p = warm(); t.r = warm(); }                      // the heat of each move, on both sides
    if (id === 'feast') t.cup = { p: 0, r: 0 };
    if (id === 'stage') t.lamps = [];                                        // the moves you have won with in this act, in order
    return t;
  }

  function warm() { var h = TUNE.kiln.start; return { S: h, G: h, F: h }; }

  // A stored trial this build can play?
  function sane(t) {
    if (!t || typeof t !== 'object' || !byId[t.id] || !(t.full > 0)) return false;
    if (t.id === 'nave') return t.d >= 0 && t.d0 > 0 && t.run >= 0;
    if (t.id === 'vespers') return t.count >= 0 && typeof t.ear === 'number';
    if (t.id === 'draught') return t.pot >= 0 && TUNE.draught.urge[t.urge] > 0 && !!t.wary && typeof t.wary === 'object';
    if (t.id === 'wake') return t.known >= 0 && t.kept >= 0 && !!TUNE.wake.word[t.trust] && Array.isArray(t.laid) && t.ghost >= 0 && t.ghost < TUNE.wake.ghosts && !!t.after;
    if (t.id === 'leak') return typeof t.meek === 'number' && t.row >= 0;
    if (t.id === 'moon') return t.eyes >= 0 && t.eyes <= 3 && t.wait >= 0;
    if (t.id === 'kiln') return hot(t.p) && hot(t.r);
    if (t.id === 'feast') return !!t.cup && t.cup.p >= 0 && t.cup.r >= 0;
    if (t.id === 'stage') return Array.isArray(t.lamps) && t.lamps.length < 3 && t.lamps.every(isMove);
    return true;
  }

  function hot(h) { return !!h && MOVES.every(function (m) { return h[m] >= 0 && h[m] <= TUNE.kiln.top; }); }
  // The cups are full enough: whoever loses this exchange drinks theirs (public).
  function toastDue(duel) { var t = duel.trial; return !!t && t.id === 'feast' && t.cup.p + t.cup.r >= TUNE.feast.brim; }

  // -- the heavy blow. t.art = { locks: moves you have to win with, open: those you have, left: exchanges until it falls }. All of it is public.
  // It asks for the moves you use least in this fight, so a habit is what makes it hard.
  function gather(duel, ev) {
    var t = duel.trial, a = t.turned ? 1 : 0, n = { S: 0, G: 0, F: 0 }, o;
    if (t.art || t.rest === undefined || t.rest > 0 || t.lesson || duel.over || flurryDue(duel) || hides(duel)) return;
    duel.p.moves.forEach(function (m) { n[m]++; });
    o = [0, 1, 2].map(function (i) { return MOVES[(i + t.pick) % 3]; }).sort(function (x, y) { return n[x] - n[y]; });
    t.art = { locks: o.slice(0, ART.locks[a]), open: [], left: ART.wind[a], hit: Math.max(2, ART.hit[clamp(duel.n, 1, 6) - 1] + (a ? ART.turned : 0) - (ART.soft[t.id] || 0)) };
    t.pick = (t.pick + 1) % 3;
    ev.push({ t: 'gather', side: 'r', n: t.art.left });
  }
  // What it would deal now: each lock you broke takes an equal share of it away.
  function weight(art) { return Math.ceil(art.hit * (art.locks.length - art.open.length) / art.locks.length); }
  function worth(t) { return (t.art ? (weight(t.art) + 1) * Math.pow(ART.fear, t.art.left - 1) : 0) - ART.value * (t.owed || 0); }
  // Inside an exchange, after its blows: does it break, does it fall? hurt(n) takes health from the player and says whether that killed.
  function strike(duel, res, hurt) {
    var t = duel.trial, a = t.art, ev = res.events, n;
    if (!a || duel.over) return;
    var key = res.winner !== 'p' ? null : t.id === 'wake' && t.hit
      ? a.locks.filter(function (m) { return !has(a.open, m); })[0] : res.pm;                // a broken trust fits any lock
    if (key && has(a.locks, key) && !has(a.open, key)) {
      a.open.push(key); res.lock = a.locks.length - a.open.length;
      if (!res.lock) { t.art = null; t.rest = ART.rest; t.stag = true; res.broken = true; ev.push({ t: 'artbreak', side: 'r', n: ART.stagger }); return; }
      ev.push({ t: 'lock', side: 'r', move: key, n: res.lock });
    }
    if (t.beat >= 0 && t.beat < 2) return;                                    // the bell counts as one exchange
    if (t.id === 'wake' && res.clash && t.live === res.pm && !res.lock) { res.held = true; return; }                  // your dead wait while you keep faith
    a.left--;
    if (a.left > 0) return;
    if (t.fresh || (!t.turned && t.id !== 'wake' && duel.r.hp * 2 <= duel.r.maxHp)) { a.left = 1; return; }       // the room turns first, and that ends it
    n = weight(a); t.art = null; t.rest = ART.rest;
    if (res.winner === 'p' || duel.n < 2) n = Math.min(n, duel.p.hp - 1);           // it never kills you in an exchange you won, nor in the first fight
    res.fell = n; t.fell = true;
    ev.push({ t: 'artfall', side: 'p', n: n });
    if (n > 0) hurt(n);
  }
  // What it leaves behind in the room.
  function fell(duel, res) {
    var t = duel.trial;
    if (t.id === 'nave') { t.d = Math.min(t.max, t.d + 3); t.run = 0; }
    if (t.id === 'vespers') { t.count = every(t) - 1; t.ear = 0; }
    if (t.id === 'leak') duel.tension = Math.max(duel.tension, 2);
    if (t.id === 'draught') { t.pot = Math.min(TUNE.draught.cap, (t.wind === 'r' ? t.pot : 0) + 3); t.wind = 'r'; }
    if (t.id === 'wake') t.trust = t.kept = 0;
    if (t.id === 'moon') { t.eyes = Math.max(t.eyes, 2); t.bet = res.pm; t.seen = true; t.off = !has(R.Combat.legal(duel, 'p'), t.bet); }
    if (t.id === 'kiln') t.r = { S: TUNE.kiln.top, G: TUNE.kiln.top, F: TUNE.kiln.top };
    if (t.id === 'feast') t.cup.p = Math.min(TUNE.feast.cap, t.cup.p + 3);
    if (t.id === 'stage') t.lamps = [];
  }

  function every(t) { var T = TUNE[t.id]; return t.turned ? T.turned : T.every; }
  function flurryDue(duel) { var t = duel.trial; return !!t && t.id === 'vespers' && t.count >= every(t) - 1; }
  // The wind is strong enough to hide its stance (public).
  function bigWind(duel) { var t = duel.trial; return !!t && t.id === 'draught' && !!t.wind && t.pot >= TUNE.draught.big; }
  // What the wind makes it want: holding it, to Strike; facing it, to Guard. After that failed, to Feint (public).
  function urge(duel) {
    var t = duel.trial, m = !bigWind(duel) ? null : t.wary[t.wind] || (t.same || 0) % 4 === 3 ? 'F' : t.wind === 'r' ? 'S' : 'G', l = m && R.Combat.legal(duel, 'r');
    return m && !has(l, m) ? (has(l, 'S') ? 'S' : l[0]) : m;                  // never a move it cannot make
  }
  // It has lost twice running and shows nothing for a turn (public). Not in the first lesson fight nor to the wake's ghosts, and the bell comes first.
  function cracks(duel) { return duel.trial.id !== 'wake'; }
  function cornered(duel) { var t = duel.trial; return !!t && !t.calm && t.id !== 'wake' && (t.wins || 0) >= CORNER.at && !flurryDue(duel); }
  // The first turn of it is the one that hides its stance. It stays cornered, and hits as hard, until it lands one or the blades clash.
  function hides(duel) { return cornered(duel) && duel.trial.id !== 'leak' && duel.trial.wins === CORNER.at; }
  // The bet the eyes hold you to, or null: a move you cannot make is no bet.
  function betOf(t) { return t.off ? null : t.bet; }

  // The pillars of the nave you have driven it past (public).
  function pillars(t) { var n = TUNE.nave.pillars; return clamp(Math.floor((n + 1) * (t.d0 - t.d) / t.d0), 0, n); }
  // How often a ghost keeps its word, breaks it or doubts you (public): by its trust, and by what the dead have told each other.
  function oath(t) {
    var W = TUNE.wake, a = W.word[t.trust], x = t.told === t.trust ? W.wary : 0, k = Math.min(W.most, Math.max(0, t.kept - 1)) * W.tired;
    return { keep: a[0], lie: a[1] + k - x, doubt: a[2] + x - k };
  }

  // The word the ghost in front of you gives (public), or null. Only moves both of you can make.
  function habit(duel, brain) {
    var t = duel.trial, m = null, lp = R.Combat.legal(duel, 'p'), legal = R.Combat.legal(duel, 'r').filter(function (x) { return has(lp, x); }), pm = duel.p.moves, rr = duel.r.results, last;
    if (!t || t.id !== 'wake') return null;
    if (t.ghost === 2) m = pm.length ? pm[pm.length - 1] : null;
    else if (t.ghost === 0) { last = rr.length ? rr[rr.length - 1] : null; m = t.after[last || 'C']; }
    else if (brain) m = top(brain.predict(R.Combat.ctx(duel, 'r'), legal));
    function open(x) { return has(legal, x) && has(lp, LOSES_TO[x]); }                       // you can keep it, and you can break it
    return m && !open(m) ? legal.filter(open)[0] || null : m;
  }

  // ---------------------------------------------------------------- the seal

  function lie(rng, not, legal) {
    var o = legal.filter(function (m) { return m !== not; });
    return o.length ? rng.pick(o) : not;
  }
  function blind(brain, q, nerve) {
    var c = {}, k;
    for (k in q) c[k] = q[k];
    c.noTell = true;
    if (nerve !== undefined) c.exploit = q.exploit * nerve;
    var s = brain.commit(c);
    // Its guard is broken and Strike looks safest to it: often enough it does the other thing, so there is no free answer.
    if (q.legalR.length === 2 && s.move === 'S' && has(q.legalR, 'F') && q.rng.next() < BROKEN) s.move = 'F';
    return s;
  }
  // A stance and a move, as brain.commit makes them; without a guard by the rule above.
  function stand(brain, q, duel) {
    if (hides(duel)) {
      var r = blind(brain, q), m = LOSES_TO[duel.p.moves[duel.p.moves.length - 1]];
      if (q.rng.next() < REVENGE && has(q.legalR, m)) r.move = m;
      r.tell = null;
      return r;
    }
    if (q.legalR.length !== 2) return brain.commit(q);
    var s = blind(brain, q);
    s.honest = q.rng.next() < brain.honesty(q.honestyBase);
    s.tell = s.honest ? s.move : lie(q.rng, s.move, q.legalR);
    return s;
  }

  // q: as for brain.commit. The result is a brain seal plus, by room:
  //   tell null            nothing is shown
  //   flurry, tells        vespers on the bell: the order of three, and what is shown of it. Having heard one blow you know its
  //                        second for certain and lose sight of the third; having heard two, the first is likely as well
  //   mirror               leak: the reflection's stance (tell is the body's)
  //   habit                wake: the announced move (it is also the tell)
  function seal(duel, brain, q) { return R.Pages && !q.force ? R.Pages.seal(duel, sealRoom(duel, brain, q), q.rng) : sealRoom(duel, brain, q); }      // a page about you may change its mind (pages.js)
  function sealRoom(duel, brain, q) {
    var t = duel.trial, s, m, h, T, rng = q.rng, L = q.legalR;
    if (!t || q.force) return brain.commit(q);
    if (t.true > 1) q.honestyBase -= BAIT * (t.true - 1);
    if (t.turned && t.id !== 'leak' && t.id !== 'wake') q.honestyBase -= COOL;
    if (t.id === 'nave') q.honestyBase -= TUNE.nave.bluff * t.run;                       // the further it is driven, the more it lies
    q.honestyBase = Math.max(0.35, q.honestyBase);
    if (flurryDue(duel)) return sealFlurry(duel, brain, q);
    if (t.id === 'leak') {
      T = TUNE.leak;
      s = blind(brain, q);
      h = keepOf(t, brain.honesty(q.honestyBase));
      var truth = t.last === null || t.stirred ? (rng.next() < 0.5 ? 'b' : 'm') : (rng.next() < h ? t.last : (t.last === 'b' ? 'm' : 'b'));
      m = rng.next() < T.strong + T.meek * t.meek - (t.stirred ? T.deepens : 0) ? BEATS[s.move] : LOSES_TO[s.move];       // the lie: the move the truth beats, or the one that beats it
      if (!has(L, m)) m = lie(rng, s.move, L);
      s.tell = truth === 'b' ? s.move : m; s.mirror = truth === 'b' ? m : s.move;
      s.truth = truth;
      s.honest = s.tell === s.move;
      return s;
    }
    if (t.id === 'wake') {
      m = habit(duel, brain);
      if (!m) return stand(brain, q, duel);
      s = blind(brain, q); T = oath(t); h = rng.next();
      h = h < T.keep ? m : h < T.keep + T.lie ? LOSES_TO[m] : BEATS[m];
      s.move = has(L, h) ? h : m;
      s.tell = s.habit = m;
      s.honest = s.move === m;
      return s;
    }
    if (t.id === 'moon') {
      s = blind(brain, q, TUNE.moon.nerve);
      m = betOf(t);
      if (m && rng.next() < (t.turned && t.eyes === 1 ? TUNE.moon.eclipse : TUNE.moon.k[t.eyes]) && has(L, LOSES_TO[m])) {
        s.move = LOSES_TO[m]; s.top = m; s.mode = 'bet';
        if (t.eyes >= 2 && rng.next() < TUNE.moon.deep[t.wary] && has(L, m)) s.move = m;   // it expects the break
      }
      if (t.eyes > (t.turned ? 1 : 0) || hides(duel)) s.tell = null;
      else { s.honest = rng.next() < brain.honesty(q.honestyBase); s.tell = s.honest ? s.move : lie(rng, s.move, L); }     // eyes shut, or only the eclipse's own eye open: it has to stand somehow
      return s;
    }
    if (bigWind(duel)) {                         // no stance in a strong wind, but a want
      s = blind(brain, q, TUNE.draught.hold);
      m = urge(duel);
      if (has(L, m) && rng.next() < TUNE.draught.urge[t.urge] - TUNE.draught.slack * (t.pot - TUNE.draught.big)) { s.move = m; s.mode = 'urge'; }
      s.tell = null;
      return s;
    }
    if (t.id === 'kiln' || t.id === 'stage' || t.id === 'feast') q.exploit *= TUNE[t.id].nerve;      // what lies on the table already tells both of you a lot
    return stand(brain, q, duel);
  }
  // The stance a trusting player goes by (public): the one it shows; of two, the one likelier to be true, if there is one.
  function believed(duel, sealed) {
    var t = duel.trial, m;
    if (!t || t.id !== 'leak') return sealed.tell || null;
    if (t.last === null || t.stirred) return null;
    m = t.turned ? (t.last === 'b' ? 'm' : 'b') : t.last;
    return (m === 'b' ? sealed.tell : sealed.mirror) || null;
  }
  // Chance that whichever told the truth last time tells it again.
  function keepOf(t, honesty) {
    if (t.stirred) return 0.5;
    var k = clamp(honesty, TUNE.leak.keep[0], TUNE.leak.keep[1]);
    return t.turned ? 1 - k : k;
  }

  // -- vespers: both sides order S, G and F. Six orders each, solved as one small game.
  function sealFlurry(duel, brain, q) {
    var V = flurryPayoff(duel), eq = solve6(V), rng = q.rng, i, j, w = [], x, best = -1e9, k;
    var p1 = brain.predict(q.ctx, MOVES), belief = [], sum = 0;
    for (j = 0; j < 6; j++) { x = p1[ORDERS[j][0]] * p1[ORDERS[j][1]] / Math.max(0.05, 1 - p1[ORDERS[j][0]]); belief.push(x); sum += x; }
    for (j = 0; j < 6; j++) belief[j] = 0.6 * belief[j] / sum + 0.4 / 6;
    if (rng.next() < q.exploit) {
      for (i = 0; i < 6; i++) { x = 0; for (j = 0; j < 6; j++) x += belief[j] * V[i][j]; w.push(x); if (x > best) best = x; }
      for (i = 0; i < 6; i++) w[i] = (eq[i] + 0.04) * Math.exp((w[i] - best) / 1.2);
      k = pick(w, rng);
    } else k = pick(eq, rng);
    var order = ORDERS[k].split(''), h = brain.honesty(q.honestyBase), a = rng.next() < h, c = rng.next() < h;
    var t0 = a ? order[0] : lie(rng, order[0], MOVES), t2 = c ? order[2] : lie(rng, order[2], MOVES), ear = duel.trial.ear;
    if (ear > 1) { a = rng.next() < TUNE.vespers.sure; t0 = a ? order[0] : lie(rng, order[0], MOVES); }
    return { move: order[0], tell: t0, honest: a, pred: { S: p1.S, G: p1.G, F: p1.F }, top: top(p1), confidence: 0, mode: 'flurry',
             flurry: order, tells: [t0, ear ? order[1] : null, null], heard: ear };
  }
  function pick(w, rng) { return rng.weighted(w.map(function (x) { return Math.max(0, x); })); }
  function flurryPayoff(duel) {
    var V = [], i, j, c, a, b;
    for (i = 0; i < 6; i++) {
      V.push([]);
      for (j = 0; j < 6; j++) {
        c = R.Combat.clone(duel); c.pendingEvents = [];
        a = c.p.hp; b = c.r.hp;
        flurry(c, ORDERS[j].split(''), { flurry: ORDERS[i].split('') });
        V[i].push((a - Math.max(0, c.p.hp)) - (b - Math.max(0, c.r.hp)) + (c.over === 'r' ? 8 : c.over === 'p' ? -8 : 0));
      }
    }
    return V;                                    // to the Rival: [its order][the player's]
  }
  function solve6(V) {                           // regret matching: the row player's average strategy
    var rr = [0, 0, 0, 0, 0, 0], rc = [0, 0, 0, 0, 0, 0], sr = [0, 0, 0, 0, 0, 0], n, i, j, pr, pc, ur, uc, vr;
    function mix(r) { var s = 0, o = [], k; for (k = 0; k < 6; k++) s += Math.max(0, r[k]); for (k = 0; k < 6; k++) o.push(s > 0 ? Math.max(0, r[k]) / s : 1 / 6); return o; }
    for (n = 0; n < 160; n++) {
      pr = mix(rr); pc = mix(rc); ur = []; uc = []; vr = 0;
      for (i = 0; i < 6; i++) { ur.push(0); for (j = 0; j < 6; j++) ur[i] += V[i][j] * pc[j]; vr += pr[i] * ur[i]; }
      for (j = 0; j < 6; j++) { uc.push(0); for (i = 0; i < 6; i++) uc[j] -= V[i][j] * pr[i]; }
      for (i = 0; i < 6; i++) { rr[i] = Math.max(0, rr[i] + ur[i] - vr); rc[i] = Math.max(0, rc[i] + uc[i] + vr); sr[i] += pr[i]; }
    }
    for (i = 0; i < 6; i++) sr[i] /= 160;
    return sr;
  }

  // Resolve a whole flurry. order: the player's three moves. Returns one result per blow; it stops at a death.
  // The bell mends guards and lifts seals: all three moves belong to both sides (hence unchecked).
  function flurry(duel, order, sealed) {
    var out = [], i, r;
    for (i = 0; i < 3 && !duel.over; i++) {
      duel.trial.beat = i;
      r = R.Combat.resolve(duel, order[i], sealed.flurry[i], { unchecked: true });
      r.beat = i;
      out.push(r);
    }
    duel.trial.beat = -1;
    duel.trial.count = 0;
    duel.trial.ear = 0;
    return out;
  }
  function validOrder(o) { return Array.isArray(o) && o.length === 3 && ORDERS.indexOf(o.join('')) >= 0; }

  // ---------------------------------------------------------------- inside the resolve

  // Damage added to a decisive exchange (after boons and tension). w: the winner's side. T: tension spent.
  function bonus(duel, w, wm, lm, T) {
    var t = duel.trial, n = 0, pm = w === 'p' ? wm : lm, bet, M, won, owed = w === 'p' ? t.owed || 0 : 0;
    t.sig = false; t.own = false;                  // own: this very blow is the room's own way to kill, so nothing keeps it standing
    if (t.id === 'kiln') { n = TUNE.kiln.pay[w][t[w][wm]]; t.own = w === 'p' && t.p[wm] >= TUNE.kiln.top; }
    if (t.id === 'feast') { n = toastDue(duel) ? t.cup[w === 'p' ? 'r' : 'p'] : -TUNE.feast.quick; }
    if (t.id === 'stage' && t.turned && t.lamps.length > 1) n = TUNE.stage.heat;
    if (t.id === 'vespers') t.own = w === 'p' && t.beat >= 0;
    if (t.id === 'draught') t.own = w === 'p' && t.wind === 'p' && wm === 'S' && t.pot >= TUNE.draught.big;
    if (t.id === 'moon') t.own = w === 'p' && !!betOf(t) && wm !== betOf(t) && t.eyes >= 2;
    if (t.id === 'nave') n = w === 'p' ? TUNE.nave.cut[wm] + pillars(t) : Math.min(TUNE.nave.hurt, t.run);
    if (t.id === 'leak') n = TUNE.leak.tide * T + (w === 'r' ? TUNE.leak.twice : 0);
    if (t.id === 'vespers' && t.beat >= 0) {
      won = duel[w].results;
      n = -TUNE.vespers.quick + (t.beat === 2 && won[won.length - 1] === 'W' && won[won.length - 2] === 'W' ? TUNE.vespers.sweep : 0);
    }
    if (t.id === 'draught' && t.wind === w && wm === 'S') n = t.pot;
    if (t.id === 'wake' && t.live) {
      if (w === 'p' && lm === t.live) { n = TUNE.wake.trust * t.trust; t.hit = t.trust > 0; t.told = t.trust; }
      t.soft = w === 'p' && wm === t.live;
      if (t.soft) n = -TUNE.wake.gentle;                             // it expected a betrayal and you copied it: that earns trust, not blood
      if (w === 'r') n = TUNE.wake.hurt + (lm === t.live ? TUNE.wake.betrayed * t.trust : 0);
    }
    bet = t.id === 'moon' ? betOf(t) : null;
    if (bet) {
      M = TUNE.moon;
      if (w === 'p' && pm !== bet) n = M.pay[t.eyes];
      if (w === 'r' && pm === bet) n = M.curse[t.eyes];
    }
    if (w === 'p' && lm === 'G' && t.raw && t.raw.r && !(t.beat >= 0)) n += CRACK;
    if (owed) t.owed = 0;
    if (t.beat === undefined || t.beat < 0) if (cornered(duel)) n += w === 'r' ? CORNER.hit : CORNER.take;
    return n + owed;
  }

  // The Rival is at 0: does it stay up? A plain blow cannot end a fight before its room has turned; the room's own way can, except
  // in the leak and at the feast, where the turn is the sight you came for.
  // In the wake the next ghost rises.
  // Called by the lethal step. The counters stay: they are once per duel.
  function rise(duel, ev) {
    var t = duel.trial;
    if (t.id !== 'wake' && !t.turned && !t.own && !t.sig) {
      t.spare = (t.spare || 0) + Math.max(0, 1 - duel.r.hp);                   // what the blow had left
      duel.r.hp = 1; duel.r.status.bleed = 0; t.fresh = true;
      ev.push({ t: 'hold', side: 'r' });
      return true;
    }
    if (t.id === 'wake' && t.soft) {                                // a copy earns trust: it never kills
      duel.r.hp = 1; duel.r.status.bleed = 0;
      ev.push({ t: 'hold', side: 'r' });
      return true;
    }
    if (t.id !== 'wake' || t.ghost >= TUNE.wake.ghosts - 1) return false;
    t.ghost++;
    t.laid.push(!!t.hit);
    if (t.hit) t.known++;
    t.trust = 0; t.fresh = true;                                    // fresh: what the killing blow leaves behind does not follow to the next
    duel.r.hp = duel.r.maxHp;
    duel.r.status.bleed = 0; duel.r.status.fortify = 0; duel.r.status.focus = 0;
    ev.push({ t: 'rise', side: 'r', n: t.ghost });
    if (t.ghost === 2) { t.turned = true; ev.push({ t: 'turned', id: t.id }); }
    return true;
  }

  // After an exchange. Runs on clones too (payoff). res gains push (paces), charge (Strikes in it), pot (wind spent),
  // paid (bonus the player earned), broke, doubted and trusted (wake).
  function after(duel, res) {
    var t = duel.trial, ev = res.events, w = res.winner, T, n, sig = false, held;
    if (t.id === 'nave') {
      T = TUNE.nave; held = pillars(t);
      if (res.pm === 'S') t.used = true;
      if (w === 'p') {
        n = (res.pm === 'S' ? T.drive[Math.min(T.drive.length - 1, t.run)] : 0) + (t.turned ? T.turned : 0);
        n = Math.min(n, t.d - (t.turned ? 0 : 1));                         // the doors are shut until it turns
        t.d -= n;
        if (res.pm === 'S') t.run = Math.min(T.drive.length, t.run + 1);
        else t.run = 0;
        res.push = n;
        if (n > 0) ev.push({ t: 'push', side: 'r', n: n, left: t.d });
        if (duel.over === 'p' && t.turned && res.pm === 'S') { t.d = 0; ev.push({ t: 'ringout' }); }       // the doors are open: a Strike that kills throws it all the way
        if (t.d <= 0 && duel.over !== 'r') { sig = true; if (!duel.over) { duel.over = 'p'; ev.push({ t: 'ringout' }); } }
      } else if (w) {
        n = Math.min(t.max, t.d + T.back) - t.d;
        res.undone = t.run;
        t.run = 0; t.d += n; res.push = -n;
        if (n > 0) ev.push({ t: 'push', side: 'p', n: n, left: t.d });
      }
      res.charge = t.run;
      n = pillars(t); if (n !== held && !duel.over) ev.push({ t: 'pillar', n: n, from: held });
    }
    if (t.id === 'vespers') { sig = t.beat >= 0; if (t.beat < 0) { t.count++; if (w === 'p' && t.ear < 2) { t.ear++; ev.push({ t: 'heard', n: t.ear }); } } }
    if (t.id === 'leak') {
      if (res.clash) t.used = true;
      sig = w === 'p' && res.tensionBefore >= TUNE.leak.deep;
      t.stirred = res.clash;
      if (res.clash && !duel.over) {
        n = TUNE.leak.breath + TUNE.leak.dearer * t.row;
        duel.p.hp -= n; duel.tally.lostP += n; res.dmgP += n;
        ev.push({ t: 'dmg', side: 'p', n: n, by: 'breath' });
        if (duel.p.hp <= 0) { duel.p.hp = 0; duel.over = 'r'; res.over = 'r'; }
      }
      t.row = res.clash ? t.row + 1 : 0;
      if (t.now !== undefined) { t.last = t.now; delete t.now; }
      if (t.safe !== undefined) { t.meek = clamp(t.meek + (res.pm === t.safe ? 1 : -1), -TUNE.leak.most, TUNE.leak.most); delete t.safe; }
    }
    if (t.id === 'draught') {
      T = TUNE.draught; held = t.wind; n = t.pot; res.pot = 0;
      if (held && n >= T.big) t.wary[held] = !t.wary[held] && w === 'p' && res.rm === (held === 'r' ? 'S' : 'G') ? 1 : 0;
      if (w && held === w && (w === 'p' ? res.pm : res.rm) === 'S') { res.pot = n; t.pot = 0; if (w === 'p' && n > 1) t.used = true; }
      else t.pot = Math.min(T.cap, n + (t.turned ? T.turned : T.grow));
      sig = w === 'p' && res.pot >= T.big;
      t.same = w && held === w ? (t.same || 0) + 1 : 0;
      if (w && held !== w) { t.wind = w; res.took = true; ev.push({ t: 'wind', side: w }); }
    }
    if (t.id === 'wake') {
      T = TUNE.wake; held = !!t.live && res.pm === LOSES_TO[t.live];                     // you broke faith
      n = held && w === 'p' && t.trust > 0;
      sig = !t.fresh && t.known + (n ? 1 : 0) >= T.need;
      if (n || t.hit) t.used = true;
      if (t.live) { res.broke = res.rm === LOSES_TO[t.live]; res.doubted = res.rm === BEATS[t.live]; }
      if (!t.fresh) {
        res.trusted = n ? t.trust : 0;
        if (held) t.told = t.trust;
        if (w !== 'r' && t.live && res.pm === t.live) { if (t.trust < T.most) { t.trust++; ev.push({ t: 'trust', n: t.trust }); } }
        else if (t.live) t.trust = held ? 0 : w === 'r' ? Math.max(0, t.trust - 1) : t.trust;       // a lie costs one trust. Breaking faith costs it all
      }
      t.kept = t.live && res.pm === t.live ? t.kept + 1 : 0;
      if (res.clash) duel.tension = res.tensionBefore;                                   // in here a clash builds trust and nothing else
      t.live = null; t.hit = t.soft = false;
    }
    if (t.id === 'moon') {
      n = t.eyes; held = betOf(t);
      if (t.off) t.bet = res.pm;                 // it could not hold you to anything: nothing opens, nothing shuts, and it bets on this move next
      else if (held && res.pm === held) t.eyes = Math.min(3, t.eyes + 1);
      else if (held && !w && n >= 2) { /* a clash breaks nothing: it keeps looking */ }
      else {
        if (held && w === 'p' && TUNE.moon.pay[n] > 0) { sig = n >= 2; res.paid = TUNE.moon.pay[n]; if (sig) t.wary = res.rm === held ? 0 : 1; ev.push({ t: 'betrayed', n: res.paid }); }
        t.eyes = t.turned ? 1 : 0; t.bet = res.pm;
      }
      if (t.eyes > 0) t.seen = t.used = true;
      if (res.clash && t.turned && !res.rupture && !t.fresh) {                     // under the eclipse nobody may stall: a clash burns both, and never kills
        if (duel.p.hp > 1) { duel.p.hp--; duel.tally.lostP++; res.dmgP++; ev.push({ t: 'dmg', side: 'p', n: 1, by: 'burn' }); }
        if (duel.r.hp > 1) { duel.r.hp--; duel.tally.lostR++; res.dmgR++; ev.push({ t: 'dmg', side: 'r', n: 1, by: 'burn' }); }
      }
      if (t.eyes !== n) ev.push({ t: 'eyes', n: t.eyes, from: n });
      t.off = !has(R.Combat.legal(duel, 'p'), t.bet);
    }
    if (t.id === 'kiln') {
      T = TUNE.kiln;
      res.heat = w ? t[w][w === 'p' ? res.pm : res.rm] : 0;
      sig = w === 'p' && res.heat >= T.top;
      if (sig) t.used = true;
      cool(t.p, res.pm, t.turned ? T.turned : T.rest); cool(t.r, res.rm, t.turned ? T.turned : T.rest);
    }
    if (t.id === 'feast') {
      T = TUNE.feast; res.toast = held = t.cup.p + t.cup.r >= T.brim;          // read before anything is poured
      if (!w) { n = t.cup.p; t.cup.p = t.cup.r; t.cup.r = n; if (n !== t.cup.p) { res.swapped = true; t.used = true; ev.push({ t: 'swap' }); } }
      else if (held) { n = w === 'p' ? 'r' : 'p'; res.drank = t.cup[n]; t.cup[n] = 0; sig = w === 'p' && res.drank >= T.deep; if (sig) t.used = true; ev.push({ t: 'drink', side: n, n: res.drank }); }
      else { n = w === 'p' ? 'r' : 'p'; t.cup[n] = Math.min(T.cap, t.cup[n] + T.pour); ev.push({ t: 'pour', side: n, n: T.pour }); }
      if (t.turned) { t.cup.p = Math.min(T.cap, t.cup.p + T.turned); t.cup.r = Math.min(T.cap, t.cup.r + T.turned); }
    }
    if (t.id === 'stage') {
      if (w === 'p' && !has(t.lamps, res.pm)) {
        if (t.lamps.length) t.used = true; t.lamps.push(res.pm); res.lamp = t.lamps.length; ev.push({ t: 'lamp', move: res.pm, n: res.lamp });
        if (res.lamp === 3) {
          t.lamps = []; res.act = t.turned ? 2 : 1; t.used = true;
          if (t.turned) { sig = true; if (!duel.over) { duel.over = 'p'; ev.push({ t: 'ringout' }); } }
          else if (!t.lesson) t.cue = true;                                       // the act is over: the room turns
        }
      } else if (w === 'r' && t.lamps.length) { res.dark = 1; t.lamps = t.lamps.slice(0, -1); ev.push({ t: 'dark', n: res.dark }); }
    }
    if (t.fell && !duel.over) fell(duel, res);
    delete t.fell;
    if (t.stag) { t.owed = Math.min(OWED, (t.owed || 0) + ART.stagger); delete t.stag; }
    if (!(t.beat >= 0 && t.beat < 2) && !t.art && t.rest > 0) t.rest--;
    n = t.beat >= 0;                                                // the bell: no corner, and it mends guards
    if (res.clash && res.pm === 'S' && !n && t.raw && !duel.over) ['p', 'r'].forEach(function (x) {
      var o = x === 'p' ? 'r' : 'p', c = Math.min(LUNGE, duel[o].hp - 1);
      if (!t.raw[x] || t.raw[o] || c <= 0) return;
      duel[o].hp -= c; duel.tally[o === 'p' ? 'lostP' : 'lostR'] += c; res[o === 'p' ? 'dmgP' : 'dmgR'] += c;
      ev.push({ t: 'dmg', side: o, n: c, by: 'lunge' });
    });
    res.cornered = !n && cornered(duel);
    t.wins = n || w !== 'p' || t.fresh ? 0 : (t.wins || 0) + 1;
    if (res.cornered && w === 'p') ev.push({ t: 'held' });
    t.raw = null;
    t.fresh = false; t.own = false;
    t.sig = sig;                                                   // a wound this blow left behind ends it the same way
    n = duel.r.counters;                                           // one you spared: beaten with Guard often enough, it yields (R.Karma)
    if (w === 'p' && res.pm === 'G' && n.yield > 0 && duel.over !== 'r') {
      if (n.yield > 1 || t.turned) n.yield--;                      // not before the room has turned: the last one has to be won after it
      ev.push({ t: 'yield', n: n.yield, early: !t.turned && n.yield === 1 });
      if (!n.yield) { res.yielded = true; if (!duel.over) duel.over = 'p'; }
    }
    settle(duel, ev, sig);
    if (res.yielded) t.way = 'yield';
  }
  // The move just made is quenched; the two left alone heat up.
  function cool(h, m, n) { MOVES.forEach(function (x) { h[x] = x === m ? 0 : Math.min(TUNE.kiln.top, h[x] + n); }); }
  // The turning point and the way the fight was won.
  function settle(duel, ev, sig) {
    var t = duel.trial;
    if (duel.over === 'p') { t.way = byId[t.id].ways[sig ? 0 : 1]; return; }
    if (duel.over || t.turned || t.id === 'wake' || t.lesson) return;
    if (duel.r.hp * 2 <= duel.r.maxHp || (t.id === 'nave' && t.d * 2 <= t.d0) || t.cue) {
      if (t.id === 'moon' && !t.seen && t.wait++ < TUNE.moon.stall) return;       // it stands and waits to be looked at
      t.turned = true;
      if (t.rest !== undefined) { t.art = null; t.rest = 1; }              // what it was gathering is gone: the next one is heavier
      delete t.cue;
      if (t.id === 'moon' && t.eyes < 1) t.eyes = 1;
      if (t.count !== undefined && t.count > every(t) - 1) t.count = every(t) - 1;
      ev.push({ t: 'turned', id: t.id });
      var up = Math.ceil((Math.ceil(duel.r.maxHp * RALLY) - duel.r.hp) / 2);
      if (up > 0) { t.owed = Math.min(OWED, (t.owed || 0) + up + (t.spare || 0)); delete t.spare; duel.r.hp += up; ev.push({ t: 'rally', n: up }); }
    }
  }
  // Start of a turn (after bleed): a bleed can turn the room or end it.
  function onTurn(duel, ev) {
    var t = duel.trial;
    t.fresh = false;
    t.raw = { p: duel.p.status.guardBroken > 0, r: duel.r.status.guardBroken > 0 };
    if (t.id === 'moon' && t.bet) t.off = !has(R.Combat.legal(duel, 'p'), t.bet);
    if (duel.over || !t.wait) settle(duel, ev, !!t.sig);
    gather(duel, ev);
  }
  // The scripted first fight: the room does not turn while the lesson lasts.
  function lesson(duel, on) { if (duel.trial) { if (on) { duel.trial.lesson = duel.trial.calm = true; duel.trial.rest = 1; } else delete duel.trial.lesson; } }

  // What the board after an exchange is worth to the Rival beyond health (for the payoff). a: the trial before it.
  function value(a, duel) {
    var t = duel.trial;
    return duel.over ? 0 : ground(a, duel) + (t.turned === a.turned ? worth(t) - worth(a) : 0);
  }
  function ground(a, duel) {
    var t = duel.trial;
    if (t.id === 'nave') return TUNE.nave.value * (t.d - a.d);
    if (t.id === 'draught') return windWorth(t) - windWorth(a);
    if (t.id === 'moon') return TUNE.moon.value * (a.eyes - t.eyes);
    if (t.id === 'kiln') return TUNE.kiln.value * (sum(t.r) - sum(a.r) - sum(t.p) + sum(a.p));
    if (t.id === 'feast') return TUNE.feast.value * (t.cup.p - a.cup.p - t.cup.r + a.cup.r);
    if (t.id === 'stage') return t.turned === a.turned ? TUNE.stage.value * (a.lamps.length - t.lamps.length) : -2;
    return 0;
  }

  function sum(h) { return h.S + h.G + h.F; }
  function windWorth(t) { return t.wind ? (t.wind === 'r' ? 1 : -1) * (0.5 + TUNE.draught.value * t.pot) : 0; }

  // Tell the room what was sealed, right before the resolve (scene and sim). Nothing before the pick may call it.
  function open(duel, sealed) {
    var t = duel.trial;
    if (!t) return;
    if (sealed.tell && !sealed.mirror && !sealed.habit && !sealed.flurry) t.true = sealed.honest ? (t.true || 0) + 1 : 0;      // true stances in a row
    if (t.id === 'leak' && sealed.truth !== undefined) { t.now = sealed.truth; t.safe = BEATS[sealed.tell] === sealed.mirror ? sealed.tell : sealed.mirror; }
    if (t.id === 'wake') t.live = sealed.habit || null;
  }

  // Public picture of the room for the screen and the bots. shown: { tell, mirror, habit } as displayed.
  function view(duel) {
    var t = duel.trial, v;
    if (!t) return null;
    v = { id: t.id, turned: t.turned, flurry: flurryDue(duel), gust: bigWind(duel) };
    if (t.id === 'nave') { v.d = t.d; v.d0 = t.d0; v.max = t.max; v.pillars = pillars(t); v.run = t.run; v.next = TUNE.nave.drive[Math.min(TUNE.nave.drive.length - 1, t.run)] + (t.turned ? TUNE.nave.turned : 0); }
    if (t.count !== undefined) { v.count = t.count; v.every = every(t); }
    if (t.id === 'vespers') { v.ear = t.ear; }
    if (t.id === 'draught') { v.wind = t.wind; v.pot = t.pot; v.urge = t.urge; v.want = urge(duel); }
    if (t.id === 'leak') { v.last = t.last; v.stirred = t.stirred; v.tide = duel.tension; v.meek = t.meek; }
    if (t.id === 'wake') { v.ghost = t.ghost; v.after = t.after; v.known = t.known; v.laid = t.laid; v.trust = t.trust; v.told = t.told; v.wary = t.told === t.trust; }
    if (t.id === 'moon') { v.eyes = t.eyes; v.bet = betOf(t); v.last = t.bet; v.wary = t.wary; v.waits = t.wait > 0 && !t.turned; v.pay = v.bet ? TUNE.moon.pay[t.eyes] : 0; v.curse = v.bet ? TUNE.moon.curse[t.eyes] : 0; }
    if (t.id === 'kiln') { v.mine = { S: t.p.S, G: t.p.G, F: t.p.F }; v.its = { S: t.r.S, G: t.r.G, F: t.r.F }; v.top = TUNE.kiln.top; }
    if (t.id === 'feast') { v.cup = { p: t.cup.p, r: t.cup.r }; v.toast = toastDue(duel); v.brim = TUNE.feast.brim; }
    if (t.id === 'stage') v.lamps = t.lamps.slice();
    if (t.art) v.art = { locks: t.art.locks.slice(), open: t.art.open.slice(), left: t.art.left, hit: weight(t.art) };
    v.used = !!t.used; v.cornered = cornered(duel); v.hides = hides(duel);
    v.lunge = duel.r.status.guardBroken > 0 && !v.flurry;
    return v;
  }

  // What the insight boons can tell in this room (from R.Combat.info): nothing on the bell, and no honesty in per cent
  // where the stance is not what the room is about.
  function info(duel, inf) {
    var t = duel.trial, o = {}, k, bell;
    if (!t || !inf) return inf;
    for (k in inf) o[k] = inf[k];
    bell = flurryDue(duel);
    if (bell) o.ledger = o.coinTurn1 = false;
    if (bell || t.id === 'leak' || t.id === 'wake' || (t.id === 'moon' && t.eyes > 0) || bigWind(duel)) o.tally = false;
    return o;
  }

  R.Trials = {
    IDS: IDS, LIST: LIST, byId: byId, TUNE: TUNE, ORDERS: ORDERS,
    hpOf: hpOf, make: make, sane: sane, view: view, habit: habit, oath: oath, keepOf: keepOf,
    flurryDue: flurryDue, bigWind: bigWind, cornered: cornered, CORNER: CORNER, LUNGE: LUNGE, cracks: cracks, CRACK: CRACK, ART: ART, strike: strike, toastDue: toastDue, urge: urge, lesson: lesson, seal: seal, believed: believed, open: open, flurry: flurry, validOrder: validOrder, flurryPayoff: flurryPayoff,
    bonus: bonus, rise: rise, after: after, onTurn: onTurn, value: value, info: info
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
