// SHOW ME MY RIVAL - the seventh fight on screen (SEVENTH.md). Not a scene: duel.js hands duel 7 over to this file as it
// hands duels 1 to 6 to _trials.js. Rules live in R.Altar and R.Run, movement in R.Stage, art in R.Art.arena7.
// Fairness: the seal is a local of turn(). Input can only fill S.choice. Everything drawn comes from R.Altar's PUBLIC
// readers (wheel, known, mind, betOn, tolls) or from a result that is already resolved.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'], MCOL = { S: 19, G: 28, F: 30, B: 16 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT', B: 'BLEEDING' }, DOES = { S: 'STRIKES', G: 'GUARDS', F: 'FEINTS' };
  var BEATS = { S: 'F', F: 'G', G: 'S' }, BEATS_BY = { S: 'G', G: 'F', F: 'S' };
  var BX = { S: 4, G: 62, F: 120 };
  var C = { align: 'center', shadow: 1 }, C2 = { align: 'center' }, CB = { align: 'center', shadow: 1, scale: 2 }, RT = { align: 'right' };
  var SAFE = '\u2665-0';
  var MINI = { S: 'mini_S', G: 'mini_G', F: 'mini_F', B: 'st_bleed' };

  // The finishers and the endings, as they stand over the buttons.
  var CHOICE = { S: 'CUT DEEP', G: 'BREATHE', F: 'SHAKE IT', end: { S: ['END', 'IT'], G: ['LOWER', 'THE BLADE'], F: ['TAKE', 'THE MASK'] } };

  function hex(i) { return R.Pal.hex[i]; }
  function has(evs, t) { for (var i = 0; evs && i < evs.length; i++) if (evs[i].t === t) return evs[i]; return null; }
  function sumBy(evs, side, by, not) {
    for (var i = 0, n = 0; i < evs.length; i++) if (evs[i].t === 'dmg' && evs[i].side === side && (by ? by.indexOf(evs[i].by) >= 0 : not.indexOf(evs[i].by) < 0)) n += evs[i].n;
    return n;
  }

  function create(K) {
    var E = R.Engine, G = R.Game, A = R.Altar, S = K.S, L = K.L, run = G.run, AU = R.Audio;
    var st = R.Stage.create({ sfx: function (n, p) { sfx(n, p); }, getArena: function () { var w = wide > 0; AR.y = w ? 0 : L.arenaY; AR.h = w ? E.H : L.arenaH; return AR; }, getFloorY: ground });
    function ground() { return wide > 0 ? L.floorY + Math.round(Math.max(0, E.H - 100 - L.floorY) * wide * wide * (3 - 2 * wide)) : L.floorY; }
    function big(on) { wideTo = on ? 1 : 0; }      // for a held blow: the screen is its own between two choices
    var wide = 0, wideTo = 0;                   // 1: the big blows have the whole screen; the bars and the buttons have slid out of it
    var AR = { y: 0, h: 0 }, P = st.p, V = st.r, room = { st: st, id: 'altar' }, F = R.False7.create(K, st, room);
    var six = R.Six7.create({ S: S, st: st, run: run });      // movement 8: the bodies and their comings and goings (_six7.js)
    var poised = false, hold = false, wasLong = false, arriving = null, card = null, habit = null, habitT = 0, shown = null, know = null, mind = null, wheel = null, bet = null, ended = false, odds = {}, law = null, lawC = 10, lawT = 0, roll = 0, stripT = 1, stripB = 35;
    var sixv = null, bars = { p: 0, r: 0, fp: 0, fr: 0 }, choosing = null, fly = null, bare = false, all = null, name = null, lit = 0, boltT = 3, boltN = 0, lates = 0, brokeT = 0, soul = null;

    function sfx(n, q) { if (AU) AU.sfx(n, q); }
    function ui(k, v) { var u = (R.Text.ui || {})['seventh_' + k] || ''; if (v) for (var q in v) u = u.replace('{' + q + '}', v[q]); return u; }
    function line(k, v) { return K.taunt('seventh_' + k, v) || null; }
    function act() { return soul ? soul.place() : S.duel.altar.act === 8 ? 1 : S.duel.altar.act; }      // the place: a pure route has its own, the six are fought in the altar's
    function opts() {
      var D = S.form;
      return { who: D.who, mask: D.mask || (D.who === 'rival' ? S.rvOpts[0].mask : null), swap: !!D.swap && S.duel.phase === 1, souls: Math.min(66, (G.meta.memory && G.meta.memory.deaths) || 0), k: 0, held: S.duel.altar.stolen, flash: 0, lean: A.five(S.duel.altar) || S.duel.altar.trait || null };
    }
    function read() {                          // the public state of the rules, once per change
      var d = S.duel, a = d.altar, i = wheel ? wheel.i : -1, t = act(), e, no6;
      soul.read(); e = habit && habit.id; wheel = A.wheel(d); if (!a.six) sixv = null; know = A.known(d); habit = know.habit; if (habit && habit.id !== e) habitT = 0.6; bet = a.bet ? A.betOn(d) : null;
      if (wheel && i >= 0 && i !== wheel.i) { i = (wheel.i - i + 6) % 6; roll = (i > 3 ? i - 6 : i) * 11; }
      if (!st.busy) { st.opts.tilt = a.tilt || 0; st.opts.ink = a.ink || null; } st.opts.held = a.stolen; sixv = A.six(d);
      bars.p = a.poise.p / a.max.p; bars.r = a.poise.r / a.max.r;
      if (AU && AU.stake && a.bet) AU.stake(a.bet.stake);
      i = A.left(d); st.left = A.lefts(d).map(function (i) { return { id: i.id, n: i.n, side: i.side, row: i.row, move: i.id === 7 ? d.p.moves[d.p.moves.length - 2] || null : i.move || null, mine: i.mine || null }; }); if (a.all) i = A.rings(d) && A.left(d, 5) || (e = A.left(d, 6)) && e.row > 0 && e || A.left(d, 5) || i; leftSay(d, i); all = A.all(d);
      // the rule of this place, in one line
      i = law; law = null; lawC = 10; reciting = A.play(d); if (reciting) wheel = null;
      if (a.now) { law = 'NEXT HIT WINS: YOURS OR ITS'; lawC = 19; }
      else if (a.six) { no6 = A.six(d).no; law = no6 && !d.over ? ui('six_law', { move: WORD[no6] }) : null; lawC = no6 ? MCOL[no6] : 9; }
      else if (reciting) { law = R.Text.forge.recital(reciting); lawC = reciting.grim ? 19 : reciting.back ? 10 : 21; }
      else if (know.n) { law = ui('law_' + know.law); lawC = 21; }
      else if (R.Rule7 && (e = R.Rule7.law(a, d))) { law = e.text; lawC = e.c; }
      else if (a.toll !== null) { law = a.toll === 0 ? 'NO STANCE. ALL HITS x' + A.tuned(d, 'TOLL_X') : a.toll === 1 ? 'BELL NEXT, UNLESS YOU TIE' : 'THE BELL RINGS IN ' + a.toll; lawC = a.toll === 0 ? 22 : a.toll === 1 ? 19 : 25; }
      else if (a.bet) { law = bet ? WORD[bet] + (' AGAIN: ' + ((e = A.left(d, 12)) && e.mine === bet ? '' : 'WIN +' + a.bet.stake * 2 + ', ') + 'LOSE -' + a.bet.stake) : null; lawC = a.bet.stake === 3 ? 19 : 22; }
      else if (t === 7 || a.rule === 7) { law = a.late ? 'YOUR LAST ' + WORD[a.late] + ' HITS TOO' : null; lawC = 28; }
      else if (a.stolen) { law = 'YOU: NO ' + WORD[a.stolen] + '. IT: NO ' + WORD[BEATS_BY[a.stolen]]; lawC = 19; }
      else if (t === 3 && a.last) { law = a.grab > 1 ? 'STEALS YOUR LAST WIN IN ' + a.grab + ' TURNS' : 'IT STEALS YOUR ' + WORD[a.last] + ' NEXT'; lawC = 19; }
      else if (A.bolts(d)) { law = 'TIE AGAIN: LIGHTNING, BOTH LOSE ' + A.TUNE.BOLT; lawC = 23; }
      else if (a.law && a.rest > 0 && a.rest < 9 && !d.p.status.guardBroken && !d.r.status.guardBroken) { law = a.rest > 1 ? 'IT PLANS 3 BLOWS IN ' + a.rest + ' TURNS' : 'NEXT TURN: IT PLANS 3 BLOWS'; lawC = 21; }      // a broken guard puts it off, and then nothing is promised
      else if (wheel && wheel.rear) { law = 'LAST BLADE: ' + WORD[wheel.rear] + ' HITS +' + R.Karma.TUNE.REAR; lawC = MCOL[wheel.rear]; }
      if (d.over && !a.six) law = null;          // he is beaten: nothing of what the place does comes any more
      if (law !== i) lawT = 0.3;
    }
    // What the place before left behind, in one line. now: it counts this very turn
    var rest_ = null;
    function leftSay(d, l) {
      var m = l && l.id === 7 ? d.p.moves[d.p.moves.length - 2] || null : null, t = null, now = false, c = 9, T = A.TUNE.LEFT;
      if (l && l.id === 2) { t = 'STORM: A TIE COSTS BOTH ' + T.BOLT; c = 23; }
      if (l && l.id === 3) { t = 'PAPER: FIRST HIT DOES 0, BAR x2'; c = 10; }
      if (l && l.id === 5) { now = !l.n; t = now ? 'THE OLD BELL FALLS: ALL HITS x' + A.tuned(d, 'TOLL_X') : 'OLD BELL: ALL HITS x' + A.tuned(d, 'TOLL_X') + ' IN ' + l.n; c = now ? 22 : 25; }
      if (l && l.id === 6) { now = l.row > 0; t = !now ? 'WIN TWICE RUNNING: +' + T.POT + ' HEALTH' : l.side === 'p' ? 'WIN AGAIN: +' + T.POT + ' HEALTH' : 'IT WINS AGAIN: IT GETS +' + T.POT; c = now && l.side === 'r' ? 19 : 21; }
      if (l && l.id === 7 && m) { now = true; t = 'GLASS: YOUR ' + WORD[m] + ' COMES AGAIN'; c = 28; }
      if (l && l.id === 11) { now = !!l.n; t = now ? (l.side === 'p' ? 'YOU SLIDE: NEXT HIT ON YOU +' : 'IT SLIDES: YOUR NEXT HIT +') + T.SLIDE : l.row ? (l.side === 'p' ? 'LOSE AGAIN: YOU SLIDE' : 'WIN AGAIN: IT SLIDES') : 'LOSE TWICE RUNNING: YOU SLIDE'; c = l.side === 'p' && (now || l.row) ? 19 : now ? 21 : 10; }
      if (l && l.id === 12) { t = 'MAX ' + T.RUBBED + ': ITS ' + WORD[l.move] + (l.mine ? ', YOUR ' + WORD[l.mine] : ''); c = 10; }
      rest_ = t ? { text: t, now: now, c: c } : null;
    }
    // What each button would do now if it wins and if it loses: played on copies by the real rules, with nothing of the seal.
    function sim(m, r) { var q = A.forecast(S.duel, shown && shown.tell, m, r); q.p += q.bled; return q; }
    // What he can still answer with, by all that the screen has said: his sign (this stance is a lie), the coin, the glass.
    function open_(legalR) {
      var t = shown && shown.tell, h = fixed(), lie = S.stamp === false || !soul.kind() && !!S.slip && S.slip.open && !!S.slip.k, l;
      if (know.n) legalR = legalR.filter(function (m) { return know.out.indexOf(m) >= 0; });      // three blows at once: what the law leaves
      l = S.glass ? [S.glass] : h && !know.n ? [h] : t && A.sure(S.duel.altar) ? [t] : t && shown.two ? [t, shown.two] : !t ? legalR : S.stamp || know.bow ? [t] : lie ? legalR.filter(function (m) { return m !== t; }) : legalR;
      if (S.duel.altar.hunt && S.duel.altar.hunt.no && l.length > 1) l = l.filter(function (m) { return m !== S.duel.altar.hunt.no; });      // his shadow has ruled one out, and it does not lie
      return l.length ? l : legalR;
    }
    // How often a stance lies when no sign has come with it: the lies that the sign gives away are not among them.
    function unsigned(l) { var s = duel7() ? R.Forge.slipOdds(run, S.duel).lie : 0; return Math.round(l * (1 - s) / (1 - l * s) * 10); }
    function duel7() { return S.duel.n === 7 && !S.duel.altar.soul; }
    // His habit when it is certain: it fixes his move, whatever he shows. null while he only may do it.
    function fixed() { return habitNow() && !habit.wary ? habit.move : null; }
    function top3(o) { return MOVES.reduce(function (a, b) { return o[b] > o[a] ? b : a; }); }
    function reckon(legalR) {
      var a = S.duel.altar, i, m, o, w, l, was = odds, c, x, end;
      odds = {}; legalR = open_(legalR); var left = soul.left(legalR); if (left && !left.length) left = null;      // left: what the signs have proved; the buttons do not do that sum for you
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; if (!S.legal[m]) continue;
        o = odds[m] = { hit: null, risk: SAFE, dead: false, tag: null, col: 21, t: 0.25 };
        w = legalR.indexOf(BEATS[m]) >= 0 ? sim(m, BEATS[m]) : null;
        l = legalR.indexOf(BEATS_BY[m]) >= 0 ? sim(m, BEATS_BY[m]) : null;
        if (w) o.hit = 'HIT ' + w.r;
        c = legalR.indexOf(m) >= 0 ? sim(m, m) : null;
        if (!w) o.hit = c ? 'CLASH' : 'HIT 0'; else if (w.paper && !w.r) o.hit = 'PAPER'; if (w && w.gated && w.r < 3) o.gated = true;      // the paper one goes first; it cannot fall that low yet
        x = Math.max(l ? l.p : 0, c ? c.p : 0, w ? w.p : 0);      // the worst of what he can still answer with
        if (x) { o.risk = '\u2665-' + x; o.big = x >= 5; }
        o.dead = !!w && w.dead && soul.kind() === 'G' || !!l && l.dead || !!c && c.dead && !!soul.kind();
        o.c = !w ? 9 : 21;
        end = S.form.last ? 'ENDS IT' : 'IT FALLS';      // a stage he loses is not the end of him
        if (a.six && w) {
          o.c = w.r ? 21 : 8;
          if (A.six(S.duel).no === m) { if (w.r) law = null; }
          if (w.r > 1) { o.tag = w.poise ? 'BREAKS ' + w.r : 'TAKES TWO'; o.col = 23; o.hot = true; }
          if (!o.tag && w.over === 'p') { o.tag = end; o.col = 23; o.hot = true; }
        }
        else if (w && w.over === 'p') { o.full = !!w.poise; o.tag = o.full && !S.form.last ? 'FILLS BAR' : end; o.col = 23; o.hot = true; }
        else if (w && w.held && !soul.kind()) { if (!reciting && (S.duel.altar.all || S.duel.r.hp - w.r === 1)) { o.tag = 'LEAVES 1'; o.col = 9; } }      // it keeps its feet: said before, not after
        else if (w && (!w.r || wheel && wheel.top === m)) o.c = 8;      // the number says how little: no word for it
        if (!w && c && c.over === 'p') { o.tag = S.form.last ? 'TIE ENDS IT' : 'TIE WINS'; o.col = 23; o.hot = true; }      // the foot says CLASH
        if (c && c.dead && !o.dead) { o.tag = w ? 'CLASH' : 'KILLS YOU'; o.skull = !!w; o.col = 19; o.hot = false; }      // the one end that the number below does not tell
        if (l && l.dead && c && !c.dead && !o.tag && !soul.kind()) { o.tag = c.p ? 'TIE \u2665-' + c.p : 'TIE: SAFE'; o.col = c.p ? 19 : 28; }      // the skull is for losing with it
        if (soul.kind()) soul.tag(m, o, w, l);
        if (w && w.crack) o.crack = true;
        if (soul.kind() === 'F' && x >= S.duel.p.hp) o.dead = true;
        if (left) { x = [BEATS_BY[m], m].reduce(function (v, q) { return left.indexOf(q) < 0 ? v : Math.max(v, sim(m, q).p); }, 0); o.risk = '\u2665-?'; o.big = false; o.dead = x >= S.duel.p.hp; if (o.tag === 'KILLS YOU' || o.skull) { o.tag = null; o.skull = false; } }      // it may let you live, once. Nobody has told you
        if (R.Lesson7.waits(S.duel, shown && !shown.two && shown.tell || null) === m && w) { o.tag = 'COUNTERED'; o.col = 9; o.skull = o.hot = false; o.c = 8; }
        if (reciting && w && S.duel.altar.places && !a.now && !reciting.back) { x = BEATS[m]; if (x !== 'S') { o.tag = x === 'G' ? 'HEAL ' + A.TUNE.BACK_G : 'BAR +' + A.TUNE.BACK_F; o.col = x === 'G' ? 28 : 21; } }      // what beating that ending gives you, and so nothing about which it is
        if (!reciting && w && !o.tag && w.shaken !== undefined) { o.tag = S.duel.r.hp - w.r === 1 ? 'LEAVES 1' : 'BAR FULL'; o.col = 23; }
        x = A.left(S.duel, 12);
        if (!o.tag && !soul.kind() && !reciting && S.slip && S.slip.k && c && c.p && !o.dead) { o.tag = 'TIE \u2665-' + (c.p); o.col = 19; }      // the price of the safe answer, where it is paid
        else if (!o.tag && !soul.kind() && x && x.mine === m) { o.tag = 'MAX ' + A.TUNE.LEFT.RUBBED; o.col = 10; }
        if (was[m] && was[m].hit === o.hit && was[m].tag === o.tag) o.t = 0;
      }
    }
    function heat() {
      var d = S.duel, x = 0.3 + (d.phase - 1) * 0.12 + (1 - d.r.hp / d.r.maxHp) * 0.25 + d.tension * 0.06 + (d.p.hp * 3 <= d.p.maxHp ? 0.15 : 0) + (d.altar.str ? 0.12 : 0);
      if (AU && AU.intensity) AU.intensity(Math.min(1, x));
    }
    function at(a) { return st.screenX(a); }
    function num(side, text, col, big, up, stay) { var a = side === 'p' ? P : V, f = K.floatText(text, at(a), st.headY(a) - (up || 0), col, big); f.a = stay ? null : a; }
    var torn = S.duel.altar.stolen;     // torn: the button that is out of the panel right now
    // A word over the fight. It rises 15 px in its life: it starts low enough never to reach the strips or the name of the
    // place, and under whatever else is in the air.
    function word(text, col, big) {
      if (wideTo && !big) return;             // nothing is written over the big blows
      var y = L.arenaY + Math.max(name ? 84 : 0, stripB + 17), w = (R.Font.width(text) >> 1) + 2, i, o, h, f;
      for (i = 0; i < S.floats.length; i++) {
        o = S.floats[i]; h = o.big && o.text.length < 4 ? 18 : 10;
        if (o.life > 0 && Math.abs(o.x - 90) < o.hw + w && o.y < y + 10 && y < o.y + h) { y = o.y + h; i = -1; }
      }
      f = K.floatText(text, 90, y, col, big); f.y = y;
    }

    // press7: a blow held in the air (_press7.js)
    var pick = R.Pick7Scene ? R.Pick7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, show: function (t) { shown = t; }, odds: function (o) { odds = o; }, wide: big }) : null;      // _pick7.js
    var press = R.Press7Scene && st.storm ? R.Press7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, line: line, cfg: function () { return K.cfgOf(S.duel); },
      show: function (t) { shown = t ? { tell: t } : null; read(); }, odds: function (o) { odds = o; }, wide: big, floor: ground }) : null;
    // red7: the row of the ruthless (_red7.js), asked in the same places
    var red = R.Red7Scene && st.red ? R.Red7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, line: line, cfg: function () { return K.cfgOf(S.duel); },
      show: function (t) { shown = t ? { tell: t } : null; read(); }, odds: function (o) { odds = o; }, wide: big, floor: ground }) : null;
    // knot7: the strings of the Wager (_knot7.js), the same
    var knot = R.Knot7Scene && st.knot ? R.Knot7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, line: line, cfg: function () { return K.cfgOf(S.duel); },
      show: function (t) { shown = t ? { tell: t } : null; read(); }, odds: function (o) { odds = o; }, wide: big, floor: ground }) : null;
    // echo7: the same second again, in the Late Mirror (_echo7.js), the same
    var echo = R.Echo7Scene && st.echo ? R.Echo7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, line: line, cfg: function () { return K.cfgOf(S.duel); },
      show: function (t) { shown = t ? { tell: t } : null; read(); }, odds: function (o) { odds = o; }, wide: big, floor: ground }) : null;
    // heave7: the house of the Toll (_heave7.js). It opens after the exchange has been shown, not in place of it
    var heave = R.Heave7Scene && st.heave ? R.Heave7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, line: line, cfg: function () { return K.cfgOf(S.duel); },
      show: function (t) { shown = t ? { tell: t } : null; read(); }, odds: function (o) { odds = o; }, wide: big, floor: ground }) : null;
    // shape7: the shapes of the Thief (_shape7.js). It opens after the exchange has been shown, not in place of it
    var shape = R.Shape7Scene && st.shape ? R.Shape7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, line: line, cfg: function () { return K.cfgOf(S.duel); },
      show: function (t) { shown = t ? { tell: t } : null; read(); }, odds: function (o) { odds = o; }, wide: big, floor: ground }) : null;

    // things7: what each took from the six rooms (_things7.js)
    var things = R.Things7Scene ? R.Things7Scene.create({ S: S, L: L, st: st, word: word, sfx: sfx, hold: function () { return !!choosing || room.deny(null); }, sync: function (all) {
      run.pHp = Math.max(0, S.duel.p.hp); if (all) { st.setWheel(S.duel.altar.wheel); S.bub = null; S.tell = null; shown = null; mind = null; S.lag.p = S.duel.p.hp; S.lag.r = S.duel.r.hp; }
      read(); K.syncHp(); K.setLegal(); heat(); if (S.input) reckon(R.Combat.legal(S.duel, 'r'));
    } }) : null;
    var hunt7 = R.Hunt7Scene.create({ S: S, K: K, L: L, st: st, num: num, word: word, sfx: sfx, wide: function (on) { wideTo = on ? 1 : 0; } });
    soul = R.Soul7Scene.create({ hunt: hunt7, S: S, K: K, L: L, st: st, run: run, num: num, word: word, sfx: sfx, heard: heard });      // the three pure routes (_soul7.js)
    var pres = R.Present7.create({ S: S, L: L, st: st, sfx: sfx, wide: function () { return wide; }, floor: ground });      // how a stage opens, turns and ends (_present7.js)
    // A fight that opens in the middle: everything where it stands.
    st.setAct(act(), opts());
    P.x = P.px = 58; V.x = V.px = 122; st.setWheel(S.duel.altar.wheel); if (S.duel.altar.six) six.restore(S.duel.altar.six);
    read(); bars.fp = bars.p; bars.fr = bars.r;
    room.music = S.form.music;
    if (AU && AU.tollCount && S.duel.altar.toll !== null) AU.tollCount(S.duel.altar.toll, 0);

    // ---------------------------------------------------------------- cards
    // One card for each stage: its own rule, on its first turn, before that rule can cost anything (main). Whatever else happens for the
    // first time only lights the ? button (R.Learn), and what a button's numbers already count (R.Run.COUNTED) is not told at all.
    var mem = 0, memTo = 0;      // one of your six endings is coming back: the eye goes right up to it
    var fiveT = 0, fiveAt = 0, due = null, quiet = [], cause = null, reciting = null;
    function told7() { return run.told7 || (run.told7 = {}); }
    function cards(ids) {
      for (var i = 0, id, m = main(); ids && i < ids.length; i++) {
        id = ids[i]; if (!(R.Text.rules || {})[id] || R.Run.COUNTED[id] || quiet.indexOf(id) >= 0 || told7()[id] === 2) continue;
        if (id === m || id.indexOf('five_') === 0) due = id; else { S.ledgerNew = true; quiet.push(id); told7()[id] = told7()[id] || 1; }
      }
    }
    // The rule of the place he just entered. The wheel can come along with it, after the Six: that one waits on the ? page.
    function main() {
      var c = S.form.cards || [];
      return c.filter(function (id) { return id.indexOf('law_') === 0; })[0] || c.filter(function (id) { return id !== 'wheel'; })[0] || c[0] || null;
    }
    function timely(id) { return id === 'wager' ? !!bet : id === 'open_mind' ? !!mind : true; }
    function habitNow() { return !(habit && habit.wary) && !(habit && habit.wary && shown && shown.two && shown.tell !== habit.move && shown.two !== habit.move) && !!(habit && habit.move) && !reciting; }        // his habit holds this very turn
    function waitsNow() { return S.input && !reciting ? R.Lesson7.waits(S.duel, shown && !shown.two && shown.tell || null) : null; }      // the move it waits for this very turn
    // Of the rules of the places before this one, those that still mean something here.
    function lasting(id) { return id === 'balance' || id === 'wheel' || !R.Run.LOCAL[id] && R.Run.laterOf(run, S.duel.phase).indexOf(id) >= 0; }
    function fold() { if (card) told7()[card.id] = 2; while (quiet.length) told7()[quiet.pop()] = 2; card = null; }      // read: the turn was played with it open. A page closed before that shows it again
    function deal() {
      var id = due, c = R.Text.rules[id], a = S.duel.altar;
      if (!id || !timely(id)) return;
      due = null;
      if (id === 'returns' && a.rule) c = { name: ui('act_' + a.rule) + ' RETURNS', line: R.Text.rules[a.rule === 2 ? 'law_' + run.law : a.rule === 5 ? 'toll' : a.rule === 6 ? 'wager' : 'late'].line };
      card = { id: id, name: c.name, lines: R.Font.wrap(c.line, 144), t: 0 }; S.banner = null; sfx('boon', { vol: 0.5 });
    }

    // ---------------------------------------------------------------- how it begins
    room.intro = function* () {
      var w = S.duel.altar.wheel, n = { S: 0, G: 0, F: 0, B: 0 }, i, top = 'S', rec = R.Forge.of(run), mem = run.memory7, t = null, kept = keptLine();
      if (run.lesson7 && kept && run.lesson7 !== '-') cards(['lesson']);
      st.setWheel(null); wheel = null; law = null;
      if (AU) AU.music(S.form.music, 1.4);
      name = { t: 0, a: 'DUEL 7', b: String(R.Text.forge && rec.key ? R.Text.forge.name(rec.key) : 'THE ALTAR').toUpperCase() };
      if (S.duel.altar.six) {                  // nobody is waiting for you here
        name.b = ui('act_8'); t = kept || (mem ? line('mem_' + mem) : null);
        yield* st.quick(six.intro(S.duel.altar.six, function () { K.say(t || line('m8'), true); }));
        read(); stripT = 0; cards(S.form.cards); return;
      }
      if (soul.kind()) { name.b = R.Text.karma.names[soul.kind()][0]; st.p.x = st.p.px = 20; st.r.x = st.r.px = 150; yield 1.1; t = soul.opener(); }
      else { pres.wear(!st.opts.swap); yield* st.quick(st.enter(1)); name = null; bare = true; yield* st.quick(pres.open(1, ui('act_1'))); pres.wear(true); bare = false; }
      if (mem) t = line('mem_' + mem); if (kept) t = kept; if (!t && !soul.kind()) t = line('intro_1');
      if (t) yield* K.sayWait(t, 0.4);
      if (w && !soul.kind()) {                 // the six ways you killed him
        for (i = 0; i < 6; i++) n[w.spokes[i]]++;
        for (i in n) if (n[i] > n[top]) top = i;
        K.say(line(n[top] >= 4 && top !== 'B' ? 'arm_' + top : n.S === 2 && n.G === 2 && n.F === 2 ? 'arm_even' : 'arm'), true);
        arriving = [];
        yield* st.quick(st.arm(w.spokes, function (k) { arriving[k] = { m: w.spokes[k], t: 0, x: at(V), y: st.headY(V) }; }));
        st.setWheel(w); yield 0.5; arriving = null;
      } else stripT = 0;
      read();
      cards(S.form.cards);
    };
    // Resumed: the cards the player has not been dealt yet, this movement's first, and on its first turn the line it opens with.
    room.manner = function* () {
      var n = S.duel.p.moves.length;
      cards(S.form.cards);
      for (var k = 1; k < S.duel.phase; k++) cards((R.Run.cfg(run, { n: 7, phase: k }).cards || []).filter(lasting));
      cards(R.Run.laterOf(run, S.duel.phase).filter(function (id) { return told7()[id] === 1; }));
      if (!n) K.say(opener());
      yield 0.01;
    };
    function honesty(base) { var a = S.duel.altar, U = R.Karma.TUNE; return a.soul === 'F' ? A.honest(a) : a.soul === 'S' ? U.HONEST_S : a.soul === 'G' ? A.sure(a) ? 1 : U.TRUE[a.stage] : G.brain.honesty(base); }      // the pure routes have their own
    function keptLine() { return !soul.kind() && run.lesson7 ? line('lesson_' + (run.lesson7 === '-' ? 'none' : run.lesson7)) : null; }      // what it kept of your last seventh fight, said once
    function told(id) { var T = G.meta.told, was; if (!T || typeof T !== 'object') T = G.meta.told = {}; was = !!T[id]; T[id] = 1; return was; }
    function once(id) { return K.taunt(told(id) ? id + 's' : id); }      // the whole sentence once; after that a short one, and another each time
    function opener() { if (soul.kind()) return soul.opener(); if (S.duel.phase === 1 && run.lesson7) return keptLine(); var a = S.duel.altar, c = R.Run.cause7(run, S.duel.phase); return a.play ? once('recital_' + (R.Karma.blow(run.scars, 5) || 'S')) : c ? once(c.twice ? 'call_twice' : 'call_' + c.blow) : a.act === 1 ? line('intro_1') : a.act === 4 && a.rule ? line('returns_' + a.rule) : line('m' + a.act); }

    // ---------------------------------------------------------------- one turn
    room.turn = function* () {
      var duel = S.duel, brain = G.brain, a = duel.altar, pend = run.pending, evs, e, i;
      var resume = !!(pend && pend.turn === duel.turn && pend.n === duel.n && pend.phase === duel.phase), beat = a.str ? a.str.i : 0;
      S.resolving = false; S.noSkip = true;
      if (a.pick && pick) { yield* pick.loop(); S.beat = -1; read(); heat(); ended = !!duel.over; return; }      // pick7: closed before he had answered
      if (a.press && press) { yield* press.loop(); S.beat = -1; read(); heat(); ended = !!duel.over; return; }      // press7: closed with the blow still in the air

      if (a.red && red) { yield* red.loop(); S.beat = -1; read(); heat(); ended = !!duel.over; return; }      // red7: the same
      if (a.knot && knot) { yield* knot.loop(); S.beat = -1; read(); heat(); ended = !!duel.over; return; }     // knot7: the same
      if (a.echo && echo) { yield* echo.loop(); S.beat = -1; read(); heat(); ended = !!duel.over; return; }     // echo7: the same
      if (a.shape && shape) { yield* shape.loop(); S.beat = -1; read(); heat(); ended = !!duel.over; return; }     // shape7: the same
      if (a.heave && heave) { yield* heave.loop(); S.beat = -1; read(); heat(); ended = !!duel.over; return; }     // heave7: the same

      if (!resume) {
        evs = R.Combat.beginTurn(duel);
        yield* opening(evs || []);
        K.syncHp();
        if (duel.over) { ended = true; return; }
        cards(R.Run.tell(run, duel, null));
      }
      if (!resume && things) yield* things.his('open');
      read(); K.mood(); heat();
      if (!duel.intel) duel.intel = {};
      var ctx = R.Combat.ctx(duel), legalP = K.setLegal(), legalR = R.Combat.legal(duel, 'r'), cfg = K.cfgOf(duel), sealed;

      if (!resume && soul.asks()) { yield* heard(); reckon(legalR); hold = true; deal(); yield* soul.ask(); hold = false; fold(); legalR = R.Combat.legal(duel, 'r'); }      // your word comes first
      // The Rival commits. Nothing below this line can change it.
      if (resume) sealed = pend.sealed;
      else {
        if (R.Save.stale || R.Save.check()) { G.reboot(); yield function () { return false; }; }
        sealed = A.seal(duel, brain, { ctx: ctx, payoff: R.Combat.payoff(duel), legalR: legalR, legalP: legalP, exploit: cfg.exploit, honestyBase: cfg.honesty, rng: G.rng });
        if (duel.things && duel.things.hide && !a.str) sealed.shown = false;
        a.sign = !a.play && !!R.Forge.slip(run, duel, duel.turn, sealed);      // the sign that this stance is a lie: a tie costs more. Stored with what he has set
        run.pending = { sealed: sealed, turn: duel.turn, n: duel.n, phase: duel.phase, called: null };
        if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }
      }
      read(); beat = know.n ? know.i : 0; mind = A.mind(duel, sealed);
      var fresh = know.n && beat === 0;
      S.called = null; S.calledText = ''; S.rSigil = 'sealed'; S.rSigilT = 0; S.pSigil = 'gone'; S.glass = null; S.stamp = null; S.order = null;
      if (!beat) sfx('seal');
      if (fresh) { sfx('string'); word(ui('law_' + know.law).split('. ')[0].replace(/\.$/, ''), 21); K.say(line('string')); }

      // What it shows
      shown = null;
      yield* (a.six ? six : a.hunt ? hunt7 : st).tell(sealed.shown ? sealed.tell : null, { beat: beat });
      shown = { tell: sealed.shown ? sealed.tell : null, two: sealed.shown && sealed.two || null };
      if (shown.two) { st.twin(shown.two); yield 0.3; }
      S.tell = shown.tell; S.noStance = !shown.tell;
      var info = R.Combat.info(duel);
      S.infoLine = mind ? 'IT EXPECTS YOUR ' + WORD[top3(mind)] : null;      // the eye over the button, in words
      if (info && !mind && !reciting) {
        if (info.coinTurn1 && duel.turn === 1 && shown.tell) S.stamp = sealed.honest;
        if (info.ledger && !a.hunt) S.infoLine = (sealed.confidence > 0.66 ? 'IT IS SURE OF YOUR ' : 'IT EXPECTS YOUR ') + WORD[sealed.top]; if (info.ledger && !a.hunt && sealed.confidence <= 0.33) S.infoLine = null;      // a guess is right one time in three: no line for that
        else if (info.tally && !know.n && shown.tell && !shown.two && !(S.slip && S.slip.k) && soul.kind() !== 'F' && !a.hunt) S.infoLine = 'LIES ' + unsigned(1 - honesty(cfg.honesty)) + ' TIMES IN 10';
      }

      // The player's window: time all but stops, and waits.
      S.reveal = function (kind) {
        if (kind === 'glimpse') S.glass = sealed.move; else if (kind === 'honesty') S.stamp = sealed.honest;
        if (run.pending) run.pending['seen_' + kind] = true;
        reckon(R.Combat.legal(duel, 'r'));
      };
      if (resume && pend.seen_glimpse) S.glass = sealed.move;
      if (resume && pend.seen_honesty) S.stamp = sealed.honest;
      S.choice = null; S.coin = false; S.idleT = 0; S.fast = false; E.timeScale = 1; S.only = null; S.glow = null;
      S.glow = a.burn && S.legal[a.burn] ? a.burn : null;
      R.SceneForge.slipBegin(S, run);
      if (mind && open_(legalR).indexOf(BEATS_BY[top3(mind)]) < 0) { mind = null; S.infoLine = null; }      // the screen has already ruled out what it would play against that
      reckon(shown.two ? [shown.tell, shown.two] : know.n ? legalR.filter(function (m) { return know.out.indexOf(m) >= 0; }) : legalR);      // a string: only what its rule still allows
      S.hint = hint(duel);
      hold = true; st.breathe(true); if (AU && AU.breath) AU.breath(true);
      if (due && timely(due)) yield* heard();
      deal(); if (card) { S.infoLine = null; S.bub = null; }      // a new rule is read alone
      else if (MOVES.some(function (m) { return odds[m] && odds[m].full; }) && !poised) { S.infoLine = R.Text.karma.poise; poised = true; }      // said once in a fight: the buttons say FILLS BAR every time
      else if (soul.kind() === 'S' && a.stage === 5 && MOVES.some(function (m) { return odds[m] && odds[m].crack; })) S.infoLine = R.Text.karma.cracks;      // why it falls with that much health left
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; st.twin(null); fold(); S.glow = null; S.reveal = null; S.hint = null; hold = false; st.breathe(false); if (AU && AU.breath) AU.breath(false);
      if (S.bub && !S.bub.sticky) S.bub = null;
      var pm = S.choice;
      if (pm === 'again') { S.infoLine = null; S.stamp = null; S.glass = null; S.rSigil = S.pSigil = 'gone'; yield* things.back('p'); return; }
      S.pSigil = 'sealed'; S.pSigilT = 0; S.shownP = pm; S.shownR = sealed.move;
      sfx('select'); E.buzz(8);

      // The rules, all at once. Everything after this is presentation.
      duel.intel.honest = sealed.honest; duel.intel.tell = sealed.shown && !sealed.two ? sealed.tell : null; duel.intel.pred = sealed.pred; duel.intel.coin = S.coin;
      var was = { stolen: a.stolen, burn: a.burn, beat: know.n ? beat : null, stake: a.bet ? a.bet.stake : 0, wheel: wheel, hpR: duel.r.hp }, res; if (things) R.Things7.before(duel); res = R.Combat.resolve(duel, pm, sealed.move); if (things) R.Things7.after(duel, res);
      brain.observe(ctx, sealed.shown && !sealed.two ? sealed.tell : null, pm, sealed.move, legalP);
      R.Run.record(run, G.meta, res, sealed);
      var told = R.Run.tell(run, duel, res);
      if (press && R.Press7.can(duel, res)) R.Press7.open(duel, res);
      if (red && R.Red7.can(duel, res)) R.Red7.open(duel, res);      // red7
      if (knot && R.Knot7.can(duel, res)) R.Knot7.open(duel, res);      // knot7
      if (echo && R.Echo7.can(duel, res)) R.Echo7.open(duel, res);      // echo7
      if (heave && R.Heave7.can(duel, res)) R.Heave7.open(duel, res);      // heave7
      if (shape && R.Shape7.can(duel, res)) R.Shape7.open(duel);           // shape7
      if (duel.things && R.Things7.busy(duel)) duel.things.past = null;      // the blow is still in the air: there is no way back
      if (a.knot) { cards(['strings']); told7().strings = told7().strings || 1; }
      run.pending = null;
      if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }

      S.resolving = true;
      yield* present(res, was, sealed);
      if (!soul.kind() && !a.six && !a.press && !a.knot && !a.echo && !a.heave && !a.shape && !a.pick && pres.due(duel, know.n > 0)) yield* st.quick(pres.turn(act()));
      if (a.heave && heave) { yield* heave.begin(); read(); heat(); ended = !!duel.over; }
      if (a.shape && shape) { yield* shape.begin(); read(); heat(); ended = !!duel.over; }
      S.infoLine = null; S.stamp = null; S.glass = null; S.tell = null; S.rSigil = 'gone'; S.pSigil = 'gone';
      if (S.cool > 0) S.cool--;
      e = duel.over ? null : comment(res, sealed, pm, was);
      if (e) K.say(e); else S.silent++;
      if (!duel.over) cards(told);
      K.mood();
      if (things && !duel.over && (yield* things.his('hurt'))) yield* things.back('r');
    };
    function hint(d) {
      if (d.p.status.guardBroken > 0) return 'GUARD BROKEN';
      return d.tension >= 3 && !MOVES.some(function (m) { return odds[m] && odds[m].gated; }) ? 'NEXT HIT +3 FOR BOTH' : null;
    }

    // Bleed, heals and the thief's hand at the start of a turn.
    function* opening(evs) {
      for (var i = 0; i < evs.length; i++) {
        var e = evs[i], a = e.side === 'p' ? P : V;
        if (e.t === 'bleed') { K.hurt(e.side, e.n || 1); num(e.side, '-' + (e.n || 1), 19); if (e.side === 'p' && soul.kind()) word(R.Text.karma.bled, 19); a.white = 40; st.kit.blood(a.x, -24, 5, -Math.PI / 2); sfx('hit', { pitch: 0.6 }); yield 0.16; }
        else if (e.t === 'steal') yield* theft(e.move);
        else if (e.t === 'five') yield* turning(e.k);
        else if (e.t === 'all') yield* together(e.id);
        else if (e.t === 'tempts') { word(R.Text.karma.tempts + S.duel.altar.tempt, 30, true); K.say(K.taunt('tempts'), true); read(); yield 0.6; }
        else if (e.t === 'part') { read(); sfx('mind', { pitch: 0.7 }); st.kit.ring(V.x, -40, 60, 1, 0.35, 19, 4); yield 0.2; }
        else if (e.t === 'half') { yield* soul.turn(e); cards([(S.duel.altar.hunt ? 'half_H' : 'half_' + e.k) + e.stage]); read(); }
        else side(e);
      }
      yield* soul.opening(evs);
    }
    function side(e) {
      if (e.t === 'heal') { num(e.side, '+' + (e.n || 1), 28, false, 8); st.kit.burst('heal', (e.side === 'p' ? P : V).x, -20, 6, -Math.PI / 2, 2); sfx('heal'); }
      else if (e.t === 'saved') { num(e.side, 'NOT YET', 23, false, 16); E.flash(23, 0.2); sfx('bell'); }
    }
    // Half his health is gone, and the ending of fight 5 comes out of him: the same in every stage, so that it is the whole fight that it has changed.
    function* turning(k) {
      var c = R.SceneForge.LIT[k], T = R.Text.karma.five[k], id = 'five_' + k + S.duel.phase, again;
      var busy = live(); again = told(id);
      if (!busy) S.bub = null; st.kit.reset(); st.kit.face(V); st.kit.dark(0.6); sfx(k === 'S' ? 'phase2' : k === 'G' ? 'bell' : 'lie', { pitch: 0.8 }); E.buzz([30, 40, 90]);
      st.kit.play(V, k === 'S' ? 'rise' : k === 'G' ? 'kneel' : 'tell_F', 0.3); fiveT = again ? 1.4 : 2.2; yield again ? 0.2 : 0.35;
      st.opts.lean = k; E.flash(c, 0.16); st.kit.shake(k === 'S' ? 5 : 2); st.kit.dark(0); st.kit.ring(V.x, -28, 90, 1, 0.5, c, 5); st.kit.ring(V.x, -28, 50, 0.4, 0.4, 23, 3); st.kit.burst('ember', V.x, -24, 16, -Math.PI / 2, 3, 1.8);
      if (!busy) K.say(K.taunt(again ? 'five_' + k + 's' : id) || T.line, true); yield again ? 0.4 : 0.9; st.kit.play(V, 'idle');      // what he was saying is not cut off, and nobody stands and waits for it
      cards(['five_' + k]); read();
    }
    // Half his health is gone in the last stage: the first of the places is there again, and the others will follow.
    var PLACE = { 2: 'THE STORM IS', 3: 'THE PAPER ONE IS', 5: 'THE BELL IS', 6: 'THE HEARTS ARE', 7: 'THE GLASS IS', 11: 'THE SCALE IS', 12: 'THE PAGE IS' };
    function* together(id) {
      var busy = live(); if (!busy) S.bub = null; st.kit.reset(); st.kit.face(V); st.kit.dark(0.7); sfx('phase2', { pitch: 0.7 }); E.buzz([30, 40, 30, 40, 120]); st.kit.play(V, 'rise', 0.3); st.kit.lift(V, -26, 0.5); yield 0.3;
      for (var i = 0; i < 3; i++) { st.kit.ring(V.x, -46, 150 - i * 34, 0.2, 0.42, i & 1 ? 21 : 23, 4); sfx('bell', { pitch: 0.6 + i * 0.2 }); st.kit.shake(2 + i * 2); yield 0.14; }
      read(); yield* arrives(id); if (!busy) K.say(K.taunt('all_back')); st.kit.lift(V, 0, 0.16); yield 0.16; st.kit.shake(6); st.kit.puff(V.x, 0, true); sfx('step', { pitch: 0.4 }); st.kit.dark(0); yield 0.3; st.kit.play(V, 'idle', 0.2);
      cards(['all_back']);
    }
    function* arrives(id) {
      E.flash(id === 2 ? 28 : id === 5 ? 22 : id === 6 ? 19 : id === 7 ? 26 : 23, 0.14); st.kit.shake(4); st.kit.ring(90 + st.kit.cam.x, -90, 80, 1, 0.4, 23, 3); sfx(id === 5 ? 'bell' : id === 2 ? 'thunder' : id === 7 ? 'late' : id === 3 ? 'steal' : 'string', { pitch: 0.8 });
      word(PLACE[id] + ' BACK', 23, true); read(); yield 0.45;
    }
    // The button itself leaves the panel, and hangs in his hand.
    function* theft(m) {
      st.kit.reset(); st.kit.dark(0.5); st.kit.play(V, 'tell_F', 0.16); sfx('steal'); E.buzz([20, 30, 80]);
      fly = { m: m, t: 0, dur: 0.42, back: false }; torn = m; st.kit.shake(3); K.setLegal();
      yield 0.42; fly = null; read(); st.kit.dark(0); sfx('wheel_arm'); st.kit.ring(V.x, -30, 46, 1, 0.3, MCOL[m], 4); E.flash(MCOL[m], 0.08);
      K.say(line('steal_' + m)); yield 0.34;
    }
    function* giveBack(m, burn) {
      fly = { m: m, t: 0, dur: 0.3, back: true }; sfx('give_back'); if (!burn) word(ui('returned'), 21); read(); yield 0.3; fly = null; torn = null; E.shake(3, 0.2); E.flash(MCOL[m], 0.1);
      if (burn) { sfx('ember', { pitch: 0.7 }); word(ui('burning', { move: WORD[m], n: A.TUNE.BURN }), 22); }
      K.setLegal(); yield 0.12;
    }

    // ---------------------------------------------------------------- the exchange
    // A long scene in place of a phrase (R.Scenes7): only for an exchange that stands alone, when something was earned by it or
    // when there has been none for a while. Everything it needs to know is already resolved.
    function scene(res, was, fin) {
      var a = S.duel.altar, mem, earned, cell, side;
      if (res.known && st.lesson && was.beat === null && !res.over) return { scene: { id: 'lesson_' + res.pm, fn: st.lesson[res.pm] }, whole: true };
      if (res.bolt && st.storm && was.beat === null) return { scene: { id: 'bolt_' + res.pm, fn: st.storm.bolt }, whole: true };
      if (soul.kind() || a.six || a.press || a.knot || a.echo || res.six || res.play || res.rupture || was.beat !== null || res.over === 'r' || S.duel.over && act() === 4) return null;
      mem = R.Scenes7.stateOf(run); earned = !!(res.burned || res.unlearned || res.doubled || res.heavy || res.habit || fin);
      if (!earned && mem.since < 3) { mem.since++; return null; }
      cell = res.clash ? res.pm + res.pm : res.winner === 'p' ? res.pm : res.rm; side = res.clash ? 'x' : res.winner;
      if (!R.Scenes7.all().some(function (q) { return q.cell === cell && q.acts.indexOf(R.Scenes7.actKey(a.act)) >= 0 && (q.who === 'x' || q.who === side) && mem.used.indexOf(q.id) < 0; })) { mem.since++; return null; }      // each comes once a fight
      return R.Scenes7.pick(run, G.meta, { act: a.act, cell: cell, side: side, pose: 'open', earned: earned, end: !!fin, rng: G.crng });
    }
    function* present(res, was, sealed) {
      var ev = res.events, i, e, lateKill = res.late && res.over === 'p' && was.hpR - sumBy(ev, 'r', null, ['late', 'wrench']) > 0, r = res, fin = !!res.over && !lateKill && res.finish !== 'poise', fast = was.beat !== null && !res.over;
      S.rSigil = 'crack'; S.pSigil = 'crack'; S.rSigilT = 0; S.pSigilT = 0; sfx('crack');
      mind = null;
      if (AU && AU.tension) AU.tension(res.tensionAfter);
      if (res.tensionBefore >= 3 || fin || res.doubled) { sfx('draw'); E.buzz(12); yield 0.2; } else yield fast ? 0.05 : 0.09;
      shown = null; S.rSigil = 'open'; S.pSigil = 'open'; S.shownR = res.rm; S.shownP = res.pm;
      if (was.burn === res.pm) { st.kit.burst('ember', P.x, -24, 12, -Math.PI / 2, 3, 1.6); P.trail = 0.5; }
      if (res.over && !fin) { r = {}; for (e in res) r[e] = res[e]; r.over = null; }
      var own = res.six ? six.options(res) : {};
      var sc = scene(res, was, fin), ex = {      // press7
        pm: res.pm, rm: res.rm, beat: was.beat, last: !own.next && (was.beat === null || was.beat === 2), next: was.beat !== null && was.beat < 2 && !res.over ? 'x' : own.next || null, force: own.force,
        heavy: res.heavy || res.tensionBefore >= 2 || res.doubled || res.unlearned || res.burned, fatal: fin && res.over === 'p' && act() === 4 || res.over === 'r', hit: hitter(res, was),
        fell: function (w) { var n = sumBy(ev, w, ['fell']) || (has(ev, 'fell') || {}).dmg || 0; if (n) num(w, '-' + n, 23, true); word(w === 'p' ? 'YOU FALL' : 'IT FALLS', w === 'p' ? 19 : 21, true); E.buzz([40, 30, 90]); K.syncHp(); }
      };
      if (sc) { S.bub = null; ex.scene = sc.scene; ex.brief = !sc.whole || res.winner === 'r'; }      // the long way is for what you win, or share
      if (sc && !ex.brief || ex.fatal && !S.duel.altar.press && !S.duel.altar.knot && !S.duel.altar.echo) wideTo = 1;
      var held = !!S.duel.altar.echo;
      if (S.duel.altar.hunt) yield* hunt7.exchange(r, ex, function () { var n = sumBy(ev, 'p', null, []); K.hurt('p', n); num('p', '-' + n, 19, true); E.buzz([30, 30, 60]); });      // scene7_hunt.js
      else if (S.duel.altar.pick && pick) {           // pick7: he hangs by one hand, or three strokes wait
        strain(res); e = S.duel.altar.pick.id; ex.hang = e === 11; if (e !== 12) yield* st.quick(st.exchange(r, ex));
        yield* pick.begin(function* (pev, n, hurt) { var q = {}, k, h = ex.hit; for (k in r) q[k] = r[k]; q.dmgR = (r.dmgR || 0) + n; q.events = ev.concat(pev); ex.hit = function () { h(); hurt('r'); hurt('r'); }; yield* st.quick(st.exchange(q, ex)); });
      } else if (S.duel.altar.press) { strain(res); yield* press.begin(res); } else if (S.duel.altar.red) { strain(res); yield* red.begin(res); } else if (S.duel.altar.knot) { strain(res); yield* knot.begin(res); } else if (S.duel.altar.echo) { strain(res); yield* echo.begin(res); } else if (sc) { yield* st.quick(st.exchange(r, ex)); if (!ex.brief && !res.known && !res.bolt) R.Scenes7.done(G.meta, sc.scene.id); }
      else if (res.play) {                       // one of the six: the largest picture of the fight
        e = R.SceneForge.LIT[R.Karma.blow(run.scars, res.play.n)] || 23; wideTo = 1; memTo = 1; ex.heavy = true; st.kit.dark(0.55); st.kit.face(P); st.kit.face(V); st.kit.play(V, 'iai', 0.3, 0, 1); st.kit.ring(V.x, -28, 80, 1, 0.5, e, 4); st.kit.ring(V.x, -28, 46, 0.4, 0.4, 23, 2); sfx('draw', { pitch: 0.7 }); sfx('mind', { pitch: 0.5, vol: 0.5 }); E.buzz([20, 30, 20]); yield 0.42; st.kit.dark(0);
        yield* st.exchange(r, ex); st.kit.ring((P.x + V.x) / 2, -28, 110, 0.3, 0.6, e, 3); yield 0.24; memTo = 0;
      } else yield* st.exchange(r, ex);
      wideTo = 0;
      if (was.beat !== null && was.beat < 2) S.rSigil = S.pSigil = 'gone';
      for (i = 0; i < ev.length; i++) side(ev[i]);
      if (res.six) { if (!res.over) S.rSigil = S.pSigil = 'gone'; if (res.six.broke) word(ui('six_break'), 23, true); if (res.six.cut) word(ui('six_gone'), 19); yield* six.after(res); }
      if (res.late && !held) yield* reflection(res);      // held: _echo7.js has told it
      if (res.play && !res.over) {               // one of the six, answered or not
        e = has(ev, 'blade'); word(e ? (e.side === 'p' ? 'ITS ' + WORD[e.move] + ' IS YOURS NOW' : 'IT KEEPS THAT ' + WORD[e.move]) + (e.n > 1 ? ' x2' : '') : S.duel.altar.places && res.clash ? R.Text.forge.broke : res.play.right ? R.Text.forge.right : R.Text.forge.wrong, e && e.side === 'r' || !res.play.right ? 19 : res.clash ? 9 : 21, !!e); if (e) st.kit.ring((e.side === 'p' ? P : V).x, -30, 44, 1, 0.3, MCOL[e.move], 4); sfx(res.play.right ? 'mind' : 'tick_low');
        if ((e = has(ev, 'played'))) { K.say(K.taunt(e.all ? 'recital_all' : e.n ? 'returns' : 'recital_none') || line('returns_' + S.duel.altar.rule), true); if (e.all) word(R.Text.forge.perfect, 23, true); st.setWheel(S.duel.altar.wheel); stripT = 0; yield 0.4; }
      }
      if ((e = has(ev, 'return'))) yield* giveBack(e.move, !!has(ev, 'burn'));
      if (!(res.over === 'r') && (e = has(ev, 'turn'))) {
        if (has(ev, 'learn')) { word(ui('learned', { move: WORD[res.pm] }), 31); sfx('mind', { pitch: 0.6 }); st.setWheel({ spokes: S.duel.altar.wheel.spokes, i: was.wheel.i }); st.kit.ring(V.x, -40, 60, 1, 0.35, MCOL[res.pm], 4); if (!res.over) yield 0.16; }
        if (!res.over) yield* st.turnWheel(e.i, {}); else st.setWheel(S.duel.altar.wheel);
      }
      if ((e = has(ev, 'pot'))) { word(!e.n ? e.side === 'p' ? 'NOTHING TO HEAL' : 'IT HAD NOTHING TO HEAL' : (e.side === 'p' ? 'YOU GET ' : 'IT GETS ') + e.n + ' HEALTH', e.side === 'p' ? 21 : 19, true); sfx(e.side === 'p' ? 'bet_win' : 'bet_lose'); K.syncHp(); st.kit.ring((e.side === 'p' ? P : V).x, -30, 50, 1, 0.35, 21, 4); yield 0.3; }
      if (res.shaken !== undefined && !res.over) { word(R.Text.forge.shaken(res.shaken), 23, true); E.buzz([40, 40, 90]); yield* st.quick(st.stagger('r')); }
      if (!res.over && (e = has(ev, 'come'))) yield* arrives(e.id);
      if (has(ev, 'brink') && !S.duel.over) { word(ui('brink'), 23, true); sfx('mind', { pitch: 0.6 }); st.kit.ring(V.x, -40, 60, 1, 0.35, 23, 4); E.buzz([20, 30, 60]); } else if (has(ev, 'hold_poise') && has(ev, 'hold_poise').clash) word(ui('hold_clash'), 9);
      if (has(ev, 'habit') && !res.over && !res.stagger) sfx('mind');      // the gold line says it when it counts
      if (has(ev, 'habit_saw') && !res.over && !res.stagger) { word(ui('habit_saw'), 19, true); sfx('mind', { pitch: 0.8 }); st.kit.ring(V.x, -40, 60, 1, 0.35, 19, 4); yield 0.2; }
      if (has(ev, 'habit_drop') && !res.over && !res.stagger) { word(ui('habit_drop'), 19, true); sfx('mind', { pitch: 0.6 }); st.kit.ring(V.x, -40, 60, 1, 0.35, 19, 4); E.buzz([20, 30, 20]); yield 0.2; }
      if (!res.over && !res.stagger && has(ev, 'lesson_less')) { word(ui('lesson_less'), 10); sfx('tick_low'); }
      if (!res.over && !res.stagger && has(ev, 'lesson_drop')) { word(ui('lesson_drop'), 23, true); sfx('mind', { pitch: 0.6 }); st.kit.ring(V.x, -40, 60, 1, 0.35, 10, 4); yield 0.2; }
      if (res.stagger && !res.over) { i = sumBy(ev, 'p', ['stagger']); word(ui('posture_p', { n: i }).replace(': -0', ''), 19); brokeT = 0.6; E.buzz([30, 40, 80]); yield* st.quick(st.stagger('p')); }
      if (res.finish === 'poise') { if (!res.six) word(ui('posture_r'), 23); E.buzz([40, 40, 120]); yield* st.quick(st.posture('r')); }
      S.beat = -1; if (soul.kind()) yield* soul.after(res); read(); K.syncHp(); K.setLegal(); heat();
      if (!res.over && !S.duel.altar.heave && (e = has(ev, 'toll'))) yield* tolling(e);      // heave7: the house itself comes down instead of the count
      if (!res.over && S.duel.altar.bet) yield* betting(was);
      ended = !!S.duel.over;
      yield fast ? 0.01 : 0.06;
    }
    function hitter(res, was) {
      return function () {
        var ev = res.events, w = res.winner, ls = w === 'p' ? 'r' : 'p', n, e;
        if (has(ev, 'string_end') && !res.over) sfx('string', { pitch: 1.2, vol: 0.6 });
        if (!w) {
          if (has(ev, 'rupture') && !res.bolt) { e = n = sumBy(ev, 'p', ['rupture']); K.hurt('p', n); if (n) num('p', '-' + n, 19); n = sumBy(ev, 'r', ['rupture']); K.hurt('r', n); if (n) num('r', '-' + n, 19); if (e && n) word('BOTH ARE HURT', 23, true); E.buzz([20, 40, 20]); }
          else if (res.tensionAfter > res.tensionBefore) { S.pipPop = 0.3; sfx('bell', { pitch: [1, 1.1225, 1.4983, 1.7818][res.tensionAfter] || 1.7818, vol: 0.5 }); if (res.tensionAfter >= 3 && res.tensionBefore < 3) word('NEXT HIT +3', 21, true); }
          if ((n = sumBy(ev, 'p', ['clash']))) { K.hurt('p', n); num('p', '-' + n, 19); }
          if ((n = sumBy(ev, 'r', ['wrench']))) { K.hurt('r', n); num('r', '-' + n, 19); }
          if (res.bolt) { n = sumBy(ev, 'p', ['bolt', 'rupture']); K.hurt('p', n); if (n) num('p', '-' + n, 19, true, 8); n = sumBy(ev, 'r', ['bolt', 'rupture']); K.hurt('r', n); num('r', '-' + n, 19, true, 8); E.buzz([20, 30, 90]); }
          strain(res); return;
        }
        n = sumBy(ev, ls, null, ['fell', 'late', 'stagger', 'posture', 'crack']); K.hurt(ls, n);
        if (res.six) { if (res.six.to > res.six.from || res.over) law = ' '; six.hit(res); if (sixv) for (e = 0; e < res.six.felled; e++) sixv.past[sixv.i++] = 'f'; }
        if (res.six && ls === 'r') { if (res.six.none) { num('r', ui('six_none'), 8, true, 0, true); sfx('resist'); } else if (n) num('r', n > 1 ? ui('six_two') : ui('six_one'), n > 1 ? 23 : 21, n > 1, 0, true); else num('r', '0', 8); }
        else if (n > 0 || !S.duel.altar.hunt) num(ls, n > 0 ? '-' + n : '0', n > 0 ? 19 : 8, n >= 4 || res.doubled);
        n = sumBy(ev, w, null, ['fell', 'late', 'stagger']); if (n) { K.hurt(w, n); num(w, '-' + n, 19); }
        if (ls === 'p') E.buzz(res.guardBreak ? [20, 40, 20] : 30);
        if (res.guardBreak && !res.stagger && !res.over && !S.duel.altar.hunt) { if (soul.kind()) word('GUARD BROKEN', 28); else num(ls, 'GUARD BROKEN', 28, false, 12); }      // (the names of the signs are up there)
        // why it hurt that much: one reason, the biggest
        if (res.resisted) { sfx('resist'); st.kit.ring(V.x, -30, 40, 1, 0.24, 9, 5); }
        if (res.unlearned) sfx('unlearned');
        if (has(ev, 'offer')) word(R.Text.karma.five.G.done, 28, true);
        else if ((e = has(ev, 'laid')) && res.shaken === undefined) word(R.Text.karma.laid(e.n), 28);
        else if (!soul.kind() && res.caught) word(R.Text.karma.caught + res.caught, 21);
        else if (!soul.kind() && res.fooled) word(R.Text.karma.fooled + res.fooled, 30);
        if (res.burned) { sfx('unlearned', { pitch: 1.2 }); st.kit.burst('ember', V.x, -26, 20, -Math.PI / 2, 4, 2); }
        if (res.bet && res.bet.won) sfx(res.bet.won === 'p' ? 'bet_win' : 'bet_lose');
        if (res.paper && st.leaves) { st.leaves.tear(); word(res.dmgR ? 'THE PAPER TOOK HALF' : 'ONLY PAPER', 10, true); }
        if (res.known) { word(ui('lesson_hit'), 23, true); sfx('mind', { pitch: 0.5 }); E.buzz([20, 60, 20]); }
        else if (res.doubled) word(ui('double'), 22, true);
        else if (res.burned) word('IT BURNS +' + A.TUNE.BURN, 22, true);
        else if (res.bet && res.bet.won) word((res.bet.won === 'p' ? 'YOU TAKE THE STAKE +' : 'IT TAKES THE STAKE +') + res.bet.stake * (res.bet.won === 'p' && res.pm === res.bet.on ? 2 : 1), res.bet.won === 'p' ? 21 : 19);
        else if ((e = has(ev, 'edge'))) word('ITS BEST BLOW +' + e.n, 19);
        else if ((e = has(ev, 'cuts_along'))) word('THE ' + WORD[e.move] + (e.side === 'p' ? ' YOU TOOK: +' : ' IT KEPT: +') + e.n, e.side === 'p' ? 21 : 19);
        else if (res.unlearned) word('NEVER LEARNED +' + A.TUNE.UNLEARNED, 21);
        else if (res.resisted) word(WORD[res.pm] + ' HALVED', 8);
        if (S.duel.tension === 0 && res.tensionBefore > 0) S.pipPop = 0.3;
        strain(res);
      };
    }
    function strain(res) {                     // the bars move on the blow, not after it
      var a = S.duel.altar;
      bars.r = res.finish === 'poise' || res.shaken !== undefined ? 1 : a.poise.r / a.max.r; bars.p = res.stagger ? 1 : a.poise.p / a.max.p;
      if (res.poiseR >= 3 || res.finish === 'poise') sfx('clank', { pitch: 1.5, vol: 0.5 });
    }
    function* reflection(res) {
      var won = res.late.result === 'W', lost = res.late.result === 'L', n = sumBy(res.events, won ? 'r' : 'p', ['late']);
      lates++; E.timeScale = (lates > 2 || !won && !lost) && !res.over ? 1.8 : 1.4;      // a late blow that decides nothing goes by quickly
      yield* st.late(res.late.move, won ? 'win' : lost ? 'lose' : 'x', function () { sfx('late'); if (won || lost) { K.hurt(won ? 'r' : 'p', n); num(won ? 'r' : 'p', n ? '-' + n : '0', won ? 28 : 19); } });
      E.timeScale = 1;
    }
    function* tolling(e) {
      S.bub = null;
      if (e.held) { sfx('tick_low'); if (S.cool <= 0 && G.crng.chance(0.5)) { K.say(line('hold')); S.cool = 1; } return; }
      if (AU && AU.tollCount) AU.tollCount(e.n, e.n === 0 ? 0.58 : 0);
      if (e.n > 0) sfx('tick_low');
      if (e.n > 0 && G.crng.chance(0.7)) K.say(line('toll_' + e.n));
      if (e.n === 0) { E.buzz([60, 40, 160]); yield* st.quick(st.toll(0)); word(ui('toll_0'), 19, true); } else yield* st.toll(e.n);
    }
    function* betting(was) {
      var b = S.duel.altar.bet;
      if (!b.on || b.stake <= was.stake) { if (b.stake < was.stake) sfx('tick_low'); return; }
      if (S.cool <= 0) { K.say(line('bet_up') || line('bet_' + b.on)); S.cool = 1; }
      yield* st.bet(b.on, b.stake);
    }
    function comment(res, sealed, pm, was) {
      var t = null, ev = res.events, a = S.duel.altar, i;
      if (soul.kind()) return null;            // it has its own words, or none
      if (!S.lowSaid.r && S.duel.r.hp * 3 <= S.duel.r.maxHp) S.lowSaid.r = true;
      if (res.stagger) return line('balance_p');
      if (res.known) return line('lesson_hit');
      if (has(ev, 'lesson_drop')) return line('lesson_drop');
      if (res.six) { i = res.six; if (i.none) return line('six_none'); if (i.to > i.from && G.crng.chance(0.6)) return line('six_in'); }
      if (has(ev, 'learn')) return line('learn') || line('unlearned');
      if (has(ev, 'return')) return line('return');
      if (res.burned) return line('burned');
      if (S.cool > 0 || S.bub) return null;
      S.cool = 2;
      if (res.doubled) return line(res.winner === 'p' ? 'toll_miss' : res.winner === 'r' ? 'toll_hit' : 'hold');
      if (res.late && res.late.result !== 'C' && G.crng.chance(0.5)) return line(res.late.result === 'W' ? 'late_win' : 'late_lose');
      if (res.bet && res.bet.won) return line(res.bet.won === 'r' ? 'bet_won' : 'bet_lost');
      if (res.resisted && G.crng.chance(0.7)) return line('resist_' + pm) && G.crng.chance(0.5) ? line('resist_' + pm) : line('resist');
      if (was.beat !== null && !sealed.honest && sealed.shown && res.winner === 'r') return line('lie_hit');
      if (was.beat === 2 && res.winner === 'p') return line('string_clean');
      if (a.open && res.winner && G.crng.chance(0.4)) return line(res.winner === 'r' ? 'mind_right' : 'mind_wrong');
      if (has(ev, 'turn') && G.crng.chance(0.35)) return line('turn');
      S.cool = 0;
      if (a.act === 4) return null;
      t = K.reaction(res, sealed, pm, null); S.forceLine = false;
      return t;
    }

    // ---------------------------------------------------------------- one movement ends, the next begins
    function* choose(kind, open) {
      var m = null;
      choosing = { kind: kind, open: open, t: 0, gift: kind === 'fin' ? healed() : null };
      S.legal.S = open.S; S.legal.G = open.G; S.legal.F = open.F;
      S.bub = null; S.choice = null; S.only = null; S.hint = null; S.infoLine = null; S.press = null;
      hold = true; st.breathe(true); if (AU && AU.breath) AU.breath(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; hold = false; st.breathe(false); if (AU && AU.breath) AU.breath(false);
      m = S.choice; choosing = null; sfx('draw', { sec: 1.6 }); E.buzz(30);
      return m;
    }
    // What GUARD gives you here, with what every new stage gives you anyway (R.Run's nextPhase).
    function healed() {
      var k, o = A.breathe(S.duel.p, R.Run.breath(run, S.duel.phase)), K = R.Karma.TUNE, more = (S.duel.p.boons.indexOf('vow_G') >= 0 ? K.REST7 : 0) + (R.Run.mixed7(run) ? K.MIX_REST[S.duel.phase + 1] || 0 : 0);
      k = Math.min(S.duel.p.maxHp, A.TUNE.LOW); o.to = Math.max(Math.min(S.duel.p.maxHp, A.TUNE.LOW_G), Math.min(S.duel.p.maxHp, S.duel.p.hp + o.heal + more)); o.stay = Math.max(k, Math.min(S.duel.p.maxHp, S.duel.p.hp + more));      // with how much you go on, if you breathe or if you do not
      o.heal = Math.min(S.duel.p.maxHp - S.duel.p.hp, o.heal + more);
      return o;
    }

    room.next = function* () {
      if (S.duel.altar.hunt && S.duel.altar.stage === 2) { S.input = false; S.rSigil = S.pSigil = 'gone'; shown = null; yield* hunt7.over(true); }      // the first stretch: two stages
      var old = S.duel, nextD, m, duel, i, base, D, hpWas = old.p.hp, sting, trick, so = soul.kind(), slain = !!old.altar.slain, seen = false;
      if (so) { if (!G.meta.told || typeof G.meta.told !== 'object') G.meta.told = {}; i = 'way' + so + soul.steps(old.altar.stage); seen = !!G.meta.told[i]; G.meta.told[i] = 1; }      // a way that has been seen once goes by quicker
      E.timeScale = 1; S.noSkip = true; S.resolving = false; S.rSigil = 'gone'; S.pSigil = 'gone'; S.tell = null; shown = null; mind = null; ended = true;
      if (AU) { AU.heartbeat(0); if (AU.intensity) AU.intensity(0.15); }
      var lies = st.red && st.red.killed; st.kit.reset(); st.kit.face(P); if (!lies) { st.kit.face(V); if (so !== 'G') st.kit.play(V, 'kneel', 0.2); }      // red7: the row has ended it
      yield* heard();
      m = so ? so : yield* choose('fin', A.finishers(G.meta, old));

      // The rules first: a page closed during any of what follows opens on the next movement.
      m = A.finish(old, m);
      R.Run.endDuel(run, G.meta, 'p', null);
      duel = R.Run.nextPhase(run, { finish: m });
      nextD = R.Run.cfg(run, duel);
      trick = so ? null : R.False7.choose(G.meta, duel.altar.act, duel.phase, run.form7 || [], G.crng);      // does it end here? (_false7.js)
      sting = !!trick && trick.big && trick.id !== 'title';
      G.save();
      if (AU && (!so || slain)) AU.music(null, sting ? 1.6 : 0.5);
      S.hp.r = 0; S.lag.r = Math.min(S.lag.r, 1);
      wideTo = 1;
      if (lies) { st.red.killed = false; yield 0.3; }                      // red7: the row has flung him already
      else if (so) yield* soul.fall(so, slain, seen); else yield* st.quick(st.finisher(m, soul.place(old), sting));
      if (!so && !trick && !lies && !old.altar.six) { K.say(line('fin_' + m)); bare = true; yield* st.quick(pres.close(soul.place(old))); bare = false; }      // he says it while it happens
      if (trick || so || old.altar.six) { wideTo = 0; if (trick) wide = 0; }      // else the whole way over, until the next stage has said its name
      if (duel.p.hp > hpWas) { S.hp.p = duel.p.hp; S.lag.p = duel.p.hp; K.hpText(); num('p', '+' + (duel.p.hp - hpWas), 28, true); sfx('heal'); st.kit.burst('heal', P.x, -20, 14, -Math.PI / 2, 3); if (old.altar.act === 12) yield 0.45; }      // the Page is rubbed out next, and this number is no part of it
      if (trick) yield* F.play(trick.id, { to: duel.altar.act, act: old.altar.act, duel: duel, hp: duel.p.hp, again: trick.again, short: trick.short, line: falseLine });
      else if (!so) { if (old.altar.six) K.say(line('fin_' + m)); yield* heard(true); S.bub = null; }

      if (old.altar.six) { bare = true; if (sting) six.bare(st.opts.swap ? 'player' : 'rival', S.rvOpts[0].mask); else yield* gathering(duel, true); }
      S.duel = duel; K.setForm(duel); torn = null;
      if (AU) AU.music(S.form.music, 0.25);
      if (AU && AU.tollCount && duel.altar.toll !== null) AU.tollCount(duel.altar.toll, 0);
      bars.p = duel.altar.poise.p / duel.altar.max.p; bars.r = 0; bars.fr = 0;
      cause = R.Run.cause7(run, duel.phase); reciting = null;
      name = { t: -0.4, a: null, b: soul.kind() ? soul.plate(duel) : ui('act_' + act()), c: soul.kind() ? null : duel.altar.trait ? R.Text.karma.mostly[duel.altar.trait] : !cause ? null : cause.twice ? R.Text.forge.causeOf(cause) + ', AGAIN' : R.Text.forge.causeOf(cause), col: duel.altar.trait ? R.SceneForge.LIT[duel.altar.trait] : cause ? R.SceneForge.LIT[cause.blow] : 10 };
      K.setLegal(); read();
      if (soul.kind()) { wideTo = 1; name.t = -9; st.pace = seen ? 1.7 : 1; yield* st.quick(R.Pure7(st, act(), soul.steps(old.altar.stage), soul.steps(duel.altar.stage), opts())); st.pace = E.timeScale = 1; st.opts.k = soul.k(); name.t = -0.1; wideTo = 0; }      // the whole screen for the way over (scene7_pure.js); then the name of the stage
      else {
        if (old.altar.six && !sting) six.end();
        var why = name; name = null;            // the stage writes its own name (_present7.js)
        yield* st.quick(st.transition(soul.place(old), act(), opts()));
        if (!(old.altar.six && sting)) { bare = true; yield* st.quick(pres.open(act(), ui('act_' + act()), why && why.c, why && why.col)); }
        wideTo = 0;
        if (old.altar.six && sting) yield* gathering(duel, false);
      }
      st.setWheel(duel.altar.play ? null : duel.altar.wheel);
      if (duel.altar.stolen) yield* theft(duel.altar.stolen);
      bare = false; base = duel.r.hp; S.hp.p = duel.p.hp; S.lag.p = duel.p.hp; S.lowSaid.r = false;
      for (i = 1; i <= base; i++) { S.hp.r = i; S.lag.r = i; K.hpText(); if (i & 1) sfx('tick', { pitch: 0.8 + i * 0.05 }); yield so ? 0.012 : 0.03; }
      K.syncHp(); read(); heat();
      read(); ended = false; stripT = 0;
      D = duel.altar.stolen || seen ? null : opener();
      if (D) K.say(D, true);
      due = null; cards(S.form.cards);
      S.noSkip = false;
    };

    // The last of the six is down, and the man himself comes in for his blades (after the false ending: when he has cut it).
    function* gathering(duel, last) {
      K.say(line('arm')); if (AU && last) AU.music('altar1', 0.4);
      yield* st.quick(six.gather(duel.altar.wheel.spokes, st.opts.swap ? 'player' : 'rival', S.rvOpts[0].mask, last)); S.bub = null;
    }
    function falseLine(id, again) { return line('false_' + (id !== 'over' ? id : again ? 'again' : 'cut')); }      // his first words when it breaks
    function live() { return !!S.bub && (!S.bub.done || S.bub.hold > 1); }      // he is in the middle of a sentence
    function* heard(soon) {                        // what he is saying is heard to its end before a rule or a question takes its place
      if (!S.bub || S.bub.done && S.bub.hold < 1) return;
      var from = S.clock; S.tapped = false;
      yield function () { return !S.bub || S.bub.done && S.bub.hold < (S.bub.sticky ? 2.4 : 1.3) + (soon ? 0.3 : 0) || S.clock - from > 4 || S.tapped; };
      S.tapped = false;
    }
    function* last(text, sec) {                // his line while the picture is already going; it is written out and read, and a tap ends it
      var until = S.clock + Math.max(sec, text ? String(text).length * 0.028 + 0.9 : 0);
      S.tapped = false; if (text) K.say(text, true);
      yield function () { return S.clock >= until || S.tapped; };
    }
    // ---------------------------------------------------------------- the end of it
    function lastBlow() { var l = run.scars || [], c = l[l.length - 1]; return c && c.n === 6 ? c.blow : null; }
    room.outro = function* (winner) {
      var m, t;
      S.resolving = false; S.input = false; S.rSigil = 'gone'; S.pSigil = 'gone'; shown = null; mind = null; ended = true; E.timeScale = 1; S.noSkip = true; card = null;
      if (AU) AU.heartbeat(0);
      if (winner === 'p') {
        st.kit.reset(); st.kit.face(P); st.kit.face(V); if (V.clip !== 'death' && soul.kind() !== 'G') st.kit.play(V, 'kneel', 0.3);
        if (soul.kind() === 'F') { yield* K.sayWait(K.taunt('end_F1'), 0.6); S.bub = null; }
        if (AU && AU.intensity) AU.intensity(0.1);
        yield 0.5;
        if (S.duel.altar.slain) { run.broke7 = true; A.finish(S.duel, 'S'); G.save(); S.hp.r = 0; S.lag.r = 0; K.hpText(); yield* st.quick(soul.fall('G', true)); yield 0.8; G.duelOver('p'); return; }      // a word kept or broken has killed him: there is no mercy left to choose
        if (S.duel.altar.places && !soul.kind() && (m = (run.scars || []).map(function (c) { return c.blow; })).length === 6) { wideTo = 1; bare = true; st.left = null; st.kit.reset(); yield* st.quick(R.Sixfold7(st, m)); wideTo = 0; bare = false; yield 0.3; }
        m = yield* choose('end', { S: true, G: true, F: true });
        m = A.finish(S.duel, m); G.save();
        if (AU && AU.resolve && !(soul.kind() === 'S' || soul.kind() === 'F')) AU.resolve();
        S.hp.r = 0; S.lag.r = 0; K.hpText();
        if (soul.kind()) { bare = true; yield* st.quick(soul.end(m)); G.duelOver('p'); return; }
        wideTo = 1; bare = true; st.left = null;
        if (st.unmask) st.unmask.blows = (run.scars || []).map(function (c) { return c.blow; }).join('');
        if (st.last7) yield* st.last7(m, run.form7);      // through every place once more (last7.js)
        yield* st.quick(st.end(m));
        t = S.duel.altar.five && S.duel.altar.five !== m ? K.taunt('five_end_' + S.duel.altar.five) : S.duel.altar.trait ? K.taunt('mostly_' + S.duel.altar.trait) : line('end_' + m);
        if (m === 'F' && st.heir) { if (t) K.say(t, true); yield* st.heir(function () { S.bub = null; }); }      // his last words go with you to where he stood; then somebody comes in where you came in
        else yield* last(t, G.meta.memory.wins ? 0.55 : 1.1);
        G.duelOver('p');
      } else {
        if (AU) AU.music(null, 1.2);
        E.buzz(200); if (S.duel.altar.six) six.close();
        if (S.duel.altar.hunt) { yield* hunt7.over(false); G.duelOver('r'); return; }      // the beating was the death
        wideTo = 1; bare = true;                          // the numbers have nothing more to say
        var so = soul.kind(), died = 0;
        if (so && !S.duel.altar.gave) { if (!G.meta.told || typeof G.meta.told !== 'object') G.meta.told = {}; m = 'die' + so + (soul.truthful() ? 'kept' : ''); died = G.meta.told[m] | 0; G.meta.told[m] = died + 1; }      // the long death is for the first time; after that it goes by quicker
        if (died && so === 'G') st.pace = 1.7;
        if (S.duel.altar.gave) yield* soul.gave(); else if (soul.truthful()) yield* soul.kept(); else if (so === 'S' && S.duel.altar.stage === 5 && S.duel.r.hp <= 6) yield* st.quick(R.KarmaScene.finish(st, 'S', V, P, false, { id: 'close', n: 1 }));      // it was that close
        else if (died && so !== 'G' && S.duel.fell !== 'house' && S.duel.fell !== 'shape') yield* st.quick(R.Fall7(st, so, soul.steps(S.duel.altar.stage), died)); else if ((S.duel.fell === 'house' || S.duel.fell === 'shape')) yield 0.5; else if (R.Dies7 && R.Dies7[act()]) yield* st.quick(R.Dies7[act()](st)); else if (lastBlow()) yield* st.quick(R.KarmaScene.finish(st, lastBlow(), V, P, false, R.Karma.mood(run.scars))); else yield* st.quick(st.defeat());      // the last thing you did to him
        t = soul.kind() === 'S' ? null : S.duel.altar.gave ? K.taunt('gave') : soul.truthful() ? K.taunt('kept_end') : line('death_' + S.duel.altar.act); S.dying = 0.001;
        st.pace = 1;
        if (!so && !V.hidden && !P.hidden && V.y === 0 && act() !== 11 && act() !== 12) {      // nobody stands and waits for the dark: he says it over his shoulder, going
          if (t) K.say(t, true); m = V.x < P.x ? -1 : 1; V.flip = m < 0;
          for (died = 0; died < 3; died++) { if (V.x + m * 13 > st.kit.bounds[1] - 20 || V.x + m * 13 < st.kit.bounds[0] + 20) break; st.kit.play(V, 'dash', 0.12, 0, 1); st.kit.go(V, V.x + m * 12, 0.24, st.kit.eIO); yield 0.2; st.kit.play(V, 'idle'); sfx('step', { pitch: 0.7, vol: 0.5 }); yield 0.1; }
          yield* last(null, Math.max(0.3, (t ? String(t).length * 0.028 + 0.7 : 0.6) - died * 0.3));
        } else yield* last(t, died ? 0.6 : 1.2);
        G.duelOver('r');
      }
    };

    // ---------------------------------------------------------------- input
    room.pick = function () { return false; };
    room.skips = function (x, y, k) { if (card && S.input && y >= L.bandY && y < L.bandY + 3 + cardH()) { fold(); sfx('tick'); return true; } if (F.on) { F.tap(x, y, k); return true; } return !!things && !k && things.tap(x, y); };          // his screens: any tap or key moves them on
    room.deny = function (id) { var kind = id ? (R.Boons.byId[id].active || {}).kind : null; return kind === 'honesty' && !soul.kind() && !!(S.slip && S.slip.k) || !!choosing || !!(pick && pick.on()) || !!(press && press.on()) || !!(red && red.on()) || !!(knot && knot.on()) || !!(echo && echo.on()) || !!(heave && heave.on()) || !!(shape && shape.on()) || (kind === 'honesty' && !S.tell); };
    room.tail = function () { return Math.max(14, Math.min(166, Math.round(at(V)))); };
    room.place = function () { return 0; };
    room.bare = function () { return bare; };      // the six are down and nobody stands there yet: he has no health to show
    room.choosing = function () { return (choosing ? choosing.kind : null) || (soul.asking() ? 'word' : null); };

    // ---------------------------------------------------------------- frame
    room.update = function (dt) {
      var i, d = S.duel, k;
      if (soul.wide) wideTo = 1;              // the last picture of the deceitful fight takes the whole screen
      if (wide !== wideTo) wide = wideTo > wide ? Math.min(1, wide + dt * 4) : S.input ? 0 : Math.max(0, wide - dt * 4);
      st.wide = wide > 0 || wideTo > 0;       // (_forge.js: the count of its lies waits off the picture)
      mem += Math.max(-dt * 4, Math.min(dt * 5, memTo - mem));
      st.near = (act() === 4 ? 1 + 0.35 * wide : 1) * (1 + 0.3 * mem);      // the last place is nearly empty: the eye comes closer to the two of you
      lit += dt; if (fiveT > 0) fiveT -= dt; if (brokeT > 0) brokeT -= dt; if (lawT > 0) lawT -= dt; if (habitT > 0) habitT -= dt; if (card) card.t += dt;
      stripT = Math.min(1, stripT + dt * 5); roll *= Math.max(0, 1 - dt * 12); if (Math.abs(roll) < 0.5) roll = 0;
      if (press) press.update(dt); if (red) red.update(dt); if (knot) knot.update(dt); if (echo) echo.update(dt); if (heave) heave.update(dt); if (shape) shape.update(dt);
      soul.update(dt); hunt7.update(dt); pres.update(dt); if (things) things.update(dt);
      if (S.input) for (i in odds) if (odds[i].t > 0) odds[i].t -= dt;
      if (arriving) for (i = 0; i < 6; i++) if (arriving[i]) arriving[i].t += dt;
      if (S.infoLine && S.infoLine.indexOf('LIES ') === 0 && (S.stamp !== null || st.opts.karma && st.opts.karma.lying)) S.infoLine = null;      // the screen knows it by now
      if (F.on) F.update(dt);
      if (st.long && S.tapped && wasLong) st.skip = true;      // only a tap made while it plays: the one that chose the move is no wish to skip what it brings
      if (st.long) S.tapped = false; wasLong = st.long;
      for (i = 0; i < S.floats.length; i++) if (S.floats[i].life > 0 && S.floats[i].a) S.floats[i].x = at(S.floats[i].a);
      bars.fp += (bars.p - bars.fp) * Math.min(1, dt * 6); bars.fr += (bars.r - bars.fr) * Math.min(1, dt * 6);
      if (fly) fly.t += dt; if (choosing) choosing.t += dt;
      if (name) { name.t += dt; if (name.t > 2.4 || S.input && name.t > 0.3) name = null; }
      if (!st.long && st.act === act()) {      // the place gives way as he does
        if (soul.kind()) st.opts.k += Math.max(-dt, Math.min(dt * 0.4, soul.k() - st.opts.k));
        k = 1 - Math.max(0, S.hp.r) / d.r.maxHp; if (!soul.kind() && S.hp.r > 0 && k > st.opts.k) st.opts.k += Math.min(dt * 0.6, k - st.opts.k);
        if (st.act === 2) { boltT -= dt; if (boltT <= 0) { boltN = boltN ? boltN - 1 : 2; boltT = boltN ? 0.08 : 4 + (Math.sin(lit * 13) + 1) * 3; st.opts.flash = boltN & 1 ? 1 : 0.5; if (boltN === 2 && !hold) sfx('thunder', { vol: 0.4 }); } else st.opts.flash = Math.max(0, st.opts.flash - dt * 6); }
      }
      if (!F.frozen) st.update(hold ? dt * st.BREATH : dt);
    };
    function plate(g, text, x, y, col) {
      var w = (R.Font.width(text) >> 1) + 3;
      x = Math.max(w, Math.min(180 - w, x));
      g.fillStyle = hex(1); g.fillRect(x - w, y - 2, w * 2, 10); R.Font.draw(g, text, x, y, col, C2);
    }
    // The wheel, one row: what it halves now, and the blades to come. The ticks stand where each of your moves would
    // turn it to; a finger on a button lights that place.
    function mark(g, x, y, ok) {               // a blow already played: its stance was true (tick) or a lie (cross)
      g.fillStyle = hex(1); g.fillRect(x, y, 11, 9); g.fillStyle = hex(ok ? 28 : 19);
      for (var i = 0; i < 5; i++) { if (ok) g.fillRect(x + 2 + i, y + (i < 2 ? 4 + i : 7 - i), 2, 2); else { g.fillRect(x + 2 + i, y + 2 + i, 2, 1); g.fillRect(x + 6 - i, y + 2 + i, 2, 1); } }
    }
    // Your six endings, on their way from his body to their places at the top
    function arrivals(g) {
      var i, q, u, m;
      g.fillStyle = hex(1); g.fillRect(0, L.arenaY, 180, 14); g.fillStyle = hex(4); g.fillRect(0, L.arenaY + 14, 180, 1);
      R.Font.draw(g, 'YOUR SIX ENDINGS', 176, L.arenaY + 3, 21, RT);
      for (i = 0; i < 6; i++) {
        q = arriving[i]; g.fillStyle = hex(3); g.fillRect(4 + i * 11, L.arenaY + 1, 10, 10); g.fillStyle = hex(2); g.fillRect(5 + i * 11, L.arenaY + 2, 8, 8);
        if (!q) continue;
        u = Math.min(1, q.t / 0.22); u = 1 - (1 - u) * (1 - u); m = q.m;
        if (u === 1 && q.t < 0.34) { g.fillStyle = hex(23); g.fillRect(4 + i * 11, L.arenaY + 1, 10, 10); }
        R.Art.sprite(g, MINI[m], Math.round(q.x + (4 + i * 11 + (m === 'B' ? 1 : 2) - q.x) * u), Math.round(q.y + (L.arenaY + (m === 'B' ? 2 : 3) - q.y) * u));
      }
    }
    function strips(g) {
      var stop = S.input && !reciting && MOVES.some(function (m) { return odds[m] && odds[m].gated; }) ? 'YOUR NEXT HIT IS BLOCKED, ONCE' : S.input && !reciting && MOVES.some(function (m) { return odds[m] && odds[m].hit === 'PAPER'; }) ? 'A WIN ONLY CUTS THE PAPER NOW' : null;      // why the numbers on the buttons are so small
      var q, y = L.arenaY - Math.round((1 - stripT) * 22), i, j, x, m, n, a = S.duel.altar, to = S.press && S.legal[S.press] && wheel ? (wheel.next[S.press] - wheel.i + 6) % 6 : -1;
      if (wheel) {
        g.fillStyle = hex(1); g.fillRect(0, y, 180, 14);
        g.save(); g.beginPath(); g.rect(2, y, 70, 14); g.clip();
        for (j = -2; j < 8; j++) {
          i = (j + 6) % 6; x = 4 + j * 11 + Math.round(roll); m = wheel.spokes[(wheel.i + i) % 6];
          if (x < -10 || (j > 5 && !roll) || j < 0 && !roll) continue;
          g.fillStyle = hex(j === to ? 23 : 3); g.fillRect(x, y + 1, 10, 10); g.fillStyle = hex(2); g.fillRect(x + 1, y + 2, 8, 8);
          R.Art.sprite(g, MINI[m], x + (m === 'B' ? 1 : 2), y + (m === 'B' ? 2 : 3));
        }
        g.restore();
        g.fillStyle = hex(roll ? 23 : 21); g.fillRect(3, y, 12, 1); g.fillRect(3, y + 11, 12, 1); g.fillRect(3, y, 1, 12); g.fillRect(14, y, 1, 12);
        if (wheel.rear && !roll) { g.fillStyle = hex(MCOL[wheel.rear]); g.fillRect(58, y, 12, 1); g.fillRect(58, y, 1, 12); g.fillRect(69, y, 1, 12); }
        for (n in wheel.next) { j = (wheel.next[n] - wheel.i + 6) % 6; g.fillStyle = hex(MCOL[n]); g.fillRect(6 + j * 11, y + 12, 6, 1); }
        if (A.trait(a) && !soul.kind()) soul.lean(g, y);
        if (things) things.hud(g, y);
        y += 14;
      }
      if (soul.kind()) y = soul.strip(g, y);
      if (a.six && sixv) {                     // six of them, each under the blow that ended it. Framed: the one that stands there
        q = sixv; g.fillStyle = hex(1); g.fillRect(0, y, 180, 14);
        for (i = 0; i < 6; i++) {
          x = 4 + i * 13; m = q.blows[i]; n = q.past[i];
          g.fillStyle = hex(n ? 2 : 3); g.fillRect(x, y + 1, 10, 10); if (!n) { g.fillStyle = hex(2); g.fillRect(x + 1, y + 2, 8, 8); }
          if (n) { g.fillStyle = hex(n === 'c' ? 19 : 5); for (j = 0; j < 6; j++) { g.fillRect(x + 2 + j, y + 3 + j, 1, 1); if (n === 'f') g.fillRect(x + 7 - j, y + 3 + j, 1, 1); } continue; }
          R.Art.sprite(g, MINI[m], x + (m === 'B' ? 1 : 2), y + (m === 'B' ? 2 : 3));
          if (i === q.i) { g.fillStyle = hex(21); g.fillRect(x - 1, y, 12, 1); g.fillRect(x - 1, y + 11, 12, 1); g.fillRect(x - 1, y, 1, 12); g.fillRect(x + 10, y, 1, 12); }
        }
        if (q.i < 6 && !(card && card.id === 'six')) R.Font.draw(g, six.look(q.i).name, 176, y + 3, six.look(q.i).rim, RT);
        y += 14;
      }
      var top_ = y;
      m = S.duel.phase * 100 + S.duel.turn; if (!A.five(a)) fiveAt = 0; else if (!fiveAt) fiveAt = m;
      n = habitNow() && S.input; i = !n && waitsNow();      // while you choose there is one line of rule, two at most: what counts this very turn goes first
      j = (n || i || rest_ && rest_.now || law) && m - fiveAt > 1;
      if ((n = A.five(a)) && !(j && n !== 'F') && !(n === 'G' && S.input && !S.legal.G) && !(n !== 'G' && m - fiveAt > 2) && !(n === 'F' && S.input && shown && shown.tell && !shown.two)) {                    // what fight 5 has made of him, for the rest of this stage
        g.fillStyle = hex(fiveT > 0 && Math.floor(S.clock * 8) & 1 ? 23 : R.SceneForge.LIT[n]); g.fillRect(0, y, 180, 10);
        R.Font.draw(g, n === 'F' && S.input && S.noStance ? R.Text.karma.five.F.blind : R.Text.karma.five[n].strip, 90, y + 1, 1, C2); y += 10;
      }
      if (all && !card) {                      // the last part: how many places are still to come, and then that nothing holds it any more
        g.fillStyle = hex(all.due ? 19 : Math.floor(S.clock * 3) & 1 ? 23 : 21); g.fillRect(0, y, 180, 10); R.Font.draw(g, all.due ? R.Text.forge.coming(all.due, a.brink) : R.Text.forge.here, 90, y + 1, 1, C2); y += 10;
      }
      n = habitNow() && S.input;               // one line of rule: his habit while it holds this very turn, else the rule of the place
      m = n ? null : waitsNow();
      if ((stop || law) && (!n && !m || !stop && (a.toll === 0 || a.late)) && !(card && (card.id === 'six' || card.id.indexOf('law_') === 0))) {
        g.fillStyle = hex(1); g.fillRect(0, y, 180, 10); x = a.toll !== null && !reciting ? 98 : 90;
        R.Font.draw(g, stop || law, x, y + 1, stop ? 10 : lawT > 0 ? 23 : a.toll === 0 && Math.floor(S.clock * 3) & 1 ? 19 : lawC, C2);
        if (a.toll !== null && !reciting) for (i = 0; i < A.TUNE.TOLL; i++) { g.fillStyle = hex(i < A.TUNE.TOLL - a.toll ? 19 : 5); g.fillRect(3 + i * 5, y + 3, 4, 4); }
        y += 10;
      }
      if (R.Rule7 && !(card && card.id.indexOf('law_') === 0)) y = R.Rule7.row(g, y, a.ink && st.opts.ink, MINI);
      if (m) {                                 // white: the one thing it kept of you. The dots: how often it has to be beaten another way
        g.fillStyle = hex(10); g.fillRect(0, y, 180, 10);
        R.Font.draw(g, ui('lesson_waits', { move: WORD[m] }), 84, y + 1, 1, C2);
        for (i = 0; i < R.Lesson7.TUNE.LEFT; i++) { g.fillStyle = hex(i < a.lesson.left ? 1 : 8); g.fillRect(168 + i * 6, y + 3, 4, 4); }
        y += 10;
      }
      if (rest_ && !reciting && y < top_ + (rest_.now ? 15 : 5) && !card) {      // what came along out of the last place
        g.fillStyle = hex(2); g.fillRect(0, y, 180, 10); R.Font.draw(g, rest_.text, 90, y + 1, rest_.c, C2); y += 10;
      }
      if (n) {                                 // gold
        g.fillStyle = hex(21); g.fillRect(0, y, 180, 10);
        R.Font.draw(g, ui(habit.wary ? 'habit_wary' : 'habit_' + habit.id.charAt(0), { move: DOES[habit.move] }), 90, y + 1, 1, C2);
                y += 10;
      }
      g.fillStyle = hex(4); g.fillRect(0, y, 180, 1); stripB = Math.max(35, y - L.arenaY);
      return y;
    }

    // What its stance is worth, said on the stance: it may lie, it does lie, or it cannot
    function stance() {
      var w = WORD[shown.tell], h = fixed();
      return soul.kind() ? 'STANCE: ' + w : S.slip.k || h && h !== shown.tell ? 'NOT ' + w : know.bow || S.stamp || h ? w + '!' : w + '?';
    }
    room.wide = function () { return wide; };
    room.draw = function (g) {
      var x, y, i, q, m, top, bob = Math.floor(S.clock * 1.7) & 1;
      if (F.on) { F.draw(g); return; }
      st.draw(g);
      if (st.unmask && st.unmask.on) { st.drawUnmask(g); return; }      // the mask, as large as the screen (last7.js)
      top = ended || wide > 0 || pick && pick.on() || red && red.on() || knot && knot.on() || echo && echo.on() || heave && heave.on() || shape && shape.on() || press && (press.on() || S.duel.over && S.duel.altar.pressed) ? L.arenaY + (knot && knot.asking() || echo && echo.asking() || heave && heave.asking() || shape && shape.asking() ? 32 : red && red.asking() ? 22 : 0) : strips(g);
      if (arriving) arrivals(g);
      x = at(V); y = Math.max(top + 14, st.headY(V) - 14);
      if (S.input && !choosing && S.duel.turn === 1 && !P.hidden && !soul.kind()) plate(g, 'YOU', at(P), Math.max(top + 14, st.headY(P) - 14), 28);      // the bodies change from stage to stage: on the first turn of each, whatever is asked there
      if (S.input && shown && !choosing) {
        if (knot && knot.asking() || echo && echo.asking() || heave && heave.asking() || shape && shape.asking()) {}                             // it says so itself (_knot7.js)
        else if (know.n && !press.asking()) {                          // three blows, sealed together: at the top, where nobody's face is
          q = 62; y = top + 9; g.fillStyle = hex(1); g.fillRect(q - 3, y - 7, 62, 40);      // on black: his swords hang there too
          for (i = 0; i < 3; i++) {
            m = i < know.i ? know.past[i].move : know.tells[i];
            if (i === know.i) { g.fillStyle = hex(21); g.fillRect(q + i * 20 - 1, y - 5, 18, 18); g.fillStyle = hex(1); g.fillRect(q + i * 20, y - 4, 16, 16); }
            R.Art.sigil(g, q + i * 20, y - 4, m ? 'open' : 'sealed', m, 'r');
            if (i < know.i && know.past[i].honest !== null) mark(g, q + i * 20 + 3, y + 13, know.past[i].honest);
          }
          plate(g, know.sure ? 'IT PLAYS ' + WORD[know.sure] : shown.tell ? stance() : 'NO STANCE', q + 28, y + 24, know.sure ? 21 : S.slip.k ? 19 : shown.tell ? MCOL[shown.tell] : 8);
        } else if (shown.tell || !reciting && !S.duel.altar.guess) plate(g, shown.tell ? stance() : (S.duel.altar.hunt ? hunt7.plate() || 'NO STANCE' : soul.kind() === 'S' ? R.Text.karma.fast : 'NO STANCE'), x, y, !shown.tell || S.slip.k ? 19 : MCOL[shown.tell]);
        if (know.bow && shown.tell) plate(g, 'IT BOWS. THIS ONE IS TRUE', 90, top + 4, 28);
        if (S.glass) R.Art.sigil(g, Math.min(162, x + 14), y + 34, 'open', S.glass, 'r');
        if (S.stamp !== null) plate(g, S.stamp ? 'TRUE' : 'FALSE', x, y + 12, S.stamp ? 28 : 19);
      } else if (S.pSigil !== 'gone' && !ended && !S.input) {
        if (S.rSigil !== 'gone' && !V.hidden) R.Art.sigil(g, x - 8, y - 2 + bob, S.rSigil, S.shownR, 'r');
        if (!P.hidden) R.Art.sigil(g, at(P) - 8, Math.max(top + 4, st.headY(P) - 18) + bob, S.pSigil, S.shownP, 'p');
      }
      if (S.input && shown && shown.two && (i = st.twinX()) !== null) plate(g, WORD[shown.two] + '?', i, y + 11, MCOL[shown.two]);
      soul.drawLie(g); hunt7.drawEnd(g);
      if (name && name.t > 0 && !S.input && (name.t < 2 || Math.floor(name.t * 20) & 1)) {
        if (soul.kind() === 'S' || soul.kind() === 'G') { g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 28, 180, name.c ? 48 : 34); }      // the page and the fog are as white as the letters
        if (name.a) R.Font.draw(g, name.a, 90, L.arenaY + 34, 10, CB);
        if (name.c) R.Font.draw(g, name.c, 90, L.arenaY + 62, name.col, C);
        R.Font.draw(g, name.b, 90, L.arenaY + (name.a ? 54 : 40), name.a ? 21 : 10, R.Font.width(name.b, 2) < 172 && !name.a ? CB : C);
      }
    };
    // A new rule stands between the picture and the buttons, where nobody is. It covers the items: a tap on it, or a move, takes it away
    function cardH() { return card.lines.length * 9 + 19; }
    function drawCard(g) {
      var i, y = Math.min(L.bandY + 3, L.btnY - (soul.kind() === 'G' || MOVES.some(function (m) { return odds[m] && odds[m].tag; }) ? 17 : 11) - cardH()) + Math.max(0, 9 - Math.floor(card.t * 60));
      g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY - L.bandY - (soul.kind() === 'G' ? 17 : 11));      // the bars of what it expects stay in sight
      R.UI.panel(g, 12, y, 156, cardH(), 'card'); R.Font.draw(g, card.name, 90, y + 5, 31, C2);
      for (i = 0; i < card.lines.length; i++) R.Font.draw(g, card.lines[i], 90, y + 15 + i * 9, 10, C2);
    }
    // Posture: from the middle outwards, under each health bar (duel.js calls this inside its HUD).
    room.hud = function (g, y) {
      var i, w, c, x, v, n; if (press) press.hud(g, y); if (red) red.hud(g); if (knot) knot.hud(g); if (echo) echo.hud(g); if (heave) heave.hud(g); if (S.duel.altar.hunt) return;
      for (i = 0; i < (bare || soul.kind() === 'G' ? 1 : 2); i++) {
        if (i && S.duel.altar.five && !S.duel.altar.turned && !(S.duel.altar.six && S.duel.altar.five !== 'S')) { g.fillStyle = hex(1); g.fillRect(138, y - 9, 4, 9); g.fillStyle = hex(R.SceneForge.LIT[S.duel.altar.five]); g.fillRect(139, y - 9, 2, 9); }       // where he turns
        x = i ? 104 : 4; v = i ? bars.fr : bars.fp; n = Math.round(35 * Math.min(1, i ? bars.r : bars.p)); w = Math.round(35 * Math.min(1, v)); c = v > 0.99 || (!i && brokeT > 0) ? 23 : v > 0.7 ? (Math.floor(S.clock * 5) & 1 ? 22 : 19) : 21;
        g.fillStyle = hex(1); g.fillRect(x, y, 72, 4); g.fillStyle = hex(4); g.fillRect(x + 1, y + 1, 70, 2);
        if (n > w) { g.fillStyle = hex(23); g.fillRect(x + 36 - n, y, n * 2, 4); }       // what this blow just added
        g.fillStyle = hex(c); g.fillRect(x + 36 - w, y + 1, w * 2, 2); g.fillStyle = hex(9); g.fillRect(x + 35, y, 2, 4);
      }
      for (n = S.duel.phase, i = 0; i < n; i++) { g.fillStyle = hex(i < n - 1 ? 18 : 23); g.fillRect(106 + i * 6, y + 6, 4, 4); }       // only the ones you have seen
    };
    // On and around the three buttons: what each would do here, the hole he left, what he thinks of you.
    // The six endings: one place for each, the ones that are over with the blow they were, the one that comes with a question
    function endings(g) {
      var q = S.duel.altar.play, i, n, x, top = L.arenaY + stripB - 24, y = top + 13, c, t;
      if (!q) return;
      n = q.seq.length;
      g.fillStyle = hex(1); g.fillRect(0, top, 180, 11); R.Font.draw(g, R.Text.forge.recitalAt(reciting), 90, top + 3, reciting.grim ? 19 : 9, C2);
      for (i = 0; i < n; i++) {
        t = i === q.i; x = 90 - n * 9 + i * 18 + 1; c = t ? 21 : 5;
        g.fillStyle = hex(c); g.fillRect(x, y, 16, 14); g.fillStyle = hex(1); g.fillRect(x + 1, y + 1, 14, 12);
        if (i < q.i) R.Art.sprite(g, MINI[q.seq[i].was || q.seq[i].blow], x + 4, y + 3); else R.Font.draw(g, t ? '?' : String(q.seq[i].n), x + 8, y + 3, t ? (Math.floor(S.clock * 3) & 1 ? 23 : 21) : 6, C2);
      }
    }
    room.over = function (g) {
      var i, m, x, a = S.duel.altar, t, w, h, y = L.btnY, o;
      pres.over(g); if (choosing) { drawChoice(g); return; } if (pick && pick.asking()) { pick.over(g); return; }
      if (reciting && !wideTo) endings(g); if (press) press.over(g); if (red) red.over(g); if (knot) knot.over(g); if (echo) echo.over(g);
      if (shape && shape.on()) { shape.over(g); return; }                        // nor here: they say where
      if (heave && heave.on()) { heave.over(g); return; }                        // its three buttons say how much, and nothing else
      if (soul.kind()) soul.over(g);
      if (S.input && mind) for (i = 0; i < 3; i++) {
        m = MOVES[i]; if (!S.legal[m]) continue;
        if (mind[m] >= mind.S && mind[m] >= mind.G && mind[m] >= mind.F) eye(g, BX[m] + 24, y - 13);
      }
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; x = BX[m];
        if (torn === m) hole(g, x, y, m);
        else if (S.input && S.legal[m] && !soul.asking() && (o = odds[m])) { readout(g, x, y, o, a.burn === m, S.press === m); blades(g, x, y + (S.press === m ? 1 : 0), m); if (R.Rule7) R.Rule7.button(g, x, y + (S.press === m ? 1 : 0), m, a); }
      }
      if (fly) {
        t = Math.min(1, fly.t / fly.dur); if (fly.back) t = 1 - t; t = t * t; x = BX[fly.m] + (at(V) - 28 - BX[fly.m]) * t; h = y + (st.headY(V) - 10 - y) * t - Math.sin(t * Math.PI) * 26;
        g.save(); g.translate(Math.round(x + 28), Math.round(h + 20)); g.scale(1 - t * 0.6, 1 - t * 0.6); g.rotate(t * 0.9);
        g.fillStyle = hex(1); g.fillRect(-29, -21, 58, 42); g.fillStyle = hex(MCOL[fly.m]); g.fillRect(-28, -20, 56, 40); g.fillStyle = hex(3); g.fillRect(-26, -18, 52, 36); R.Font.draw(g, WORD[fly.m], 0, -3, 10, C2); g.restore();
      }
      if (things && !choosing) things.draw(g);
      if (card && S.input) drawCard(g);
    };
    // Foot of a button: what it hits for if it wins, what you lose if it does not. Over its top edge: why that is unusual.
    function readout(g, x, y, o, burn, press) {
      var h = L.btnH, i, k, w, f = Math.floor(S.clock * 12), pop = o.t > 0, by = y + h - 12, tag = o.tag || (burn ? 'FIRE +' + R.Altar.TUNE.BURN : null), col = o.tag ? o.col : 22;
      if (burn) {                              // it is on fire
        for (i = 0; i < 14; i++) { k = 3 + ((i * 7 + f) % 6); g.fillStyle = hex(20); g.fillRect(x + i * 4, y - k, 3, k); g.fillStyle = hex(22); g.fillRect(x + i * 4 + 1, y - (k >> 1), 1, k >> 1); }
        g.fillStyle = hex(f & 2 ? 22 : 20); g.fillRect(x, y, 56, 2); g.fillRect(x, y + h - 2, 56, 2); g.fillRect(x, y, 2, h); g.fillRect(x + 54, y, 2, h);
      }
      g.fillStyle = hex(1); g.fillRect(x + 4, by, 48, 9);
      R.Font.draw(g, o.hit, x + 6, by + 1 - (pop ? 1 : 0), pop ? 23 : burn ? 22 : o.c);
      if (o.dead) skull(g, x + 43, by + 1, Math.floor(S.clock * 4) & 1 ? 23 : 19); else R.Font.draw(g, o.risk, x + 51, by + 1, o.risk === SAFE ? 28 : 19, RT);
      if (tag) {                             // in the last stage just under the eye
        w = (R.Font.width(tag) >> 1) + (o.skull ? 8 : 3); k = y - (mind ? 3 : 5) - (pop ? 2 : 0) + (press ? 1 : 0); i = o.hot && f & 4;
        g.fillStyle = hex(i ? 19 : col); g.fillRect(x + 27 - w, k, w * 2 + 1, 10); g.fillStyle = hex(1); g.fillRect(x + 28 - w, k + 1, w * 2 - 1, 8);
        R.Font.draw(g, tag, x + (o.skull ? 23 : 28), k + 1, i ? 19 : col, C2); if (o.skull) skull(g, x + 41, k + 1, 19);
      }
    }
    // The six blades of the last stage: on the button whose hit yours will strike along with, and on the one that his would beat.
    function blades(g, x, y, m) {
      var b = A.blades(S.duel), i, n; if (!b) return;
      if ((n = b.p[m])) { blade(g, x + 4, y + 4, 21); if (n > 1) tally(x + 9, n, 21); }
      if ((n = b.r[BEATS_BY[m]])) { blade(g, x + 49, y + 15, 19); if (n > 1) tally(x + 43, n, 19); }
      function tally(x, n, c) { i = y + (c === 21 ? 6 : 18); g.fillStyle = hex(1); g.fillRect(x - 1, i - 1, 7, 9); R.Font.draw(g, String(n), x, i, c); }
    }
    function blade(g, x, y, c) { g.fillStyle = hex(1); g.fillRect(x - 1, y - 1, 5, 14); g.fillStyle = hex(23); g.fillRect(x + 1, y, 1, 8); g.fillStyle = hex(c); g.fillRect(x, y + 8, 3, 1); g.fillRect(x + 1, y + 9, 1, 3); }
    function skull(g, x, y, c) {
      g.fillStyle = hex(c); g.fillRect(x + 1, y, 5, 5); g.fillRect(x, y + 1, 7, 3); g.fillRect(x + 1, y + 5, 1, 2); g.fillRect(x + 3, y + 5, 1, 2); g.fillRect(x + 5, y + 5, 1, 2);
      g.fillStyle = hex(1); g.fillRect(x + 1, y + 2, 2, 1); g.fillRect(x + 4, y + 2, 2, 1);
    }
    function eye(g, x, y) {
      g.fillStyle = hex(1); g.fillRect(x, y, 9, 9); g.fillStyle = hex(23); g.fillRect(x + 2, y + 2, 5, 5); g.fillRect(x + 1, y + 3, 7, 3); g.fillStyle = hex(19); g.fillRect(x + 3 + (Math.floor(S.clock * 0.8) & 1), y + 3, 2, 3);
    }
    function hole(g, x, y, m) {
      var i, h = L.btnH;
      g.fillStyle = hex(1); g.fillRect(x - 1, y - 1, 58, h + 2);
      g.fillStyle = hex(3); for (i = 0; i < 14; i++) { g.fillRect(x + i * 4, y - 1, 3, 1 + (i * 5) % 4); g.fillRect(x + i * 4, y + h - (i * 3) % 4, 3, 1 + (i * 3) % 4); }
      g.fillStyle = hex(5); g.fillRect(x + 12, y, 1, 9 + (Math.floor(S.clock * 2) & 1)); g.fillRect(x + 41, y, 1, 14 - (Math.floor(S.clock * 1.5) & 1));
      if (!fly) { R.Font.draw(g, 'TAKEN', x + 28, y + (h >> 1) - 12, 19, C2); R.Font.draw(g, 'WIN OR', x + 28, y + (h >> 1) + 2, 9, C2); R.Font.draw(g, 'CLASH', x + 28, y + (h >> 1) + 11, 9, C2); }
    }
    function drawChoice(g) {
      var i, k, m, y = L.bandY, end = choosing.kind === 'end', open, l, j, d = S.duel, T = A.TUNE, c;
      g.fillStyle = hex(1); g.fillRect(0, y + 1, 180, L.btnY - y - 1);
      R.Font.draw(g, end ? 'HOW DOES IT END?' : ui('choose'), 90, y + 3, Math.floor(S.clock * 2) & 1 ? 23 : 21, C);
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; open = choosing.open[m]; c = BX[m] + 28; j = 0;      // all three at once: a first look has to find every answer
        if (i) { g.fillStyle = hex(5); g.fillRect(BX[m] - 2, y + 17, 1, 36); }
        if (end) { l = (soul.labels() || CHOICE.end)[m]; R.Font.draw(g, l[0], c, y + 22 + j, MCOL[m], C2); R.Font.draw(g, l[1], c, y + 32 + j, MCOL[m], C2); continue; }
        if (!open) { R.Font.draw(g, 'TAKEN HERE', c, y + 24, 6, C2); R.Font.draw(g, 'LAST RUN', c, y + 34, 6, C2); continue; }
        R.Font.draw(g, CHOICE[m], c, y + 14 + j, MCOL[m], C2);
        l = m === 'S' ? ['NEXT FORM', '\u2665-' + T.CUT_HP] : m === 'F' ? ['ITS BAR ' + T.CUT_POISE] : [];
        if (m === 'G') { l.push('YOU \u2665' + choosing.gift.to); if (choosing.gift.block) l.push('ITS HIT -' + choosing.gift.block); if (d.altar.poise.p) l.push('BAR 0'); }
        if (m !== 'G') l.push('YOU \u2665' + choosing.gift.stay);
        for (k = 0; k < l.length; k++) R.Font.draw(g, l[k], c, y + 24 + k * 9 + j, m === 'G' ? 28 : 21, C2);
      }
    }
    // True while the whole screen is his: duel.js draws no HUD then.
    room.takes = function () { return F.on && F.full; };
    return room;
  }

  R.AltarScene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
