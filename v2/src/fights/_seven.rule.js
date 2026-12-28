// SHOW ME MY RIVAL 2.0 - fight 7 as a whole (R.Seven, pure): how its stages are put together from the six endings,
// what each stage hands to R.Rule.newFight, and what falling in a stage costs. Text: FIGHT7.md beside INTERFACES.md.
//
// An ending is the blow that put him down: 'S' a kill, 'G' a mercy, 'F' a betrayal. Six of them, fights 1 to 6.
//   The form: hunt (mostly kills), duel (mostly mercies), liar (mostly betrayals); tied kinds: the later one wins.
//             cruel: never spared, with at least CRUEL kills and CRUEL betrayals.
//   Stages 1 to 5, in the order of the endings: an ending of the form's kind is a stage under the form's sentence, one
//   step harder each time. Any other ending is a slip: that room's own sentence, with the body he had there. At most
//   SLIPS of them: the oldest fade and are fought as the form.
//   Stage 6 is always the form's, at its highest step, and his blows carry the six endings: each ending makes both of
//   his blows of that kind hit ECHO harder. A sixth ending of another kind only sets the place.
//   Six endings of one kind: no slips, and a seventh stage that nobody else sees.
// A form's thread registers its steps:   R.Seven.form('hunt', { steps: [ { sentence:'hunt.steps', room:{...}, cfg:{...}, fight:'hunt1' }, ... ] })
// A room's thread registers its slip:    R.Seven.slip('feast', { sentence:'feast', room:{...}, cfg:{...}, fight:'feast' })
// A form may add hooks for a secret that runs through the whole fight (the liar's one lie):
//   begin(plan, rng) -> state (plain JSON) ; arm(st, state) -> st ; after(state, F) ; choose(F, rng, opts) ; view(F)
// This file loads first in fights/ (its name begins with _), so every form and room can register when it loads.
// A step may carry one line of its own (`line`) for the one thing it changes about the form's rule through room or cfg.
// A step that is not there yet falls back to the highest one that is, and at last to the shared rule alone.
(function (R) {
  'use strict';
  var KINDS = ['S', 'G', 'F'], FORM = { S: 'hunt', G: 'duel', F: 'liar' }, ROOMS = ['nave', 'tower', 'kiln', 'wake', 'feast', 'moon'];
  var TUNE = {
    CRUEL: 2, SLIPS: 3,
    ECHO: 0.5,      // stage 6: every second ending of a kind (rounded up) adds 1 to both of his blows of that kind
    FLOOR: 3,       // getting up: never under 1/FLOOR of your health
    REST: 30,       // health given back between stages (never above full): every stage starts whole, as every fight does
    MEND: 1,        // tears mended by a won stage (rule sheet v7)
    DEATH: 1, DEATHS: 3, BEFORE: 3,   // each fall gives him this much more health in every later stage, never in the stage you fell in: at most DEATHS from falls inside fight 7 and BEFORE from deaths in fights 1 to 6 (rule sheet v8)
    HPR: [14, 16, 18, 20, 22, 24, 26],   // his health by stage, unless the stage's own definition sets it
    PAGES: 2        // what he may learn from your falls in one stage
  };
  var forms = {}, slips = {};

  function ok(e) { return Array.isArray(e) && e.length === 6 && e.every(function (k) { return KINDS.indexOf(k) >= 0; }); }
  function count(e) { var n = { S: 0, G: 0, F: 0 }; e.forEach(function (k) { n[k]++; }); return n; }
  function most(e, kinds) {      // the most frequent of `kinds`; tied, the one that came last
    var n = count(e), best = null;
    kinds.forEach(function (k) { if (!n[k]) return; if (!best || n[k] > n[best] || n[k] === n[best] && e.lastIndexOf(k) > e.lastIndexOf(best)) best = k; });
    return best;
  }
  function formOf(e) {
    var n = count(e);
    if (!n.G && n.S >= TUNE.CRUEL && n.F >= TUNE.CRUEL) return { id: 'cruel', kind: most(e, ['S', 'F']) };
    var k = most(e, KINDS); return { id: FORM[k], kind: k };
  }
  // PUBLIC: the plan of the whole fight, or null for anything that is not six of S, G, F.
  // form: the fight's form where something else than the endings decides it (the fortress: the height you come out at)
  function of(e, form) {
    if (!ok(e)) return null;
    var f = form ? { id: form, kind: { hunt: 'S', duel: 'G', liar: 'F' }[form] || most(e, ['S', 'F']) || 'S' } : formOf(e), stages = [], i, sl = [], step = 0, pure = e.every(function (k) { return k === e[0]; }) && f.kind === e[0];
    for (i = 0; i < 5; i++) if (e[i] !== f.kind) sl.push(i);
    sl = sl.slice(Math.max(0, sl.length - TUNE.SLIPS));
    for (i = 0; i < 6; i++) {
      var slip = sl.indexOf(i) >= 0;
      stages.push({ n: i + 1, room: ROOMS[i], ending: e[i], kind: slip ? 'slip' : i === 5 ? 'last' : 'form', step: slip ? 0 : ++step,
        place: slip || i === 5 && e[i] !== f.kind ? ROOMS[i] : null, faded: !slip && i < 5 && e[i] !== f.kind });
    }
    // A form may have fewer stages of its own than six (form(id, { count: 4 })): then only count - 1 of its stages stand
    // before the last one, every returning room stays, and there is no stage beyond. Dropped first: stages whose ending
    // differed and faded, then the latest ones, so the form's first stage is always played.
    var cnt = (forms[f.id] || {}).count;
    if (cnt > 0 && cnt < 6) {
      var own = stages.filter(function (x) { return x.kind === 'form'; }), drop = own.filter(function (x) { return x.faded; }).concat(own.filter(function (x) { return !x.faded; }).reverse());
      drop = drop.slice(0, Math.max(0, own.length - (cnt - 1)));
      stages = stages.filter(function (x) { return drop.indexOf(x) < 0; }); step = 0;
      // its stages in order; where the rooms leave no place for all, `skip` says which go first (else the latest before the last)
      var play = [], sk = ((forms[f.id].skip) || []).slice(), want = stages.filter(function (x) { return x.kind !== 'slip'; }).length;
      for (i = 1; i <= cnt; i++) play.push(i);
      for (i = cnt - 1; i > 1; i--) if (sk.indexOf(i) < 0) sk.push(i);
      while (play.length > want) play.splice(play.indexOf(sk.shift()), 1);
      for (i = 0; i < stages.length; i++) { stages[i].n = i + 1; if (stages[i].kind !== 'slip') stages[i].step = step = play.shift(); }
    } else if (pure) stages.push({ n: 7, room: null, ending: e[0], kind: 'beyond', step: ++step, place: null, faded: false });
    return { form: f.id, kind: f.kind, pure: pure, steps: step, slips: sl.length, endings: e.slice(), echo: count(e), stages: stages };
  }

  function form(id, def) { if (def) forms[id] = def; return forms[id] || null; }
  function slip(room, def) { if (def) slips[room] = def; return slips[room] || null; }
  function copy(o) { return o ? JSON.parse(JSON.stringify(o)) : {}; }

  // PUBLIC: what stage n (from 1) of `plan` hands to R.Rule.newFight. carry: { hp, max, marks, tears } of the player now.
  // -> { opts (for newFight), sloppy, depth, fight (an R.Fights id or null), stage (the plan's entry), missing (true if a fallback was used) }
  function stage(plan, n, carry, state) {
    var s = plan.stages[n - 1], def = null, missing = false, row = R.Ladder[7], c = carry || {};
    if (!s) return null;
    if (s.kind === 'slip') { def = slips[s.room]; missing = !def; }
    else { var st = (forms[plan.form] || {}).steps || []; def = st[s.step - 1]; if (!def) { missing = true; def = st[st.length - 1] || null; } }
    def = def || {};
    var cfg = copy(def.cfg), r = { hp: (def.hpR || TUNE.HPR[n - 1] || row.hpR) + (Math.min(TUNE.DEATHS, c.deaths || 0) + Math.min(TUNE.BEFORE, c.before || 0)) * TUNE.DEATH };
    var fd = forms[plan.form], last = s.kind === 'last' || s.kind === 'beyond';
    if (last && !(fd && fd.echo)) {
      r.slots = R.Cfg.hand.map(function (k) { return { k: k, spent: false, bonus: Math.ceil(TUNE.ECHO * plan.echo[k]) }; });
    }
    var max = c.max || R.Cfg.hpP;
    var out = { opts: { id: 'seven.' + n, sentence: def.sentence || null, cfg: cfg, room: copy(def.room),
        p: { hp: Math.min(max, c.hp || max), max: max, marks: copy(c.marks), tears: copy(c.tears) }, r: r },
      sloppy: def.sloppy === undefined ? row.sloppy : def.sloppy, depth: def.depth || 3, fight: def.fight || null, stage: s, missing: missing, line: (!missing && def.line) || null };
    // What the six endings do in the last stage: heavier blows, unless the form says it its own way (echo(plan, out) -> lines).
    if (last) out.echo = fd && fd.echo ? fd.echo(plan, out) : ['S', 'G', 'F'].map(function (k) { var b = Math.ceil(TUNE.ECHO * plan.echo[k]); return b ? 'HIS ' + R.NAME[k] + 'S HIT ' + b + ' HARDER.' : ''; }).filter(Boolean);
    if (fd && fd.arm && state) out = fd.arm(out, state) || out;
    return out;
  }
  // PUBLIC: the form's own state for one whole fight 7 (null if it keeps none), and what it does after a stage or a fall.
  function begin(plan, rng) { var fd = forms[plan.form]; return fd && fd.begin ? fd.begin(plan, rng) : null; }
  function after(plan, state, F) { var fd = forms[plan.form]; if (fd && fd.after && state) fd.after(state, F); return state; }
  // PUBLIC: his choice and what the player's side may see, through the form if it has a say (the liar), else as always.
  function choose(plan, F, rng, opts) { var fd = forms[plan.form]; return fd && fd.choose && F.sentence && F.sentence.indexOf(plan.form) === 0 ? fd.choose(F, rng, opts) : R.Mind.choose(F, rng, opts); }
  function view(plan, F) { var fd = forms[plan.form]; return fd && fd.view && F.sentence && F.sentence.indexOf(plan.form) === 0 ? fd.view(F) : F; }
  // PUBLIC: a stage is won. What you carry into the next one. entry: what you carried into this one (it holds the falls).
  function rest(F, entry) {
    var t = copy(F.p.tears), m = TUNE.MEND, i, e = entry || {};
    for (i = 0; i < 3 * 9 && m > 0; i++) { var k = KINDS[i % 3]; if (t[k] > 0) { t[k]--; m--; } }
    return { hp: Math.min(F.p.max, F.p.hp + TUNE.REST), max: F.p.max, marks: copy(F.p.marks), tears: t, deaths: Math.min(TUNE.DEATHS, (e.deaths || 0) + (e.fell || 0)), before: e.before || 0 };
  }
  // PUBLIC: you fell in a stage. entry: what you carried into it. falls: how often you have fallen in it, this one included.
  // You get up where the stage began, never under a share of your health. He keeps what he learned.
  function again(entry, falls) {
    var floor = Math.ceil(entry.max / TUNE.FLOOR), out = copy(entry);
    out.hp = Math.max(entry.hp, floor); out.fell = (entry.fell || 0) + 1;      // paid in the stages after this one, never here
    return { carry: out, lifted: entry.hp < floor, pages: Math.min(falls, TUNE.PAGES), short: falls > 1 };
  }

  R.Seven = { TUNE: TUNE, ROOMS: ROOMS, KINDS: KINDS, of: of, formOf: formOf, form: form, slip: slip, stage: stage, rest: rest, again: again, begin: begin, after: after, choose: choose, view: view };
  // What is built so far: the hunt's first step and the Kiln as a slip.
  if (R.Rule && R.Rule.sentence) { form('hunt', { steps: [{ sentence: 'hunt.steps', fight: 'hunt1' }] }); slip('kiln', { sentence: 'kiln', fight: 'kiln' }); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
