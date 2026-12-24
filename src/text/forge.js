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
    trust: { adj: "Smiling", why: ["You believed my stances. I learned what to do with that.", "I showed, you obeyed. It was almost sweet.", "You read my shoulders. I wrote on them."], how: "Believe its stances." },
    read: { adj: "Knowing", why: ["You told me what you would do. I wrote it all down.", "You have a rhythm. I can hum it.", "I knew your next move before you liked it."], how: "Be easy to read." },
    blood: { adj: "Hungry", why: ["You paid for every fight in blood. I got used to the taste.", "You bleed so freely. I built myself around it.", "Every win cost you. I kept the change."], how: "Win, but bleed for it." },
    haste: { adj: "Restless", why: ["You were always in a hurry. Now so am I.", "You never let me finish a thought. I stopped having them.", "Quick work, all of it. I learned to be quicker."], how: "Finish fights fast." },
    clean: { adj: "Immaculate", why: ["I hardly touched you. I have been thinking about that.", "Not a scratch on you. It kept me awake.", "You came out clean. I cannot look at anything else."], how: "Win without a scratch." },
    cold: { adj: "Patient", why: ["You gave me little to work with. I can wait.", "You believed nothing I showed you. So I stopped showing off.", "You waited me out. I learned waiting from the best."], how: "Give nothing away." }
  };
  var SLIPS = { breath: 'Its breath', eye: 'Its eye', drip: 'The drop', feather: 'The feather', dust: 'Its heel' };
  var WAYS = {
    nave: { doors: "Driven out of the doors", blood: "Cut down before the doors" },
    vespers: { bell: "Killed on the bell", silence: "Killed between bells" },
    leak: { drowned: "Drowned at high water", shallow: "Cut down in the shallows" },
    draught: { gust: "Killed on the gust", calm: "Killed in the calm" },
    wake: { habit: "Caught in its own habit", force: "Beaten by force" },
    moon: { betrayal: "Killed by a broken pattern", blind: "Killed with its eyes shut" },
    kiln: { white: "Killed white-hot", ash: "Killed before it glowed" },
    feast: { toast: "Killed by its own cup", hunger: "Killed at the table" },
    stage: { curtain: "Killed by the curtain", walkout: "Killed in the middle of the act" }
  };
  // What to try: shown after a run, about something this record has never held.
  var TRY = {
    nave: { doors: "Nobody has driven me out of the Nave's doors yet.", blood: "I have never bled out on the Nave's floor." },
    vespers: { bell: "I have never died on the bell. It would be fitting.", silence: "I have never died between the bells." },
    leak: { drowned: "You have never held me under in the Leak.", shallow: "I have never died in shallow water. Embarrassing." },
    draught: { gust: "I have never died on the gust. Nobody waits for it.", calm: "I have never died in still air." },
    wake: { habit: "My ghosts have habits. You have never used one to finish.", force: "You have never just hit the ghosts until they stopped." },
    moon: { betrayal: "I bet on you under that moon. You have never made me pay.", blind: "I have never died with every eye shut." },
    kiln: { white: "You have never waited for white in the Kiln.", ash: "I have never died cold in the Kiln." },
    feast: { toast: "You have never made me drink the last of my own cup.", hunger: "I have never died at that table with the cup still full." },
    stage: { curtain: "You have never brought the curtain down on me.", walkout: "I have never died in the middle of an act." }
  };
  // n: how many scars of this blow it holds now. six: this was the last one it takes.
  function learn(blow, n, six) {
    var m = blow === 'B' ? '' : T.move(blow);
    return {
      head: blow === 'B' ? 'IT LEARNS TO CLOT' : 'IT LEARNS ' + m.toUpperCase(),
      line: six ? 'Six scars. It is finished.'
        : n === 3 ? { S: 'In fight 7 your Strike deals 1 more.', G: 'In fight 7 a won Guard heals you 1.', F: 'In fight 7 a won Feint strains 2 more.', B: 'In fight 7 it starts each part 1 HP down.' }[blow]
        : blow === 'B' ? (n > 1 ? 'It now skips ' + n + ' turns of bleeding.' : 'It now skips 1 turn of bleeding.')
        : n > 1 ? 'Your first ' + n + ' ' + m + 's now deal 1 less.' : 'Your first ' + m + ' now deals 1 less.'
    };
  }

  // What a finishing blow gives. short: over its button; line: once it is done.
  var GIFT = {
    card: { short: ['A WIDER', 'CHOICE'], line: 'The fire will offer a wider choice.' },
    heal: { short: ['REST FOR', '6 HP MORE'], line: 'You will rest for 6 HP more.' },
    rare: { short: ['A RARE', 'CARD'], line: 'One of the cards at the fire will be rare.' },
    vigor: { short: ['MAX HP', '+2'], line: 'You will carry 2 HP more from now on.' },
    oath: { short: ['YOUR OATH', 'GROWS'], line: 'Your oath grows by 1.' },
    deny: { short: ['IT TAKES', 'NO POWER'], line: 'It will take no power at this fire.' },
    same: { short: ['SAME BLOW', 'NO GAIN'], line: '' },
    none: { short: ['', ''], line: 'It gives you nothing for that.' }
  };
  // How it fights now, and why (R.Boons.byId.manner_*). {a}, {b}: the habit it knows.
  var MANNER = {
    trust: "You believe its stances. Win by answering one: 1 less. Win any other way: 1 more. Lose by answering: 1 more.",
    read: "It knows your habit: {a}, then {b}. Do it and lose: 1 more. Break it and win: 1 more.",
    blood: "You pay in blood, and so will it. Every hit does 1 more, yours and its. Win and you drink 1 HP.",
    haste: "You rush. Win twice in a row and the second hit does 2 less. Win after a clash or a loss: 1 more.",
    clean: "You are hardly ever cut. Now every clash costs you 1 HP, and lights 1 pip more.",
    cold: "You doubt it, so it lies less. Lose to a stance that was true: 1 more."
  };
  function manner(t, habit) { return MANNER[t].replace('{a}', habit ? T.move(habit.a) : '').replace('{b}', habit ? T.move(habit.b) : ''); }

  function split(key) { var i = String(key).lastIndexOf('.'); return { body: String(key).slice(0, i), temper: String(key).slice(i + 1) }; }
  // "The Smiling Butcher" from a key ("S.trust").
  function name(key) {
    var k = split(key), b = BODY[k.body], t = TEMPER[k.temper];
    return b && t ? 'The ' + t.adj + ' ' + b.noun : 'The Rival';
  }
  function made(key) { var b = BODY[split(key).body]; return b ? b.made : ''; }
  function how(key) { var t = TEMPER[split(key).temper]; return made(key) + ' ' + (t ? t.how : ''); }
  function why(key, n) { var t = TEMPER[split(key).temper]; return t ? t.why[(n | 0) % t.why.length] : ''; }          // n: any count that moves on from run to run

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
    goalNew: 'Never done: ', goalOld: 'Done before: ', oneMore: 'ONE CARD MORE. PICK ONE', takesNone: 'IT TAKES NO POWER',
    GIFT: GIFT, manner: manner, mannerHead: function (t) { return 'IT TURNS ' + TEMPER[t].adj.toUpperCase(); },
    // the slip (R.Forge.slip): what its body gives away. A count, never an explanation.
    signName: function (k) { return SLIPS[k].toUpperCase(); },
    slipOf: function (k, lies, n) { return SLIPS[k].toUpperCase() + ': ' + (lies === 1 ? '1 LIE' : lies + ' LIES') + ' OF ' + n; },
    slipLine: function (k, lies, n) { return SLIPS[k] + ': ' + (lies === 1 ? '1 lie' : lies + ' lies') + ' in ' + n + (n === 1 ? ' stance.' : ' stances.'); },
    slipHead: 'Its signs', slipNone: 'None yet. Watch its body.', slipFirst: 'A SIGN. WAS IT A LIE?',
    slipSly: function (k) { return 'IT MAY FAKE ' + SLIPS[k].toUpperCase() + ' NOW'; },
    slipFake: function (k) { return 'IT KNOWS YOU WATCH ' + SLIPS[k].toUpperCase(); },
    endIt: 'END IT. WHAT WILL IT BECOME?', endCost: 'It learns the blow. First ones do less.', isNewName: 'NEW',
    // under the cards at the fires where it speaks of the last fight: over the name of the place it means
    omenHead: function (sure) { return sure ? 'THE LAST FIGHT HOLDS' : 'THE LAST FIGHT, IF YOU GO ON'; },
    waitsHere: 'Behind both, an old face waits.', letBleed: 'LET IT BLEED: NO MOVE LEARNED',
    cost: function (n) { return n > 1 ? 'FIRST ' + n + ': -1' : 'FIRST: -1'; },      // what the scar takes off that blow in every fight from now on
    ghostDown: 'IT STAYS DOWN', ghostLost: 'You beat it once.', ghostWon: 'It outlived you.',
    tookNone: 'Tap a card to read it. This time it takes no power.', theBlow: 'Its {its} beat your {yours}.', enter: 'ENTER', again: 'AGAIN', toTitle: 'TITLE'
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
    forge_ghost_won: [
      "I outlived you. I came to do it again.",
      "You left in a hurry last time. We were not done.",
      "I kept everything you did to me. Look."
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

  // ---------------------------------------------------------------- after a run (victory, death, title, the gallery)
  // How to get there, for a Rival never met: one line for the body, one for the temper (the limits are R.Forge's).
  var STEER_BODY = {
    S: "Fight almost only with Strike.", G: "Fight almost only with Guard.", F: "Fight almost only with Feint.",
    SG: "Mostly Strike, then Guard.", SF: "Mostly Strike, then Feint.", GS: "Mostly Guard, then Strike.",
    GF: "Mostly Guard, then Feint.", FS: "Mostly Feint, then Strike.", FG: "Mostly Feint, then Guard.",
    even: "Use all three moves equally.", B: "Let it bleed out in 3 fights."
  };
  var STEER_TEMPER = {
    trust: "Answer the stance it shows, two turns in three.",
    read: "Fall into habits. Let it read you, often.",
    blood: "Lose 7 HP or more in most fights. Win anyway.",
    haste: "Win in 6 turns or less, fight after fight.",
    clean: "Lose no HP at all in half of your fights.",
    cold: "No extremes: doubt it, take your time, stay whole."
  };
  // near = { key, n: the fight, k: how many fights, move, whole } from R.SceneAfter.near.
  function nearLine(q) {
    var m = T.move(q.move);
    return q.k > 1 ? 'If the last ' + q.k + ' had been all ' + m + '.' : q.whole ? 'If fight ' + q.n + ' had been all ' + m + '.' : 'One more ' + m + ' to end fight ' + q.n + '.';
  }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  // One thing to do about a habit (a stat of R.Brain.runInsights), in the Rival's words.
  function tip(stat) {
    var v = T.tauntVars(stat), m = { Strike: 'S', Guard: 'G', Feint: 'F' }[v.move];
    // a broken guard takes one answer away
    if (m === 'S' && stat.id === 'vs_broken') return 'When my guard is broken you always Strike. I know. Play Guard now and then.';
    if (m === 'F' && stat.id === 'broken_panic') return 'With your guard broken, I wait for your Feint. Play Strike.';
    if (m) return (v.ctxPhrase === 'in general' ? 'I' : cap(v.ctxPhrase) + ', I') + ' wait for your ' + v.move + '. Play ' + T.move(R.LOSES_TO[R.LOSES_TO[m]]) + '.';
    return { Trust: "You answer the stance I show. Once, do not.", Doubt: "You never believe my stances. Some of them are true.",
      Repeat: "You play a move twice. I count on it. Switch.", Switch: "You never play a move twice in a row. Do it once.",
      Copy: "You copy my last move. I am already past it.", Counter: "You answer my last move. Answer my next one." }[v.move] || null;
  }
  Object.assign(T.forge, {
    steerBody: function (key) { return STEER_BODY[split(key).body] || ''; }, steerTemper: function (key) { return STEER_TEMPER[split(key).temper] || ''; },
    nearLine: nearLine, nearHead: function (k) { return k > 1 ? k + ' FIGHTS AWAY' : 'ONE FIGHT AWAY'; }, tip: tip,
    never: 'NEVER MET', isNew: 'NEW', metCount: ' MET',
    waits: 'In fight 4 it comes back, scarred.', waitsName: '{name} is in fight 4.', nextCarry: 'The next one already knows {move}.', nextCarryB: 'The next one is born bandaged.',
    killed: 'WHAT KILLED YOU', tryThis: 'TRY THIS', diedAt: 'FIGHT {duel} OF 7 · IT HAD {hp} HP LEFT', readYou: 'I read you {reads} times in {turns} turns.', readOnce: 'I read you once in {turns} turns.', notRead: 'I never even read you. You just lost the exchanges.',
    wearMask: 'A new face for you: SETTINGS.', wearArena: 'A new place to fight: SETTINGS.',
    unbeaten: 'UNBEATEN', nobody: 'NOBODY YET', noScar: 'No scar on it. Win one fight and it starts to become somebody.',
    lastMade: 'YOUR LAST ONE',
    settle: 'It is in fight 4 next time, with these six scars. Settle it there.',
    // Fallen in the seventh fight: what to try in the movement you fell in, by its id.
    settleIn: 'Settle it in fight 4 next time. ',
    lost7: {
      1: "The top blade halves its own blow. Win with another.", 2: "The law makes the third blow the surest. Wait for it.",
      3: "A clash also brings your stolen move back.", 4: "The bars show what it expects of you. Do not do it.",
      5: "A clash holds the bell. The count stands still.", 6: "It bets that you repeat. Win with a new move and it pays.",
      7: "Your last move strikes again. Choose two at a time.",
      8: "One blow is shut on each of them. That leaves two."
    },
    toGo: function (n) { return n === 1 ? '1 scar to go' : n + ' scars to go'; }, steerOn: 'One more fight with {move} was making {name}.'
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
    // The movement of the seventh fight that your fighting calls (R.Run.omen): at the fires after fights 4 and 5, then at the last.
    omen_2: ["You answer every stance I show. Go on, and we end in a storm.", "Still trusting what I show you? The storm is nearly here."],
    omen_3: ["One blow does your work. Go on, and I will steal it.", "That one blow again. I will need it more than you."],
    omen_5: ["You cut, and you cut fast. Go on, and a bell will count for us.", "Always in a hurry. The bell will be, too."],
    omen_6: ["You have habits. Go on, and I will bet on them.", "I know what you do next. I will put money on it."],
    omen_7: ["You are hard to pin down. Go on, and only a mirror will do.", "You never settle. Your reflection will be late, but it will come."],
    omen_last_2: ["You trusted my stances. Trust the storm."],
    omen_last_3: ["One blow did your work. I want it."],
    omen_last_5: ["You were quick. The bell is quicker."],
    omen_last_6: ["You have habits. I will bet on them."],
    omen_last_7: ["You never settled. The mirror will."],
    fire_last: ["Sit. I will stand.", "No more fires after this.", "I am nearly done.", "Finish what you made.", "Look up. Look at me.", "You did this. All of it."]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
