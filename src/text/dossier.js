// SHOW ME MY RIVAL - everything written down rather than said: the dossier, card flavor, unlocks, menus.
// Loads after text/strings.js and text/taunts.js and extends R.Text. Pure: no DOM.
// Nothing in here throws on bad input; a malformed stat gets a generic line.
(function (R) {
  'use strict';

  var T = R.Text = R.Text || {};

  var MOVE_NAME = { S: 'Strike', G: 'Guard', F: 'Feint' };
  var MOVE_VARS = { move: 1, counterMove: 1, oldMove: 1, prevMove: 1, tellMove: 1, a: 1, b: 1 };
  var MAX_LINE = 78;
  var MAX_CTX = 28;
  var GENERIC = "I'm still studying this one. Give it time.";

  // ------------------------------------------------------------------ tolerant readers

  function num(x) { return (typeof x === 'number' && isFinite(x)) ? x : null; }

  // 'S' | 'Strike' | 'strike' -> 'Strike'; anything else -> ''.
  function nm(x) {
    if (typeof x !== 'string' || !x) return '';
    if (MOVE_NAME[x]) return MOVE_NAME[x];
    var n = MOVE_NAME[x.charAt(0).toUpperCase()];
    return (n && n.toLowerCase() === x.toLowerCase()) ? n : '';
  }

  // Local stand-in so this file also works without taunts.js.
  function fill(template, vars) {
    if (typeof T.fill === 'function') return T.fill(template, vars);
    var missing = false;
    var out = String(template).replace(/\{(\w+)\}/g, function (all, k) {
      var v = vars ? vars[k] : undefined;
      if (v === undefined || v === null || v === '') { missing = true; return ''; }
      return String(v);
    });
    return missing ? null : out.charAt(0).toUpperCase() + out.slice(1);
  }

  // One flat, safe view of a stat: id, variant, pct, n and every move as a display name.
  function read(stat) {
    var s = (stat && typeof stat === 'object') ? stat : {};
    var v = (s.vars && typeof s.vars === 'object') ? s.vars : {};
    var pct = num(v.pct); if (pct === null) pct = num(s.pct);
    if (pct !== null) pct = Math.max(0, Math.min(100, Math.round(pct)));
    var n = num(s.n); if (n === null) n = num(v.n);
    if (n !== null) n = Math.max(0, Math.round(n));
    return {
      id: typeof s.id === 'string' ? s.id : '',
      variant: typeof v.variant === 'string' ? v.variant : '',
      pct: pct,
      n: n,
      move: nm(v.move) || nm(s.move),
      prevMove: nm(v.prevMove),
      a: nm(v.a),
      b: nm(v.b),
      tellMove: nm(v.tellMove),
      oldMove: nm(v.oldMove),
      // broken_habit: which habit was broken, if the brain says so
      habit: typeof v.habit === 'string' ? v.habit : (typeof v.habitId === 'string' ? v.habitId : ''),
      ctx: (typeof v.ctxPhrase === 'string' && v.ctxPhrase && v.ctxPhrase.length <= MAX_CTX) ? v.ctxPhrase : '',
      vars: v
    };
  }

  // ------------------------------------------------------------------ context phrases

  // "{ctxPhrase}, you {moveLower} {pct}% of the time." Lower case, at most 28 characters.
  function ctxOf(id, o) {
    switch (id) {
      case 'fav_move': return 'as a rule';
      case 'opening': return 'on the first turn';
      case 'after_loss': return 'after you take a hit';
      case 'after_win': return 'after you land a hit';
      case 'repeat': return 'from turn to turn';
      case 'two_step': return o.prevMove ? 'after a ' + o.prevMove : 'after your last move';
      case 'loop3': return (o.a && o.b) ? 'after ' + o.a + ' then ' + o.b : 'in your little waltz';
      case 'low_hp': return "when you're nearly dead";
      case 'tell_trust': return 'when I show a stance';
      case 'tell_by_stance': return o.tellMove ? 'when I show you ' + o.tellMove : 'when I show you a stance';
      case 'after_burn': return 'right after I fool you';
      case 'echo_rival': return o.variant === 'counters' ? 'one move too late' : 'one move behind me';
      case 'deathblow_nerves': return 'at three pips';
      case 'broken_panic': return 'with your guard broken';
      case 'vs_broken': return 'when my guard is broken';
      case 'predictability': return 'as a rule';
      case 'broken_habit':
        if (o.ctx) return o.ctx;
        if (o.habit && o.habit !== 'broken_habit') return ctxOf(o.habit, o);
        return 'by habit';
      default: return 'as a rule';
    }
  }

  function ctxPhrase(stat) {
    try {
      var o = read(stat);
      var c = ctxOf(o.id, o);
      return (typeof c === 'string' && c && c.length <= MAX_CTX) ? c : 'as a rule';
    } catch (e) {
      return 'as a rule';
    }
  }

  // Stats that are not about one move get a verb that fits the same sentences:
  // "{ctxPhrase}, you {moveLower} {pct}% of the time." The low side of a two-sided stat
  // is flipped (8% repeats becomes "you switch 92% of the time") so the line stays a boast.
  function verbFor(o) {
    var low = false;
    switch (o.id) {
      case 'repeat':
        low = o.variant === 'never_repeats' || (o.variant !== 'repeats' && o.pct !== null && o.pct <= 25);
        return { move: low ? 'Switch' : 'Repeat', flip: low };
      case 'tell_trust':
        low = o.variant === 'paranoid' || (o.variant !== 'gullible' && o.pct !== null && o.pct <= 35);
        return { move: low ? 'Doubt' : 'Trust', flip: low };
      case 'after_burn':
        low = o.variant === 'sulks' || (o.variant !== 'never_learns' && o.pct !== null && o.pct <= 35);
        return { move: low ? 'Doubt' : 'Trust', flip: low };
      case 'echo_rival':
        return { move: o.variant === 'counters' ? 'Counter' : 'Copy', flip: false };
      default:
        return null;
    }
  }

  // Everything a taunt template may ask of a stat: {pct, move, moveLower, ctxPhrase, ...stat.vars}.
  function tauntVars(stat) {
    var out = {};
    try {
      var o = read(stat), k, val;
      for (k in o.vars) {
        if (!Object.prototype.hasOwnProperty.call(o.vars, k)) continue;
        val = o.vars[k];
        if (typeof val === 'number' && isFinite(val)) out[k] = val;
        else if (typeof val === 'string' && val) out[k] = (MOVE_VARS[k] && nm(val)) ? nm(val) : val;
      }
      if (o.a) out.a = o.a;
      if (o.b) out.b = o.b;
      if (o.prevMove) out.prevMove = o.prevMove;
      if (o.tellMove) out.tellMove = o.tellMove;
      if (o.oldMove) out.oldMove = o.oldMove;
      else if (o.id === 'broken_habit' && o.move) out.oldMove = o.move;

      var pct = o.pct, move = o.move, verb = verbFor(o);
      if (verb) {
        move = verb.move;
        if (verb.flip && pct !== null) pct = 100 - pct;
      }
      if (pct !== null) out.pct = pct; else delete out.pct;
      if (move) { out.move = move; out.moveLower = move.toLowerCase(); }
      else { delete out.move; delete out.moveLower; }
      if (o.n !== null) out.n = o.n;
      out.ctxPhrase = ctxPhrase(stat);
    } catch (e) {
      out.ctxPhrase = 'as a rule';
    }
    return out;
  }

  // ------------------------------------------------------------------ dossier sentences

  // Three phrasings per id; two-sided stats are keyed by vars.variant with '_' as the neutral line.
  var LINES = {
    fav_move: [
      "You {moveLower} {pct}% of the time. It's less a choice than a pulse.",
      "{move} is {pct}% of everything you do. I checked. {n} turns.",
      "{pct}% {move}, across {n} turns. You have a type."
    ],
    opening: [
      "You open with {move} {pct}% of duels. I open with knowing that.",
      "First move: {move}, {pct}% of the time. Hello to you too.",
      "Every duel starts the same. {move}. {pct}%. Like a greeting."
    ],
    after_loss: [
      "After taking a hit you {moveLower} {pct}% of the time. Pain makes you honest.",
      "Hurt you, and you {moveLower}. {pct}%. I hurt you on purpose.",
      "{pct}% {move} after a wound. You flinch in one direction."
    ],
    after_win: [
      "After landing one you {moveLower} {pct}% of the time. Success makes you simple.",
      "Win an exchange and you {moveLower}. {pct}%. Pride is a tell.",
      "{pct}% {move} after a hit lands. You celebrate the same way each time."
    ],
    repeat: {
      repeats: [
        "You repeat your last move {pct}% of the time. I heard you the first time.",
        "Same move twice, {pct}% of the time. An echo with a sword.",
        "{pct}% of your moves are the one before. I only have to listen once."
      ],
      never_repeats: [
        "You repeat a move {pct}% of the time. Never is also a pattern.",
        "Never the same move twice. So I cross one off and pick from two.",
        "You switch every turn. You think it's cunning. It's a schedule."
      ],
      _: [
        "You repeat your last move {pct}% of the time. I keep count."
      ]
    },
    two_step: [
      "{prevMove}, then {move}. {pct}% of the time. I hum along.",
      "After {prevMove} comes {move}. {pct}%. Dusk follows day less reliably.",
      "{prevMove} leads you to {move}, {pct}% of the time. I know the dance."
    ],
    loop3: [
      "{a}, {b}, {move}. Your little waltz. {pct}% of the time.",
      "{a}, then {b}, then {move}. {pct}%. I tap my foot.",
      "Three steps: {a}, {b}, {move}. {pct}%. You dance; I lead."
    ],
    low_hp: [
      "Near death you {moveLower} {pct}% of the time. Fear has one idea.",
      "At death's door you knock the same way. {move}. {pct}%.",
      "{pct}% {move} when you're dying. That's when I stop guessing."
    ],
    tell_trust: {
      gullible: [
        "You believe my stance {pct}% of the time. I'm touched. And lying.",
        "{pct}% of the time you take my stance at its word. It has no word.",
        "I show, you obey. {pct}%. I've had candles with more doubt."
      ],
      paranoid: [
        "You believe my stance {pct}% of the time. So lately I tell the truth.",
        "Only {pct}% trust. You doubt everything. Doubt reads just as easily.",
        "You trust me {pct}% of the time. Wise. Useless, but wise."
      ],
      _: [
        "You believe my stance {pct}% of the time. I keep the figure handy."
      ]
    },
    tell_by_stance: [
      "When I show {tellMove} you {moveLower} {pct}% of the time. So I show it.",
      "Show you {tellMove}, get {move}. {pct}%. Like ringing a bell.",
      "My {tellMove} stance pulls {move} out of you. {pct}%. Reliably."
    ],
    after_burn: {
      never_learns: [
        "Fooled once, you trust me again {pct}% of the time. Bless you.",
        "I lie, it hurts, and {pct}% of the time you believe the next one.",
        "Burned, then trusting again: {pct}%. You forgive faster than I lie."
      ],
      sulks: [
        "Fooled once, you trust me again only {pct}% of the time. You sulk.",
        "After a lie lands you believe me {pct}% of the time. So then I'm honest.",
        "One lie and you stop listening. {pct}% trust. A grudge is a pattern too."
      ],
      _: [
        "After a lie lands, you trust my next stance {pct}% of the time."
      ]
    },
    echo_rival: {
      copies: [
        "You copy what I just did {pct}% of the time. Flattering. Fatal.",
        "{pct}% of your moves are my last one. I'm fighting my own shadow.",
        "Whatever I play, you play next. {pct}%. I lead; you follow."
      ],
      counters: [
        "You answer my last move {pct}% of the time. I've moved on by then.",
        "{pct}% of the time you counter what I already did. One turn late.",
        "You fight the turn before this one. {pct}%. I live in this one."
      ],
      _: [
        "My last move decides your next, {pct}% of the time."
      ]
    },
    deathblow_nerves: [
      "At three pips you {moveLower} {pct}% of the time. Nerves are a tell.",
      "Full tension, and it's {move}. {pct}%. The big moment has one answer.",
      "{pct}% {move} at Deathblow. When it matters most, you think least."
    ],
    broken_panic: [
      "Guard broken, you {moveLower} {pct}% of the time. Panic has a favorite.",
      "Take your guard away and you {moveLower}. {pct}%. Every time, nearly.",
      "{pct}% {move} with your guard down. Two choices, and you use one."
    ],
    vs_broken: [
      "When my guard breaks you {moveLower} {pct}% of the time. I plan my falls.",
      "Break my guard and it's {move}. {pct}%. You smell blood the same way.",
      "{pct}% {move} once my guard is gone. Even your greed keeps a schedule."
    ],
    broken_habit: [
      "You used to {oldMove} {ctxPhrase}. You stopped. I noticed.",
      "{oldMove} {ctxPhrase}: retired. My notes are in mourning.",
      "You broke your {oldMove} habit. I'm keeping the old page anyway."
    ],
    record: [
      "Your record. I keep it better than you do.",
      "The ledger. Every entry is you. Most are deaths.",
      "For the record. There is always a record."
    ]
  };

  // A stat that is shown but not yet skewed enough to mock (strength 0) gets an honest shrug
  // instead of a boast. The two-sided stats use their neutral '_' line for this.
  var MILD = {
    fav_move: "You {moveLower} {pct}% of the time. Barely a preference. I'll wait.",
    opening: "You open with {move} {pct}% of duels. Not a habit. Not yet.",
    after_loss: "After a hit you {moveLower} {pct}% of the time. Nothing I can use.",
    after_win: "After landing one you {moveLower} {pct}% of the time. Unremarkable.",
    two_step: "{prevMove}, then {move}: {pct}% of the time. Loose. I'm patient.",
    loop3: "{a}, {b}, {move}: {pct}%. Not a waltz yet. A shuffle.",
    low_hp: "Near death you {moveLower} {pct}% of the time. You keep your head.",
    tell_by_stance: "When I show {tellMove} you {moveLower} {pct}% of the time. Hardly a leash.",
    echo_rival: "My last move sways your next {pct}% of the time. Faintly.",
    deathblow_nerves: "At three pips you {moveLower} {pct}% of the time. Steadier than I'd like.",
    broken_panic: "Guard broken, you {moveLower} {pct}% of the time. Sensible. Annoying.",
    vs_broken: "When my guard breaks you {moveLower} {pct}% of the time. No pattern there."
  };

  // One mocking sentence for a brain stat. The phrasing is picked from stat.n, so the
  // same data reads the same way every time the screen is drawn.
  function dossierLine(stat) {
    try {
      var o = read(stat);
      if (o.id === 'predictability') return predictabilityLine(o.pct === null ? NaN : o.pct);
      var set = Object.prototype.hasOwnProperty.call(LINES, o.id) ? LINES[o.id] : null;
      if (!set) return GENERIC;
      var mild = typeof stat.strength === 'number' && stat.strength <= 0 && o.id !== 'broken_habit' && o.id !== 'record';
      if (!Array.isArray(set)) set = (!mild && Object.prototype.hasOwnProperty.call(set, o.variant)) ? set[o.variant] : set._;
      if (!Array.isArray(set) || !set.length) return GENERIC;

      var vars = {
        pct: o.pct, n: o.n, move: o.move, moveLower: o.move ? o.move.toLowerCase() : undefined,
        prevMove: o.prevMove, a: o.a, b: o.b, tellMove: o.tellMove,
        oldMove: o.oldMove || (o.id === 'broken_habit' ? o.move : ''),
        ctxPhrase: ctxOf(o.id, o)
      };
      if (mild && typeof MILD[o.id] === 'string') {
        var m = fill(MILD[o.id], vars);
        if (typeof m === 'string' && m && m.length <= MAX_LINE) return m;
      }
      var start = (o.n === null ? 0 : o.n) % set.length;
      for (var i = 0; i < set.length; i++) {
        var s = fill(set[(start + i) % set.length], vars);
        if (typeof s === 'string' && s && s.length <= MAX_LINE) return s;
      }
      return GENERIC;
    } catch (e) {
      return GENERIC;
    }
  }

  // ------------------------------------------------------------------ predictability gauge

  var PREDICT = [
    { max: 25, lines: [                         // grudging respect
      "Predictability {score}. I can't read you. I hate that. Well done.",
      "{score}. You are fog with a sword. I'm almost impressed.",
      "A score of {score}. Either you're good or you're guessing. Keep at it."
    ] },
    { max: 45, lines: [
      "Predictability {score}. I catch you now and then. It's enough.",
      "{score}. Mostly smoke, some mirror. I'm working on it.",
      "A score of {score}. You have habits. They're just shy."
    ] },
    { max: 60, lines: [
      "Predictability {score}. I read you like a letter. A short one.",
      "{score}. I know your move before you do, often enough.",
      "A score of {score}. You're becoming familiar. Not a compliment."
    ] },
    { max: 80, lines: [
      "Predictability {score}. You're not dueling me. You're reciting.",
      "{score}. I've stopped guessing. I just wait where you'll be.",
      "A score of {score}. I could fight you by post."
    ] },
    { max: 100, lines: [                        // savage
      "Predictability {score}. I could beat you with the mask on backwards.",
      "{score}. You are a sundial. I am the sun.",
      "A score of {score}. I don't need the dossier. I need a calendar."
    ] }
  ];
  var PREDICT_UNKNOWN = "I'm still measuring you. Hold still.";

  function predictabilityLine(score) {
    var sc = num(score);
    if (sc === null) return PREDICT_UNKNOWN;
    sc = Math.max(0, Math.min(100, Math.round(sc)));
    for (var i = 0; i < PREDICT.length; i++) {
      if (sc <= PREDICT[i].max) {
        var set = PREDICT[i].lines;
        return fill(set[sc % set.length], { score: sc }) || PREDICT_UNKNOWN;
      }
    }
    return PREDICT_UNKNOWN;
  }

  // ------------------------------------------------------------------ lifetime record

  function band(value, steps) {          // steps: [[max, text], ...], last entry is the catch-all
    for (var i = 0; i < steps.length; i++) if (value <= steps[i][0]) return steps[i][1];
    return steps[steps.length - 1][1];
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  // Rows for the dossier's record block: [{ id, label, value, jab }]. Rows without data are skipped.
  function recordLines(memory) {
    var rows = [];
    try {
      var m = (memory && typeof memory === 'object') ? memory : {};
      var runs = num(m.runs), deaths = num(m.deaths), wins = num(m.wins), best = num(m.bestDuel);
      var sw = num(m.streakW) || 0, sl = num(m.streakL) || 0;
      var played = runs !== null && runs >= 1;

      if (played) rows.push({ id: 'runs', label: 'RUNS', value: String(runs), jab: band(runs, [
        [1, "A first visit. Mind the ash."],
        [9, "Early days. I'm still sharpening the pencil."],
        [49, "You keep coming back. I keep being here."],
        [99, "At this point it's a standing appointment."],
        [Infinity, "I've known cathedrals with shorter histories."]]) });

      if (deaths !== null && (played || deaths > 0)) rows.push({ id: 'deaths', label: 'DEATHS', value: String(deaths), jab: band(deaths, [
        [0, "None yet. Give it a minute."],
        [9, "I remember each one fondly."],
        [49, "I've started naming them."],
        [Infinity, "The floor is mostly you now."]]) });

      if (wins !== null && (played || wins > 0)) rows.push({ id: 'wins', label: 'WINS', value: String(wins), jab: band(wins, [
        [0, "Nothing here. I dusted anyway."],
        [1, "Once. I've framed it. Facing the wall."],
        [4, "A few. I'm told this builds character."],
        [Infinity, "Too many. I'm taking it personally."]]) });

      if (best !== null && best >= 1) {
        var b = Math.min(8, Math.round(best));
        rows.push({ id: 'best', label: 'FARTHEST', value: b >= 8 ? 'THE UNMASKED' : 'DUEL ' + b, jab:
          b >= 8 ? (wins ? "You've seen all of me. You came back anyway." : "You saw under the mask. It saw you back.")
          : b === 7 ? "You've seen the altar. Not what's under the mask."
          : b === 1 ? "You've never seen duel 2. It's lovely."
          : "You've never seen duel " + (b + 1) + ". It's right there." });
      }

      var cl = m.closestLoss;
      if (cl && typeof cl === 'object' && num(cl.rivalHp) !== null) {
        var rh = Math.max(0, Math.round(cl.rivalHp)), cd = num(cl.duel);
        var where = cd !== null ? "Duel " + Math.round(cd) + ". " : "";
        rows.push({ id: 'closest', label: 'CLOSEST LOSS', value: rh + ' HP LEFT', jab:
          rh <= 2 ? "I had " + rh + " left. Does that keep you up?"
          : rh <= 5 ? where + "Close. 'Close' is my favorite."
          : where + "Not close. Still your closest." });
      }

      var fd = m.fastestDeath;
      if (fd && typeof fd === 'object' && num(fd.turns) !== null) {
        var ft = Math.max(0, Math.round(fd.turns));
        rows.push({ id: 'fastest', label: 'FASTEST DEATH', value: plural(ft, 'TURN', 'TURNS'), jab: band(ft, [
          [5, "Over before the candles noticed."],
          [12, "Brief. I barely got to gloat."],
          [Infinity, "Your quickest. It still felt long."]]) });
      }

      var lw = m.lastWin;
      if (lw && typeof lw === 'object') {
        var lm = nm(lw.move), lh = num(lw.hp), lr = num(lw.run);
        var how = lm ? "A " + lm : "A win";
        rows.push({ id: 'lastWin', label: 'LAST WIN', value: lr !== null ? 'RUN ' + Math.round(lr) : (lm ? lm.toUpperCase() : 'ONCE'), jab:
          lh === null ? how + " finished me. I replay it nightly."
          : lh <= 3 ? how + ", with " + Math.round(lh) + " HP left. Barely counts."
          : how + ", with " + Math.round(lh) + " HP left. I replay it." });
      }

      if (sw >= 1) rows.push({ id: 'streak', label: 'STREAK', value: plural(Math.round(sw), 'WIN', 'WINS'), jab: band(sw, [
        [1, "One win. Don't call it a streak."],
        [3, "Stop it. I mean that."],
        [Infinity, "I've begun to dread the door opening."]]) });
      else if (sl >= 1) rows.push({ id: 'streak', label: 'STREAK', value: plural(Math.round(sl), 'DEATH', 'DEATHS'), jab: band(sl, [
        [2, "A stumble. So far."],
        [5, "That's not a streak. That's a habit."],
        [Infinity, "I'd offer advice, but this is funnier."]]) });
    } catch (e) { /* return what we have */ }
    return rows;
  }

  // ------------------------------------------------------------------ dossier furniture

  var HEADERS = {
    habit: [
      "ON THE SUBJECT OF YOU",
      "WHEN YOU ARE FRIGHTENED",
      "YOUR LITTLE WALTZES",
      "A CREATURE OF HABIT",
      "WHAT YOU THINK IS SECRET",
      "HABITS, ALPHABETICAL"
    ],
    tell: [
      "ON TRUSTING A MASK",
      "WHAT YOU BELIEVE",
      "LIES YOU HAVE ENJOYED"
    ],
    record: [
      "A HISTORY OF YOUR DEATHS",
      "THE LEDGER",
      "FOR THE RECORD",
      "HOW IT USUALLY ENDS",
      "KNOWN WEAKNESSES"
    ]
  };

  // A section title for a stat kind ('habit' | 'tell' | 'record'); n picks the variant.
  function dossierHeader(kind, n) {
    var set = HEADERS[kind] || HEADERS.habit;
    var i = num(n); i = i === null ? 0 : Math.abs(Math.round(i));
    return set[i % set.length];
  }

  // ------------------------------------------------------------------ boons and relics

  // Display name + one line of flavor. Some flavor is the Rival's own note in the margin.
  var BOON = {
    coiled_riposte: { name: "Coiled Riposte", flavor: "Patience first. Then the blade. In that order." },
    thorned_guard: { name: "Thorned Guard", flavor: "A shield that bites the hand that tests it." },
    stone_patience: { name: "Stone Patience", flavor: "Stand still long enough and you become the wall." },
    iron_oath: { name: "Iron Oath", flavor: "An oath holds exactly once. Spend it well." },
    resonance: { name: "Resonance", flavor: "When two blades agree, the whole nave hums." },
    ash_veil: { name: "Ash Veil", flavor: "What has already burned is hard to burn again." },
    deathblow_creed: { name: "Deathblow Creed", flavor: "At three pips, do not pray. Finish." },
    mirror_etiquette: { name: "Mirror Etiquette", flavor: "Meet yourself, bow, and take something for it." },
    serrated_edge: { name: "Serrated Edge", flavor: "It cuts shallower. It keeps cutting." },
    paper_cuts: { name: "Paper Cuts", flavor: "Small lies, lovingly applied." },
    salt_the_wound: { name: "Salt the Wound", flavor: "Mercy for the bleeding is a waste of good salt." },
    carrion_comfort: { name: "Carrion Comfort", flavor: "Something always feeds. It may as well be you." },
    vampires_curtsy: { name: "Vampire's Curtsy", flavor: "A bow, a smile, a small theft of blood." },
    long_con: { name: "The Long Con", flavor: "The best lies are still working a turn later." },
    turtle_cracker: { name: "Turtle Cracker", flavor: "For those who hide twice in the same shell." },
    debt_collector: { name: "Debt Collector", flavor: "An open guard is a debt. Collect in steel." },
    cornered: { name: "Cornered", flavor: "Nothing fights like a thing with nowhere left." },
    spite: { name: "Spite", flavor: "Hurt me properly and I will remember where." },
    three_faces: { name: "Three Faces", flavor: "Wear a different one each turn. Let it lose count." },
    first_blood: { name: "First Blood", flavor: "Arrive already angry." },
    headsman: { name: "Headsman's Patience", flavor: "Wait until the neck is offered. Then be brief." },
    no_encores: { name: "No Encores", flavor: "I heard it the first time." },
    painted_smile: { name: "The Painted Smile", flavor: "The smile is paint. The teeth behind it are not." },
    mourning_veil: { name: "Mourning Veil", flavor: "It grieves in advance. For you." },
    hungry_mask: { name: "Hungry Mask", flavor: "It eats what it expects. You fed it." },
    sealing_wax: { name: "Sealing Wax", flavor: "Lose with a move and I keep it. Briefly." },
    spare_mask: { name: "Spare Mask", flavor: "One always keeps a second face. I keep several." },
    keyhole: { name: "Keyhole", flavor: "A seal is only wax. Look through it. (Rude.)" },
    truth_candle: { name: "Candle of Truth", flavor: "The one flame it cannot lie in front of." },
    stolen_ledger: { name: "Stolen Ledger", flavor: "Its notes on you. (Give those back.)" },
    liars_tally: { name: "Liar's Tally", flavor: "Count the lies. It hates being counted." },
    coin_of_fools: { name: "Coin of Fools", flavor: "Even it cannot predict a coin. Nor can you." },
    broken_pattern: { name: "Broken Pattern", flavor: "Do the one thing it is sure you will not." },
    ash_of_forgetting: { name: "Ash of Forgetting", flavor: "Feed the fire its notes. (I'll only rewrite them.)" },
    last_candle: { name: "Last Candle", flavor: "When the rest go dark, this one refuses." },
    ember_hoard: { name: "Ember Hoard", flavor: "Warmth, saved for the worst night." },
    oath_S: { name: "Oath of Steel", flavor: "Say it with the blade, every time." },
    oath_G: { name: "Oath of Stone", flavor: "Patience, sworn aloud." },
    oath_F: { name: "Oath of Smoke", flavor: "A promise to never mean it." },
    open_vein: { name: "Open Vein", flavor: "One cut. The rest is waiting." },
    glass_heart: { name: "Glass Heart", flavor: "It rings beautifully. Once." },
    held_breath: { name: "Held Breath", flavor: "Everything, at once, after nothing." },
    long_fall: { name: "The Long Fall", flavor: "The first step is small. Then it is not." },
    restless_hands: { name: "Restless Hands", flavor: "They will not do the same thing twice." },
    relic_ashen_flask: { name: "Ashen Flask", flavor: "It tastes of the last fire. It helps anyway." },
    relic_dented_buckler: { name: "Dented Buckler", flavor: "Every dent is a blow that did not kill you." },
    relic_rusty_nail: { name: "Rusty Nail", flavor: "Pulled from a pew. It was holding a grudge." },
    relic_cracked_mirror: { name: "Cracked Mirror", flavor: "It shows two of you. Both look tense." },
    relic_dealers_thumb: { name: "Dealer's Thumb", flavor: "It was on the scale the whole time." },
    relic_liars_coin: { name: "Liar's Coin", flavor: "Heads, true. Tails, false. It lands once a duel." }
  };

  // ------------------------------------------------------------------ unlocks

  // name = the entry's title in the unlock list; how = the condition, as a dare.
  var UNLOCK = {
    first_death: { name: "First of Many", how: "Die once. It gets easier." },
    die_5: { name: "Slow Learner", how: "Die 5 times. You're nearly there." },
    die_15: { name: "In Mourning", how: "Die 15 times. I'll wear black." },
    die_duel1: { name: "The Doorway", how: "After run 1: die in the first duel. Go on." },
    lose_3_row: { name: "A Tradition", how: "Lose 3 runs in a row. No effort required." },
    reach_3: { name: "Third Bell", how: "Reach duel 3. The bar is on the floor." },
    reach_5: { name: "The Wake", how: "Reach duel 5. I'll act surprised." },
    reach_7: { name: "The Altar", how: "Reach duel 7. I'll leave the door open." },
    first_win: { name: "Unmasked", how: "Beat me. All of me. Good luck." },
    win_2: { name: "Not a Fluke", how: "Beat me twice. Once was a rounding error." },
    win_3: { name: "Daybreak", how: "Beat me three times. I'll allow a sunrise." },
    no_guard_duel: { name: "No Shield", how: "Win a duel of 5+ turns. Never Guard." },
    no_strike_duel: { name: "No Blade", how: "Win a duel of 5+ turns. Never Strike." },
    flawless_duel: { name: "Untouched", how: "Win duel 2 or later without a scratch." },
    deathblows_5: { name: "Steady Hands", how: "Win 5 exchanges at three pips. Steady now." },
    bleed_20: { name: "Red Floor", how: "Deal 20 bleed damage. Mind my floor." },
    ghost_run: { name: "Fog", how: "Reach duel 4 with predictability under 35." },
    ghost_win: { name: "No One", how: "Beat me with predictability under 40." },
    read_25: { name: "Open Book", how: "Get read 25 times. You're feeding it." },
    broken_15: { name: "Cracked", how: "Have your guard broken 15 times. Easy." },
    drafts_12: { name: "Collector", how: "Draft 12 boons. Choose badly; I enjoy it." },
    lies_15: { name: "Skeptic", how: "Beat 15 of my lying stances. Doubt me." },
    runs_10: { name: "Regular", how: "Start 10 runs. You will. I know you." }
  };

  // ------------------------------------------------------------------ cosmetics, places, rules

  var MASKS = {
    porcelain: { name: "Porcelain", line: "The original. It has smiled through worse than you." },
    mourner: { name: "The Mourner", line: "Worn for your fifteen funerals. Black suits me." },
    jester: { name: "The Jester", line: "For the one who died in the doorway." },
    kintsugi: { name: "Kintsugi", line: "You broke it twice. I mended it in gold. Out of spite." },
    blank: { name: "The Blank", line: "You gave me nothing to read. So I wear nothing." }
  };

  var ARENAS = {
    cathedral: { name: "The Cathedral", line: "No roof, many candles. It's home." },
    blood_moon: { name: "Blood Moon", line: "Ten runs in, I had the moon repainted." },
    pale_dawn: { name: "Pale Dawn", line: "Morning, after three defeats. I didn't order it." }
  };

  // Duel n is DUEL_NAMES[n - 1]; index 7 is phase 2 of the final duel.
  var DUEL_NAMES = ["The Nave", "Vespers", "The Leak", "Draught", "The Wake", "Blood Moon", "The Altar", "The Unmasked"];

  var RULES = {
    embers: { name: "EMBERS", line: "Tension never falls below one pip." },
    called_shot: { name: "CALLED SHOT", line: "Obey, lose: +2. Defy, win: its guard breaks." },
    // the other faces (R.Run.BOSSES phase `cards`)
    jester: { name: "THE JESTER", line: "It lies often. When its stance was a lie, the winner deals 1 more." },
    mourner: { name: "THE MOURNER", line: "Its ripostes deal +1. Its first wound is dulled." },
    blank: { name: "THE BLANK", line: "It shows no stance. Read it anyway." },
    hours: { name: "THE HOURS", line: "The bell has rung. Tension never falls below one pip." },
    bell_1: { name: "COMPLINE", line: "Tension never falls below one pip." },
    bell_2: { name: "MATINS", line: "Tension never falls below two pips." },
    bell_3: { name: "LAUDS", line: "Every exchange is a Deathblow." },
    borrower: { name: "THE BORROWER", line: "It holds a copy of your boons." },
    likeness: { name: "THE LIKENESS", line: "It plays as you would in its place." },
    reflection: { name: "THE REFLECTION", line: "Your boons. Your habits. One pip of tension." },
    // the seventh fight (SEVENTH.md)
    balance: { name: "THE BARS", line: "One under each health. Fill its bar and you win this stage. Fill yours: 2 more damage." },
    stagger: { name: "YOUR BAR", line: "The bar under your health. A clash fills it by 2, a lost blow by 1 to 3. Full: 2 damage." },
    law_one_lie: { name: "ONE LIE", line: "You see its next three stances at once. Exactly one is false." },
    law_one_truth: { name: "ONE TRUTH", line: "You see its next three stances at once. Exactly one is true." },
    law_no_repeat: { name: "NO TWO ALIKE", line: "Its next three blows, without stances: one Strike, one Guard, one Feint, in any order." },
    law_echo: { name: "THE ECHO", line: "Its next three blows: one and two differ. The third repeats one of them." },
    thief: { name: "THE THIEF", line: "It holds one of your moves. Win or clash to take it back." },
    open_mind: { name: "THE OPEN MIND", line: "The eye sits over the move it expects. It often counters that." },
    // Which of these open a movement and which wait for their moment: R.Run.cfg().cards / .later
    wheel: { name: "THE WHEEL", line: "The move in the gold frame hits for half and adds nothing to its bar. A clash with it costs you 1." },
    wheel_2: { name: "THE WHEEL TURNS", line: "Each win of yours turns it. The coloured lines show where each move would take it." },
    wheel_3: { name: "THE DARK BLADE", line: "While it is in the gold frame, your wins add nothing to its bar, and it does not bleed." },
    learn: { name: "NEW TO IT", line: "A blow it never learned deals +1, once. Then it has." },
    edge: { name: "ITS BEST BLOW", line: "A blow on 3 or more blades hits you harder while it is in the gold frame." },
    lesson: { name: "WHAT IT KEPT", line: "Your habit from last time does 0 and costs you 2. Do something else twice: it forgets." },
    habit: { name: "A HABIT", line: "The gold line says which move it makes now. Beat it that way once, and it notices." },
    hand_S: { name: "RED HAND", line: "Three red blades: your Strike deals +1." },
    hand_G: { name: "BLUE HAND", line: "Three blue blades: a won Guard heals you 1." },
    hand_F: { name: "VIOLET HAND", line: "Three violet blades: a won Feint fills its bar by 2 more." },
    hand_B: { name: "DARK HAND", line: "Three dark blades: it starts each movement 1 HP down." },
    scars: { name: "SCARS", line: "Five blades alike: it blocks 1 damage as each act begins. Six: 2." },
    bulwark: { name: "THE BULWARK", line: "Its bar is 2 longer here, and it blocks 1 of your first hit." },
    burn: { name: "IT BURNS", line: "The move you took back: its next win deals +2, never halved." },
    recital: { name: "SIX ENDINGS", line: "The blows that ended six fights. Beat one and it is yours: +2, once. Or it is the Rival's." },
    all_back: { name: "EVERYTHING COMES BACK", line: "One more place each turn, and all of them stay. Until then it survives one deadly hit." },
    fierce_2: { name: "FIERCER", line: "You met that challenge. The third blow of three hits harder." },
    fierce_3: { name: "FIERCER", line: "You met that challenge. It steals again without a pause." },
    fierce_5: { name: "FIERCER", line: "You met that challenge. The bell triples, and not only for it." },
    fierce_6: { name: "FIERCER", line: "You met that challenge. The stake starts at 2." },
    fierce_11: { name: "FIERCER", line: "You met that challenge. Your falls cost 1 more." },
    fierce_12: { name: "FIERCER", line: "You met that challenge. Its moves are only rubbed out to 2." },
    fierce_7: { name: "FIERCER", line: "You met that challenge. The late blow hits for 2." },
    returns: { name: "ONCE MORE", line: "One rule of tonight comes back." },
    six: { name: "THE SIX", line: "Each shrugs off the blow that ended it, once." },
    six_2: { name: "TWO AT ONCE", line: "Land 3 or more, or fill their bar, and two go down." },
    six_3: { name: "IT CUT YOU AND LEFT", line: "The rest hit 2 harder. The next Rival: +1 health, 3 at most." },
    six_4: { name: "NOTHING THERE", line: "That blow found nothing. You gain a pip, and the next time it lands." },
    toll: { name: "THE TOLL", line: "When the count ends, it shows no stance, and hits and bars count double, or triple." },
    toll_2: { name: "HOLD THE BELL", line: "A clash stops the count for a turn." },
    wager: { name: "THE WAGER", line: "It bets that you repeat your last move. Repeat it and lose: the stake is added." },
    strings: { name: "THE STRINGS", line: "Each move you play is gone. The blow hangs over whoever lost last." },
    wager_2: { name: "THE STAKE", line: "Win with another move and the stake is yours to deal. Each repeat raises it, up to 3." },
    late: { name: "THE LATE MIRROR", line: "The move you played last turn strikes again, against this turn's blow." },
    left_2: { name: "THE STORM CAME ALONG", line: "Every tie brings lightning. You both lose 1." },
    left_3: { name: "ONE OF PAPER", line: "It stands before the Rival. Your first hit only cuts it, but shakes the Rival twice as much." },
    left_5: { name: "THE BELL CAME ALONG", line: "Every 3rd exchange it falls, and all hits are doubled." },
    left_6: { name: "HEALTH HANGS HERE", line: "Win two exchanges running and you get 3. So can it." },
    scale: { name: "THE SCALE", line: "Strike weighs 2, Guard 1, Feint 0. The heavier move sinks. At 3 low you fall. Tie: the lower one sinks." },
    page: { name: "THE PAGE", line: "Every stroke cuts 2. A move you play drops to 1. The others grow by 1, up to 3." },
    page_2: { name: "THREE STROKES", line: "One lands at once. The other two cut deeper, or close your last wound. You say which." },
    left_11: { name: "THE FLOOR STILL TIPS", line: "Lose two exchanges running and you slide: the next hit you take is 1 more. So does it." },
    left_12: { name: "RUBBED OUT", line: "The last blow each of you drew back there is rubbed out. It takes 2 at most." },
    left_7: { name: "A PANE CAME ALONG", line: "Your move of two turns ago strikes again. If it wins, it takes 1. If it loses, you do." },
    late_2: { name: "ONE BEAT LATE", line: "If that old move wins, it takes 1. If it loses, you do, but it never kills you." }
  };

  // The seventh duel as announced before it, and the four masks it used to open in (ids kept for old saves; the lines
  // describe the mask only, because the fight is now shaped by how the run was played).
  var BOSSES = {
    // duel 1's card (omenName, omen): what the wheel will be
    omenName: "THE SEVENTH DUEL",
    omen: "Each blow that beats it is one it brings to the altar.",
    // the last bonfire, under NEXT: DUEL 7, by the blow most of the six blades hold (_even: none does)
    lastFire_S: "ITS BLADES: MOSTLY STRIKE",
    lastFire_G: "ITS BLADES: MOSTLY GUARD",
    lastFire_F: "ITS BLADES: MOSTLY FEINT",
    lastFire_B: "ITS BLADES: MOSTLY BLEED",
    lastFire_even: "ITS BLADES: MIXED",
    atAltar: "AT THE ALTAR",
    earned: "It learned from that.",
    winsLabel: "BEATEN {n}",
    unbeaten: "UNBEATEN",
    unseen: "Beat the face before it to meet this one.",
    unmasked: { name: "The Unmasked", icon: "mask_porcelain", line: "The plain mask. A sword and good manners." },
    three_faced: { name: "The Three-Faced", icon: "mask_jester", line: "The painted grin. It doesn't come off well." },
    hours: { name: "The Hours", icon: "mask_mourner", line: "The mourning mask. Somebody has to attend." },
    reflection: { name: "The Reflection", icon: "mask_blank", line: "The blank mask. You'll see someone in it." }
  };

  // ------------------------------------------------------------------ menus

  var UI = {
    tapToBegin: "TAP TO BEGIN",
    continue: "CONTINUE",
    newRun: "NEW RUN",
    dossier: "DOSSIER",
    unlocks: "UNLOCKS",
    settings: "SETTINGS",
    back: "BACK",
    confirm: "CONFIRM",
    none: "NONE",
    mute: "MUTE",
    haptics: "HAPTICS",
    mask: "MASK",
    arena: "ARENA",
    replayCredits: "REPLAY CREDITS",
    resetSave: "RESET SAVE",
    resetConfirm: "ERASE EVERYTHING? It will forget you.",
    holdToErase: "HOLD TO ERASE",
    youDied: "YOU DIED",
    victory: "THE MASK FALLS",
    guardBroken: "GUARD BROKEN",
    deathblow: "DEATHBLOW",
    sealed: "SEALED",
    overkill: "OVERKILL",
    rupture: "RUPTURE",
    trueStance: "TRUE",
    falseStance: "FALSE",
    chooseRelic: "CHOOSE A RELIC",
    itChoosesFirst: "IT CHOOSES FIRST",
    pickOne: "PICK ONE",
    rest: "REST",
    healed: "+{n}",
    locked: "LOCKED",
    credit: "Developed by tangoSHELL · 2026",
    titleRemembers: "It remembers {runs} of you.",
    strike: "STRIKE",
    guard: "GUARD",
    feint: "FEINT",
    rotate: "ROTATE YOUR DEVICE",

    // the seventh fight (SEVENTH.md). {move} is a move name; the scene upper-cases it.
    // seventh_holds names the stolen move, seventh_cannot the move that beats it (the Rival may not play that one).
    seventh_act_1: "THE ALTAR",
    seventh_act_2: "THE STORM",
    seventh_act_3: "THE THIEF",
    seventh_act_4: "SHOW ME MY RIVAL",
    seventh_act_5: "THE TOLL",
    seventh_act_6: "THE WAGER",
    seventh_act_7: "THE LATE MIRROR",
    seventh_act_11: "THE SCALE",
    seventh_act_12: "THE PAGE",
    seventh_act_8: "THE SIX",
    // THE SIX: the line under the six (what cannot fell the one that stands there), the tag on that button, what a blow did
    seventh_six_law: "{move} CANNOT FELL THIS ONE",
    seventh_six_none: "NO HIT",
    seventh_six_one: "FELLED",
    seventh_six_two: "TWO FALL",
    seventh_six_break: "THEIR BAR IS FULL",
    seventh_six_gone: "IT CUTS, AND IS GONE",
    // the wheel: what the top blade resists, the blade after it, a blow that is nowhere on it
    seventh_wheel_S: "RESISTS STRIKE",
    seventh_wheel_G: "RESISTS GUARD",
    seventh_wheel_F: "RESISTS FEINT",
    seventh_wheel_B: "RESISTS BLEED",
    seventh_wheel_next: "NEXT",
    seventh_wheel_never: "NEVER LEARNED",
    seventh_learned: "IT LEARNED {move}",
    seventh_burning: "WIN WITH {move}: +{n} DAMAGE",
    // his habit, once it has shown itself: what it follows, and what he always does then
    seventh_habit_c: "AFTER A CLASH: IT {move}",
    seventh_habit_r: "AFTER ITS HIT: IT {move}",
    seventh_habit_p: "AFTER YOUR HIT: IT {move}",
    seventh_habit_saw: "IT SAW WHY YOU WON",
    seventh_habit_wary: "MAYBE IT {move}. IT SAW YOU LOOK",
    seventh_habit_drop: "IT WILL NOT DO THAT AGAIN",
    // what it kept of the last seventh fight: it waits for a move this very turn, that move was played, it has given up on it
    seventh_lesson_waits: "IT COUNTERS YOUR {move} NOW",
    seventh_lesson_hit: "IT KEPT THIS ONE",
    seventh_lesson_less: "ONCE MORE, AND IT FORGETS",
    seventh_lesson_drop: "IT FORGETS IT",
    seventh_hold_clash: "WIN A TURN TO FILL ITS BAR",
    seventh_brink: "NOW ANY HIT CAN END IT",
    // the toll: the count, the exchange on 0, a clash that holds it
    seventh_toll: "TOLL {n}",
    seventh_toll_0: "NO STANCE",
    seventh_double: "DOUBLE",
    // the wager: the bet and its stake on one line, or apart
    seventh_bet: "IT BETS: {move}",
    seventh_stake: "STAKE {n}",
    seventh_bet_line: "IT BETS: {move}, STAKE {n}",
    seventh_late: "ONE BEAT LATE",
    // one line each, up to 172 px
    seventh_law_one_lie: "THREE STANCES. ONE IS A LIE.",
    seventh_law_one_truth: "THREE STANCES. ONE IS TRUE.",
    seventh_law_no_repeat: "THREE BLOWS. NO TWO ALIKE.",
    seventh_law_echo: "THE THIRD REPEATS ONE BEFORE IT.",
    // the finisher (positions 1 to 3) and the ending (movement 4)
    seventh_choose: "CHOOSE THE BLOW",
    seventh_fin_S: "CUT DEEP",
    seventh_fin_S_line: "It starts 5 HP down",
    seventh_fin_G: "BIND YOUR WOUNDS",
    seventh_fin_G_line: "You heal {n}",
    seventh_fin_G_none: "You block 2 of the next hit",
    seventh_fin_F: "SHAKE IT",
    seventh_fin_F_line: "Its bar starts filled by 4",
    seventh_fin_closed: "IT KNOWS THIS ONE",
    seventh_end_S: "END IT",
    seventh_end_G: "LOWER THE BLADE",
    seventh_end_F: "TAKE THE MASK",
    // posture, theft, the open mind
    seventh_posture: "BAR",
    seventh_posture_r: "ITS BAR IS FULL",
    seventh_posture_p: "YOUR BAR IS FULL: -{n}",
    seventh_holds: "IT HOLDS YOUR {move}",
    seventh_cannot: "SO IT CANNOT {move}",
    seventh_returned: "YOURS AGAIN",
    seventh_reads: "IT READS YOU",
    // the false victory: the same labels as src/scenes/victory.js, so nothing gives it away
    seventh_over: "IT IS OVER",
    seventh_over_line: "You won. I'll miss the noise.",
    seventh_over_turns: "TURNS",
    seventh_over_score: "PREDICTABILITY",
    seventh_over_move: "FINISHING MOVE",
    seventh_over_hp: "HP LEFT",
    seventh_over_tap: "TAP TO CONTINUE"
  };

  // ------------------------------------------------------------------ exports

  var flatHeaders = HEADERS.habit.concat(HEADERS.tell, HEADERS.record);

  T.dossierLine = dossierLine;
  T.ctxPhrase = ctxPhrase;
  T.tauntVars = tauntVars;
  T.predictabilityLine = predictabilityLine;
  T.recordLines = recordLines;
  T.dossierHeaders = flatHeaders;
  T.dossierHeadersByKind = HEADERS;
  T.dossierHeader = dossierHeader;
  T.dossierEmpty = [
    "I don't know you yet. Give it time.",
    "Blank pages. They won't stay blank.",
    "Nothing to report. Go and make mistakes.",
    "A stranger. How refreshing. How brief."
  ];
  T.boon = Object.assign({}, T.boon || {}, BOON);
  T.unlock = Object.assign({}, T.unlock || {}, UNLOCK);
  T.masks = MASKS;
  T.arenas = ARENAS;
  T.duelNames = DUEL_NAMES;
  T.rules = RULES;
  T.bosses = BOSSES;
  T.ui = Object.assign({}, T.ui || {}, UI);
  if (T.taunts) T.taunts.dossier_headers = flatHeaders;   // the section-16 category name

})(globalThis.RIVAL = globalThis.RIVAL || {});
