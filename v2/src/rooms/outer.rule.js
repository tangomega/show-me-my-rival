// SHOW ME MY RIVAL 2.0 - the first lesson: a fight on the road before the fortress. It is not one of the six rooms and never lies on the path (it is not in R.Path).
// One thing is told at a time, in the turn it is needed for, and only what has been told is shown on the screen. F.les counts the lessons:
//   0 1 2   he shows his blow; the buttons say what each one beats. Repeated until you land it. Nothing is spent, nobody loses health
//   3       he hides it. What each of you has left appears. He has no Feint, so your Guard cannot lose
//   4       health appears, and what a tie does. You have lost more than he has, so a tie is yours
//   5       both hands are full again: what you know about him. He does it for certain this once
//   6       everything as in every room. From here his blow is his own choice
// The habit he shows in lesson 5 is one he really has in the rooms of this night (F.hab, from night_main.js).
(function (R) {
  'use strict';
  var N = R.Night, NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, SHOWN = ['S', 'F', 'G'], TWO = { S: 2, G: 2, F: 2 }, YOU = 16, HIM = 17, MAX = 20, MORE = 24;
  function none() { return ['', false]; }
  function full(F) { F.p.hand = N.clone(TWO); F.r.hand = N.clone(TWO); F.t = 0; F.fresh = true; }
  function opens(F) { var i; for (i = 0; i < F.hab.length; i++) if (F.hab[i][0] === 'open') return F.hab[i][1]; return 'S'; }
  function file(F) { var k = opens(F); F.les = 5; F.habits = [['open', k]]; F.seen = {}; F.seen['open' + k] = [3, 4]; }
  R.NightRooms.add('outer', {
    fight: { hp: YOU, hpMax: MORE, hpR: HIM, hpRMax: MAX }, quiet: true,
    start: function (F) { F.les = 0; F.miss = 0; F.hab = F.habits.some(function (h) { return h[0] === 'open'; }) ? F.habits : [['open', 'S']].concat(F.habits); F.habits = []; F.seen = {}; },
    // you fell: up again at the last thing you were told, never before it
    again: function (F) { var G = N.start({ room: 'outer', hp: YOU, hpMax: MORE, hpR: 12, hpRMax: MAX, habits: F.hab, hold: F.hold }); G.les = 6; G.habits = G.hab; G.seen = F.seen; G.fell = (F.fell || 0) + 1; return G; },
    // while he shows his blows the same from both is simply not the answer; after that the rule of every room
    tie: function (F) { if (F.les < 3) return 'r'; var a = N.left(F, 'p'), b = N.left(F, 'r'); return a < b ? 'p' : b < a ? 'r' : F.took === 'p' ? 'r' : 'p'; },
    weight: function (F, s, w) { return F.les < 3 ? 0 : w; },
    ends: function (F, s, k) { return F.les >= 3 && N.weight(F, s, k) >= F[s === 'p' ? 'r' : 'p'].hp; },
    sealed: function (F) { var k = F.les < 3 ? SHOWN[F.les] : F.les === 3 ? 'S' : F.les === 4 ? 'G' : F.les === 5 ? opens(F) : null; if (k && F.r.hand[k] > 0) { F.now.k = k; F.now.forced = true; } },
    after: function (F, res) {
      res.les = F.les; if (F.over) return;
      if (F.les < 3) {
        full(F); F.fresh = false; res.ev = res.ev.filter(function (e) { return e !== 'hand'; }); if (res.won !== 'p') { F.miss++; return; } F.miss = 0; F.les++;
        if (F.les === 3) { F.p.hand.F = F.r.hand.F = 0; F.t = 2; }      // both have thrown their two Feints
      } else if (F.les === 3) { F.les = 4; if (F.t < 2) file(F); }
      else if (F.les === 4) { if (F.fresh) file(F); }                     // until one of you is down to one kind: that comes by itself
      else if (F.les === 5) { F.les = 6; F.habits = F.hab; F.told = 0; }
      else F.told = 1;
    },
    // what may be seen yet: his hand and your cuts, health and hits, the line about ties
    shows: function (F) { return { hands: F.les >= 3, health: F.les >= 4, tie: F.les >= 4 }; },
    fact: function (F, k) { return F.les < 3 ? ['BEATS', false] : F.les < 4 ? none() : ['HITS ' + N.weight(F, 'p', k), false]; },
    same: function (F, k) { return F.les < 3 ? [NAME[N.BEATS[k]], false] : F.les < 4 ? none() : null; },
    foot: function (F) { return F.les < 4 ? '' : 'A HIT NOW TAKES ' + N.weight(F, 'p'); },
    // who knows it all may go in at once, until he means it
    options: function (F, sc) { return sc.o.skip && F.les < 6 ? [{ id: 'skip', s: 'I KNOW THIS. LET ME IN' }] : []; },
    act: function (F, id, sc) { if (id !== 'skip' || !sc.o.skip) return false; sc.picking = false; sc.o.skip(); return true; },
    // the order of this turn: [large, small, kind he shows]
    prompt: function (F) {
      var l = F.les, k = SHOWN[l], a = l < 3 ? N.ANS[k] : null;
      if (l < 3) return ['HE WILL ' + NAME[k], F.miss ? NAME[a] + ' BEATS ' + NAME[k] + '. PRESS ' + NAME[a] + '.' : l === 0 ? 'PRESS THE BLOW THAT BEATS IT.' : l === 1 ? 'WHAT BEATS A FEINT?' : 'AND WHAT BEATS A GUARD?', k];
      if (l === 3) return ['NOW HE HIDES IT', 'ABOVE: WHAT HE HAS LEFT. NO FEINT, SO NOTHING OF HIS BEATS YOUR GUARD.'];
      if (l === 4 && F.p.hand.G && !F.r.hand.F && N.tie(F, 'G') === 'p') return ['GUARD AGAIN', 'IF HE GUARDS TOO, IT LANDS FOR WHO HAS LOST MORE HEALTH. THAT IS YOU, SO THE TIE IS YOURS.'];
      if (l === 4) return ['THE SAME FROM BOTH?', N.tie(F, 'G') === 'p' ? 'IT LANDS FOR WHO HAS LOST MORE HEALTH. THAT IS YOU, SO A TIE IS YOURS.' : 'IT LANDS FOR WHO HAS LOST MORE HEALTH. THAT IS HIM, SO A TIE IS HIS.'];
      if (l === 5) return ['YOU BOTH HAVE NEW HANDS', 'AND YOU KNOW HIM: ON A NEW HAND HE LIKES TO ' + NAME[opens(F)] + '.'];
      return F.told ? null : ['NOW HE MEANS IT', 'EACH BLOW HITS HARDER THAN THE LAST, UNTIL THE NEXT NEW HANDS. PUT HIM ON HIS KNEES.'];
    },
    told: function (r, F, head) { return r.les < 3 ? (r.p === r.r ? 'BOTH ' + NAME[r.p] + '. THAT DOES NOT BEAT IT' : head) : head + '. ' + (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
