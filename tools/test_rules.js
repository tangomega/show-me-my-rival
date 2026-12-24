// Resolved-config rule lint (tools only: it changes nothing under src/).
//
// Walks five seventh fights (FIGHTS: every opening and every movement between them), plus duels 1-6, through the real R.Run.create / startDuel / startPhase.
// The rules of each fight are read off the duel those functions build (R.Combat.callsOf, mimic, stance, floor),
// never rebuilt from the table; the look and the rule cards come from R.Run.cfg(run, duel). Checks:
//   (a) every live rule's card is shown at or before the first fight where the rule goes live
//   (b) every card fits the card panel: name <= 150 px, line <= 2 lines at 140 px, every glyph exists,
//       and every card id a face names exists in R.Text.rules (a failure names the faces that use the card)
//   (c) face text: R.Text.bosses name / icon / line, boss_<id>_intro, and seventh_m<id> taunts for every movement
//   (d) the resolved look is known (who, mask, arena, music, change), cfg and duel agree on each rule,
//       and no table or cfg field is unclassified
//   (e) Mirror Rule: a mimic fight makes no calls
//   (f) a shown stance is never fixed: every stance-shown fight has 0 < honesty base < 1
// plus a static anchor on the scene's rule-card schedule, and a static sim/screen information parity check:
//   - the modeled expressions are read from tools/sim.js and src/scenes/duel.js and evaluated over a grid of states
//     against one SPEC;
//   - the sim's view is pinned whole: every field it writes is either modeled (written exactly once, as an
//     unconditional statement in the player's window) or public with its exact right-hand side in VIEW_PUBLIC; no
//     alias, computed access or extra call may reach view, and the only bot reads of the seal are pinned;
//   - the scene's screen fields written from the seal, and its reads of the seal before the buttons light, are pinned
//     as multisets, so a second (conditional) write or a read through a local FAILs.
//   It is a static check: code that reaches the seal by a route these patterns do not name is not seen.
// Self-tests at the end prove each check can fail (in-memory mutations, restored before exit). A self-test whose
// target is gone from the source is skipped with an INFO line (the main pass FAILs on the same gap).
//
// Output: "FAIL [...] ..." lines, one "KNOWN <id> <push>: ..." row per known-open defect (ids registered in
// tools/known.json), "INFO <id>: ..." lines, and a last summary line. Exit 1 on any FAIL, including an exception
// (printed as "FAIL [load|run] <message>", stack on stderr). Deterministic; writes nothing; runs no sim; makes no
// network request.
//   node tools/test_rules.js [--verbose]        --verbose also prints the resolved table
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const VERBOSE = process.argv.includes('--verbose');
const MODULES = ['core/rng.js', 'art/palette.js', 'art/pix.js', 'art/font.js', 'art/sprites.js', 'text/strings.js', 'text/taunts.js',
  'text/dossier.js', 'text/forge.js', 'text/karma.js', 'text/things7.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/pages.js', 'game/altar.js', 'game/weigh7.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/scenes7.js', 'game/run.js'];
let R = null;
function loadModules() {
  for (const f of MODULES) require(path.join(SRC, ...f.split('/')));
  R = globalThis.RIVAL;
  if (!R || !R.Run || !R.Combat || !R.Text || !R.Font || !R.Brain) throw new Error('the src modules did not define RIVAL.Run / Combat / Text / Font / Brain');
}

function norm(s) { return String(s).replace(/\r\n?/g, '\n'); }
function norm1(s) { return String(s).replace(/\s+/g, ' ').trim(); }
function readText(...parts) { return norm(fs.readFileSync(path.join(...parts), 'utf8')); }
function str(v) { return typeof v === 'string' && v.length > 0; }
function cellOf(f) { return f.face + ' d' + f.n + 'p' + f.k; }
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
// Source text without comments. With blankStrings every string literal becomes '' (a quoted word is never read as
// code). Line breaks are kept. A quote left open (a regex literal, say) ends at the line break.
function codeOnly(text, blankStrings) {
  let out = '', i = 0, q = null, block = false;
  while (i < text.length) {
    const c = text[i], d = text[i + 1];
    if (block) { if (c === '*' && d === '/') { block = false; i += 2; } else { if (c === '\n') out += '\n'; i++; } continue; }
    if (q) {
      if (c === '\n') { q = null; out += '\n'; i++; continue; }
      if (c === '\\') { if (!blankStrings) out += c + (d || ''); i += 2; continue; }
      if (c === q) { q = null; out += c; i++; continue; }
      if (!blankStrings) out += c;
      i++; continue;
    }
    if (c === '/' && d === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { block = true; i += 2; continue; }
    if (c === "'" || c === '"' || c === '`') q = c;
    out += c; i++;
  }
  return out;
}
// Multiset difference, for pinned lists.
function msDiff(got, want) {
  const left = want.slice(), added = [];
  for (const x of got) { const i = left.indexOf(x); if (i >= 0) left.splice(i, 1); else added.push(x); }
  return 'new ' + JSON.stringify(added) + ', gone ' + JSON.stringify(left);
}

// ================================================================================================ tables
// The seventh fights walked ("face" in a row is their name). Between them: every lead, every movement, a wheel with and
// without a bleed blade. checkFights() fails when R.Run has a lead or a movement that none of them holds.
const FIGHTS = [
  { id: 'S', lead: 'S', form: [1, 2, 3, 4], wheel: 'SSSSGF' }, { id: 'G', lead: 'G', form: [1, 5, 6, 4], wheel: 'GGGSFB' },
  { id: 'F', lead: 'F', form: [1, 7, 2, 4], wheel: 'FFFFFF' }, { id: 'even', lead: 'even', form: [1, 6, 7, 4], wheel: 'SGFSGF' },
  { id: 'six', lead: 'G', form: [8, 5, 2, 4], wheel: 'SGFBSG' },      // the second opening
  { id: 'new', lead: 'even', form: [1, 11, 12, 4], wheel: 'GSFGSF' }
];
// Rows expected from the walk: 6 fights x (6 duels + 4 acts).
const ROWS_EXPECTED = 60;

// Which rule cards (R.Text.rules ids) explain each live rule. A live rule needs one of them shown first.
const RULE_CARDS = {
  calls: ['called_shot'],
  'floor=1': ['embers', 'bell_1', 'reflection', 'hours'],
  act1: ['balance'], wheel: ['wheel'], edge: ['edge'], scar: ['scars'], act2: ['law_one_lie', 'law_one_truth', 'law_no_repeat', 'law_echo'], act3: ['thief'], act4: ['open_mind'], act5: ['toll'], act6: ['wager'], act7: ['late'], act11: ['scale'], act12: ['page'], act8: ['six'], learn: ['learn'], burn: ['burn'], returns: ['returns'],
  'floor=2': ['bell_2'],
  'floor=3': ['bell_3'],
  'stance=none': ['blank'],
  mimic: ['likeness', 'reflection'],
  copyBoons: ['borrower', 'reflection'],
  'innate:painted_smile': ['jester'],
  'innate:thorned_guard': ['mourner'],
  fortify: ['mourner', 'bulwark']
};
// The scene's card schedule (src/scenes/_altar.js): rule cards appear only in duel 7, the first movement's from its intro
// and each later movement's from its arrival (cfg.cards): one card a movement, the place's own rule, while the buttons are lit.
// Every other card goes to the ? page; the ones in cfg.later when their thing first happens (R.Run.tell, asked before the seal
// and after the resolve). Those in R.Run.COUNTED go nowhere: the buttons' numbers say them. The anchor below fails if the
// scene's card call sites change.
function shownAt(row, D) {
  return row.n === 7 ? (D.cards || []).concat((D.later || []).map(x => x.card), D.act === 6 ? ['strings'] : [], D.fives ? ['five_S', 'five_G', 'five_F'] : [], D.act === 1 || D.act === 8 ? ['lesson'] : []).filter(id => own(R.Text.rules, id)) : [];
}
// Every line in src/ (outside src/text) that shows or reads rule cards, comments stripped. Matched by text.
const CARD_SITES = [
  "scenes/_altar.js: cards(['all_back']);",
  "scenes/_altar.js: cards(['five_' + k]); read();",
  "scenes/_altar.js: else if (e.t === 'half') { yield* soul.turn(e); cards([(S.duel.altar.hunt ? 'half_H' : 'half_' + e.k) + e.stage]); read(); }",
  "scenes/_soul7.js: if (hunt7.on()) { S.bub = null; api.read(); turnOf = R.Text.rules['half_H' + e.stage]; E.flash(19, 0.12); turning = false; yield* st.quick(hunt7.turn(e.stage)); turnOf = null; return; }",
  "scenes/_soul7.js: turnOf = R.Text.rules['half_' + e.k + e.stage]; yield* st.quick(R.Turn7(st, e.k, api.steps(e.stage))); turnOf = null;",
  "scenes/_altar.js: if (run.lesson7 && kept && run.lesson7 !== '-') cards(['lesson']);",
  'scenes/_altar.js: cards(R.Run.tell(run, duel, null));',
  'scenes/_altar.js: cards(S.form.cards);',
  'scenes/_altar.js: cards(S.form.cards);',
  'scenes/_altar.js: read(); stripT = 0; cards(S.form.cards); return;',
  'scenes/_altar.js: id = ids[i]; if (!(R.Text.rules || {})[id] || R.Run.COUNTED[id] || quiet.indexOf(id) >= 0 || told7()[id] === 2) continue;',
  'scenes/_altar.js: function cards(ids) {',
  'scenes/_altar.js: if (!duel.over) cards(told);',
  "scenes/_altar.js: if (a.knot) { cards(['strings']); told7().strings = told7().strings || 1; }",
  'scenes/_altar.js: for (var k = 1; k < S.duel.phase; k++) cards((R.Run.cfg(run, { n: 7, phase: k }).cards || []).filter(lasting));',
  'scenes/_altar.js: cards(R.Run.laterOf(run, S.duel.phase).filter(function (id) { return told7()[id] === 1; }));',
  'scenes/_altar.js: due = null; cards(S.form.cards);',
  "scenes/_altar.js: if (id === 'returns' && a.rule) c = { name: ui('act_' + a.rule) + ' RETURNS', line: R.Text.rules[a.rule === 2 ? 'law_' + run.law : a.rule === 5 ? 'toll' : a.rule === 6 ? 'wager' : 'late'].line };",
  'scenes/_altar.js: var id = due, c = R.Text.rules[id], a = S.duel.altar;',
  'scenes/_learn.js: var out = [], t = duel.trial, x, ids = [], k, c, told = run.told7 || {}, all = R.Text.rules || {};'
];

const WHO_KNOWN = ['rival', 'rival2', 'mirror'];
const CHANGE_KNOWN = [null, null, 'fall', 'cut', 'unmask', 'toll', 'wager', 'mirror', null, null, null, 'fall', 'cut'];        // by the movement entered (cfg.act)
const STANCE_KNOWN = [null, 'none'];
const CFG_KEYS = ['n', 'name', 'rivalHp', 'exploit', 'honesty', 'tau', 'rivalBoons', 'variant', 'phase', 'phases', 'last', 'floor', 'calls',
  'stance', 'mimic', 'innate', 'fortify', 'copyBoons', 'heal', 'who', 'mask', 'arena', 'witch', 'music', 'change', 'cards', 'later', 'act', 'swap', 'law', 'maxR', 'hard', 'room', 'ramp'];      // ramp: the Six get harder one by one
const LEAD_KEYS = ['string', 'maxR'];                    // what an opening may add besides (string: the law card says it)
const FACE_KEYS = ['id', 'name', 'phases'];
const PHASE_KEYS = ['name', 'hp', 'exploit', 'honesty', 'heal', 'floor', 'calls', 'stance', 'mimic', 'innate', 'fortify', 'copyBoons',
  'who', 'mask', 'arena', 'witch', 'music', 'change', 'cards', 'later', 'act', 'ramp'];
// The faces whose intro / phase-2 line may come from the classic categories (scenes/duel.js bossTaunt fallback).
const TAUNT_FALLBACK = { unmasked: { intro: 'final_duel_intro', p2: 'phase2' } };

const CARD_NAME_PX = 150, CARD_LINE_PX = 140, CARD_LINES = 3, CARDS_AT_ONCE = 3;

// Known-open defects, each scheduled for a later push. A failure a row's predicate matches is KNOWN only when its
// cell is pinned below; a new cell is a FAIL, and a pinned cell that no longer fails is a FAIL (remove it in the fix).
const KNOWN = [
];

// ================================================================================================ the walk
// Does any blade of this wheel sharpen his own blow (R.Altar.wheel().edge at every place it can stop)?
function edgeEver(d) {
  const w = R.Altar.wheel(d);
  return !!w && w.spokes.some((b, i) => R.Altar.wheel({ altar: { wheel: { spokes: w.spokes, i: i } } }).edge > 0);
}
function rowOf(face, run, d) {
  const D = R.Run.cfg(run, d);
  return {
    face, n: d.n, k: d.phase,
    calls: R.Combat.callsOf(d), mimic: !!d.mimic, stance: d.stance === undefined ? null : d.stance, floor: R.Combat.floorOf(d),
    wheel: !!R.Altar.wheel(d),
    learn: R.Altar.wheel(d) !== null && R.Altar.wheel(d).never.length > 0 && R.Altar.wheel(d).spokes.some(b => b !== 'B'),
    edge: edgeEver(d), scar: d.n === 7 && !R.Altar.six(d) && R.Altar.scarOf(run.wheel7) > 0,
    duel: { floor: d.floor, stance: d.stance === undefined ? null : d.stance, mimic: !!d.mimic, n: d.n, phase: d.phase },
    D
  };
}
// Every duel of the given runs, in fight order. A malformed row that makes the game code throw is a walk failure for
// that fight, not a crash.
function walk(fights) {
  const rows = [], errs = [];
  for (const b of fights || FIGHTS) {
    let at = 'R.Run.create';
    try {
      const run = R.Run.create(R.Run.defaultMeta(), { seed: 31, now: 1.7e12, anyBoss: true, form: b.form, lead: b.lead, wheel: b.wheel.split('') });
      for (let n = 1; n <= 7; n++) { at = 'startDuel d' + n; run.duelN = n; rows.push(rowOf(b.id, run, R.Run.startDuel(run))); }
      if (JSON.stringify([run.form7, run.lead7]) !== JSON.stringify([b.form, b.lead])) { errs.push('fight ' + b.id + ' came out as ' + JSON.stringify([run.form7, run.lead7])); continue; }
      for (let k = 2; k <= b.form.length; k++) { at = 'startPhase p' + k; rows.push(rowOf(b.id, run, R.Run.startPhase(run, k))); }
    } catch (e) {
      errs.push('fight ' + b.id + ': ' + at + ' threw: ' + (e && e.message ? e.message : String(e)));
    }
  }
  return { rows, errs };
}

// ================================================================================================ checks
let checks = 0;
function mk(fails) {
  return function (cond, f) { checks++; if (!cond) fails.push(f); return !!cond; };
}

// The live rules of one fight, as keys of RULE_CARDS.
function liveRules(row) {
  const out = [], D = row.D;
  if (row.calls) out.push('calls');
  if (D.act) out.push('act' + D.act);
  if (row.wheel) out.push('wheel');
  if (row.learn) out.push('learn');
  if (D.act === 3) out.push('burn');
  if (D.act === 4) out.push('returns');
  if (row.edge) out.push('edge');
  if (row.scar) out.push('scar');
  if (row.floor > 0) out.push('floor=' + row.floor);
  if (row.stance === 'none') out.push('stance=none');
  if (row.mimic) out.push('mimic');
  if (D.copyBoons) out.push('copyBoons');
  for (const id of D.innate || []) out.push('innate:' + id);
  if (D.fortify > 0) out.push('fortify');
  return out;
}

// (a) card coverage, cumulative per face in fight order; once per (face, rule).
function checkCoverage(rows) {
  const fails = [], ok = mk(fails);
  const shown = new Map(), live = new Map();
  for (const row of rows) {
    const key = row.face;
    if (!shown.has(key)) { shown.set(key, new Set()); live.set(key, new Set()); }
    const sh = shown.get(key), seen = live.get(key);
    for (const id of shownAt(row, row.D)) sh.add(id);
    for (const rule of liveRules(row)) {
      if (seen.has(rule)) continue;
      seen.add(rule);
      const base = { check: 'a', rule, face: row.face, n: row.n, k: row.k };
      const ids = RULE_CARDS[rule];
      if (!ids) { ok(false, Object.assign(base, { msg: 'rule ' + rule + ' is live but has no card mapping in RULE_CARDS' })); continue; }
      ok(ids.some(id => sh.has(id)), Object.assign(base, { msg: 'rule ' + rule + ' live before any of [' + ids.join(', ') + '] was shown' }));
    }
  }
  for (const rule of Object.keys(RULE_CARDS)) for (const id of RULE_CARDS[rule]) {
    ok(!!R.Text.rules[id], { check: 'a', msg: 'RULE_CARDS ' + rule + ' names card ' + id + ', which is not in R.Text.rules' });
  }
  return fails;
}

// (b) card fit. One card as the scene draws it: name centred, line wrapped at 140 px, only two lines drawn.
function cardFit(ok, label, name, line) {
  if (!ok(str(name) && str(line), { check: 'b', msg: label + ': card needs a name and a line' })) return;
  const nw = R.Font.width(name);
  ok(nw <= CARD_NAME_PX, { check: 'b', msg: label + ': card name "' + name + '" is ' + nw + ' px (max ' + CARD_NAME_PX + ')' });
  const ls = R.Font.wrap(line, CARD_LINE_PX);
  ok(ls.length <= CARD_LINES, { check: 'b', msg: label + ': card line wraps to ' + ls.length + ' lines at ' + CARD_LINE_PX + ' px (only ' + CARD_LINES + ' are drawn): ' + JSON.stringify(ls) });
  for (const l of ls) ok(R.Font.width(l) <= CARD_LINE_PX, { check: 'b', msg: label + ': wrapped line "' + l + '" is ' + R.Font.width(l) + ' px' });
  for (const ch of new Set((name + line).split(''))) ok(R.Font.has(ch), { check: 'b', msg: label + ': glyph ' + JSON.stringify(ch) + ' is not in the font' });
}
function checkCards(rows) {
  const fails = [], ok = mk(fails);
  const rules = R.Text.rules || {};
  // which faces and phases name each card (cfg.cards), so a card failure says whose card it is
  const namedBy = new Map();
  for (const row of rows) for (const id of (Array.isArray(row.D.cards) ? row.D.cards : []).concat((row.D.later || []).map(x => x.card))) {
    if (!namedBy.has(id)) namedBy.set(id, new Set());
    namedBy.get(id).add(row.face + ' p' + row.k);
  }
  const whose = id => namedBy.has(id) ? 'named by ' + [...namedBy.get(id)].join(', ') : 'named by no face';
  ok(Object.keys(rules).length > 0, { check: 'b', msg: 'R.Text.rules is empty' });
  for (const id of Object.keys(rules)) cardFit(ok, 'rule card ' + id + ' (' + whose(id) + ')', rules[id] && rules[id].name, rules[id] && rules[id].line);
  // every id a face names must exist: the scene silently skips unknown ids
  const done = new Set();
  for (const row of rows) {
    const cards = row.D.cards;
    if (cards === null) continue;
    if (!ok(Array.isArray(cards), { check: 'b', face: row.face, n: row.n, k: row.k, msg: 'cards is not an array' })) continue;
    ok(cards.length <= CARDS_AT_ONCE, { check: 'b', face: row.face, n: row.n, k: row.k, msg: 'opens with ' + cards.length + ' cards (max ' + CARDS_AT_ONCE + '): ' + cards });
    const later = row.D.later || [];
    for (const x of later) ok(str(x.when) && R.Run.WHEN[x.card] === x.when && cards.indexOf(x.card) < 0, { check: 'b', face: row.face, n: row.n, k: row.k, msg: 'waiting card ' + JSON.stringify(x) + ' has no moment, or opens the movement too' });
    for (const id of cards.concat(later.map(x => x.card))) {
      const key = row.face + '/' + row.k + '/' + id;
      if (done.has(key)) continue;
      done.add(key);
      ok(own(rules, id), { check: 'b', face: row.face, n: row.n, k: row.k, msg: 'card id "' + id + '" is not in R.Text.rules (the scene would skip it)' });
    }
  }
  // the other card the scene draws in the same panel: the omen (which face waits)
  const TB = R.Text.bosses || {};
  for (const b of R.Run.BOSSES) cardFit(ok, 'omen card ' + b.id, String((TB[b.id] && TB[b.id].name) || b.name).toUpperCase(), TB.omen);
  return fails;
}

// The movements R.Run can put into a fight, and the walk's cover of them and of the openings.
function FORM_IDS() { return [...new Set(R.Run.MOVEMENTS.filter(Boolean).map(m => m.act))]; }
function checkFights(fights) {
  const fails = [], ok = mk(fails);
  for (const id of FORM_IDS()) ok(fights.some(f => f.form.includes(id)), { check: 'walk', msg: 'movement ' + id + ' is in none of the FIGHTS walked: add one' });
  for (const l of Object.keys(R.Run.LEADS)) ok(fights.some(f => f.lead === l), { check: 'walk', msg: 'lead ' + l + ' is in none of the FIGHTS walked: add one' });
  return fails;
}

// (c) face text.
function checkFaceText(faces, artSrc) {
  const fails = [], ok = mk(fails);
  const TB = R.Text.bosses || {}, TT = R.Text.taunts || {};
  const nonEmpty = cat => Array.isArray(TT[cat]) && TT[cat].length > 0 && TT[cat].every(str);
  for (const b of faces) {
    const t = TB[b.id];
    ok(!!t && str(t.name) && str(t.icon) && str(t.line), { check: 'c', face: b.id, msg: 'R.Text.bosses.' + b.id + ' needs name, icon and line' });
    if (t && str(t.icon)) ok(new RegExp('(^|[\\s{,])' + t.icon.replace(/[^\w]/g, '') + '\\s*:').test(artSrc), { check: 'c', face: b.id, msg: 'icon "' + t.icon + '" is not defined in src/art' });
    const kinds = ['intro'];
    for (const id of FORM_IDS()) if (id !== 1) ok(nonEmpty('seventh_m' + id), { check: 'c', face: b.id, msg: 'taunt category seventh_m' + id + ' is missing or empty' });
    for (const kind of kinds) {
      const cat = 'boss_' + b.id + '_' + kind, fb = TAUNT_FALLBACK[b.id] && TAUNT_FALLBACK[b.id][kind];
      if (nonEmpty(cat)) { ok(true); continue; }
      if (fb) ok(nonEmpty(fb), { check: 'c', face: b.id, msg: 'no ' + cat + ' and its fallback ' + fb + ' is empty' });
      else ok(false, { check: 'c', face: b.id, msg: 'taunt category ' + cat + ' is missing or empty' });
    }
  }
  return fails;
}

// (d) resolved look, cfg/duel agreement, unclassified fields.
function checkLook(rows, faces, cues) {
  const fails = [], ok = mk(fails);
  for (const b of faces) {
    for (const key of Object.keys(b)) ok(FACE_KEYS.includes(key), { check: 'd', face: b.id, msg: 'unclassified face field "' + key + '": classify it in tools/test_rules.js' });
  }
  R.Run.MOVEMENTS.forEach((ph, i) => {
    if (i === 0 || i === 9 || i === 10) { ok(ph === null, { check: 'd', msg: 'MOVEMENTS[' + i + '] must be null' }); return; }
    if (!ok(!!ph && typeof ph === 'object', { check: 'd', msg: 'movement ' + i + ' is not an object: ' + JSON.stringify(ph) })) return;
    ok(ph.act === i, { check: 'd', msg: 'movement ' + i + ' says act ' + ph.act });
    for (const key of Object.keys(ph)) ok(PHASE_KEYS.includes(key), { check: 'd', msg: 'movement ' + i + ': unclassified field "' + key + '": classify it in tools/test_rules.js (and in RULE_CARDS if it is a rule)' });
  });
  for (const l of Object.keys(R.Run.LEADS)) for (const key of Object.keys(R.Run.LEADS[l])) ok(PHASE_KEYS.includes(key) || LEAD_KEYS.includes(key), { check: 'd', msg: 'lead ' + l + ': unclassified field "' + key + '"' });
  for (const row of rows) {
    const D = row.D, c = { face: row.face, n: row.n, k: row.k, check: 'd' };
    const at = m => Object.assign({}, c, { msg: m });
    for (const key of Object.keys(D)) ok(CFG_KEYS.includes(key), at('unclassified cfg field "' + key + '": classify it in tools/test_rules.js'));
    ok(D.n === row.n && D.phase === row.k, at('cfg is for d' + D.n + 'p' + D.phase + ', the duel is d' + row.n + 'p' + row.k));
    ok(WHO_KNOWN.includes(D.who), at('who "' + D.who + '" is not one of ' + WHO_KNOWN.join('/')));
    ok(!!(R.Art.anim && R.Art.anim(D.who, 'idle')), at('who "' + D.who + '" has no idle animation'));
    ok(D.mask === null || own(R.Text.masks || {}, D.mask), at('mask "' + D.mask + '" is not in R.Text.masks'));
    ok(D.arena === null || own(R.Text.arenas || {}, D.arena), at('arena "' + D.arena + '" is not in R.Text.arenas'));
    ok(cues.has(D.music), at('music "' + D.music + '" is not an audio cue'));
    if (row.n < 7 || row.k === 1) ok(D.change === null, at('change "' + D.change + '" on a fight that does not follow a phase'));
    else ok(D.change === CHANGE_KNOWN[D.act], at('change "' + D.change + '" on entering movement ' + D.act + ' (expected ' + CHANGE_KNOWN[D.act] + ')'));
    ok(STANCE_KNOWN.includes(D.stance), at('stance "' + D.stance + '" is not null or none'));
    // one source per rule: the scene reads the look and the stance from cfg, the rules from the duel
    ok(D.stance === row.duel.stance, at('cfg stance ' + D.stance + ' but duel stance ' + row.duel.stance));
    ok(D.mimic === row.duel.mimic, at('cfg mimic ' + D.mimic + ' but duel mimic ' + row.duel.mimic));
    ok(D.floor === row.duel.floor, at('cfg floor ' + D.floor + ' but duel floor ' + row.duel.floor));
    ok(Number.isInteger(row.floor) && row.floor >= 0 && row.floor <= 3, at('floor ' + row.floor + ' out of 0..3'));
    ok(D.heal === null || (typeof D.heal === 'number' && D.heal >= 0), at('heal ' + D.heal));
    ok(typeof D.witch === 'boolean' && typeof D.copyBoons === 'boolean', at('witch / copyBoons must be booleans'));
    ok(typeof D.fortify === 'number' && D.fortify >= 0, at('fortify ' + D.fortify));
    for (const id of D.innate || []) ok(!!(R.Boons.byId[id] && R.Text.boon && R.Text.boon[id]), at('innate boon "' + id + '" is not a known boon with text'));
  }
  return fails;
}

// (e) Mirror Rule and (f) stance honesty.
function checkMirrorHonesty(rows) {
  const fails = [], ok = mk(fails);
  const K = R.Brain.K || {};
  ok(K.H_MIN > 0 && K.H_MAX < 1, { check: 'f', msg: 'the brain honesty clamp must stay inside (0, 1): H_MIN ' + K.H_MIN + ', H_MAX ' + K.H_MAX });
  for (const row of rows) {
    const c = { face: row.face, n: row.n, k: row.k };
    ok(!(row.mimic && row.calls), Object.assign({ check: 'e', msg: 'Mirror Rule: mimic fight makes calls' }, c));
    if (row.stance === 'none') continue;
    const h = row.D.honesty;
    ok(typeof h === 'number' && h > 0 && h < 1, Object.assign({ check: 'f', msg: 'stance is shown but honesty base is ' + h + ' (must be strictly between 0 and 1)' }, c));
  }
  return fails;
}

// Scene anchor: the card schedule shownAt() copies must not drift.
function scanCardSites(files) {
  const got = [];
  for (const [rel, text] of files) {
    for (const raw of text.split('\n')) {
      const line = raw.replace(/\/\/.*$/, '').trim();
      if (/(?<![.\w$])cards\(|showCards\(|Text\.rules|\.rules\[/.test(line)) got.push(rel + ': ' + line);
    }
  }
  return got;
}
function checkCardSites(files) {
  const fails = [], ok = mk(fails);
  const got = scanCardSites(files).sort(), want = CARD_SITES.slice().sort();
  ok(JSON.stringify(got) === JSON.stringify(want), {
    check: 'anchor',
    msg: "the scene's rule-card schedule changed: update shownAt() and CARD_SITES in tools/test_rules.js in the same commit. " +
      'Now: ' + JSON.stringify(got.filter(x => !want.includes(x))) + ' gone: ' + JSON.stringify(want.filter(x => !got.includes(x)))
  });
  return fails;
}

// ================================================================================================ sim/screen parity
// One SPEC for what the screen shows and what the sim hands the bot, from the same turn state. The sim's view lines
// (tools/sim.js) and the scene's info / hint / stamp code (src/scenes/duel.js) are read as text, evaluated over a grid
// of states, and compared with the SPEC and with each other. On hint turns (IT CALLS, GUARD BROKEN, DEATHBLOW) the
// screen's one hint row shows the hint and the Ledger / Tally line in turn, so the row is looked at at two moments.
const ROW_CLOCKS = [0, 1.5];
const MV = m => R.Text.move(m);
const UI = (k, d) => (R.Text.ui && R.Text.ui[k]) || d;
function dots(c) { return c > 0.66 ? 3 : c > 0.33 ? 2 : 1; }
const EXPECTS = [null, 'IT GUESSES YOUR ', 'IT EXPECTS YOUR ', 'IT IS SURE OF YOUR '];
function pctOf(st) { return Math.round(st.h * 10) * 10; }
const SPEC = {
  hint: st => st.called ? 'IT CALLS: ' + MV(st.called).toUpperCase() : st.gb > 0 ? UI('guardBroken', 'GUARD BROKEN') : st.tension >= 3 ? UI('deathblow', 'DEATHBLOW') : null,
  infoLine: st => st.ledger ? EXPECTS[dots(st.conf)] + MV(st.top).toUpperCase() : st.tally ? 'HONESTY ~' + pctOf(st) + '%' : null,
  screen: st => ({ rows: [SPEC.hint(st) || SPEC.infoLine(st), SPEC.infoLine(st) || SPEC.hint(st)], stamp: st.coin && st.turn === 1 && !st.noStance ? st.honest : null, tell: st.noStance ? null : st.tell }),
  bot: st => ({
    stamp: st.coin && st.turn === 1 && !st.noStance ? st.honest : null,
    ledger: st.ledger ? { top: st.top, dots: dots(st.conf) } : null,
    tallyH: !st.ledger && st.tally ? pctOf(st) : null,
    tell: st.noStance ? null : st.tell
  })
};
function botRow(b) { return b.ledger ? EXPECTS[b.ledger.dots] + MV(b.ledger.top).toUpperCase() : b.tallyH !== null && b.tallyH !== undefined ? 'HONESTY ~' + b.tallyH + '%' : null; }

// The sim's view, pinned whole (tools/sim.js). The modeled fields are evaluated against SPEC; every other field the
// sim writes is public and pinned with its exact right-hand side (whitespace collapsed). A new field, a changed public
// value or a second write of any field FAILs until SPEC and these tables change in the same commit.
const VIEW_DECL = '{ info: { stamp: null, ledger: null, tallyH: null }, rng: botRng }';
const VIEW_MODELED = ['info.stamp', 'info.ledger', 'info.tallyH', 'tell'];
const VIEW_PUBLIC = {
  use: 'function (id) {', ahead: 'function () {', n: 'duel.n', phase: 'duel.phase', turn: 'duel.turn', ctx: 'ctx', legalP: 'legalP', legalR: 'legalR',
  clashRun: 'clashRun', called: 'called', payoff: 'payoff', tension: 'duel.tension', mimic: '!!duel.mimic',
  two: 'sealed.two || null', known: 'kn', mind: 'duel.altar ? ALTAR.mind(duel, sealed) : null', poise: 'duel.altar ? { p: duel.altar.poise.p, r: duel.altar.poise.r } : null',
  pHp: 'duel.p.hp', rHp: 'duel.r.hp', pBoons: 'duel.p.boons', rBoons: 'duel.r.boons', charges: 'duel.p.charges', boredHit: '0',
  // the rooms of duels 1 to 6: the state the strip names, and the stances shown (src/scenes/_trials.js)
  room: 'TR.view(duel)', body: 'sealed.tell', mirror: 'sealed.mirror || null', habit: 'sealed.habit || null', tells: 'sealed.tells || null', odds: 'roomOdds(view)',
  page: 'duel.page ? { m: duel.page.m, a: duel.page.a, b: duel.page.b, ink: duel.page.ink, odds: PG.odds(duel) } : null',      // the label at the foot of the arena (src/scenes/_pages.js)
  // the sign on its body (R.Forge.slip) is drawn while the player chooses. Which sign goes with a lie, and how often, is
  // never told: only a bot set to have learned it (A.WATCH) is handed that, and never whether this stance is one.
  slip: 'R.Forge.slip(run, duel, duel.turn, sealed)', liar: 'ADAPT.WATCH ? R.Forge.slips(run).a : null', slipOdds: 'ADAPT.WATCH ? R.Forge.slipOdds(run, duel) : null'
};
// view.ahead (the planner's look one exchange ahead) is public because of what it is made of: the exchange tried on copies
// of the duel, then the payoff table of the turn after it. Neither depends on what is still sealed (tools/test_altar.js
// scrambles the seal and compares). Its whole body is pinned.
const VIEW_AHEAD = "view.ahead = function () { const out = {}, lp = view.legalP, lr = view.legalR; MOVES.forEach(function (rm) { out[rm] = { S: 0, G: 0, F: 0 }; if (!has(lr, rm)) return; lp.forEach(function (pm) { const c = C.clone(cur.duel); C.resolve(c, pm, rm); if (!c.over) C.beginTurn(c); if (c.over) return; out[rm][pm] = R.Brain.equilibrium(C.payoff(c), C.legal(c, 'r'), C.legal(c, 'p')).value; }); }); return out; };";
const VIEW_WINDOW = ['const inf = C.info(duel);', 'bot.pick('];                  // the player's window in fight()
const VIEW_CALLS = ['bot.pick', 'bot.after', 'JSON.stringify', 'roomOdds', 'trusted', 'orderFor'];                  // the only calls handed view or view.info
// The second window: the blow held in the air (R.Press7, src/scenes/_press7.js asks). A bot is not handed the view then, but exactly these
// public inputs: the stance on his body, his honesty as shown, the odds on the card and both sides' legal moves. Never the sealed move.
const HELD_SEAL = 'const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = PRESS.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = PRESS.odds(duel);';
const HELD_PICK = "const m = bot.press ? bot.press() : pressPick(sealed.tell, brain.honesty(o.truth), o, C.legal(duel, 'p'), C.legal(duel, 'r'));";
const HELD_ARGS = 'function pressPick(tell, h, o, lp, lr) {';
// The third: the row of the ruthless (R.Red7, src/scenes/_red7.js), with the same view.
const ROW_SEAL = 'const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = ROW.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = ROW.odds(duel);';
const ROW_PICK = "const m = bot.press ? bot.press() : rowPick(sealed.tell, brain.honesty(o.truth), o, C.legal(duel, 'p'), C.legal(duel, 'r'));";
const ROW_ARGS = 'function rowPick(tell, h, o, lp, lr) {';
// The fourth: the strings of the Wager (R.Knot7, src/scenes/_knot7.js). Each side's strings are on the screen, so what the ends are worth can be worked out from them.
const KNOT_SEAL = "const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = KNOT.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = KNOT.odds(duel), ends = KNOT.payoff(duel), lp = KNOT.legal(duel, 'p');";
const KNOT_PICK = "const m = bot.press ? bot.press() : knotPick(sealed.tell, brain.honesty(o.truth), o, lp, KNOT.legal(duel, 'r'), ends);";
// The fifth: the same second again (R.Echo7, src/scenes/_echo7.js), weighed by the same knotPick.
const ECHO_SEAL = 'const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = ECHO.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = ECHO.odds(duel), ends = ECHO.payoff(duel);';
const ECHO_PICK = 'const m = bot.press ? bot.press() : knotPick(sealed.tell, brain.honesty(o.truth), o, MOVES, MOVES, ends);';
// The sixth: the house of the Toll (R.Heave7, src/scenes/_heave7.js). What each has left is on the screen, and there is no letting go.
const HEAVE_SEAL = 'const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = HEAVE.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = HEAVE.odds(duel), ends = HEAVE.payoff(duel);';
const HEAVE_PICK = 'const m = bot.press ? bot.press() : heavePick(sealed.tell, brain.honesty(o.truth), o, ends);';
const HEAVE_ARGS = 'function heavePick(tell, h, o, ends) {';
// The seventh: the shapes of the Thief (R.Shape7, src/scenes/_shape7.js). Which places are left is on the screen, and whether he was heard to step over (sealed.step).
const SHAPE_SEAL = 'const ctx = C.ctx(duel), cfg = RUN.cfg(run, duel), sealed = SHAPE.seal(duel, brain, { ctx: ctx, exploit: cfg.exploit, rng: rng }), o = SHAPE.odds(duel), ends = SHAPE.payoff(duel);';
const SHAPE_PICK = "const h = brain.honesty(o.truth), m = bot.press ? bot.press() : shapePick(sealed.tell, h, o, ends, o.n && o.hides === 'r' ? seen : null, sealed.step);";
const SHAPE_ARGS = 'function shapePick(tell, h, o, ends, seen, step) {';
const KNOT_ARGS = 'function knotPick(tell, h, o, lp, lr, ends) {';
const SIM_BOT_SEAL = ['bot.after(view, pm, sealed.move, res)', 'bot.after(v, m, sealed.move, r)'];                 // bot calls that read the seal (after the resolve)
// The only route from the seal to a bot before it picks: view.use, the Keyhole / Candle of Truth reveals (the same
// two the scene's S.reveal shows).
const SIM_REVEALS = ["if (r.kind === 'glimpse') return cur.sealed.move;", "if (r.kind === 'honesty') return cur.sealed.honest;",
  "if (cur.duel.trial && ((kind === 'coin' && cur.sealed.flurry) || (kind === 'honesty' && !cur.sealed.tell))) return null;"];   // the scene's room.deny
// The scene (src/scenes/duel.js): every write of a drawn turn field (or of any S field from the seal) that is not a
// reset, as "<field> <- <seal reads or other>", and the scene's reads of the seal between the commit and the moment the
// buttons light. Both multisets are pinned.
const SCREEN_FIELDS = ['tell', 'stanceText', 'stamp', 'infoLine', 'hint', 'called', 'calledText', 'glass', 'noStance'];
const SCREEN_WRITES = [
  'called <- other', 'calledText <- other', 'glass <- sealed.move', 'glass <- sealed.move', 'hint <- other', 'infoLine <- other',
  'infoLine <- sealed.confidence+sealed.top', 'noStance <- other', 'stamp <- sealed.honest', 'stamp <- sealed.honest', 'stamp <- sealed.honest',
  'stanceText <- sealed.tell', 'tell <- sealed.tell'
];
const SCREEN_WINDOW = ['sealed = brain.commit(q);', 'S.input = true;'];
const SCREEN_READS = { '(whole)': 1, confidence: 2, honest: 3, move: 2, tell: 3, top: 1 };
// The same for the scenes that duel.js hands its fights to: the rooms of fights 1 to 6 and the seventh fight. order: what
// must happen first to last (sealed, stored on the run, saved, shown, buttons lit).
const SCREENS = [
  { file: 'src/scenes/duel.js', key: 'duel', window: SCREEN_WINDOW, writes: SCREEN_WRITES, reads: SCREEN_READS,
    order: ['sealed = brain.commit(q);', 'run.pending = { sealed: sealed,', 'G.save()', 'S.tell = sealed.tell;', 'S.input = true;'] },
  { file: 'src/scenes/_trials.js', key: 'trials', window: ['sealed = TR.seal(duel, brain, q);', 'S.input = true;'], writes: [
      'called <- other', 'calledText <- other', 'glass <- sealed.move', 'glass <- sealed.move', 'hint <- other',
      'hint <- other', 'infoLine <- other', 'infoLine <- sealed.confidence+sealed.top', 'noStance <- sealed.tell', 'shownR <- sealed.move', 'stamp <- sealed.honest', 'stamp <- sealed.honest', 'stamp <- sealed.honest', 'tell <- sealed.tell'],
    reads: { '(whole)': 1, confidence: 2, flurry: 1, habit: 3, honest: 3, mirror: 3, move: 2, tell: 5, tells: 1, top: 1 },
    order: ['sealed = TR.seal(duel, brain, q);', 'run.pending = { sealed: sealed,', 'G.save()', 'st.tell(sealed.tell', 'S.input = true;'] },
  { file: 'src/scenes/_altar.js', key: 'altar', window: ['sealed = A.seal(duel, brain, {', 'S.input = true;'], writes: [
      'glass <- sealed.move', 'glass <- sealed.move', 'hint <- other', 'infoLine <- other', 'infoLine <- other', 'infoLine <- other', 'infoLine <- other', 'infoLine <- other', 'infoLine <- sealed.confidence+sealed.top',
      'noStance <- other', 'shownR <- sealed.move', 'stamp <- sealed.honest', 'stamp <- sealed.honest', 'stamp <- sealed.honest', 'tell <- other'],
    reads: { '(whole)': 3, confidence: 2, honest: 3, move: 2, shown: 4, tell: 2, top: 1, two: 1 },      // whole: stored, R.Forge.slip (what a tie costs), and R.Altar.mind (what he expects, in the finale: the bars over the buttons); top: by the Ledger; shown, the third: put out by his eye or his glass (R.Things7), before it is saved
    order: ['sealed = A.seal(duel, brain, {', 'run.pending = { sealed: sealed,', 'G.save()', '.tell(sealed.shown', 'S.input = true;'] }
];

// The argument list of every call in code (strings blanked), at its own depth only: [{ callee, args, at }].
const NOT_CALLS = ['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'typeof', 'with', 'delete', 'void', 'new', 'yield'];
function callsIn(code) {
  const out = [];
  for (const m of code.matchAll(/([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)*)\s*\(/g)) {
    const callee = m[1].replace(/\s+/g, '');
    if (NOT_CALLS.includes(callee) || /(^|\.)function$/.test(callee)) continue;
    let depth = 1, i = m.index + m[0].length, own1 = '';
    for (; i < code.length && depth > 0; i++) {
      const ch = code[i];
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      if (depth === 1 && !(ch === '(' || ch === '[' || ch === '{')) own1 += ch;
      else if (depth === 2 && (ch === '(' || ch === '[' || ch === '{')) own1 += ' ';
    }
    out.push({ callee, args: norm1(own1), full: norm1(code.slice(m.index + m[0].length, i - 1)), at: m.index });
  }
  return out;
}
// Why a write at `at` is not an unconditional statement of the block that holds `from`, or null.
function guarded(code, from, at) {
  let br = 0, pa = 0;
  for (const ch of code.slice(from, at)) { if (ch === '{') br++; else if (ch === '}') br--; else if (ch === '(') pa++; else if (ch === ')') pa--; }
  if (br !== 0) return 'inside a block that opens after ' + JSON.stringify(VIEW_WINDOW[0]);
  if (pa !== 0) return 'inside an open parenthesis';
  const ls = code.lastIndexOf('\n', at - 1) + 1, before = code.slice(ls, at).trim();
  if (before && !/;$/.test(before)) return 'after "' + before + '" on its line';
  if (!before) { const prev = code.slice(from, ls).replace(/\s+$/, ''); if (prev && !/[;{}]$/.test(prev)) return 'after a line that ends "' + prev.slice(-24).trim() + '"'; }
  return null;
}
function checkSimView(simText, fails) {
  const FILE = 'tools/sim.js';
  const bad = msg => fails.push({ check: 'parity', msg: msg + ' (' + FILE + '); the sim and the screen must change in lockstep: update SPEC / VIEW_PUBLIC in tools/test_rules.js' });
  const code = codeOnly(simText, true), kept = codeOnly(simText, false);
  const n0 = fails.length;
  checks++;
  const decl = [...code.matchAll(/\b(?:const|let|var)\s+view\s*=\s*([^;\n]*);/g)].map(m => norm1(m[1]));
  if (decl.length !== 1 || decl[0] !== VIEW_DECL) bad('the view declaration changed: ' + JSON.stringify(decl) + ', pinned ' + JSON.stringify(VIEW_DECL));
  const assigns = (code.match(/(?<![.\w$])view\s*=(?!=)/g) || []).length;
  if (assigns !== 1) bad('view itself is assigned ' + assigns + ' times (only its declaration may)');
  // every field write, by path
  const writes = new Map();
  for (const m of code.matchAll(/(?<![.\w$])view((?:\s*\.\s*[\w$]+)+)\s*[-+*\/%&|^?]{0,3}=(?!=)/g)) {
    const p = m[1].replace(/\s+/g, '').slice(1);
    const rest = code.slice(m.index + m[0].length), end = rest.search(/;|\n/);
    if (!writes.has(p)) writes.set(p, []);
    writes.get(p).push({ at: m.index, rhs: norm1(end < 0 ? rest : rest.slice(0, end)) });
  }
  for (const m of code.matchAll(/(?<![.\w$])view(?:\.[\w$]+)+\s*(?:\+\+|--)|(?:\+\+|--)\s*view\b|\bdelete\s+view\b/g)) bad('a view field changed in place: ' + norm1(m[0]));
  for (const m of code.matchAll(/(?<![.\w$])view(?:\s*\.\s*[\w$]+)*\s*\[/g)) bad('computed access on view: ' + norm1(m[0]) + '...');
  for (const m of code.matchAll(/(?:[^=!<>]=|:|\[|\breturn\b|=>|\?)\s*view(?:\.info)?\s*(?=[;,)\]}\n])/g)) bad('an alias of view: ' + norm1(m[0]));
  for (const c of callsIn(code)) {
    const hasView = /(?<![.\w$])view(?![\w$])/.test(c.args);
    if (hasView && !VIEW_CALLS.includes(c.callee)) bad('view handed to ' + c.callee + '(' + c.full + ')');
    if (c.callee === 'bot.pick' && c.full !== 'view' && c.full !== 'v') bad('bot.pick(' + c.full + ') (pinned: bot.pick(view))');
    if (/^bot\.[\w$]+$/.test(c.callee) && /(?<![.\w$])(sealed|cur)(?![\w$])/.test(c.full) && !SIM_BOT_SEAL.includes(c.callee + '(' + c.full + ')')) bad('a bot call reads the seal: ' + c.callee + '(' + c.full + ')');
  }
  // the field set: modeled or public, nothing else
  for (const [p, ws] of writes) {
    if (VIEW_MODELED.includes(p)) continue;
    if (!own(VIEW_PUBLIC, p)) { bad('new view field: view.' + p + ' = ' + ws[0].rhs + ' (model it in SPEC or pin it in VIEW_PUBLIC)'); continue; }
    if (ws.length !== 1) bad('view.' + p + ' is written ' + ws.length + ' times (pinned once)');
    for (const w of ws) if (w.rhs !== VIEW_PUBLIC[p]) bad('view.' + p + ' = ' + w.rhs + ' (pinned: ' + VIEW_PUBLIC[p] + ')');
  }
  for (const p of Object.keys(VIEW_PUBLIC).concat(VIEW_MODELED)) if (!writes.has(p)) bad('view.' + p + ' is no longer written');
  // the modeled writes: once each, unconditional, inside the player's window
  const a = code.indexOf(VIEW_WINDOW[0]), b = a < 0 ? -1 : code.indexOf(VIEW_WINDOW[1], a);
  if (a < 0 || b < 0) bad('extractor broke: the player\'s window ' + JSON.stringify(VIEW_WINDOW[0]) + ' ... ' + JSON.stringify(VIEW_WINDOW[1]) + ' not found');
  for (const p of VIEW_MODELED) {
    const ws = writes.get(p) || [];
    if (ws.length > 1) bad('view.' + p + ' is written ' + ws.length + ' times (expected once: a second write, conditional or not, hands the bot something SPEC does not model)');
    if (ws.length !== 1 || a < 0 || b < 0) continue;
    if (ws[0].at < a || ws[0].at > b) { bad('view.' + p + ' is written outside the player\'s window'); continue; }
    const why = guarded(code, a, ws[0].at);
    if (why) bad('view.' + p + ' is written ' + why + ' (a modeled write must be an unconditional statement)');
  }
  const heldPart = norm1(kept).split('function pressOn(').slice(1).join('').split('function fight(')[0];
  const picks = heldPart.split(HELD_ARGS);
  if (picks.length !== 2 || picks[0].split(HELD_SEAL + ' ' + HELD_PICK).length !== 2 || /\b(sealed|cur|brain|duel|run|PRESS)\b/.test(picks[1])) bad('what a bot sees of a held blow changed (pinned: HELD_SEAL, HELD_PICK, HELD_ARGS)');
  const rows = norm1(kept).split('function rowOn(').slice(1).join('').split('function weighOn(')[0].split('function echoOn(')[0].split('function knotOn(')[0].split('function pressOn(')[0].split(ROW_ARGS);
  if (rows.length !== 2 || rows[0].split(ROW_SEAL + ' ' + ROW_PICK).length !== 2 || /\b(sealed|cur|brain|duel|run|ROW)\b/.test(rows[1])) bad('what a bot sees of a row changed (pinned: ROW_SEAL, ROW_PICK, ROW_ARGS)');
  if (norm1(kept).split('function echoOn(').slice(1).join('').split('function knotOn(')[0].split(ECHO_SEAL + ' ' + ECHO_PICK).length !== 2) bad('what a bot sees of the same second again changed (pinned: ECHO_SEAL, ECHO_PICK)');
  const house = norm1(kept).split('function heaveOn(').slice(1).join('').split('function shapeOn(')[0].split(HEAVE_ARGS);
  const shapes = norm1(kept).split('function shapeOn(').slice(1).join('').split('function echoOn(')[0].split(SHAPE_ARGS);
  if (shapes.length !== 2 || shapes[0].split(SHAPE_SEAL + ' ' + SHAPE_PICK).length !== 2 || /\b(sealed|cur|brain|duel|run|SHAPE)\b/.test(shapes[1])) bad('what a bot sees of the shapes changed (pinned: SHAPE_SEAL, SHAPE_PICK, SHAPE_ARGS)');
  if (house.length !== 2 || house[0].split(HEAVE_SEAL + ' ' + HEAVE_PICK).length !== 2 || /\b(sealed|cur|brain|duel|run|HEAVE)\b/.test(house[1])) bad('what a bot sees of the house changed (pinned: HEAVE_SEAL, HEAVE_PICK, HEAVE_ARGS)');
  const ties = norm1(kept).split('function knotOn(').slice(1).join('').split('function pressOn(')[0].split(KNOT_ARGS);
  if (ties.length !== 2 || ties[0].split(KNOT_SEAL + ' ' + KNOT_PICK).length !== 2 || /\b(sealed|cur|brain|duel|run|KNOT)\b/.test(ties[1])) bad('what a bot sees of the strings changed (pinned: KNOT_SEAL, KNOT_PICK, KNOT_ARGS)');
    if ((rows.join('').match(/sealed\.move/g) || []).length !== 4) bad('the seal of a row is read somewhere else');
  if ((heldPart.match(/sealed\.move/g) || []).length !== 4) bad('the seal of a held blow is read somewhere else (is it legal, the message if not, the play, what he learns from it)');
  if (norm1(kept).indexOf(VIEW_AHEAD) < 0) bad('the body of view.ahead changed (pinned: VIEW_AHEAD)');
  // the reveals
  const rev = kept.split('\n').map(l => l.trim()).filter(l => /(?<![.\w$])cur\s*(\.\s*sealed\b|\[)/.test(l)).sort();
  if (JSON.stringify(rev) !== JSON.stringify(SIM_REVEALS.slice().sort())) bad('the reveal lines that read cur.sealed changed: ' + msDiff(rev, SIM_REVEALS));
  return fails.length === n0;
}
function checkScreenWrites(text, fails, scr) {
  const FILE = scr.file, SCREEN_WINDOW = scr.window, SCREEN_READS = scr.reads;
  const bad = msg => fails.push({ check: 'parity', msg: msg + ' (' + FILE + '); the sim and the screen must change in lockstep: check SPEC, then update SCREENS in tools/test_rules.js' });
  const code = codeOnly(text, true);
  const n0 = fails.length;
  checks++;
  const got = [];
  for (const m of code.matchAll(/(?<![.\w$])S\s*\.\s*([\w$]+)\s*[-+*\/%&|^?]{0,3}=(?!=)/g)) {
    const rest = code.slice(m.index + m[0].length), end = rest.search(/;|\n/);
    const rhs = norm1((end < 0 ? rest : rest.slice(0, end)).replace(/\}\s*$/, ''));
    const src = [...new Set([...rhs.matchAll(/(?<![.\w$])sealed(?:\s*\.\s*[\w$]+)?/g)].map(x => x[0].replace(/\s+/g, '')))].sort();
    if (!SCREEN_FIELDS.includes(m[1]) && !src.length) continue;
    if (!src.length && /^(null|''|""|false|true|0)$/.test(rhs)) continue;
    got.push(m[1] + ' <- ' + (src.length ? src.join('+') : 'other'));
  }
  got.sort();
  const want = scr.writes.slice().sort();
  if (JSON.stringify(got) !== JSON.stringify(want)) bad('the drawn turn fields written outside a reset changed: ' + msDiff(got, want));
  const a = code.indexOf(SCREEN_WINDOW[0]), b = a < 0 ? -1 : code.indexOf(SCREEN_WINDOW[1], a);
  if (a < 0 || b < 0) bad('extractor broke: the input window ' + JSON.stringify(SCREEN_WINDOW[0]) + ' ... ' + JSON.stringify(SCREEN_WINDOW[1]) + ' not found');
  else {
    const reads = {};
    for (const m of code.slice(a + SCREEN_WINDOW[0].length, b).matchAll(/(?<![.\w$])sealed(?![\w$])(\s*\.\s*[\w$]+|\s*:)?/g)) {
      if (m[1] && m[1].trim() === ':') continue;                       // an object key named sealed, not a read
      const k = m[1] ? m[1].replace(/[\s.]+/g, '') : '(whole)';
      reads[k] = (reads[k] || 0) + 1;
    }
    const sortObj = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
    if (sortObj(reads) !== sortObj(SCREEN_READS)) bad('the scene\'s reads of the seal before the buttons light changed: now ' + sortObj(reads) + ', pinned ' + sortObj(SCREEN_READS));
  }
  let at = a;
  for (const step of scr.order) {                                      // sealed and saved before anything of it can be seen
    const i = at < 0 ? -1 : code.indexOf(step, at);
    if (i < 0) { bad('the order of a turn changed: ' + JSON.stringify(step) + ' no longer follows (pinned: ' + scr.order.map(x => JSON.stringify(x)).join(', ') + ')'); break; }
    at = i;
  }
  return fails.length === n0;
}

function grab(fails, text, re, what, file, once) {
  const all = text.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'));
  checks++;
  if (!all || (once && all.length !== 1)) {
    fails.push({ check: 'parity', msg: (all ? what + ' found ' + all.length + ' times' : 'extractor broke: ' + what + ' not found') + ' in ' + file + ' (expected ' + (once ? 'once' : 'at least once') + '); the sim and the screen must change in lockstep: update SPEC in tools/test_rules.js' });
    return null;
  }
  return text.match(re);
}
// Build evaluators from the two sources. Returns null when an extractor broke (failures recorded). The modeled sim
// writes are counted by checkSimView (exactly once each), so here they are only located.
function parityModel(simText, duelText, fails) {
  const SIM = 'tools/sim.js', SCN = 'src/scenes/duel.js';
  const sStamp = grab(fails, simText, /\bview\.info\.stamp = ([^;\n]+);/, 'view.info.stamp', SIM, false);
  const sLedger = grab(fails, simText, /\bview\.info\.ledger = ([^;\n]+);/, 'view.info.ledger', SIM, false);
  const sTally = grab(fails, simText, /\bview\.info\.tallyH = ([^;\n]+);/, 'view.info.tallyH', SIM, false);
  const sTell = grab(fails, simText, /\bview\.tell = ([^;\n]+);/, 'view.tell', SIM, false);
  const sCalled = grab(fails, simText, /\bif \(([^\n]*?)\) called = argmaxMove\(brain\.predict\(ctx, legalP\), legalP\);/, 'the call decision', SIM, true);
  const anchors = [
    [simText, /\bconst noStance = duel\.stance === 'none';/, 'noStance from duel.stance', SIM],
    [simText, /\bconst kn = duel\.altar \? ALTAR\.known\(duel\) : null;/, 'the public view of a string', SIM],
    [simText, /\bconst hidden = noStance \|\| sealed\.tell === null \|\| \(!!duel\.altar && !sealed\.shown\);/, 'hidden stances', SIM],
    [simText, /\bconst inf = C\.info\(duel\);/, 'inf = C.info(duel)', SIM],
    [simText, /\bview\.called = called;/, 'view.called = called', SIM],
    [simText, /exploit: cfg\.exploit, honestyBase: cfg\.honesty/, 'commit exploit / honestyBase', SIM],
    [simText, /\bif \(noStance\) cq\.noTell = true;/, 'noTell on stance none', SIM],
    [simText, /\bif \(duel\.mimic\) cq\.mimic = C\.ctx\(duel, 'r'\);/, 'mimic ctx', SIM],
    [duelText, /\bS\.noStance = D\.stance === 'none';/, 'S.noStance from cfg stance', SCN],
    [duelText, /\bif \(S\.noStance\) \{ S\.tell = null;[^\n]*\}\n[ \t]*else \{\n[ \t]*S\.tell = sealed\.tell;/, 'stance hidden on noStance', SCN],
    [duelText, /\bS\.called = called;/, 'S.called = called', SCN],
    [duelText, /exploit: cfg\.exploit, honestyBase: cfg\.honesty/, 'commit exploit / honestyBase', SCN],
    [duelText, /\bif \(duel\.stance === 'none'\) q\.noTell = true;/, 'noTell on stance none', SCN],
    [duelText, /\bif \(duel\.mimic\) q\.mimic = R\.Combat\.ctx\(duel, 'r'\);/, 'mimic ctx', SCN],
    [duelText, /\bS\.hint = hintFor\(duel\);/, 'S.hint = hintFor(duel)', SCN]
  ];
  let anchorsOk = true;
  for (const [t, re, what, file] of anchors) if (!grab(fails, t, re, what, file, false)) anchorsOk = false;
  const cInfo = grab(fails, duelText, /(var info = R\.Combat\.info \? R\.Combat\.info\(duel\) : null;\n[ \t]*S\.infoLine = null;\n([ \t]*)if \(info\) \{\n[\s\S]*?\n\2\})/, 'the info block', SCN, true);
  const cHint = grab(fails, duelText, /\n([ \t]*)function hintFor\(duel\) \{\n([\s\S]*?)\n\1\}/, 'hintFor()', SCN, true);
  const cRow = grab(fails, duelText, /\bvar hint = S\.input \? \((.+)\) : null;/, 'the hint row', SCN, true);
  const cStampDraw = grab(fails, duelText, /\bif \((S\.stamp !== null[^\n{]*)\) \{\n[ \t]*R\.Font\.draw\(g, S\.stamp \? ui\('trueStance'/, 'the stamp draw', SCN, true);
  const cCalled = grab(fails, duelText, /\bif \(([^\n]*?)\) called = argmaxMove\(brain\.predict\(ctx, legalP\), legalP\);/, 'the call decision', SCN, true);
  if (!(sStamp && sLedger && sTally && sTell && sCalled && cInfo && cHint && cRow && cStampDraw && cCalled && anchorsOk)) return null;
  // The call decision is the same rule on both sides; the scene also skips calls in the scripted tutorial (declared).
  const callScene = cCalled[1].replace(/\bR\.Combat\./g, 'C.').replace(/\s*&&\s*!tut\b/, '');
  checks++;
  if (callScene !== sCalled[1]) fails.push({ check: 'parity', msg: 'call decision differs: sim "' + sCalled[1] + '", screen "' + cCalled[1] + '"' });
  try {
    return {
      sim: new Function('inf', 'hidden', 'sealed', 'brain', 'cfg', 'view',
        'view.info.stamp = ' + sStamp[1] + ';\nview.info.ledger = ' + sLedger[1] + ';\nview.info.tallyH = ' + sTally[1] + ';\nview.tell = ' + sTell[1] + ';'),
      info: new Function('R', 'duel', 'S', 'sealed', 'mname', 'brain', 'cfg', cInfo[1]),
      hint: new Function('S', 'mname', 'ui', 'duel', cHint[2]),
      row: new Function('S', 'return S.input ? (' + cRow[1] + ') : null;'),
      stampShown: new Function('S', 'return ' + cStampDraw[1] + ';')
    };
  } catch (e) {
    fails.push({ check: 'parity', msg: 'extracted code does not compile: ' + e.message });
    return null;
  }
}
function* gridStates() {
  for (const called of [null, 'G']) for (const gb of [0, 1]) for (const tension of [0, 3]) for (const ledger of [false, true])
    for (const tally of [false, true]) for (const coin of [false, true]) for (const turn of [1, 2]) for (const noStance of [false, true])
      for (const conf of [0.2, 0.33, 0.34, 0.5, 0.66, 0.67, 0.9]) for (const h of [0.42, 0.97]) for (const honest of [true, false]) for (const top of ['S', 'F'])
        yield { called, gb, tension, ledger, tally, coin, turn, noStance, conf, h, honest, top, tell: top === 'S' ? 'G' : 'S' };
}
let SRC_ROOMS = null;                                    // { trials, altar }: set by main()
function checkParity(simText, duelText, rooms) {
  const fails = [];
  checkSimView(simText, fails);
  for (const scr of SCREENS) { const t = scr.key === 'duel' ? duelText : (rooms || SRC_ROOMS)[scr.key]; checkScreenWrites(t, fails, scr); }
  const m = parityModel(simText, duelText, fails);
  const stat = { states: 0, info: 0, hintInfo: 0 };
  if (!m) return { fails, stat };
  const mname = MV, ui = UI;
  const bad = { screen: 0, sim: 0, parity: 0 }, first = {};
  const miss = (kind, st, got, want) => { bad[kind]++; if (!first[kind]) first[kind] = { st, got, want }; };
  for (const st of gridStates()) {
    stat.states++;
    const boons = [];
    if (st.ledger) boons.push('stolen_ledger');
    if (st.tally) boons.push('liars_tally');
    if (st.coin) boons.push('relic_liars_coin');
    const duel = { turn: st.turn, tension: st.tension, p: { boons, counters: {}, status: { guardBroken: st.gb } } };
    const sealed = { honest: st.honest, top: st.top, confidence: st.conf, tell: st.tell };
    const brain = { honesty: () => st.h }, cfg = { honesty: 0.5 };
    // the screen, as the scene computes it on the input window
    const S = { input: true, clock: 0,        // the hint and the info line take turns (S.clock); at 0 the hint shows
      called: st.called, noStance: st.noStance, stamp: null, infoLine: null, hint: null };
    let screen, bot;
    try {
      m.info(R, duel, S, sealed, mname, brain, cfg);
      S.hint = m.hint(S, mname, ui, duel);
      screen = { rows: ROW_CLOCKS.map(c => { S.clock = c; return m.row(S); }), stamp: m.stampShown(S) ? S.stamp : null, tell: S.noStance ? null : sealed.tell };
      const view = { info: {} };
      m.sim(R.Combat.info(duel), st.noStance, sealed, brain, cfg, view);
      bot = { stamp: view.info.stamp, ledger: view.info.ledger, tallyH: view.info.tallyH, tell: view.tell };
    } catch (e) {
      fails.push({ check: 'parity', msg: 'extracted code threw: ' + e.message });
      return { fails, stat };
    }
    const wantS = SPEC.screen(st), wantB = SPEC.bot(st);
    if (JSON.stringify(screen) !== JSON.stringify(wantS)) miss('screen', st, screen, wantS);
    if (JSON.stringify(bot) !== JSON.stringify(wantB)) miss('sim', st, bot, wantB);
    // parity: everything the bot is handed is on screen, and the reverse, except the declared class
    const br = botRow(bot), hint = SPEC.hint(st);
    if (br !== null) stat.info++;
    if (hint && br !== null) stat.hintInfo++;
    if (screen.rows[0] !== (hint || br) || screen.rows[1] !== (br || hint)) miss('parity', st, screen.rows, [hint || br, br || hint]);
    if (screen.stamp !== bot.stamp) miss('parity', st, 'stamp ' + screen.stamp, 'stamp ' + bot.stamp);
    if (screen.tell !== bot.tell) miss('parity', st, 'tell ' + screen.tell, 'tell ' + bot.tell);
  }
  const label = { screen: 'the screen (src/scenes/duel.js) differs from SPEC', sim: 'the sim view (tools/sim.js) differs from SPEC', parity: 'the bot is handed information the screen does not show (or the reverse)' };
  for (const kind of ['screen', 'sim', 'parity']) {
    checks++;
    if (bad[kind]) fails.push({ check: 'parity', msg: label[kind] + ' in ' + bad[kind] + ' of ' + stat.states + ' states; first ' + JSON.stringify(first[kind].st) + ' got ' + JSON.stringify(first[kind].got) + ' want ' + JSON.stringify(first[kind].want) });
  }
  return { fails, stat };
}

// ================================================================================================ KNOWN rows
// Splits failures into KNOWN cells and real failures, and adds the stale / new-cell failures.
function classify(fails) {
  const real = [], rows = KNOWN.map(k => ({ k, hit: new Set() }));
  for (const f of fails) {
    const r = rows.find(x => x.k.match(f));
    if (!r) { real.push(f); continue; }
    const cell = cellOf(f);
    if (r.k.cells.includes(cell)) r.hit.add(cell);
    else real.push(Object.assign({}, f, { msg: f.msg + ' (a new cell for KNOWN ' + r.k.id + ', which pins only ' + r.k.cells.join(', ') + ')' }));
  }
  const known = [];
  for (const r of rows) {
    if (r.hit.size === 0) { real.push({ check: 'known', msg: 'stale KNOWN row ' + r.k.id + ': remove it from tools/known.json in the fixing commit (and from KNOWN in tools/test_rules.js)' }); continue; }
    for (const cell of r.k.cells) if (!r.hit.has(cell)) real.push({ check: 'known', msg: 'KNOWN ' + r.k.id + ' cell ' + cell + ' no longer fails: remove it from KNOWN in tools/test_rules.js in the fixing commit' });
    known.push({ id: r.k.id, push: r.k.push, text: r.k.text, cells: r.k.cells.filter(c => r.hit.has(c)) });
  }
  return { real, known };
}
function failLine(f) {
  const where = f.face !== undefined && f.n !== undefined ? ' ' + f.face + ' d' + f.n + 'p' + f.k : f.face !== undefined ? ' ' + f.face : '';
  return 'FAIL [' + f.check + (f.rule ? ' ' + f.rule : '') + where + '] ' + f.msg;
}

// ================================================================================================ run
function sources() {
  const files = [];
  const walkDir = (dir, rel) => {
    for (const name of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, name), r = rel ? rel + '/' + name : name;
      if (fs.statSync(full).isDirectory()) { if (r !== 'text') walkDir(full, r); }
      else if (name.endsWith('.js')) files.push([r, readText(full)]);
    }
  };
  walkDir(SRC, '');
  const artSrc = files.filter(([r]) => r.startsWith('art/')).map(([, t]) => t).join('\n');
  const cues = new Set();
  for (const mm of readText(SRC, 'audio', 'audio.js').matchAll(/CUES\.(\w+)\s*=/g)) cues.add(mm[1]);
  return { files, artSrc, cues, sim: readText(ROOT, 'tools', 'sim.js'), duel: readText(SRC, 'scenes', 'duel.js'),
    rooms: { trials: readText(SRC, 'scenes', '_trials.js'), altar: readText(SRC, 'scenes', '_altar.js') } };
}

// Every check over the walk; a check that throws on malformed data is a FAIL of that check, not a crash.
function lintAll(src, fights) {
  const faces = R.Run.BOSSES;
  const w = walk(fights);
  const fails = w.errs.map(e => ({ check: 'walk', msg: e }));
  const run = (check, fn) => { try { fails.push(...fn()); } catch (e) { fails.push({ check, msg: 'the check threw: ' + (e && e.message ? e.message : String(e)) }); } };
  if (!fights) run('walk', () => checkFights(FIGHTS));
  run('a', () => checkCoverage(w.rows));
  run('b', () => checkCards(w.rows));
  run('c', () => checkFaceText(faces, src.artSrc));
  run('d', () => checkLook(w.rows, faces, src.cues));
  run('e', () => checkMirrorHonesty(w.rows));
  return { rows: w.rows, fails };
}

// ---- self-tests: each check must be able to fail. In-memory only (tables and copies of the source text); every
// mutation is restored. Targets are picked from the walk or found by the same extractors the checks use, so a change
// in src does not break them; a target that is gone is skipped (INFO), because the main pass already FAILs on it.
function selfTests(src, base, parityOk) {
  const self = [], skipped = [];
  const expect = (cond, msg) => { checks++; if (!cond) self.push({ check: 'self-test', msg }); };
  const MOV = R.Run.MOVEMENTS, before = JSON.stringify(MOV);
  const SCRATCH = { id: 'zz_scratch', lead: 'even', form: [1, 2, 3, 4], wheel: 'SGFSGF' };
  // movements replaced for one lint, then put back
  const withMoves = (repl, fn) => { const was = {}; for (const i of Object.keys(repl)) { was[i] = MOV[i]; MOV[i] = repl[i]; } try { return fn(); } finally { for (const i of Object.keys(was)) MOV[i] = was[i]; } };
  const restored = what => expect(JSON.stringify(MOV) === before, what + ': R.Run.MOVEMENTS not restored');
  {   // 1. a scratch movement through the real walk: a mimic with a tension floor and no cards
    const res = withMoves({ 2: { act: 2, name: 'b', mimic: true, floor: 2, change: 'swap', zz_field: 1, cards: [] } }, () => lintAll(src, [SCRATCH]));
    const got = res.fails, has = pred => got.some(pred);
    expect(res.rows.length === 10, 'scratch movement: the walk gave ' + res.rows.length + ' rows, expected 10');
    expect(has(f => f.check === 'a' && f.rule === 'mimic' && f.n === 7 && f.k === 2), 'scratch movement: (a) mimic not caught');
    expect(has(f => f.check === 'a' && f.rule === 'floor=2' && f.n === 7 && f.k === 2), 'scratch movement: (a) floor=2 not caught');
    for (const r of res.rows) if (r.mimic && r.calls) expect(has(f => f.check === 'e' && f.n === r.n && f.k === r.k), 'scratch movement: (e) missed a mimic fight that calls at ' + cellOf(r));
    expect(has(f => f.check === 'd' && /change "swap" on entering movement 2/.test(f.msg)) && has(f => f.check === 'd' && /zz_field/.test(f.msg)), 'scratch movement: (d) a wrong change or an unknown field not caught');
    expect(has(f => f.check === 'a' && f.rule === 'act2'), 'scratch movement: (a) a movement without its card not caught');
    restored('scratch movement');
    const cat = R.Text.taunts.seventh_m5; let noText;
    try { delete R.Text.taunts.seventh_m5; noText = lintAll(src, [SCRATCH]).fails; } finally { R.Text.taunts.seventh_m5 = cat; }
    expect(noText.some(f => f.check === 'c' && /seventh_m5/.test(f.msg)), '(c) missing movement text not caught');
    const noWheel = withMoves({ 1: Object.assign({}, MOV[1], { cards: ['balance'] }) }, () => lintAll(src, [SCRATCH]).fails);
    expect(noWheel.some(f => f.check === 'a' && f.rule === 'wheel'), 'a wheel nobody explained was not caught');
    expect(checkFights(FIGHTS.slice(0, 2)).some(f => /movement 7/.test(f.msg)) && checkFights(FIGHTS.slice(0, 2)).some(f => /lead F/.test(f.msg)), 'a movement or a lead the walk leaves out was not caught');
    restored('wheel card');
  }
  {   // 1b. a malformed movement (not an object) is reported, not a crash
    let res = null, threw = null;
    try { res = withMoves({ 2: null }, () => lintAll(src, [SCRATCH])); } catch (e) { threw = e; }
    expect(!threw, 'malformed movement: lintAll threw ' + (threw && threw.message));
    expect(!!res && res.fails.some(f => f.check === 'walk') && res.fails.some(f => f.check === 'd'), 'malformed movement: no walk or no (d) failure reported');
    restored('malformed movement');
  }
  {   // 2. stale detection: with no failures every KNOWN row is stale (a scratch row stands in while the table is empty)
    KNOWN.push({ id: 'zz-scratch', push: 'P0', text: 'scratch', match: () => false, cells: ['zz d1p1'] });
    let none;
    try { none = classify([]); expect(none.real.some(f => f.msg.indexOf('stale KNOWN row zz-scratch:') === 0), 'no failures: a scratch KNOWN row was not reported stale'); } finally { KNOWN.pop(); }
    for (const k of KNOWN) expect(none.real.some(f => f.msg.indexOf('stale KNOWN row ' + k.id + ':') === 0), 'no failures: KNOWN ' + k.id + ' was not reported stale');
  }
  {   // 3. a fixed stance: the first stance-shown final phase set to honesty 1, through the real walk
    const tgt = base.rows.find(r => r.n === 7 && r.k > 1 && r.stance !== 'none' && !r.mimic);
    if (!tgt) skipped.push('(f) through the walk (no stance-shown final phase)');
    else {
      const ph = MOV[tgt.D.act];
      const hadH = own(ph, 'honesty'), oldH = ph.honesty;
      let got;
      ph.honesty = 1;
      try { got = lintAll(src, FIGHTS.filter(f => f.id === tgt.face)).fails; } finally { if (hadH) ph.honesty = oldH; else delete ph.honesty; }
      expect(got.some(f => f.check === 'f' && f.face === tgt.face && f.n === 7 && f.k === tgt.k), 'honesty 1 on ' + tgt.face + ' p' + tgt.k + ': (f) not caught');
      restored('honesty mutation');
    }
    // (e) and (f) on edited copies of a row
    const row = base.rows[0];
    if (!row) skipped.push('(e) and (f) on edited rows (the walk gave no rows)');
    else {
      const edited = (o, d) => Object.assign({}, row, o, { D: Object.assign({}, row.D, d || {}) });
      const ef = rows => checkMirrorHonesty(rows).filter(f => f.check === 'e' || f.check === 'f').map(f => f.check).join('');
      expect(ef([edited({ mimic: true, calls: true, stance: null }, { honesty: 0.5 })]) === 'e', '(e) a mimic fight that calls was not caught');
      expect(ef([edited({ mimic: true, calls: false, stance: null }, { honesty: 0.5 })]) === '', '(e) fired on a mimic fight with no calls');
      expect(ef([edited({ mimic: false, calls: false, stance: null }, { honesty: 1 })]) === 'f' && ef([edited({ mimic: false, calls: false, stance: null }, { honesty: 0 })]) === 'f', '(f) a stance that always or never tells the truth was not caught');
      expect(ef([edited({ mimic: false, calls: false, stance: 'none' }, { honesty: 1 })]) === '', '(f) fired on a phase that shows no stance');
    }
  }
  {   // 4. a card that does not fit and a card id that does not exist, on a scratch fight; the failure names it
    const rules = R.Text.rules;
    let got;
    rules.zz_scratch_card = { name: 'A NAME FAR TOO WIDE FOR THE PANEL', line: 'A line long enough that it can only wrap onto three lines inside the card panel, never two.' };
    try { got = withMoves({ 1: Object.assign({}, MOV[1], { cards: ['zz_scratch_card', 'zz_missing'] }) }, () => lintAll(src, [SCRATCH]).fails); }
    finally { delete rules.zz_scratch_card; }
    expect(got.some(f => f.check === 'b' && /zz_scratch_card \(named by zz_scratch p1\): card name/.test(f.msg)), 'card fit: wide name not caught (or the face not named)');
    expect(got.some(f => f.check === 'b' && /zz_scratch_card \(named by zz_scratch p1\): card line wraps to [3-9] lines/.test(f.msg)), 'card fit: a card of 3+ lines not caught (or the face not named)');
    expect(got.some(f => f.check === 'b' && f.face === 'zz_scratch' && /"zz_missing" is not in R\.Text\.rules/.test(f.msg)), 'card fit: missing card id not caught');
    restored('card mutation'); expect(!own(R.Text.rules, 'zz_scratch_card'), 'scratch card not removed');
  }
  {   // 5. the scene anchor, the parity model and the view / screen guards, on edited copies of the source text
    const extra = src.files.map(([r, t]) => [r, r === 'scenes/duel.js' ? t + '\nyield* showCards(S.form.cards);\n' : t]);
    expect(checkCardSites(extra).length === 1, 'anchor: a new showCards call site was not caught');
    if (!parityOk) skipped.push('the parity self-tests (the main pass already FAILs parity on the real source)');
    else {
      const SIMV = /the sim view \(tools\/sim\.js\) differs/, SCREEN = /the screen \(src\/scenes\/duel\.js\) differs/;
      const VIEWG = /\(tools\/sim\.js\); the sim and the screen must change in lockstep/, SCRG = /\(src\/scenes\/duel\.js\); the sim and the screen must change in lockstep/;
      // edit one source at the first match of re (to: a string or a function of the match) and expect a failure like want
      const mutate = (what, side, re, to, want) => {
        const text = side === 'sim' ? src.sim : src.duel;
        if (!re.test(text)) { skipped.push(what); return; }
        const m = text.replace(re, to);
        if (m === text) { skipped.push(what); return; }
        const pf = (side === 'sim' ? checkParity(m, src.duel) : checkParity(src.sim, m)).fails;
        expect(pf.some(f => want.test(f.msg)), 'parity: ' + what + ' was not caught' + (pf.length ? ' as expected (first: ' + pf[0].msg.slice(0, 160) + ')' : ''));
      };
      const TALLY = /\bview\.info\.tallyH = [^;\n]+;/, HINT = /\bS\.hint = hintFor\(duel\);/;
      // the model, each side
      mutate('a sim view without the Ledger', 'sim', /(\bview\.info\.ledger = )[^;\n]+;/, '$1null;', SIMV);
      mutate('a sim view without the Tally', 'sim', /(\bview\.info\.tallyH = )[^;\n]+;/, '$1null;', SIMV);
      mutate('a sim view without the coin stamp', 'sim', /(\bview\.info\.stamp = )[^;\n]+;/, '$1null;', SIMV);
      mutate('a hint row that never shows', 'duel', /(\bvar hint = S\.input \? \().+(\) : null;)/, '$1null$2', SCREEN);
      mutate('a stamp draw with its condition inverted', 'duel', /(\bif \()(S\.stamp !== null)([^\n{]*)(\) \{\n[ \t]*R\.Font\.draw\(g, S\.stamp \?)/, '$1$2 && !($2$3)$4', SCREEN);
      // the view guards: a second conditional write, a new field, a guarded write, an alias, the bot handed the seal,
      // a public field from the seal, view handed to a helper
      mutate('a second, conditional view.info.stamp write', 'sim', TALLY, s => s + '\n      if (inf.tally) view.info.stamp = sealed.honest;', VIEWG);
      mutate('a second, conditional view.info.ledger write', 'sim', TALLY, s => s + '\n      if (called) view.info.ledger = { top: sealed.move, dots: 3 };', VIEWG);
      mutate('a new view field', 'sim', TALLY, s => s + ' view.zzPeek = sealed.move;', VIEWG);
      mutate('a modeled view write inside a block', 'sim', /\bview\.info\.stamp = [^;\n]+;/, s => 'if (called) {\n        ' + s + '\n      }', VIEWG);
      mutate('a write through an alias of view.info', 'sim', TALLY, s => s + '\n      const zzv = view.info; zzv.stamp = sealed.honest;', VIEWG);
      mutate('bot.pick handed the seal', 'sim', /\bbot\.pick\(view\)/, 'bot.pick(view, sealed)', VIEWG);
      mutate('the held blow shows its seal', 'sim', /pressPick\(sealed\.tell, /, 'pressPick(sealed.move, ', VIEWG);
      mutate('the stance of a held blow changed before the pick', 'sim', /const m = bot\.press /, 'sealed.tell = sealed.move; const m = bot.press ', VIEWG);
      mutate('the held pick reaches past its inputs', 'sim', /let best = 'B', top = 0;/, s => s + ' if (cur) tell = cur.sealed.move;', VIEWG);
      mutate('the held choice read from the seal afterwards', 'sim', /(const m = bot\.press \? [^\n]*)/, '$1 if (sealed.move === \'S\') o.gain = 0;', VIEWG);
      mutate('view handed to a helper', 'sim', TALLY, s => s + '\n      zzLeak(view, sealed);', VIEWG);
      const pub = Object.keys(VIEW_PUBLIC).find(k => k !== 'use' && k !== 'ahead');
      mutate('a public view field read from the seal', 'sim', new RegExp('\\bview\\.' + pub + ' = [^;\n]+;'), 'view.' + pub + ' = sealed.move;', VIEWG);
      mutate('a reveal that hands the bot the stance', 'sim', /\breturn cur\.sealed\.honest;/, s => s + '\n    if (r.kind === \'zz\') return cur.sealed.tell;', VIEWG);
      // the screen guards: a second conditional stance write, a seal read through a local
      mutate('a second, conditional S.tell write', 'duel', HINT, s => s + '\n    if (S.called) S.tell = sealed.move;', SCRG);
      for (const scr of SCREENS) if (scr.key !== 'duel') {
        const cut = (what, from, to) => {
          const t = src.rooms[scr.key].replace(from, to), pf = checkParity(src.sim, src.duel, Object.assign({}, src.rooms, { [scr.key]: t })).fails;
          expect(t !== src.rooms[scr.key] && pf.some(f => f.msg.indexOf('(' + scr.file + ')') > 0), 'parity: ' + what + ' in ' + scr.file + ' was not caught');
        };
        cut('a second S.tell write', 'S.input = true;\n      yield', 'if (S.coin) S.tell = sealed.move;\n      S.input = true;\n      yield');
        cut('a seal read through a local', 'S.input = true;\n      yield', 'var zzPeek = sealed.move; S.input = true;\n      yield');
        cut('a stance shown before the save', /(run\.pending = \{ sealed: sealed,[^\n]*\n)/, 'yield* st.tell(sealed.shown ? sealed.tell : null, {}); st.tell(sealed.tell);\n$1');
        cut('a seal that is not stored', 'run.pending = { sealed: sealed,', 'run.zz = { sealed: sealed,');
      }
      mutate('a seal read through a local', 'duel', HINT, s => s + '\n    var zzPeek = sealed.move; S.bub = zzPeek;', SCRG);
    }
  }
  return { self, skipped };
}

function main(src) {
  const out = [];
  const base = lintAll(src, null);
  checks++;
  if (base.rows.length !== ROWS_EXPECTED) base.fails.push({ check: 'walk', msg: 'the walk gave ' + base.rows.length + ' rows, expected ' + ROWS_EXPECTED + ' (a face or phase was added or removed: update ROWS_EXPECTED)' });
  checks++;
  if (src.cues.size === 0 || !src.cues.has('boss')) base.fails.push({ check: 'd', msg: 'extractor broke: no CUES.<name> = assignments found in src/audio/audio.js' });
  base.fails.push(...checkCardSites(src.files));
  SRC_ROOMS = src.rooms;
  const par = checkParity(src.sim, src.duel);
  base.fails.push(...par.fails);
  const cls = classify(base.fails);

  if (VERBOSE) {
    out.push('face         fight  calls mimic stance floor copy innate                       fort cards                    who    mask      arena      music change  honesty');
    for (const r of base.rows) {
      const D = r.D;
      out.push([r.face.padEnd(12), ('d' + r.n + 'p' + r.k).padEnd(6), String(r.calls).padEnd(5), String(r.mimic).padEnd(5),
        String(r.stance).padEnd(6), String(r.floor).padEnd(5), String(D.copyBoons).padEnd(4), JSON.stringify(D.innate).padEnd(28), String(D.fortify).padEnd(4),
        JSON.stringify(D.cards).padEnd(24), String(D.who).padEnd(6), String(D.mask).padEnd(9), String(D.arena).padEnd(10), String(D.music).padEnd(5), String(D.change).padEnd(7),
        String(Math.round(D.honesty * 1000) / 1000)].join(' '));
    }
  }

  const st = selfTests(src, base, par.fails.length === 0);

  // ---- report
  const real = cls.real.concat(st.self);
  for (const f of real) out.push(failLine(f));
  for (const k of cls.known) out.push('KNOWN ' + k.id + ' ' + k.push + ': ' + k.text + ' - ' + k.cells.length + ' cells: ' + k.cells.join(', '));
  if (st.skipped.length) out.push('INFO self-test: test_rules skipped ' + st.skipped.length + ' self-tests with no target left in the source (the main pass FAILs on the same gap): ' + st.skipped.join('; '));
  const knownTxt = cls.known.map(k => k.id + ' x' + k.cells.length).join(', ');
  if (real.length) out.push('test_rules: FAILED ' + real.length + ' - ' + checks + ' checks, ' + base.rows.length + ' rows' + (knownTxt ? ', known: ' + knownTxt : ''));
  else out.push('test_rules: ALL PASS - ' + checks + ' checks, ' + base.rows.length + ' rows, ' + cls.known.length + ' known (' + knownTxt + ')');
  process.stdout.write(out.join('\n') + '\n');
  process.exitCode = real.length ? 1 : 0;
}

// An exception anywhere (a missing source file, a module that does not load, a bug here) is one FAIL line and the
// summary line, never only a stack trace.
let stage = 'load';
try {
  loadModules();
  const src = sources();
  stage = 'run';
  main(src);
} catch (e) {
  const msg = String(e && e.message ? e.message : e).split('\n')[0];
  process.stdout.write('FAIL [' + stage + '] ' + msg + '\n' +
    'test_rules: FAILED 1 - the lint stopped on an exception while it ' + (stage === 'load' ? 'loaded src' : 'ran') + ' (stack on stderr)\n');
  process.stderr.write(String((e && e.stack) || e) + '\n');
  process.exitCode = 1;
}
