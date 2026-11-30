// SHOW ME MY RIVAL — NEON HIGH (pure rules module: zero DOM / clock / randomness).
// Reference Rival Plugin built on R.Rivals (Rival Arena SDK).
(function (R) {
  'use strict';

  var H = (R.Boons && R.Boons.helpers) || {};
  var fire = H.fire, cappedHeal = H.cappedHeal;
  var C = 'common', U = 'uncommon', RA = 'rare';

  var AMPS = [
    { k: 1, id: 'amp_100', label: '100V', name: 'Live Wire', hotBonus: 1, hotFocus: 0, floorFrom: 0, hpFrom: 0, callsFrom: 0, headStart: false },
    { k: 2, id: 'amp_220', label: '220V', name: 'Overdrive', hotBonus: 2, hotFocus: 0, floorFrom: 4, hpFrom: 5, callsFrom: 0, headStart: false },
    { k: 3, id: 'amp_440', label: '440V', name: 'High Voltage', hotBonus: 2, hotFocus: 1, floorFrom: 4, hpFrom: 5, callsFrom: 5, headStart: true }
  ];
  var AMP_MAX = AMPS.length;
  var DUEL_NAMES = ['The Arcade', 'Static', 'Flicker', 'Feedback', 'Surge', 'Blackout', 'The Prism'];
  var HP = [6, 7, 8, 9, 9, 10, 6];
  var EXPLOIT = [0.35, 0.55, 0.70, 0.80, 0.90, 0.96, 1.00];
  var HONESTY = [0.90, 0.82, 0.72, 0.62, 0.52, 0.42, 0.38];

  var BOSS = {
    id: 'neon_prism',
    name: 'Neon High',
    phases: [
      { name: 'The Showman', hp: 6, exploit: 0.92, honesty: 0.40, hotBonus: 1, innate: ['live_wire'], who: 'neon', mask: 'neon', arena: 'neon_nave', music: 'neon_boss', cards: ['neon_showman'] },
      { name: 'Overclock', hp: 5, heal: 3, exploit: 0.98, honesty: 0.36, floor: 1, hotBonus: 2, who: 'neon2', mask: 'neon', arena: 'neon_nave', witch: true, music: 'neon_boss2', change: 'shatter', cards: ['neon_overclock'] },
      { name: 'High Voltage', hp: 5, heal: 3, exploit: 1.00, honesty: 0.34, floor: 2, calls: true, hotBonus: 2, who: 'neon2', mask: 'neon', arena: 'neon_nave', witch: true, music: 'neon_boss2', change: 'swap', cards: ['neon_voltage'] }
    ]
  };

  var BOONS = [
    {
      id: 'live_wire', name: 'Live Wire', rarity: U, who: 'both', tags: ['TEN', 'EXE'], unlock: null,
      desc: 'Win with the Hot Move: gain focus 1',
      hooks: {
        afterExchange: function (x) {
          if (x.won && x.duel && x.duel.hot && x.my === x.duel.hot) {
            if (x.status('self', 'focus', 1)) fire(x, 'live_wire');
          }
        }
      }
    },
    {
      id: 'ground_fault', name: 'Ground Fault', rarity: U, who: 'both', tags: ['RIP', 'TEN'], unlock: null,
      desc: 'Beat the Hot Move: +1 damage and gain fortify 1',
      hooks: {
        outDamage: function (x) {
          if (x.duel && x.duel.hot && x.their === x.duel.hot) {
            fire(x, 'ground_fault', { n: 1 });
            return x.dmg + 1;
          }
          return x.dmg;
        },
        afterExchange: function (x) {
          if (x.won && x.duel && x.duel.hot && x.their === x.duel.hot) x.status('self', 'fortify', 1);
        }
      }
    },
    {
      id: 'feedback_loop', name: 'Feedback Loop', rarity: RA, who: 'both', tags: ['CHA', 'TEN'], unlock: null,
      desc: 'Clash on the Hot Move: 2 pips and heal 1 (2 per duel)',
      hooks: {
        onClash: function (x) {
          if (x.duel && x.duel.hot && x.my === x.duel.hot) {
            if (x.tension < 3 && x.pips < 2) x.pips = 2;
            cappedHeal(x, 'feedback_loop', 2);
            fire(x, 'feedback_loop');
          }
        }
      }
    },
    {
      id: 'prism_counter', name: 'Prism Break', rarity: U, who: 'player', tags: ['INF', 'CHA'], unlock: null,
      desc: 'Beat foe Hot Move: seal that move 1 turn, heal 1 (2/duel)',
      hooks: {
        afterExchange: function (x) {
          if (x.won && x.duel && x.duel.hot && x.their === x.duel.hot) {
            var fired = false;
            if (x.status('foe', 'sealed', 1, { move: x.their })) fired = true;
            if (cappedHeal(x, 'prism_counter', 2)) fired = true;
            if (fired) fire(x, 'prism_counter');
          }
        }
      }
    },
    {
      id: 'static_cloak', name: 'Static Cloak', rarity: C, who: 'rival', tags: ['RIP', 'CHA'], unlock: null,
      desc: 'Takes -1 from non-Hot wins, +1 from Hot wins',
      hooks: {
        inDamage: function (x) {
          if (!x.duel || !x.duel.hot) return x.dmg;
          if (x.their === x.duel.hot) { fire(x, 'static_cloak', { n: 1 }); return x.dmg + 1; }
          if (x.dmg > 0) { fire(x, 'static_cloak', { n: -1 }); return x.dmg - 1; }
          return x.dmg;
        }
      }
    },
    {
      id: 'short_circuit', name: 'Short Circuit', rarity: RA, who: 'rival', tags: ['TRK', 'EXE'], unlock: null,
      desc: 'Wins with the Hot Move apply bleed 2',
      hooks: {
        afterExchange: function (x) {
          if (x.won && x.duel && x.duel.hot && x.my === x.duel.hot) {
            fire(x, 'short_circuit');
            x.status('foe', 'bleed', 2);
          }
        }
      }
    },
    {
      id: 'relic_tuning_fork', name: 'Tuning Fork', rarity: RA, who: 'player', tags: ['TEN'], unlock: 'neon_first_win',
      relic: true,
      desc: 'First Hot Move win each duel: +1 dmg and heal 1',
      hooks: {
        duelStart: function (x) { x.self.counters.relic_tuning_fork = 0; },
        outDamage: function (x) {
          if (x.duel && x.duel.hot && x.my === x.duel.hot && !x.self.counters.relic_tuning_fork) {
            fire(x, 'relic_tuning_fork', { n: 1 });
            return x.dmg + 1;
          }
          return x.dmg;
        },
        afterExchange: function (x) {
          if (x.won && x.duel && x.duel.hot && x.my === x.duel.hot && !x.self.counters.relic_tuning_fork) {
            x.self.counters.relic_tuning_fork = 1;
            x.heal(1);
          }
        }
      }
    }
  ];

  var UNLOCKS = [
    { id: 'neon_first_win', type: 'relic', ref: 'relic_tuning_fork', name: 'Tuning Fork', how: 'Beat Neon High.', check: function (m) { return !!(m.neon && m.neon.wins >= 1); } },
    { id: 'neon_first_win', type: 'mask', ref: 'neon', name: 'Neon Visor', how: 'Beat Neon High.', check: function (m) { return !!(m.neon && m.neon.wins >= 1); } },
    { id: 'neon_first_win', type: 'arena', ref: 'neon_nave', name: 'Neon Nave', how: 'Beat Neon High.', check: function (m) { return !!(m.neon && m.neon.wins >= 1); } }
  ];

  function num(v, d) { return typeof v === 'number' && v === v && isFinite(v) ? v : d; }
  function clampAmp(v) { v = Math.floor(num(v, 1)); return v < 1 ? 1 : v > AMP_MAX ? AMP_MAX : v; }

  function defaultMeta() {
    return { runs: 0, wins: 0, deaths: 0, bestDuel: 0, ampMax: 2, ampSel: 1, ampWins: [0, 0, 0, 0], bestAmp: 0 };
  }
  function repairMeta(raw) {
    var ne = raw && typeof raw === 'object' ? raw : defaultMeta(), k;
    ne.runs = Math.max(0, Math.floor(num(ne.runs, 0)));
    ne.wins = Math.max(0, Math.floor(num(ne.wins, 0)));
    ne.deaths = Math.max(0, Math.floor(num(ne.deaths, 0)));
    ne.bestDuel = Math.max(0, Math.min(8, Math.floor(num(ne.bestDuel, 0))));
    ne.ampMax = Math.max(2, Math.min(AMP_MAX, Math.floor(num(ne.ampMax, 2))));
    ne.ampSel = Math.min(clampAmp(ne.ampSel), ne.ampMax);
    if (!Array.isArray(ne.ampWins)) ne.ampWins = [0, 0, 0, 0];
    var best = 0;
    for (k = 0; k <= AMP_MAX; k++) {
      ne.ampWins[k] = Math.max(0, Math.floor(num(ne.ampWins[k], 0)));
      if (k >= 1 && ne.ampWins[k] > 0) best = k;
    }
    ne.ampWins.length = AMP_MAX + 1;
    ne.bestAmp = Math.max(best, Math.min(AMP_MAX, Math.floor(num(ne.bestAmp, 0))));
    return ne;
  }

  R.Rivals.register({
    id: 'neon',
    name: 'NEON HIGH',
    shortName: 'NEON',
    tagline: 'OVERCLOCK DUELS · HOT MOVE',
    accent: 31,
    brainKey: 'neonBrain',
    metaKey: 'neon',
    tiers: AMPS,
    duelNames: DUEL_NAMES,
    boss: BOSS,
    boons: BOONS,
    unlocks: UNLOCKS,
    defaultMeta: defaultMeta,
    repairMeta: repairMeta,
    tierMax: function (meta) { return repairMeta(meta.neon).ampMax; },
    tierSel: function (meta) { return repairMeta(meta.neon).ampSel; },
    setTierSel: function (meta, k) {
      var ne = repairMeta(meta.neon);
      ne.ampSel = Math.min(clampAmp(k), ne.ampMax);
      meta.neon = ne;
    },
    tierWins: function (meta, k) { return (meta.neon && meta.neon.ampWins && meta.neon.ampWins[k]) || 0; },
    tierUnlockCard: function () {
      var TN = (R.Text && R.Text.neon) || {};
      return { id: 'neon_amp_3', type: 'face', ref: 'neon', name: '440V CIRCUIT', how: TN.ampUnlocked || '440V High Voltage is live!' };
    },
    onCreate: function (run, meta) {
      meta.neon = repairMeta(meta.neon);
      meta.neon.runs++;
    },
    cfg: function (out, run, duel, info) {
      var amp = info.tier || AMPS[0], def = info.def, n = info.n, fin = info.fin;
      if (!fin) {
        out.rivalHp = HP[n - 1];
        out.exploit = EXPLOIT[n - 1];
        out.honesty = HONESTY[n - 1];
        out.name = DUEL_NAMES[n - 1];
      }
      out.hot = 'S';
      out.hotBonus = Math.max(amp.hotBonus, def ? num(def.hotBonus, 1) : 1);
      out.hotFocus = amp.hotFocus;
      if (amp.floorFrom > 0 && n >= amp.floorFrom && out.floor < 1) out.floor = 1;
      if (amp.hpFrom > 0 && n >= amp.hpFrom) out.rivalHp += 1;
      if (amp.callsFrom > 0 && n >= amp.callsFrom) out.calls = true;
      out.who = (def && def.who) || 'neon';
      out.mask = (def && def.mask) || 'neon';
      out.arena = (def && def.arena) || 'neon_nave';
      out.music = (def && def.music) || (fin ? 'neon_boss' : 'neon_drone');
    },
    draftMult: function (cand) {
      return cand.rival === 'neon' ? 1.45 : 1;
    },
    onFinish: function (run, meta, res) {
      var ne = meta.neon = repairMeta(meta.neon), tierUnlocked = 0;
      if (res.reached > ne.bestDuel) ne.bestDuel = res.reached;
      if (res.won) {
        ne.wins++;
        var ak = clampAmp(res.tier);
        ne.ampWins[ak] = num(ne.ampWins[ak], 0) + 1;
        if (ak > ne.bestAmp) ne.bestAmp = ak;
        if (ne.ampMax < AMP_MAX) { ne.ampMax = AMP_MAX; tierUnlocked = AMP_MAX; }
      } else if (res.died) {
        ne.deaths++;
      }
      return { tierUnlocked: tierUnlocked };
    }
  });

  // Backwards-compat exports on R.Run for existing scripts/tools
  if (R.Run) {
    R.Run.AMPS = AMPS;
    R.Run.NEON_BOSS = BOSS;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
