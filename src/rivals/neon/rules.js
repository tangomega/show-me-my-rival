// SHOW ME MY RIVAL — NEON HIGH (pure rules module: zero DOM / clock / randomness).
// Signature system: Overclock Hot Move + Shared 3-Pip Capacitor (Ground Discharge & Overload Surge).
(function (R) {
  'use strict';

  var H = (R.Boons && R.Boons.helpers) || {};
  var fire = H.fire, cappedHeal = H.cappedHeal;
  var C = 'common', U = 'uncommon', RA = 'rare';

  var AMPS = [
    { k: 1, id: 'amp_100', label: '100V', name: 'Live Wire', hotBonus: 1, hotFocus: 0, floorFrom: 0, hpFrom: 0, callsFrom: 0, startCharge: 0, chargeFloorFrom: 0, healCut: 0, headStart: false },
    { k: 2, id: 'amp_220', label: '220V', name: 'Overdrive', hotBonus: 2, hotFocus: 0, floorFrom: 4, hpFrom: 5, callsFrom: 0, startCharge: 0, chargeFloorFrom: 0, healCut: 0, headStart: false },
    { k: 3, id: 'amp_440', label: '440V', name: 'High Voltage', hotBonus: 2, hotFocus: 1, floorFrom: 4, hpFrom: 5, callsFrom: 5, startCharge: 0, chargeFloorFrom: 0, healCut: 0, headStart: true },
    { k: 4, id: 'amp_880', label: '880V', name: 'Arc Reactor', hotBonus: 2, hotFocus: 1, floorFrom: 3, hpFrom: 4, callsFrom: 4, startCharge: 1, chargeFloorFrom: 4, healCut: 1, headStart: true }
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
      {
        name: 'The Showman', hp: 6, exploit: 0.90, honesty: 0.42, hotBonus: 1,
        startCharge: 1, chargeFloor: 0, circuitMode: 'showman',
        innate: ['live_wire'], who: 'neon', mask: 'neon', arena: 'neon_nave',
        music: 'neon_boss', cards: ['neon_showman']
      },
      {
        name: 'Overclock', hp: 6, heal: 3, exploit: 0.96, honesty: 0.38, floor: 1, hotBonus: 2,
        startCharge: 2, chargeFloor: 0, circuitMode: 'overclock',
        who: 'neon2', mask: 'neon', arena: 'neon_nave', witch: true,
        music: 'neon_boss2', change: 'shatter', cards: ['neon_overclock']
      },
      {
        name: 'High Voltage', hp: 6, heal: 3, exploit: 1.00, honesty: 0.34, floor: 2, calls: true, hotBonus: 2,
        startCharge: 3, chargeFloor: 1, circuitMode: 'apex',
        who: 'neon2', mask: 'neon', arena: 'neon_nave', witch: true,
        music: 'neon_boss3', change: 'swap', cards: ['neon_voltage']
      }
    ]
  };

  function addExtraCharge(duel, n) {
    if (!duel || !(n > 0)) return;
    duel._extraCharge = (duel._extraCharge | 0) + n;
  }

  var BOONS = [
    // ---- Core Neon suite (upgraded for Capacitor synergy) ----
    {
      id: 'live_wire', name: 'Live Wire', rarity: U, who: 'both', tags: ['TEN', 'EXE'], unlock: null,
      desc: 'Win with Hot Move: focus 1 and +1 Charge',
      hooks: {
        afterExchange: function (x) {
          if (x.won && x.duel && x.duel.hot && x.my === x.duel.hot) {
            x.status('self', 'focus', 1);
            addExtraCharge(x.duel, 1);
            fire(x, 'live_wire');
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
      desc: 'Clash on Hot Move: 2 pips, +1 Charge, heal 1 (2/duel)',
      hooks: {
        onClash: function (x) {
          if (x.duel && x.duel.hot && x.my === x.duel.hot) {
            if (x.tension < 3 && x.pips < 2) x.pips = 2;
            addExtraCharge(x.duel, 1);
            cappedHeal(x, 'feedback_loop', 2);
            fire(x, 'feedback_loop');
          }
        }
      }
    },
    {
      id: 'prism_counter', name: 'Prism Break', rarity: U, who: 'player', tags: ['INF', 'CHA'], unlock: null,
      desc: 'Beat foe Hot Move: seal it 1 turn, heal 1 (2/duel)',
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
      desc: 'Takes -1 from cold wins, +1 from Hot wins',
      hooks: {
        inDamage: function (x) {
          if (!x.duel || !x.duel.hot) return x.dmg;
          if (x.their === x.duel.hot) { fire(x, 'static_cloak', { n: 1 }); return x.dmg + 1; }
          if (x.my !== x.duel.hot && x.dmg > 0) { fire(x, 'static_cloak', { n: -1 }); return x.dmg - 1; }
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

    // ---- Expanded v2 Neon Archetypes (6 new boons) ----
    {
      id: 'arc_flash', name: 'Arc Flash', rarity: C, who: 'both', tags: ['EXE', 'TEN'], unlock: null,
      desc: 'Win at Charge 2 or higher: +1 damage',
      hooks: {
        outDamage: function (x) {
          if (x.duel && (x.duel.charge | 0) >= 2) {
            fire(x, 'arc_flash', { n: 1 });
            return x.dmg + 1;
          }
          return x.dmg;
        }
      }
    },
    {
      id: 'surge_breaker', name: 'Surge Breaker', rarity: U, who: 'player', tags: ['RIP', 'GMB'], unlock: null,
      desc: 'Take 3+ damage: gain fortify 1 and +1 Charge',
      hooks: {
        afterExchange: function (x) {
          if (x.lost && x.taken >= 3) {
            x.status('self', 'fortify', 1);
            addExtraCharge(x.duel, 1);
            fire(x, 'surge_breaker');
          }
        }
      }
    },
    {
      id: 'phantom_signal', name: 'Phantom Signal', rarity: U, who: 'player', tags: ['INF', 'TRK'], unlock: null,
      desc: 'Win while foe holds the wire: +1 dmg and +1 Charge',
      hooks: {
        outDamage: function (x) {
          var foeSide = x.side === 'p' ? 'r' : 'p';
          if (x.duel && x.duel.owner === foeSide) {
            fire(x, 'phantom_signal', { n: 1 });
            return x.dmg + 1;
          }
          return x.dmg;
        },
        afterExchange: function (x) {
          var foeSide = x.side === 'p' ? 'r' : 'p';
          if (x.won && x.duel && x.duel.owner === foeSide) addExtraCharge(x.duel, 1);
        }
      }
    },
    {
      id: 'tesla_coil', name: 'Tesla Coil', rarity: RA, who: 'both', tags: ['BLD', 'TEN'], unlock: 'neon_ground_10',
      desc: 'Ground a Hot Move at Charge 2+: apply bleed 2',
      hooks: {
        afterExchange: function (x) {
          if (x.won && x.duel && x.duel.hot && x.their === x.duel.hot && (x.duel.charge | 0) >= 2) {
            if (x.status('foe', 'bleed', 2)) fire(x, 'tesla_coil');
          }
        }
      }
    },
    {
      id: 'phase_shift', name: 'Phase Shift', rarity: RA, who: 'player', tags: ['CHA', 'EXE'], unlock: 'neon_amp2_win',
      desc: 'Win with the Cold move: +1 damage and keep Charge',
      hooks: {
        outDamage: function (x) {
          if (x.duel && x.duel.hot && x.my !== x.duel.hot && x.their !== x.duel.hot) {
            fire(x, 'phase_shift', { n: 1 });
            return x.dmg + 1;
          }
          return x.dmg;
        }
      }
    },
    {
      id: 'volt_siphon', name: 'Volt Siphon', rarity: U, who: 'rival', tags: ['GMB', 'TEN'], unlock: null,
      desc: 'Win at Charge 2+: heal 1 (max 2 per duel)',
      hooks: {
        afterExchange: function (x) {
          if (x.won && x.duel && (x.duel.charge | 0) >= 2) {
            cappedHeal(x, 'volt_siphon', 2);
          }
        }
      }
    },

    // ---- Signature Neon Relic ----
    {
      id: 'relic_tuning_fork', name: 'Tuning Fork', rarity: RA, who: 'player', tags: ['TEN'], unlock: 'neon_first_win',
      relic: true,
      desc: 'Start +1 Charge (yours). First Hot win: +1 dmg, heal 1',
      hooks: {
        duelStart: function (x) {
          x.self.counters.relic_tuning_fork = 0;
          if (x.duel) {
            x.duel.charge = Math.min(3, (x.duel.charge | 0) + 1);
            x.duel.owner = x.side;
            fire(x, 'relic_tuning_fork');
          }
        },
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
    { id: 'neon_first_win', type: 'arena', ref: 'neon_nave', name: 'Neon Nave', how: 'Beat Neon High.', check: function (m) { return !!(m.neon && m.neon.wins >= 1); } },
    { id: 'neon_amp2_win', type: 'boon', ref: 'phase_shift', name: 'Phase Shift', how: 'Beat Neon High at 220V or higher.', check: function (m) { return !!(m.neon && m.neon.bestAmp >= 2); } },
    { id: 'neon_ground_10', type: 'boon', ref: 'tesla_coil', name: 'Tesla Coil', how: "Ground 10 of Neon High's Hot Moves.", check: function (m) { return !!(m.neon && m.neon.grounds >= 10); } }
  ];

  function num(v, d) { return typeof v === 'number' && v === v && isFinite(v) ? v : d; }
  function clampAmp(v) { v = Math.floor(num(v, 1)); return v < 1 ? 1 : v > AMP_MAX ? AMP_MAX : v; }
  function clampCharge(v, fl) {
    v = Math.floor(num(v, 0));
    fl = Math.max(0, Math.min(3, Math.floor(num(fl, 0))));
    return v < fl ? fl : v > 3 ? 3 : v;
  }

  function defaultMeta() {
    return {
      runs: 0, wins: 0, deaths: 0, bestDuel: 0,
      ampMax: 2, ampSel: 1, ampWins: [0, 0, 0, 0, 0], bestAmp: 0,
      hotWins: 0, grounds: 0, overloads: 0
    };
  }
  function repairMeta(raw) {
    var ne = raw && typeof raw === 'object' ? raw : defaultMeta(), k;
    ne.runs = Math.max(0, Math.floor(num(ne.runs, 0)));
    ne.wins = Math.max(0, Math.floor(num(ne.wins, 0)));
    ne.deaths = Math.max(0, Math.floor(num(ne.deaths, 0)));
    ne.bestDuel = Math.max(0, Math.min(8, Math.floor(num(ne.bestDuel, 0))));
    ne.ampMax = Math.max(2, Math.min(AMP_MAX, Math.floor(num(ne.ampMax, 2))));
    ne.ampSel = Math.min(clampAmp(ne.ampSel), ne.ampMax);
    if (!Array.isArray(ne.ampWins)) ne.ampWins = [0, 0, 0, 0, 0];
    var best = 0;
    for (k = 0; k <= AMP_MAX; k++) {
      ne.ampWins[k] = Math.max(0, Math.floor(num(ne.ampWins[k], 0)));
      if (k >= 1 && ne.ampWins[k] > 0) best = k;
    }
    ne.ampWins.length = AMP_MAX + 1;
    ne.bestAmp = Math.max(best, Math.min(AMP_MAX, Math.floor(num(ne.bestAmp, 0))));
    ne.hotWins = Math.max(0, Math.floor(num(ne.hotWins, 0)));
    ne.grounds = Math.max(0, Math.floor(num(ne.grounds, 0)));
    ne.overloads = Math.max(0, Math.floor(num(ne.overloads, 0)));
    return ne;
  }

  function hasBoon(arr, id) { return Array.isArray(arr) && arr.indexOf(id) >= 0; }

  // Register pure display copy for new boons, unlocks, boss rule cards, and 4 voltage tiers
  if (R.Text && typeof R.Text.registerRival === 'function') {
    R.Text.registerRival('neon', {
      boon: {
        arc_flash: { name: 'Arc Flash', flavor: 'Once the air hums, every swing draws lightning.' },
        surge_breaker: { name: 'Surge Breaker', flavor: 'Absorb the shock, bottle it, send it back.' },
        phantom_signal: { name: 'Phantom Signal', flavor: 'Static reveals the bluff before the hand moves.' },
        tesla_coil: { name: 'Tesla Coil', flavor: 'Ground a live wire and leave sparks in the wound.' },
        phase_shift: { name: 'Phase Shift', flavor: 'Step off the rail and strike from the dark.' },
        volt_siphon: { name: 'Volt Siphon', flavor: 'High charge feeds the showman right back.' }
      },
      unlock: {
        neon_amp2_win: { name: 'Overdriven', how: 'Defeat Neon High at 220V or higher.' },
        neon_ground_10: { name: 'Lightning Rod', how: "Ground 10 of Neon High's Hot Moves." }
      },
      rules: {
        neon_showman: { name: 'THE SHOWMAN', line: 'Hot +1 & Focus. Ground it to discharge.' },
        neon_overclock: { name: 'OVERCLOCK', line: 'Hot +2, Tension 1+. Clashes max Charge.' },
        neon_voltage: { name: 'HIGH VOLTAGE', line: 'Tension 2+, Charge 1+. Calls your move.' }
      }
    });
    if (R.Text.neon && R.Text.neon.amps) {
      R.Text.neon.sub = 'OVERCLOCK · CAPACITOR DUELS';
      R.Text.neon.amps.amp_100 = {
        name: '100V · Live Wire',
        rule: 'Hot Move +1. Ground a Hot Move to discharge +Charge dmg.',
        line: 'Ride the glow to build Charge, or Ground my surge.'
      };
      R.Text.neon.amps.amp_220 = {
        name: '220V · Overdrive',
        rule: 'Hot Move +2. Tension 1+ from duel 4. +1 HP from duel 5.',
        line: 'Double the voltage, twice the sting. Ready to spark?'
      };
      R.Text.neon.amps.amp_440 = {
        name: '440V · High Voltage',
        rule: 'Hot +2 & Focus 1. Armed at duel 1. Calls from duel 5.',
        line: 'Full stage wattage. No safety rails, live callouts.'
      };
      R.Text.neon.amps.amp_880 = {
        name: '880V · Arc Reactor',
        rule: 'Start Charge 1 (1+ late). Calls d4, +1 HP d4, -1 heal.',
        line: 'Maximum meltdown. Live reactor, no mercy. Let it burn.'
      };
      R.Text.neon.ampLocked4 = 'Beat 440V High Voltage to unlock 880V.';
      R.Text.neon.ampUnlocked4 = '880V Arc Reactor is live!';
    }
  }

  R.Rivals.register({
    id: 'neon',
    name: 'NEON HIGH',
    shortName: 'NEON',
    tagline: 'OVERCLOCK · CAPACITOR DUELS',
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
    tierUnlockCard: function (tk) {
      var TN = (R.Text && R.Text.neon) || {};
      if (tk >= 4) return { id: 'neon_amp_4', type: 'face', ref: 'neon', name: '880V REACTOR', how: TN.ampUnlocked4 || '880V Arc Reactor is live!' };
      return { id: 'neon_amp_3', type: 'face', ref: 'neon', name: '440V CIRCUIT', how: TN.ampUnlocked || '440V High Voltage is live!' };
    },
    onCreate: function (run, meta) {
      meta.neon = repairMeta(meta.neon);
      meta.neon.runs++;
      run.stats.neonHot = 0;
      run.stats.neonGround = 0;
      run.stats.neonOverload = 0;
    },
    healOf: function (run, base) {
      var amp = AMPS[clampAmp(run.tier !== undefined ? run.tier : run.amp) - 1] || AMPS[0];
      return Math.max(0, base - (amp.healCut || 0));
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
    duelOpts: function (opts, run, D) {
      var amp = AMPS[clampAmp(run.tier !== undefined ? run.tier : run.amp) - 1] || AMPS[0];
      var def = D.n >= 7 ? BOSS.phases[Math.max(0, Math.min(BOSS.phases.length - 1, (D.phase || 1) - 1))] : null;
      var fl = def && def.chargeFloor ? def.chargeFloor : (amp.chargeFloorFrom > 0 && D.n >= amp.chargeFloorFrom ? 1 : 0);
      var sc = Math.max(fl, amp.startCharge || 0, def ? (def.startCharge | 0) : 0);
      opts.startCharge = sc;
      opts.chargeFloor = fl;
      opts.circuitMode = (def && def.circuitMode) || null;
    },
    combat: {
      onDuelStart: function (duel, opts) {
        var fl = clampCharge(opts && opts.chargeFloor, 0);
        duel.chargeFloor = fl;
        duel.charge = clampCharge(opts && opts.startCharge, fl);
        duel.owner = null;
        duel.circuitMode = (opts && opts.circuitMode) || null;
      },
      onDamage: function (duel, w, wm, dmg, res, ev) {
        if (!duel.hot) return dmg;
        var lm = w === 'p' ? res.rm : res.pm;
        var ch = duel.charge | 0;
        if (wm === duel.hot && ch >= 3) {
          res.overload = w;
          ev.push({ t: 'overload', side: w, n: 1 });
          return dmg + 1;
        }
        if (lm === duel.hot && ch > 0) {
          res.groundWin = w;
          res.groundDmg = ch;
          ev.push({ t: 'ground', side: w, n: ch });
          return dmg + ch;
        }
        return dmg;
      },
      onWin: function (duel, w, wm, res, ev, applyStatus) {
        if (res.groundWin === w && (duel.charge | 0) >= 3 && duel[w] && duel[w].hp > 0) {
          applyStatus(w, 'fortify', 1);
        }
      },
      afterResolve: function (duel, pm, rm, res, ev) {
        if (!duel.hot) return;
        var ch = duel.charge | 0;
        var fl = duel.chargeFloor | 0;
        var extra = duel._extraCharge | 0;
        if (duel._extraCharge !== undefined) delete duel._extraCharge;
        res.chargeBefore = ch;
        var hot = res.hotBefore;
        if (res.clash) {
          if (duel.circuitMode === 'overclock') {
            ch = 3;
            res.arcSurge = true;
          } else if (pm === hot) {
            ch = Math.min(3, ch + 1);
            res.arcSurge = true;
          }
        } else if (res.winner) {
          var w = res.winner;
          var wm = w === 'p' ? pm : rm;
          var lm = w === 'p' ? rm : pm;
          if (wm === hot) {
            duel.owner = w;
            ch = res.overload ? Math.max(fl, 1) : Math.min(3, ch + 1);
          } else if (lm === hot) {
            duel.owner = w;
            ch = res.groundDmg > 0 ? fl : Math.min(3, ch + 1);
          } else {
            var keep = hasBoon(duel[w].boons, 'phase_shift');
            if (!keep) ch = Math.max(fl, ch - 1);
          }
          if (duel.circuitMode === 'apex') {
            if (res.called === 'hit') { ch = Math.min(3, ch + 1); duel.owner = 'r'; }
            else if (res.called === 'miss') { ch = Math.min(3, ch + 1); duel.owner = 'p'; }
          }
        }
        if (extra > 0) ch = Math.min(3, ch + extra);
        ch = clampCharge(ch, fl);
        duel.charge = ch;
        res.chargeAfter = ch;
        if (res.arcSurge) ev.push({ t: 'arc', n: ch });
      }
    },
    onRecord: function (run, meta, res) {
      if (!res) return;
      var ne = meta.neon = repairMeta(meta.neon);
      var s = run.stats;
      if (res.hotWin === 'p') {
        s.neonHot = (s.neonHot | 0) + 1;
        ne.hotWins++;
      }
      if (res.groundWin === 'p') {
        s.neonGround = (s.neonGround | 0) + 1;
        ne.grounds++;
      }
      if (res.overload === 'p') {
        s.neonOverload = (s.neonOverload | 0) + 1;
        ne.overloads++;
      }
    },
    draftMult: function (cand, run, ev) {
      var m = cand.rival === 'neon' ? 1.45 : 1;
      var pb = (run && run.pBoons) || [], s = (run && run.stats) || {};
      var hotPlayer = hasBoon(pb, 'live_wire') || hasBoon(pb, 'arc_flash') || hasBoon(pb, 'relic_tuning_fork') || (s.neonHot | 0) >= 3;
      var groundPlayer = hasBoon(pb, 'ground_fault') || hasBoon(pb, 'prism_counter') || hasBoon(pb, 'surge_breaker') || (s.neonGround | 0) >= 3;
      var id = cand.id;
      if (hotPlayer) {
        if (id === 'ground_fault') m *= 2.4;
        else if (id === 'tesla_coil') m *= 2.1;
        else if (id === 'static_cloak') m *= 1.6;
      }
      if (groundPlayer) {
        if (id === 'short_circuit') m *= 2.0;
        else if (id === 'volt_siphon') m *= 1.9;
        else if (id === 'arc_flash') m *= 1.7;
      }
      if (ev && ev.lowHp && (id === 'arc_flash' || id === 'short_circuit')) m *= 1.7;
      if (ev && ev.tags && ((ev.tags.TEN || 0) >= 2 || (ev.tags.CHA || 0) >= 2)) {
        if (id === 'feedback_loop' || id === 'volt_siphon') m *= 1.8;
      }
      return m;
    },
    onFinish: function (run, meta, res) {
      var ne = meta.neon = repairMeta(meta.neon), tierUnlocked = 0;
      if (res.reached > ne.bestDuel) ne.bestDuel = res.reached;
      if (res.won) {
        ne.wins++;
        var ak = clampAmp(res.tier);
        ne.ampWins[ak] = num(ne.ampWins[ak], 0) + 1;
        if (ak > ne.bestAmp) ne.bestAmp = ak;
        if (ne.ampMax < 3) { ne.ampMax = 3; tierUnlocked = 3; }
        else if (ak >= 3 && ne.ampMax < AMP_MAX) { ne.ampMax = AMP_MAX; tierUnlocked = AMP_MAX; }
      } else if (res.died) {
        ne.deaths++;
      }
      return { tierUnlocked: tierUnlocked };
    }
  });

  if (R.Run) {
    R.Run.AMPS = AMPS;
    R.Run.NEON_BOSS = BOSS;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
