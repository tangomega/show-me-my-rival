// SHOW ME MY RIVAL - what a new player can look up, and what is said the first time it happens. Not a scene.
// Two promises: a rule that was on a card can always be read again (the book, behind the ? and the strip under the health
// bars), and a rule of the whole game is told in the turn it first matters, once. Nothing here reads the seal.
(function (R) {
  'use strict';

  var MINI = { S: 'mini_S', G: 'mini_G', F: 'mini_F' }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  var T = {
    fight: 'THIS FIGHT', its: 'ITS BOONS', yours: 'YOUR BOONS', next: 'TAP: NEXT', close: 'TAP: CLOSE', none: '(none yet)',
    turned: 'Now', goal: 'Challenge',
    moves: 'The moves', movesBare: 'Strike beats Feint. Guard beats Strike. Feint beats Guard. The corner of each button shows what it beats.', movesLine: 'Strike beats Feint. Guard beats Strike. Feint beats Guard, and breaks it for a turn. The corner of each button shows what it beats.',
    clash: 'A clash', clashLine: 'The same move twice. It lights a pip under the health bars, and the next hit deals 1 more for each pip. Three is the most.',
    pages: 'Its pages: ', pagesLine: 'What it wrote about you. When one is open, it plays the answer as often as the ink says. Do as written: the ink grows. Beat the answer while it plays it: you hit harder by the ink, and the page is gone.',
    price: 'Under each move', priceLine: 'Left: what you deal if it wins. CLASH: it cannot win this turn. Right: the most it can cost you, a clash included.',
    status: { guardBroken: ['Broken guard', 'No Guard until the next turn is over.'], bleed: ['Bleeding', 'Loses 1 health as each turn begins, {n} more.'], fortify: ['Block', 'Takes {n} off the next hit.'], focus: ['Focus', 'This next hit deals {n} more.'] },
    you: 'You: ', it: 'The Rival: ', lies: 'Its stance',
    dry: 'Bleeding does nothing to it now.', ghosts: 'Fills its bar by 1 as each turn begins, {n} more.',
    sign: 'A SIGN: ', signLine: ' Some signs come with lies, some mean nothing. The ? keeps count.',
    signs: { breath: 'Its breath showed as it stood.', eye: 'An eye flashed in the mask.', drip: 'A drop fell from its face.', feather: 'A feather fell beside it.', dust: 'Its heel stirred up dust.' }
  };

  function wrap(t) { return R.Font.wrap(t, 158); }
  function entry(name, text) { return { name: name, lines: wrap(text) }; }

  // Every rule in force now. Fight 7: three at most, and only what holds this very turn: the place, his habit, the wheel, the postures.
  function rules(run, duel) {
    var out = [], t = duel.trial, x, ids = [], k, c, told = run.told7 || {}, all = R.Text.rules || {};
    if (t) {
      x = R.Trials.byId[t.id];
      out.push(entry(x.name, x.line));
      if (t.turned) out.push(entry(T.turned, x.turn));
      out.push(entry(T.goal, x.goal));
    } else if (duel.altar) {
      x = R.Altar; k = duel.altar; c = R.Run.cfg(run, { n: 7, phase: duel.phase }).cards || [];
      if (k.knot) add('strings');
      if (x.play(duel)) add('recital');
      else {
        if (k.rule && !k.soul && !k.all) add(k.rule === 2 ? 'law_' + run.law : k.rule === 5 ? 'toll' : k.rule === 6 ? 'wager' : 'late');
        c.forEach(function (id) { if (id !== 'recital' && id !== 'wheel' && id !== 'balance') add(id); });
        if (k.all) ids.unshift('all_back');
        if (k.lesson && k.lesson.left > 0 && !k.str && !k.all) ids.unshift('lesson');
        if ((x.habit(duel) || {}).move) add('habit');
        Object.keys(told).forEach(function (id) { if (R.Run.LOCAL[id] && R.Run.laterOf(run, duel.phase).indexOf(id) >= 0 || id.indexOf('lean_') === 0) add(id); });
        if (x.wheel(duel)) add('wheel');
        add(k.soul ? 'stagger' : 'balance');
      }
      ids.slice(0, 3).forEach(function (id) { c = all[id]; if (c) out.push(entry(c.name.charAt(0) + c.name.slice(1).toLowerCase(), c.line)); });
    }
    function add(id) { if (ids.indexOf(id) < 0 && id !== 'returns' && !R.Run.COUNTED[id]) ids.push(id); }
    return out;
  }
  function marks(duel) {
    var out = [];
    ['p', 'r'].forEach(function (s) {
      Object.keys(T.status).forEach(function (k) {
        var n = duel[s].status[k];
        if (n > 0) out.push(entry((s === 'p' ? T.you : T.it) + T.status[k][0].toLowerCase(), (k === 'bleed' && s === 'r' && bleeds(duel) || T.status[k][1]).replace('{n}', n)));
      });
    });
    return out;
  }
  // What bleeding does to the seventh Rival where it does not take health (R.Combat, bleedTick), or null.
  function bleeds(duel) {
    var a = duel.altar, w = a && R.Altar.wheel(duel), x = a && R.Altar.six(duel);
    if (x) return x.blow === 'B' ? T.dry : T.ghosts;
    return a && (w && w.top === 'B' || a.soul === 'G' && duel.r.hp <= 1) ? T.dry : null;
  }
  // room: the pixels a page has. boons(side): the entries duel.js makes of a fighter's boons. A page that is full goes on on the next.
  function book(run, duel, room, boons) {
    var out = [];
<<<<<<< HEAD
    cut(T.fight, 23, (duel.r.boons.indexOf('grudge_F') >= 0 ? [entry(T.lies, R.Boons.byId.grudge_F.its + '.')] : []).concat(marks(duel), rules(run, duel), duel.trial && R.Pages.of(run).live.length ? [entry(T.pages + R.Pages.of(run).live.length, T.pagesLine)] : [], [entry(T.moves, T.movesLine)], duel.trial && duel.trial.id === 'leak' ? [] : [entry(T.clash, T.clashLine)], [entry(T.price, T.priceLine)]));
=======
    var hunt = duel.altar && duel.altar.hunt;
    cut(T.fight, 23, (duel.r.boons.indexOf('grudge_F') >= 0 ? [entry(T.lies, R.Boons.byId.grudge_F.its + '.')] : []).concat(marks(duel), rules(run, duel), [entry(T.moves, hunt ? T.movesBare : T.movesLine)], hunt || duel.trial && duel.trial.id === 'leak' ? [] : [entry(T.clash, T.clashLine)], [entry(T.price, T.priceLine)]));
>>>>>>> origin/claude/project-thread-uqjigp
    cut(T.its, 19, boons('r')); cut(T.yours, 21, boons('p'));
    function cut(title, col, list) {
      var page = { title: title, col: col, list: [] }, h = 0, i, n;
      out.push(page);
      for (i = 0; i < list.length; i++) {
        n = 11 + list[i].lines.length * 8;
        if (h + n > room && page.list.length) { page = { title: title, col: col, list: [] }; out.push(page); h = 0; }
        page.list.push(list[i]); h += n;
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- said once, when it first happens
  function first(key) {
    var m = R.Game.meta;
    if (!m.told || typeof m.told !== 'object') m.told = {};
    if (m.told[key]) return false;
    m.told[key] = 1; R.Game.save();
    return true;
  }
  // After an exchange in fights 1 to 6: { say } (the Rival tells you), { card: [name, text] }, or null.
  function after(run, res, slip) {
    var L = R.Text.tutorial || {};
    if (!res || res.over || res.beat !== undefined) return null;
    if (res.clash && res.tensionAfter > res.tensionBefore) {
      if (first('clash')) return { say: L.first_clash };
      if (first('pips')) return { say: L.first_tension };
    }
    if (slip && slip.n && run.slip && run.slip.n[slip.k] && run.slip.n[slip.k][1] > slip.n[1] && run.runNo <= 1 && calm(run) && first('sign_' + slip.k)) return { card: [T.sign + R.Text.forge.signName(slip.k), T.signs[slip.k] + T.signLine] };
    return null;
  }
  // A card about signs may wait: not over a room that has turned, nor while either of you is about to fall.
  function calm(run) { var d = run.duel; return !!d && !(d.trial && d.trial.turned) && d.r.hp > 5 && d.p.hp > 5; }
  // A player's first two fights: the reason for every hit, in three words.
  function why(run, res) {
    if (run.runNo > 1 || run.duelN > 2 || !res.winner) return null;
    return res.winner === 'p' ? WORD[res.pm] + ' BEATS ' + WORD[res.rm] : WORD[res.rm] + ' BEATS ' + WORD[res.pm];
  }
  // The foot of a button while the first lesson runs: what this move beats.
  function beats(g, x, y, h, m) {
    var by = y + h - 12;
    g.fillStyle = R.Pal.hex[1]; g.fillRect(x + 4, by, 48, 9);
    R.Font.draw(g, 'BEATS', x + 8, by + 1, 10); R.Art.sprite(g, MINI[R.BEATS[m]], x + 40, by + 2);
  }

  R.Learn = { T: T, book: book, rules: rules, after: after, why: why, beats: beats };
})(globalThis.RIVAL = globalThis.RIVAL || {});
