// SHOW ME MY RIVAL 2.0 - the goal of the Icehouse. You both stand on one floe. The water that counts for you is the water BEHIND YOU (left), for him the water behind him (right). Whoever is hit slides back towards his own.
//   F.x      where the two of you stand: -4 your heels are over your edge .. 0 the middle .. 4 his heels are over his. A state saved by the older rule (F.at, a board) is read once by at()
//   A HIT    you land: he slides 1 back. He lands: you slide 2 back, for he stands on skates and you do not. Nobody is ever thrown past the edge at once: he stops with his heels over it, and only a hit on one who stands THERE puts him in (F.over.by 'water')
//   THE WAY OUT   the water is behind you and you turn his blow aside (answer it while it falls): he slides past you, and you have changed places. As near as you were to your edge, so near is he now to his
//   where he is not read from his body (no F.watch): a Strike slides 2, a Guard 1, and a Feint goes round the other: whoever lands it with the water at his own back changes places
// res.slid = { from, to, who: the one who slid, swap }, res.ev gets 'slide' or 'swap'. Blows are not spent here.
(function (R) {
  'use strict';
  var MI = R.NightMind, RIM = 4, HIS = 2;
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  function at(F) { if (typeof F.x !== 'number') { var a = F.at; F.x = a && a.length ? Math.max(-RIM + 1, Math.min(RIM - 1, Math.round(a[0] + a[1] / 2))) : 0; delete F.at; } return F.x; }
  function to(w) { return w === 'p' ? 1 : -1; }      // the way the other one slides
  function brink(F, s) { return at(F) * to(s) >= RIM; }      // does the one whom s hits stand with his heels over the water?
  function steps(F, w, k) { return F.watch ? w === 'r' ? HIS : 1 : k === 'S' ? 2 : 1; }
  R.NightRooms.add('ice', {
    RIM: RIM, at: at, brink: brink, steps: steps, free: true, fight: { hp: 18, hpMax: 18, hpR: 18, hpRMax: 18 },
    start: function (F) { F.x = 0; },
    weight: function (F, s, w) { return 2 + MI.extra(F, w); },
    landed: function (F, w, k, res) {
      var a = at(F), d = to(w); res.slid = { from: a, to: a, who: w === 'p' ? 'r' : 'p' };
      if (a * d >= RIM) { res.slid.over = true; F.over = { winner: w, by: 'water' }; }
      else if (!F.watch && k === 'F' && a * d < 0) { F.x = -a; res.slid.swap = true; res.ev.push('swap'); }
      else F.x = d * Math.min(RIM, a * d + steps(F, w, k));
      res.slid.to = F.x; if (!res.slid.swap) res.ev.push('slide');
    },
    after: function (F, res) {
      var a = at(F); if (F.watch && !F.over && !res.won && res.ev.indexOf('aside') >= 0 && a < 0) { F.x = -a; res.slid = { from: a, to: -a, who: 'r', swap: true }; res.ev.push('swap'); }
      MI.free(F, res);
    },
    tie: function (F) { return F.took === 'p' ? 'r' : 'p'; },
    same: function (F, k) { var y = R.Night.tie(F, k) === 'p'; return [brink(F, y ? 'p' : 'r') ? y ? 'TIE: HE IN' : 'TIE:YOU IN' : y ? 'TIE: YOURS' : 'TIE: HIS', y]; },
    ends: function (F, s) { return brink(F, s); },
    score: function (F) { return 0.6 * MI.health(F) + 0.35 * at(F) / RIM; },
    cards: function () { return [[['THE ICEHOUSE', 'WHOEVER IS HIT SLIDES BACK, TOWARDS THE WATER BEHIND HIM.', 'HIT HIM ONCE MORE AT HIS EDGE, AND HE GOES IN. SO DO YOU AT YOURS.', 'A FEINT TAKES YOU ROUND HIM: THEN THE WATER IS BEHIND HIM.']]]; },
    fact: function (F, k) { var a = at(F); return brink(F, 'p') ? ['HE FALLS', true] : [k === 'F' && a < 0 ? 'CHANGES' : k === 'S' ? '2 BACK' : '1 BACK', false]; },
    foot: function (F) {
      var a = at(F); if (F.watch) return a <= -RIM ? 'HEELS OVER THE EDGE. ANSWER LATE' : a >= RIM ? 'ONE MORE HIT AND HE FALLS IN' : a < 0 ? 'WATER BEHIND YOU. ANSWER LATE' : a > 0 ? 'THE WATER IS BEHIND HIM' : '';
      return a <= -RIM ? 'ONE MORE HIT AND YOU FALL IN' : a >= RIM ? 'ONE MORE HIT AND HE FALLS IN' : a < 0 ? 'THE WATER IS BEHIND YOU' : a > 0 ? 'THE WATER IS BEHIND HIM' : 'WHOEVER IS HIT SLIDES BACK';
    },
    // why you lost, and what there was to do about it: stands on the page after the fall
    fell: function (F) {
      if (F.over && F.over.by === 'water') return ['HE HIT YOU WHILE YOUR HEELS WERE OVER THE EDGE.', F.watch ? 'NEXT TIME, ANSWER LATE THERE, WHILE HIS BLOW FALLS. YOU CHANGE PLACES, AND IT IS HIS EDGE.' : 'NEXT TIME, LAND A FEINT THERE. YOU CHANGE PLACES, AND IT IS HIS EDGE.'];
      return ['YOU DID NOT GO IN. HE BEAT YOU DOWN ON THE ICE.', 'IT IS SHORTER TO DRIVE HIM BACK: AT HIS EDGE ONE HIT IS ENOUGH.'];
    },
    told: function (r, F, head) { return head + '. ' + (F.over && F.over.by === 'water' ? (r.won === 'p' ? 'HE GOES IN' : 'YOU GO IN') : lost(r)); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
