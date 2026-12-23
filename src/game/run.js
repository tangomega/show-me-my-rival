// SHOW ME MY RIVAL — run structure: duel table, bonfire offers, the Rival's draft, meta, unlocks, memory.
// Pure (no DOM, no Date — `now` is passed in; randomness only from run.rngState via R.RNG).
(function (R) {
  'use strict';

  // =====================================================================================
  // BALANCE CONSTANTS — the balance pass edits this block (and may also overwrite
  // R.Run.HEAL / R.Run.PHASE2_HEAL / R.Run.PLAYER_MAX_HP / R.Run.DUELS[n].rivalHp at runtime:
  // every function reads them from R.Run at call time).
  // =====================================================================================
  var PLAYER_MAX_HP = 26;                         // one pool for the whole run: bonfires top it up, they do not refill it
  var HEAL = 6;                                   // bonfire heal
  var PHASE2_HEAL = 9;                            // duel 7: what the finisher G (catch your breath) heals between acts
  var RIVAL_HP = [6, 7, 7, 7, 7, 7, 8];           // duels 1..7 (duel 7 = act I). Duel 1 must stay >= 6: the tutorial deals 2+2 before its turn 3
  var PHASE2_HP = 8;                              // duel 7, act II (acts III and IV give their own)
  var EXPLOIT = [0.30, 0.45, 0.55, 0.62, 0.68, 0.72, 1.00];
  var PHASE2_EXPLOIT = 1.00;
  var HONESTY = [0.95, 0.90, 0.83, 0.76, 0.69, 0.62, 0.36];
  var PHASE2_HONESTY = 0.35;
  // Offer rarity weights [common, uncommon, rare] by bonfire number (1..6)
  var RARITY_WEIGHTS = [null, [70, 27, 3], [70, 27, 3], [50, 40, 10], [50, 40, 10], [35, 45, 20], [35, 45, 20]];
  var OFFER_SIZE = 3, OFFER_MAX = 4;
  var RIVAL_CANDIDATES = 3;                       // hidden candidates the Rival chooses among
  var SYNERGY = 1.5;                              // Rival pick: shares a tag with a boon it owns
  var JITTER_LO = 0.8, JITTER_HI = 1.2;
  var COUNTER_CAP = 8;                            // counter multipliers stack up to this
  var WHY_THRESHOLD = 3;                          // counter >= this sets offer.rivalWhy
  var SHARE_G = 0.40, SHARE_S = 0.40, SHARE_F = 0.35;
  var REPEAT_PCT = 45, PREDICTABLE = 55, TRUST_HI = 60, TRUST_LO = 20;
  // =====================================================================================

  // The rules a run is made under. A newer build that changes what a stored run means raises it; a build whose
  // R.Run.RULES is below a run's run.req parks that run (keeps it, never plays it). Read as R.Run.RULES at call time.
  var RULES = 1;                                  // 1: the seventh fight in four acts (SEVENTH.md), the rooms and the Forge

  var NAMES = ['The Nave', 'Vespers', 'The Leak', 'Draught', 'The Wake', 'Blood Moon', 'The Altar'];
  var VARIANTS = ['nave', 'vespers', 'leak', 'draught', 'wake', 'bloodmoon', 'altar'];
  var RARITIES = ['common', 'uncommon', 'rare'];

  function tau(e) { return Math.round((1.2 - 0.9 * e) * 100) / 100; }   // display copy of R.Brain.K.TAU_BASE - TAU_SLOPE * e

  var DUELS = [null];
  (function () {
    for (var i = 0; i < 7; i++) {
      DUELS.push({
        n: i + 1, name: NAMES[i], rivalHp: RIVAL_HP[i], exploit: EXPLOIT[i], honesty: HONESTY[i],
        tau: tau(EXPLOIT[i]), rivalBoons: i, variant: VARIANTS[i]
      });
    }
    DUELS.phase2 = {
      n: 7, name: 'The Unmasked', rivalHp: PHASE2_HP, exploit: PHASE2_EXPLOIT, honesty: PHASE2_HONESTY,
      tau: tau(PHASE2_EXPLOIT), rivalBoons: 6, variant: 'unmasked'
    };
  })();

  // ---------------------------------------------------------------- the final duel (SEVENTH.md)
  // Four acts. The face (order = unlock order: beating one once earns the next; a run draws one from those earned)
  // decides act I; acts II to IV are shared. Act I starts from the duel-7 row of DUELS, later acts from DUELS.phase2,
  // unless the act gives its own hp / exploit / honesty. The rules of an act (balance, strings, the thief, the open
  // mind) are R.Altar's. Per phase:
  //   act         1..4                        name, hp, exploit, honesty   numbers (optional)
  //   heal        what the finisher G heals on entering this phase (default PHASE2_HEAL; phases 2+ only)
  //   floor       tension floor 0..3          calls   Called Shot is live
  //   stance      'none' = it shows no stance  mimic   it picks its move the way the player would
  //   innate      [boon ids] it holds for this phase only      fortify  it starts the phase with this much
  //   copyBoons   it also holds every boon of the player's that it is able to hold
  //   who, mask, arena, witch, music   how it looks and sounds (scene)
  //   change      how the previous phase ends: 'fall' | 'cut' | 'unmask'      cards  [R.Text.rules ids] shown after
  // cards: 'law' stands for the card of this run's law (cfg() resolves it).
  var ACTS = [
    { act: 2, name: 'The Unmasked', who: 'rival2', witch: true, music: 'altar2', change: 'fall', cards: ['law'] },
    { act: 3, name: 'The Thief', hp: 6, exploit: 0.75, honesty: 0.42, who: 'rival2', witch: true, music: 'altar3', change: 'cut', cards: ['thief'] },
    { act: 4, name: 'Show Me My Rival', hp: 11, exploit: 0.50, floor: 1, who: 'mirror', music: 'altar4', change: 'unmask', cards: ['open_mind', 'embers'] }
  ];
  function face(id, name, first) {
    var ph = [first], i, k, c;
    first.act = 1;
    first.music = 'altar1';
    for (i = 0; i < ACTS.length; i++) {
      c = {};
      for (k in ACTS[i]) c[k] = Array.isArray(ACTS[i][k]) ? ACTS[i][k].slice() : ACTS[i][k];
      ph.push(c);
    }
    return { id: id, name: name, phases: ph };
  }
  var BOSSES = [
    face('unmasked', 'The Unmasked', { name: 'The Altar', cards: ['balance'] }),
    face('three_faced', 'The Three-Faced', { name: 'The Jester', honesty: 0.30, mask: 'jester', innate: ['painted_smile'], cards: ['balance', 'jester'] }),
    face('hours', 'The Hours', { name: 'Vespers', floor: 1, cards: ['balance', 'hours'] }),
    face('reflection', 'The Reflection', { name: 'The Borrower', copyBoons: true, cards: ['balance', 'borrower'] })
  ];

  // ---------------------------------------------------------------- helpers

  function byId(id) { return R.Boons.byId[id]; }
  function isLow(hp, maxHp) { return hp <= Math.ceil(maxHp / 3); }
  function num(v, d) { return typeof v === 'number' && v === v && isFinite(v) ? v : d; }

  function rngOf(run) {
    var rng = R.RNG.create(1);
    rng.setState(num(run.rngState, 0x9e3779b9) >>> 0);
    return rng;
  }

  // ---------------------------------------------------------------- meta

  function defaultMeta() {
    return {
      unlocked: {}, seenCredits: false, seenTutorial: false,
      counters: { deathblows: 0, bleedDealt: 0, reads: 0, guardBroken: 0, drafts: 0, liesCaught: 0 },
      memory: {
        runs: 0, wins: 0, deaths: 0, streakW: 0, streakL: 0, bestDuel: 0,
        closestLoss: null, fastestDeath: null, lastWin: null,
        lastPlayed: 0, firstPlayed: 0, lastFavorite: null, favorites: [], totalTurns: 0
      },
      // max: how many faces (BOSSES, in order) have been earned. wins: { id: n }. last: the face of the previous run.
      bosses: { max: 1, wins: {}, last: null },
      // The seventh fight. law: how many laws are earned (R.Altar.LAWS, in order). last: the law of the last one fought.
      // fin: the finisher last used on acts 1..3 (closed next time). end: the last ending chosen. seen: times fought.
      altar: { law: 1, last: null, fin: { 1: null, 2: null, 3: null }, end: null, seen: 0 },
      forge: R.Forge.defaults()                // the Rivals you made, and the blow the next run's begins with
      // A meta from before the Forge also holds .vigil (the seven candles): kept as stored, read by nothing.
    };
  }
  function bossIndex(id) { for (var i = 0; i < BOSSES.length; i++) if (BOSSES[i].id === id) return i; return -1; }
  function bossOf(run) { var i = run ? bossIndex(run.boss) : -1; return BOSSES[i < 0 ? 0 : i]; }
  function phaseCount(run) { return bossOf(run).phases.length; }
  function moveOr(v) { return v === 'S' || v === 'G' || v === 'F' ? v : null; }
  function lawOr(v, d) { return R.Altar.lawIndex(v) >= 0 ? v : d; }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function hiOf(v) { return typeof v === 'number' && v > 0 && isFinite(v) ? Math.floor(v) : 0; }
  // The rules a stored run needs (0 for a run made before run.req existed, or a garbage value).
  function reqOf(run) { var q = run && typeof run === 'object' ? run.req : 0; return typeof q === 'number' && q > 0 ? Math.floor(q) : 0; }

  // A stored run whose face or phase this build cannot read is repaired, never dropped and never silently fought as
  // another face. A missing run.boss (a run from before the faces) still means The Unmasked. A missing or garbage
  // run.phase comes back from the duel's own phase, else 1. A face this build does not know is redrawn from the
  // earned faces on the run's own face stream (the one create() draws from) and becomes meta.bosses.last; in the
  // final duel that restarts duel 7 at phase 1, and so does a phase past the face's count.
  // In place. Returns { redrawn, restart }.
  function repairRun(run, meta) {
    var out = { redrawn: false, restart: false };
    if (!isObj(run)) return out;
    meta = repair(meta);
    var d = isObj(run.duel) ? run.duel : null, ph = run.phase, atAltar = run.duelN === 7 && run.stage === 'duel';
    if (!Array.isArray(run.scars)) run.scars = [];
    run.scars = run.scars.filter(function (c) { return isObj(c) && c.n >= 1 && c.n <= 6 && R.Forge.BLOWS.indexOf(c.blow) >= 0; });
    run.scars = run.scars.filter(function (c, i, l) { return c.n === Math.floor(c.n) && !l.some(function (e, j) { return j < i && e.n === c.n; }); });
    if (R.Forge.BLOWS.indexOf(run.carry) < 0) run.carry = null;
    if (run.ghost && !(isObj(run.ghost) && typeof run.ghost.key === 'string' && Array.isArray(run.ghost.scars) && run.ghost.scars.length === R.Forge.FIGHTS &&
                       run.ghost.scars.every(function (b) { return R.Forge.BLOWS.indexOf(b) >= 0; }))) run.ghost = null;
    if (R.Trials && run.rooms !== undefined && !R.Forge.saneRoad(run.rooms)) { run.rooms = R.Trials.IDS.slice(); if (isObj(run.offer)) run.offer.doors = null; }
    if (isObj(run.offer) && run.offer.doors) {                 // two different rooms still ahead, each with its own draft
      var od = run.offer.doors, at = Array.isArray(run.rooms) && Array.isArray(od) && od.length === 2 && od[0] !== od[1] ? od.map(function (x) { return run.rooms.indexOf(x); }) : [];
      if (!(at.length === 2 && at[0] >= run.duelN && at[1] >= run.duelN)) run.offer.doors = null;
    }
    if (d && d.trial && !(R.Trials && R.Trials.sane(d.trial))) { run.duel = d = null; run.pending = null; }     // a room it cannot read: fight it again
    delete run.stake;                                          // lit candles from an older build: the run goes on without them
    if (typeof ph !== 'number' || !isFinite(ph)) ph = d && typeof d.phase === 'number' && isFinite(d.phase) ? d.phase : 1;
    run.phase = Math.max(1, Math.floor(ph));
    if (run.boss !== undefined && run.boss !== null && bossIndex(run.boss) < 0) {
      var bs = meta.bosses, faces = [], fi;
      for (fi = 0; fi < bs.max; fi++) faces.push(BOSSES[fi].id);
      run.boss = faces[R.RNG.create((num(run.seed, 0) ^ 0x7f4a7c15) >>> 0).int(faces.length)];
      bs.last = run.boss;
      out.redrawn = true;
      if (atAltar) out.restart = true;
    }
    if (run.phase > phaseCount(run)) { run.phase = 1; if (atAltar) out.restart = true; }
    if (d && d.altar && !R.Altar.sane(d.altar) && atAltar) out.restart = true;       // rules it cannot read: fight it again
    // What this run's seventh fight is made of (missing on a run from before it had acts).
    run.law = lawOr(run.law, R.Altar.LAWS[0].id);
    run.memory7 = moveOr(run.memory7);
    run.swap = run.memory7 === 'F';
    run.shut7 = finsOf(run.shut7);
    run.fin7 = finsOf(run.fin7);
    if (out.restart) { run.phase = 1; run.duel = null; run.pending = null; }
    return out;
  }

  // { 1, 2, 3: move | null } from anything.
  function finsOf(f) { f = isObj(f) ? f : {}; return { 1: moveOr(f[1]), 2: moveOr(f[2]), 3: moveOr(f[3]) }; }

  // Fill in anything a stored meta is missing (older saves, hand-edited storage). In place.
  function repair(meta) {
    if (!meta || typeof meta !== 'object') return defaultMeta();
    var d = defaultMeta(), k, g;
    if (!meta.unlocked || typeof meta.unlocked !== 'object') meta.unlocked = {};
    if (typeof meta.seenCredits !== 'boolean') meta.seenCredits = !!meta.seenCredits;
    if (typeof meta.seenTutorial !== 'boolean') meta.seenTutorial = !!meta.seenTutorial;
    var groups = ['counters', 'memory'];
    for (g = 0; g < groups.length; g++) {
      var name = groups[g];
      if (!meta[name] || typeof meta[name] !== 'object') meta[name] = {};
      for (k in d[name]) {
        var dv = d[name][k], v = meta[name][k];
        if (typeof dv === 'number') { if (typeof v !== 'number' || v !== v) meta[name][k] = dv; }
        else if (Array.isArray(dv)) { if (!Array.isArray(v)) meta[name][k] = []; }
        else if (v === undefined) meta[name][k] = dv;
      }
    }
    // Shadow high-water keys, bosses.hi and altar.hi: the most faces / laws ever earned. They are never clamped or
    // dropped, so a build with fewer of them that saves this meta cannot lower what a later build reads back.
    var bs = meta.bosses;
    if (!bs || typeof bs !== 'object') bs = meta.bosses = d.bosses;
    bs.max = Math.max(1, Math.min(BOSSES.length, Math.floor(Math.max(num(bs.max, 1), hiOf(bs.hi)))));
    if (!bs.wins || typeof bs.wins !== 'object') bs.wins = {};
    if (bossIndex(bs.last) < 0) bs.last = null;
    var al = meta.altar;
    if (!isObj(al)) al = meta.altar = d.altar;
    al.law = Math.max(1, Math.min(R.Altar.LAWS.length, Math.floor(Math.max(num(al.law, 1), hiOf(al.hi)))));
    al.last = lawOr(al.last, null);
    al.fin = finsOf(al.fin);
    al.end = moveOr(al.end);
    al.seen = Math.max(0, Math.floor(num(al.seen, 0)));
    R.Forge.repair(meta);
    return meta;
  }

  function newStats() {
    return {
      turns: 0, moves: { S: 0, G: 0, F: 0 }, wins: 0, losses: 0, clashes: 0,
      reads: 0, surprises: 0, liesCaught: 0, duelTurns: [], flags: {},
      // extras (not in the contract, all plain JSON)
      liesWorked: 0, deathblows: 0, guardBroken: 0, repeats: 0, repeatOpp: 0,
      drafts: 0, draftsSynced: 0, bleedDealt: 0, bleedSynced: 0,
      lastMove: null, lowHpEnd: false, spent: { p: {}, r: {} }
    };
  }
  function statsOf(run) {
    var d = newStats(), s = run.stats, k;
    if (!s || typeof s !== 'object') { run.stats = d; return d; }
    for (k in d) if (s[k] === undefined || s[k] === null && d[k] !== null) s[k] = d[k];
    if (!s.spent.p) s.spent.p = {};
    if (!s.spent.r) s.spent.r = {};
    return s;
  }

  function relics(meta) {
    meta = repair(meta);
    return R.Boons.list.filter(function (b) { return b.relic && (!b.unlock || meta.unlocked[b.unlock]); });
  }

  // Draftable boons for a side ('p' | 'r'): never relics, only unlocked ones.
  function pool(meta, side) {
    meta = repair(meta);
    var who = side === 'r' ? 'rival' : 'player';
    return R.Boons.list.filter(function (b) {
      return !b.relic && (b.who === 'both' || b.who === who) && (!b.unlock || meta.unlocked[b.unlock]);
    });
  }

  // ---------------------------------------------------------------- run lifecycle

  function create(meta, o) {
    meta = repair(meta);
    o = o || {};
    var now = num(o.now, 0);
    var mem = meta.memory;
    var days = mem.lastPlayed > 0 && now > mem.lastPlayed ? Math.floor((now - mem.lastPlayed) / 86.4e6) : 0;
    mem.runs++;
    if (!mem.firstPlayed) mem.firstPlayed = now;
    mem.lastPlayed = now;
    if (mem.bestDuel < 1) mem.bestDuel = 1;

    var relicId = null;
    if (o.relicId) {
      var owned = relics(meta);
      for (var i = 0; i < owned.length; i++) if (owned[i].id === o.relicId) relicId = o.relicId;
    }
    var seed = num(o.seed, 1) >>> 0;
    var maxHp = R.Run.PLAYER_MAX_HP;
    var firstRun = mem.runs <= 1 || !meta.seenTutorial;
    var run = {
      seed: seed,
      rngState: (seed ^ 0x51ed270b) >>> 0,
      duelN: 1, phase: 1, stage: 'duel',
      pHp: maxHp, pMaxHp: maxHp,
      pBoons: relicId ? [relicId] : [],        // the relic is the first boon the player owns
      rBoons: [],
      duel: null, offer: null, pending: null,
      relicId: relicId,
      stats: newStats(),
      runNo: mem.runs,                         // extra: this run's ordinal
      daysAway: days,                          // extra: days since the previous visit (for brain.beginRun)
      finished: null,
      boss: BOSSES[0].id,                      // the face it will wear in duel 7
      scars: [], pairs: {}, seg: null,         // the Forge: one scar per won fight, two-move habits, notes on this fight
      carry: o.carry !== undefined ? o.carry : meta.forge.carry,      // the blow that ended the last seventh fight you won
      rooms: R.Forge.road(R.RNG.create((seed ^ 0x3c6ef372) >>> 0), firstRun),   // which room each of fights 1 to 6 is in
      ghost: firstRun ? null : R.Forge.ghostFrom(meta),               // the last Rival you made: it comes back once
      freeRoad: !firstRun,                     // doors are offered at the fires
      req: R.Run.RULES                         // the rules it is made under: a build below them parks it
    };
    // Which face: any earned one, but not the one from the previous run (its own stream: the run's rng is untouched).
    var bs = meta.bosses, bi = bossIndex(o.boss);
    if (bi >= 0 && (o.anyBoss || bi < bs.max)) run.boss = BOSSES[bi].id;
    else if (bs.max >= 2) {
      var faces = [], fi;
      for (fi = 0; fi < bs.max; fi++) if (BOSSES[fi].id !== bs.last) faces.push(BOSSES[fi].id);
      run.boss = faces[R.RNG.create((seed ^ 0x7f4a7c15) >>> 0).int(faces.length)];
    }
    bs.last = run.boss;
    // The seventh fight: a law from those earned (not the one fought last), what is remembered of the last ending, and
    // which finishers are closed. Its own stream too; o.law / o.memory7 with anyBoss are for the sim and tests.
    var al = meta.altar, laws = [], li;
    for (li = 0; li < al.law; li++) if (al.law === 1 || R.Altar.LAWS[li].id !== al.last) laws.push(R.Altar.LAWS[li].id);
    run.law = o.anyBoss && lawOr(o.law, null) ? o.law : laws[R.RNG.create((seed ^ 0x2545f491) >>> 0).int(laws.length)];
    run.memory7 = o.anyBoss && o.memory7 !== undefined ? moveOr(o.memory7) : al.end;
    run.swap = run.memory7 === 'F';            // he waits in your body: act I has you in his
    run.shut7 = finsOf(al.fin);
    run.fin7 = finsOf(null);                   // the finishers of this run, by act
    return run;
  }

  // ---------------------------------------------------------------- the numbers of a fight

  // Phase k of this run's face: { def, base, k, hp, exploit, honesty }.
  function finalRow(run, k) {
    var D = R.Run.DUELS, b = bossOf(run);
    k = Math.max(1, Math.min(b.phases.length, Math.floor(num(k, 1))));
    var def = b.phases[k - 1], base = k === 1 ? D[7] : D.phase2;
    return { def: def, base: base, k: k, hp: num(def.hp, base.rivalHp), exploit: num(def.exploit, base.exploit), honesty: num(def.honesty, base.honesty) };
  }
  // Everything a fight needs to know about itself: the numbers and, in duel 7, the phase's rules and look.
  function cfg(run, duel) {
    var D = R.Run.DUELS;
    var n = duel ? duel.n : run.duelN, fin = n >= 7;
    var row = fin ? finalRow(run, duel ? duel.phase : run.phase) : null;
    var base = fin ? row.base : D[n], def = fin ? row.def : null, count = fin ? phaseCount(run) : 1, k = fin ? row.k : 1;
    var room = fin ? null : roomOf(run, n);
    var hp = fin ? row.hp : base.rivalHp, ex = fin ? row.exploit : base.exploit, ho = fin ? row.honesty : base.honesty;
    var swap = fin && k === 1 && !!run.swap, law = lawOr(run.law, R.Altar.LAWS[0].id), cards = (def && def.cards) || null;
    if (cards) {
      cards = cards.map(function (id) { return id === 'law' ? 'law_' + law : id; });
      if (k === 1 && run.memory7 === 'S') cards.push('law_' + law);             // act I opens with a string
      if (swap) cards.push('likeness');
    }
    return {
      n: base.n, room: room, name: (def && def.name) || (room && R.Trials.byId[room].name) || base.name, rivalHp: room ? R.Trials.hpOf(room, hp) : hp, exploit: ex, honesty: ho, tau: tau(ex),
      rivalBoons: base.rivalBoons, variant: base.variant,
      phase: k, phases: count, last: !fin || k >= count,
      floor: def ? num(def.floor, 0) : 0, calls: !!(def && def.calls), stance: (def && def.stance) || null, mimic: swap || !!(def && def.mimic),
      innate: (def && def.innate) || null, fortify: def ? num(def.fortify, 0) : 0, copyBoons: !!(def && def.copyBoons),
      heal: def && typeof def.heal === 'number' ? def.heal : null,
      act: fin ? num(def.act, k) : 0, swap: swap, law: fin ? law : null,
      who: (def && def.who) || 'rival', mask: (!swap && def && def.mask) || null, arena: (def && def.arena) || null, witch: !!(def && def.witch),
      music: (def && def.music) || (fin ? 'boss' : 'drone'), change: (def && def.change) || null, cards: cards
    };
  }
  // The Rival's fighter for a fight: its drafted boons, whatever this phase lends it, and the scars it carries.
  function rivalFighter(run, D) {
    var ids = run.rBoons.slice(), i, b, inn = D.innate || [];
    for (i = 0; i < inn.length; i++) if (ids.indexOf(inn[i]) < 0 && byId(inn[i])) ids.push(inn[i]);
    if (D.copyBoons) {
      for (i = 0; i < run.pBoons.length; i++) {
        b = byId(run.pBoons[i]);
        if (b && !b.relic && b.who === 'both' && !b.active && ids.indexOf(b.id) < 0) ids.push(b.id);
      }
    }
    if (D.room === 'moon') ids = ids.filter(function (id) { return id !== 'no_encores'; });     // the eyes live on repeats: it must not forbid them
    var r = R.Combat.newFighter(D.rivalHp, D.rivalHp, ids);
    if (D.fortify > 0) r.status.fortify = D.fortify;
    if (D.n < 7) R.Forge.arm(r, run);            // in the seventh the scars are the wheel (SEVENTH.md)
    return r;
  }
  // The room (rule and arena, R.Trials) of duel n: run.rooms in order, or the classic order. Never the seventh fight.
  function roomOf(run, n) {
    if (!R.Trials || !(n >= 1 && n <= 6)) return null;
    var id = Array.isArray(run.rooms) ? run.rooms[n - 1] : null;
    return R.Trials.byId[id] ? id : R.Trials.IDS[n - 1];
  }
  function duelOpts(run, D, n, k, p, r, altar, brain) {
    return { altar: altar || null, trial: D.room ? R.Trials.make(D.room, D.rivalHp, brain) : null, n: n, phase: k, p: p, r: r, floor: D.floor, calls: D.calls,
              stance: D.stance, mimic: D.mimic };
  }
  function phaseHealOf(D) { return D && D.heal !== null && D.heal !== undefined ? D.heal : R.Run.PHASE2_HEAL; }

  function applySpent(fighter, spent) {
    for (var k in spent) if (spent[k]) fighter.counters[k] = 1;
  }
  // Once-per-run effects are remembered on the run, not on the per-duel fighter.
  function syncSpent(run) {
    var s = statsOf(run), d = run.duel, k;
    if (!d) return;
    for (k in d.p.counters) if (k.indexOf('spent_') === 0 && d.p.counters[k]) s.spent.p[k] = 1;
    for (k in d.r.counters) if (k.indexOf('spent_') === 0 && d.r.counters[k]) s.spent.r[k] = 1;
  }
  function syncBleed(run) {
    var s = statsOf(run), d = run.duel;
    if (!d || !d.tally) return;
    var seen = d.tally.bleedCounted || 0;
    if (d.tally.bleedR > seen) { s.bleedDealt += d.tally.bleedR - seen; d.tally.bleedCounted = d.tally.bleedR; }
  }
  function syncCounters(run, meta) {
    var s = statsOf(run), c = meta.counters;
    if (s.bleedDealt > s.bleedSynced) { c.bleedDealt += s.bleedDealt - s.bleedSynced; s.bleedSynced = s.bleedDealt; }
    if (s.drafts > s.draftsSynced) { c.drafts += s.drafts - s.draftsSynced; s.draftsSynced = s.drafts; }
  }

  // brain (optional): the first ghost of the wake copies its picture of the player.
  function startDuel(run, brain) {
    var s = statsOf(run);
    if (run.duelN < 1) run.duelN = 1;
    if (run.duelN > 7) run.duelN = 7;
    var D = cfg(run, { n: run.duelN, phase: 1 });
    var p = R.Combat.newFighter(run.pMaxHp, run.pHp, run.pBoons);
    var r = rivalFighter(run, D);
    applySpent(p, s.spent.p);
    applySpent(r, s.spent.r);
    run.phase = 1;
    run.stage = 'duel';
    run.pending = null;
    run.offer = null;
    R.Forge.begin(run);
    var altar = null;
    if (run.duelN === 7) {
      run.fin7 = finsOf(null);
      altar = R.Altar.make({ act: 1, law: D.law, first: run.memory7, shut: finsOf(run.shut7)[1] });
    }
    run.duel = R.Combat.newDuel(duelOpts(run, D, run.duelN, 1, p, r, altar, brain));
    return run.duel;
  }

  // Close the books on the fight that just ended (a duel, or one phase of duel 7). Idempotent.
  function closeSegment(run, winner) {
    var s = statsOf(run), d = run.duel;
    if (!d || d.closed) return;
    d.closed = true;
    var moves = d.p.moves, turns = moves.length;
    s.duelTurns.push(turns);
    run.pHp = Math.max(0, d.p.hp);
    s.lowHpEnd = isLow(d.p.hp, d.p.maxHp);
    syncSpent(run);
    syncBleed(run);
    if (winner === 'p') {
      R.Forge.scar(run);                         // fights 1 to 6: the blow that ended it is the blow it learns
      if (turns >= 5 && moves.indexOf('G') < 0) s.flags.noGuardDuel = true;
      if (turns >= 5 && moves.indexOf('S') < 0) s.flags.noStrikeDuel = true;
      if (d.n >= 2 && d.tally && d.tally.lostP === 0) s.flags.flawlessDuel = true;
    }
  }

  // Final duel only: the Rival changes into phase k of its face. Keeps the player fighter (boons, counters, charges).
  // opts.finish: how the act before was ended (R.Altar finishers): S cuts health, G heals, F starts it off balance. A
  // closed one is never applied; a missing one is what R.Altar.finish stored, else G if open, else S.
  // opts.rebuild: phase k is rebuilt for a stored run whose duel was dropped (an older duel shape): the player comes
  // back from run.pHp with no second phase heal and no heal event; the Rival's per-duel counters and charges start
  // over, and the seal of the turn in progress is made again.
  function startPhase(run, k, opts) {
    var s = statsOf(run), rebuild = !!(opts && opts.rebuild);
    var old = run.duel;
    run.duelN = 7;
    k = Math.max(2, Math.min(phaseCount(run), Math.floor(num(k, 2))));
    var D = cfg(run, { n: 7, phase: k });
    var p, r;
    if (old) {
      closeSegment(run, 'p');
      p = old.p;
      if (p.hp < 1) p.hp = 1;
    } else {
      p = R.Combat.newFighter(run.pMaxHp, run.pHp, run.pBoons);
      applySpent(p, s.spent.p);
    }
    p.status = { guardBroken: 0, bleed: 0, fortify: 0, focus: 0, sealed: { S: 0, G: 0, F: 0 } };
    p.moves = [];
    p.results = [];
    var shut = finsOf(run.shut7), fin = null, healed = 0, T = R.Altar.TUNE;
    if (!rebuild) {
      fin = R.Altar.choose((opts && opts.finish) || (old && old.altar && old.altar.fin), shut[k - 1]);
      run.fin7 = finsOf(run.fin7);
      run.fin7[k - 1] = fin;
    }
    if (fin === 'G') healed = Math.max(0, Math.min(phaseHealOf(D), p.maxHp - p.hp));
    p.hp += healed;
    if (fin === 'G' && !healed) p.status.fortify = T.FORTIFY;
    r = rivalFighter(run, D);
    if (fin === 'S') r.hp = Math.max(1, r.hp - T.CUT_HP);
    if (old) {                                   // same duel: per-duel caps and charges carry over
      var key;                                   // (not k: that is the phase number)
      for (key in old.r.counters) r.counters[key] = old.r.counters[key];
      for (key in old.r.charges) r.charges[key] = old.r.charges[key];
    }
    applySpent(r, s.spent.r);
    run.phase = k;
    run.stage = 'duel';
    run.pending = null;
    run.pHp = p.hp;
    run.duel = R.Combat.newDuel(duelOpts(run, D, 7, k, p, r, R.Altar.make({
      act: D.act, law: D.law, stolen: D.act === 3 ? favourite(s) : null, rP: fin === 'F' ? T.CUT_POISE : 0, shut: k <= 3 ? shut[k] : null
    })));
    if (p.status.fortify > 0) run.duel.pendingEvents.push({ t: 'status', side: 'p', id: 'fortify', n: p.status.fortify, op: 'add' });
    if (healed > 0) run.duel.pendingEvents.push({ t: 'heal', side: 'p', n: healed });
    return run.duel;
  }
  function startPhase2(run) { return startPhase(run, 2); }
  function nextPhase(run, opts) { return startPhase(run, (run.phase || 1) + 1, opts); }
  function favourite(s) { var m = s.moves, f = 'S'; if (m.G > m[f]) f = 'G'; if (m.F > m[f]) f = 'F'; return f; }

  // Per-turn bookkeeping. `sealed` (the Rival's commit) may be null. Returns the §6.6 signals.
  function record(run, meta, result, sealed) {
    meta = repair(meta);
    var s = statsOf(run), c = meta.counters;
    var sig = { read: false, surprised: false, lieCaught: false, lieWorked: false };
    if (!result || !result.pm) return sig;
    var pm = result.pm, d = run.duel;

    s.turns++;
    if (s.moves[pm] !== undefined) s.moves[pm]++;
    meta.memory.totalTurns++;

    var prev = result.prev !== undefined ? result.prev : d && d.p.moves.length >= 2 ? d.p.moves[d.p.moves.length - 2] : null;   // a flurry is recorded blow by blow
    if (prev) { if (!isObj(run.pairs)) run.pairs = {}; run.pairs[prev + pm] = (run.pairs[prev + pm] || 0) + 1; }
    R.Forge.note(run, result, sealed);
    if (prev) { s.repeatOpp++; if (prev === pm) s.repeats++; }

    if (result.clash) s.clashes++;
    else if (result.winner === 'p') {
      s.wins++;
      if (result.deathblow) { s.deathblows++; c.deathblows++; }
    } else if (result.winner === 'r') s.losses++;

    if (result.guardBreak === 'p') { s.guardBroken++; c.guardBroken++; }

    if (sealed) {
      var pAct = sealed.pred && typeof sealed.pred[pm] === 'number' ? sealed.pred[pm] : null;
      if (pAct !== null) {
        if (pAct < 0.20) { s.surprises++; sig.surprised = true; }
        if (pAct > 0.60 && result.winner === 'r') { s.reads++; c.reads++; sig.read = true; }
      }
      if (sealed.honest === false) {
        if (result.winner === 'p') { s.liesCaught++; c.liesCaught++; sig.lieCaught = true; }
        else if (result.winner === 'r') { s.liesWorked++; sig.lieWorked = true; }
      }
    }

    s.lastMove = pm;
    if (d) {
      run.pHp = Math.max(0, d.p.hp);
      syncSpent(run);
      syncBleed(run);
    }
    syncCounters(run, meta);
    run.pending = null;
    return sig;
  }

  // ---------------------------------------------------------------- drafting

  function has(arr, id) { return arr.indexOf(id) >= 0; }
  function tagsOf(ids) {
    var t = {}, i, j, b;
    for (i = 0; i < ids.length; i++) {
      b = byId(ids[i]);
      if (b) for (j = 0; j < b.tags.length; j++) t[b.tags[j]] = (t[b.tags[j]] || 0) + 1;
    }
    return t;
  }
  function sharesTag(b, tags) {
    for (var i = 0; i < b.tags.length; i++) if (tags[b.tags[i]]) return true;
    return false;
  }

  // One rarity-weighted draw: roll the rarity among those that still have candidates, then uniform.
  function drawOne(cands, weights, rng) {
    if (!cands.length) return null;
    var buckets = [[], [], []], i, w = [0, 0, 0];
    for (i = 0; i < cands.length; i++) {
      var ri = RARITIES.indexOf(cands[i].rarity);
      buckets[ri < 0 ? 0 : ri].push(cands[i]);
    }
    for (i = 0; i < 3; i++) w[i] = buckets[i].length ? weights[i] : 0;
    return rng.pick(buckets[rng.weighted(w)]);
  }
  function drawN(cands, n, weights, rng, oneActive) {
    var out = [], left = cands.slice(), hasActive = false, b;
    while (out.length < n && left.length) {
      b = drawOne(left, weights, rng);
      out.push(b);
      if (b.active) hasActive = true;
      left = left.filter(function (c) { return c !== b && !(oneActive && hasActive && c.active); });
    }
    return out;
  }

  function statById(dossier, id) {
    var st = dossier && dossier.stats;
    if (!st || !st.length) return null;
    for (var i = 0; i < st.length; i++) if (st[i] && st[i].id === id) return st[i];
    return null;
  }

  // What the Rival knows that is relevant to drafting. `dossier` may be null.
  function evidence(run, dossier) {
    var s = statsOf(run), m = s.moves, n = m.S + m.G + m.F;
    var fav = null, st;
    if (dossier) {
      st = statById(dossier, 'fav_move');
      fav = dossier.favorite || (st && st.strength > 0 ? st.move : null) || null;
    }
    var repeatPct = null;
    st = statById(dossier, 'repeat');
    if (st && typeof st.pct === 'number') repeatPct = st.pct;
    else if (s.repeatOpp >= 8) repeatPct = 100 * s.repeats / s.repeatOpp;   // fallback: this run only

    var pred = typeof s.score === 'number' ? s.score : (dossier && typeof dossier.predictability === 'number' ? dossier.predictability : null);

    var trust = null;
    st = statById(dossier, 'tell_trust');
    if (st && typeof st.pct === 'number') trust = st.pct;
    else if (dossier && dossier.tell && dossier.tell.n >= 15) {
      var tl = dossier.tell, sum = num(tl.counter, 0) + num(tl.mirror, 0) + num(tl.under, 0);
      if (sum > 0) trust = 100 * num(tl.counter, 0) / sum;
    }
    return {
      G: (n > 0 && m.G / n >= SHARE_G) || fav === 'G',
      S: (n > 0 && m.S / n >= SHARE_S) || fav === 'S',
      F: (n > 0 && m.F / n >= SHARE_F) || fav === 'F',
      repeat: repeatPct !== null && repeatPct >= REPEAT_PCT,
      predictable: pred !== null && pred >= PREDICTABLE,
      trust: trust !== null && (trust >= TRUST_HI || trust <= TRUST_LO),
      tags: tagsOf(run.pBoons),
      lowHp: !!s.lowHpEnd
    };
  }

  // [evidence key, rivalWhy value (null = not nameable), { boonId: multiplier }]
  var COUNTERS = [
    ['G', 'G', { turtle_cracker: 4, long_con: 3, paper_cuts: 2, debt_collector: 2 }],
    ['S', 'S', { thorned_guard: 4, coiled_riposte: 2.5, stone_patience: 2, mourning_veil: 2 }],
    ['F', 'F', { serrated_edge: 3, iron_oath: 4, first_blood: 2, headsman: 2 }],
    ['repeat', 'repeat', { no_encores: 4, sealing_wax: 2.5 }],
    ['predictable', 'predictable', { hungry_mask: 4 }],
    ['trust', 'trust', { painted_smile: 3 }],
    ['TEN', 'tags', { ash_veil: 3, deathblow_creed: 2 }],
    ['TRK', 'tags', { iron_oath: 4 }],
    ['BLD', 'tags', { carrion_comfort: 0.5, vampires_curtsy: 2 }],
    ['RIP', 'tags', { turtle_cracker: 3, long_con: 2 }],
    ['lowHp', null, { headsman: 3, salt_the_wound: 1.5 }]
  ];

  function counterFor(id, ev) {
    var mult = 1, why = null, best = 0, i, row, on, m;
    for (i = 0; i < COUNTERS.length; i++) {
      row = COUNTERS[i];
      m = row[2][id];
      if (!m) continue;
      on = row[1] === 'tags' ? (ev.tags[row[0]] || 0) >= 2 : !!ev[row[0]];
      if (!on) continue;
      mult *= m;
      if (row[1] && m > best) { best = m; why = row[1]; }
    }
    if (mult > COUNTER_CAP) mult = COUNTER_CAP;
    return { mult: mult, why: why };
  }

  // Can this card still do anything for a side that holds `ids`? The last fire (6) has no fire after it, and nothing
  // bleeds unless the side has a card that makes it bleed.
  var FIRE_ONLY = ['ember_hoard', 'ash_of_forgetting'], NEEDS_BLEED = ['salt_the_wound', 'carrion_comfort'], BLEEDERS = ['serrated_edge', 'paper_cuts', 'relic_rusty_nail'];
  function useful(id, ids, bonfire) {
    if (id === 'spare_mask' || has(FIRE_ONLY, id)) return bonfire < 6;      // the spare mask cannot trigger in duel 7
    return !has(NEEDS_BLEED, id) || BLEEDERS.some(function (b) { return has(ids, b); });
  }

  // `held`: what the Rival holds as it chooses (default: its list).
  function rivalDraft(run, meta, dossier, rng, except, held) {
    var bonfire = run.duelN;
    var weights = RARITY_WEIGHTS[bonfire] || RARITY_WEIGHTS[6];
    held = held || run.rBoons;
    var avail = pool(meta, 'r').filter(function (b) {
      return !(has(run.rBoons, b.id) || has(run.pBoons, b.id) || (except && has(except, b.id)));
    });
    var good = avail.filter(function (b) { return useful(b.id, held, bonfire); });
    if (good.length) avail = good;                                 // a dead card only when there is nothing else
    var cands = drawN(avail, RIVAL_CANDIDATES, weights, rng, false);
    if (!cands.length) return { id: null, why: null };
    var ev = evidence(run, dossier), own = tagsOf(held);
    var w = [], cs = [], i, c;
    for (i = 0; i < cands.length; i++) {
      c = counterFor(cands[i].id, ev);
      cs.push(c);
      w.push(1 * c.mult * (sharesTag(cands[i], own) ? SYNERGY : 1) * rng.range(JITTER_LO, JITTER_HI));
    }
    i = rng.weighted(w);
    return { id: cands[i].id, why: cs[i].mult >= WHY_THRESHOLD ? cs[i].why : null, counter: cs[i].mult };
  }

  function buildChoices(run, meta, rng, extra) {
    var bonfire = run.duelN, i, b;
    var weights = RARITY_WEIGHTS[bonfire] || RARITY_WEIGHTS[6];
    var x = { run: run, side: 'p', size: OFFER_SIZE, events: [] };
    for (i = 0; i < run.pBoons.length; i++) {
      b = byId(run.pBoons[i]);
      if (b && b.hooks.onDraft) b.hooks.onDraft(x);
    }
    var avail = pool(meta, 'p').filter(function (c) { return !has(run.pBoons, c.id) && !has(run.rBoons, c.id); });
    var good = avail.filter(function (c) { return useful(c.id, run.pBoons, bonfire); });
    var size = Math.min(OFFER_MAX, x.size + extra), out = drawN(good, size, weights, rng, true);
    if (out.length < size) {                                       // too few left: the offer stays full all the same
      var act = out.some(function (c) { return !!c.active; });
      out = out.concat(drawN(avail.filter(function (c) { return out.indexOf(c) < 0 && !(act && c.active); }), size - out.length, weights, rng, true));
    }
    // From bonfire 2: at least one choice shares a tag with something the player owns
    if (bonfire >= 2 && out.length) {
      var own = tagsOf(run.pBoons), any = false;
      for (i = 0; i < out.length; i++) if (sharesTag(out[i], own)) any = true;
      if (!any) {
        var keep = out.slice(0, out.length - 1);
        var keepActive = keep.some(function (c) { return !!c.active; });
        var cands = good.filter(function (c) {
          return sharesTag(c, own) && keep.indexOf(c) < 0 && !(keepActive && c.active);
        });
        b = drawOne(cands, weights, rng);
        if (b) out[out.length - 1] = b;
      }
    }
    return out.map(function (c) { return c.id; });
  }

  // winner 'p': heal + Rival's pick + offer (stage 'bonfire'), or stage 'won' after phase 2.
  // winner 'r': stage 'dead'. Duel 7 phase 1 won: the run stays in stage 'duel' — call startPhase2.
  function endDuel(run, meta, winner, dossier) {
    meta = repair(meta);
    var s = statsOf(run), i, b;
    closeSegment(run, winner);
    syncCounters(run, meta);
    run.pending = null;
    if (winner !== 'p') { run.stage = 'dead'; run.offer = null; return null; }
    if (run.duelN >= 7) {
      if (run.phase >= phaseCount(run)) run.stage = 'won';
      else { run.stage = 'duel'; s.flags.phase1Won = true; }
      run.offer = null;
      return null;
    }
    if (run.stage === 'bonfire' && run.offer) return run.offer;      // already built (double call)

    // 1. rest
    var x = {
      run: run, side: 'p', self: { hp: run.pHp, maxHp: run.pMaxHp },
      low: isLow(run.pHp, run.pMaxHp), heal: R.Run.HEAL, events: []
    };
    for (i = 0; i < run.pBoons.length; i++) {
      b = byId(run.pBoons[i]);
      if (b && b.hooks.onRest) b.hooks.onRest(x);
    }
    var healed = Math.max(0, Math.min(Math.floor(num(x.heal, 0)), run.pMaxHp - run.pHp));
    run.pHp += healed;

    // 2. the Rival drafts first, 3. the player's choices
    var rng = rngOf(run);
    var pick = rivalDraft(run, meta, dossier || null, rng);
    if (pick.id) run.rBoons.push(pick.id);
    var fresh = R.Forge.fresh(run), choices = buildChoices(run, meta, rng, fresh ? 1 : 0);
    // behind the second door it takes something else (takeDoor)
    var doors = R.Forge.doors(run, run.duelN), other = doors ? rivalDraft(run, meta, dossier || null, rng, choices, run.rBoons.filter(function (id) { return id !== pick.id; })) : null;
    run.rngState = rng.state();

    run.offer = {
      rivalPick: pick.id, rivalWhy: pick.why, choices: choices, healed: healed,
      fresh: fresh,                               // ended with a new blow: one card more
      doors: doors,                               // the rooms the next fight can be in: [id, id], or null (none, or taken)
      other: other && other.id ? { id: other.id, why: other.why } : null,     // what the Rival takes behind doors[1] instead
      events: x.events,                    // extra: onRest events ({t:'boon'}, {t:'forget', n:0.5})
      bonfire: run.duelN                   // extra: bonfire number 1..6
    };
    run.stage = 'bonfire';
    return run.offer;
  }

  // The player goes through one of the two doors: the next fight is in that room, and the Rival has taken what it
  // takes there. Once: offer.doors is null afterwards.
  function takeDoor(run, room) {
    var o = run.offer, i;
    if (run.stage !== 'bonfire' || !o || !o.doors || o.doors.indexOf(room) < 0) return false;
    if (room === o.doors[1] && o.other) {
      i = run.rBoons.indexOf(o.rivalPick);
      if (i >= 0) run.rBoons[i] = o.other.id; else run.rBoons.push(o.other.id);
      o.rivalPick = o.other.id; o.rivalWhy = o.other.why;
    }
    R.Forge.takeDoor(run, run.duelN, room);
    o.doors = null; o.other = null;
    return true;
  }

  // The player drafts. `meta` is optional (contract signature is pick(run, boonId)); when given,
  // the lifetime draft counter is updated at once, otherwise at the next record/endDuel/finish.
  // `room` is the door taken when the offer has two (default: the first).
  function pick(run, boonId, meta, room) {
    var s = statsOf(run);
    if (run.stage !== 'bonfire' || !run.offer) return false;
    var ch = run.offer.choices || [], doors = run.offer.doors;
    if (doors && room && doors.indexOf(room) < 0) return false;
    if (ch.length && ch.indexOf(boonId) < 0) return false;
    if (doors) takeDoor(run, room || doors[0]);
    if (ch.length) {
      run.pBoons.push(boonId);
      s.drafts++;
    }
    if (meta) syncCounters(run, repair(meta));
    run.offer = null;
    run.duel = null;
    run.pending = null;
    run.duelN++;
    run.phase = 1;
    run.stage = 'duel';
    return true;
  }

  // ---------------------------------------------------------------- unlocks

  var UNLOCKS = [];
  function unlock(id, type, ref, name, how, check) {
    UNLOCKS.push({ id: id, type: type, ref: ref, name: name, how: how, check: check });
  }
  function boonName(id) { var b = byId(id); return b ? b.name : id; }
  function mem(meta) { return meta.memory; }

  (function () {
    var c;
    unlock('first_death', 'relic', 'relic_ashen_flask', boonName('relic_ashen_flask'), 'Die once.',
      function (m) { return mem(m).deaths >= 1; });
    unlock('die_5', 'boon', 'last_candle', boonName('last_candle'), 'Die 5 times.',
      function (m) { return mem(m).deaths >= 5; });
    unlock('die_15', 'mask', 'mourner', 'The Mourner', 'Die 15 times.',
      function (m) { return mem(m).deaths >= 15; });
    unlock('die_duel1', 'mask', 'jester', 'The Jester', 'Die in duel 1 (run 2 or later).',
      function (m, run, o) { return !!o.died && run.duelN === 1 && mem(m).runs >= 2; });
    unlock('lose_3_row', 'relic', 'relic_rusty_nail', boonName('relic_rusty_nail'), 'Lose 3 runs in a row.',
      function (m) { return mem(m).streakL >= 3; });
    unlock('reach_3', 'relic', 'relic_dented_buckler', boonName('relic_dented_buckler'), 'Reach duel 3.',
      function (m) { return mem(m).bestDuel >= 3; });
    c = function (m) { return mem(m).bestDuel >= 5; };
    unlock('reach_5', 'boon', 'iron_oath', boonName('iron_oath'), 'Reach duel 5.', c);
    unlock('reach_5', 'boon', 'ash_veil', boonName('ash_veil'), 'Reach duel 5.', c);
    c = function (m) { return mem(m).bestDuel >= 7; };
    unlock('reach_7', 'boon', 'deathblow_creed', boonName('deathblow_creed'), 'Reach duel 7.', c);
    unlock('reach_7', 'boon', 'stolen_ledger', boonName('stolen_ledger'), 'Reach duel 7.', c);
    c = function (m) { return mem(m).wins >= 1; };
    unlock('first_win', 'boon', 'headsman', boonName('headsman'), 'Win a run.', c);
    unlock('first_win', 'boon', 'spare_mask', boonName('spare_mask'), 'Win a run.', c);
    unlock('win_2', 'mask', 'kintsugi', 'Kintsugi', 'Win two runs.',
      function (m) { return mem(m).wins >= 2; });
    unlock('win_3', 'arena', 'pale_dawn', 'Pale Dawn', 'Win three runs.',
      function (m) { return mem(m).wins >= 3; });
    c = function (m, run) { return !!(run && run.stats && run.stats.flags && run.stats.flags.noGuardDuel); };
    unlock('no_guard_duel', 'boon', 'long_con', boonName('long_con'), 'Win a duel of 5+ turns without Guard.', c);
    unlock('no_guard_duel', 'boon', 'debt_collector', boonName('debt_collector'), 'Win a duel of 5+ turns without Guard.', c);
    unlock('no_strike_duel', 'boon', 'turtle_cracker', boonName('turtle_cracker'), 'Win a duel of 5+ turns without Strike.',
      function (m, run) { return !!(run && run.stats && run.stats.flags && run.stats.flags.noStrikeDuel); });
    unlock('flawless_duel', 'boon', 'keyhole', boonName('keyhole'), 'Win duel 2 or later without losing HP.',
      function (m, run) { return !!(run && run.stats && run.stats.flags && run.stats.flags.flawlessDuel); });
    unlock('deathblows_5', 'relic', 'relic_cracked_mirror', boonName('relic_cracked_mirror'), 'Win 5 exchanges at 3 tension pips.',
      function (m) { return m.counters.deathblows >= 5; });
    unlock('bleed_20', 'boon', 'carrion_comfort', boonName('carrion_comfort'), 'Deal 20 bleed damage.',
      function (m) { return m.counters.bleedDealt >= 20; });
    c = function (m, run, o) { return typeof o.score === 'number' && o.duel >= 4 && o.score < 35; };
    unlock('ghost_run', 'boon', 'broken_pattern', boonName('broken_pattern'), 'End a run at duel 4+ with predictability under 35.', c);
    unlock('ghost_run', 'boon', 'ash_of_forgetting', boonName('ash_of_forgetting'), 'End a run at duel 4+ with predictability under 35.', c);
    unlock('ghost_win', 'mask', 'blank', 'The Blank', 'Win a run with predictability under 40.',
      function (m, run, o) { return !!o.won && typeof o.score === 'number' && o.score < 40; });
    unlock('read_25', 'boon', 'hungry_mask', boonName('hungry_mask'), 'Get read 25 times.',
      function (m) { return m.counters.reads >= 25; });
    unlock('broken_15', 'boon', 'sealing_wax', boonName('sealing_wax'), 'Have your guard broken 15 times.',
      function (m) { return m.counters.guardBroken >= 15; });
    unlock('drafts_12', 'relic', 'relic_dealers_thumb', boonName('relic_dealers_thumb'), 'Draft 12 boons.',
      function (m) { return m.counters.drafts >= 12; });
    unlock('lies_15', 'relic', 'relic_liars_coin', boonName('relic_liars_coin'), 'Win 15 exchanges against a lying stance.',
      function (m) { return m.counters.liesCaught >= 15; });
    unlock('runs_10', 'arena', 'blood_moon', 'Blood Moon', 'Start 10 runs.',
      function (m) { return mem(m).runs >= 10; });
  })();

  function entriesFor(ids) {
    return UNLOCKS.filter(function (u) { return ids.indexOf(u.id) >= 0; });
  }

  // End of run (stage 'won' or 'dead'; any other stage counts as an abandoned run).
  // The caller sets run.stats.score = brain.runScore() first. Safe to call twice.
  function finish(run, meta, now) {
    meta = repair(meta);
    var s = statsOf(run), m = meta.memory, i, u;
    if (run.finished) return { unlocks: entriesFor(run.finished.unlocks || []), firstWin: !!run.finished.firstWin, face: run.finished.face || null, law: run.finished.law || null, made: run.finished.made || null };
    now = num(now, m.lastPlayed);

    closeSegment(run, run.stage === 'won' ? 'p' : (run.stage === 'dead' ? 'r' : null));
    syncCounters(run, meta);

    var won = run.stage === 'won', died = run.stage === 'dead';
    var reached = Math.min(8, Math.max(1, run.duelN + (run.duelN >= 7 && run.phase >= 2 ? 1 : 0)));
    var score = typeof s.score === 'number' && s.score === s.score ? s.score : undefined;
    var outcome = { won: won, died: died, duel: reached, score: score };

    if (reached > m.bestDuel) m.bestDuel = reached;
    if (won) {
      m.wins++;
      m.streakW++;
      m.streakL = 0;
      m.lastWin = { move: s.lastMove, hp: run.pHp, run: num(run.runNo, m.runs), ts: now };
    } else if (died) {
      m.deaths++;
      m.streakL++;
      m.streakW = 0;
      var rivalHp = run.duel && run.duel.r ? Math.max(0, run.duel.r.hp) : null;
      if (rivalHp !== null) {
        var cl = m.closestLoss;
        if (!cl || rivalHp < cl.rivalHp || (rivalHp === cl.rivalHp && reached >= cl.duel)) m.closestLoss = { duel: reached, rivalHp: rivalHp };
      }
      if (!m.fastestDeath || s.turns < m.fastestDeath.turns) m.fastestDeath = { duel: reached, turns: s.turns };
    }
    if (s.turns > 0) {
      var fav = favourite(s);
      m.lastFavorite = fav;
      m.favorites.push(fav);
      while (m.favorites.length > 10) m.favorites.shift();
    }
    if (now > m.lastPlayed) m.lastPlayed = now;
    if (!m.firstPlayed) m.firstPlayed = now;

    var ids = [];
    for (i = 0; i < UNLOCKS.length; i++) {
      u = UNLOCKS[i];
      if (meta.unlocked[u.id] || ids.indexOf(u.id) >= 0) continue;
      var ok = false;
      try { ok = !!u.check(meta, run, outcome); } catch (e) { ok = false; }
      if (ok) ids.push(u.id);
    }
    for (i = 0; i < ids.length; i++) meta.unlocked[ids[i]] = true;

    // The faces: beating the newest earned face earns the next. face = its id, or null.
    var face = null, bs = meta.bosses, bx = bossIndex(bossOf(run).id);
    if (won) {
      bs.wins[BOSSES[bx].id] = num(bs.wins[BOSSES[bx].id], 0) + 1;
      if (bx === bs.max - 1 && bs.max < BOSSES.length) { bs.max++; face = BOSSES[bs.max - 1].id; bs.hi = Math.max(hiOf(bs.hi), bs.max); }
    }

    // The seventh fight remembers how it went: closed finishers, the law, the ending; a win earns the next law.
    var al = meta.altar, law = null, fk, f7 = finsOf(run.fin7);
    if (run.duelN >= 7 && run.duel) {
      al.seen++;
      al.last = lawOr(run.law, al.last);
      for (fk = 1; fk <= 3; fk++) if (f7[fk]) al.fin[fk] = f7[fk];
      if (won) {
        al.end = R.Altar.choose(run.duel.altar && run.duel.altar.fin, null);
        if (al.law < R.Altar.LAWS.length) { al.law++; law = R.Altar.LAWS[al.law - 1].id; al.hi = Math.max(hiOf(al.hi), al.law); }
      }
    }

    var made = R.Forge.finish(run, meta, won);   // { key, first, rec } when the run reached the altar
    if (made) made = { key: made.key, first: made.first };
    var firstWin = won && m.wins === 1;
    run.finished = { unlocks: ids, firstWin: firstWin, outcome: outcome, face: face, law: law, made: made };
    return { unlocks: entriesFor(ids), firstWin: firstWin, face: face, law: law, made: made };
  }

  R.Run = {
    PLAYER_MAX_HP: PLAYER_MAX_HP,
    HEAL: HEAL,
    PHASE2_HEAL: PHASE2_HEAL,
    DUELS: DUELS,
    UNLOCKS: UNLOCKS,
    BOSSES: BOSSES,
    RULES: RULES,
    bossIndex: bossIndex,
    bossOf: bossOf,
    phaseCount: phaseCount,
    reqOf: reqOf,
    repairRun: repairRun,
    startPhase: startPhase,
    nextPhase: nextPhase,
    cfg: cfg,
    RARITY_WEIGHTS: RARITY_WEIGHTS,
    defaultMeta: defaultMeta,
    repairMeta: repair,
    relics: relics,
    pool: pool,
    create: create,
    startDuel: startDuel,
    startPhase2: startPhase2,
    record: record,
    endDuel: endDuel,
    pick: pick,
    takeDoor: takeDoor,
    finish: finish
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
