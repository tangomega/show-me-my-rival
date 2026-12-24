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
  var HEAL = 5;                                   // bonfire heal
  var FIRE = 11;                                  // no fire sends you on with less than this, before what else heals you
  var PHASE2_HEAL = 11;                       // duel 7: what the finisher G (catch your breath) heals between acts, the first time (breath)
  var RIVAL_HP = [8, 9, 10, 11, 12, 13, 8];           // duels 1..7 (duel 7 = act I). Duel 1 must stay >= 6: the tutorial deals 2+2 before its turn 3
  var PHASE2_HP = 8;                              // duel 7, act II (acts III and IV give their own)
  var EXPLOIT = [0.30, 0.45, 0.55, 0.62, 0.68, 0.72, 1.00];
  var PHASE2_EXPLOIT = 1.00;
  var HONESTY = [0.95, 0.90, 0.83, 0.76, 0.69, 0.62, 0.36];
  // After the first run it knows you: the early stances lie more, and the last room is the heaviest.
  var AGAIN = { honesty: [0.13, 0.1, 0.06, 0.02, 0, 0], hp: [0, 0, 0, 0, 0, 1] };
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
  // One fight made of four to six of the seven movements: run.form7 = [1, A, B, C, D, 4]. MOVEMENTS[id] is a movement's numbers and
  // look; its rules are R.Altar's. Fields:
  //   act         the movement id             name, hp, exploit, honesty   numbers (default: DUELS[7] for 1, DUELS.phase2 for the rest)
  //   heal        what the finisher G heals on entering it (default PHASE2_HEAL)
  //   floor       tension floor 0..3          calls   Called Shot is live
  //   stance      'none' = it shows no stance  mimic   it picks its move the way the player would
  //   innate      [boon ids] it holds for this movement only      fortify  it starts with this much      maxR  extra posture
  //   copyBoons   it also holds every boon of the player's that it is able to hold
  //   who, mask, arena, witch, music   how it looks and sounds (scene)
  //   change      how the movement before it ends: 'fall' | 'cut' | 'unmask' | 'toll' | 'wager' | 'mirror'
  //   cards       [R.Text.rules ids] shown first; 'law' stands for the card of this run's law (cfg() resolves it)
  //   later       [R.Text.rules ids] shown the first time their moment comes (WHEN), in this movement or a later one
  var MOVEMENTS = [null,
    { act: 1, name: 'The Altar', hp: 11, exploit: 0.90, honesty: 0.40, who: 'rival', music: 'altar1', cards: ['balance', 'wheel'], later: ['habit', 'edge', 'stagger', 'hand_S', 'hand_G', 'hand_F', 'hand_B', 'learn', 'wheel_3', 'scars'] },
    { act: 2, name: 'The Storm', hp: 14, exploit: 0.90, honesty: 0.45, who: 'rival2', witch: true, music: 'altar2', change: 'fall', cards: ['law'] },
    { act: 3, name: 'The Thief', hp: 11, exploit: 0.90, honesty: 0.40, who: 'rival2', witch: true, music: 'altar3', change: 'cut', cards: ['thief'], later: ['burn'] },
    { act: 4, name: 'Show Me My Rival', hp: 18, exploit: 0.75, honesty: 0.38, who: 'mirror', music: 'altar4', change: 'unmask', cards: ['open_mind', 'returns'] },
    { act: 5, name: 'The Toll', hp: 12, exploit: 0.90, honesty: 0.42, who: 'rival2', music: 'altar5', change: 'toll', cards: ['toll'], later: ['toll_2'] },
    { act: 6, name: 'The Wager', hp: 11, exploit: 0.90, honesty: 0.42, who: 'rival', mask: 'jester', music: 'altar6', change: 'wager', cards: ['wager', 'wager_2'] },
    { act: 7, name: 'The Late Mirror', hp: 12, exploit: 0.90, honesty: 0.42, who: 'rival2', music: 'altar7', change: 'mirror', cards: ['late'], later: ['late_2'] },
    // ramp: how true their stances are and how hard they read you, one by one. The first was honest; the last knew you.
    { act: 8, name: 'The Six', hp: 6, exploit: 0.80, honesty: 0.55, who: 'rival', music: 'altar1', cards: ['six', 'six_2'], later: ['stagger', 'six_3', 'six_4'],
      ramp: { honesty: [0.74, 0.64, 0.55, 0.48, 0.42, 0.36], exploit: [0.70, 0.78, 0.84, 0.90, 0.95, 1] } },
    null, null,
    { act: 11, name: 'The Scale', hp: 12, exploit: 0.90, honesty: 0.42, who: 'rival2', music: 'altar3', change: 'fall', cards: ['scale'] },
    { act: 12, name: 'The Page', hp: 11, exploit: 0.90, honesty: 0.42, who: 'rival2', music: 'altar7', change: 'cut', cards: ['page'], later: ['page_2'] }
  ];
  var MIDDLE = [2, 3, 5, 6, 7, 11, 12], OPENINGS = [1, 8], FORM = [1, 2, 3, 4];
  // What the finale changes by the rule it brings back (altar.rule): strings pay a player who reasons, the others do not
  // pay as well, so he brings less to them.
  var RETURNS = { 2: {}, 5: { hp: 14 }, 6: { hp: 15 }, 7: { hp: 16 } };
  // The moment of a card that waits: a `when` of R.Altar.happened.
  var WHEN = {
    open_mind: 'played', lean_S: 'played', lean_G: 'played', lean_F: 'played', returns: 'played', wheel_2: 'turn', wheel_3: 'bleed_blade', habit: 'habit', hand_S: 'turn_2', hand_G: 'turn_2', hand_F: 'turn_2', hand_B: 'turn_2', edge: 'edge_top', learn: 'unlearned', scars: 'scars', stagger: 'strain', burn: 'burn', six_3: 'lent', six_4: 'none', balance: 'strain_r',
    left_2: 'turn_2', left_3: 'turn_2', left_5: 'turn_2', left_6: 'turn_2', left_7: 'turn_2', left_11: 'turn_2', left_12: 'turn_2',
    page_2: 'turn_2', toll_2: 'held', late_2: 'late', bulwark: 'strain_r', balance: 'turn_2', jester: 'turn_2', borrower: 'turn_2'
  };
  // How he opens the altar, by the blow that did most of the work in duels 1 to 6 (run.lead7).
  var LEADS = {
    S: { string: true },                                        // a string, at once
    G: { fortify: 1, maxR: 2, later: ['bulwark'] },
    F: { honesty: 0.30, mask: 'jester', innate: ['painted_smile'], later: ['jester'] },
    even: { copyBoons: true, later: ['borrower'] }
  };
  var AGAIN7 = 0.26;                              // how often an ordinary player repeats a move (for a record without notes)
  // The four faces of older builds are one fight now. The id is kept, so old saves, texts and win counts still mean it.
  var BOSSES = [{ id: 'unmasked', name: 'The Unmasked', phases: FORM.map(function (id) { return MOVEMENTS[id]; }) }];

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
      // Older builds had four faces to earn; this one has a single fight (max stays 1, hi keeps what was earned).
      bosses: { max: 1, wins: {}, last: null },
      // The seventh fight. law: how many laws are earned (R.Altar.LAWS, in order). last: the law of the last one fought.
      // fin: the finisher last used on acts 1..3 (closed next time). end: the last ending chosen. seen: times fought.
      // pair: its two middle movements (ids, ascending). pair2: those of the one before.
      altar: { law: 1, last: null, fin: { 1: null, 2: null, 3: null, 4: null, 5: null }, end: null, seen: 0, pair: null, pair2: null, open: null, lesson: null },
      forge: R.Forge.defaults(),               // the Rivals you made, and the blow the next run's begins with
      // A meta from before the Forge also holds .vigil (the seven candles): kept as stored, read by nothing.
      // Its pages (R.Pages): the one it takes into the next run, lies it believed, pages burnt, your moves in all runs.
      book: { carry: null, lies: 0, burnt: 0, all: { S: 0, G: 0, F: 0 } }
    };
  }
  function bossIndex(id) { for (var i = 0; i < BOSSES.length; i++) if (BOSSES[i].id === id) return i; return -1; }
  function bossOf(run) { var i = run ? bossIndex(run.boss) : -1; return BOSSES[i < 0 ? 0 : i]; }
  // A pure route has four stages, any other fight six. One that was stored with four or five keeps them.
  function phaseCount(run) { return lie7(run) ? 1 : ((run && formOr(run.form7)) || FORM).length; }
  // The one lie (lie7.js): a pure deceitful run whose seventh fight is that one, and one stage long.
  function lie7(run) { return !!(run && run.lie7 && R.Lie7) && R.Karma.pure(run.scars) === 'F'; }
  // A run with six endings that are not all of a kind, in a form of its own (an old form of four stages has no rest between them).
  function mixed7(run) { return phaseCount(run) > 4 && !R.Karma.pure(run.scars); }
  function moveOr(v) { return v === 'S' || v === 'G' || v === 'F' ? v : null; }
  function lawOr(v, d) { return R.Altar.lawIndex(v) >= 0 ? v : d; }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function hiOf(v) { return typeof v === 'number' && v > 0 && isFinite(v) ? Math.floor(v) : 0; }
  // The rules a stored run needs (0 for a run made before run.req existed, or a garbage value).
  function reqOf(run) { var q = run && typeof run === 'object' ? run.req : 0; return typeof q === 'number' && q > 0 ? Math.floor(q) : 0; }

  // A stored run this build cannot read is repaired, never dropped. Any other face (older builds had four) becomes the
  // one fight there is. A missing or garbage run.phase comes back from the duel's own phase, else 1. A phase past the
  // last, or an altar whose rules it cannot read, restarts duel 7 at phase 1. A fight stored before the wheel existed
  // gets its wheel and goes on. In place. Returns { redrawn, restart }.
  function repairRun(run, meta) {
    var out = { redrawn: false, restart: false };
    if (!isObj(run)) return out;
    meta = repair(meta);
    var d = isObj(run.duel) ? run.duel : null, ph = run.phase, atAltar = run.duelN === 7 && run.stage === 'duel';
    if (!Array.isArray(run.scars)) run.scars = [];
    run.scars = run.scars.filter(function (c) { return isObj(c) && c.n >= 1 && c.n <= 6 && R.Forge.BLOWS.indexOf(c.blow) >= 0; });
    run.scars = run.scars.filter(function (c, i, l) { return c.n === Math.floor(c.n) && !l.some(function (e, j) { return j < i && e.n === c.n; }); });
    if (R.Forge.BLOWS.indexOf(run.carry) < 0) run.carry = null;
    R.Forge.slips(run);
    if (run.ghost && !(isObj(run.ghost) && typeof run.ghost.key === 'string' && Array.isArray(run.ghost.scars) && run.ghost.scars.length > 0 && run.ghost.scars.length <= R.Forge.FIGHTS &&
                       run.ghost.scars.every(function (b) { return R.Forge.BLOWS.indexOf(b) >= 0; }))) run.ghost = null;
    if (R.Trials && run.rooms !== undefined && !R.Forge.saneRoad(run.rooms)) { run.rooms = R.Trials.IDS.slice(); if (isObj(run.offer)) run.offer.doors = null; }
    if (isObj(run.offer) && run.offer.doors) {                 // two different rooms still ahead, each with its own draft
      var od = run.offer.doors, at = Array.isArray(run.rooms) && Array.isArray(od) && od.length === 2 && od[0] !== od[1] ? od.map(function (x) { return run.rooms.indexOf(x); }) : [];
      if (!(at.length === 2 && at[0] >= run.duelN && at[1] >= run.duelN)) run.offer.doors = null;
    }
    if (d && d.trial && !(R.Trials && R.Trials.sane(d.trial))) { run.duel = d = null; run.pending = null; }     // a room it cannot read: fight it again
    R.Pages.of(run); if (isObj(run.offer) && run.offer.pages) run.offer.pages = R.Pages.saneTable(run.offer.pages);
    delete run.stake;                                          // lit candles from an older build: the run goes on without them
    if (typeof ph !== 'number' || !isFinite(ph)) ph = d && typeof d.phase === 'number' && isFinite(d.phase) ? d.phase : 1;
    run.phase = Math.max(1, Math.floor(ph));
    if (run.boss !== undefined && run.boss !== null && bossIndex(run.boss) < 0) { run.boss = BOSSES[0].id; out.redrawn = true; }
    if (run.phase > phaseCount(run)) { run.phase = 1; if (atAltar) out.restart = true; }
    if (d && d.things && !(R.Things7 && R.Things7.sane(d.things))) delete d.things;
    if (d && d.altar && !R.Altar.sane(d.altar) && atAltar) out.restart = true;       // rules it cannot read: fight it again
    if (d && d.trial && !R.Trials.sane(d.trial) && run.duelN <= 6 && isObj(d.r)) {     // a room from an older build: the same fight goes on under a fresh room
      d.trial = R.Trials.make(roomOf(run, run.duelN), num(d.r.maxHp, 6), null, num(run.seed, 0) + run.duelN);
      run.pending = null;
    }
    // What this run's seventh fight is made of (missing on a run from before it had acts).
    run.law = lawOr(run.law, R.Altar.LAWS[0].id);
    run.memory7 = moveOr(run.memory7);
    run.lesson7 = R.Lesson7.kept(run.lesson7);
    if (!isObj(run.lean7)) run.lean7 = {};
    run.swap = run.memory7 === 'F';
    run.shut7 = finsOf(run.shut7);
    run.fin7 = finsOf(run.fin7);
    if (run.told7 !== undefined && !isObj(run.told7)) run.told7 = {};
    if (out.restart) { run.phase = 1; run.duel = null; run.pending = null; }
    else if (atAltar && d) {
      if (!formOr(run.form7)) {                              // stored by a build with a fixed order of acts
        run.form7 = FORM.slice();
        run.wheel7 = run.lead7 = null;
      }
      build7(run);
      if (d.altar && (run.phase !== 1 || OPENINGS.indexOf(d.altar.act) >= 0) && d.altar.act !== run.form7[run.phase - 1]) run.form7[run.phase - 1] = d.altar.act;
      if (d.altar && d.altar.soul) d.altar.wheel = null;      // a pure route has none: an older build put it there after a reload
      else if (d.altar && !d.altar.wheel && !d.altar.six) d.altar.wheel = R.Altar.wheelOf(run.wheel7);
    }
    return out;
  }

  // { 1, 2, 3: move | null } from anything.
  function finsOf(f) { f = isObj(f) ? f : {}; return { 1: moveOr(f[1]), 2: moveOr(f[2]), 3: moveOr(f[3]), 4: moveOr(f[4]), 5: moveOr(f[5]) }; }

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
    if (bs.hi === undefined && hiOf(bs.max) > BOSSES.length) bs.hi = hiOf(bs.max);              // earned before hi was kept
    bs.max = Math.max(1, Math.min(BOSSES.length, Math.floor(Math.max(num(bs.max, 1), hiOf(bs.hi)))));
    if (!bs.wins || typeof bs.wins !== 'object') bs.wins = {};
    if (bossIndex(bs.last) < 0) bs.last = null;
    var al = meta.altar;
    if (!isObj(al)) al = meta.altar = d.altar;
    al.law = Math.max(1, Math.min(R.Altar.LAWS.length, Math.floor(Math.max(num(al.law, 1), hiOf(al.hi)))));
    al.last = lawOr(al.last, null);
    al.fin = finsOf(al.fin);
    al.end = moveOr(al.end);
    al.lesson = R.Lesson7.kept(al.lesson);
    al.seen = Math.max(0, Math.floor(num(al.seen, 0)));
    al.pair = pairOr(al.pair); al.pair2 = pairOr(al.pair2);
    al.open = OPENINGS.indexOf(al.open) >= 0 ? al.open : al.seen > 0 ? 1 : null;      // before the six there was only the altar
    R.Forge.repair(meta);
    R.Pages.memo(meta);
    return meta;
  }

  function newStats() {
    return {
      turns: 0, moves: { S: 0, G: 0, F: 0 }, wins: 0, losses: 0, clashes: 0,
      reads: 0, surprises: 0, liesCaught: 0, duelTurns: [], flags: {},
      // extras (not in the contract, all plain JSON)
      liesWorked: 0, deathblows: 0, guardBroken: 0, repeats: 0, repeatOpp: 0,
      drafts: 0, draftsSynced: 0, bleedDealt: 0, bleedSynced: 0,
      lastMove: null, lowHpEnd: false, tells: 0, trusted: 0, spent: { p: {}, r: {} }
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
      again7: !!(meta.altar && meta.altar.seen > 0),                    // has met the seventh fight before: the recital turns some of the endings round (R.Karma.replay)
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
      boss: BOSSES[0].id,                      // kept for older builds
      scars: [], pairs: {}, seg: null,         // the Forge: one scar per won fight, two-move habits, notes on this fight
      carry: o.carry !== undefined ? o.carry : meta.forge.carry,      // the blow that ended the last seventh fight you won
      rooms: R.Forge.road(R.RNG.create((seed ^ 0x3c6ef372) >>> 0), firstRun, meta.rooms),   // which room each of fights 1 to 6 is in
      ghost: firstRun ? null : R.Forge.ghostFrom(meta),               // the Rival of the last run: it comes back once
      freeRoad: !firstRun,                     // doors are offered at the fires
      req: R.Run.RULES                         // the rules it is made under: a build below them parks it
    };
    R.Forge.slips(run);                      // what gives it away in this run
    R.Pages.begin(run, meta, firstRun);      // the page it kept of the last run
    meta.bosses.last = run.boss;
    // The seventh fight: a law from those earned (not the one fought last), what is remembered of the last ending, and
    // which finishers are closed. Its own stream too; o.law / o.memory7 with anyBoss are for the sim and tests.
    var al = meta.altar, laws = [], li;
    for (li = 0; li < al.law; li++) if (al.law === 1 || R.Altar.LAWS[li].id !== al.last) laws.push(R.Altar.LAWS[li].id);
    run.law = o.anyBoss && lawOr(o.law, null) ? o.law : laws[R.RNG.create((seed ^ 0x2545f491) >>> 0).int(laws.length)];
    run.memory7 = o.anyBoss && o.memory7 !== undefined ? moveOr(o.memory7) : al.end;
    run.lesson7 = o.anyBoss ? R.Lesson7.kept(o.lesson) : al.lesson;      // the one pattern it kept of the last seventh fight ('-': it found none)
    run.lean7 = {};                            // what you lean on in this one
    run.swap = run.memory7 === 'F';            // he waits in your body: act I has you in his
    run.after = R.Forge.after(meta);
    run.stain7 = R.Forge.stained(meta) ? R.Karma.TUNE.STAIN : 0;
    run.shut7 = finsOf(al.fin);
    run.fin7 = finsOf(null);                   // the finishers of this run, by position (1..3)
    // Its form, wheel and opening are read off duels 1 to 6 when duel 7 starts (build7). o.form / o.wheel / o.lead: sim and tests.
    run.kills = [];                            // the blow that ended each duel: 'S' | 'G' | 'F' | 'B' (it bled out)
    run.form7 = o.anyBoss ? formOr(o.form) : null;
    run.wheel7 = o.anyBoss && R.Altar.wheelOf(o.wheel) ? R.Altar.wheelOf(o.wheel).spokes : null;
    run.lead7 = o.anyBoss && LEADS[o.lead] ? o.lead : null;
    return run;
  }

  // ---------------------------------------------------------------- the numbers of a fight

  // Position k (1..6) of this run's seventh fight: { def, base, k, hp, exploit, honesty }.
  function finalRow(run, k) {
    var D = R.Run.DUELS, id;
    var f = formOr(run.form7) || FORM;
    k = Math.max(1, Math.min(f.length, Math.floor(num(k, 1))));
    id = f[k - 1];
    var def = MOVEMENTS[id], base = k === 1 ? D[7] : D.phase2;
    if (id === 4) {
      def = merged(def, RETURNS[ruleFor(run)]);
      if (R.Karma.recital(run.scars) && !R.Karma.pure(run.scars)) def = merged(def, { hp: num(def.hp, base.rivalHp) + (R.Karma.blow(run.scars, 5) === 'G' ? 0 : R.Karma.TUNE.HP), cards: ['recital'], later: R.Karma.trait(run.scars) ? ['lean_' + R.Karma.trait(run.scars)] : MOVEMENTS[4].cards, honesty: num(def.honesty, base.honesty) - (R.Karma.trait(run.scars) === 'F' ? R.Karma.TUNE.LIES_T : 0) });       // it begins with your six endings
    } else if (k > 1 && cause7(run, k) && cause7(run, k).met) def = merged(def, { cards: (def.cards || []).concat('fierce_' + id) });
    if (k === 2 && opened(run) === 8) def = merged(def, { hp: num(def.hp, base.rivalHp) + Math.max(0, num(run.lent7, 0)) });      // what the ghosts that cut you lent him
    if (id === 1 && LEADS[run.lead7]) {          // act I is coloured by how the player got here
      def = merged(def, LEADS[run.lead7]);
      if (run.swap) { def.mask = null; def.string = false; }
    }
    if (leftBy(run, k)) def = merged(def, { later: ['left_' + leftBy(run, k)] });
    var so = soul7(run), lies = R.Karma.blow(run.scars, 3) === 'F' ? R.Karma.TUNE.LIES7 : 0;
    if (lies) def = merged(def, { honesty: num(def.honesty, base.honesty) - lies });
    if (!so && R.Karma.recital(run.scars)) {     // six endings, not all of a kind: he has had six fights to get ready, too
      var MT = R.Karma.TUNE, sk = id === 4 ? 6 : k;
      if (id !== 8) def = merged(def, { hp: Math.round(num(def.hp, base.rivalHp) * MT.MIX_HP[sk] * (MT.MIX_AT[id] || 1)), maxR: num(def.maxR, 0) + MT.MIX_R[sk] });
      def = merged(def, { hard: MT.MIX_HIT[sk] });
    }
    if (so && R.Karma.TUNE.SOUL_R[so]) def = merged(def, { maxR: num(def.maxR, 0) + R.Karma.TUNE.SOUL_R[so] });
    return { def: def, base: base, k: k, hp: so === 'G' ? R.Karma.TUNE.HP_G[k] : num(def.hp, base.rivalHp) + (so ? R.Karma.TUNE.SOUL_HP[so] + (k === 5 ? R.Karma.TUNE.HP_5[so] : 0) : 0), exploit: num(def.exploit, base.exploit) * (so ? R.Karma.TUNE.EXPLOIT[so] : 1), honesty: num(def.honesty, base.honesty) };
  }
  // What the place before leaves behind in stage k: the id of that movement, or null. Only between two middle stages of a fight of six.
  // How many exchanges each place of a fight of six stages lasts at least.
  function leastOf(run) { var f = formOr(run.form7); return f && f.length > 5 && mixed7(run) ? R.Altar.TUNE.LEAST : 0; }
  function leftBy(run, k) { var f = formOr(run.form7); return f && f.length > 5 && mixed7(run) && k > 2 && k < f.length ? f[k - 2] : null; }
  // The pure route this seventh fight is on. A merciful one ends with the first of its stages that he did not live through.
  function soul7(run) { var k = R.Karma.pure(run.scars); return k === 'G' && run.broke7 ? null : k; }
  function merged(a, b) {
    var c = {}, k;
    for (k in a) c[k] = a[k];
    for (k in b) c[k] = k === 'later' ? (a.later || []).concat(b.later) : b[k];
    return c;
  }
  // Everything a fight needs to know about itself: the numbers and, in duel 7, the phase's rules and look.
  function cfg(run, duel) {
    var D = R.Run.DUELS;
    var n = duel ? duel.n : run.duelN, fin = n >= 7;
    var row = fin ? finalRow(run, duel ? duel.phase : run.phase) : null;
    var base = fin ? row.base : D[n], def = fin ? row.def : null, count = fin ? phaseCount(run) : 1, k = fin ? row.k : 1;
    var room = fin ? null : roomOf(run, n);
    var hp = fin ? row.hp : base.rivalHp, ex = fin ? row.exploit : base.exploit, ho = fin ? row.honesty : base.honesty;
    if (!fin && run.freeRoad) { ho -= AGAIN.honesty[n - 1]; hp += AGAIN.hp[n - 1]; }
    if (fin && def.ramp && duel && duel.altar && duel.altar.six) { ho = def.ramp.honesty[Math.min(5, duel.altar.six.i)]; ex = def.ramp.exploit[Math.min(5, duel.altar.six.i)]; }
    if (!fin) ho = Math.min(0.95, ho + R.Forge.mannerHonesty(run));
    var swap = fin && k === 1 && !!run.swap, law = lawOr(run.law, R.Altar.LAWS[0].id), cards = (def && def.cards) || null;
    var later = null;
    if (cards) {
      cards = cards.map(function (id) { return id === 'law' ? 'law_' + law : id; });
      if (fin) {
        var third = thirdOf(run, law);
        if (k === 1 && def.act === 1) cards.push(third);
        if (opened(run) === 8) third = null;
        if (def.act === 8 && swap) cards.push('likeness');
        if (k === 2 && opened(run) === 8) cards = ['wheel'].concat(cards);       // the wheel comes with him, after them
        if (soul7(run)) { cards = run.hunt7 && soul7(run) === 'S' ? ['hunt_' + k] : R.Karma.CARDS[soul7(run)][k].slice(); third = null; }
        later = (soul7(run) ? soul7(run) === 'G' ? ['stagger'] : ['stagger', 'balance'] : laterOf(run, k)).filter(function (id) { return id !== third; });
        if (lie7(run)) { cards = []; later = []; }
        later = later.filter(function (id) { return cards.indexOf(id) < 0 && !(run.told7 && run.told7[id]); }).map(function (id) { return { when: WHEN[id], card: id }; });
      }
    }
    return {
      n: base.n, room: room, name: (def && def.name) || (room && R.Trials.byId[room].name) || base.name, rivalHp: room ? R.Trials.hpOf(room, hp) : hp, exploit: ex, honesty: ho, tau: tau(ex),
      rivalBoons: base.rivalBoons, variant: base.variant,
      phase: k, phases: count, last: !fin || k >= count,
      floor: def ? num(def.floor, 0) : 0, calls: !!(def && def.calls), stance: (def && def.stance) || null, mimic: swap || !!(def && def.mimic),
      innate: (def && def.innate) || null, fortify: def ? num(def.fortify, 0) : 0, maxR: def ? num(def.maxR, 0) : 0, hard: def ? num(def.hard, 0) : 0, copyBoons: !!(def && def.copyBoons),
      heal: def && typeof def.heal === 'number' ? def.heal : null,
      act: fin ? num(def.act, k) : 0, swap: swap, law: fin ? law : null,
      who: (def && def.who) || 'rival', mask: (!swap && def && def.mask) || null, arena: (def && def.arena) || null, witch: !!(def && def.witch),
      music: (def && def.music) || (fin ? 'boss' : 'drone'), change: (def && def.change) || null, cards: cards, later: later
    };
  }
  // A fight opens with three cards at most: balance, the wheel, and the one the very first pick needs most.
  function thirdOf(run, law) {
    var w = R.Altar.wheelOf(run.wheel7);
    return opensWithString(run) ? 'law_' + law : run.swap ? 'likeness' : run.lead7 === 'F' ? 'jester' : w && w.spokes[0] === 'B' ? 'wheel_3' : 'wheel_2';
  }
  // The cards that wait, up to position k: this movement's and any left from the ones before it, those that can happen.
  function laterOf(run, k) {
    var no = opened(run) === 8, out = no && k === 1 ? [] : ['wheel_2'], i, row, w = R.Altar.wheelOf(run.wheel7), ids;
    for (i = 1; i <= k; i++) {
      row = finalRow(run, i);
      ids = (row.def.later || []).concat(no && i === 2 ? ['balance'].concat(MOVEMENTS[1].later) : []);
      ids.forEach(function (id) {
        if (out.indexOf(id) >= 0 || (i < k && LOCAL[id] && !(k === phaseCount(run) && ruleFor(run) === row.def.act))) return;
        if (id.indexOf('hand_') === 0 && R.Altar.handOf(w).indexOf(id.slice(5)) < 0) return;
        if (id === 'edge' && !R.Altar.edgeMax(w) || id === 'scars' && !R.Altar.scarOf(w) || id === 'wheel_3' && !(w && w.spokes.indexOf('B') >= 0)) return;
        if (id === 'learn' && !(w && MOVES3.some(function (m) { return w.spokes.indexOf(m) < 0; }))) return;
        out.push(id);
      });
    }
    return out;
  }
  // What the numbers on the buttons already count, or what says itself when it happens. No card and no line on the ? page.
  var COUNTED = { scars: 1, hand_S: 1, hand_G: 1, hand_F: 1, hand_B: 1, learn: 1, edge: 1, burn: 1, six_3: 1, six_4: 1, wheel_2: 1, wheel_3: 1, bulwark: 1, borrower: 1, jester: 1 };
  // Cards that only mean something while their movement (or its rule, in the finale) is on.
  var LOCAL = { left_2: 1, left_3: 1, left_5: 1, left_6: 1, left_7: 1, left_11: 1, left_12: 1, page_2: 1, six_3: 1, six_4: 1, bulwark: 1, jester: 1, borrower: 1, burn: 1, toll_2: 1, late_2: 1 };
  // The waiting cards whose moment is now, each of them once per fight: [R.Text.rules ids]. res: the result just resolved, or
  // null at the start of a turn (after R.Combat.beginTurn). What was told is kept on the run (run.told7: 1 its moment
  // came, 2 it was on a card, _altar.js), so a reload does not tell it twice.
  function tell(run, duel, res) {
    var out = [], l = duel && duel.altar ? cfg(run, duel).later : null, i;
    if (!isObj(run.told7)) run.told7 = {};
    for (i = 0; l && i < l.length; i++) if (R.Altar.happened(l[i].when, duel, res || null)) { out.push(l[i].card); run.told7[l[i].card] = 1; }
    return out;
  }
  // The middle movement whose rule the finale examines: the Storm if the fight had it, else the last one that is not the
  // Thief (his rule needs his hand).
  function ruleFor(run) {
    var f = formOr(run.form7) || FORM, l = R.Karma.last(run.scars);
    if (l) return l;
    return f.indexOf(2) >= 0 ? 2 : f.filter(function (x) { return x > 4 && x < 8; }).pop() || 2;      // the thief, the scale and the page do not come back there
  }
  function opened(run) { return (formOr(run.form7) || FORM)[0]; }
  function opensWithString(run) { return !run.swap && !soul7(run) && (run.memory7 === 'S' || run.lead7 === 'S'); }

  // ---------------------------------------------------------------- what duels 1 to 6 make of it (SEVENTH.md §4)

  function formOr(f) {
    if (!Array.isArray(f) || f.length < 4 || f.length > 6 || OPENINGS.indexOf(f[0]) < 0 || f[f.length - 1] !== 4) return null;
    return f.slice(1, -1).every(function (x, i, l) { return MIDDLE.indexOf(x) >= 0 && l.indexOf(x) === i; }) ? f.slice() : null;
  }
  function pairOr(p) {
    if (!Array.isArray(p) || p.length !== 2 || p[0] === p[1] || MIDDLE.indexOf(p[0]) < 0 || MIDDLE.indexOf(p[1]) < 0) return null;
    return p.slice().sort(function (a, b) { return a - b; });
  }
  function bladeOr(v) { return v === 'B' ? v : moveOr(v); }
  function unit(v, d) { v = num(v, d); return v < 0 ? 0 : v > 1 ? 1 : v; }

  // The record of duels 1 to 6: { scars: [{ n, blow } x6], counts, lead, second, shape, axes, pairs, seed }. R.Forge.of(run)
  // where that module exists; what it leaves out (or gets wrong) is filled from run.kills and run.stats, and a duel nobody
  // recorded is drawn from the moves the player favours. Deterministic: the same run gives the same record.
  function forgeOf(run) {
    var s = statsOf(run), f = null, i, b, out = { scars: [], counts: { S: 0, G: 0, F: 0, B: 0 } };
    if (R.Forge && typeof R.Forge.of === 'function') { try { f = R.Forge.of(run); } catch (e) { f = null; } }
    if (!isObj(f) || (f.scars && !f.scars.length)) f = {};     // no scars (a run from before the Forge): its axes say nothing
    var by = {}, kills = Array.isArray(run.kills) ? run.kills : [], rng = R.RNG.create((num(run.seed, 0) ^ 0x3c6ef372) >>> 0);
    if (Array.isArray(f.scars)) for (i = 0; i < f.scars.length; i++) if (isObj(f.scars[i]) && bladeOr(f.scars[i].blow)) by[f.scars[i].n || i + 1] = f.scars[i].blow;
    var total = s.moves.S + s.moves.G + s.moves.F, w = MOVES3.map(function (m) { return total > 0 ? s.moves[m] / total + 0.02 : 1; });
    for (i = 1; i <= 6; i++) {
      b = MOVES3[rng.weighted(w)];                             // drawn all the same, so one record never moves another
      b = bladeOr(by[i]) || bladeOr(kills[i - 1]) || b;
      out.scars.push(by6(f.scars, i, b));
      out.counts[b]++;
    }
    var c = out.counts, order = MOVES3.slice().sort(function (x, y) { return c[y] - c[x] || MOVES3.indexOf(x) - MOVES3.indexOf(y); });
    out.lead = moveOr(f.lead) || order[0];
    out.second = moveOr(f.second) || order[1];
    out.shape = f.shape === 'pure' || f.shape === 'split' || f.shape === 'even' ? f.shape : c[order[0]] >= 4 ? 'pure' : c[order[0]] - c[order[2]] <= 1 ? 'even' : 'split';
    // The share of each blow in the record (R.Forge weighs the exchanges won too).
    var fw = isObj(f.weight) ? f.weight : {}, cut = c.S + c.G + c.F;
    out.weight = {};
    MOVES3.forEach(function (m) { out.weight[m] = unit(fw[m], cut ? c[m] / cut : 1 / 3); });
    var ax = isObj(f.axes) ? f.axes : {}, t = Math.max(1, s.turns), n6 = Math.max(1, Math.min(6, s.duelTurns.length));
    out.axes = {
      trust: unit(ax.trust, s.tells > 0 ? s.trusted / s.tells : 0.33),                       // how often you answered the stance he showed
      read: unit(ax.read, 4 * s.reads / t),                                             // how often he called your move
      blood: unit(ax.blood, (c.S + c.B) / 6),
      haste: unit(ax.haste, (11 - t / n6) / 8),
      again: s.repeatOpp > 0 ? unit(s.repeats / s.repeatOpp, AGAIN7) : AGAIN7  // how often you repeated your last move
    };
    return out;
  }
  var MOVES3 = ['S', 'G', 'F'];

  // [1, A, B, C, D, 4]: the endings of fights 5, 4, 3 and 2 call A to D (R.Karma).
  function by6(l, n, b) {                         // fight n's own record where it has one, else the bare blow
    for (var i = 0; Array.isArray(l) && i < l.length; i++) if (isObj(l[i]) && (l[i].n || i + 1) === n && l[i].blow === b) return { n: n, blow: b, room: l[i].room || null, way: l[i].way || null };
    return { n: n, blow: b };
  }
  function form7Of(run, f) { return R.Karma.form(f.scars) || FORM.slice(); }
  // The middle movement the last ending has settled: the newest of the endings of fights 2, 3 and 5 (what fight 4 calls depends on fight 5).
  function omen(run) { return R.Karma.called(run.scars, 5) || R.Karma.called(run.scars, 3) || R.Karma.called(run.scars, 2); }
  // Who called stage k of this run's seventh fight, when that stage is the one that ending calls (an old save may differ).
  function cause7(run, k) {
    var f = formOr(run.form7), last = !!f && k === f.length, n = f ? f.length : 6, c = R.Karma.cause(run.scars, k, n);
    return c && f && (k === 1 || last || n > 4 || R.Karma.stage(run.scars, k, n) === f[k - 1]) ? c : null;
  }
  // Fixes run.form7, run.wheel7 and run.lead7, once: called when duel 7 starts, and never recomputed after.
  function build7(run) {
    var f;
    if (formOr(run.form7) && R.Altar.wheelOf(run.wheel7) && LEADS[run.lead7]) return;
    f = forgeOf(run);
    if (!formOr(run.form7)) run.form7 = form7Of(run, f);
    if (!R.Altar.wheelOf(run.wheel7)) run.wheel7 = f.scars.map(function (x) { return x.blow; });
    if (R.Karma.blow(run.scars, 1)) { run.memory7 = R.Karma.blow(run.scars, 1); run.swap = run.memory7 === 'F'; }      // the first ending decides how the first stage begins
    if (soul7(run)) { run.swap = false; run.memory7 = null; }          // a pure route opens in its own way
    if (!LEADS[run.lead7]) run.lead7 = R.Karma.blow(run.scars, 1) || (f.shape === 'even' ? 'even' : f.lead);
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
    if (/^(moon|nave|wake)$/.test(D.room)) ids = ids.filter(function (id) { return id !== 'no_encores'; });     // these rooms live on repeats: it must not forbid them
    var hp = D.rivalHp - (run.duelN === 7 && D.act !== 8 && R.Altar.handOf(run.wheel7).indexOf('B') >= 0 ? R.Altar.TUNE.HAND_B : 0);
    var r = R.Combat.newFighter(hp, hp, ids);
    var fort = D.fortify + (run.duelN === 7 && D.act !== 8 ? R.Altar.scarOf(run.wheel7) : 0);
    if (fort > 0) r.status.fortify = Math.min(3, fort);
    if (D.n >= 7) R.Forge.arm7(r, run);
    if (D.n < 7) R.Forge.armManner(r, run);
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
    return { altar: altar || null, trial: D.room ? R.Trials.make(D.room, D.rivalHp, brain, num(run.seed, 0) + n) : null, n: n, phase: k, p: p, r: r, floor: D.floor, calls: D.calls,
              stance: D.stance, mimic: D.mimic };
  }
  // PUBLIC. What the finisher G heals at the end of stage k (the one being ended): in a mixed fight BREATH_MIX, 1 less for every stage behind you and BREATH_LESS less for every time you have rested in it, never under BREATH_MIN.
  function breath(run, k) {
    var f = run.fin7, n = 0, i;
    if (!mixed7(run)) return R.Run.PHASE2_HEAL;
    for (i = 1; i < k; i++) if (f && f[i] === 'G') n++;
    return Math.max(R.Run.BREATH_MIN, R.Run.BREATH_MIX - (k - 1) - n * R.Run.BREATH_LESS);
  }
  function phaseHealOf(D, run, k) { return D && D.heal !== null && D.heal !== undefined ? D.heal : breath(run, k); }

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
    if (run.duelN === 7) build7(run);
    var D = cfg(run, { n: run.duelN, phase: 1 });
    var rested = run.duelN === 7 ? Math.max(0, Math.min(run.pMaxHp, soul7(run) ? R.Karma.TUNE.REST_P : R.Altar.TUNE.REST_P) - run.pHp) : 0;   // nobody climbs to the altar on his knees
    var p = R.Combat.newFighter(run.pMaxHp, run.pHp + rested, run.pBoons);
    R.Forge.armPlayer(p, run);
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
      run.told7 = {};                            // the waiting cards already shown in this fight
      run.lent7 = 0;
      altar = R.Altar.make({ least: leastOf(run), act: D.act, law: D.law, first: opensWithString(run) ? 'S' : run.memory7, shut: finsOf(run.shut7)[1], wheel: run.wheel7, maxR: D.maxR, hard: D.hard, habit: R.Altar.habits(run.seed), lesson: R.Lesson7.fresh(run.lesson7), hunt: !!run.hunt7, lie: lie7(run), soul: soul7(run), stage: 1, seed: run.seed, true1: R.Forge.vow(run) === 'F', five: R.Karma.blow(run.scars, 5) });
      vowed(p, run);
      if (altar.lie) { p = R.Lie7.fighters(); r = p.r; p = p.p; rested = 0; }      // no cards, no scars, and health of its own
    }
    var kept = altar && altar.lie ? null : R.Forge.armKeep(p, r, run, !!altar && !!altar.six, false);
    run.duel = R.Combat.newDuel(duelOpts(run, D, run.duelN, 1, p, r, altar, brain));
    if (kept) run.duel.pendingEvents.push({ t: 'keep', kind: kept.kind, n: kept.n });
    if (rested > 0) { run.pHp = p.hp; run.duel.pendingEvents.push({ t: 'heal', side: 'p', n: rested }); }
    if (run.duelN === 7 && R.Things7 && !(altar && altar.lie)) R.Things7.begin(run, run.duel, null);
    if (altar && altar.lie) { run.duel.floor = run.duel.tension = 0; run.duel.pendingEvents = []; return run.duel; }
    if (D.act === 8 && run.memory7 === 'S') run.duel.tension = 1;       // he comes back furious: the air is already tight
    return run.duel;
  }

  // The ending of fight 4, for the whole seventh fight.
  function vowed(p, run) { var v = R.Forge.vow(run); if (v && p.boons.indexOf('vow_' + v) < 0) p.boons.push('vow_' + v); }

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
      if (d.n <= 6) {                            // the blow that ended it: a blade on the seventh fight's wheel
        if (!Array.isArray(run.kills)) run.kills = [];
        while (run.kills.length < d.n - 1) run.kills.push(null);
        run.kills[d.n - 1] = (R.Forge.scar(run) || {}).blow || (d.begun === d.turn || !turns ? 'B' : moves[turns - 1]);   // over before a blow was struck: it bled out
      }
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
    var old = run.duel, kept;
    run.duelN = 7;
    build7(run);
    if (old && old.altar && old.altar.six) run.lent7 = R.Altar.lentOf(old.altar.six);
    k = Math.max(2, Math.min(phaseCount(run), Math.floor(num(k, 2))));
    var D = cfg(run, { n: 7, phase: k });
    var p, r;
    if (old) {
      closeSegment(run, 'p');
      p = old.p;
      if (p.hp < 1) p.hp = 1;
    } else {
      p = R.Combat.newFighter(run.pMaxHp, run.pHp, run.pBoons);
      R.Forge.armPlayer(p, run);
      applySpent(p, s.spent.p);
    }
    vowed(p, run);
    if (old && old.altar && old.altar.slain) run.broke7 = true;
    var before = p.moves.length ? p.moves[p.moves.length - 1] : moveOr(s.lastMove), oa = old && old.altar;
    p.status = { guardBroken: 0, bleed: 0, fortify: 0, focus: 0, sealed: { S: 0, G: 0, F: 0 } };
    p.moves = [];
    p.results = [];
    var shut = finsOf(run.shut7), fin = null, healed = 0, T = R.Altar.TUNE;
    if (!rebuild) {
      fin = oa && oa.soul && !oa.slain ? oa.soul : R.Altar.choose((opts && opts.finish) || (oa && oa.fin), k - 1 <= R.Altar.SHUTS ? shut[k - 1] : null);      // a pure route ends every stage in its own way
      run.fin7 = finsOf(run.fin7);
      run.fin7[k - 1] = fin;
    }
    var cold = !!(oa && oa.slain) && !rebuild;      // the Rival that trusted you is dead: nothing heals you, and what comes for you is whole
    if (fin === 'G' && !cold) { var gift = R.Altar.breathe(p, oa && oa.soul === 'G' ? R.Karma.TUNE.HEAL_G : phaseHealOf(D, run, k - 1)); healed = gift.heal; p.hp += healed; p.status.fortify = gift.block; }
    if (!rebuild && !cold && p.boons.indexOf('vow_G') >= 0 && p.hp < p.maxHp) { healed += Math.min(R.Karma.TUNE.REST7, p.maxHp - p.hp); p.hp = Math.min(p.maxHp, p.hp + R.Karma.TUNE.REST7); }
    if (!rebuild && !cold && mixed7(run)) { var rest = Math.min(R.Karma.TUNE.MIX_REST[k], p.maxHp - p.hp); healed += rest; p.hp += rest; }
    if (!rebuild && !cold && !soul7(run) && p.hp < Math.min(T.LOW, p.maxHp)) { healed += Math.min(T.LOW, p.maxHp) - p.hp; p.hp = Math.min(T.LOW, p.maxHp); }
    if (!rebuild && oa && oa.soul === 'S') { healed = Math.min(R.Karma.TUNE.FELL, p.maxHp - p.hp); p.hp += healed; }
    var low7 = oa && oa.soul && !cold ? Math.min(R.Karma.TUNE.LOW7[oa.soul], p.maxHp) : 0;
    if (!rebuild && p.hp < low7) { healed += low7 - p.hp; p.hp = low7; }
    r = rivalFighter(run, D);
    if (fin === 'S' && !cold) r.hp = Math.max(1, r.hp - T.CUT_HP);
    if (run.broke7) r.hp = r.maxHp = r.maxHp + R.Karma.TUNE.BETRAYED;
    if (oa && R.Press7) r.hp -= R.Press7.carried(oa, r.hp);      // press7: what fell on him was more than that body could hold
    if (old) {                                   // same duel: per-duel caps and charges carry over
      var key;                                   // (not k: that is the phase number)
      for (key in old.r.counters) r.counters[key] = old.r.counters[key];
      for (key in old.r.charges) r.charges[key] = old.r.charges[key];
    }
    applySpent(r, s.spent.r);
    if (soul7(run) === 'S' && k === R.Karma.TUNE.SHARED && !rebuild) {      // one life for two: a little more of it yours: yours is what you bring
      r.hp = Math.max(8, Math.round(p.hp * R.Karma.TUNE.LIFE / (1 - R.Karma.TUNE.LIFE))); r.maxHp = r.hp + p.hp;
    }
    run.phase = k;
    run.stage = 'duel';
    run.pending = null;
    run.pHp = p.hp;
    run.duel = R.Combat.newDuel(duelOpts(run, D, 7, k, p, r, R.Altar.make({
      act: D.act, law: D.law, rule: ruleFor(run), fierce: !!(cause7(run, k) || {}).met, play: D.act === 4 && !R.Karma.pure(run.scars) ? R.Karma.replay(run.scars, run.again7 ? run.seed : null) : null, grim: R.Karma.blow(run.scars, 5) === 'S', hunt: !!run.hunt7, caught: oa && oa.hunt ? oa.hunt.caught : 0, order: oa && oa.hunt ? oa.hunt.order : null, soul: soul7(run), left: leftBy(run, k), move: old ? old.r.moves[old.r.moves.length - 1] : null, mine: old ? old.p.moves[old.p.moves.length - 1] : null, stage: k, places: D.act === 4 && mixed7(run) && formOr(run.form7) && run.form7.length > 5 ? run.form7 : null, safe: oa ? oa.safe : 0, least: leastOf(run), seed: run.seed, trait: R.Karma.trait(run.scars), maxR: D.maxR, hard: D.hard, bel: oa ? oa.bel : null, true9: !oa || !!oa.true9, deeds: oa ? oa.deeds : null, stain: k === R.Karma.TUNE.LAST_G ? num(run.stain7, 0) : 0, true1: R.Forge.vow(run) === 'F', five: R.Karma.blow(run.scars, 5), stolen: D.act === 3 ? favourite(s) : null, late: before, wheel: oa && oa.wheel ? oa.wheel : run.wheel7, habit: oa ? oa.habit : R.Altar.habits(run.seed), lesson: oa ? oa.lesson : R.Lesson7.fresh(run.lesson7),
      pP: oa && fin !== 'G' ? Math.floor(oa.poise.p * T.CARRY_P) : 0, rP: fin === 'F' ? T.CUT_POISE : 0, shut: k <= R.Altar.SHUTS ? shut[k] : null
    })));
    if (k === 2 && oa && oa.six && (kept = R.Forge.armKeep(p, r, run, false, true))) run.duel.pendingEvents.push({ t: 'keep', kind: kept.kind, n: kept.n });
    if (R.Things7) R.Things7.begin(run, run.duel, old);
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
    if (sealed && d) sig.slip = R.Forge.noteSlip(run, d, result.turn, sealed);
    if (sealed && d && d.n === 7 && d.altar && !d.altar.soul && sealed.shown !== false && sealed.tell) d.altar.hid = sealed.honest === false && !sig.slip;      // a lie without its sign: the next one has it
    if (sealed && d && d.n === 7 && d.altar && !d.altar.soul && !result.play && !result.six && (result.beat === null || result.beat === undefined)) {
      if (!isObj(run.lean7)) run.lean7 = {};
      R.Lesson7.note(run.lean7, result, d.r.moves.length > 1 ? d.r.moves[d.r.moves.length - 2] : null, sealed.shown !== false ? sealed.tell : null);
    }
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
      if (sealed.tell && sealed.shown !== false) { s.tells++; if (pm === R.LOSES_TO[sealed.tell]) s.trusted++; }
      if (sealed.honest === false) {
        if (result.winner === 'p') { s.liesCaught++; c.liesCaught++; sig.lieCaught = true; }
        else if (result.winner === 'r') { s.liesWorked++; sig.lieWorked = true; }
      }
    }

    s.lastMove = pm;
    sig.page = R.Pages.note(run, meta, result);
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
  var FIRE_ONLY = ['ember_hoard', 'ash_of_forgetting'], NEEDS_BLEED = ['salt_the_wound', 'carrion_comfort'], BLEEDERS = ['serrated_edge', 'paper_cuts', 'open_vein', 'relic_rusty_nail'];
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

  function handSize(run) {                         // cards the fire lays out, before the finishing blow adds one
    var x = { run: run, side: 'p', size: OFFER_SIZE, events: [] }, i, b;
    for (i = 0; i < run.pBoons.length; i++) { b = byId(run.pBoons[i]); if (b && b.hooks.onDraft) b.hooks.onDraft(x); }
    return x.size;
  }
  // rare: a keystone lies among them (R.Boons: key).
  // kind: the character of the last ending. All cards but one are of its kind (R.Karma.TAGS), as far as there are enough.
  function buildChoices(run, meta, rng, extra, rare, kind) {
    var bonfire = run.duelN, i, b;
    var weights = RARITY_WEIGHTS[bonfire] || RARITY_WEIGHTS[6];
    var all = pool(meta, 'p').filter(function (c) { return !has(run.pBoons, c.id) && !has(run.rBoons, c.id); }), avail = all.filter(function (c) { return !c.key; });
    var good = avail.filter(function (c) { return useful(c.id, run.pBoons, bonfire); });
    // a card left lying at one of the last two fires stays away while there are enough others
    var left = isObj(run.passed) ? run.passed : {}, other = good.filter(function (c) { return !(left[c.id] >= bonfire - 2); });
    if (other.length >= 2 * OFFER_MAX) good = other;
    var size = Math.min(OFFER_MAX, handSize(run) + extra), out, tags = R.Karma.TAGS[kind];
    var fam = tags ? good.filter(function (c) { return c.tags.some(function (t) { return tags.indexOf(t) >= 0; }); }) : [];
    out = drawN(fam.length >= size - 1 ? fam : good, size - 1, weights, rng, true);
    out = out.concat(drawN(good.filter(function (c) { return out.indexOf(c) < 0 && !(c.active && out.some(function (o) { return !!o.active; })); }), size - out.length, weights, rng, true));
    if (out.length < size) {                                       // too few left: the offer stays full all the same
      var act = out.some(function (c) { return !!c.active; });
      out = out.concat(drawN(avail.filter(function (c) { return out.indexOf(c) < 0 && !(act && c.active); }), size - out.length, weights, rng, true));
    }
    if (rare) {
      b = all.filter(function (c) { return c.key && !(left[c.id] >= bonfire - 2); });
      if (b.length && out.length) out[0] = rng.pick(b);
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
  var KEY_FIRES = [2, 4];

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

    // 0. what the finishing blow gives
    var sc = run.scars || [], blow = sc.length ? sc[sc.length - 1].blow : null, gift;
    gift = R.Forge.reward(Object.assign({}, run, { scars: sc.slice(0, -1) }), blow, handSize(run) >= OFFER_MAX);

    // 1. rest
    var met = sc.length && R.Karma.met(sc[sc.length - 1].room, sc[sc.length - 1].way) ? R.Karma.TUNE.GIFT : 0, twice = met ? 2 : 1;
    if (gift === 'vigor') run.pMaxHp += R.Forge.VIGOR * twice;
    run.pMaxHp += met;
    var x = {
      run: run, side: 'p', self: { hp: run.pHp, maxHp: run.pMaxHp },
      low: isLow(run.pHp, run.pMaxHp), heal: Math.max(R.Run.HEAL, R.Run.FIRE - run.pHp) + met + (gift === 'heal' ? R.Forge.HEAL * twice : gift === 'vigor' ? R.Forge.VIGOR * twice : 0), events: []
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
    if (gift === 'deny') pick = { id: null, why: null };            // the dice are drawn all the same
    if (pick.id) run.rBoons.push(pick.id);
    var choices = buildChoices(run, meta, rng, gift === 'card' ? 1 : 0, gift === 'rare' || gift === 'card' && met > 0 || KEY_FIRES.indexOf(run.duelN) >= 0, blow);
    // behind the second door it takes something else (takeDoor)
    var doors = R.Forge.doors(run, run.duelN), other = doors && gift !== 'deny' ? rivalDraft(run, meta, dossier || null, rng, choices, run.rBoons.filter(function (id) { return id !== pick.id; })) : null;
    run.rngState = rng.state();
    // Two choices at a fire, never three: a card, and before it either its pages (after fights 1, 3 and 5) or the doors (2 and 4).
    // Without doors, in the first run, the pages come from the second fire on. Their own dice: the drafts stay as they were.
    var ink = R.RNG.create((num(run.seed, 1) ^ (run.duelN * 0x9e3779b1)) >>> 0), even = run.duelN % 2 === 0;
    var pages = (run.freeRoad ? even : run.duelN === 1) ? null : R.Pages.table(run, run.duelN, ink), wrote = run.freeRoad && even ? R.Pages.write(run, run.duelN, ink) : 0;
    if (pages) doors = other = null;

    run.offer = {
      pages: pages,                               // what it wrote about you: one of them burns (R.Pages.burn), or null
      wrote: wrote,                               // pages it added by itself, at a fire with doors
      rivalPick: pick.id, rivalWhy: pick.why, choices: choices, healed: healed,
      gift: gift,                                 // what the finishing blow gave: 'card' | 'rare' | 'heal' | 'vigor' | 'deny' | null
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
    if (room === o.doors[1] && o.other && o.rivalPick) {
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
    if (run.offer.pages) R.Pages.burn(run, meta ? repair(meta) : null, run.offer.pages.length - 1);      // not asked: the newest goes
    if (ch.length) {
      run.pBoons.push(boonId);
      if (!isObj(run.passed)) run.passed = {};
      ch.forEach(function (id) { if (id !== boonId) run.passed[id] = run.duelN; });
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

    R.Pages.finish(run, meta);
    if (won) meta.bosses.wins[BOSSES[0].id] = num(meta.bosses.wins[BOSSES[0].id], 0) + 1;   // no new faces: `face` stays null

    // The seventh fight remembers how it went: closed finishers, the law, the ending; a win earns the next law.
    var al = meta.altar, law = null, fk, f7 = finsOf(run.fin7);
    if (run.duelN >= 7 && run.duel) {
      al.seen++;
      al.last = lawOr(run.law, al.last);
      if (formOr(run.form7)) { al.open = run.form7[0]; al.pair2 = al.pair; al.pair = pairOr(run.form7.slice(1, 3)); }
      for (fk = 1; fk <= 5; fk++) if (f7[fk]) al.fin[fk] = f7[fk];
      if (!soul7(run)) al.lesson = R.Lesson7.learn(run.lean7) || al.lesson;       // won or lost, it takes one thing of yours along
      if (won) {
        al.end = R.Altar.choose(run.duel.altar && run.duel.altar.fin, null);
        if (al.law < R.Altar.LAWS.length) { al.law++; law = R.Altar.LAWS[al.law - 1].id; al.hi = Math.max(hiOf(al.hi), al.law); }
      }
    }

    if (won && isObj(run.seg) && run.duel && run.duel.altar && moveOr(run.duel.altar.fin)) run.seg.kill = run.duel.altar.fin;      // it remembers the ending you chose, not the hit before it
    var made = R.Forge.finish(run, meta, won);   // { key, first, rec, land } when the run reached the altar
    if (made) made = { key: made.key, first: made.first, land: made.land };
    var firstWin = won && m.wins === 1;
    run.finished = { unlocks: ids, firstWin: firstWin, outcome: outcome, face: null, law: law, made: made };
    return { unlocks: entriesFor(ids), firstWin: firstWin, face: null, law: law, made: made };
  }

  R.Run = {
    PLAYER_MAX_HP: PLAYER_MAX_HP,
    HEAL: HEAL,
    FIRE: FIRE,
    PHASE2_HEAL: PHASE2_HEAL,
    BREATH_MIX: 12, BREATH_LESS: 2, BREATH_MIN: 2,
    breath: breath,
    DUELS: DUELS,
    UNLOCKS: UNLOCKS,
    BOSSES: BOSSES,
    MOVEMENTS: MOVEMENTS,
    MIDDLE: MIDDLE, OPENINGS: OPENINGS,
    LEADS: LEADS,
    forgeOf: forgeOf,
    cause7: cause7, soul7: soul7,
    build7: build7,
    omen: omen,
    RULES: RULES,
    bossIndex: bossIndex,
    bossOf: bossOf,
    phaseCount: phaseCount, lie7: lie7, mixed7: mixed7, leftBy: leftBy,
    tell: tell,
    ruleFor: ruleFor,
    WHEN: WHEN, LOCAL: LOCAL, COUNTED: COUNTED, laterOf: laterOf,
    RETURNS: RETURNS,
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
    pick: pick, handSize: handSize, OFFER_MAX: OFFER_MAX,
    takeDoor: takeDoor,
    finish: finish
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
