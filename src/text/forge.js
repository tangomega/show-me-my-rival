// SHOW ME MY RIVAL — words for the Forge (R.Text.forge): the names of the Rivals you make, and why.
// Loaded after dossier.js. Keys: R.Forge.BODIES, R.Forge.TEMPERS, blows S G F B, ways of R.Trials.
(function (R) {
  'use strict';

  var T = R.Text = R.Text || {};

  // body: a noun (which blows made it). made: what you did. temper: an adjective (how you fought). why: its own words.
  var BODY = {
    S: { noun: "Butcher", made: "Strike did nearly all of it." },
    G: { noun: "Bulwark", made: "Guard did nearly all of it." },
    F: { noun: "Liar", made: "Feint did nearly all of it." },
    SG: { noun: "Headsman", made: "Strike led. Guard followed." },
    SF: { noun: "Duelist", made: "Strike led. Feint followed." },
    GS: { noun: "Jailer", made: "Guard led. Strike followed." },
    GF: { noun: "Confessor", made: "Guard led. Feint followed." },
    FS: { noun: "Assassin", made: "Feint led. Strike followed." },
    FG: { noun: "Thief", made: "Feint led. Guard followed." },
    even: { noun: "Mirror", made: "You used a little of everything." },
    B: { noun: "Martyr", made: "You kept letting it bleed." }
  };
  var TEMPER = {
    trust: { adj: "Smiling", why: "You believed my stances. I learned what to do with that.", how: "Believe its stances." },
    read: { adj: "Knowing", why: "You told me what you would do. I wrote it all down.", how: "Be easy to read." },
    blood: { adj: "Hungry", why: "You paid for every fight in blood. I got used to the taste.", how: "Win, but bleed for it." },
    haste: { adj: "Restless", why: "You were always in a hurry. Now so am I.", how: "Finish fights fast." },
    clean: { adj: "Immaculate", why: "I hardly touched you. I have been thinking about that.", how: "Win without a scratch." },
    cold: { adj: "Patient", why: "You gave me little to work with. I can wait.", how: "Give nothing away." }
  };
  var WAYS = {
    nave: { doors: "Driven out of the doors", blood: "Cut down before the doors" },
    vespers: { bell: "Killed on the bell", silence: "Killed between bells" },
    leak: { drowned: "Drowned at high water", shallow: "Cut down in the shallows" },
    draught: { gust: "Killed on the gust", calm: "Killed in the calm" },
    wake: { habit: "Caught in its own habit", force: "Beaten by force" },
    moon: { betrayal: "Killed by a broken pattern", blind: "Killed with its eyes shut" }
  };
  // What to try: shown after a run, about something this record has never held.
  var TRY = {
    nave: { doors: "Nobody has driven me out of the Nave's doors yet.", blood: "I have never bled out on the Nave's floor." },
    vespers: { bell: "I have never died on the bell. It would be fitting.", silence: "I have never died between the bells." },
    leak: { drowned: "You have never held me under in the Leak.", shallow: "I have never died in shallow water. Embarrassing." },
    draught: { gust: "I have never died on the gust. Nobody waits for it.", calm: "I have never died in still air." },
    wake: { habit: "My ghosts have habits. You have never used one to finish.", force: "You have never just hit the ghosts until they stopped." },
    moon: { betrayal: "I bet on you under that moon. You have never made me pay.", blind: "I have never died with every eye shut." }
  };
  // n: how many scars of this blow it holds now. six: this was the last one it takes.
  function learn(blow, n, six) {
    var m = blow === 'B' ? '' : T.move(blow);
    return {
      head: blow === 'B' ? 'IT LEARNS TO CLOT' : 'IT LEARNS ' + m.toUpperCase(),
      line: six ? 'Six scars. It is finished.'
        : blow === 'B' ? (n > 1 ? 'It now skips ' + n + ' turns of bleeding.' : 'It now skips 1 turn of bleeding.')
        : n > 1 ? 'Your first ' + n + ' ' + m + 's now deal 1 less.' : 'Your first ' + m + ' now deals 1 less.'
    };
  }

  function split(key) { var i = String(key).lastIndexOf('.'); return { body: String(key).slice(0, i), temper: String(key).slice(i + 1) }; }
  // "The Smiling Butcher" from a key ("S.trust").
  function name(key) {
    var k = split(key), b = BODY[k.body], t = TEMPER[k.temper];
    return b && t ? 'The ' + t.adj + ' ' + b.noun : 'The Rival';
  }
  function made(key) { var b = BODY[split(key).body]; return b ? b.made : ''; }
  function how(key) { var t = TEMPER[split(key).temper]; return made(key) + ' ' + (t ? t.how : ''); }
  function why(key) { var t = TEMPER[split(key).temper]; return t ? t.why : ''; }

  // One thing worth trying next time, from what this record and this run have never held. rec = R.Forge.of(run).
  function nudge(rec, meta) {
    var out = [], c = rec.counts, w = (meta.forge && meta.forge.ways) || {}, i, x, m;
    for (i = 0; i < 3; i++) {
      m = ['S', 'G', 'F'][i];
      if (rec.done && !c[m]) out.push('I never learned ' + T.move(m) + ' this time. It would have hurt.');
    }
    if (rec.done && c.S + c.G + c.F + c.B - Math.max(c.S, c.G, c.F, c.B) <= 1) out.push('One blow, over and over. What would two make of me?');
    for (i = 0; R.Trials && i < R.Trials.IDS.length; i++) {
      x = TRY[R.Trials.IDS[i]];
      for (m in x) if (!w[R.Trials.IDS[i] + '.' + m]) out.push(x[m]);
    }
    if (!out.length) out.push('Eleven bodies, six tempers. You have met ' + Object.keys(meta.forge.made).length + ' of us.');
    return out[(meta.memory.runs | 0) % out.length];
  }

  T.forge = {
    BODY: BODY, TEMPER: TEMPER, WAYS: WAYS, TRY: TRY, learn: learn,
    name: name, made: made, why: why, how: how, nudge: nudge, split: split,
    becoming: 'IT IS BECOMING', became: 'YOU MADE', wasBecoming: 'IT WAS BECOMING',
    carry: 'Reborn from your last {move}.', carryB: 'Reborn from an open wound.',
    gallery: 'RIVALS YOU MADE', where: 'WHERE NEXT?', whereHint: 'Choose a door.', takes: 'IT TAKES ',
    steer: 'ONE MORE FIGHT, MOSTLY WITH', goalNew: 'Never done: ', goalOld: 'Done before: ', oneMore: 'A NEW BLOW: ONE CARD MORE',
    freshLine: 'A new blow: one card more.', staleLine: 'The same blow again: no extra card.',
    ghostHead: 'IT CAME BACK', ghostLine: '{name}. You made it last time. It fights with the six scars it died with.', enter: 'ENTER', again: 'AGAIN', toTitle: 'TITLE'
  };

  // Spoken at the start of a fight. {move} is the blow of the newest scar.
  Object.assign(T.taunts, {
    forge_scar: [
      "You ended me with {move}. I kept it.",
      "I still feel that {move}. It is mine now.",
      "{move}, last time. Try to surprise me.",
      "I practised your {move} on the way here."
    ],
    forge_scar_same: [
      "{move} again. Do go on. I am taking notes.",
      "Another {move}. You are making this easy for me.",
      "{move}, and {move}, and {move}. I am nearly made of it."
    ],
    forge_scar_B: [
      "I bled out. Slowly. I had time to think.",
      "You let me drip to death. I have learned to clot."
    ],
    forge_ghost: [
      "You made me. Did you think I would stay down?",
      "Remember me? You gave me every one of these.",
      "I heard you were making another. I was here first."
    ],
    forge_carry: [
      "You ended the last one of me with {move}. I start there.",
      "That {move} was a fine ending. It makes a better beginning."
    ],
    forge_carry_B: [
      "The last one of me bled out. This one was born bandaged."
    ]
  });

  // ---- the fire (scenes/bonfire.js): what the first scar shows, and what it says as the last fights come near.
  T.forge.fireKept = 'IT KEPT YOUR'; T.forge.fireOpen = ['YOU LEFT IT', 'OPEN'];
  Object.assign(T.taunts, {
    // over its pick, fires 4 and 5, when no habit of yours explains it
    fire_late: [
      "{rivalBoon}. Do you hear how quiet it has become?",
      "{rivalBoon}. I moved closer. You did not notice.",
      "I take {rivalBoon}. The fire is smaller. You are not.",
      "{rivalBoon}. I hardly need it. I know your hands.",
      "{rivalBoon}. Look at me. Look what you have made.",
      "Give me {rivalBoon}. Few things are missing now."
    ],
    // the last fire: it stands. At most two lines of 86 px.
    fire_last: ["Sit. I will stand.", "No more fires after this.", "I am nearly done.", "Finish what you made.", "Look up. Look at me.", "You did this. All of it."]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
