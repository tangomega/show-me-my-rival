// SHOW ME MY RIVAL 2.0 - what a person needs around the fights: the menu in the corner of every scene (R.NightMenu), the list of all fights ('nlist'),
// and the notes a play tester can copy and send (R.Notes). The menu stands over any scene: while it is open the clock of the game stands still.
(function (R) {
  'use strict';
  var E, S = R.Soot, M = R.NightMenu = { open: false }, Notes = R.Notes = {}, OLD = { title: 1, nlist: 1, njournal: 1 }, W = 20, H = 17, held = null, wasOn = false, pages = null, at = 0, told = [], toldOf = null, msg = null, scale = 1;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function T(g, s, x, y, c, a) { R.NightUI.T(g, s, x, y, c, a); }

  // ------------------------------------------------------------------ notes: a line for each thing that happened, the last 160 of them, in the save
  function list() { var d = R.Save.data; return d.notes && d.notes.push ? d.notes : (d.notes = []); }
  Notes.add = function (s) { var l = list(); l.push(String(s).slice(0, 260)); if (l.length > 160) l.splice(0, l.length - 160); R.Save.commit(); };
  Notes.text = function () { return ['SHOW ME MY RIVAL, PLAY TEST ' + (R.BUILD || ''), 'SCREEN ' + window.innerWidth + 'X' + window.innerHeight + ' AT ' + (window.devicePixelRatio || 1) + ', ' + (navigator.maxTouchPoints ? 'TOUCH' : 'MOUSE')].concat(list()).join('\n'); };
  // Into the clipboard; where the browser refuses, the text is shown in a field to be copied by hand. say(true|false)
  Notes.copy = function (say) {
    var t = Notes.text(), f = function () { field(t); say(false); };
    try { navigator.clipboard.writeText(t).then(function () { say(true); }, f); } catch (e) { f(); }
  };
  function field(t) {
    var d = document.createElement('div'), a = document.createElement('textarea'), b = document.createElement('button'); d.style.cssText = 'position:fixed;inset:0;z-index:20;background:#07080d;padding:calc(12px + env(safe-area-inset-top)) 12px 12px;display:flex;flex-direction:column;gap:10px;touch-action:auto';
    a.value = t; a.readOnly = true; a.setAttribute('aria-label', 'Your play notes'); a.style.cssText = 'flex:1;background:#ece4d6;color:#07080d;border:0;padding:10px;font:16px/1.4 ui-monospace,Menlo,Consolas,monospace;-webkit-user-select:text;user-select:text;touch-action:auto'; b.textContent = 'CLOSE'; b.style.cssText = 'height:48px;border:0;background:#ece4d6;color:#07080d;font:bold 16px ui-monospace,Menlo,Consolas,monospace';
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'keydown'].forEach(function (n) { d.addEventListener(n, function (e) { e.stopPropagation(); }); });
    b.onclick = function () { d.remove(); }; d.appendChild(a); d.appendChild(b); document.body.appendChild(d); a.focus(); a.select();
  }
  window.addEventListener('error', function (e) { try { Notes.add('ERROR ' + (e.message || '') + ' ' + String(e.error && e.error.stack || '').split('\n').slice(1, 3).join(' ').replace(/\(?(file|https?|blob):[^\s)]*?(:\d+:\d+)\)?/g, '$2') + ' IN ' + (E && E.sceneName)); } catch (x) { /* nothing to write on */ } });

  // ------------------------------------------------------------------ the menu
  function rows() {
    var on = !R.Save.data.settings.muted, l = [{ id: 'go', s: 'GO ON' }, { id: 'how', s: 'THE RULES AGAIN' }, { id: 'file', s: 'MY JOURNAL ON HIM' }, { id: 'mute', s: on ? 'SOUND: ON' : 'SOUND: OFF' }, { id: 'notes', s: 'COPY MY PLAY NOTES' }, { id: 'out', s: R.NightGame.testing ? 'LEAVE THIS FIGHT' : 'TO THE TITLE. IT IS SAVED' }], h = 22, y = Math.round((E.H - l.length * (h + 5)) / 2) + 8;
    l.forEach(function (b, i) { b.x = 8; b.w = 164; b.h = h; b.y = y + i * (h + 5); b.soft = i > 0; }); return l;
  }
  function corner() { return { x: 180 - W, y: (E.safe.top || 0) + (E.sceneName === 'npath' ? 3 : 34), w: W, h: H }; }      // on the map it stands in the row of the heading, so that it covers no room
  function inCorner(x, y) { var c = corner(); return x >= c.x - 5 && x <= 185 && y >= c.y - 4 && y < c.y + H + 5; }
  function rules() {
    var sc = R.Scenes[E.sceneName], n = E.sceneName, F = sc && sc.F, l = [{ l: ['THREE BLOWS'], p: function (g, x, y) { R.NightUI.ring(g, x, y); } }], add = function (c) { if (!l.some(function (q) { return q.l[0] === c[0] && q.l[1] === c[1]; })) l.push({ l: c }); };
    if (n === 'nfight' && F) {
      R.NightGame.rules(sc.o.room, F).forEach(function (c) { add(c[0]); });
      if (F.watch) { add(['HIS BODY', 'HE LEANS BACK: A STRIKE. HE SINKS LOW: A GUARD. HE LEANS IN: A FEINT.']); add(['HIS HIPS', 'HIS SWORD CAN SHOW ANOTHER BLOW. BELIEVE HIS HIPS.']); add(['THE MOMENT', 'THE SOONER YOU ANSWER, THE DEEPER YOU CUT. BUT NEVER BEFORE HE BEGINS.']); if (toldOf === key()) told.forEach(add); return l; }
      add(['THE CARDS', 'THE CUTS NEXT TO A SIGN ARE HOW MANY OF THAT BLOW ARE LEFT. ABOVE STANDS WHAT HE HAS LEFT.', 'WHEN ONE OF YOU HAS ONLY ONE KIND LEFT, YOU BOTH GET A NEW HAND.']);
    }
    if (n === 'npath' && R.First.of(sc.P) < R.First.L.ALL) { l = []; R.First.told(sc.P).forEach(add); if (!l.length) l.push({ l: ['TWO DOORS', 'TOUCH THE ONE YOU WANT.'] }); }      // only what has been told so far
    else if (n === 'npath') { add(['TWO DOORS', 'TOUCH A DOOR TO GO THROUGH IT. THE CUTS ARE ITS DANGER, 1 TO 5.', 'YOU GET WHAT LIES BEHIND YOUR DOOR. HE COMES THROUGH THE OTHER ONE AND GETS WHAT LIES THERE.', 'IT LASTS TWO FIGHTS.']); add(['DANGER', 'HIGH ROOMS ARE EASIER, LOW ROOMS ARE HARDER. FROM 2 ON A ROOM HOLDS TWO THINGS.', '3: ONE STAYS YOURS ALL NIGHT, ALSO WHEN YOU FALL. 4: BOTH STAY. 5: A TROPHY FOR THE LAST FIGHT. YOU CAN KEEP THREE, THE OLDEST GOES FIRST.', 'LEAVE A 5 TO HIM, AND HE IS STRONGER IN THE LAST FIGHT.', 'YOU CAN SLIP PAST A 4 OR A 5, TWICE A NIGHT. THEN HE GETS WHAT LIES BEHIND BOTH DOORS.']); add(['THE FLOOR', 'BREAK HIM TWICE, AND IT GIVES WAY: YOU SINK ONE FLOOR. LET HIM UP TWICE, AND YOU RISE ONE.', 'ONE OF EACH AND NOTHING MOVES. A BETRAYAL MOVES NOTHING.', 'THE DOORS CAN TAKE YOU THE OTHER WAY.']); add(['THE NIGHT', 'SIX ROOMS, AND THEN HIM. WHERE YOU COME OUT DECIDES WHO HE IS: AT THE PEAK THE DUEL, AT THE BOTTOM THE CRUEL.', 'BETWEEN THEM IT IS THE HUNT IF YOU BROKE HIM MORE THAN YOU BETRAYED HIM, ELSE THE LIAR.', 'IF YOU FALL, YOU LOSE WHAT YOU CARRY, AND THE FORTRESS MOVES. YOU KEEP THE ROOMS YOU HAVE WON.']); }
    if (toldOf === key()) told.forEach(add); return l;
  }
  function key() { var sc = R.Scenes[E.sceneName] || {}; return E.sceneName + (sc.o && (sc.o.room || sc.o.i) || ''); }
  M.show = function () { if (M.open) return; M.open = true; pages = null; msg = null; held = null; scale = E.timeScale; E.timeScale = 0; sfx('page'); };
  M.hide = function () { if (!M.open) return; M.open = false; pages = null; E.timeScale = scale; };
  function press(id) {
    if (id === 'go') { sfx('select'); M.hide(); } else if (id === 'how') { sfx('page'); pages = rules(); at = 0; }
    else if (id === 'file') { sfx('page'); pages = []; [false, true].forEach(function (you) { var q = R.NightGame.journal(), n = R.NightWatch.on && !q.apex ? R.Journal.leaves({ self: you }) : 1, i; for (i = 0; i < n; i++) pages.push({ j: Object.assign({}, q, { self: you, leaf: i, menu: true }) }); }); at = 0; }
    else if (id === 'mute') { var s = R.Save.data.settings; s.muted = !s.muted; R.NightGame.mute(); R.Save.commit(); sfx('select'); }
    else if (id === 'notes') { sfx('select'); msg = '...'; Notes.copy(function (ok) { msg = ok ? 'COPIED. PASTE THEM TO WHOEVER SENT YOU.' : 'COPY THEM OUT OF THE FIELD.'; }); }
    else if (id === 'out') { sfx('back'); M.hide(); E.timeScale = 1; R.NightGame.title(); }
  }
  function away() { var s = R.Scenes.npath; return E.sceneName === 'npath' && !!(s.sheet || s.far && !s.o.far && !s.o.end || s.card && !s.o.far); }      // a sheet lies over the corner
  function draw(g) {
    var c = corner(), l, i, q; if (!M.open) { if (away()) return; S.paper(g, c.x + 1, c.y, W + 4, H, 77, { kind: held === 'corner' ? 2 : 3 }); for (i = 0; i < 3; i++) R.D.rect(g, c.x + 7, c.y + 5 + i * 3, 8, 1, S.BONE); return; }
    if (pages) { q = pages[at]; if (q.j) { R.Journal.draw(g, q.j, 9, E.H - 18); T(g, at + 1 >= pages.length ? 'TAP TO CLOSE' : pages[at + 1].j.self && !q.j.self ? 'TAP FOR MY OWN FILE' : (at + 1) + ' OF ' + pages.length, 90, E.H - 12, S.BONE, 'center'); return; } g.globalAlpha = 0.75; R.D.rect(g, 0, 0, 180, E.H, S.INK); g.globalAlpha = 1; R.NightUI.card(g, q.l, { pic: q.p }); T(g, (at + 1) + ' OF ' + pages.length, 90, E.H - 16 - (E.safe.bottom || 0), S.BONE, 'center'); return; }
    g.globalAlpha = 0.92; R.D.rect(g, 0, 0, 180, E.H, S.INK); g.globalAlpha = 1; l = rows(); S.big(g, 'STAND STILL', 90, l[0].y - 27, 16, S.WHITE, { align: 'center' }); for (i = 0; i < l.length; i++) R.NightMap.button(g, l[i], held === l[i].id);
    if (msg) T(g, msg, 90, l[l.length - 1].y + 28, S.BONE, 'center');
  }
  function quiet(sc) { return E.trans || E.fading; }
  M.wrap = function (name, sc) {                                      // every scene but the title: the corner is ours, and while the menu is open all of it
    var d0 = sc.draw, dn = sc.down, up = sc.up, mv = sc.move, ke = sc.key;
    sc.draw = function (g) {
      if (d0) d0.call(sc, g); if (E.sceneName !== name) return; if (toldOf !== key()) { toldOf = key(); told = []; }
      if (sc.cardLines && told.indexOf(sc.cardLines) < 0) told.push(sc.cardLines); draw(g);
    };
    sc.down = function (x, y) { if (M.open) { held = pages ? 'page' : R.NightMap.hitB(rows(), x, y); return true; } if (inCorner(x, y) && !quiet() && !away()) { held = 'corner'; return true; } held = null; return dn ? dn.call(sc, x, y) : undefined; };
    sc.move = function (x, y) { if (M.open || held) return; if (mv) mv.call(sc, x, y); };
    sc.up = function (x, y) {
      var h = held; held = null; if (M.open) { if (pages) { if (h && x > -999) { sfx('page'); if (++at >= pages.length) pages = null; } return; } if (h && R.NightMap.hitB(rows(), x, y) === h) press(h); return; }
      if (h === 'corner') { if (inCorner(x, y)) M.show(); return; } if (up) up.call(sc, x, y);
    };
    sc.key = function (k) { var l; if (M.open) { if (pages) { if (++at >= pages.length) pages = null; return; } l = rows()[+k - 1]; if (l) press(l.id); else if (/^(Escape|esc|m|x|back)$/i.test(k)) press('go'); return; } if (k === 'm' || k === 'M' || k === 'Escape') { M.show(); return; } if (ke) ke.call(sc, k); };
  };
  M.boot = function () { E = R.Engine; for (var n in R.Scenes) if (!OLD[n]) M.wrap(n, R.Scenes[n]); };

  // ------------------------------------------------------------------ every fight by itself: pick one, fight it, come back here. The night you are in is left alone
  var END = [['hunt', 'THE HUNT'], ['duel', 'THE DUEL'], ['liar', 'THE LIAR'], ['cruel', 'THE CRUEL']];
  var li = {
    enter: function (o) {
      E = R.Engine; li.o = o || {}; li.gone = false; li.p = null; var ids = Object.keys(R.Path.ROOMS).filter(function (k) { return !R.NightWatch.on || R.NightWatch.FIGHT[k]; }), top = (E.safe.top || 0) + 30, bot = E.H - 27 - Math.min(8, E.safe.bottom || 0), h, i, n; ids.sort(function (a, b) { return R.Path.ROOMS[a].name.replace(/^THE /, '') < R.Path.ROOMS[b].name.replace(/^THE /, '') ? -1 : 1; });
      n = Math.ceil(ids.length / 2) + 2; h = Math.min(24, Math.floor((bot - top - 26) / n)); li.top = top; li.b = [];
      li.end = R.NightWatch.on ? END.slice(0, 3) : END; li.end.forEach(function (q, k) { li.b.push({ id: '7' + q[0], s: q[1], x: 3 + (k % 2) * 88, y: top + 10 + (k >> 1) * h, w: 86, h: h - 2 }); }); li.y2 = top + 12 + Math.ceil(li.end.length / 2) * h;
      if (R.NightGame.counted) ids.push('outer');                                                // the lesson stands last; it teaches the counting fights only
      ids.forEach(function (id, k) { li.b.push({ id: id, s: id === 'outer' ? 'HOW TO FIGHT' : R.Path.ROOMS[id].name.replace(/^THE /, ''), x: 3 + (k % 2) * 88, y: li.y2 + 11 + (k >> 1) * h, w: 86, h: h - 2, soft: true }); }); li.b.push({ id: 'back', s: 'BACK', x: 3, y: bot, w: 174, h: 21 });
      try { R.Audio.music('title', 1); } catch (e) { /* silent */ }
    },
    update: function () {},
    draw: function (g) { var i; R.D.rect(g, 0, 0, 180, E.H, S.INK); S.big(g, 'PICK A FIGHT', 90, (E.safe.top || 0) + 7, 16, S.WHITE, { align: 'center' }); T(g, li.end.length > 1 ? 'THE SEVENTH FIGHT, FOUR OF THEM' : 'THE LAST FIGHT', 90, li.top, S.BONE, 'center'); T(g, 'THE ROOMS', 90, li.y2 + 1, S.BONE, 'center'); for (i = 0; i < li.b.length; i++) R.NightMap.button(g, li.b[i], li.p === li.b[i].id); },
    down: function (x, y) { li.p = R.NightMap.hitB(li.b, x, y); },
    up: function (x, y) { var k = R.NightMap.hitB(li.b, x, y), p = li.p; li.p = null; if (!k || k !== p || li.gone) return; li.gone = true; sfx('select'); li.o.done(k); },
    key: function (k) { if (/^(Escape|esc|back|x)$/i.test(k) && !li.gone) { li.gone = true; li.o.done('back'); } }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nlist = li;
})(globalThis.RIVAL = globalThis.RIVAL || {});
