// SHOW ME MY RIVAL 2.0 - R.Profile, second half: the classification of either of the two, and the file on YOU (pure, plain JSON).
// THE WORDS DESCRIBE WHAT WAS SEEN AND NEVER JUDGE IT. All of them stand in CLASS, so they can be changed in one place.
//   R.Profile.him(m, tale)   -> { id, word, basis, trend, sure }        from his settings and the blows seen
//   R.Profile.you(tale)      -> the same, from what you did to him
//   R.Profile.file(tale)     -> { m: { agg, ada, mem, com, mor, pain, lie, hurt }, does: { line: what it was counted from } }   your own levels, on his scale, only from what you did
// Your levels become his at the end of the night (R.NightGame, dawn).
// tale: [{ room, step, b: [his blow, yours, who landed it, 'k' a habit of his you knew was on, 'b' you were behind], deed, left: your share of health at the end }]
(function (R) {
  'use strict';
  var A = R.Profile, KS = ['S', 'G', 'F'], NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  A.CLASS = { predatory: 'PREDATORY', restrained: 'RESTRAINED', deceptive: 'DECEPTIVE', sadistic: 'SADISTIC', principled: 'PRINCIPLED', aberrant: 'ABERRANT', unclassified: 'UNCLASSIFIED' };
  A.SAYS = { deceptive: 'SHOWS A HABIT, THROWS SOMETHING ELSE', aberrant: 'INJURED TWICE, STRIKES MORE THAN BEFORE' };
  function put(id, basis, trend, sure) { return { id: id, word: A.CLASS[id], basis: basis, trend: ['DECLINING', 'STABLE', 'ESCALATING'][trend + 1], sure: ['LOW', 'MODERATE', 'HIGH'][sure] }; }
  function sum(l, f) { var n = 0; l.forEach(function (x) { if (f(x)) n++; }); return n; }
  function blows(tale) { return tale.reduce(function (o, q) { return o.concat(q.b); }, []); }
  function of(n, m) { return n + ' OF ' + m; }

  // old: his settings before the last room, for the trend
  A.him = function (m, tale, old) {
    var n = blows(tale).length, w = KS.filter(function (k) { return m.hurt[k]; }).length, t = !old || old.mor === undefined || old.mor === m.mor ? 0 : old.mor > m.mor ? 1 : -1, s = n < 12 ? 0 : n < 36 ? 1 : 2;
    if (n < 4) return put('unclassified', 'NOT ENOUGH SEEN', 0, 0);
    if (m.mor === -2 && m.agg === 3 && w > 1) return put('aberrant', A.SAYS.aberrant, t, s);
    if (m.lie) return put('deceptive', A.SAYS.deceptive, t, s);
    if (m.mor === -2) return put('sadistic', 'WHILE YOU ARE LOSING, HE HITS 1 HARDER', t, s);
    if (m.mor < 0) return put('predatory', 'BELOW HALF HEALTH, YOU TAKE 1 MORE', t, s);
    return m.mor > 0 ? put('restrained', m.mor > 1 ? 'WHILE YOU ARE LOSING, HE HITS 1 SOFTER' : 'BELOW HALF HEALTH, YOU TAKE 1 LESS', t, s) : put('principled', 'HITS THE SAME, WHOEVER IS WINNING', t, s);
  };
  A.you = function (tale) {
    var l = tale.filter(function (q) { return q.deed; }), n = l.length, k = sum(l, function (q) { return q.deed === 'break'; }), b = sum(l, function (q) { return q.deed === 'betray'; }), u = n - k - b, h = k + b, last = l.slice(-2), was = l.slice(0, -2), s, t;
    if (n < 2) return put('unclassified', n ? 'ONE SURRENDER IS NOT A PATTERN' : 'NO SURRENDER SEEN YET', 0, 0);
    t = !was.length ? 0 : sum(last, function (q) { return q.deed !== 'letup'; }) / 2 - sum(was, function (q) { return q.deed !== 'letup'; }) / was.length; t = t > 0.3 ? 1 : t < -0.3 ? -1 : 0; s = n < 3 ? 0 : n > 4 && Math.max(k, b, u) >= n - 1 ? 2 : 1;
    if (h > 4 && k && b) return put('aberrant', 'HARM AFTER SURRENDER, ' + of(h, n) + ', NO FIXED METHOD', t, s);
    if (k && b && !u) return put('sadistic', 'HARM AFTER SURRENDER, ' + of(h, n) + ', TWO METHODS', t, s);
    if (u === n && n > 2 && l.some(function (q) { return q.left > 0.6; }) && l.some(function (q) { return q.left < 0.35; })) return put('principled', 'STOPPED EVERY TIME, SAFE OR BLEEDING', t, s);
    if (k > u && k >= b) return put('predatory', 'CONTINUED AFTER SURRENDER, ' + of(k, n), t, s);
    if (b > u && b > k) return put('deceptive', 'OFFERED A HAND, THEN STRUCK, ' + of(b, n), t, s);
    if (u > k && u > b) return put('restrained', 'STOPPED WHEN ABLE TO CONTINUE, ' + of(u, n), t, s);
    return put('unclassified', 'NO TWO SURRENDERS TREATED ALIKE', t, s);
  };
  // What was counted of him tonight, for the lines that can be counted
  A.seen = function (tale) {
    var b = blows(tale), e = b.filter(function (x) { return x.indexOf('e') > 0; }), s = sum(e, function (x) { return x[0] === 'S'; }), d = 0, r = 0, h = 0, v = 0, o = {}; tale.forEach(function (q) { v += q.moved || 0; d += q.drop || 0; r += q.row || 0; h += q.mor || 0; });
    if (h) o.mor = 'SHOWED IN ' + h + (h === 1 ? ' HIT' : ' HITS'); if (A.LIES) { if (v) o.ada = 'HIS LIE MOVED: ' + v + 'X'; return o; }
    if (e.length > 3) o.agg = 'STRIKES: ' + of(s, e.length) + ' EARLY BLOWS'; if (d) o.ada = 'DROPPED: ' + d + (d === 1 ? ' HABIT' : ' HABITS'); if (r) o.mem = 'KNEW YOUR OPENING: ' + r + 'X'; return o;
  };
  // Below MIN counts a line is unknown (null): the page says so instead of guessing
  A.MIN = 4;
  A.file = function (tale) {
    var l = blows(tale), n = l.length, m = { agg: null, ada: null, mem: null, com: null, mor: null, pain: null, lie: 0, hurt: {} }, d = {}, a, b, c, e, i, won = tale.filter(function (q) { return q.deed; });
    a = sum(l, function (x) { return x[1] === 'S'; }); if (n >= A.MIN) { m.agg = a / n < 0.25 ? 0 : a / n < 0.42 ? 1 : a / n < 0.6 ? 2 : 3; d.agg = NAME.S + ', ' + of(a, n) + ' BLOWS'; }
    a = b = 0; tale.forEach(function (q) { for (i = 1; i < q.b.length; i++) if (q.b[i - 1][2] === 'r') { b++; if (q.b[i][1] !== q.b[i - 1][1]) a++; } }); if (b >= A.MIN) { m.ada = a / b < 0.6 ? 0 : a / b < 0.85 ? 1 : 2; d.ada = 'CHANGED BLOW WHEN HIT, ' + of(a, b); }
    c = l.filter(function (x) { return x.indexOf('k') > 0; }); a = sum(c, function (x) { return x[2] === 'p'; }); if (c.length > 1) { m.mem = a / c.length < 0.4 ? 0 : a / c.length < 0.75 ? 1 : 2; d.mem = (A.LIES ? 'RIGHT WHEN SURE, ' : 'BEAT A HABIT YOU KNEW, ') + of(a, c.length); }
    c = l.filter(function (x) { return x.indexOf('b') > 0; }); a = sum(c, function (x) { return x[2] === 'p'; }); if (c.length >= A.MIN) { m.com = a / c.length < 0.4 ? -1 : a / c.length < 0.6 ? 0 : 1; d.com = 'LANDED WHILE BEHIND, ' + of(a, c.length); }
    if (won.length) {
      a = sum(won, function (q) { return q.deed === 'letup'; }); b = 2 * a - won.length; m.mor = Math.max(-2, Math.min(2, b)); d.mor = 'SPARED HIM, ' + of(a, won.length); c = sum(won, function (q) { return q.deed === 'betray'; }); m.lie = c ? 1 : 0; if (c) d.lie = 'BETRAYED HIM ' + (c === 1 ? 'ONCE' : c + ' TIMES');
      e = Math.min.apply(null, won.map(function (q) { return q.left; })); if (e < 0.9) { m.pain = e > 0.7 ? -1 : e > 0.45 ? 0 : e > 0.2 ? 1 : 2; d.pain = 'WON WITH ' + (e > 0.7 ? 'MOST' : e > 0.45 ? 'HALF' : e > 0.2 ? 'A THIRD' : 'NEXT TO NO') + ' HEALTH'; }
    }
    return { m: m, does: d, falls: sum(tale, function (q) { return q.fell; }) };
  };
  // His settings for the next night: yours, and ordinary where nothing is known. He has no wounds and has read nothing
  A.become = function (tale) { var f = A.file(tale).m, m = { agg: 1, ada: 0, mem: 0, com: 0, mor: 0, pain: 0, hurt: {}, lie: 0 }, k; for (k in f) if (k !== 'lie' && k !== 'hurt' && f[k] !== null) m[k] = f[k]; return m; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
