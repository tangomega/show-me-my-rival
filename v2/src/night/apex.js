// SHOW ME MY RIVAL 2.0 - the last page of the journal (R.Apex): the seventh fight, one page that fills in as you get through its parts, and the word that stands on it.
// EVERY WORD IS IN FORMS, so any of them can be changed in one place. A line says only what happens in that fight, or what was counted there.
//   R.Apex.open(form, was)          a new page: { form, was: the word that is struck out, n: parts got through, f: { part: facts }, falls }
//   R.Apex.note(x, n, F, falls)     part n is won: what is to be remembered of it (F: the fight that just ended; the Hunt gives its log line)
//   R.Apex.page(x, tale)            -> { loc, danger, record, rows, seen, all, analysis, final }, plain words for R.Apex.draw. A word between ~ is struck out
(function (R) {
  'use strict';
  var X = R.Apex = {}, S = R.Soot, T, E, M = Math;
  function n(k, a, b) { return k + ' ' + (k === 1 ? a : b); }
  function sum(x, k) { var s = 0, i; for (i in x.f) s += x.f[i][k] || 0; return s; }
  function deeds(tale, d) { return (tale || []).filter(function (q) { return q.deed === d; }).length; }
  // loc: where. rows(x): attributes. seen: one line a part, with what was counted in it (q). analysis, final: the last lines, written when all parts are through
  X.FORMS = {
    hunt: { word: 'EXTINCTION-LEVEL', record: 'SURVIVORS ON RECORD: NONE', loc: 'OUTSIDE, MOVING', rows: function (x) { return [['AGGRESSION', 'EXCEEDS MEASUREMENT'], ['PATIENCE', 'ABSENT'], ['ENDURANCE', 'NO DECLINE RECORDED'], ['FEAR', x.n > 4 ? '~NOT PRESENT~ PRESENT' : 'NOT PRESENT']]; },
      seen: [['THE ROAD', function () { return 'SUBJECT B RAN. DISTANCE CLOSED ANYWAY.'; }],
        ['THE CITY', function (q) { return q.runs ? 'SUBJECT B RAN AGAIN, ' + n(q.runs, 'TIME', 'TIMES') + '. FOUND ' + n(q.runs, 'TIME', 'TIMES') + '.' : 'RUNNING WAS POSSIBLE. SUBJECT B STAYED.'; }],
        ['BARE HANDS', function () { return 'DISCARDED HIS SWORD. NOT DISARMED. THEN DISCARDED YOURS.'; }],
        ['THE DARK', function () { return 'VISUAL CONTACT LOST. BREATHING AUDIBLE.'; }],
        ['REVERSAL', function () { return 'SUBJECT A CAN BE HURT AS HE HURTS. FIRST CASE.'; }]],
      analysis: function (x, t) { var k = deeds(t, 'break'); return 'CONTINUES AFTER THE OUTCOME IS DECIDED. NOT PRESENT IN ROOM 1. IT WAS LEARNED.' + (k ? ' SUBJECT B DID IT TO HIM ' + n(k, 'TIME', 'TIMES') + '.' : ''); }, final: 'FEAR: PRESENT. CAUSE: SUBJECT B.' },
    duel: { word: 'PEERLESS', record: 'NO COMPARISON SUBJECT EXISTS', loc: 'A FIELD OF SWORDS', rows: function (x) { return [['AGGRESSION', 'PROPORTIONATE'], ['PATIENCE', 'NO UPPER LIMIT FOUND'], ['HONESTY', 'NO EXCEPTIONS'], ['WEAKNESS', 'NONE OBSERVED']]; },
      seen: [['BEFORE DAY', duel('A BLADE GOES TO WHOEVER IT HITS.')], ['SUNRISE', duel('SAME TERMS FOR BOTH. HE SET THEM.')], ['NOON', duel('WHOEVER IS HIT MAY CHOOSE THE BLADE.')], ['LAST LIGHT', duel('NEITHER SUBJECT WILL YIELD.')]],
      analysis: function (x) { var d = sum(x, 'down'), c = sum(x, 'cut'); return (d ? 'SUBJECT B LAY BEFORE HIM ' + n(d, 'TIME', 'TIMES') + '. HE STRUCK: 0.' : 'NO CHANCE TO WIN UNFAIRLY WAS OFFERED.') + (c ? ' SUBJECT B, SAME CASE, STRUCK: ' + c + '.' : ''); }, final: 'SUBJECT B MAY BE HIS EQUAL. NO PRIOR CASE.' },
    liar: { word: 'UNFALSIFIABLE', record: 'NOTHING HERE CAN BE PROVEN WRONG', loc: '~A ROOM~ ~A PICTURE~ UNKNOWN', rows: function (x) { var k, l = 0; for (k in x.f) if (x.f[k].lie) l = +k; return [['HONESTY', l ? '~ONE LIE~ ONE LIE, PART ' + l : 'ONE LIE. TIMING UNKNOWN'], ['FAIRNESS', 'CARRIES A FIREARM'], ['POSITION', 'FOLLOW THE SCARF'], ['WEAKNESS', x.n > 2 ? '~SEVERAL~ WITHDRAWN' : 'SEVERAL']]; },
      seen: [['', liar('ONLY HIS SHADOW WAS ARMED.')], ['', liar('HE WAS PAINTED ON THE CLOTH.')], ['', liar('A HOLE, SHAPED LIKE HIM.')], ['', liar('ON STRINGS. SPARES ON A RAIL.')], ['', liar('HE SAT IN THE AUDIENCE.')], ['', liar('HE WAS INSIDE THE BUTTON.')], ['', liar('HE TURNED SIDEWAYS. NO WIDTH.')]],
      analysis: function () { return 'STATED HE WOULD LIE EXACTLY ONCE. THAT STATEMENT HAS NOT BEEN VERIFIED.'; }, final: 'UNABLE TO CONFIRM SUBJECT A WAS PRESENT.' },
    cruel: { word: 'UNDESCRIBED', record: 'NOT IN ANY RECORD. NOT A MAN', loc: '~THE ROOM~ IT IS THE ROOM', rows: function (x) { return [['LIMBS', ['2', '~2~ NONE', '~2~ ~NONE~ 4', '~2~ ~NONE~ ~4~ 7', '~4~ ~7~ STOPPED COUNTING'][M.min(4, x.n)]], ['PAIN', 'APPEARS TO ENJOY IT'], ['MASK', x.n ? '~A FACE~ A RESTRAINT' : 'A FACE'], ['DISTANCE', 'LESS THAN BEFORE']]; },
      seen: [['', cruel('STANDING TOO STILL.')], ['', cruel('NO LEGS. HEIGHT UNCHANGED.')], ['', cruel('ON THE CEILING.')], ['', cruel('SEEN ONLY AGAINST A DOOR.')], ['', cruel('TOO LARGE TO RECORD WHOLE.')], ['', cruel('NO CHANGE. THAT IS A CHANGE.')], ['', cruel('NOTHING TO COMPARE IT WITH.')]],
      analysis: function () { return 'EARLIER PAGES DESCRIBE A MAN. EARLIER PAGES ARE WRONG.'; }, final: 'THIS PAGE IS IN SUBJECT B\'S HANDWRITING. SUBJECT B DID NOT WRITE IT.' }
  };
  function duel(s) { return function (q) { return s + (q.cut ? ' HE FELL. SUBJECT B CUT HIM.' : q.down ? ' SUBJECT B FELL. HE HELD OUT A HAND.' : ''); }; }
  function liar(s) { return function (q) { return s + (q.lie ? ' LIED HERE.' : ''); }; }
  function cruel(s) { return function (q) { return s + (q.gave ? ' IT TOOK ' + n(q.gave, 'WOUND', 'WOUNDS') + ' OF YOURS. IT GREW.' : ''); }; }
  X.open = function (form, was) { return { form: form, was: was || 'UNCLASSIFIED', n: 0, f: {}, falls: 0, of: 0 }; };
  X.note = function (x, k, F, falls) {
    var r = F && F.room || {}, q = x.f[k] = {}; x.n = M.max(x.n, k); x.falls = falls || 0;
    if (x.form === 'hunt') q.runs = F ? F.runs || 0 : 0;
    if (x.form === 'duel' && r.fell) { q.down = r.fell.p ? 1 : 0; q.cut = r.cuts && r.cuts.p || 0; }
    if (x.form === 'liar') q.lie = !!(r.out && r.lie) || !!(r.out && r.caught) ? 1 : 0;
    if (x.form === 'cruel' && r.turns) { r = 6 - r.turns.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0); q.gave = M.max(0, r - (x.dark || 0)); x.dark = r; }
    return x;
  };
  X.page = function (x, tale) {
    var D = X.FORMS[x.form], all = x.n >= (x.of || D.seen.length);
    return { word: D.word, record: D.record, loc: D.loc, rows: D.rows(x), of: x.of || D.seen.length, all: all, seen: D.seen.slice(0, x.of || D.seen.length).map(function (s, i) { var q = x.f[i + 1]; return i < x.n ? (s[0] ? s[0] + '. ' : '') + s[1](q || {}) : null; }), analysis: all ? D.analysis(x, tale) : null, final: all ? D.final : null };
  };

  // o: { apex: x, tale, night }. t: seconds on this page: the newest line is written while you look, the word is struck once, on the first page
  X.draw = function (g, o, t, end) {
    E = R.Engine; T = R.NightUI.T; var J = R.Journal, x = o.apex, p = X.page(x, o.tale), top = 2 + (E.safe.top || 0), h = end - top, y, L = [], used, ln, red = S.HUES[1][3], fresh = x.n, i, w, k;
    function add(s, c, dx, id) { R.Font.wrap(s, 164 - (dx || 0)).forEach(function (q) { L.push({ s: q, c: c, x: 8 + (dx || 0), id: id }); }); }
    function gap() { L.push({ line: 1 }); }
    add('LOCATION: ' + p.loc, S.INK); add('DANGER: ~5 OF 5~ OFF THE SCALE', S.INK); add(p.record + '.', S.INK); gap();
    p.rows.forEach(function (r) { L.push({ l: r[0], s: r[1], c: S.INK, x: 8 }); }); if (x.falls) L.push({ l: 'SUBJECT B DOWN', s: n(x.falls, 'TIME', 'TIMES'), c: S.INK, x: 8 }); gap();
    p.seen.forEach(function (s, i) { if (s) add((i + 1) + '. ' + s, S.INK, 0, i + 1 === fresh ? 'new' : null); else L.push({ s: (i + 1) + '.', c: S.GREY, x: 8, blank: 1 }); }); gap();
    if (p.analysis) { add('ANALYSIS: ' + p.analysis, S.INK, 0, 'late'); gap(); add('FINAL ENTRY: ' + p.final, red, 0, 'last'); } else L.push({ s: 'FINAL ENTRY:', c: S.GREY, x: 8, blank: 1 });
    used = L.reduce(function (a, q) { return a + (q.line ? 0.5 : 1); }, 0); ln = M.max(8, M.min(12, (h - 56) / used));
    R.D.rect(g, 0, 0, 180, E.H, S.INK); S.paper(g, 1, top, 178, h, 91, { deep: 4 });
    y = top + 6; S.big(g, x.form === 'cruel' ? 'SUBJECT A' : 'THE RIVAL', 8, y, 13, S.INK, { dry: 0 }); T(g, 'THE SEVENTH', 172, y, S.DEEP, 'right'); if (x.n) T(g, p.all ? 'CLOSED' : 'PART ' + x.n + ' OF ' + p.of, 172, y + 9, S.DEEP, 'right');
    y += 19; S.stroke(g, 2, y - 1, 176, 21, 1, 3, 35, false, true); w = R.Font.width(x.was); k = x.n ? 1 : M.max(0, M.min(1, (t - 0.5) / 0.3)); T(g, x.was, 8, y + 6, S.WHITE); if (k > 0) R.D.rect(g, 6, y + 9, M.round((w + 4) * k), 1, S.WHITE);
    if (x.n || t > 0.95) S.big(g, p.word, 171, y + 4, S.fit(p.word, 12, 154 - w), S.WHITE, { align: 'right', dry: 0 }); y += 25;
    var words = 0, clock = M.floor((t - 0.4) * 26); L.forEach(function (q) {
      if (q.line) { R.D.rect(g, 8, M.round(y + ln * 0.25) - 1, 150, 1, S.GREY); y += ln * 0.5; return; }
      var s = q.s, late = q.id === 'new' || q.id === 'late' || q.id === 'last'; if (late) { i = clock - words - (q.id === 'last' ? 18 : 0); words += s.length; if (i <= 0) { y += ln; return; } s = s.slice(0, i); }
      if (q.l) { J.pen(g, q.l, 8, M.round(y), S.DEEP); marks(g, s, 172 - R.Font.width(s.replace(/~/g, '')), M.round(y), q.c); } else marks(g, s, q.x, M.round(y), q.id === 'new' ? red : q.c); if (q.blank) R.D.rect(g, 12 + R.Font.width(q.s), M.round(y) + 7, 160 - R.Font.width(q.s), 1, S.HUES[0][5]); y += ln;
    });
  };
  // a line in which the words between ~ are struck out
  function marks(g, s, x, y, c) { s.split('~').forEach(function (q, i) { if (!q) return; var w = R.Font.width(q); if (i & 1) { T(g, q, x, y, S.GREY); R.Journal.strike(g, x - 1, y, w + 1, S.HUES[1][3]); } else R.Journal.pen(g, q, x, y, c); x += w + 1; }); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
