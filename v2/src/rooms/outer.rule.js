// SHOW ME MY RIVAL 2.0 - the first lesson: a fight on the road before the fortress. It is not one of the six rooms and never lies on the path (it is not in R.Path).
// One thing is told at a time, in the turn it is needed for, and only what has been told is shown on the screen. F.les counts the lessons:
//   0 1 2   he shows his blow; the buttons say what each one beats. Repeated until you land it. Nothing is spent, nobody loses health
//   3 4     blows are spent now: what each of you has left appears. He still shows it, and throws both his Feints
//   5       he hides it. He has no Feint left, so nothing of his beats your Guard. Health appears, and a hit costs some
//   6       what each blow hits for, and what a tie does. You have less than he has, so a tie is yours. It stays until the hands are full again
//   7       new hands: what you know about him. He does it for certain this once
//   8       everything as in every room, but he does not think ahead yet
// The habit he shows in lesson 7 is one he really has in the rooms of this night (F.hab, from night_main.js).
(function (R) {
  'use strict';
  var N = R.Night, NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, SHOWN = ['S', 'F', 'G', 'F', 'F'], HIDES = 5, TIES = 6, FILE = 7, FREE = 8, TWO = { S: 2, G: 2, F: 2 }, MAX = 20;
  function full(F) { F.p.hand = N.clone(TWO); F.r.hand = N.clone(TWO); F.t = 0; }
  function opens(F) { var i; for (i = 0; i < F.hab.length; i++) if (F.hab[i][0] === 'open') return F.hab[i][1]; return 'S'; }
  function file(F) { var k = opens(F); F.les = FILE; F.habits = [['open', k]]; F.seen = {}; F.seen['open' + k] = [3, 4]; }
  function side(F) { return N.tie(F, 'G'); }
  // whose a tie is now, said again each time it changes sides
  function turned(F) { var y = side(F) === 'p', e = N.left(F, 'p') === N.left(F, 'r'); return [y ? 'NOW A TIE IS YOURS' : 'NOW A TIE IS HIS', e ? 'YOU ARE EVEN. THEN IT IS FOR THE ONE WHO WAS HIT LAST.' : y ? 'YOU HAVE LOST MORE HEALTH. THROW WHAT HE THROWS, AND IT LANDS.' : 'HE HAS LOST MORE HEALTH. DO NOT THROW WHAT HE THROWS.']; }
  R.NightRooms.add('outer', {
    FREE: FREE, SHOWN: SHOWN, fight: { hp: 12, hpMax: MAX, hpR: 16, hpRMax: MAX }, quiet: true,
    start: function (F) { F.les = 0; F.before = F.said = null; F.repeat = false; F.miss = 0; F.hab = F.habits.some(function (h) { return h[0] === 'open'; }) ? F.habits : [['open', 'S']].concat(F.habits); F.habits = []; F.seen = {}; },
    // you fell: up again at the last thing you were told, never before it
    again: function (F) { var G = N.start({ room: 'outer', hp: 18, hpMax: MAX, hpR: 11, hpRMax: MAX, habits: F.hab, hold: F.hold }); G.fell = true; if (F.les < FILE) file(G); else { G.les = FREE; G.habits = G.hab; G.seen = F.seen; } return G; },
    // while he shows his blows the same from both is simply not the answer; after that the rule of every room
    tie: function (F) { if (F.les < HIDES) return 'r'; var a = N.left(F, 'p'), b = N.left(F, 'r'); return a < b ? 'p' : b < a ? 'r' : F.took === 'p' ? 'r' : 'p'; },
    weight: function (F, s, w) { return F.les < HIDES ? 0 : w; },
    ends: function (F, s, k) { return F.les >= HIDES && N.weight(F, s, k) >= F[s === 'p' ? 'r' : 'p'].hp; },
    sealed: function (F, g) {
      F.before = F.les >= TIES ? side(F) : null;                          // whose a tie was when he drew this blow
      var l = F.les, ks, k = l < HIDES ? SHOWN[l] : l === HIDES ? 'S' : l === TIES ? 'G' : l === FILE ? opens(F) : null; if (k && F.r.hand[k] > 0) { F.now.k = k; F.now.forced = true; }
      if (l === FREE && !F.now.forced) { ks = N.kinds(F.r.hand); F.now.k = ks[Math.min(ks.length - 1, Math.floor((g && g.next ? g.next() : Math.random()) * ks.length))]; }      // out here he does not think ahead: he has his habits, and else any blow he holds
    },
    after: function (F, res) {
      var l = res.les = F.les; F.said = F.before || side(F); if (F.over) return;
      if (l < 3) { full(F); F.fresh = false; res.ev = res.ev.filter(function (e) { return e !== 'hand'; }); if (res.won !== 'p') { F.miss++; return; } F.miss = 0; F.les++; }
      else if (l < HIDES) F.les++;
      else if (l <= TIES) { F.repeat = l === TIES; F.les = TIES; if (F.fresh) file(F); }          // until one of you is down to one kind: that comes by itself
      else if (l === FILE) { F.les = FREE; F.habits = F.hab; F.told = 0; }
      else F.told = 1;
    },
    // what may be seen yet: his hand and your cuts, health and hits, the line about ties
    shows: function (F) { return { hands: F.les >= 3, health: F.les >= HIDES, tie: F.les >= TIES }; },
    fact: function (F, k) { return F.les < TIES ? ['BEATS', false] : ['HITS ' + N.weight(F, 'p', k), false]; },
    same: function (F, k) { return F.les < TIES ? [NAME[N.BEATS[k]], false] : null; },
    foot: function (F) { return F.les < HIDES ? '' : 'A HIT NOW TAKES ' + N.weight(F, 'p'); },
    // who knows it all may go in at once, until he means it
    options: function (F, sc) { return sc.o.skip && F.les < FREE ? [{ id: 'skip', s: 'I KNOW THIS. LET ME IN' }] : []; },
    act: function (F, id, sc) { if (id !== 'skip' || !sc.o.skip) return false; sc.picking = false; sc.o.skip(); return true; },
    // the order of this turn: [large, small, kind he shows]
    prompt: function (F) {
      var l = F.les, k = SHOWN[l], a = k && N.ANS[k], t;
      if (l < 3) return ['HE WILL ' + NAME[k], F.miss ? NAME[a] + ' BEATS ' + NAME[k] + '. PRESS ' + NAME[a] + '.' : l === 0 ? 'PRESS THE BLOW THAT BEATS IT.' : l === 1 ? 'WHAT BEATS A FEINT?' : 'AND WHAT BEATS A GUARD?', k];
      if (l === 3) return ['A BLOW THROWN IS GONE', 'YOU EACH HAVE TWO OF EVERY KIND. HE WILL FEINT.', k];
      if (l === 4) return ['HIS LAST FEINT', 'THE CUTS SHOW HOW MANY ARE LEFT: HIS ABOVE, YOURS BELOW.', k];
      if (l === HIDES) return ['NOW HE HIDES IT', F.p.hand.G ? 'HE HAS NO FEINT LEFT. SO NOTHING OF HIS BEATS YOUR GUARD.' : 'BUT HE HAS NO FEINT LEFT. HE CAN ONLY STRIKE OR GUARD.'];
      if (l === TIES) return F.repeat ? turned(F) : ['IF YOU THROW THE SAME', side(F) === 'p' && F.p.hand.G && !F.r.hand.F ? 'THE ONE WITH LESS HEALTH LANDS IT. THAT IS YOU. SO GUARD IS SAFE.' : 'THE ONE WHO HAS LOST MORE HEALTH LANDS IT. NOW THAT IS ' + (side(F) === 'p' ? 'YOU.' : 'HIM.')];
      if (l === FILE) return ['NEW HANDS', (F.fell ? 'BOTH ARE FULL AGAIN, AND' : 'ONE KIND LEFT: BOTH FULL AGAIN, AND') + ' HITS START AT 1. HIS HABIT: HE OPENS WITH A ' + NAME[opens(F)] + '.'];
      return F.told ? (side(F) !== F.said ? turned(F) : null) : ['NOW HE MEANS IT', 'EVERY HIT IS HEAVIER THAN THE LAST. A TIE IS ' + (N.left(F, 'p') === N.left(F, 'r') ? 'FOR WHO WAS HIT LAST: YOU ARE EVEN.' : side(F) === 'p' ? 'YOURS: YOU HAVE LOST MORE.' : 'HIS: HE HAS LOST MORE.')];
    },
    told: function (r, F, head) { return r.les < HIDES ? (r.p === r.r ? 'BOTH ' + NAME[r.p] + '. THAT DOES NOT BEAT IT' : head) : head + '. ' + (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (r.les === HIDES && r.won === 'r' && r.p !== 'G' ? '. GUARD WAS SAFE' : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
