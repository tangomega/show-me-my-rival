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
  // The four characters (R.Karma). act: what you do, over the button. name: what it says about you, once you have done it.
  // next: how it comes back, short and in full. stage: what it calls.
  var KARMA = {
    S: { name: 'RUTHLESS', act: ["DON'T", 'STOP'], next: ['ITS STRIKE', '+1'], back: 'Next fight: its Strikes deal 1 more.' },
    G: { name: 'HONORABLE', act: ['LET IT', 'STAND'], next: ['3 HITS OF', 'YOURS -1'], back: 'Next fight: your first 3 hits do 1 less.' },
    F: { name: 'DISTURBING', act: ['DIE', 'FIRST'], next: ['IT LIES', 'MORE'], back: 'Next fight: it lies more often.' },
    B: { name: 'NEUTRAL', act: ['TURN YOUR', 'BACK'], next: ['', ''], back: 'Next fight: it comes back unchanged.' }
  };
  var STAGES = { 2: 'THE STORM', 3: 'THE THIEF', 5: 'THE TOLL', 6: 'THE WAGER', 7: 'THE MIRROR' };
  // What the blow has settled. o: { blow, n: the fight, met, gift: a key of GIFT, stage: the movement it calls or null }
  function learn(o) {
    var l = [], k = R.Karma && R.Karma.CALLS[o.n];
    if (o.stage && k) l.push({ text: 'Fight 7, stage ' + k + ': ' + STAGES[o.stage] + (o.met ? ', fiercer.' : '.'), hot: true });
    if (o.n < 6) l.push({ text: KARMA[o.blow].back });
    else l.push({ text: 'Six endings. Fight 7 has all of them.', hot: true });
    if (GIFT[o.gift] && GIFT[o.gift].line) l.push({ text: GIFT[o.gift].line });
    if (o.met) l.push({ text: 'Challenge met: 2 max HP more.', hot: true });
    return { head: KARMA[o.blow].name, lines: l };
  }

  // What a finishing blow gives. short: over its button; line: once it is done.
  var GIFT = {
    card: { short: ['A WIDER', 'CHOICE'], line: 'The fire will offer a wider choice.' },
    heal: { short: ['REST FOR', '3 HP MORE'], line: 'You will rest for 3 HP more.' },
    rare: { short: ['A RARE', 'CARD'], line: 'One of the cards at the fire will be rare.' },
    vigor: { short: ['MAX HP', '+2'], line: 'You will carry 2 HP more from now on.' },
    deny: { short: ['IT TAKES', 'NO POWER'], line: 'It will take no power at this fire.' },
    none: { short: ['', ''], line: '' }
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
    goalNew: 'Challenge: ', goalOld: 'Challenge: ', KARMA: KARMA, STAGES: STAGES, challenge: 'CHALLENGE', oneMore: 'ONE CARD MORE. PICK ONE', takesNone: 'IT TAKES NO POWER',
    GIFT: GIFT, manner: manner, mannerHead: function (t) { return 'IT TURNS ' + TEMPER[t].adj.toUpperCase(); },
    // the slip (R.Forge.slip): what its body gives away. A count, never an explanation.
    signName: function (k) { return SLIPS[k].toUpperCase(); },
    slipOf: function (k, lies, n) { return SLIPS[k].toUpperCase() + ': ' + (lies === 1 ? '1 LIE' : lies + ' LIES') + ' OF ' + n; },
    slipLine: function (k, lies, n) { return SLIPS[k] + ': ' + (lies === 1 ? '1 lie' : lies + ' lies') + ' in ' + n + (n === 1 ? ' stance.' : ' stances.'); },
    slipHead: 'Its signs', slipNone: 'None yet. Watch its body.', slipFirst: 'A SIGN. WAS IT A LIE?',
    slipSly: function (k) { return 'IT MAY FAKE ' + SLIPS[k].toUpperCase() + ' NOW'; },
    slipFake: function (k) { return 'IT KNOWS YOU WATCH ' + SLIPS[k].toUpperCase(); },
    endIt: 'HOW DO YOU END IT?', endMet: 'CHALLENGE MET: MAX HP +2', nextFight: 'NEXT FIGHT',
    endCalls: function (k) { return k ? 'THIS BECOMES STAGE ' + k + ' OF FIGHT 7' : 'FIGHT 7 WILL REMEMBER THIS'; },
    // under the cards at the fires where it speaks of the last fight: over the name of the place it means
    omenHead: function () { return 'YOU HAVE PUT INTO THE LAST FIGHT'; },
    waitsHere: 'Behind both, an old face waits.', turnBack: 'TURN YOUR BACK',
    // the seventh fight: which ending made this stage
    causeOf: function (c) { return 'FIGHT ' + c.n + '. YOU WERE ' + KARMA[c.blow].name; }, twice: 'THE SAME ENDING, TWICE',
    recital: function (p) { var t = R.Trials && R.Trials.byId[p.room]; return 'ENDING ' + p.n + (t ? ': ' + t.name.toUpperCase() : ''); }, right: 'YOU REMEMBER', wrong: 'YOU FORGOT', perfect: 'ALL OF THEM',
    ghostDown: 'IT STAYS DOWN', ghostLost: 'You beat it once.', ghostWon: 'It outlived you.',
    tookNone: 'Tap a card to read it. This time it takes no power.', theBlow: 'Its {its} beat your {yours}.', enter: 'ENTER', again: 'AGAIN', toTitle: 'TITLE'
  };

  // Spoken at the start of a fight. {move} is the blow of the newest scar.
  Object.assign(T.taunts, {
    // how it comes back, by the ending you gave it
    karma_S: ["You did not stop. I counted.", "I was down. You kept going. My turn.", "Do not expect me to stop, either."],
    karma_G: ["You let me stand. I am standing.", "You bowed to me. I have not forgotten it.", "One clean cut. I will try to deserve it."],
    karma_F: ["You fell, and I died of it. How?", "I still do what you do. Sometimes before you.", "Do not do that again. Please."],
    karma_B: ["You turned your back. I could have.", "You did not even look.", "Was I not worth the last blow?"],
    karma_S2: ["Again you did not stop.", "I tried to get up. Again."],
    karma_G2: ["Again you let me stand. Why?", "Another bow. You mean it, then."],
    karma_F2: ["You did it again. I felt it before you moved."],
    karma_B2: ["Your back, again. I know it by now."],
    // the seventh fight: the stage an ending has made, and the recital
    call_S: ["You would not stop. Hear what that sounds like."],
    call_G: ["You gave me a fair chance. I offer you one."],
    call_F: ["You showed me a trick with a body. I practised."],
    call_B: ["You turned your back on me. So has the sky."],
    call_twice: ["The same ending, twice. I will take it from you."],
    recital: ["Six times you ended me. In that order. Do you remember?"],
    recital_all: ["You remember all of it. So do I."],
    recital_none: ["Not one. I remember every one of them."],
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
      7: "Your last move strikes again. Choose two at a time."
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
    // The movement of the seventh fight that an ending has called (R.Run.omen): at the fires after fights 4 and 5, then at the last.
    omen_2: ["You turned your back on me once. There is a storm where you looked away."],
    omen_3: ["You ended me the same way twice. I will take that from you."],
    omen_5: ["You did not stop. Somewhere a bell has not stopped, either."],
    omen_6: ["You let me stand. I will offer you a fair bet."],
    omen_7: ["You died, and I fell. There is a mirror that saw it."],
    omen_last_2: ["You looked away from me. The storm will not."],
    omen_last_3: ["The same ending, twice. I want it."],
    omen_last_5: ["You did not stop. Neither will the bell."],
    omen_last_6: ["You played fair. Put something on it."],
    omen_last_7: ["You went first. The mirror comes after."],
    fire_last: ["Sit. I will stand.", "No more fires after this.", "I am nearly done.", "Finish what you made.", "Look up. Look at me.", "You did this. All of it."]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
