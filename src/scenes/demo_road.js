// SHOW ME MY RIVAL - the stops of the grand demo's road, in order (demo.js draws them). Only words and starts; the verdicts are the critique's.
(function (R) {
  'use strict';
  var D = R.Demo, SEVEN = ['where'];
  function seven(id, ends, flags, before) { return function () { D.run(ends, flags, 7, { before: before }); D.play(id, SEVEN); }; }
  function hunt(hp, gap) { return function () { R.Hunt7.again = hunt(hp, gap); D.run('SSSSSS', { hunt7: true }, 7, { before: function (r) { if (hp) r.duel.p.hp = hp; if (gap) r.duel.altar.hunt.gap = gap; } }); D.play('hunt', SEVEN); }; }
  function champion(at) { return function () { R.Duel7Scene.done = function () { R.Engine.go('demo', { done: 'duel' }, 0.5); }; R.Duel7Scene.go(at); }; }
  function oneLie(jump, kill) { return function () { var L = R.Lie7; L.jump = jump || null; L.kill = kill || null; L.again = oneLie(jump, kill); D.run('FFFFFF', { lie7: true }, 7); L.jump = L.kill = null; D.play('lie', SEVEN); }; }
  function part(id, p) { return function () { R.Engine.go('tale_' + id, { back: 'demo', part: p }, 0.4); }; }
  // a fire with three believable pages, and a fight in which he believes a habit you have shown him
  function pages() {
    var G = R.Game, r = D.run('SG', null, 3); r.book = { live: [{ t: 'tie', m: 'F', ink: 2, from: 2, seen: 4, of: 5 }], n: { open: { S: 3 }, hurt: { G: 4, S: 1 }, hit: { F: 3, S: 1 } }, all: { S: 12, G: 7, F: 5 } };
    r.duel.over = 'p'; R.Run.endDuel(r, G.meta, 'p', G.brain.dossier()); G.save(); D.play('fire', ['dossier'], 'bonfire');
  }
  function planted() { D.run('SG', null, 3, { room: 'nave', book: { live: [{ t: 'open', m: 'S', ink: 3, from: 1, seen: 3, of: 4 }] } }); D.play('fire', []); }
  function tale(id) { return function () { R.Engine.go('tale_' + id, { back: 'demo' }, 0.4); }; }
  D.all = [
    { id: 'room', name: 'A ROOM AND ITS HEAVY BLOW', kind: 'built', by: 'Claude\'s, you asked for harder fights.', go: function () { D.run('SGF', null, 4, { room: 'draught' }); D.play('room', []); },
      text: 'Fight 4 of 7. The Rival gathers a heavy blow you must break in time.',
      harsh: 'Good to look at, but six of these in a row are still six rounds of the same guessing.',
      verdict: 'Keep. Stop adding rules here.' },
    { id: 'end', name: 'HOW YOU FINISH HIM', kind: 'built', by: 'Yours.', go: function () { D.lastBlow('SSSSS'); D.play('end', []); },
      text: 'You have killed five others. Win with your first move. He asks you for something. Hold a button to do it.',
      harsh: 'The strongest idea in the game, now without a price list. But one tester still felt little in fights 3 and 4.',
      verdict: 'Keep. The bonus must stay hidden.' },
    { id: 'fire', name: 'THE DOSSIER', kind: 'first', by: 'Yours. The planted lie is Claude\'s.', go: pages, more: [['PLANT A LIE', planted]],
      text: 'He writes down your habits. Burn a page, or keep it and use it against him.',
      harsh: 'The one idea that joins the six fights together. It also adds one more thing to read.',
      verdict: 'Keep. It must replace a choice, not add one.' },
    { id: 'table', name: 'THE KARMA TABLE', kind: 'idea', by: 'Yours. The names are Claude\'s.', scene: 'demo_table', need: 'demo_table',
      text: 'Six endings decide who waits for you in fight 7.',
      harsh: 'Seven bosses were opened today and not one is finished. A name on a table is not a boss.',
      verdict: 'Four full fights first. The rest can wait.' },
    { id: 'hunt', name: 'THE RUTHLESS: THE HUNT', kind: 'first', by: 'Yours. The steps are Claude\'s.', need: function () { return R.Hunt7; }, go: hunt(), more: [['AT YOUR BACK', hunt(0, 1)], ['ONE LIFE LEFT', hunt(1, 1)]],
      text: 'He is behind you and he walks. Let him reach you and he beats you across the earth.',
      harsh: 'The first beating is thrilling. The third is waiting, even cut short.',
      verdict: 'The best fight we have. Finish it first.' },
    { id: 'duel', name: 'THE MERCIFUL: THE CHAMPION', kind: 'first', by: 'Yours. The blow that changes hands is Claude\'s.', need: function () { return R.Duel7Scene; }, go: champion('enter'), more: [['HE FALLS', champion('fall_r')], ['HE WINS', champion('kill_S')], ['YOU WIN', champion('last')]],
      text: 'A fair duel. Both hide the order of three moves. One of them hits far harder.',
      harsh: 'Fair can turn into slow. It has two decisions worth making, and one of them comes only when somebody falls.',
      verdict: 'Keep the fall. Keep it short.' },
    { id: 'lie', name: 'THE DECEITFUL: ONE LIE', kind: 'first', by: 'The horror is yours, the one lie Claude\'s.', need: function () { return R.Lie7; }, go: function () { oneLie()(); }, more: [['THE LIE', function () { oneLie({ at: 0, step: 6 })(); }], ['HE WINS', function () { oneLie(null, 'S')(); }]],
      text: 'It will lie to you exactly once. Every step you trust it makes that lie hurt more.',
      harsh: 'The best sentence in the game. But once you know the trick, what is left for the second run?',
      verdict: 'Keep it bare. No fake endings.' },
    { id: 'cruel', name: 'THE CRUEL', kind: 'try', by: 'Yours. The offer he makes is Claude\'s.', scene: 'demo_cruel', need: 'demo_cruel',
      text: 'Ruthless and deceitful together. It starts out looking like you. Has bright flashes.',
      harsh: 'The look works. As a fight there is nothing yet: you press, it comes. The offer is the only choice.',
      verdict: 'Build the fight around that offer.' },
    { id: 'just', name: 'THE JUST', kind: 'try', by: 'Yours: "honorably ruthless". The rule is Claude\'s.', need: 'tale_just', go: tale('just'), more: [['HE WINS', part('just', 'lose_S')], ['YOU WIN', part('just', 'win_G')]],
      text: 'Ruthless and merciful together. Cut him, and he cuts you deeper with that same blow. Win with Guard, and all is wiped.',
      harsh: 'A clear rule, and your blow is now the verdict. But the Champion and the Open Hand ask the same: cut or spare?',
      verdict: 'Keep the debt. Build one of the three first.' },
    { id: 'savior', name: 'THE OPEN HAND', kind: 'try', by: 'The gap in the table is yours, the rest Claude\'s.', need: 'tale_savior', go: tale('savior'), more: [['HE WINS', part('savior', 'kill_G')], ['YOU WIN', part('savior', 'end_G')]],
      text: 'Merciful and deceitful together. Who wins holds the other over the ice: cut, or spare?',
      harsh: 'The clearest rule of all the new fights. But is it a boss, or one very good scene?',
      verdict: 'Test it longer before you build it.' },
    { id: 'hollow', name: 'THE HOLLOW', kind: 'try', by: 'The gap in the table is yours, the rest Claude\'s.', need: 'tale_hollow', go: tale('hollow'), more: [['HE WINS', part('hollow', 'kill_F')], ['YOU WIN', part('hollow', 'final')]],
      text: 'You used all three. A clock without a face. The men you beat are its figures. A blow you throw is gone until all are thrown.',
      harsh: 'Planning your last blow is new and good. But the finished mixed fight already serves this player.',
      verdict: 'Put his rule into the mixed fight.' },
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
