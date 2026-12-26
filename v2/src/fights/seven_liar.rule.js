// SHOW ME MY RIVAL 2.0 - the liar's steps for fight 7 (pure). A file of its own, named to load after seven.rule.js:
// files load in alphabetical order, and "liar.rule.js" comes before "seven.rule.js", where R.Seven is made.
// One sentence for every step. A step gets harder through his health alone (R.Seven.TUNE.HPR) and through what the
// player can no longer rule out: with every honest stage behind him the wrapped blow is more likely the false one.
(function (R) {
  'use strict';
  var steps = [];
  for (var i = 1; i <= 7; i++) steps.push({ sentence: 'liar', fight: 'liar' + i });
  R.Seven.form('liar', { steps: steps, begin: R.Liar.draw, arm: R.Liar.arm, after: R.Liar.told, choose: R.Liar.choose, view: R.Liar.view });
})(globalThis.RIVAL = globalThis.RIVAL || {});
