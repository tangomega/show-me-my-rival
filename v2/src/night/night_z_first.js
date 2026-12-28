// SHOW ME MY RIVAL 2.0 - his file while the game is still new (first.rule.js): the same paper with three things on it. What your deed made of him, what he does, what is dangerous in this room. How the room is won is a card with a picture, in the room itself (night_ui_shows.js).
// o.brief: draw it so (R.NightGame.journal). o.more: a touch on the paper turns to the whole file. The scene is still 'njournal' (night_journal.js).
(function (R) {
  'use strict';
  var J = R.Journal, P = R.Profile, S = R.Soot, M = Math, full = J.draw, sc = R.Scenes.njournal, enter = sc.enter, up = sc.up;
  var DUE = { break: 'BECAUSE YOU BROKE HIM', letup: 'BECAUSE YOU LET HIM UP', betray: 'BECAUSE YOU BETRAYED HIM' };
  // his lines in whole sentences, where a deed can move them: [mildest .. worst] as in profile.rule.js. Only while the lies are played as night_read.rule.js has them
  var SAYS = { agg: ['HIS FIRST HIT OF A ROUND IS SOFTER.', null, 'HIS FIRST HIT OF A ROUND IS HARDER.', 'HIS FIRST TWO HITS OF A ROUND ARE HARDER.'], mor: ['WHILE YOU ARE LOSING, HE HITS HARDER.', 'WHEN YOU ARE UNDER HALF, HE HITS HARDER.', null, 'WHEN YOU ARE UNDER HALF, HE HITS SOFTER.', 'WHILE YOU ARE LOSING, HE HITS SOFTER.'] };
  // the same where he is read from his body (night_watch_text.js has the short words of these lines)
  var WATCHED = { agg: ['HE RARELY THROWS TWO BLOWS IN A ROW.', null, 'HE THROWS A SECOND BLOW AT ONCE MORE OFTEN.', 'HE OFTEN THROWS A SECOND BLOW AT ONCE.'], com: ['HURT TO HALF, HE GETS NO QUICKER.', null, 'HURT TO HALF, HE GETS MUCH QUICKER.'], ada: ['HE IS SLOW TO LEARN HOW YOU WATCH.', null, 'HE IS QUICK TO LEARN HOW YOU WATCH.'], mem: ['HE FORGETS HOW YOU WATCHED.', 'HE KEEPS HALF OF WHAT HE LEARNED.', 'HE KEEPS ALL THAT HE LEARNED.'] };
  function says(k, v) { var q = R.NightWatch.on && WATCHED[k] || SAYS[k]; return P.LIES && q ? q[v - P.RANGE[k][0]] : P.word(k, v)[1] + '.'; }
  // What the last deed changed, in one sentence each: what it bought first, then the line of his that moved most
  function due(o) {
    var l = (o.said || []).filter(function (s) { return /^YOU (BROKE|LET|BETRAYED)/.test(s); }).map(function (s) { return s.replace(/^[^:]*: */, ''); }).slice(0, 1), k = P.ORDER.filter(function (q) { return q !== 'lie' && o.was[q] !== undefined && o.was[q] !== o.m[q]; })[0];
    k = k && !P.idle(k, o.m[k]) && says(k, o.m[k]); if (k) l.push(k); return l;
  }
  function does(o) {
    var T = R.NightReadShow, q = (o.habits || []).slice(0, 2).map(function (h) { return h.lies === undefined ? R.NightUI.HE[h.sit] + ': ' + R.NightUI.NAME[h.k] + '.' : T.WHEN[h.sit] + (h.lies ? ' HE LIES.' : ' HE MEANS IT.'); });
    return q.length ? q : null;
  }
  // where he is read from his body: how he answers the way you watch, once he does
  function eyes(o) { return o.eyes && /^YOU/.test(o.eyes[0]) ? o.eyes.map(function (s) { return s + '.'; }) : null; }
  function here(o) { return (o.said || []).filter(function (s) { return !/^YOU (BROKE|LET|BETRAYED)/.test(s); }); }
  function brief(g, o, t, end) {
    var E = R.Engine, T = R.NightUI.T, top = 2 + (E.safe.top || 0), y = top, C = P.him(o.m, o.tale, o.was || {}), red = S.HUES[1][3], h;
    function part(head, l, c) { if (!l || !l.length) return; R.D.rect(g, 8, y, 164, 1, S.GREY); y += 6; T(g, head, 8, y, S.DEEP); y += 13; l.forEach(function (s) { R.Font.wrap(s, 162).forEach(function (r) { T(g, r, 8, y, c || S.INK); y += 11; }); y += 3; }); y += 5; }
    R.D.rect(g, 0, 0, 180, E.H, S.INK); S.paper(g, 1, top, 178, end - top, 91, { deep: 4 }); S.big(g, 'THE RIVAL', 8, y + 7, 15, S.INK, { dry: 0 }); y += 30;
    if (C.id !== 'unclassified') { S.stroke(g, 2, y - 1, 176, 17, 1, 3, 35, false, true); S.big(g, C.word, 8, y + 2, 11, S.WHITE, { dry: 0 }); y += 22; }
    part(DUE[o.due] || 'WHAT CHANGED', due(o), red); if (o.eyes) part('HE HAS WATCHED YOU TOO', eyes(o)); else part('WHAT YOU KNOW OF HIM', does(o)); part('THIS ROOM', here(o));
    h = M.min(116, end - y - 32); if (h > 40) J.mask(g, 90, end - 20 - h / 2, h, o.tale); if (o.more) T(g, 'TOUCH THE PAPER: ALL OF IT', 90, end - 12, S.DEEP, 'center');
  }
  J.draw = function (g, o, t, end) { if (o.brief && !o.self && !o.notes && !o.apex) brief(g, o, t, end); else full(g, o, t, end); };
  sc.enter = function (o) { enter.call(sc, o); if (o.brief && !o.more && !o.apex) { var b = sc.b[sc.b.length - 1]; sc.b = [{ id: 'go', s: b.s, x: 3, y: b.y, w: 174, h: b.h }]; } };
  sc.up = function (x, y) { if (sc.o.brief && !sc.o.more && !sc.o.apex && y < sc.b[0].y - 4) { sc.p = null; return; } up.call(sc, x, y); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
