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
  J.pen = pen; J.strike = strike;
  function rname(id) { return !id ? 'OUTSIDE' : id === 'outer' ? 'GATE' : id === 'gate' ? 'THE LAST DOOR' : (R.Path.ROOMS[id] || { name: id.toUpperCase() }).name.replace(/^THE /, ''); }
  var CAUSE = { break: 'YOU BROKE HIM', letup: 'YOU LET HIM UP', betray: 'YOU BETRAYED HIM', drops: 'YOU BEAT 3 OF HIS HABITS', opens: 'YOU OPENED 3 HANDS ALIKE', time: '' };
  J.sum = function (tale) { var c = { S: 0, G: 0, F: 0, n: 0, to: { S: 0, G: 0, F: 0 }, of: { S: 0, G: 0, F: 0 } }; tale.forEach(function (q) { q.b.forEach(function (b) { c[b[0]]++; c.n++; c.of[b[1]]++; if (b[2] === 'p') c.to[b[1]]++; }); }); return c; };
  // the same blows from the other side: yours first, and red is what landed on him
  function turn(q) { return { room: q.room, step: q.step, deed: q.deed, fell: q.fell, b: q.b.map(function (x) { return x[1] + x[0] + (x[2] === 'p' ? 'r' : 'p'); }) }; }
  // o.apex: the seventh fight has a page of its own (apex.js). o.crown: he is beaten, and his last word goes to you. o.notes: every line says what it does
  J.draw = function (g, o, t, end) {
    if (!E) J.boot(); if (o.apex && !o.self) { R.Apex.draw(g, o, t, end); return; }
    // as much as this screen holds: 1 only what is new explains itself, 2 without the dropped habits, 3 closer lines
    var key = [o.self, o.notes, end].join(), c = J.pad || (J.pad = document.createElement('canvas').getContext('2d')), n; if (o.key !== key) { o.key = key; for (n = 0; n < 4; n++) { o.tight = n; sheet(c, o, 99, end); if (J.over <= 0) break; } o.tight = Math.min(3, n); }
    sheet(g, o, t, end);
  };
  function sheet(g, o, t, end) {
    var you = !!o.self, top = 2 + (E.safe.top || 0), y = top, f = you ? P.file(o.tale) : null, m = you ? f.m : o.m, was = you ? {} : o.was || {}, C = you ? P.you(o.tale) : P.him(o.m, o.tale, was), news = you ? {} : o.news || {}, why = o.why || {}, noted = o.noted || {}, RD = red(), ln = o.tight > 2 ? 8 : 9, few = o.tight > 0, x, w, i, n, q, c, last;
    R.D.rect(g, 0, 0, 180, E.H, S.INK); S.paper(g, 1, top, 178, end - top, 91, { deep: 4 });
    // head: who, and the class that was given to him, with what it rests on
    S.big(g, you ? 'YOU' : 'THE RIVAL', 8, y + 6, 13, S.INK, { dry: 0 }); T(g, you ? 'SUBJECT B' : 'SUBJECT A', 172, y + 6, S.DEEP, 'right'); T(g, 'NIGHT ' + o.night + ', ROOM ' + o.step, 172, y + 15, S.DEEP, 'right'); y += 25;
    n = C.id === 'unclassified' ? 0 : 1; S.stroke(g, 2, y - 1, 176, 17, n, n ? 3 : 0, 35, false, true);
    if (o.crown) { w = R.Font.width(C.word); T(g, C.word, 8, y + 4, S.WHITE); R.D.rect(g, 6, y + 7, M.round((w + 4) * M.max(0, M.min(1, (t - 0.8) / 0.4))), 1, S.WHITE); if (t > 1.6) S.big(g, o.crown, 171, y + 2, S.fit(o.crown, 11, 154 - w), S.WHITE, { align: 'right', dry: 0 }); }
    else { S.big(g, C.word, 8, y + 2, 11, S.WHITE, { dry: 0 }); if (n && C.trend !== 'STABLE') T(g, C.trend === 'ESCALATING' ? 'WORSE' : 'MILDER', 171, y + 4, S.WHITE, 'right'); } y += 19;
    R.Font.wrap(C.basis + '.', 164).forEach(function (s) { pen(g, s, 8, y, S.INK); y += ln; }); y += 2;
    // the newest entry, in red: what was seen in the room before this one. It is written while you look
    last = o.tale.filter(function (q) { return q.deed || q.fell; }).slice(-1)[0];
    if (last && !o.notes) { q = (last.room === 'outer' ? '' : 'ROOM ' + last.step + ', ' + rname(last.room) + '. ') + (you ? R.Field.mine(last) : R.Field.line(last)); n = M.floor((t - 0.3) * 45); R.D.rect(g, 4, y - 1, 2, R.Font.wrap(q, 158).length * ln + 9, RD); R.Font.wrap(q, 158).forEach(function (s) { if (n > 0) pen(g, s.slice(0, n), 10, y, RD); n -= s.length; y += ln; }); c = R.Field.count(you ? turn(last) : last, you); if (c) R.Font.wrap(c, 158).forEach(function (s) { if (n > 0) pen(g, s, 10, y, S.DEEP); y += ln; }); y += 3; }
    rule(); if (!o.notes) {
    // what he does, and it is true every time until he notices
    q = (you ? o.mine : o.habits) || []; q.forEach(function (h) { if (h.lies !== undefined) { pen(g, R.NightReadShow.WHEN[h.sit] + ':', 8, y + 1, S.INK); T(g, h.lies ? 'LIED ' + h.lies + ' OF ' + h.of : 'TRUE ' + h.of + ' OF ' + h.of, 172, y + 1, h.lies ? RD : S.INK, 'right'); y += 12; return; } pen(g, R.NightUI.HE[h.sit] + ':', 8, y + 1, S.INK); w = R.Font.width(NAME[h.k]); S.sign(g, h.k, 132 - w - 14, y - 2, 12, S.INK); pen(g, NAME[h.k], 132 - w, y + 1, S.INK); T(g, h.n + ' OF ' + h.of, 172, y + 1, S.DEEP, 'right'); y += 12; });
    if (!q.length) { pen(g, you ? 'NO HABIT FOUND IN YOU YET' : R.NightGame.counted ? 'NO HABIT SEEN TWICE YET' : 'WHEN DOES HE LIE? NOT KNOWN YET', 8, y + 1, S.GREY); y += 12; }
    (!you && o.tight < 2 && o.dropped || []).slice(q.length > 1 ? -1 : -2).forEach(function (d) { c = d[1] === 'lie' ? R.NightReadShow.WHEN[d[0]] : R.NightUI.HE[d[0]] + ': ' + NAME[d[1]]; w = R.Font.width(c); T(g, c, 8, y, S.GREY); strike(g, 7, y, w + 2, RD); T(g, 'DROPPED', 172, y, RD, 'right'); y += ln; });
    y += 1; rule(); }
    // the list. A line that has not been seen yet stays open; a new or changed one is ringed and says what it does and where it came from
    function row(k, name, word, old, fresh, note, cause) {
      T(g, name, 8, y, S.DEEP); w = R.Font.width(word); x = 171 - w; pen(g, word, x, y, fresh && t > 0.6 ? RD : S.INK); if (fresh && t > 0.6) ring(g, x, y - 1, w, 8, RD); if (old) { w = R.Font.width(old); x = x - w - 8 < 12 + R.Font.width(name) ? (y += ln, 172 - w) : x - w - 8; T(g, old, x, y, S.GREY); strike(g, x - 1, y, w + 2, RD); }
      y += ln + 1; if (note && (o.notes || fresh || !few && !noted[k + word])) { [note].concat(cause || []).forEach(function (s) { R.Font.wrap(s + '.', 158).forEach(function (s) { pen(g, s, 14, y, S.INK); y += ln; }); }); y += o.tight > 2 ? 0 : 1; }
    }
    P.ORDER.forEach(function (k) {
      if (k === 'lie' && !m.lie && was.lie === undefined) return; var v = m[k], known = you ? v !== null : !o.knows || o.knows[k], old, z; if (!known) { T(g, P.NAMES[k], 8, y, S.DEEP); T(g, you ? 'NOT MEASURED YET' : 'NOT OBSERVED YET', 171, y, S.GREY, 'right'); y += ln + 1; return; }
      z = P.word(k, v); old = !you && was[k] !== undefined && was[k] !== v && !news[k] ? P.word(k, was[k])[0] : null; row(k, P.NAMES[k], z[0], old, !!old || !!news[k], you ? f.does[k] : z[1], old && CAUSE[why[k]] ? 'CAUSE: ' + CAUSE[why[k]] : null);
    });
    if (you) row('falls', 'TIMES DOWN', f.falls ? String(f.falls) : 'NONE', null, false, null); else { q = KS.filter(function (k) { return m.hurt[k]; }); q.forEach(function (k) { row('hurt', P.NAMES.hurt, P.HURT[k], null, was.hurt !== undefined && k === o.fresh, P.LIMB[k].split(' ')[1] + ': ' + NAME[k] + 'S 1 SOFTER', 'SINCE: ' + rname(m.hurt[k])); }); if (!q.length) row('hurt', P.NAMES.hurt, 'UNMARKED', null, false, null); }
    if (!you && o.here) { q = P.word(o.here[0], o.here[1]); y += 1; R.Font.wrap('IN HERE: ' + P.NAMES[o.here[0]] + ' ' + q[0] + '. ' + q[1] + '.', 158).forEach(function (s) { pen(g, s, 10, y, RD); y += ln; }); }
    if (!o.notes && end - y > 14) { T(g, 'TOUCH THE PAGE FOR NOTES', 90, y + 1, S.GREY, 'center'); y += ln + 1; } y += 2;
    // him as he comes in: crosses where he is hurt, his health and what he carries. Beside it every blow of the last rooms: red landed
    J.over = y - end + 7; i = end - 8; if (i - y > 34) {
      rule(); n = !you && i - y > 48 ? 104 : 164; if (n < 164) figure(g, 146, i, m, !you && !o.tale.some(function (q) { return q.b.length; }) && i - y > 110 ? 5 : 3); if (!you && o.hp && n < 164) { pen(g, 'HEALTH ' + o.hp + (o.has && o.has.length ? ', HOLDS' : ''), 8, y, S.INK); (o.has || []).slice(0, 3).forEach(function (t, j) { R.NightThing(g, t, 92 + j * 13, y - 2, S.INK, S.WHITE); }); y += 12; }
      q = (you ? o.tale.map(turn) : o.tale).filter(function (q) { return q.b.length; }); c = M.floor((i - y - 9) / 10); if (q.length && c > 0) { T(g, you ? 'YOUR BLOWS. RED: LANDED' : 'HIS BLOWS. RED: LANDED', 8, y, S.GREY); y += ln; q.slice(-c).forEach(function (r) { T(g, rname(r.room).slice(0, 9), 8, y + 1, S.DEEP); r.b.slice(n < 164 ? -7 : -13).forEach(function (s, j) { S.sign(g, s[0], 58 + j * 8, y, 8, s[2] === 'r' ? RD : S.GREY); }); y += 10; }); }
    }
    function rule() { R.D.rect(g, 8, y - 1, 164, 1, S.GREY); y += 3; }
  };
  function figure(g, x, k, m, z) {
    if (z > 3) x -= 8; g.save(); g.translate(x, k); g.scale(z, z); S.him(g, 0, 0); g.restore(); KS.forEach(function (q, i) { if (!m.hurt[q]) return; var a = [[-6, -7], [4, -9], [1.3, -1.7]][i], j; for (j = -3; j < 4; j++) { R.D.rect(g, M.round(x + a[0] * z) + j, M.round(k + a[1] * z) + j, 2, 1, red()); R.D.rect(g, M.round(x + a[0] * z) + j, M.round(k + a[1] * z) - j, 2, 1, red()); } });
    if (z > 3) [['MASK. NOT TAKEN OFF.', -58, -10], ['SCARF, RED. ORIGIN', -36, -12], ['UNKNOWN.', -27, 0], ['BLADE, NOT SHOWN YET.', -10, 0]].forEach(function (q) { pen(g, q[0], 8, k + q[1], S.INK); if (q[2]) R.D.rect(g, 10 + R.Font.width(q[0]), k + q[1] + 4, M.max(4, x + q[2] - 12 - R.Font.width(q[0])), 1, S.GREY); });
  }
  function go() { var o = sc.o; if (o.noted && !o.self && !o.apex) P.ORDER.concat('hurt').forEach(function (k) { if (k === 'hurt') KS.forEach(function (q) { if (o.m.hurt[q]) o.noted['hurt' + P.HURT[q]] = 1; }); else if (!o.knows || o.knows[k]) o.noted[k + P.word(k, o.m[k])[0]] = 1; }); if (o.crown && !o.self) { J.flip(o); sc.t = 0; sc.b[0].s = 'GO ON'; return; } o.done(); }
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
