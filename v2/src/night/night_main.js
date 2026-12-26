// SHOW ME MY RIVAL 2.0 - the first piece of the fortress as a game: R.NightGame, and the start of the page.
//   night 1   the Nave -> the map -> the Kiln -> his file on you -> you put on the mask
//   after     the gate, against yourself -> the map: down to the Kiln, or out -> the first stage of the hunt -> his file -> another night
// Everything that must outlive a reload is in R.Save.data.night: plain JSON, with the fight in progress and his sealed blow in it.
(function (R) {
  'use strict';
  var E, N, G = R.NightGame = {}, S;                                // S: the saved night
  R.Game = R.Game || {};
  var WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function fresh() { return { v: 1, night: 1, step: 'nave', rooms: { nave: 'new', kiln: 'new' }, deeds: [], all: { break: 0, letup: 0, betray: 0 }, next: null, habits: null, known: [], seen: {}, log: [], F: null, beats: 0, falls: 0, played: 0 }; }
  function save() { R.Save.data.night = S; R.Save.commit(); }
  G.state = function () { return S; };
  G.mute = function () { try { R.Audio.setMuted(!!R.Save.data.settings.muted); } catch (e) { /* silent */ } };
  G.keep = function (F) { S.F = F; save(); };

  // ------------------------------------------------------------------ what a deed is worth in the next fight, and only there
  var MARK = { break: 'dark', letup: 'lamp', betray: 'ajar' };
  function price(o) {                                               // o: options of the fight that comes; returns words for its first card
    var d = S.next, w = null, gone = S.night > 1 && S.step === 'gate' && o.habits[0]; if (!d) return null;
    if (d.deed === 'break') { o.things = d.room !== 'nave' && !(d.room === 'gate' && S.step !== 'gate') ? { coal: true } : { bread: true }; if (S.night > 1 && S.step === 'gate') o.habits = o.habits.slice(1); else o.habits = []; w = S.step === 'gate' && S.night > 1 ? 'YOU BROKE HIS HAND AND TOOK A COAL. IT TOOK ONE OF YOUR HABITS OUT OF HIM' + (gone ? ': ' + R.NightUI.HE[gone[0]] + ', ' + WORD[gone[1]] : '') + '.' : 'YOU BROKE HIM. YOU HAVE ' + (o.things.coal ? 'A COAL' : 'HIS BREAD') + '. HE HAS NO HABITS IN HERE.'; }
    if (d.deed === 'betray') { o.turned = true; if (o.room === 'nave') o.steps.r--; else if (o.room === 'kiln') o.hpR -= 4; else o.open = [['S', 'G', 'F'][Math.floor(R.Game.rng.next() * 3)]]; w = 'YOU BETRAYED HIM. HE COMES HURT, AND HE NO LONGER DOES WHAT THE FILE SAYS. HE THROWS WHAT BEATS YOUR ANSWER TO IT.'; }
    return w;
  }
  function kneel(room) {
    var gate = room === 'gate', kiln = room === 'kiln', first = S.night === 1;
    if (kiln) return {
      look: 'HIS SLEEVE BURNS. HE HANDS YOU HIS HAMMER.',
      break: { name: 'BREAK HIM', act: 'HIS SWORD HAND. THE ANVIL.', price: first ? 'YOU GET ONE HARDER BLOW, BUT CAN READ THE NEXT MAN LESS.' : 'YOU GET ONE HARDER BLOW, BUT CANNOT READ HIM OUTSIDE.', after: ['THE HAMMER IS QUIET. THE HAND IS NOT A HAND ANY MORE.'] },
      letup: { name: 'LET HIM UP', act: 'SMOTHER THE FIRE IN YOUR COAT.', price: 'YOU GET NOTHING FOR IT.', after: ['HE LOOKS AT YOUR COAT, NOT AT YOU.'] },
      betray: { name: 'BETRAY HIM', act: 'CLOSE HIS HAND ON THE HOT END.', price: 'HE COMES BACK HURT, BUT YOUR FILE ON HIM LIES.', after: ['HE GAVE IT TO YOU HANDLE FIRST.'] }
    };
    return {
      look: gate ? 'HE HAS YOUR SHAPE. HE KNEELS THE WAY YOU WOULD.' : 'HE COMES BACK TO THE THRESHOLD, AND KNEELS.', says: gate ? '"YOU KNOW WHAT I WOULD DO."' : '"LET ME BACK IN."',
      break: { name: 'BREAK HIM', act: gate ? 'CLOSE THE GATE ON YOUR OWN HAND.' : 'CLOSE THE GATE ON HIS HAND.', price: 'YOU GET 5 HEALTH NEXT ROOM, BUT CANNOT READ HIM THERE.', after: [gate ? 'IT SOUNDED LIKE YOUR OWN HAND.' : 'HE DOES NOT SAY A WORD. NOT TONIGHT.'] },
      letup: { name: 'LET HIM UP', act: gate ? 'PULL YOURSELF BACK INSIDE.' : 'PULL HIM BACK INSIDE.', price: 'YOU GET NOTHING FOR IT.', after: ['HE LIGHTS THE CANDLES AGAIN.', gate ? '"SO THAT IS WHO I WAS," HE SAYS.' : '"YOU WILL BE SORRY," HE SAYS, ALMOST FRIENDLY.'] },
      betray: { name: 'BETRAY HIM', act: gate ? 'YOUR HAND, THEN STEEL. HE BELIEVES YOU.' : 'GIVE HIM YOUR HAND, THEN STEEL.', price: 'HE COMES BACK HURT, BUT YOUR FILE ON HIM LIES.', after: ['HE TOOK YOUR HAND. THAT IS THE PART HE WILL KEEP.'] }
    };
  }
  // The end of the hunt: he is out of swords, and you hold his.
  function spoils() {
    return {
      look: 'HE KNEELS. NOBODY MADE HIM. HIS BACK IS EMPTY.',
      break: { name: 'GIVE IT ALL BACK', act: 'EVERY BLOW HE EVER LANDED ON YOU.', price: 'YOU GET ONE HARDER BLOW, BUT CAN READ THE NEXT MAN LESS.', after: [] },
      letup: { name: 'PUT THE SWORD DOWN', act: 'LET HIM WALK AWAY.', price: 'YOU GET NOTHING FOR IT.', after: ['HE GOES. HE DOES NOT LOOK BACK.', '"TOMORROW, THEN."'] }
    };
  }
  // What he makes of the last thing you did, when you meet again.
  function meets() {
    var d = S.deeds[S.deeds.length - 1]; if (!d) return null; if (S.night > 1 && S.step === 'gate') return null;
    if (S.step === 'road') return d.deed === 'break' ? 'HE HOLDS UP THE HAND YOU BROKE.' : d.deed === 'letup' ? '"YOU LET ME UP. LOOK WHAT STOOD UP."' : '"GIVE ME YOUR HAND AGAIN."';
    return d.deed === 'break' ? 'HE SAYS NOTHING. HE HOLDS HIS HAND CLOSE.' : d.deed === 'letup' ? '"YOU LET ME UP. WHY?"' : 'HE LOOKS AT THE HAND YOU GAVE HIM.';
  }

  function fight(room) {
    var o, cards = [], w, mine = S.night > 1 , set = { nave: 'n_nave', gate: 'n_gate', kiln: 'kiln', road: 'n_road' }[room], F = S.F, again = S.again;
    if (F && !F.over) { go(room, set, F, [], 'none', mine); return; }
    o = { habits: N.clone(S.habits), hold: mine || room === 'kiln' ? 0.75 : 0.6, seen: mine ? {} : S.seen };
    if (room === 'nave') { o.room = 'nave'; o.steps = { p: 4, r: 3 }; }
    if (room === 'gate') { o.room = 'nave'; o.steps = { p: 3, r: 5 }; o.bet = true; }
    if (room === 'kiln') { o.room = 'kiln'; o.hp = o.hpMax = o.hpR = o.hpRMax = 20; }
    if (room === 'road') { o.room = 'hunt'; o.hp = o.hpMax = 12; o.swords = 3; o.hold = 0.6; }
    w = price(o); F = N.start(o);
    if (!again) {
      if (room === 'nave') { cards.push([['THREE BLOWS'], function (g, x, y) { R.NightUI.ring(g, x, y); }]); cards.push([['THE NAVE', 'LAND A BLOW AND HE GOES BACK 1 STEP. BY A STRIKE, 2. HE DOES THE SAME TO YOU.', 'BOTH THROW THE SAME: IT LANDS FOR THE ONE WHO IS BEHIND.', 'PUT HIM OUT OF HIS OWN GATE.']]); }
      if (room === 'gate') { cards.push([['THIS IS WHO YOU WERE'].concat(S.known.length ? ['HE HAS YOUR HABITS FROM LAST NIGHT, AND KEEPS THEM 3 TIMES IN 4:', S.known.map(function (q) { return R.NightUI.HE[q.sit] + ', ' + WORD[q.k]; }).join('. ') + '.'] : ['HE FIGHTS THE WAY YOU DID LAST NIGHT.'], ['PUT YOURSELF OUT OF THE GATE.'])]); }
      if (room === 'kiln') cards.push([['THE KILN', 'A HIT OF 3 OR MORE MAKES ITS KIND GLOW. LAND A GLOWING KIND AGAIN, AND THE OTHER FALLS.', 'BOTH THROW THE SAME: IT LANDS FOR THE ONE WITH LESS HEALTH.']]);
      if (room === 'road') cards.push([['THE HUNT', 'HE IS NOT KNEELING ANY MORE. A BLOW CAN ONLY HURT HIM AFTER IT HAS HIT YOU.', 'PAY HIM BACK THREE TIMES: EACH PULLS A SWORD OUT OF HIS BACK. THEN THAT BLOW HAS TO HIT YOU AGAIN.']]);
      if (w) cards.push([[S.next.deed === 'break' ? 'WHAT YOU TOOK' : 'WHAT YOU DID'].concat(w)]);
      go(room, set, F, cards, 'long', mine);
    } else go(room, set, F, [], 'none', mine);
  }
  function go(room, set, F, cards, intro, mine) {
    var last = F.log.length;
    E.go('nfight', { room: room, set: set, F: F, music: { nave: 'nave', gate: 'nave', kiln: 'kiln', road: 'hunt1' }[room], cards: cards, intro: intro, mine: mine, known: S.known, beats: S.beats, kneel: room === 'road' ? spoils() : kneel(room), say: intro === 'long' ? { first: meets() } : null, done: function (r) { done(room, r, last); } }, 0.35);
  }

  function done(room, r, last) {
    var i, q, F = r.F, d, was = S.next; S.F = null; S.played++;
    for (i = last; i < F.log.length; i++) S.log.push(F.log[i]); if (S.log.length > 90) S.log = S.log.slice(-90);
    if (S.night === 1) S.seen = F.seen;
    if (R.Scenes.nfight.beatN) S.beats = R.Scenes.nfight.beatN;
    if (!r.won) {
      S.falls++; S.again = true; save();
      E.go('npage', { head: 'YOU FALL', lines: [room === 'nave' || room === 'gate' ? 'YOU ARE OUT OF STEPS.' : room === 'kiln' ? 'HE STANDS OVER YOU UNTIL YOU MOVE.' : 'HE WALKS AWAY. HE KNOWS YOU WILL GET UP.', 'THE FIGHT BEGINS AGAIN. WHAT YOU KNOW OF HIM STAYS TRUE.'], button: 'GET UP', music: 'death', done: step }); return;
    }
    S.again = false; S.next = null;
    if (r.deed) {
      d = { room: room, deed: r.deed, hurt: F.room === 'nave' ? F.p.steps / (F.p.steps + F.r.steps) : F.p.hp / F.p.max }; S.deeds.push(d); S.all[r.deed]++; S.next = d; if (room !== 'road') S.rooms[room === 'gate' ? 'nave' : room] = MARK[r.deed];
    }
    S.step = room === 'nave' ? 'map1' : room === 'gate' ? 'map2' : room === 'kiln' ? (S.night === 1 ? 'file' : 'map3') : 'end'; save(); step();
  }

  // ------------------------------------------------------------------ his file on you
  var DID = { break: 'BROKE ME', letup: 'LET ME UP', betray: 'GAVE ME YOUR HAND, AND IT WAS A LIE' };
  function rname(d) { return { gate: 'AT THE GATE', nave: 'IN THE NAVE', kiln: 'IN THE KILN', road: 'ON THE ROAD' }[d.room]; }
  function sentence() {
    var D = S.deeds, n = D.length, all = n && D.every(function (q) { return q.deed === D[0].deed; }), a = D[D.length - 2], b = D[D.length - 1], t; if (!b) return 'I HAVE NOTHING ON YOU YET.'; if (!a) return 'I WAS ON MY KNEES, AND YOU ' + DID[b.deed] + '.';
    if (all) return (n === 2 ? 'TWICE' : n + ' TIMES') + ' I WAS ON MY KNEES. ' + (n === 2 ? 'TWICE' : n + ' TIMES') + ' YOU ' + DID[a.deed] + '.'; if (a.deed === b.deed) return 'NOT LIKE THE FIRST TIME. NOW YOU ' + DID[b.deed] + ', AND AGAIN.';
    if (Math.abs(a.hurt - b.hurt) > 0.25) { t = function (d, o) { return rname(d) + ' YOU WERE ' + (d.hurt > o.hurt ? 'SAFE' : 'BLEEDING') + ', AND ' + DID[d.deed] + '.'; }; return t(a, b) + ' ' + t(b, a); }
    return rname(a) + ' YOU ' + DID[a.deed] + '. ' + rname(b) + ' YOU ' + DID[b.deed] + '. I CANNOT PUT THE TWO TOGETHER.';
  }
  function word() { var a = S.all, k = a.break, l = a.letup, b = a.betray, m = Math.max(k, l, b); if (!m) return 'NOBODY YET'; if (k && b && !l) return 'CRUEL'; if (k && l && !b) return k > l ? 'HONORABLY RUTHLESS' : l > k ? 'MOSTLY MERCIFUL' : 'HONORABLY RUTHLESS'; if (l && b && !k) return 'A FALSE FRIEND'; if (k && l && b) return 'NO TWO DAYS THE SAME'; return k ? 'RUTHLESS' : l ? 'MERCIFUL' : 'DECEITFUL'; }
  function file(button, next) { E.go('nfile', { night: S.night, deeds: S.all, word: word(), says: '"' + sentence() + '"', counts: N.counts(S.log, 3), him: S.night === 1 ? N.known({ seen: S.seen }) : null, did: S.deeds.slice(S.night === 1 ? 0 : S.dawnDeeds || 0), button: button, done: next }, 0.35); }
  function dawn() {                                                  // the night ends: who sits in the gate now has what you did
    var c = N.counts(S.log, 3), h; S.known = c; h = N.habitsOf(c); if (!h.length) h = N.draw(R.Game.rng, 2); S.habits = h; S.log = []; S.dawnDeeds = S.deeds.length; S.night++; S.step = 'gate'; S.again = false; S.F = null; save();
  }

  function lines() {
    if (S.night > 1) return S.known.length ? ['YOUR HABITS, IN HIS HANDS:'].concat(S.known.map(function (q) { return R.NightUI.HE[q.sit] + ': ' + WORD[q.k] + ' ' + q.n + ' OF ' + q.of; })) : [];
    var k = N.known({ seen: S.seen }), d = S.next && S.next.deed; if (d === 'break' && k.length) return ['YOUR FILE ON HIM:', 'WORTH NOTHING NOW.'];
    return [d === 'betray' && k.length ? 'YOUR FILE ON HIM, WHICH LIES NOW:' : 'YOUR FILE ON HIM:'].concat(k.length ? k.map(function (q) { return R.NightUI.HE[q.sit] + ': ' + WORD[q.k] + ' ' + q.n + ' OF ' + q.of; }) : ['NOTHING SURE YET.']);
  }
  function step() {
    var s = S.step;
    if (s === 'nave' || s === 'gate' || s === 'kiln' || s === 'road') { fight(s); return; }
    if (s === 'map1') { E.go('nmap', { rooms: S.rooms, open: ['kiln'], from: 'nave', line: { break: 'HIS GATE IS SHUT, AND HIS BREAD IS YOURS: +5 HEALTH. HE WILL FIGHT IN A WAY YOU DO NOT KNOW.', letup: 'HE STAYS BEHIND BY THE CANDLES. YOU GOT NOTHING. WHAT YOU KNOW ABOUT HIM STAYS TRUE.', betray: 'HE IS OUT THERE, HURT: 4 HEALTH LESS. WHAT YOU KNOW ABOUT HIM IS A LIE NOW.' }[S.next && S.next.deed] || 'YOU ARE IN. MOST DOORS ARE NAILED SHUT. BELOW YOU SOMETHING IS BURNING.', file: lines(), go: [{ id: 'kiln', s: 'DOWN: THE KILN' }], done: function () { S.step = 'kiln'; save(); step(); } }, 0.35); return; }
    if (s === 'map2') { E.go('nmap', { rooms: S.rooms, open: ['kiln', 'out'], from: 'nave', line: 'THE GATE IS OPEN BEHIND YOU. DOWN AGAIN, OR OUT, INTO THE HUNT.', file: lines(), go: [{ id: 'kiln', s: 'DOWN: KILN' }, { id: 'out', s: 'OUT: THE HUNT' }], done: function (k) { S.step = k === 'kiln' ? 'kiln' : 'road'; save(); step(); } }, 0.35); return; }
    if (s === 'map3') { E.go('nmap', { rooms: S.rooms, open: ['out'], from: 'kiln', line: 'THERE IS ONE WAY OUT, AND HE IS ON IT.', file: lines(), go: [{ id: 'out', s: 'OUT: THE HUNT' }], done: function () { S.step = 'road'; save(); step(); } }, 0.35); return; }
    if (s === 'file') { file('DAWN', function () { S.step = 'mask'; save(); step(); }); return; }
    if (s === 'mask') { E.go('nmask', { done: function () { dawn(); step(); } }, 0.35); return; }
    if (s === 'end') { file('ANOTHER NIGHT', function () { S.step = 'mask'; S.next = S.next || null; save(); step(); }); return; }
    S.step = 'nave'; step();
  }
  G.title = function () { E.go('title', { goon: S.played > 0 || !!S.F, rooms: S.rooms, done: function (k) { if (k === 'new') { S = fresh(); S.habits = N.draw(R.Game.rng, 3); R.Save.data.seen.nhand = R.Save.data.seen.nfile = R.Save.data.seen.nglow = R.Save.data.seen.nbet = R.Save.data.seen.nheavy = false; save(); } step(); } }, 0.3); };
  G.step = step; G.fresh = function (o) { S = fresh(); S.habits = N.draw(R.Game.rng, 3); for (var k in (o || {})) S[k] = o[k]; save(); };

  // The whole fortress to walk through (?whole): every room that has been built stands open. What you did in one stays on its window
  function open9() { return ['bell', 'draught', 'moon', 'nave', 'feast', 'stage', 'wake', 'kiln', 'leak'].filter(function (id) { return id === 'nave' || id === 'kiln' || R.Fort.rooms[id]; }); }
  G.whole = function (say) {
    var w = G.W || (G.W = { rooms: {}, from: 'out' }), n = open9(), q = n.filter(function (id) { return !w.rooms[id] || w.rooms[id] === 'new'; }).length; n.forEach(function (id) { w.rooms[id] = w.rooms[id] || 'new'; });
    E.go('nmap', { whole: true, rooms: w.rooms, open: n, from: w.from, go: [], file: [], line: say || (q ? 'TOUCH A ROOM TO GO IN. HE IS IN ALL OF THEM.' : n.length < 9 ? 'THE OTHER DOORS ARE STILL NAILED SHUT.' : 'HE HAS KNELT IN EVERY ROOM. THIS IS WHAT YOU DID TO HIM.'), done: function (id) {
      if (id === 'out') { G.title(); return; } w.from = id; G.room(id, { back: function (r) { if (r.won && r.deed) w.rooms[id] = MARK[r.deed]; G.whole(r.won ? null : 'HE PUT YOU OUT. THE DOOR IS STILL OPEN.'); } });
    } }, 0.35);
  };
  // One room of the fortress by itself (?room=<id>, films): its own place and moves on the plain rule, health only, until its goal is built.
  G.room = function (id, o) {
    var q = R.Fort.rooms[id] || {}, t = q.text || {}, F, old = !R.Fort.rooms[id]; o = o || {}; if (!S) S = fresh(); S.habits = S.habits || N.draw(R.Game.rng, 3); S.log = []; G.keep = function () { /* a room by itself is not kept */ };
    function deed(n, name, d) { d = d || {}; return { name: name, act: d.act || '', price: n === 'letup' ? 'YOU GET NOTHING FOR IT.' : n === 'break' ? 'YOU GET 5 HEALTH NEXT ROOM, BUT CANNOT READ HIM THERE.' : 'HE COMES BACK HURT, BUT YOUR FILE ON HIM LIES.', after: d.after || [] }; }
    var rule = !old && R.NightRooms.defs[id], w = { room: old || rule ? id : 'room', hp: q.hp || 20, hpMax: q.hp || 20, hpR: q.hpR || 20, hpRMax: q.hpR || 20, habits: N.clone(S.habits), hold: 0.6, bet: false }, z; if (old) w.steps = { p: 4, r: 3 }; if (rule) for (z in rule.fight || {}) w[z] = rule.fight[z]; F = N.start(w);
    E.go('nfight', { room: id, set: old ? { nave: 'n_nave', kiln: 'kiln' }[id] : 'f_' + id, F: F, music: q.music || (old ? id : 'nave'), cards: rule && rule.cards && o.intro !== 'none' ? rule.cards(F) : [], intro: o.intro || 'long', mine: false, known: [], beats: 0, say: null, kneel: old ? kneel(id) : { look: t.look, says: t.says, break: deed('break', 'BREAK HIM', t.break), letup: deed('letup', 'LET HIM UP', t.letup), betray: deed('betray', 'BETRAY HIM', t.betray) }, done: function (r) { if (o.back) o.back(r); else if (r.won) G.title(); else G.room(id, { intro: 'none' }); } }, 0.35);
  };

  function boot() {
    var st = null, q = '', name, m; E = R.Engine; N = R.Night;
    try { st = window.localStorage; st.getItem('x'); } catch (e) { st = null; }
    R.Save.init(st); try { q = window.location.search || ''; } catch (e2) { q = ''; }
    m = /[?&]seed=(\d+)/.exec(q); R.Game.rng = R.RNG.create(m ? +m[1] : ((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0x100000000)) >>> 0);
    E.init(document.getElementById('game')); for (name in R.Scenes) if (/^n|^title$/.test(name)) E.scene(name, R.Scenes[name]);
    G.mute(); S = R.Save.data.night; if (!S || S.v !== 1) { S = fresh(); S.habits = N.draw(R.Game.rng, 3); }
    R.NightMap.load(); m = /[?&]room=(\w+)/.exec(q); if (m && R.Fort.rooms[m[1]]) G.room(m[1]); else if (/[?&]whole\b/.test(q)) G.whole(); else G.title(); E.start();
    if (/[?&]fps\b/.test(q)) E.debug = true;                          // ?fps: frames a second and the work of one, on the screen
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(globalThis.RIVAL = globalThis.RIVAL || {});
