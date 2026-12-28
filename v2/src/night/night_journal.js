// SHOW ME MY RIVAL 2.0 - your journal on the Rival: one page a room (scene 'njournal'; also over a fight, from the menu in the corner). R.Journal.draw(g, o, t, bottom)
// A list of what he is, written in by hand: a value that has changed is struck out and the new one stands beside it, ringed. Under it what he was seen doing, and every blow he has thrown tonight.
// ONLY WHAT IS SO: each line about him is a setting of profile.rule.js, each line about you a count of what you did (profile_class.rule.js). Nothing here says what he will throw next.
//   o: { m: his profile in here, was: { line: its old value } what is new since the last page, why: { line: [cause] }, here: the line this room has changed, room, step, night, tale: [{ room, b: ['SGp', ..] his blow, yours, who landed, deed }], habits: R.Night.known(), mine: your habits as counts, dropped, hp, has: [things], self: true for the page about you }
(function (R) {
  'use strict';
  var J = R.Journal = {}, S = R.Soot, M = Math, P = R.Profile, KS = ['S', 'G', 'F'], NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, E, T;
  var RED = 0; function red() { return S.HUES[1][3]; }
  function wob(s, i) { var h = 7, k; for (k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) & 1023; return ((h >> i) & 3) - 1 >> 1; }
  // words by hand: every word sits a little higher or lower than the line
  function pen(g, s, x, y, c, right) { var q = s.split(' '), i, w = R.Font.width(s); if (right) x -= w; for (i = 0; i < q.length; i++) { T(g, q[i], x, y + wob(q[i] + i, 1), c); x += R.Font.width(q[i] + ' '); } return w; }
  function strike(g, x, y, w, c) { var i; for (i = 0; i < w; i++) R.D.rect(g, x + i, y + 3 - M.round(i / w * 2) + (R.Grit.h(i >> 2, x, 5) > 0.6 ? 1 : 0), 1, 1, c); }
  function ring(g, x, y, w, h, c) { var a, n = 90; for (a = 0; a < n; a++) { var u = a / n * M.PI * 2.16 - 0.5, k = 1 + a / n * 0.06; R.D.rect(g, M.round(x + w / 2 + M.cos(u) * (w / 2 + 3) * k), M.round(y + h / 2 + M.sin(u) * (h / 2 + 2) * k), 1, 1, c); } }
  J.pen = pen; J.strike = strike; J.ring = ring;
  function rname(id) { return !id ? 'OUTSIDE' : id === 'outer' ? 'GATE' : id === 'gate' ? 'THE LAST DOOR' : (R.Path.ROOMS[id] || { name: id.toUpperCase() }).name.replace(/^THE /, ''); }
  var CAUSE = { break: 'YOU BROKE HIM', letup: 'YOU LET HIM UP', betray: 'YOU BETRAYED HIM', drops: 'YOU BEAT 3 HABITS', opens: 'ALIKE OPENINGS', time: '' };
  J.sum = function (tale) { var c = { S: 0, G: 0, F: 0, n: 0, to: { S: 0, G: 0, F: 0 }, of: { S: 0, G: 0, F: 0 } }; tale.forEach(function (q) { q.b.forEach(function (b) { c[b[0]]++; c.n++; c.of[b[1]]++; if (b[2] === 'p') c.to[b[1]]++; }); }); return c; };
  // the same blows from the other side: yours first, and red is what landed on him
  function turn(q) { return { room: q.room, step: q.step, deed: q.deed, fell: q.fell, b: q.b.map(function (x) { return x[1] + x[0] + (x[2] === 'p' ? 'r' : 'p'); }) }; }
  // o.apex: the seventh fight has a page of its own (apex.js). o.crown: he is beaten, and his last word goes to you. o.notes: every line says what it does
  J.draw = function (g, o, t, end) {
    if (!E) J.boot(); if (o.apex && !o.self) { R.Apex.draw(g, o, t, end); return; }
    // as much as this screen holds: 1 and 2 fewer new lines, 2 without the dropped habits, 3 closer lines
    var key = [o.self, o.notes, end].join(), c = J.pad || (J.pad = document.createElement('canvas').getContext('2d')), n; if (o.key !== key) { o.key = key; for (n = 0; n < 4; n++) { o.tight = n; sheet(c, o, 99, end); if (J.over <= 0) break; } o.tight = Math.min(3, n); }
    sheet(g, o, t, end);
  };
  function sheet(g, o, t, end) {
    var you = !!o.self, top = 2 + (E.safe.top || 0), y = top, f = you ? P.file(o.tale) : null, m = you ? f.m : o.m, was = you ? {} : o.was || {}, C = you ? P.you(o.tale) : P.him(o.m, o.tale, was), news = you ? {} : o.news || {}, why = o.why || {}, RD = red(), ln = o.tight > 2 ? 8 : o.tight ? 9 : 10, full = o.notes, c, w, i, n, q, last, l;
    function rule(s) { R.D.rect(g, 8, y, 164, 1, S.GREY); y += 4; if (s) { T(g, s, 8, y, S.GREY); y += ln + 1; } }
    function para(s, x, c, max) { R.Font.wrap(s, 170 - x).forEach(function (r) { T(g, r, x, y, c); y += ln; }); }
    function known(k) { return you ? m[k] !== null : !o.knows || o.knows[k]; }
    // a value that a deed has just changed, and what it was
    function old(k) { return !you && was[k] !== undefined && was[k] !== m[k] && !news[k]; }
    R.D.rect(g, 0, 0, 180, E.H, S.INK); S.paper(g, 1, top, 178, end - top, 91, { deep: 4 });
    // head: who, and the class that was given to him, with what it rests on
    S.big(g, you ? 'YOU' : 'THE RIVAL', 8, y + 6, 13, S.INK, { dry: 0 }); T(g, you ? 'SUBJECT B' : 'SUBJECT A', 172, y + 6, S.DEEP, 'right'); T(g, 'NIGHT ' + o.night + ', ROOM ' + o.step, 172, y + 15, S.DEEP, 'right'); y += 25;
    n = C.id === 'unclassified' ? 0 : 1; S.stroke(g, 2, y - 1, 176, 17, n, n ? 3 : 0, 35, false, true);
    if (o.crown) { w = R.Font.width(C.word); T(g, C.word, 8, y + 4, S.WHITE); R.D.rect(g, 6, y + 7, M.round((w + 4) * M.max(0, M.min(1, (t - 0.8) / 0.4))), 1, S.WHITE); if (t > 1.6) S.big(g, o.crown, 171, y + 2, S.fit(o.crown, 11, 154 - w), S.WHITE, { align: 'right', dry: 0 }); }
    else { S.big(g, C.word, 8, y + 2, 11, S.WHITE, { dry: 0 }); if (n && C.trend !== 'STABLE') T(g, C.trend === 'ESCALATING' ? 'WORSE' : 'MILDER', 171, y + 4, S.WHITE, 'right'); } y += 19;
    para(C.basis + '.', 8, S.INK); y += 2;
    if (full) { list(); return; }
    last = o.tale.filter(function (q) { return q.deed || q.fell; }).slice(-1)[0]; if (you) entry(8, 158);
    // what he will do, in the order in which he asks himself: the first line that fits is the one he follows
    if (you) {
      q = o.mine || []; rule(R.NightWatch.on ? 'WHEN YOU ANSWERED HIM' : P.LIES ? 'YOU AGAINST HIS LIES' : 'YOUR OWN HABITS'); if (P.LIES) q = R.NightWatch.on ? R.NightWatchText.when(o.tale).map(function (c) { return [c[0] + ': ' + c[1], 'RIGHT ' + c[2]]; }) : calls(); q.forEach(P.LIES ? function (c) { T(g, c[0], 8, y, S.INK); T(g, c[1], 170, y, S.DEEP, 'right'); y += ln + 1; } : function (h) { habit(h.sit, h.k, h.n + ' OF ' + h.of, S.DEEP); }); if (!q.length) { T(g, 'NOTHING YET', 8, y, S.INK); y += ln + 1; } y += 1;
      rule('COUNTED'); P.ORDER.forEach(function (k) { if (!known(k) || k === 'lie' && !m.lie) return; q = P.word(k, m[k])[0]; T(g, P.NAMES[k], 8, y, S.DEEP); T(g, q, 170, y, S.INK, 'right'); y += ln; if (f.does[k]) { T(g, f.does[k], 12, y, S.INK); y += ln + 1; } }); T(g, 'FALLS INSIDE', 8, y, S.DEEP); T(g, f.falls ? String(f.falls) : 'NONE', 170, y, S.INK, 'right'); y += ln + 2;
      J.over = y - end + 18; if (end - 17 - y > 26) blows(end - 17); T(g, 'TOUCH THE PAPER: ALL YOUR BLOWS', 90, end - 14, S.DEEP, 'center'); return;
    }
    if (o.eyes) { rule('HOW HE ANSWERS YOUR EYE'); o.eyes.forEach(function (s) { T(g, s, 8, y + 1, S.INK); y += ln + 1; }); y += 1; } else if (o.signs) { rule('WHEN HE LIES'); (o.habits || []).forEach(function (h) { T(g, R.NightReadShow.WHEN[h.sit] + ':', 8, y + 1, S.INK); T(g, h.lies ? 'HE LIES' : 'HE MEANS IT', 170, y + 1, h.lies ? RD : S.INK, 'right'); y += 11; }); if (!(o.habits || []).length) { T(g, 'NOT KNOWN YET. WATCH HIM', 8, y + 1, S.DEEP); y += ln + 2; } if (known('mem') && m.mem > 0 && o.step > 1 && !(o.here && o.here[0] === 'mem')) { T(g, P.word('mem', m.mem)[1], 8, y + 1, S.INK); y += ln + 2; }
      R.NightReadShow.signs(o.signs).forEach(function (c) { T(g, c[0], 8, y + 1, S.INK); T(g, c[1], 170, y + 1, c[1] === 'A LIE' ? RD : S.INK, 'right'); y += 11; }); } else {
     q = (o.habits || []).slice().sort(function (a, b) { return 'hurt hit open low'.indexOf(a.sit) - 'hurt hit open low'.indexOf(b.sit); }); n = M.max(0, (o.all || 0) - q.length); l = (o.dropped || []).filter(function (d) { return !q.some(function (h) { return h.sit === d[0] && h.k === d[1]; }); }).slice(o.tight > 1 ? 9e9 : -1);
    rule(m.lie && q.length ? 'HE WILL. OR A LIE, 2 IN 3' : q.length > 1 ? 'HE WILL. FIRST THAT FITS' : q.length || o.expects ? 'HE WILL' : 'HIS HABITS'); if (o.expects) { T(g, 'NEW HAND: BEATS YOUR', 8, y + 1, S.INK); S.sign(g, o.expects, 119, y - 2, 12, S.INK); T(g, NAME[o.expects], 133, y + 1, S.INK); y += 12; }
    q.forEach(function (h) { habit(h.sit, h.k, (o.beaten || []).indexOf(h.sit) >= 0 ? 'BLUFF?' : '', RD); });
    if (!q.length) { T(g, 'NOT KNOWN YET. WATCH HIM', 8, y + 1, S.DEEP); y += ln + 2; }
    if (!o.signs && !o.expects && !o.dumb && known('mem') && m.mem > 0) { T(g, P.word('mem', m.mem)[1], 8, y + 1, S.INK); y += ln + 2; }
    l.forEach(function (d) { c = R.NightUI.HE[d[0]] + ': ' + NAME[d[1]]; w = R.Font.width(c); T(g, c, 8, y, S.GREY); strike(g, 7, y, w + 2, RD); T(g, 'DROPPED', 170, y, RD, 'right'); y += ln; }); }
    y += 1;
    // what your last deed made of him. Lines seen for the first time stand on the whole list
    q = P.ORDER.filter(function (k) { return k === 'lie' ? m.lie && old(k) : old(k); }); if (was.hurt !== undefined && o.fresh) q.unshift('hurt'); n = q.length; q = q.slice(0, o.tight > 1 ? 1 : 2);
    if (q.length) { c = q.map(function (k) { return CAUSE[why[k]]; }).filter(Boolean)[0]; rule(c ? 'BECAUSE ' + c : 'WHAT CHANGED'); q.forEach(function (k) {
      var z = k === 'hurt' ? [P.HURT[o.fresh], 'HIS ' + NAME[o.fresh] + 'S HIT 1 SOFTER'] : P.word(k, m[k]), b = k !== 'hurt' && k !== 'lie' && old(k) ? P.word(k, was[k])[0] : null; T(g, z[1], 8, y, S.INK); y += ln; T(g, P.NAMES[k], 12, y, S.DEEP); w = R.Font.width(z[0]); if (t > 0.6) { T(g, z[0], 168, y, RD, 'right'); if (b) ring(g, 168 - w, y - 1, w, 8, RD); } y += ln + 3;
    }); }
    // what holds in here and nowhere else: his health, what he holds, his state of mind, the danger, what you paid for
    if (o.room) {
      rule('ONLY IN THIS ROOM'); if (o.hp || o.has && o.has.length) { T(g, (o.hp ? 'HEALTH ' + o.hp : '') + (o.has && o.has.length ? (o.hp ? ', ' : '') + 'HOLDS' : ''), 8, y, S.INK); (o.has || []).slice(0, 4).forEach(function (t, j) { R.NightThing(g, t, 96 + j * 14, y - 2, S.INK, S.WHITE); }); y += ln + 2; }
      if (o.here && !(o.signs && o.step < 2 && o.here[0] === 'mem')) para(P.word(o.here[0], o.here[1])[1] + '.', 8, RD); (o.said || []).forEach(function (s) { y += 1; para(s, 8, S.INK); }); y += 1;
    }
    J.over = y - end + 18; i = end - 17; if (i - y > 34) portrait(i); T(g, 'TOUCH THE PAPER: THE WHOLE LIST', 90, end - 14, S.DEEP, 'center');

    function habit(s, k, w, c) { T(g, R.NightUI.HE[s] + ':', 8, y + 1, S.INK); S.sign(g, k, 82, y - 2, 12, S.INK); T(g, NAME[k], 97, y + 1, S.INK); T(g, w, 170, y + 1, c, 'right'); y += 12; }
    // the newest entry, in red: what was seen in the room before this one. It is written while you look
    function entry(x, w) {
      if (!last) return 0; var q = (last.room === 'outer' ? '' : 'ROOM ' + last.step + ', ' + rname(last.room) + '. ') + (you ? R.Field.mine(last) : R.Field.line(last)), l = R.Font.wrap(q, w), n = M.floor((t - 0.3) * 45), i = y, c = R.Field.count(you ? turn(last) : last, you);
      l.forEach(function (s) { if (n > 0) pen(g, s.slice(0, n), x + 3, y, RD); n -= s.length; y += ln; }); if (c) R.Font.wrap(c, w).forEach(function (s) { if (n > 0) T(g, s, x + 3, y, S.DEEP); y += ln; }); R.D.rect(g, x - 3, i - 1, 2, y - i, RD); y += 2;
    }
    // how you answered the blows he showed
    function calls() { var c = { b: [0, 0], d: [0, 0], c: [0, 0] }, k; o.tale.forEach(function (q) { if (q.call) for (k in c) { c[k][0] += q.call[k][0]; c[k][1] += q.call[k][1]; } }); return [['b', 'BELIEVED HIM'], ['d', 'DOUBTED HIM'], ['c', 'BRACED']].filter(function (q) { return c[q[0]][0]; }).map(function (q) { var n = c[q[0]]; return [q[1] + ': ' + n[0], q[0] === 'c' ? '' : 'RIGHT ' + n[1]]; }); }
    // his mask, and beside it the newest entry and what each mark stands for
    function portrait(i) {
      var h = M.min(110, i - y - 6), a = i - h / 2 - 3, x = 172 - M.round(h * 0.42), q = [], n = { break: 0, betray: 0, letup: 0 }, w = x - M.round(h * 0.45) - 14, z; o.tale.forEach(function (r) { if (r.deed) n[r.deed]++; }); mask(g, x, a, h, o.tale);
      if (n.break) q.push(['BROKEN: ' + n.break, S.HUES[1][3]]); if (n.betray) q.push(['BETRAYED: ' + n.betray, S.HUES[3][3]]); if (n.letup) q.push(['LET UP: ' + n.letup, S.HUES[2][2]]); if (!last) q = [['ONE MASK.', S.INK], ['NEVER SEEN', S.INK], ['WITHOUT IT.', S.INK]];
      if (last && w > 60) { c = R.Font.wrap('ROOM 1, ' + rname(last.room) + '. ' + R.Field.line(last), w).length + R.Font.wrap(R.Field.count(last), w).length; if (y + 4 + (c + q.length) * ln < i - 2) { y += 4; entry(8, w); } }
      z = i - 4 - q.length * ln; if (!last) z = M.round(a - q.length * ln / 2); q.forEach(function (s, j) { T(g, s[0], 8, z + j * ln, s[1]); });
    }
    function short(s) { return s.length > 9 ? s.split(' ')[0].slice(0, 9) : s; }
    function blows(i) {
      var z, q = (you ? o.tale.map(turn) : o.tale).filter(function (q) { return q.b.length; }); if (!q.length || i - y < 26) return;
      rule(you ? 'YOUR BLOWS. RED LANDED' : 'HIS BLOWS. RED LANDED'); z = M.floor((i - y) / 10); if (z > 0) q.slice(-z).forEach(function (r) { T(g, short(rname(r.room)), 8, y + 1, S.DEEP); r.b.slice(-13).forEach(function (s, j) { S.sign(g, s[0], 60 + j * 8, y, 8, s[2] === 'r' ? RD : S.GREY); }); y += 10; });
    }
    // the other side of the paper: every line, what it does, and what was counted of it
    function list() {
      function only(k) { T(g, 'BUT IN THIS ROOM:', 12, y, RD); y += ln; T(g, P.word(k, o.here[1])[1], 12, y, RD); y += ln; }
      var ev = you ? {} : P.seen(o.tale); y += 1; if (!you) P.ORDER.concat('hurt').forEach(function (k) {
        if (k === 'lie' && !m.lie || k === 'hurt') return; R.D.rect(g, 8, y - 2, 164, 1, S.HUES[0][5]); T(g, P.NAMES[k], 8, y, S.DEEP); if (!known(k)) { T(g, 'NOT SEEN YET', 170, y, S.GREY, 'right'); y += ln; if (o.here && o.here[0] === k) { only(k); } y += 3; return; } q = P.word(k, m[k]); T(g, q[0], 170, y, old(k) || news[k] ? RD : S.INK, 'right'); y += ln; if (k !== 'agg' || !ev[k]) { T(g, q[1], 12, y, S.INK); y += ln; } if (o.here && o.here[0] === k) only(k); if (ev[k] && (o.tight < 2 || k === 'agg')) { T(g, ev[k], 12, y, S.GREY); y += ln; } y += 3; });
      if (!you && last && y < end - 70) { y += 1; entry(8, 158); }
      if (!you) { q = KS.filter(function (k) { return m.hurt[k]; }); R.D.rect(g, 8, y - 2, 164, 1, S.HUES[0][5]); if (!q.length) { T(g, P.NAMES.hurt, 8, y, S.DEEP); T(g, 'UNMARKED', 170, y, S.INK, 'right'); y += ln + 2; } q.forEach(function (k) { T(g, P.NAMES.hurt + ', ' + short(rname(m.hurt[k])), 8, y, S.DEEP); T(g, P.HURT[k], 170, y, S.INK, 'right'); y += ln; T(g, 'HIS ' + NAME[k] + 'S HIT 1 SOFTER', 12, y, S.INK); y += ln + 2; }); }
      J.over = y - end + 18; blows(end - 17); T(g, 'TOUCH THE PAPER: BACK', 90, end - 14, S.DEEP, 'center');
    }
  }
  // His mask, drawn from memory: a crack for every time you broke him, a hole for every hand that was a lie, a seam of gold on the chin for every time you stopped. The colors are those of the three deeds
  function mask(g, x, y, h, tale) {
    var n = { break: 0, betray: 0, letup: 0 }, i, j, k, w, Q = R.Mask, D = R.D, INK = S.INK, p, u, v; tale.forEach(function (q) { if (q.deed) n[q.deed]++; }); Q.draw(g, x, y, h, { col: '#07090f', edge: '#07090f', tilt: 4 }); Q.draw(g, x - 1, y - 1, h - 5, { col: '#efe8d8', tilt: 4 });
    for (i = 0; i < h * 0.9; i += 3) { v = i / (h * 0.9) * 2 - 1; w = h * 0.36 * (v < -0.1 ? 0.8 + 0.2 * (v + 1) : 1 - M.max(0, v - 0.2) * 0.95); k = M.round(w * (0.25 + 0.5 * R.Grit.h(i, 3, 7))); for (j = 0; j < k; j++) if (R.Grit.h(i, j >> 1, 9) > 0.3) D.rect(g, M.round(x + w - 4 - j), M.round(y - h * 0.43 + i + j * 0.35), 1, 1, j < k * 0.5 ? INK : S.GREY); }
    for (i = 0; i < M.min(3, n.break); i++) { p = Q.cracks[i]; for (j = 0; j + 1 < p.length; j++) for (u = 0; u <= 1; u += 0.04) { D.rect(g, M.round(x + (p[j][0] + (p[j + 1][0] - p[j][0]) * u) * h * 0.45), M.round(y - (p[j][1] + (p[j + 1][1] - p[j][1]) * u) * h * 0.45), h > 60 ? 2 : 1, 1, S.HUES[1][3]); } }
    for (i = 0; i < M.min(3, n.betray); i++) { u = [-0.2, 0.18, -0.14][i] * h; v = [0.02, -0.2, 0.2][i] * h; for (j = -5; j < 6; j++) for (k = -5; k < 6; k++) if (j * j + k * k < 26 + 8 * R.Grit.h(j, k, i)) D.rect(g, M.round(x + u + j), M.round(y + v + k), 1, 1, k * k + j * j > 18 ? S.HUES[3][3] : INK); }
    for (i = 0; i < M.min(4, n.letup); i++) D.rect(g, M.round(x - 7 + i), M.round(y + h * 0.24 + i * 3), 13 - i * 2, 1, S.HUES[2][3]);
  }
  J.mask = mask;
  function go() { var o = sc.o; if (o.crown && !o.self) { J.flip(o); sc.t = 0; sc.b[0].s = 'GO ON'; return; } o.done(); }
  var sc = {
    enter: function (o) { E = R.Engine; T = R.NightUI.T; sc.o = o; sc.t = 0; sc.p = null; var y = E.H - 24 - M.min(8, E.safe.bottom || 0); sc.b = [{ id: 'you', s: 'MY OWN FILE', x: 3, y: y, w: 86, h: 21, soft: true }, { id: 'go', s: o.button || 'GO IN', x: 91, y: y, w: 86, h: 21 }]; o.self = false; if (o.crown) sc.b = [{ id: 'go', s: o.button, x: 3, y: y, w: 174, h: 21 }]; try { R.Audio.sfx('page'); } catch (e) { /* silent */ } },
    update: function (dt) { var a = sc.t; sc.t += dt; if (a < 0.5 && sc.t >= 0.5 && sc.o.was && Object.keys(sc.o.was).length) try { R.Audio.sfx('type'); } catch (e) { /* silent */ } },
    draw: function (g) { J.draw(g, sc.o, sc.t, sc.b[0].y - 2); sc.b.forEach(function (b) { R.NightMap.button(g, b, sc.p === b.id); }); },
    down: function (x, y) { sc.p = R.NightMap.hitB(sc.b, x, y); }, up: function (x, y) { var k = R.NightMap.hitB(sc.b, x, y), p = sc.p; sc.p = null; if (!k && !p && y < sc.b[0].y - 4 && !(sc.o.apex && !sc.o.self) && sc.t > 0.3) { sc.o.notes = !sc.o.notes; try { R.Audio.sfx('page'); } catch (e) { /* silent */ } return; } if (k && k === p && sc.t > 0.3) { if (k === 'you') { J.flip(sc.o); sc.b[0].s = sc.o.self ? 'HIS FILE' : 'MY OWN FILE'; return; } try { R.Audio.sfx('select'); } catch (e) { /* silent */ } go(); } }, key: function () { if (sc.t > 0.3) go(); }
  };
  J.flip = function (o) { o.self = !o.self; try { R.Audio.sfx('page'); } catch (e) { /* silent */ } };
  J.boot = function () { E = R.Engine; T = R.NightUI.T; };
  R.Scenes = R.Scenes || {}; R.Scenes.njournal = sc;
})(globalThis.RIVAL = globalThis.RIVAL || {});
