// SHOW ME MY RIVAL — NEON HIGH (presentation plugin: HUD, banter, visuals & dossier bindings).
// Reference Rival Presentation built on R.Rivals.present('neon', ...).
(function (R) {
  'use strict';

  R.Rivals.present('neon', {
    maskSprite: 'title_mask_neon',
    bonfireSprite: 'bonfire_neon',
    iconSprite: 'mask_neon',
    who: 'neon',
    mask: 'neon',
    arena: 'neon_nave',
    victoryArena: 'neon_nave',
    victoryTitle: 'CIRCUIT BROKEN',
    dossierTitle: 'NEON DOSSIER',
    titleNeon: true,
    ambientFx: 'volt',
    bonfireFx: 'voltAmb',
    deathFx: 'voltAmb',
    burstFx: 'volt',
    selectSfx: 'volt',
    tauntPrefix: 'neon_',
    noneLine: 'No relic. Ride the Hot Move on nerve alone.',

    titleLine: function (meta, K) {
      var ne = (meta && meta.neon) || {}, TN = (R.Text && R.Text.neon) || {};
      var runs = ne.runs | 0;
      return runs >= 1 ? K.fill(TN.remembers || 'Neon remembers {runs} of you.', { runs: runs })
        : (TN.sub || 'OVERCLOCK DUELS · HOT MOVE');
    },

    tierInfo: function (tier, locked, active) {
      var TN = (R.Text && R.Text.neon) || {}, ta = tier && TN.amps ? TN.amps[tier.id] : null;
      return {
        name: (ta && ta.name) || (tier ? tier.label : ''),
        note: locked ? 'LOCKED' : active ? 'ACTIVE' : 'READY',
        noteCol: locked ? 7 : active ? 31 : 28,
        rule: locked ? (TN.ampLocked || 'Beat Neon High once to unlock 440V.') : ((ta && ta.rule) || ''),
        line: locked ? ((ta && ta.rule) || '') : ((ta && ta.line) || '')
      };
    },

    introLine: function (run, duel, S, taunt) {
      return run.duelN === 1 ? taunt('neon_amp_' + S.amp) : null;
    },

    reactionLine: function (res, sealed, pm, v, roll, taunt) {
      if (res.hotWin === 'r' && roll(0.55)) return taunt('neon_hot_hit_r', v);
      if (res.hotWin === 'p' && roll(0.55)) return taunt('neon_hot_hit_p', v);
      if (res.winner === 'p' && res.hotBefore && res.rm === res.hotBefore && roll(0.55)) return taunt('neon_hot_counter', v);
      return null;
    },

    ledgerTitle: function (td) {
      return 'CIRCUIT: ' + (td ? td.label : '100V');
    },

    ledgerPage: function (duel, run, S) {
      var a = R.Run.ampDef(S.amp), TN = (R.Text && R.Text.neon) || {}, ta = TN.amps && TN.amps[a.id];
      return [
        { name: (ta && ta.name) || a.label, lines: R.Font.wrap((ta && ta.rule) || '', 158) },
        { name: 'OVERCLOCK', lines: R.Font.wrap('Hot Move shifts to the losing move each turn (rotates on clash).', 158) }
      ];
    },

    deathSub: function (last, td, duel, score) {
      return 'NEON ' + (td ? td.label : '100V') + ' · DUEL ' + duel + '/7 · SCORE ' + score;
    },

    dossierSection: function (meta) {
      var nm = meta && meta.neon;
      if (!nm) return null;
      return {
        head: 'NEON CIRCUIT',
        rows: [
          { label: 'RUNS / WINS', value: (nm.runs | 0) + ' / ' + (nm.wins | 0) },
          { label: 'BEST VOLTAGE', value: nm.bestAmp ? R.Run.ampDef(nm.bestAmp).label : 'NONE' }
        ]
      };
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
