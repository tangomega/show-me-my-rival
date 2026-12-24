// SHOW ME MY RIVAL - the stops of the grand demo's road, in order (demo.js draws them). Only words and starts; the verdicts are the critique's.
(function (R) {
  'use strict';
  var D = R.Demo, SEVEN = ['where'];
  function seven(id, ends, flags, before) { return function () { D.run(ends, flags, 7, { before: before }); D.play(id, SEVEN); }; }
  function champion(at) { return function () { R.Duel7Scene.done = function () { R.Engine.go('demo', { done: 'duel' }, 0.5); }; R.Duel7Scene.go(at); }; }
  function part(id, p) { return function () { R.Engine.go('tale_' + id, { back: 'demo', part: p }, 0.4); }; }
  function tale(id) { return function () { R.Engine.go('tale_' + id, { back: 'demo' }, 0.4); }; }
  D.all = [
    { id: 'room', name: 'A ROOM AND ITS HEAVY BLOW', kind: 'built', by: 'Claude\'s, you asked for harder fights.', go: function () { D.run('SGF', null, 4, { room: 'draught' }); D.play('room', []); },
      text: 'Fight 4 of 7. The Rival gathers a heavy blow you must break in time.',
      harsh: 'Good to look at, but six of these in a row are still six rounds of the same guessing.',
      verdict: 'Keep. Stop adding rules here.' },
    { id: 'end', name: 'HOW YOU FINISH HIM', kind: 'built', by: 'Yours.', go: function () { D.lastBlow('SSSS'); D.play('end', []); },
      text: 'You have killed four others. Win with your first move, then choose the end.',
      harsh: 'The strongest idea in the game, behind the weakest screen: players read the bonus and forget the man.',
      verdict: 'Never show the bonus before the blow.' },
    { id: 'fire', name: 'THE FIRE AND THE DOSSIER', kind: 'built', by: 'Yours.', go: function () { var r = D.run('SGF', null, 4, { fire: true }); r.stage = 'bonfire'; D.play('fire', ['dossier', 'duel'], 'bonfire'); },
      text: 'Between fights you rest, choose, and read what he has written about you.',
      harsh: 'Today the dossier is a page you read once. It changes nothing you do next.',
      verdict: 'Let the player plant one lie in it.' },
    { id: 'table', name: 'THE KARMA TABLE', kind: 'idea', by: 'Yours. The names are Claude\'s.', scene: 'demo_table', need: 'demo_table',
      text: 'Six endings decide who waits for you in fight 7.',
      harsh: 'Seven bosses were opened today and not one is finished. A name on a table is not a boss.',
      verdict: 'Four full fights first. The rest can wait.' },
    { id: 'hunt', name: 'THE RUTHLESS: THE HUNT', kind: 'first', by: 'Yours. The steps are Claude\'s.', need: function () { return R.Hunt7; }, go: seven('hunt', 'SSSSSS', { hunt7: true }),
      text: 'He is behind you and he walks. Let him reach you and he beats you across the earth.',
      harsh: 'The first beating is thrilling. The fifth is waiting. Some turns still left testers no way out.',
      verdict: 'The best fight we have. Finish it first.' },
    { id: 'duel', name: 'THE MERCIFUL: THE CHAMPION', kind: 'first', by: 'Yours. The raised order is Claude\'s.', need: function () { return R.Duel7Scene; }, go: champion('enter'), more: [['HE FALLS', champion('fall_r')], ['HE WINS', champion('kill_S')], ['YOU WIN', champion('last')]],
      text: 'A fair duel. Both hide the order of three moves. One of them hits far harder.',
      harsh: 'Fair can turn into slow. It has two decisions worth making, and one of them comes only when somebody falls.',
      verdict: 'Keep the fall. Keep it short.' },
    { id: 'lie', name: 'THE DECEITFUL: ONE LIE', kind: 'first', by: 'The horror is yours, the one lie Claude\'s.', need: function () { return R.Lie7; }, go: seven('lie', 'FFFFFF', { lie7: true }),
      text: 'It will lie to you exactly once. Every step you trust it makes that lie hurt more.',
      harsh: 'The best sentence in the game. But once you know the trick, what is left for the second run?',
      verdict: 'Keep it bare. No fake endings.' },
    { id: 'cruel', name: 'THE CRUEL', kind: 'try', by: 'Yours. The offer he makes is Claude\'s.', scene: 'demo_cruel', need: 'demo_cruel',
      text: 'Ruthless and deceitful together. It starts out looking like you. Has bright flashes.',
      harsh: 'The look works. As a fight there is nothing yet: you press, it comes. The offer is the only choice.',
      verdict: 'Build the fight around that offer.' },
    { id: 'just', name: 'THE JUST', kind: 'try', by: 'Yours: "honorably ruthless". The rule is Claude\'s.', need: 'tale_just', go: tale('just'),
      text: 'Ruthless and merciful together. He gives you exactly what you gave.',
      harsh: 'Close to the Champion. If he only feels strict, nobody will know why he is his own boss.',
      verdict: 'The next fight to build, not now.' },
    { id: 'savior', name: 'THE SAVIOR', kind: 'try', by: 'The gap in the table is yours, the Savior Claude\'s.', need: 'tale_savior', go: tale('savior'),
      text: 'Merciful and deceitful together. Kindness you cannot trust.',
      harsh: 'Easily a softer copy of the Cruel.',
      verdict: 'Only a face and an ending for now.' },
    { id: 'hollow', name: 'THE HOLLOW', kind: 'try', by: 'Claude\'s.', need: 'tale_hollow', go: tale('hollow'),
      text: 'You were a little of everything. So is he.',
      harsh: 'The finished mixed fight already does this job.',
      verdict: 'Merge him into the mixed fight.' },
    { id: 'mixed', name: 'THE MIXED FIGHT 7', kind: 'built', by: 'Yours: everything builds to fight 7.', go: seven('mixed', 'GGSFSF', null),
      text: 'Six stages, about 40 exchanges. The most finished fight in the game. Long.',
      harsh: 'Beautiful and hard to read. Testers never gave its clarity more than 5.5 of 10.',
      verdict: 'Stop adding. Make it clear.' },
    { id: 'whole', name: 'THE WHOLE GAME', kind: 'built', by: 'Yours.', go: function () { var G = R.Game; G.run = null; D.whole = true; D.now = 'whole'; D.on = null; G.startFlow(); },
      text: 'All seven fights from the start, as they are built today.',
      harsh: 'Test bots reach fight 7 in 4 of 10 runs, and one loss there throws the whole run away.',
      verdict: 'Let a lost fight 7 be tried again.' }
  ];
})(globalThis.RIVAL = globalThis.RIVAL || {});
