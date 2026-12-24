// SHOW ME MY RIVAL — boons (36) + relics (6). Pure data table with hook functions (runs under Node).
// Hooks are looked up by boon id at call time; nothing here is ever stored on game state.
//
// Hook argument `x` (built by R.Combat / R.Run):
//   duel, self, foe, side, my, their, dmg, won, lost, clash, tension, events   (contract fields)
//   base        base damage of the exchange (3/2/2)
//   taken/dealt final damage this fighter took / dealt in the exchange (afterExchange)
//   pips        onClash: pips this clash will add (a hook may raise it)
//   brokeFoe / brokeSelf   a guard break was inflicted this exchange (afterExchange)
//   foeBleeding / selfBleeding   bleed status as it was BEFORE the exchange
//   status(target:'self'|'foe', name, n, opts) -> bool   apply a status through the combat rules
//   heal(n) -> healed   heal self (capped at max HP)        cancelBreak() -> bool
//   onRest:  { run, side:'p', self:{hp,maxHp}, low, heal (mutable), events }
//   onDraft: { run, side:'p', size (mutable), events }
(function (R) {
  'use strict';

  var C = 'common', U = 'uncommon', RA = 'rare';

  function low(f) { return f.hp <= Math.ceil(f.maxHp / 3); }
  function prev(f, k) { var m = f.moves; return m.length >= k ? m[m.length - k] : null; }
  function fire(x, id, extra) {
    var e = { t: 'boon', side: x.side, id: id };
    if (extra) { for (var k in extra) e[k] = extra[k]; }
    x.events.push(e);
  }
  function intel(x) { return (x.duel && x.duel.intel) || {}; }
  // Capped heal with a per-duel counter. Only counts when HP actually moved.
  function cappedHeal(x, id, max) {
    var c = x.self.counters;
    if ((c[id] || 0) >= max) return 0;
    var h = x.heal(1);
    if (h > 0) { c[id] = (c[id] || 0) + 1; fire(x, id, { n: h }); }
    return h;
  }

  var list = [];
  var byId = {};

  function def(id, name, rarity, who, tags, unlock, desc, active, hooks, relic) {
    var b = {
      id: id, name: name, desc: desc, rarity: rarity, who: who, relic: !!relic,
      tags: tags, unlock: unlock || null, active: active || null, hooks: hooks || {}
    };
    list.push(b);
    byId[id] = b;
  }

  // ---------------------------------------------------------------- both (21)

  def('coiled_riposte', 'Coiled Riposte', U, 'both', ['RIP', 'EXE'], null,
    'Guard, then Strike: that Strike deals +2', null, {
      outDamage: function (x) {
        if (x.my === 'S' && prev(x.self, 1) === 'G') { fire(x, 'coiled_riposte', { n: 2 }); return x.dmg + 2; }
        return x.dmg;
      }
    });

  def('thorned_guard', 'Thorned Guard', C, 'both', ['RIP'], null,
    'Your Guard deals +1 when it stops a Strike', null, {
      outDamage: function (x) {
        if (x.my === 'G') { fire(x, 'thorned_guard', { n: 1 }); return x.dmg + 1; }
        return x.dmg;
      }
    });

  def('stone_patience', 'Stone Patience', C, 'both', ['RIP', 'TEN'], null,
    'Guard without being hurt: the next hit on you does 1 less', null, {
      afterExchange: function (x) {
        if (x.my === 'G' && x.taken === 0 && x.self.status.fortify < 1) {
          fire(x, 'stone_patience');
          x.status('self', 'fortify', 1, { max: true });
        }
      }
    });

  def('iron_oath', 'Iron Oath', U, 'both', ['RIP'], 'reach_5',
    'The first time your guard would break each duel, it holds', null, {
      afterExchange: function (x) {
        if (x.brokeSelf && !x.self.counters.iron_oath) {
          if (x.cancelBreak()) { x.self.counters.iron_oath = 1; fire(x, 'iron_oath'); }
        }
      }
    });

  def('resonance', 'Resonance', C, 'both', ['TEN'], null,
    'Each clash lights 2 pips instead of 1', null, {
      onClash: function (x) {
        if (x.tension < 3 && x.pips < 2) { x.pips = 2; fire(x, 'resonance'); }
      }
    });

  def('ash_veil', 'Ash Veil', U, 'both', ['TEN', 'RIP'], 'reach_5',
    'Lit pips add up to 2 less to hits on you', null, {
      inDamage: function (x) {
        var red = Math.min(2, x.tension || 0, x.dmg);
        if (red > 0) { fire(x, 'ash_veil', { n: red }); return x.dmg - red; }
        return x.dmg;
      }
    });

  def('deathblow_creed', 'Deathblow Creed', RA, 'both', ['TEN', 'EXE'], 'reach_7',
    'Win with all 3 pips lit: +2 more damage', null, {
      outDamage: function (x) {
        if (x.tension === 3) { fire(x, 'deathblow_creed', { n: 2 }); return x.dmg + 2; }
        return x.dmg;
      }
    });

  def('mirror_etiquette', 'Mirror Etiquette', C, 'both', ['TEN'], null,
    'Clash with Strike: +1 hit. Guard: block 1. Feint: heal 1', null, {
      onClash: function (x) {
        if (x.my === 'S') {
          if (x.status('self', 'focus', 1)) fire(x, 'mirror_etiquette', { kind: 'focus' });
        } else if (x.my === 'G') {
          if (x.status('self', 'fortify', 1)) fire(x, 'mirror_etiquette', { kind: 'fortify' });
        } else {
          cappedHeal(x, 'mirror_etiquette', 2);
        }
      }
    });

  def('serrated_edge', 'Serrated Edge', C, 'both', ['BLD', 'EXE'], null,
    'Your Strike hits for 1 less, but the Rival bleeds 3 turns', null, {
      outDamage: function (x) {
        if (x.my === 'S') { fire(x, 'serrated_edge', { n: -1 }); return x.dmg - 1; }
        return x.dmg;
      },
      afterExchange: function (x) {
        if (x.won && x.my === 'S') x.status('foe', 'bleed', 3);
      }
    });

  def('paper_cuts', 'Paper Cuts', C, 'both', ['BLD', 'TRK'], null,
    'When your Feint wins, the Rival bleeds for 2 turns', null, {
      afterExchange: function (x) {
        if (x.won && x.my === 'F') { fire(x, 'paper_cuts'); x.status('foe', 'bleed', 2); }
      }
    });

  def('salt_the_wound', 'Salt the Wound', U, 'both', ['BLD'], null,
    'Your hits deal +1 while the Rival is bleeding', null, {
      outDamage: function (x) {
        if (x.foeBleeding) { fire(x, 'salt_the_wound', { n: 1 }); return x.dmg + 1; }
        return x.dmg;
      }
    });

  def('carrion_comfort', 'Carrion Comfort', U, 'both', ['BLD', 'GMB'], 'bleed_20',
    'Win while the Rival is bleeding: heal 1 (3 times a duel)', null, {
      afterExchange: function (x) {
        if (x.won && x.foeBleeding) cappedHeal(x, 'carrion_comfort', 3);
      }
    });

  def('vampires_curtsy', "Vampire's Curtsy", C, 'both', ['TRK', 'GMB'], null,
    'When your Feint wins, heal 1 (3 times a duel)', null, {
      afterExchange: function (x) {
        if (x.won && x.my === 'F') cappedHeal(x, 'vampires_curtsy', 3);
      }
    });

  def('long_con', 'The Long Con', U, 'both', ['TRK'], 'no_guard_duel',
    'Break its guard: the Rival cannot Guard for 2 turns, not 1', null, {
      afterExchange: function (x) {
        if (x.brokeFoe && x.status('foe', 'guardBroken', 2)) fire(x, 'long_con');
      }
    });

  def('turtle_cracker', 'Turtle Cracker', U, 'both', ['TRK'], 'no_strike_duel',
    'Your Feint deals +2 if the Rival Guards twice in a row', null, {
      outDamage: function (x) {
        if (x.my === 'F' && x.their === 'G' && prev(x.foe, 1) === 'G') {
          fire(x, 'turtle_cracker', { n: 2 });
          return x.dmg + 2;
        }
        return x.dmg;
      }
    });

  def('debt_collector', 'Debt Collector', U, 'both', ['TRK', 'EXE'], 'no_guard_duel',
    "Your Strike deals +2 while the Rival's guard is broken", null, {
      outDamage: function (x) {
        if (x.my === 'S' && x.foe.status.guardBroken > 0) { fire(x, 'debt_collector', { n: 2 }); return x.dmg + 2; }
        return x.dmg;
      }
    });

  def('cornered', 'Cornered', C, 'both', ['GMB'], null,
    'With a third of your HP or less, your hits deal +1', null, {
      outDamage: function (x) {
        if (low(x.self)) { fire(x, 'cornered', { n: 1 }); return x.dmg + 1; }
        return x.dmg;
      }
    });

  def('spite', 'Spite', C, 'both', ['GMB'], null,
    'Lose 3 HP or more to one hit: your next hit deals +2', null, {
      afterExchange: function (x) {
        if (x.lost && x.taken >= 3 && x.self.status.focus < 2) {
          fire(x, 'spite');
          x.status('self', 'focus', 2, { max: true });
        }
      }
    });

  def('three_faces', 'Three Faces', C, 'both', ['CHA'], null,
    'Win with a move not used in your last 2 turns: +1 damage', null, {
      outDamage: function (x) {
        var a = prev(x.self, 1), b = prev(x.self, 2);
        if (a && b && x.my !== a && x.my !== b) { fire(x, 'three_faces', { n: 1 }); return x.dmg + 1; }
        return x.dmg;
      }
    });

  def('first_blood', 'First Blood', C, 'both', ['EXE'], null,
    'Your first hit in each duel deals +1', null, {
      duelStart: function (x) {
        if (x.status('self', 'focus', 1)) fire(x, 'first_blood');
      }
    });

  def('headsman', "Headsman's Patience", RA, 'both', ['EXE', 'GMB'], 'first_win',
    'Your Strike deals +2 once the Rival is at a third of its HP', null, {
      outDamage: function (x) {
        if (x.my === 'S' && low(x.foe)) { fire(x, 'headsman', { n: 2 }); return x.dmg + 2; }
        return x.dmg;
      }
    });

  // ---------------------------------------------------------------- rival only (6)

  def('no_encores', 'No Encores', U, 'rival', ['CHA'], null,
    'Repeat a move, and you cannot play it on your next turn', null, {
      afterExchange: function (x) {
        if (x.their && prev(x.foe, 1) === x.their) {
          if (x.status('foe', 'sealed', 1, { move: x.their })) fire(x, 'no_encores', { move: x.their });
        }
      }
    });

  def('painted_smile', 'The Painted Smile', U, 'rival', ['INF'], null,
    'When its stance lied, whoever wins the turn deals +1', null, {
      outDamage: function (x) {
        if (intel(x).honest === false) { fire(x, 'painted_smile', { n: 1 }); return x.dmg + 1; }
        return x.dmg;
      },
      inDamage: function (x) {
        if (intel(x).honest === false) { fire(x, 'painted_smile', { n: 1 }); return x.dmg + 1; }
        return x.dmg;
      }
    });

  def('mourning_veil', 'Mourning Veil', C, 'rival', ['RIP'], null,
    'Your first hit on it in each duel does 2 less', null, {
      duelStart: function (x) {
        if (x.status('self', 'fortify', 2)) fire(x, 'mourning_veil');
      }
    });

  def('hungry_mask', 'Hungry Mask', RA, 'rival', ['CHA'], 'read_25',
    'When it wins a turn it saw coming, it heals 1 (3 a duel)', null, {
      afterExchange: function (x) {
        var p = intel(x).pred;
        if (x.won && p && p[x.their] > 0.60) cappedHeal(x, 'hungry_mask', 3);
      }
    });

  def('sealing_wax', 'Sealing Wax', RA, 'rival', ['TRK'], 'broken_15',
    'When it wins, you cannot play your losing move next turn', null, {
      afterExchange: function (x) {
        if (x.won && x.status('foe', 'sealed', 1, { move: x.their })) fire(x, 'sealing_wax', { move: x.their });
      }
    });

  def('spare_mask', 'Spare Mask', RA, 'rival', ['GMB'], 'first_win',
    'Once per run it survives a killing blow. Not in duel 7', null, {
      onLethal: function (x) {
        var c = x.self.counters;
        if (x.self.hp > 0 || c.spent_spare_mask || x.duel.n >= 7) return;
        c.spent_spare_mask = 1;
        x.self.hp = 1;
        fire(x, 'spare_mask');
        x.status('self', 'fortify', 1);
      }
    });

  // ---------------------------------------------------------------- player only (9)

  def('keyhole', 'Keyhole', RA, 'player', ['INF'], 'flawless_duel',
    'Once per duel: see the move the Rival chose this turn', { charges: 1, kind: 'glimpse' }, {});

  def('truth_candle', 'Candle of Truth', U, 'player', ['INF'], null,
    "Once per duel: see if this turn's stance is TRUE or FALSE", { charges: 1, kind: 'honesty' }, {});

  def('stolen_ledger', 'Stolen Ledger', U, 'player', ['INF', 'CHA'], 'reach_7',
    'Each turn: see which move the Rival expects from you', null, {
      turnStart: function (x) { x.events.push({ t: 'info', side: x.side, id: 'stolen_ledger' }); }
    });

  def('liars_tally', "Liar's Tally", C, 'player', ['INF'], null,
    'See about how often its stance tells the truth, in %', null, {
      duelStart: function (x) { x.self.counters.tally_honest = 0; x.self.counters.tally_lie = 0; },
      afterExchange: function (x) {
        var h = intel(x).honest, c = x.self.counters;
        if (h === true) c.tally_honest = (c.tally_honest || 0) + 1;
        else if (h === false) c.tally_lie = (c.tally_lie || 0) + 1;
      }
    });

  def('coin_of_fools', 'Coin of Fools', U, 'player', ['CHA'], null,
    '3 per duel: play a random move. It deals +2 if it wins', { charges: 3, kind: 'coin' }, {
      outDamage: function (x) {
        if (intel(x).coin === true) { fire(x, 'coin_of_fools', { n: 2 }); return x.dmg + 2; }
        return x.dmg;
      }
    });

  def('broken_pattern', 'Broken Pattern', U, 'player', ['CHA'], 'ghost_run',
    'Win with a move the Rival hardly expected: +2 damage', null, {
      outDamage: function (x) {
        var p = intel(x).pred;
        if (p && typeof p[x.my] === 'number' && p[x.my] < 0.20) { fire(x, 'broken_pattern', { n: 2 }); return x.dmg + 2; }
        return x.dmg;
      }
    });

  def('ash_of_forgetting', 'Ash of Forgetting', RA, 'player', ['CHA'], 'ghost_run',
    'At each fire it forgets half of what it knows about you', null, {
      onRest: function (x) {
        fire(x, 'ash_of_forgetting');
        x.events.push({ t: 'forget', side: x.side, id: 'ash_of_forgetting', n: 0.5 });
      }
    });

  def('last_candle', 'Last Candle', RA, 'player', ['GMB'], 'die_5',
    'Once per run: survive at 1 HP, and block 2 of the next hit', null, {
      onLethal: function (x) {
        var c = x.self.counters;
        if (x.self.hp > 0 || c.spent_last_candle) return;
        c.spent_last_candle = 1;
        x.self.hp = 1;
        fire(x, 'last_candle');
        x.status('self', 'fortify', 2);
      }
    });

  def('ember_hoard', 'Ember Hoard', C, 'player', ['GMB'], null,
    'Fires heal +1, or +3 if you come with a third of your HP', null, {
      onRest: function (x) {
        var n = x.low ? 3 : 1;
        x.heal += n;
        fire(x, 'ember_hoard', { n: n });
      }
    });

  // ---------------------------------------------------------------- keystones (player only, 8)
  // Rare cards that a whole run can be built on: one lies at the second and the fourth fire, and whenever a finishing
  // blow buys a rare card (R.Run). They never turn up among the ordinary cards.
  function keystone(id, name, tags, desc, hooks) { def(id, name, RA, 'player', tags, null, desc, null, hooks); byId[id].key = true; }
  // counters[oath_X]: the fights of this run ended with X, set as each fight begins (R.Forge.armPlayer).
  function oath(m, name, tags, desc) {
    var id = 'oath_' + m;
    keystone(id, name, tags, desc, {
      outDamage: function (x) {
        var n = Math.min(4, x.self.counters[id] | 0);
        if (x.my !== m || !n) return x.dmg;
        fire(x, id, { n: n });
        return x.dmg + n;
      }
    });
  }
  oath('S', 'Oath of Steel', ['EXE'], 'Strike: +1 per fight you end with one. No scar can cut it');
  oath('G', 'Oath of Stone', ['RIP'], 'Guard: +1 per fight you end with one. No scar can cut it');
  oath('F', 'Oath of Smoke', ['TRK'], 'Feint: +1 per fight you end with one. No scar can cut it');

  keystone('open_vein', 'Open Vein', ['BLD'], 'Your first hit each duel makes it bleed, and it never stops', {
    afterExchange: function (x) {
      if (x.won && !(x.foe.status.bleed > 0) && !x.self.counters.open_vein) { x.self.counters.open_vein = 1; fire(x, 'open_vein'); x.status('foe', 'bleed', 2); }
    },
    turnStart: function (x) { if (x.foe.status.bleed === 1) x.foe.status.bleed = 2; }
  });

  keystone('glass_heart', 'Glass Heart', ['GMB', 'EXE'], 'Your hits deal +2. Hits on you deal +1', {
    outDamage: function (x) { fire(x, 'glass_heart', { n: 2 }); return x.dmg + 2; },
    inDamage: function (x) { fire(x, 'glass_heart', { n: 1 }); return x.dmg + 1; }
  });

  keystone('held_breath', 'Held Breath', ['TEN'], 'A clash lights all 3 pips at once, and costs you 1 HP', {
    onClash: function (x) { if (x.tension < 3) { x.pips = 3; x.toll = 1; fire(x, 'held_breath'); } }
  });

  keystone('long_fall', 'The Long Fall', ['CHA', 'EXE'], 'Each win in a row deals +1 more than the last, up to +3', {
    outDamage: function (x) {
      var l = x.self.results, n = 0;
      while (n < 3 && l[l.length - 1 - n] === 'W') n++;
      if (!n) return x.dmg;
      fire(x, 'long_fall', { n: n });
      return x.dmg + n;
    }
  });

  keystone('restless_hands', 'Restless Hands', ['CHA'], 'A move you did not play last turn hits for +2', {
    outDamage: function (x) { if (prev(x.self, 1) === x.my) return x.dmg; fire(x, 'restless_hands', { n: 2 }); return x.dmg + 2; }
  });

  // ---------------------------------------------------------------- relics (6)

  def('relic_ashen_flask', 'Ashen Flask', RA, 'player', [], 'first_death',
    'Fires heal +2', null, {
      onRest: function (x) { x.heal += 2; fire(x, 'relic_ashen_flask', { n: 2 }); }
    }, true);

  def('relic_dented_buckler', 'Dented Buckler', RA, 'player', ['RIP'], 'reach_3',
    'Each duel: block 1 of the first hit; first won Guard +1', null, {
      duelStart: function (x) {
        x.self.counters.relic_dented_buckler = 0;
        if (x.status('self', 'fortify', 1)) fire(x, 'relic_dented_buckler');
      },
      outDamage: function (x) {
        if (x.my === 'G' && !x.self.counters.relic_dented_buckler) {
          x.self.counters.relic_dented_buckler = 1;
          fire(x, 'relic_dented_buckler', { n: 1 });
          return x.dmg + 1;
        }
        return x.dmg;
      }
    }, true);

  def('relic_rusty_nail', 'Rusty Nail', RA, 'player', ['BLD'], 'lose_3_row',
    'After your first win each duel the Rival bleeds for 2 turns', null, {
      duelStart: function (x) { x.self.counters.relic_rusty_nail = 0; },
      afterExchange: function (x) {
        if (x.won && !x.self.counters.relic_rusty_nail) {
          x.self.counters.relic_rusty_nail = 1;
          fire(x, 'relic_rusty_nail');
          x.status('foe', 'bleed', 2);
        }
      }
    }, true);

  def('relic_cracked_mirror', 'Cracked Mirror', RA, 'player', ['TEN'], 'deathblows_5',
    'First clash each duel: 2 pips, and block 1 of the next hit', null, {
      duelStart: function (x) { x.self.counters.relic_cracked_mirror = 0; },
      onClash: function (x) {
        if (x.self.counters.relic_cracked_mirror) return;
        x.self.counters.relic_cracked_mirror = 1;
        fire(x, 'relic_cracked_mirror');
        if (x.tension < 3 && x.pips < 2) x.pips = 2;
        x.status('self', 'fortify', 1);
      }
    }, true);

  def('relic_dealers_thumb', "Dealer's Thumb", RA, 'player', [], 'drafts_12',
    'Fires offer you 4 cards instead of 3', null, {
      onDraft: function (x) { if (x.size < 4) x.size = 4; }
    }, true);

  def('relic_liars_coin', "Liar's Coin", RA, 'player', ['INF'], 'lies_15',
    'Turn 1 of each duel: see if its stance is TRUE or FALSE', null, {
      turnStart: function (x) {
        if (x.duel.turn === 1) x.events.push({ t: 'info', side: x.side, id: 'relic_liars_coin' });
      }
    }, true);

  // ---------------------------------------------------------------- the same cards in the Rival's hands
  // `desc` is what a card does for you. In the Rival's hands it reads from your side of the fight: "you" is always the
  // player, "it" always the Rival. A rival-only card is written that way already.
  var ITS = {
    coiled_riposte: 'It Guards, then Strikes: that Strike deals +2',
    thorned_guard: 'Its Guard deals +1 when it stops your Strike',
    stone_patience: 'If it Guards without being hurt, your next hit does 1 less',
    iron_oath: 'The first time its guard would break each duel, it holds',
    resonance: 'Each clash lights 2 pips instead of 1',
    ash_veil: 'Lit pips add up to 2 less to your hits on it',
    deathblow_creed: 'If it wins with all 3 pips lit, it deals +2 more',
    mirror_etiquette: 'Clash: it gains. Strike +1 hit, Guard block 1, Feint heal 1',
    serrated_edge: 'Its Strike hits for 1 less, then you bleed for 3 turns',
    paper_cuts: 'When its Feint wins, you bleed for 2 turns',
    salt_the_wound: 'Its hits deal +1 while you are bleeding',
    carrion_comfort: 'If it wins while you are bleeding, it heals 1 (3 a duel)',
    vampires_curtsy: 'When its Feint wins, it heals 1 (3 times a duel)',
    long_con: 'If it breaks your guard, you cannot Guard for 2 turns, not 1',
    turtle_cracker: 'Its Feint deals +2 if you Guard twice in a row',
    debt_collector: 'Its Strike deals +2 while your guard is broken',
    cornered: 'With a third of its HP or less, its hits deal +1',
    spite: 'Take 3 HP or more in one hit, and its next hit deals +2',
    three_faces: 'If it wins with a move not used in its last 2 turns: +1',
    first_blood: 'Its first hit in each duel deals +1',
    headsman: 'Its Strike deals +2 once you are down to a third of your HP'
  };
  // Words a card uses that the fight never spells out. Shown under the text of the card (R.SceneKit.detail).
  var PIP = 'Clash: both play the same move. It lights a pip: next hit +1.';
  var BLEED = 'Bleeding: 1 HP lost at the start of each turn.', BROKEN = 'A Feint breaks a guard: no Guard on the next turn.';
  var NOTES = {
    resonance: PIP, held_breath: PIP, ash_veil: PIP, deathblow_creed: PIP, relic_cracked_mirror: PIP,
    mirror_etiquette: 'Clash: both play the same move. Heals at most 2 a duel.',
    serrated_edge: BLEED, open_vein: BLEED, paper_cuts: BLEED, salt_the_wound: BLEED, carrion_comfort: BLEED, relic_rusty_nail: BLEED,
    iron_oath: BROKEN, long_con: BROKEN, debt_collector: BROKEN,
    hungry_mask: 'It saw it coming: it was more than 60% sure of your move.',
    broken_pattern: 'Hardly expected: it gave that move less than 1 chance in 5.',
    spare_mask: 'It stays at 1 HP, and your next hit does 1 less.'
  };
  list.forEach(function (b) { b.its = ITS[b.id] || b.desc; b.note = NOTES[b.id] || ''; });

  // ---------------------------------------------------------------- grudges (the Rival only; see R.Karma)
  // Not boons to draft, so not in `list`: how it comes back from the ending you gave it, for the one fight after. Set by
  // R.Forge.arm. A hit is only ever cut once, by a grudge or by its manner, and a hit with three pips never.
  function grudge(move, name, desc, hooks) {
    var id = move.length > 1 ? move : 'grudge_' + move;
    byId[id] = { id: id, name: name, desc: desc, its: desc, note: '', rarity: C, who: 'grudge', relic: false, tags: [], unlock: null, active: null, hooks: hooks };
  }
  function canCut(x) { return x.dmg > 1 && x.dmg >= x.raw && x.tension < 3; }             // raw: the hit before anything took from it
  grudge('S', 'Vicious', 'You did not stop. Neither does it: its Strikes deal 1 more in this fight', {
    outDamage: function (x) { if (x.my !== 'S') return x.dmg; fire(x, 'grudge_S', { n: 1 }); return x.dmg + 1; }
  });
  grudge('G', 'Steadfast', 'You let it live. Your first 3 hits in this fight do 1 less, but beat it with Guard twice and it yields', {
    inDamage: function (x) {
      if (!(x.self.counters.grudge_G > 0) || !canCut(x)) return x.dmg;
      x.self.counters.grudge_G--;
      fire(x, 'grudge_G', { n: -1 });
      return x.dmg - 1;
    }
  });
  grudge('F', 'Deceived', 'It believed you once. Its stances lie more often in this fight', {});
  // What some endings leave you for the next fight (R.Forge.PAY).
  grudge('keep_edge', 'Edge', 'Your first hit in this fight deals more', { outDamage: function (x) { var n = x.self.counters.keep_edge | 0; if (!n) return x.dmg; x.self.counters.keep_edge = 0; fire(x, 'keep_edge', { n: n }); return x.dmg + n; } });
  // What you carry into the seventh fight from the ending of fight 4 (R.Forge.arm7). vow_G and vow_F work in R.Run and R.Altar.
  grudge('vow_S', 'Merciless', 'Your Strikes deal 1 more', { outDamage: function (x) { return x.my === 'S' ? x.dmg + 1 : x.dmg; } });
  grudge('vow_G', 'Forgiven', 'You rest for 2 HP before every stage', {});
  grudge('vow_F', 'Trusted', 'The first stance of every stage is true', {});

  // ---------------------------------------------------------------- manners (the Rival only; see R.Forge.manner)
  // How it fights you from fight 3 to 6: an answer to how you have fought so far, looked at again after every fight.
  // Each one bends what an exchange is worth, for both sides, so that the way you have been winning is the dear one now.
  function manner(id, name, desc, hooks) {
    id = 'manner_' + id;
    byId[id] = { id: id, name: name, desc: desc, its: desc, note: '', rarity: C, who: 'manner', relic: false, tags: [], unlock: null, active: null, hooks: hooks };
  }
  function less(x, id, n) { if (!canCut(x)) return x.dmg; n = Math.min(n, x.dmg - 1); fire(x, id, { n: -n }); return x.dmg - n; }
  function more(x, id) { fire(x, id, { n: 1 }); return x.dmg + 1; }
  function believed(x, m) { var t = intel(x).tell; return t ? m === R.LOSES_TO[t] : null; }      // null: no stance to believe
  function inHabit(x) {                            // the player's move against the habit it knows: 1 the habit, -1 broken, 0 neither
    var p = (x.self.counters.manner_read | 0) - 1, last = prev(x.foe, 1);
    return p < 0 || last !== 'SGF'.charAt(Math.floor(p / 3)) ? 0 : x.their === 'SGF'.charAt(p % 3) ? 1 : -1;
  }
  manner('trust', 'Smiling', 'You believe its stances. Answer the stance: win for 1 less, lose for 1 more. Win any other way: 1 more', {
    outDamage: function (x) { return believed(x, x.their) === true ? more(x, 'manner_trust') : x.dmg; },
    inDamage: function (x) { var b = believed(x, x.their); return b === null ? x.dmg : b ? less(x, 'manner_trust', 1) : more(x, 'manner_trust'); }
  });
  manner('read', 'Knowing', 'It knows your habit. Follow it and lose: 1 more. Break it and win: 1 more', {
    outDamage: function (x) { return inHabit(x) > 0 ? more(x, 'manner_read') : x.dmg; },
    inDamage: function (x) { return inHabit(x) < 0 ? more(x, 'manner_read') : x.dmg; }
  });
  manner('blood', 'Hungry', 'You trade blood for blood. So does it: every hit does 1 more, yours and its. Win and you drink 1 HP', {
    afterExchange: function (x) { if (x.lost) x.feed(1); },
    outDamage: function (x) { return more(x, 'manner_blood'); }, inDamage: function (x) { return more(x, 'manner_blood'); }
  });
  manner('haste', 'Restless', 'You rush it. Win twice in a row and the second hit does 2 less. Win after a clash or a loss: 1 more', {
    inDamage: function (x) {
      var l = x.foe.results, r = l.length ? l[l.length - 1] : null;
      return r === 'W' ? less(x, 'manner_haste', 2) : r ? more(x, 'manner_haste') : x.dmg;
    }
  });
  manner('clean', 'Immaculate', 'You never bleed. Now a clash costs you 1 HP, and lights 1 pip more', {
    onClash: function (x) { x.pips = Math.max(x.pips, 2); x.cut = 1; fire(x, 'manner_clean'); }
  });
  manner('cold', 'Patient', 'You wait and doubt. Its stance is true more often now, but lose to a true stance: 1 more', {
    outDamage: function (x) { return intel(x).tell && intel(x).tell === x.my ? more(x, 'manner_cold') : x.dmg; }
  });

  R.Boons = {
    list: list,
    byId: byId,
    TAGS: ['RIP', 'TEN', 'BLD', 'TRK', 'GMB', 'INF', 'CHA', 'EXE'],
    isLow: low
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
