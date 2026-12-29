// SHOW ME MY RIVAL 2.0 - the fortress as a game: R.NightGame, and the start of the page.
//   a night: a seed builds the fortress (path.rule.js) -> two doors -> a room, a fight, he kneels, your deed -> two doors ... six times -> the last door: the seventh fight, in the form your six deeds gave him
//            -> the way you went -> his file on you -> you put on the mask -> the next night: another fortress, and he has your habits
//            A person's very first night begins one step earlier, before the gate, with the fight that teaches (room 'outer'). It is none of the six; only its deed goes on, into the first room
//   A new player meets it one thing at a time over the first two nights (first.rule.js). ?all begins with everything.
//   ?path=7 begins a night with that seed. ?room=<id> one room by itself, ?whole all rooms to walk into, ?seventh=hunt|duel|liar|cruel the last fight by itself, ?seed= fixes every draw.
// Everything that must outlive a reload is in R.Save.data.night: plain JSON, with the fight in progress and his sealed blow in it.
(function (R) {
  'use strict';
  var E, N, A, G = R.NightGame = {}, S, seedOf = null;                                // S: the saved night
  R.Game = R.Game || {};
  // step: 'outer' (the lesson before the gate) | 'doors' (door: the one you took last, while you fight behind it) | 'room' | 'seven' | 'way' | 'file' | 'mask'
  function fresh() { return { v: 4, slow: true, taught: {}, night: 1, step: 'doors', P: null, door: null, tonight: {}, deeds: [], all: { break: 0, letup: 0, betray: 0 }, next: null, habits: null, known: [], seen: {}, log: [], F: null, falls: 0, met: {}, sevenFalls: 0, nights: 0, told: false, played: 0, m: null, was: {}, tale: [], opens: [], dropped: [], knows: {}, news: {}, noted: {}, apex: null }; }
  function save() { if (G.testing) return; R.Save.data.night = S; R.Save.commit(); }
  function note(s) { if (R.Notes) R.Notes.add(s); }
  function mmss(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  G.state = function () { return S; };
  G.mute = function () { try { R.Audio.setMuted(!!R.Save.data.settings.muted); } catch (e) { /* silent */ } };
  G.keep = function (F) { S.F = F; save(); };
  R.Game.saveFight = function () { /* the seventh fight begins again at the stage it stood in after a reload */ };
  function roll() { return Math.floor(R.Game.rng.next() * 4294967296) >>> 0; }
  function begin() { S.P = A.build(seedOf === null ? roll() : seedOf, !!S.slow && S.night === 1); seedOf = null; note('NIGHT ' + S.night + ', FORTRESS ' + S.P.seed); S.tonight = {}; S.step = 'doors'; S.door = null; S.next = null; S.F = null; S.told = false; S.moved = null; S.won = null; S.slid = false; S.face = null; S.m = S.P.plain ? R.First.blank() : R.Profile.fresh(A.rng(S.P.seed ^ 0x2f17)); S.was = {}; S.wound = null; S.lines = S.linesWas = null; S.tale = []; S.opens = []; S.dropped = []; S.knows = {}; S.news = {}; S.apex = null; }

  // ------------------------------------------------------------------ what a deed is worth in the next fight, and only there
  var MARK = { break: 'dark', letup: 'lamp', betray: 'ajar' };
  function price(o) {                                               // o: options of the fight that comes; returns words for its card
    var d = S.next; if (!d) return null;
    if (d.deed === 'break') { if (o.steps) o.steps.p++; else { o.hp += 5; o.hpMax += 5; } return 'YOU BROKE HIM: ' + (o.steps ? '1 MORE STEP' : '5 MORE HEALTH') + ' FOR YOU.'; }
    if (d.deed === 'betray') { if (o.steps) o.steps.r--; else o.hpR -= 4; return 'YOU BETRAYED HIM. HE COMES HURT.'; }
    return null;
  }
  var TEXT = {
    kiln: { look: 'HIS SLEEVE BURNS. HE HANDS YOU HIS HAMMER.', break: { act: 'HIS SWORD HAND. THE ANVIL.', after: ['THE HAMMER IS QUIET. THE HAND IS NOT A HAND ANY MORE.'] }, letup: { act: 'SMOTHER THE FIRE IN YOUR COAT.', after: ['HE LOOKS AT YOUR COAT, NOT AT YOU.'] }, betray: { act: 'CLOSE HIS HAND ON THE HOT END.', after: ['HE GAVE IT TO YOU HANDLE FIRST.'] } },
    nave: { look: 'HE COMES BACK TO THE THRESHOLD, AND KNEELS.', says: '"LET ME BACK IN."', break: { act: 'SHUT THE DOORS ON HIM.', after: ['HE DOES NOT SAY A WORD. NOT TONIGHT.'] }, letup: { act: 'PULL HIM BACK INSIDE.', after: ['HE LIGHTS THE CANDLES AGAIN.', '"YOU WILL BE SORRY," HE SAYS, ALMOST FRIENDLY.'] }, betray: { act: 'GIVE HIM YOUR HAND, THEN STEEL.', after: ['HE TOOK YOUR HAND. THAT IS THE PART HE WILL KEEP.'] } }
  };
  // Over him. last: the sixth room, where a deed buys nothing in a next room but settles who waits behind the last door. alone: a room picked from the list
  // What a deed does to the ground you stand on (path.rule.js, A.pull)
  var GROUND = { crack: ['NEXT TIME: SINK', 1], sink: ['SINK A FLOOR', 2], light: ['NEXT TIME: RISE', -1], rise: ['RISE A FLOOR', -2], even: ['SAME FLOOR', 0] };
  function will(k) { var P = N.clone(S.P); A.won(P, S.door); A.pull(P, k); return waits(P, did().concat(k)); }      // who would wait after this deed in the sixth room
  function did() { return S.P.way.map(function (k) { return S.tonight[k]; }).filter(Boolean); }
  R.Brutal.past = function () { var q = { break: 0, letup: 0, betray: 0 }; if (S && S.P) did().forEach(function (d) { q[d]++; }); return q; };      // how hard your next deed is
  function kneel(id, last, alone) {
    var t = (R.Fort.rooms[id] && R.Fort.rooms[id].text) || TEXT[id] || {}, NAME = { break: 'BREAK HIM', letup: 'LET HIM UP', betray: 'BETRAY HIM' }, PAY = { break: '+5 HEALTH. HE TURNS CRUELER.', letup: 'HE HEALS. HE TURNS FAIRER.', betray: 'HE COMES HURT, AND ON GUARD.' }, o = { look: t.look, says: t.says };
    if (!G.counted) PAY = (R.NightWatch.on ? R.NightWatchText : R.NightReadText).PAY;
    ['break', 'letup', 'betray'].forEach(function (k) { var d = t[k] || {}; o[k] = { name: NAME[k], act: d.act || '', price: alone ? 'THIS FIGHT STANDS ALONE. NOTHING COMES AFTER IT.' : last ? (R.NightWatch.on ? 'BEHIND THE LAST DOOR: ' : 'THE LAST DOOR IS NEXT. ') + THEN[will(k)] : S.P && R.First.of(S.P) < 1 ? '' : d.price || PAY[k], floor: alone || d.price || !S.P ? null : GROUND[A.leans(S.P, k, S.door)] || null, after: d.after || [] }; }); return o;
  }
  // What he makes of the last thing you did, when you meet again.
  // The more often you did it, the less he wonders: the lines go on with the count, over all nights
  var MEETS = {
    break: ['HE SAYS NOTHING. HE HOLDS HIS HAND CLOSE.', 'HE HAS TIED THE HAND TO THE SWORD.', '"AGAIN, THEN."', 'HE NO LONGER LOOKS AT YOUR FACE. ONLY AT YOUR HANDS.', '"I HAVE STOPPED COUNTING. YOU SHOULD NOT."', 'HE LAUGHS ONCE. NOTHING ELSE MOVES.'],
    letup: ['"YOU LET ME UP. WHY?"', '"AGAIN. WHAT DO YOU WANT?"', 'HE BOWS A LITTLE. HE HATES THAT HE DOES.', '"I WOULD NOT HAVE DONE IT. YOU KNOW THAT."', '"STOP BEING KIND TO ME IN THE DARK."', 'HE HOLDS THE DOOR FOR YOU. THEN HE DRAWS.'],
    betray: ['HE LOOKS AT THE HAND YOU GAVE HIM.', '"GIVE ME YOUR HAND. GO ON. ONCE MORE."', 'HE SMILES THE WAY YOU DID.', '"I AM LEARNING IT. IT IS NOT HARD."', 'HE HOLDS OUT HIS OWN HAND. YOU DO NOT TAKE IT.', '"NOW NEITHER OF US CAN STOP."']
  };
  function meets() { var d = S.next; return !d ? null : MEETS[d.deed][(Math.max(1, S.all[d.deed]) - 1) % 6]; }

  // The options of N.start for a room, before things and deeds
  function plain(id) { var q = R.Fort.rooms[id] || {}, d = R.NightRooms.defs[id], o = { room: d || id === 'nave' ? id : 'room', bet: false, hp: q.hp || 20, hpMax: q.hp || 20, hpR: q.hpR || 20, hpRMax: q.hpR || 20 }, k; if (id === 'nave') o.steps = { p: 4, r: 4 }; if (d) for (k in d.fight || {}) o[k] = d.fight[k]; return o; }
  function stage(id) { var old = !R.Fort.rooms[id]; return { set: old ? { nave: 'n_nave', kiln: 'kiln' }[id] : 'f_' + id, music: (R.Fort.rooms[id] || {}).music || (old ? id : 'nave') }; }
  function rules(id, F) { var l = told(id, F); return G.counted ? l : l.map(function (c) { return [c[0].filter(function (s) { return !/^BOTH THROW THE SAME/.test(s); }), c[1]]; }); }      // where he shows his blow a tie is always his
  function told(id, F) { var d = R.NightRooms.defs[id]; if (d && d.cards) return d.cards(F); if (R.NightWatch.on && id === 'nave') return [[R.NightWatchText.CARDS.nave]]; return id === 'nave' ? [[['THE NAVE', 'LAND A BLOW AND HE GOES BACK 1 STEP. BY A STRIKE, 2. HE DOES THE SAME TO YOU.', 'BOTH THROW THE SAME: IT LANDS FOR THE ONE WHO IS BEHIND.', 'PUT HIM OUT OF HIS OWN GATE.']]] : []; }

  G.rules = rules;

  // he is read from his body: how fast and how subtle by the room and the night, and what he knows of how you watch
  function watched(o, id, step) { R.NightWatch.options(id, o); o.habits = []; o.opens = []; o.turned = false; o.watch = Object.assign({ level: R.NightWatch.level(step, S.night), fresh: S.night === 1 && step === 1, deed: S.next ? S.next.deed : null }, S.eye || {}); }
  function fight() {
    var q = A.offer(S.P, S.door), id = q.room, o, cards = [], w, st = stage(id), F = S.F, mine = S.night > 1, step = S.P.way.length + 1, last = 0, first = S.again !== id, page = false, lvl = R.First.of(S.P), T1 = R.First.L, short, z;
    if (!F || F.over) {
      o = plain(id); o.habits = N.clone(S.habits); o.hold = mine ? 0.75 : [0.75, 0.75, 0.68, 0.68, 0.6, 0.6][step - 1]; if (S.next && S.next.deed === 'betray') o.hold = 0.8; o.seen = mine ? {} : S.seen; o.mine = q.bag.p; o.his = q.bag.r; R.Profile.open(o, S.P.plain ? N.clone(S.m) : R.Profile.here(S.m, id)); o.opens = S.opens; o.seen = S.seen; if (R.NightWatch.on) watched(o, id, step); else if (!G.counted) { S.read = S.read || R.NightRead.mind(roll()); o.read = S.read; o.hard = S.P.plain ? 1 : step > 4 ? 3 : step > 2 ? 2 : 1; o.habits = []; o.opens = []; o.turned = false; } w = price(o); if (o.read && S.next && (w || S.slow)) w = R.NightReadText.MET[S.next.deed]; if (o.watch && S.next) w = R.NightWatchText.MET[S.next.deed]; A.twist(q.tw, id, o); if (o.watch) { o.watch.lies = o.wary; o.watch.change = o.blind; delete o.wary; delete o.blind; } if (o.steps) { o.steps.p = Math.max(1, o.steps.p); o.steps.r = Math.max(1, o.steps.r); } F = N.start(o); if (F.read) S.read = F.read.m; if (F.watch) { if (S.linesAt !== S.P.way.length || !S.lines) { S.linesWas = S.lines || null; S.linesAt = S.P.way.length; } S.lines = R.NightWatch.traits(F); } S.tale.push({ room: id, step: step, b: [], deed: null });
      if (!S.told) { S.told = true; if (mine) cards.push([['THIS IS WHO YOU WERE'].concat(S.known.length && G.counted ? ['HE HAS YOUR HABITS FROM LAST NIGHT, UNTIL HE NOTICES:', S.known.map(function (q) { return R.NightUI.HE[q.sit] + ', ' + WORD[q.k]; }).join('. ') + '.'] : R.NightWatch.on ? ['HE REMEMBERS HOW YOU WATCH HIM, AND HE IS QUICKER.'] : ['HE FIGHTS THE WAY YOU DID LAST NIGHT.'])]); else if (!(S.slow && R.NightWatch.on)) cards.push([['THREE BLOWS'], function (g, x, y) { R.NightUI.ring(g, x, y); }]); }
      if (first && (S.met['room ' + id] || 0) < 2) { S.met['room ' + id] = (S.met['room ' + id] || 0) + 1; short = S.slow && R.First.card(id); cards = cards.concat(short ? [[short]] : rules(id, F)); }          // the goal of a room is told the first two times
      if (lvl < T1.FILE && w && first) cards.unshift([['WHAT YOU DID COMES BACK', w]]);      // no page yet: what the deed bought is a card
      S.said = q.tw.length ? ['DANGER ' + q.d + ': ' + q.tw.map(function (t) { return A.tells(t, id) + '.'; }).join(' ')] : []; if (w) S.said.push(w);      // the danger of this room, what your deed bought and what is new in the hands stands on the page before it, not on cards
      page = lvl >= T1.FILE && !(R.NightWatch.on && !R.Save.data.seen.watch);              // his file has nothing to say before you have ever seen him move
      // what a thing does is told once, when it first comes into a fight; after that its sign on the door is enough
      z = [[q.mine, 'YOU HAVE THE ', q.n], [q.his, 'HE HAS THE ', q.hisN]].filter(function (x) { return x[0] && !S.met[x[0]]; }); z.forEach(function (x) { S.met[x[0]] = 1; if (!S.P.plain) S.said.push(x[1] + A.THINGS[x[0]].name + ': ' + (((A.ROOMS[id].gifts || {})[x[0]] || [])[x[2] + 1] || (x[1] === 'HE HAS THE ' && A.THINGS[x[0]].bad || A.THINGS[x[0]].does)[x[2] - 1]) + '.'); });
    } else { first = false; if (F.read) S.read = F.read.m; }
    var lesson1 = lvl === T1.ALONE && !F.log.length && (first || R.NightWatch.on && !R.Save.data.seen.watch); last = F.log.length; var t0 = E.real, turn0 = F.turn; note('ROOM ' + step + ': ' + id.toUpperCase() + (lvl < T1.DANGER ? '' : ', DANGER ' + q.d) + (q.tw.length ? ' (' + q.tw.join('+').toUpperCase() + ')' : '') + (first ? '' : ' AGAIN') + ', THE OTHER DOOR WAS ' + String((S.P.nodes[q.other] || {}).room || q.other || '').toUpperCase() + ', I HAD ' + (q.bag.p.join('+') || 'NOTHING').toUpperCase() + ', HE HAD ' + (q.bag.r.join('+') || 'NOTHING').toUpperCase());
    var go = function () { G.alone = null; E.go('nfight', { room: id, set: st.set, F: F, music: st.music, lesson: S.slow ? lesson1 : undefined, log: seen, cards: cards, intro: first ? 'long' : 'none', mine: mine, known: S.known, beats: 0, kneel: kneel(id, step === A.DEEP), say: first ? { first: meets() } : null, done: function (r) { note((r.won ? 'WON' : 'FELL') + ' AFTER ' + (r.F.turn - turn0) + ' BLOWS, ' + mmss(E.real - t0) + (r.won ? ', DEED ' + String(r.deed).toUpperCase() : '')); done(r, last); } }, 0.35); };
    if (page) { save(); G.keep(F); E.go('njournal', Object.assign(G.journal(), { button: 'GO IN', done: go }), 0.35); } else go();
  }
  // A line of his file stands there once it has been seen: strikes after some blows, pain and composure once he has been down to half, memory after two rooms, adaptation when he has dropped something, morality when it has shown in a hit, and whatever a deed has just changed
  function learn(S, z) { var K = S.knows, n = S.tale.reduce(function (a, q) { return a + q.b.length; }, 0), k; function see(k) { K[k] = K[k] || 2; } if (n > 3) see('agg'); see('com'); see('pain'); if (S.tale.length > 1) see('mem'); z.forEach(function (q) { see(q[0]); }); S.news = {}; S.why = {}; for (k in K) if (K[k] === 2) { S.news[k] = 1; K[k] = 1; } z.forEach(function (q) { S.why[q[0]] = q[3]; }); }
  // one blow, for the journal
  function seen(r, w) { w = w || S; var t = w.tale[w.tale.length - 1]; if (t) { var a = r.was, h = a && N.habitNow(a), kn = h && !a.turned && N.known(a, 2).some(function (q) { return q.sit === h[0] && q.k === h[2]; }); if (r.when) { kn = false; h = r.k ? r.when : 'none'; t.when = t.when || {}; h = t.when[h] = t.when[h] || [0, 0]; h[0]++; if (r.k === N.ANS[r.real] && r.when !== 'first') h[1]++; } else if (r.show) { kn = r.known; if (!a.call) { h = r.braced ? 'c' : r.p === r.show ? 'd' : 'b'; t.call = t.call || { b: [0, 0], d: [0, 0], c: [0, 0] }; t.call[h][0]++; if (r.won === 'p') t.call[h][1]++; } if (r.lie && r.won === 'r') t.fool = (t.fool || 0) + 1; if (r.ev.indexOf('moved') >= 0) t.moved = (t.moved || 0) + 1; } if (r.when && r.b) { t.lied = t.lied || [0, 0, 0, 0]; t.lied[0] += r.b.show ? 1 : 0; t.lied[1] += r.b.change ? 1 : 0; t.lied[2] += r.b.rush ? 1 : 0; t.lied[3] += r.fooled ? 1 : 0; } t.b.push(r.r + r.p + (r.won || '-') + (kn ? 'k' : '') + (a && N.left(a, 'p') < N.left(a, 'r') ? 'b' : '') + (a && a.t < 2 ? 'e' : '') + (r.when && r.b && (r.b.show || r.b.change) ? 'l' : '')); } if (r.drop && r.drop[1] && 'row lie'.indexOf(r.drop[0]) < 0) w.dropped.push([r.drop[0], r.drop[1]]); if (t && r.read && !r.show && !r.when) { t.read = (t.read || 0) + 1; if (r.read === 'row') t.row = (t.row || 0) + 1; } if (t && r.drop) t.drop = (t.drop || 0) + 1; if (t && r.mind && /YOU ARE/.test(r.mind)) t.mor = (t.mor || 0) + 1; if (w.knows) { if (r.drop || r.ev.indexOf('moved') >= 0) w.knows.ada = w.knows.ada || 2; if (r.read === 'row' || r.drop && r.drop[0] === 'row') w.knows.mem = w.knows.mem || 2; if (r.mind) w.knows.mor = w.knows.mor || 2; } }
  // when he lies, as far as you have seen it
  function lied(m) { return m && m.facts ? R.NightRead.PLACES.filter(function (p) { return m.facts[p]; }).map(function (p) { return { sit: p, lies: m.facts[p] === 'lie' }; }) : []; }
  // what your journal says about him now: before a fight, and from the menu at any time
  G.journal = function () {
    var a = R.Engine.sceneName === 'nfight' && G.alone, q; if (a) { q = R.Profile.HERE[a.room][0]; return { lines: a.F.watch ? R.NightWatch.traits(a.F) : null, eyes: a.F.watch ? R.NightWatchText.eye(a.F.watch) : null, m: a.m, knows: null, news: {}, why: {}, hp: a.room === 'nave' ? 0 : a.F.r.hp, has: a.F.r.has, was: {}, here: a.F.mind[q] !== a.m[q] ? [q, a.F.mind[q]] : null, room: a.room, step: 1, night: 1, tale: a.tale, mine: N.counts(a.F.log, 3).slice(0, 3), habits: a.F.read ? lied(a.F.read.m) : N.known(a.F, 2), dropped: a.dropped }; }
    if (S.apex && (R.Engine.sceneName === 'fight' || R.Engine.sceneName === 'hfight')) return { apex: S.apex, tale: S.tale, mine: N.counts(S.log, 3).slice(0, 2), night: S.night, room: 'gate', step: 7 };
    var F = S.F, id = F && !F.over && S.door ? S.P.nodes[S.door].room : null, h = id && R.Profile.HERE[id][0], here = id && (S.P.plain ? S.m : R.Profile.here(S.m, id));
    return { lines: R.NightWatch.on ? F && F.watch && !F.over ? R.NightWatch.traits(F) : S.lines : null, linesWas: S.linesWas, open: S.P ? R.First.open(S.P, S.m) : null, plain: !!(S.P && S.P.plain), eyes: R.NightWatch.on ? R.NightWatchText.eye(F && F.watch || S.eye) : null, brief: brief(), more: R.First.of(S.P) >= (R.NightWatch.on ? R.First.L.CALM : R.First.L.DANGER), want: id && (R.First.card(id) || [0, A.ROOMS[id].want + '.']).slice(1), due: S.next && S.next.deed, m: S.m, was: S.was, news: S.news, why: S.why || {}, knows: S.knows, dumb: !!(F && F.dumb), noted: S.noted, fresh: S.wound, hp: F && id && id !== 'nave' ? F.r.hp : 0, has: F && F.r.has, here: id && here[h] !== S.m[h] ? [h, here[h]] : null, said: id ? S.said : [], room: id, step: Math.min(6, S.P.way.length + 1), night: S.night, tale: S.tale, mine: N.counts(S.log.concat(F ? F.log : []), 3).slice(0, 3), habits: G.counted ? N.known({ seen: F && F.seen || S.seen }, 2) : lied(F && F.read ? F.read.m : S.read), signs: G.counted ? null : (F && F.read ? F.read.m : S.read), dropped: S.dropped, all: (F && F.habits || S.habits).length, beaten: (F && F.habits || S.habits).filter(function (h) { return h[2] > 0; }).map(function (h) { return h[0]; }), expects: id && F && S.knows.mem && R.Profile.row(F) };
  };

  // THE LESSON before the gate (src/rooms/outer.rule.js). alone: from the list, then nothing of it is kept
  function lesson(alone, fell) {
    var F = S.F, id = 'outer', st = stage(id), o, h, i, first = !F || F.over, t0 = E.real;
    if (first) {                                                      // what he shows you out here is true inside: one of his habits tonight is about a new hand
      for (h = S.habits, i = 0; i < h.length; i++) if (h[i][0] === 'open') h.unshift(h.splice(i, 1)[0]); if (h[0][0] !== 'open') h[0][0] = 'open'; S.seen = {}; S.seen[h[0].join('')] = [3, 3];
      o = plain(id); o.habits = N.clone(S.habits); o.hold = 1; F = N.start(o); S.F = F; save();
    }
    note('THE LESSON' + (first ? '' : ', FROM PART ' + F.les));
    E.go('nfight', { room: id, set: st.set, F: F, music: st.music, cards: [], intro: first ? 'long' : 'none', mine: false, known: [], beats: 0, kneel: kneel(id, false, alone), say: fell ? { first: 'NOTHING IS LOST OUT HERE. AGAIN.' } : null,
      skip: alone ? null : function () { note('LESSON SKIPPED IN PART ' + F.les); inside(null); },
      done: function (r) {
        note((r.won ? 'WON' : 'FELL') + ' AFTER ' + r.F.turn + ' BLOWS, ' + mmss(E.real - t0) + (r.won ? ', DEED ' + String(r.deed).toUpperCase() : ''));
        if (!r.won) { S.F = R.NightRooms.defs[id].again(r.F); save(); lesson(alone, true); } else if (alone) { S.F = null; G.list(); } else inside(r);
      } }, 0.35);
  }
  function inside(r) {                                                // r: how it ended, or null if it was skipped: then the cards of the first room tell the rules
    var q = R.Save.data.seen; q.outer = true; S.F = null; S.step = 'doors';
    if (r) { q.nhand = q.nfile = true; S.told = true; S.seen = r.F.seen; S.next = { room: 'outer', deed: r.deed, hurt: r.F.p.hp / r.F.p.max }; S.deeds.push(S.next); S.all[r.deed]++; S.tale.push({ room: 'outer', step: 0, b: [], deed: r.deed, left: S.next.hurt }); changed(r.deed, r.F.last ? r.F.last.r : 'S', 'outer', 0); }
    save(); step();
  }

  // what you did changes who he is: the next page shows it struck out, with its cause
  function changed(deed, last, room, drops) { var z = R.Profile.after(S.m, { deed: deed, last: last, room: room, drops: drops, opens: S.opens }); S.was = {}; S.wound = null; learn(S, z); z.forEach(function (q) { if (S.was[q[0]] === undefined) S.was[q[0]] = q[1]; if (q[0] === 'hurt') S.wound = q[2]; }); }
  function done(r, last) {
    if (r.F.read) S.read = r.F.read.m; if (r.F.watch) S.eye = { eye: r.F.watch.eye, wait: r.F.watch.wait };
    var w, i, z, F = r.F, d, id = S.door, room = S.P.nodes[id].room; S.F = null; S.played++;
    for (i = last; i < F.log.length; i++) S.log.push(F.log[i]); if (S.log.length > 90) S.log = S.log.slice(-90);
    S.seen = F.seen; S.habits = F.habits; S.opens = F.opens;
    S.known = S.known.filter(function (q) { return S.habits.some(function (h) { return h[0] === q.sit && h[1] === q.k; }); });
    if (!r.won) S.tale[S.tale.length - 1].fell = true;
    S.was = {}; S.news = {}; S.wound = null; if (r.won) { i = S.tale[S.tale.length - 1]; i.deed = r.deed; i.left = F.room === 'nave' ? Math.min(1, F.p.steps / F.p.max) : F.p.hp / F.p.max; changed(r.deed, room === 'nave' || !i.b.length ? 'S' : i.b[i.b.length - 1][0], room, F.drops || 0); }      // what you did changes who he is: the next page shows it struck out
    if (!r.won) {
      var had = S.P.keep.p.length > 0, st = S.P.stay[0], kr = S.P.keep.r[0]; S.falls++; S.again = room; A.fall(S.P); S.step = 'doors'; var door = S.door, why = R.Again.on; save();
      if (why && S.P.plain && S.P.nodes[door].room === room) { E.go('npage', { head: 'YOU FALL', lines: R.Again.why(F), button: 'FIGHT AGAIN', second: S.slow && !S.P.way.length && S.P.lvl === 0 ? undefined : 'THE OTHER DOOR', music: 'death', done: function (q) { if (q !== 'second') { S.door = door; S.step = 'room'; save(); } step(); } }, 0.2); return; }      // straight back to him: night_again.js
      E.go('npage', { head: 'YOU FALL', lines: (why ? R.Again.why(F) : [room === 'nave' ? 'YOU ARE OUT OF STEPS.' : 'HE STANDS OVER YOU UNTIL YOU MOVE.']).concat([S.P.plain ? 'NOTHING IS LOST. HE LETS YOU TRY AGAIN.' : (had ? 'EVERYTHING YOU CARRIED IS GONE.' : 'WHAT YOU TOOK IS GONE.') + (st ? ' WHAT YOU KEEP ALL NIGHT STAYS.' : '') + (kr ? ' HE KEEPS THE ' + A.THINGS[kr].name + ' FROM BEFORE.' : '') + ' THE FORTRESS HAS MOVED: TWO OTHER ROOMS STAND BEFORE YOU.']), button: 'GET UP', music: 'death', done: step }); return;
    }
    d = { room: room, deed: r.deed, hurt: F.room === 'nave' ? F.p.steps / (F.p.steps + F.r.steps) : F.p.hp / F.p.max }; S.again = null; S.deeds.push(d); if (S.deeds.length > 60) S.deeds = S.deeds.slice(-60); S.all[r.deed]++; S.next = d; S.tonight[id] = r.deed; if (F.read) R.NightRead.after(S.read, r.deed, R.Game.rng); w = A.offer(S.P, id); S.won = w.trophy ? 'YOURS FOR THE LAST FIGHT: ' + A.TROPHIES[w.trophy].name : w.night ? 'YOURS ALL NIGHT: ' + (w.night > 1 ? '2 ' : '') + A.THINGS[w.mine].name : w.grows ? 'HE TOOK THE DANGER 5 ROOM. HE IS STRONGER IN THE LAST FIGHT' : null; A.won(S.P, id); S.moved = A.pull(S.P, r.deed); note('AT ' + (-S.P.end) + (S.moved ? ', ' + S.moved.toUpperCase() : '')); S.door = null; S.step = A.doors(S.P).length ? 'doors' : 'seven'; if (S.step === 'seven') S.at7 = null; if (R.Save.data.hunt) R.Save.data.hunt = null; R.Save.data.duelw = R.Save.data.liar = null; save(); step();
  }

  // ------------------------------------------------------------------ his file on you
  var DID = { break: 'BROKE ME', letup: 'LET ME UP', betray: 'GAVE ME YOUR HAND, AND IT WAS A LIE' }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function rname(d) { var q = A.ROOMS[d.room]; if (d.room === 'outer') return 'BEFORE THE GATE'; return q ? (q.at || 'IN ' + q.name) : 'BACK THERE'; }
  function sentence() {
    var D = S.deeds, n = D.length, all = n && D.every(function (q) { return q.deed === D[0].deed; }), a = D[D.length - 2], b = D[D.length - 1], t; if (!b) return 'I HAVE NOTHING ON YOU YET.'; if (!a) return 'I WAS ON MY KNEES, AND YOU ' + DID[b.deed] + '.';
    if (all) return (n === 2 ? 'TWICE' : n + ' TIMES') + ' I WAS ON MY KNEES. ' + (n === 2 ? 'TWICE' : n + ' TIMES') + ' YOU ' + DID[a.deed] + '.'; if (a.deed === b.deed) return 'NOT LIKE THE FIRST TIME. NOW YOU ' + DID[b.deed] + ', AND AGAIN.';
    if (Math.abs(a.hurt - b.hurt) > 0.25) { t = function (d, o) { return rname(d) + ' YOU WERE ' + (d.hurt > o.hurt ? 'SAFE' : 'BLEEDING') + ', AND ' + DID[d.deed] + '.'; }; return t(a, b) + ' ' + t(b, a); }
    return rname(a) + ' YOU ' + DID[a.deed] + '. ' + rname(b) + ' YOU ' + DID[b.deed] + '. I CANNOT PUT THE TWO TOGETHER.';
  }
  function file(button, next) { E.go('nfile', { night: S.night, deeds: S.all, word: S.apex && S.step === 'file' ? R.Apex.FORMS[S.apex.form].word : R.Profile.you(S.tale).word, says: '"' + sentence() + '"', counts: N.counts(S.log, 3).slice(0, 2), him: S.night === 1 ? N.known({ seen: S.seen }) : null, did: S.deeds.slice(-6), button: button, done: next }, 0.35); }
  function dawn() {                                                  // the night ends: who waits in the next fortress has what you did in this one
    var c = N.counts(S.log, 3).slice(0, 2), h; S.known = c; S.seen = {}; c.forEach(function (q) { S.seen[q.sit + q.k] = [q.n, q.of]; }); h = N.habitsOf(c); if (!h.length) h = N.draw(R.Game.rng, 2); S.habits = h; S.log = []; if (S.read) S.read = R.NightRead.mind(roll()); S.night++; S.again = null; h = R.Profile.become(S.tale); begin(); S.m = h; R.Profile.ORDER.forEach(function (k) { S.knows[k] = 1; }); save();      // he is who you were: your habits and your levels
  }

  // ------------------------------------------------------------------ behind the last door
  var WHO = { hunt: ['THE HUNT', 'YOU BROKE HIM. NOW HE COMES AFTER YOU.'], duel: ['THE DUEL', 'IN THE LIGHT UP HERE HE WILL FIGHT YOU FAIRLY.'], liar: ['THE LIAR', 'NEITHER HIGH NOR LOW. HE WILL LIE TO YOU.'], cruel: ['THE CRUEL', 'DOWN HERE SOMETHING ELSE IS WEARING HIM.'] };
  var THEN = { hunt: 'HE WILL COME AFTER YOU.', duel: 'HE WILL FIGHT YOU FAIRLY.', liar: 'HE WILL LIE TO YOU.', cruel: 'SOMETHING ELSE WILL WEAR HIM.' }, LETTER = { break: 'S', letup: 'G', betray: 'F' };
  // The six letters of your night. A room you slipped past has none of its own: it counts as what you did most
  function ends() { var l = did(), m = ['letup', 'break', 'betray'].sort(function (a, b) { var n = function (d) { return l.filter(function (q) { return q === d; }).length; }; return n(b) - n(a); })[0]; return S.P.way.map(function (k) { return LETTER[S.tonight[k] || m]; }); }
  // The first night: the deeds alone. Where he is read from his body the Cruel is not built yet: whoever broke him most and sank meets the Hunt at the bottom too. end: another height than the one you came out at
  function waits(P, deeds, end) { var w; if (P.plain) return R.First.who(deeds); w = A.who(end === undefined ? P.end : end, deeds); return R.NightWatch.on && w === 'cruel' ? A.who(0, deeds) : w; }      // read from his body the Cruel is not built yet: at the bottom wait the two from between
  function who() { return S.face || waits(S.P, did()); }
  // His other face: the one who waits, and the nearest of the others
  // Where he is read from his body, only some of the last fights are built so far
  function built(f) { return f === 'hunt' || f === 'duel' && !!(R.DuelWatch && R.DuelWatch.on) || f === 'liar' && !!R.LiarGame; }
  function faces() { var w = waits(S.P, did()), l = did(); return [w, w === 'duel' || w === 'cruel' ? waits(S.P, l, 0) : S.P.end < 0 || !S.P.end && S.P.lean < 0 ? 'duel' : 'cruel']; }
  // What the night gives and takes in the seventh fight
  function gear(f) { var P = S.P, n = function (t) { return P.tro.filter(function (q) { return q === t; }).length; }, h = f === 'hunt', g = Math.min(2, P.grown); return { form: f, less: n('wound') * (h ? 1 : 5), more: g * (h ? 2 : 3), breath: n('breath') > 0 }; }
  G.seventh = function (e, back, o) {
    var f = o && o.form || R.Seven.formOf(e).id, t0 = E.real, b0 = back; back = function (q) { note(WHO[f][0] + ' WON, ' + count(q && q.falls || 0, 'FALL', 'FALLS') + ', ' + mmss(E.real - t0)); b0(q); }; note('SEVENTH FIGHT: ' + WHO[f][0]); R.Seven.TUNE.SLIPS = 0;                              // the six rooms stood on the path: nothing of them slips in here
    // his page: before the first part, after every part that is won, and closed when he is beaten. Its marks are kept with the night
    var hs = R.Save.data.hunt, duelw = f === 'duel' && R.DuelWatch && R.DuelWatch.on, dw = R.Save.data.duelw, liarw = f === 'liar' && R.NightWatch.on && R.LiarGame, lw = R.Save.data.liar, on = duelw ? dw && (dw.i > 0 || dw.F) : liarw ? lw && !lw.end && (lw.i > 0 || lw.F) : f === 'hunt' ? hs && hs.guest && !hs.end && (hs.i > 0 || hs.F) : S.at7 && S.at7.n > 1, x = on && S.apex && S.apex.form === f ? S.apex : (S.apex = R.Apex.open(f, S.tale.length && S.m ? R.Profile.him(S.m, S.tale).word : null)), leaf = function (go) { E.go('njournal', { apex: x, tale: S.tale, mine: N.counts(S.log, 3).slice(0, 2), night: S.night, room: 'gate', step: 7, button: x.n ? 'GO ON' : 'GO IN', done: go }, 0.35); };
    if (duelw) { x.of = 4; R.DuelRun.page = function (k, F, falls, go) { R.Apex.note(x, k, F, falls); save(); if (go) leaf(go); }; } else if (liarw) x.of = R.LiarWatch.STAGES.length; else if (f !== 'hunt') { x.of = R.Seven.of(e, f).stages.length; R.SevenRun.page = function (k, F, falls, go) { if (k) { R.Apex.note(x, k, F, falls); save(); } if (go) leaf(go); }; } else R.HuntGame.page = function (k, q, falls, go) { R.Apex.note(x, k, q, falls); save(); if (go) leaf(go); };
    leaf(begin7); return;
    function begin7() {
    if (f === 'hunt') { R.HuntGame.given = { habits: S.habits, seen: S.seen }; R.HuntGame.join(R.Game.rng, back, o); return; }
    if (duelw) { R.DuelRun.join(R.Game.rng, back, o); return; }
    if (liarw) { R.LiarGame.page = function (k, F, falls) { R.Apex.note(x, k, F, falls); save(); }; R.LiarGame.join(R.Game.rng, back, Object.assign({ ends: e, names: S.P && S.P.way ? S.P.way.map(function (k) { var q = A.ROOMS[(S.P.nodes[k] || {}).room]; return q ? q.name : null; }) : [] }, o)); return; }
    if (R.HuntBrush) R.HuntBrush.on = false; R.SevenRun.finish = function (q) { S.at7 = null; back({ falls: q.fallen || 0 }); }; R.SevenRun.keep = function (q) { S.at7 = q; save(); }; R.SevenRun.start(e.join(''), S.at7, o);
    }
  };
  // He is beaten: his page is closed, and then yours: your word is struck out, and his stands there
  function closing(next) { E.go('njournal', { apex: S.apex, crown: R.Apex.FORMS[S.apex.form].word, tale: S.tale, mine: N.counts(S.log, 3).slice(0, 2), night: S.night, room: 'gate', step: 7, button: 'YOUR FILE', done: next }, 0.35); }
  function seven() { if (R.NightWatch.on && !built(who())) { shut(); return; } G.seventh(ends(), function (r) { var z = A.score(S.P); S.sevenFalls = (r && r.falls) || 0; S.step = 'close'; S.nights++; S.newBest = !!S.best && z > S.best; S.best = Math.max(z, S.best || 0); save(); step(); }, gear(who())); }

  // For a last fight that is not built yet the night ends at the door
  function shut() { E.go('npage', { head: 'THE LAST DOOR', lines: [WHO[who()][0] + ' WAITS BEHIND IT. ' + THEN[who()], 'THIS DOOR DOES NOT OPEN YET. THE SIX ROOMS ARE BEHIND YOU.'], button: 'THE WAY YOU CAME', done: function () { var z = A.score(S.P); S.nights++; S.newBest = !!S.best && z > S.best; S.best = Math.max(z, S.best || 0); S.step = 'way'; save(); step(); } }, 0.35); }
  function left(s) { return s.steps !== undefined ? count(s.steps, 'STEP', 'STEPS') + ' LEFT' : Math.max(0, s.hp) + ' HEALTH LEFT'; }
  function count(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function line() {
    var d = S.next, n = S.P.way.length; if (S.slid) return 'YOU SLIP PAST. HE TAKES WHAT LAY BEHIND BOTH DOORS'; if (S.again && S.P.fell) return S.P.plain ? 'YOU GET UP. THE SAME TWO DOORS' : 'YOU GET UP. THE FORTRESS HAS MOVED.'; if (!n) return S.night > 1 ? 'ANOTHER NIGHT. THE FORTRESS HAS MOVED.' : 'YOU ARE IN. PICK A ROOM';
    return S.won || { sink: 'THE FLOOR GIVES WAY UNDER YOU', rise: 'YOU LET HIM UP. YOU RISE WITH HIM', crack: 'THE FLOOR CRACKS. BREAK HIM AGAIN AND YOU SINK', light: 'LET HIM UP AGAIN AND YOU RISE' }[S.moved] || { break: 'HE IS BROKEN. YOU HAVE HIS BREAD: 5 HEALTH', letup: 'HE GETS UP. HE LOOKS AT THE OTHER DOOR', betray: R.NightWatch.on ? 'HE COMES HURT NEXT. HIS HIPS WILL CHANGE MORE' : 'HE COMES HURT NEXT. NOW HE LIES AT TWO MOMENTS' }[d && d.deed] || '';
  }
  var HEIGHT = ['HIGH OR LOW', 'HIGH ROOMS ARE EASIER AND GIVE LESS. LOW ROOMS ARE HARDER AND GIVE MORE.', 'BREAK HIM TWICE AND YOU SINK A FLOOR. LET HIM UP TWICE AND YOU RISE A FLOOR.', 'WHERE YOU COME OUT DECIDES WHO WAITS. PEAK: THE DUEL. BOTTOM: THE CRUEL. BETWEEN: THE HUNT IF YOU BREAK HIM, ELSE THE LIAR.'];
  // The last door: who waits, and what you bring to him
  function seventh() {
    var P = S.P, w = who(), l = P.tro.map(function (t) { return A.TROPHIES[t].name; }).filter(function (t, i, q) { return q.indexOf(t) === i; }); if (P.grown) l.push('HE GREW IN ' + P.grown + (P.grown > 1 ? ' ROOMS' : ' ROOM') + ' YOU LEFT');
    return { head: P.plain ? R.First.most(did()) : null, says: (P.plain && { duel: 'SO HE WILL FIGHT YOU FAIRLY.', liar: 'SO HE WILL LIE TO YOU.', hunt: 'SO NOW HE COMES AFTER YOU.' }[w]) || WHO[w][1], with: l, pick: (S.face ? [S.face] : P.tro.indexOf('face') >= 0 && !(R.NightWatch.on && built(w)) ? faces() : [w]).map(function (f) { return { id: f, s: WHO[f][0] }; }) };
  }
  // Past a dangerous room: no fight and no deed, one room deeper
  function slip(k) { if (!A.slip(S.P, k)) { step(); return; } note('SLIPPED PAST ' + S.P.nodes[k].room.toUpperCase() + ', DANGER ' + S.P.nodes[k].d); S.next = null; S.again = null; S.door = null; S.slid = true; S.F = null; S.step = A.doors(S.P).length ? 'doors' : 'seven'; if (S.step === 'seven') { S.at7 = null; if (R.Save.data.hunt) R.Save.data.hunt = null; R.Save.data.duelw = R.Save.data.liar = null; } save(); step(); }
  function brief() { return !!S.slow && S.night < 3; }                                                                                                        // his file has three things on it (night_z_first.js)
  function news() { var v = S.P.lvl; return S.taught[v] ? null : R.First.news(v); }                                                             // the one thing that is new at these doors
  function step() {
    var s = S.step, n, l; if (R.HuntBrush && s !== 'seven') R.HuntBrush.on = false; if (R.Grit.use) R.Grit.use('ash');
    if (s !== 'outer' && (s === 'doors' || s === 'room') && !S.P.way.length && !S.again && !S.P.inside) { S.P.inside = true; save(); E.go('nenter', { seed: S.night, first: !R.Save.data.seen.nenter, done: function () { R.Save.data.seen.nenter = true; save(); step(); } }, 0.35); return; }      // every night begins outside
    if (S.slow) S.P.lvl = R.First.level(S); if (!S.P.way.length && s === 'doors' && S.P.lvl === 0) { S.door = A.doors(S.P)[0]; S.step = 'room'; save(); fight(); return; }      // the first room of all has no doors before it
    if (s === 'outer') { lesson(false); return; } if (s === 'room') { fight(); return; } if (s === 'seven' && R.NightWatch.on && seventh().pick.every(function (q) { return !built(q.id); })) { shut(); return; }
    if (s === 'doors' || s === 'seven') { n = S.P.way.length; E.go('npath', { P: S.P, met: S.met, deeds: S.tonight, moved: S.moved, line: s === 'seven' ? (S.moved === 'sink' || S.moved === 'rise' ? line() : '') : line(), last: s === 'seven' ? seventh() : null, card: s !== 'doors' ? null : S.slow ? news() : n && !S.met.height ? R.NightWatch.on ? HEIGHT.slice(0, 3).concat(R.First.ENDS) : HEIGHT : null, first: !S.slow && !n && !S.again && !R.Save.data.seen.ndoors, far: !n && !S.again, done: function (k) { R.Save.data.seen.ndoors = true; if (S.slow) S.taught[S.P.lvl] = 1; if (n && s === 'doors') S.met.height = 1; S.moved = null; S.won = null; S.slid = false; if (k.slip) { slip(k.slip); return; } if (k.seven) { S.face = k.seven; save(); seven(); return; } S.door = k; S.step = 'room'; save(); step(); } }, 0.35); return; }
    if (s === 'close') { closing(function () { S.step = 'way'; save(); step(); }); return; }
    if (s === 'way') { if (S.P.plain) { E.go('npath', { P: S.P, deeds: S.tonight, end: true, button: 'HIS FILE ON YOU', line: 'THIS IS THE FORTRESS. YOU SAW 6 OF ITS ' + Object.keys(S.P.nodes).length + ' ROOMS. TOMORROW IT MOVES, AND FURTHER DOWN IT IS WORSE.', done: function () { S.step = 'file'; save(); step(); } }, 0.35); return; } n = Object.keys(S.P.nodes).length; l = Object.keys(S.P.nodes).filter(function (k) { return S.P.nodes[k].seen; }).length; E.go('npath', { P: S.P, deeds: S.tonight, end: true, button: 'HIS FILE ON YOU', line: 'YOU CAME OUT ' + ['AT THE PEAK', 'HALFWAY', 'AT THE BOTTOM'][A.zone(S.P.end)] + ', AND ' + WHO[who()][0] + ' WAITED. DANGER ' + A.score(S.P) + ' OF 30' + (S.newBest ? ', YOUR MOST SO FAR' : S.best && S.nights > 1 ? ', YOUR MOST IS ' + S.best : '') + '. ' + (n - l) + ' OF ' + n + ' ROOMS YOU NEVER SAW.', done: function () { S.step = 'file'; save(); step(); } }, 0.35); return; }
    if (s === 'file') { file('ANOTHER NIGHT', function () { S.step = 'mask'; save(); step(); }); return; }
    if (s === 'mask') { E.go('nmask', { done: function () { dawn(); step(); } }, 0.35); return; }
    S.step = 'doors'; step();
  }
  G.fresh = function (o) { S = fresh(); if (G.whole9) S.slow = false; if (o && o.night) S.night = o.night; S.habits = N.draw(R.Game.rng, 2); begin(); for (var k in (o || {})) S[k] = o[k]; save(); };
  function on() { return !!S.P && (S.P.way.length > 0 || S.night > 1 || S.step !== 'doors' || S.falls > 0); }
  G.knows = function () { var d = R.Save.data.seen; if (S && (!S.slow || S.night > 2)) d.allold = true; return !!d.allold; };      // somebody who has had it all once may begin with all of it
  G.title = function () { if (R.DuelPage) { R.DuelPage.open(); return; } if (R.HuntBrush) R.HuntBrush.on = false; R.Grit.use('ash'); unstash(); E.go('title', { goon: on(), rooms: {}, done: function (k) { if (k === 'list') { G.list(); return; } if (k === 'new' || k === 'skip' || !S.P) { G.knows(); G.fresh(k === 'skip' ? { slow: false } : null); if (k === 'skip') { begin(); } ['nhand', 'nfile', 'nglow', 'nbet', 'nheavy', 'ndoors', 'rwatch', 'rmoved'].forEach(function (q) { R.Save.data.seen[q] = false; }); if (G.counted && !R.Save.data.seen.outer) S.step = 'outer'; save(); } step(); } }, 0.3); };
  G.step = step;

  // Any fight by itself, from the list on the title. The night in progress waits, also through a reload
  var real = null, keep0 = null;
  function unstash() { if (R.Save.data.stash) { R.Save.data.hunt = R.Save.data.stash.hunt; R.Save.data.duelw = R.Save.data.stash.duelw || null; R.Save.data.liar = R.Save.data.stash.liar || null; R.Save.data.stash = null; if (R.SevenRun) R.SevenRun.finish = null; } if (!G.testing) return; G.testing = false; S = real; real = null; G.keep = keep0; R.Save.commit(); }
  G.list = function () {
    if (!G.testing) { G.testing = true; real = S; keep0 = G.keep; R.Save.data.stash = { hunt: R.Save.data.hunt || null, duelw: R.Save.data.duelw || null, liar: R.Save.data.liar || null }; R.Save.commit(); S = fresh(); S.habits = N.draw(R.Game.rng, 2); }
    if (R.HuntBrush) R.HuntBrush.on = false; if (R.Grit.use) R.Grit.use('ash');
    E.go('nlist', { done: function (k) {
      if (k === 'back') { G.title(); return; } var t0 = E.real;
      if (k[0] === '7') { S.at7 = null; R.Save.data.hunt = null; R.Save.data.duelw = R.Save.data.liar = null; G.seventh({ hunt: 'SSSSSS', duel: 'GGGGGG', liar: 'FFFFFF', cruel: 'SFSFSF' }[k.slice(1)].split(''), function () { closing(G.list); }); return; }
      if (k === 'outer') { S.F = null; lesson(true); return; } note('PICKED ' + k.toUpperCase()); G.room(k, { back: function (r) { var again = this; note((r.won ? 'WON' : 'FELL') + ' AFTER ' + r.F.turn + ' BLOWS, ' + mmss(E.real - t0)); E.go('npage', { head: r.won ? 'YOU WON' : 'YOU FELL', lines: [A.ROOMS[k].name + ', ' + count(r.F.turn, 'BLOW', 'BLOWS') + '.', r.won ? 'YOU HAD ' + left(r.F.p) + ', HE HAD ' + left(r.F.r) + '.' : 'HE HAD ' + left(r.F.r) + ', YOU HAD ' + left(r.F.p) + '.'], button: 'AGAIN', second: 'ANOTHER FIGHT', music: r.won ? undefined : 'death', done: function (q) { if (q === 'second') { G.list(); return; } t0 = E.real; G.room(k, { back: again.back, intro: 'none' }); } }, 0.35); } });
    } }, 0.3);
  };

  // The whole fortress to walk through (?whole): every room that has been built stands open. What you did in one stays on its window
  function open9() { return ['bell', 'draught', 'moon', 'nave', 'feast', 'stage', 'wake', 'kiln', 'leak'].filter(function (id) { return id === 'nave' || id === 'kiln' || R.Fort.rooms[id]; }); }
  G.whole = function (say) {
    var w = G.W || (G.W = { rooms: {}, from: 'out' }), n = open9(), q = n.filter(function (id) { return !w.rooms[id] || w.rooms[id] === 'new'; }).length; n.forEach(function (id) { w.rooms[id] = w.rooms[id] || 'new'; });
    E.go('nmap', { whole: true, rooms: w.rooms, open: n, from: w.from, go: [], file: [], line: say || (q ? 'TOUCH A ROOM TO GO IN. HE IS IN ALL OF THEM.' : n.length < 9 ? 'THE OTHER DOORS ARE STILL NAILED SHUT.' : 'HE HAS KNELT IN EVERY ROOM. THIS IS WHAT YOU DID TO HIM.'), done: function (id) {
      if (id === 'out') { G.title(); return; } w.from = id; G.room(id, { back: function (r) { if (r.won && r.deed) w.rooms[id] = MARK[r.deed]; G.whole(r.won ? null : 'HE PUT YOU OUT. THE DOOR IS STILL OPEN.'); } });
    } }, 0.35);
  };
  // One room of the fortress by itself (?room=<id>, films): its own place, its moves and its goal, nothing in anybody's hands. &mine=whet&his=coal puts things there
  G.room = function (id, o) {
    var st = stage(id), w = plain(id), F, z; o = o || {}; if (!S) S = fresh(); S.habits = S.habits || N.draw(R.Game.rng, 2); S.log = []; G.keep = function () { /* a room by itself is not kept */ }; w.habits = N.clone(S.habits); w.hold = 0.6; if (!G.counted) { w.habits = []; if (R.NightWatch.on) { R.NightWatch.options(id, w); w.watch = { level: G.level || 2 }; } else w.read = R.NightRead.mind(Math.floor(R.Game.rng.next() * 1e9)); } for (z in o.with || {}) w[z] = o.with[z]; if (!o.bare) { G.alone = { m: R.Profile.fresh(function () { return R.Game.rng.next(); }), room: id, dropped: [], tale: [{ room: id, step: 1, b: [], deed: null }] }; R.Profile.open(w, R.Profile.here(G.alone.m, id)); } F = N.start(w); if (G.alone) G.alone.F = F;
    E.go('nfight', { room: id, set: st.set, F: F, music: st.music, log: function (r) { seen(r, G.alone); }, cards: o.intro !== 'none' ? rules(id, F) : [], intro: o.intro || 'long', mine: false, known: [], beats: 0, say: null, kneel: kneel(id, false, !!o.back || !S.P), done: function (r) { if (o.back) o.back(r); else if (r.won) G.title(); else G.room(id, { intro: 'none', with: o.with }); } }, 0.35);
  };

  function boot() {
    var st = null, q = '', name, m; E = R.Engine; N = R.Night; A = R.Path;
    try { st = window.localStorage; st.getItem('x'); } catch (e) { st = null; }
    R.Save.init(st); if (R.Save.data.stash) { R.Save.data.hunt = R.Save.data.stash.hunt; R.Save.data.duelw = R.Save.data.stash.duelw || null; R.Save.data.liar = R.Save.data.stash.liar || null; R.Save.data.stash = null; } try { q = window.location.search || ''; } catch (e2) { q = ''; }
    m = /[?&]seed=(\d+)/.exec(q); R.Game.rng = R.RNG.create(m ? +m[1] : ((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0x100000000)) >>> 0);
    E.init(document.getElementById('game')); for (name in R.Scenes) E.scene(name, R.Scenes[name]); if (R.NightMenu) R.NightMenu.boot();
    G.counted = /[?&]counted\b/.test(q); if (R.NightWatch.on) { G.counted = false; R.NightWatchText.words(); } else if (!G.counted) R.NightReadText.words();      // ?counted: the fights as they were before he showed his blows
    G.mute(); S = R.Save.data.night; if (!S || S.v !== 4) { S = fresh(); S.habits = N.draw(R.Game.rng, 2); } if (S.P && S.P.v !== 2 && S.step !== 'file' && S.step !== 'mask') { S.falls = 0; S.again = null; begin(); }      // a fortress from before the danger scale: the night begins again, what he knows stays
    G.whole9 = /[?&]all\b/.test(q); if (G.whole9 && S.slow && S.P === null) S.slow = false; m = /[?&]path=(\d+)/.exec(q); if (m) { seedOf = +m[1]; S = fresh(); if (G.whole9) S.slow = false; S.habits = N.draw(R.Game.rng, 2); }
    note('PAGE LOADED'); R.NightMap.load(); if (R.NightWalk.on) { R.NightWalk.start(); E.start(); return; } m = /[?&]room=(\w+)/.exec(q); if (m && (R.Fort.rooms[m[1]] || m[1] === 'nave')) G.room(m[1], { with: { mine: (/[?&]mine=(\w+)/.exec(q) || [])[1], his: (/[?&]his=(\w+)/.exec(q) || [])[1] } }); else if (R.NightWatch.on && (m = /[?&]liar=([1-7])/.exec(q))) R.LiarGame.start(+m[1] - 1, R.Game.rng, G.title, { ends: 'FFFFFF'.split('') }); else if ((m = /[?&]seventh=(hunt|duel|liar|cruel)/.exec(q))) G.seventh({ hunt: 'SSSSSS', duel: 'GGGGGG', liar: 'FFFFFF', cruel: 'SFSFSF' }[m[1]].split(''), G.title); else if (/[?&]whole\b/.test(q)) G.whole(); else G.title(); E.start();
    if (/[?&]fps\b/.test(q)) E.debug = true;                          // ?fps: frames a second and the work of one, on the screen
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
