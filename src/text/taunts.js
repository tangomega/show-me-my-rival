// SHOW ME MY RIVAL - everything the Rival says out loud.
// Loads after text/strings.js (a stub) and extends R.Text. Pure: no DOM, no Math.random.
//
// Rules every line obeys (tools/out/check_text.js verifies them):
//   - only the template variables of DESIGN.md section 16
//   - at most 78 characters after worst-case expansion ({ctxPhrase} 28, boon names 20,
//     move names 6, numbers 3), ASCII only, and no ALL-CAPS words outside phase 2
//   - it mocks the player's play, never the person
(function (R) {
  'use strict';

  var T = R.Text = R.Text || {};

  var MOVE_NAME = { S: 'Strike', G: 'Guard', F: 'Feint' };
  // Variables that hold a move. A bare 'S' | 'G' | 'F' in one of these is shown as its name.
  var MOVE_KEYS = { move: 1, counterMove: 1, oldMove: 1, prevMove: 1, tellMove: 1, lastWinMove: 1, a: 1, b: 1 };

  // ------------------------------------------------------------------ the lines

  var taunts = {

    // Any habit stat: {ctxPhrase} + {move}/{moveLower} + {pct}. See R.Text.tauntVars.
    habit_detected: [
      "{ctxPhrase}, you {moveLower} {pct}% of the time. I counted. Twice.",
      "{pct}% {move} {ctxPhrase}. Not a duelist. A metronome.",
      "{ctxPhrase}: {move}. {pct}%. I could etch it on the altar.",
      "You {moveLower} {ctxPhrase}. {pct}% of the time. Still.",
      "{pct}% of the time you {moveLower} {ctxPhrase}. Thrilling.",
      "Let me guess: {ctxPhrase}, {move}. {pct}% says so.",
      "{ctxPhrase}: {move}, {pct}%. A hymn I know by heart.",
      "I wrote it down: {move} {ctxPhrase}, {pct}%. In ink.",
      "{pct}%. That's how often you {moveLower} {ctxPhrase}.",
      "You {moveLower} {ctxPhrase}, {pct}%. The bells vary more.",
      "{ctxPhrase}, you {moveLower}. {pct}%. Shall I act surprised?",
      "{move}, {ctxPhrase}. {pct}% of the time. Do go on.",
      "A habit: {move} {ctxPhrase}, {pct}%. I'd fix that. Don't.",
      "{ctxPhrase}, {pct}% {move}. Even the ash is less settled.",
      "You {moveLower} {ctxPhrase}. {pct}%. I checked my sums.",
      "{pct}% {move} {ctxPhrase}. I don't guess. I remember.",
      "Page nine: {move} {ctxPhrase}, {pct}%. Underlined.",
      "{ctxPhrase}, you {moveLower}. {pct}%. A candle has more secrets.",
      "You {moveLower} {ctxPhrase}. Still. {pct}%, by my ledger.",
      "{ctxPhrase}? {move}. {pct}%. You are a very short book.",
      "{pct}% {move} {ctxPhrase}. We both know. Only I admit it.",
      "{ctxPhrase}, it's {move}. {pct}%. How restful.",
      "You'll {moveLower} {ctxPhrase}. You do, {pct}% of the time.",
      "{pct} times in a hundred, you {moveLower} {ctxPhrase}.",
      "{ctxPhrase}, {pct}% {move}. I have had centuries to count.",
      "{move} {ctxPhrase}. {pct}%. Do you hear yourself? I do.",
      "'Always' is unfair. You {moveLower} {ctxPhrase} only {pct}%.",
      "{ctxPhrase}, you {moveLower}. {pct}%. It's almost a comfort.",
      "My notes say {move} {ctxPhrase}, {pct}%. My notes are smug.",
      "{pct}% {move} {ctxPhrase}. A tide has more surprises.",
      "You {moveLower} {ctxPhrase}. {pct}%. Don't stop on my account.",
      "{ctxPhrase}, {pct}% {move}. I set my candles by it.",
      "Ask me what you do {ctxPhrase}. {move}. {pct}%.",
      "{move} {ctxPhrase}, {pct}%. You rhyme with yourself.",
      "{ctxPhrase}, you {moveLower}. {pct}%. I'd bet the mask on it.",
      "{pct}% {move} {ctxPhrase}. Not instinct. A rut.",
      "I know what you do {ctxPhrase}. So do you. {pct}%.",
      "{ctxPhrase}. {move}. {pct}%. Shall I go on? I can go on."
    ],

    // dossier.broken: {oldMove} + {ctxPhrase}.
    habit_broken: [
      "You used to {oldMove} {ctxPhrase}. You stopped. I noticed.",
      "No more {oldMove}? Someone has been reading their dossier.",
      "{oldMove} {ctxPhrase}: gone. I'm almost proud. Almost.",
      "You quit your {oldMove} {ctxPhrase}. I had it framed.",
      "Where did the {oldMove} go? I'd built a whole plan on it.",
      "You changed. I liked your {oldMove} {ctxPhrase}.",
      "The old {oldMove} habit is dead. I'll light it a candle.",
      "So you can learn. Fewer {oldMove}s. I'll adjust my contempt."
    ],

    // It predicted the player's move and won. {move} = the player's move.
    read_you: [
      "I knew. I knew before you did.",
      "{move}. Again. I could set my watch by you, if time still worked here.",
      "Sealed it before you'd even decided.",
      "You telegraph. Not the stance. The soul.",
      "Right on schedule.",
      "{move}. I wrote it down this morning. There is no morning here.",
      "I'd have been disappointed by anything else.",
      "You reached for {move} and I was already there.",
      "Read. Like a hymnal. Large print.",
      "I didn't guess. Guessing is for strangers.",
      "That one was in the notes. Most of you is.",
      "As foretold. By me. Just now.",
      "You think in straight lines. I live at the end of them.",
      "Of course it was {move}. It's always been {move}.",
      "Predictable. I say it with love. No, I don't.",
      "I saw that coming from last week.",
      "You chose. How sweet that you think so.",
      "Same door, same key, same you.",
      "I'd finish your sentences, but they're all {move}.",
      "We've rehearsed this. You just don't remember.",
      "I was waiting where you landed. I usually am.",
      "You went {move}. I was already holding {counterMove}."
    ],

    // The player won with a move it rated unlikely.
    surprised: [
      "...Hm. That wasn't in my notes.",
      "A new trick. Precious. I'll have it memorized by morning.",
      "Do that again. No, don't. I need to write it down.",
      "Unexpected. I'd forgotten the word.",
      "Who taught you that? It wasn't me. I'd remember.",
      "That was not you. I know you. That was someone better.",
      "Interesting. I hate interesting.",
      "A deviation. I'll allow it. I'll also punish it.",
      "You surprised me. Mark the day. I will.",
      "{move}? From you? Now?",
      "A point for improvisation. Don't make it a habit. Or do.",
      "My notes need a new page. I resent the expense.",
      "Well. The mask is smiling. I am not.",
      "So there is someone in there.",
      "I had you down for anything but that.",
      "Luck or learning? I'll know within three turns."
    ],

    // Lying stance, the Rival won. {tellMove} = the stance it showed.
    lie_worked: [
      "You believed me. Adorable. Never change. Really, don't.",
      "The stance said {tellMove}. The stance lies. I taught it everything.",
      "I showed you {tellMove}. I meant none of it.",
      "Trusting the mask. It's painted on, you know.",
      "A stance is a promise. I break those.",
      "You read my body like scripture. It's fiction.",
      "I lied. You bought it. We each did our part.",
      "Still taking my word for it? I wouldn't.",
      "That stance was a rumor. I started it."
    ],

    // Lying stance, the player won.
    lie_caught: [
      "You didn't buy it. When did you get suspicious? I preferred you gullible.",
      "Called my bluff. Enjoy it. I have others.",
      "Caught. I'll lie better. I have the time.",
      "You saw through it. I must be getting honest in my old age.",
      "Doubting me now? After everything I've shown you?",
      "Good. Never trust a mask. Especially this one.",
      "One lie caught. I've told you so many more.",
      "Suspicion suits you. Wear it more often. Or don't.",
      "So you can read. I'll write smaller."
    ],

    player_low_hp: [
      "{hp} health left. I'd say 'careful', but you never are.",
      "You're bleeding on my floor. I just had it ruined.",
      "{hp} left. I've seen you lose from better.",
      "Nearly dead. Your best work happens here. So does your worst.",
      "I can hear your pulse. It's doing most of the fighting.",
      "This is the part where you panic. I've read ahead.",
      "{hp} health. Spend it wisely. You won't.",
      "Breathe. Go on. I'll wait. It won't help.",
      "The candles lean toward you. They do that near the end.",
      "Down to {hp}. Shall I ring the bell now or after?",
      "Careful. This floor remembers everyone who fell on it.",
      "A hit or two. That's all I'm owed.",
      "Low on blood, high on hope. My favorite vintage."
    ],

    rival_low_hp: [
      "A scratch. The mask is fine. That's what matters.",
      "Enjoy this. I've watched you waste better leads.",
      "{rivalHp} health. More than I need, if you stay yourself.",
      "You cut well. Don't let it go to your hands.",
      "Blood on the cloak. It's dark in here. Nobody will know.",
      "Close. This is where you get clever. And die.",
      "Cornered? I was born in one.",
      "Well done. Now finish it. That's the part you fumble.",
      "I'm not worried. The mask can't frown. Convenient.",
      "Don't smile. You haven't won. You've merely not lost yet.",
      "A few good turns and you think you know me.",
      "Go on. End it. I'll make a list of what you did right.",
      "Hurt, yes. Surprised, no. Let's not get carried away."
    ],

    // Any clash (fallback when a flavored bucket is empty).
    clash: [
      "Great minds. And also yours.",
      "Stop copying me. It's embarrassing for both of us.",
      "Same thought. I had it first.",
      "Tension. Can you feel it? I can't feel anything. But still.",
      "We agree. How unsettling.",
      "Another pip. Something is going to give. Someone."
    ],
    // Bind: Strike into Strike.
    clash_S: [
      "Steel on steel. We could do this for eternity. I have.",
      "Blades locked. Don't look at me like that. You started it.",
      "A bind. You push like someone with somewhere to be.",
      "Sparks. Mind the candles. They've outlasted better duels.",
      "Two Strikes. Nobody bleeds. What a waste of good anger."
    ],
    // Standoff: Guard into Guard.
    clash_G: [
      "Two cowards, circling. One of us is doing it ironically.",
      "A standoff. I can wait. Waiting is all I have ever done.",
      "Both guarding. The candles are more aggressive than we are.",
      "You hid. I hid. The cathedral holds its breath.",
      "Shields up, the pair of us. Stirring. Truly."
    ],
    // Masquerade: Feint into Feint. It laughs.
    clash_F: [
      "Ha! We both lied. Finally, an honest moment.",
      "Two feints. Nobody home on either side.",
      "A masquerade. You wear deceit badly. Keep practicing.",
      "We tricked each other into nothing. That's almost friendship.",
      "You feinted at a feint. The ash is laughing. So am I."
    ],
    // A clash at three pips: 1 damage each, that move sealed for both.
    clash_rupture: [
      "Rupture. We both bleed, and nothing is settled. Happy?",
      "Too much tension. It broke. So did a little of each of us.",
      "There. We both pay. I can afford it. Can you?",
      "It tore. One apiece. The next one to blink pays for all of it."
    ],
    // Tension has just reached three pips.
    clash_deathblow: [
      "Three pips. The next hit decides things. Breathe.",
      "Deathblow. Now we find out which of us flinches.",
      "Full tension. The bells are holding their breath.",
      "Three. Whoever lands next lands hard. I intend to.",
      "Here it is. The moment you always rush."
    ],

    guard_break_player: [
      "There goes your guard. You leaned on it like a crutch anyway.",
      "No Guard next turn. Whatever will you do. (I know what you'll do.)",
      "Guard broken. Two doors left. I'm standing behind both.",
      "Crack. That was your favorite hiding place.",
      "Your guard is down. Mine is not. Do the arithmetic.",
      "Strike or Feint. Choose. I already have.",
      "Shield's gone. Now we see what you do when it's frightening.",
      "No hiding next turn. Just you and your instincts. Pity.",
      "I slipped past. You Guard like you're shutting a door on rain."
    ],

    guard_break_rival: [
      "Rude. That guard was an antique.",
      "Fine. My guard is down. Do something clever. I'll wait.",
      "You broke it. Now you'll Strike. Everyone Strikes.",
      "No Guard for me. Two choices left. You'll still guess wrong.",
      "A Feint. From you. I'm almost insulted that it worked.",
      "Guard broken. Don't gloat. You'll need the breath.",
      "Enjoy the opening. I've seen what you do with openings.",
      "Cracked. Well. I never liked hiding anyway. That's a lie.",
      "So you do know how a Feint works. I had wondered."
    ],

    // Death screen parting line.
    player_death: [
      "Death {deaths}. I've started naming them.",
      "Go on, then. Walk back. I'll keep your habits warm.",
      "Dead again. I'll be here. I'm always here.",
      "You died as you lived. Predictably.",
      "{deaths} deaths. The floor knows your shape by now.",
      "Duel {duel}. That's where you stop today. Noted.",
      "Rest. Come back different. You won't, but come back.",
      "I'd bury you, but you keep getting up.",
      "Another candle out. I have so many of yours.",
      "It took {turns} turns. I was in no hurry.",
      "Was that the plan? It looked like the plan. It always does.",
      "The bell tolls for you. It's getting tired of it.",
      "Same mistake, new corpse.",
      "Go home. Sleep. Dream of Guarding at the right time.",
      "I don't enjoy this. That was a lie. You know I lie.",
      "Until next time. There's always a next time with you.",
      "Run {runs} ends here. I'm not complaining.",
      "Predictability: {score}. I barely had to look up."
    ],
    // Died in the very first duel.
    player_death_duel1: [
      "The first duel. You died in the doorway.",
      "Duel one. I had barely started lying.",
      "That was the easy one. I was being gentle.",
      "You fell in the Nave. Most at least reach the pews."
    ],
    // Died in duel 7 or to the Unmasked.
    player_death_final: [
      "You could see the end. It could see you.",
      "You came all this way to show me that.",
      "You came so far. 'So far' is my favorite thing about you.",
      "All that way, to die on the last step. Walk it again."
    ],
    // Died with the Rival almost dead. {rivalHp} = what it had left.
    player_death_close: [
      "I had {rivalHp} left. Does that keep you up?",
      "{rivalHp} health. That's all I had. You'll think about that.",
      "You were {rivalHp} away. I felt it. I'll deny it tomorrow.",
      "{rivalHp} left on my side. Closer than I like. Tell no one."
    ],

    // Duels 1-6: it yields, it does not die.
    rival_defeated: [
      "I yield. Briefly. See you by the fire.",
      "Well struck. I'll be insufferable about it later.",
      "Enough. Take your little victory to the fire. Warm it.",
      "I concede the duel. Not the argument.",
      "Yes, yes. You won. Don't narrate it.",
      "I yield. I learned more losing than you did winning.",
      "A point to you. I'm keeping count. You know I am.",
      "Go and rest. I'll be choosing something unpleasant.",
      "Cleanly done. Now I know you can. That will cost you.",
      "I'll kneel. The mask doesn't bow, so this is all you get."
    ],
    // The Unmasked falls. Quieter. The smirk slips.
    rival_defeated_final: [
      "...Ah. So that's what it's like. From this side.",
      "You learned me. I never thought to guard against that.",
      "Keep the mask. I never knew what was under it either.",
      "All those deaths. You were studying. I thought I was.",
      "Well fought. No joke this time. I can't find one.",
      "Come back anyway. It's a very long eternity."
    ],

    run_50: [
      "Fifty runs. That's not persistence. That's a relationship.",
      "Run fifty. I baked nothing. I did, however, memorize you.",
      "Fifty. I've known pilgrims with less devotion.",
      "Fifty times you've walked in. I've stopped locking the door."
    ],

    // Generic milestone lines ({runs}, {deaths}); the exact milestones follow.
    milestone_runs: [
      "Run {runs}. At this point I'm your longest commitment.",
      "{runs} attempts, {deaths} deaths. The math is not flattering.",
      "Run {runs}. I've kept them all. Filed by cause of death.",
      "{runs} runs. You keep count too, don't you. Don't lie to me."
    ],
    milestone_runs_5: [
      "Run five. Still here. I've stopped assuming you'll quit.",
      "Five runs. Enough to start a file on you. I've started two."
    ],
    milestone_runs_10: [
      "Ten runs. Double digits. The dossier needed a second page.",
      "Run ten. I've had the moon repainted. For you. Don't gloat."
    ],
    milestone_runs_25: [
      "Twenty-five runs. I hum your mistakes while I wait.",
      "Run twenty-five. A quarter of the way to worrying me."
    ],
    milestone_runs_100: [
      "One hundred runs. I should say something kind. A moment. No.",
      "A hundred visits. Even the bells ask after you."
    ],
    milestone_runs_200: [
      "Two hundred. One of us should have learned something by now.",
      "Two hundred. I no longer remember this place without you."
    ],

    // Duel-1 intro after {days} >= 2 away.
    returning: [
      "{days} days. I was beginning to think you'd found a hobby.",
      "Back after {days} days. The candles missed you. I did not.",
      "{days} days away. I rehearsed. Did you?",
      "Gone {days} days. I counted them. There's nothing else to count.",
      "{days} days. I kept your place. And your mistakes.",
      "Gone {days} days and you come back to this? Flattering.",
      "{days} days of silence. Then you. I'd nearly gotten some rest.",
      "{days} days. You'll be rusty. I am not capable of rust.",
      "After {days} days, I wondered if you'd forgotten me. I can't."
    ],

    // {streak} >= 3 lost runs in a row.
    lose_streak: [
      "{streak} deaths running. Should I fight left-handed? I'm asking sincerely.",
      "That's {streak} in a row. I'm running out of ways to pity you.",
      "{streak} straight losses. I'd go easier, but I don't know how.",
      "Lost {streak} running. At some point it's a tradition.",
      "{streak} in a row. Have you tried being someone else?",
      "{streak} losses. I've stopped trying new things. No need.",
      "{streak} defeats in a row. The bell ringer wants a raise.",
      "{streak} deaths, back to back. Change something. Surprise me.",
      "{streak} in a row. I admire the commitment, if not the result."
    ],

    // {streak} >= 2 won runs in a row.
    win_streak: [
      "{streak} wins. Fine. I'm taking notes in a much angrier hand.",
      "Beaten {streak} times running. I liked you better dead.",
      "{streak} in a row. You're becoming a problem. I love problems.",
      "{streak} straight. Don't get comfortable. That's my job.",
      "You've won {streak} running. I've been rereading everything.",
      "{streak} wins. I remember when you were furniture.",
      "{streak} in a row? I'll stop underestimating you. Tomorrow."
    ],

    // The player drafts {boon}.
    bonfire_player_pick: [
      "{boon}? Bold. Wrong, but bold.",
      "{boon}. Of course. You always take the shiny one.",
      "{boon}. I hoped you'd leave that one. Not for my sake.",
      "You took {boon}. I'd have bet the mask on it.",
      "{boon}. A fine choice for someone else.",
      "{boon}. Interesting. I'll plan around it. I already have.",
      "{boon}. The others were better. I won't say which.",
      "{boon}. You're building something. It's adorable.",
      "{boon}. That will help. Not enough, but it will help.",
      "Take {boon}, then. It won't fix the real problem.",
      "{boon}? You read the card this time? All of it?",
      "{boon}. Noted. Everything is noted.",
      "{boon}. Good. I was worried you'd pick wisely.",
      "So it's {boon}. I know how you'll use it. Do you?"
    ],

    // The Rival drafts {rivalBoon} (no particular reason).
    bonfire_rival_pick: [
      "I'll have {rivalBoon}. It goes with the mask.",
      "{rivalBoon}, for me. Read it slowly. Dread it properly.",
      "Mine: {rivalBoon}. Yours: whatever's left.",
      "{rivalBoon}. I've been saving a place for it.",
      "I choose {rivalBoon}. You may gasp.",
      "{rivalBoon}. Don't worry. You'll learn what it does.",
      "First pick is {rivalBoon}. Rank has its privileges.",
      "{rivalBoon}. It's not personal. It's extremely personal.",
      "I'll take {rivalBoon}. You take notes.",
      "{rivalBoon} comes with me. Choose your consolation."
    ],
    // ...because of a habit (run.offer.rivalWhy).
    bonfire_rival_pick_G: [
      "You Guard too much. So: {rivalBoon}.",
      "All that Guarding. {rivalBoon} was made for it.",
      "{rivalBoon}. A gift for the one behind the shield."
    ],
    bonfire_rival_pick_S: [
      "You Strike too often. {rivalBoon} will enjoy that.",
      "So much Striking. I chose {rivalBoon} with you in mind.",
      "{rivalBoon}. For every Strike you can't help throwing."
    ],
    bonfire_rival_pick_F: [
      "You do love a Feint. Hence: {rivalBoon}.",
      "{rivalBoon}. You Feint like it's a secret. It isn't.",
      "Feint, Feint, Feint. Very well. {rivalBoon}."
    ],
    bonfire_rival_pick_repeat: [
      "You repeat yourself. So: {rivalBoon}. You repeat yourself.",
      "{rivalBoon}. For someone who plays the same move twice.",
      "Same move, again and again. {rivalBoon} punishes that."
    ],
    bonfire_rival_pick_predictable: [
      "{rivalBoon}. It feeds on the predictable. It will eat well.",
      "I know your next move. {rivalBoon} pays me for knowing.",
      "You're easy to read. So: {rivalBoon}. Thank you for that."
    ],
    // Either too trusting or too suspicious of the stance: lines fit both.
    bonfire_rival_pick_trust: [
      "I know how you treat my stance. {rivalBoon} bills you for it.",
      "You answer my stance the same way every time. {rivalBoon}.",
      "{rivalBoon}. Because of what you do when I show my hand."
    ],
    // The player is stacking one archetype.
    bonfire_rival_pick_tags: [
      "I see what you're building. {rivalBoon} takes it apart.",
      "Your little collection has a theme. So: {rivalBoon}."
    ],

    // Start of duels 2-6. {move}/{pct} are the opening stat when there is one.
    duel_intro: [
      "Duel {duel}. You open with {move} {pct}% of the time. Just saying.",
      "Rested? Good. I prefer my opponents hopeful.",
      "Again. From the top. You know your part.",
      "Duel {duel}. I lie more from here. I'm telling you honestly.",
      "You're still here. So am I. Only one of us chose it.",
      "The fire did you good. Let me undo that.",
      "{hp} health and a new toy. Let's see how you waste them.",
      "Fewer candles as we go. Have you noticed? You will.",
      "Ready? It doesn't matter. I've decided how this goes.",
      "Shall we? I've been standing here the whole time.",
      "While you rested, I reread you. Cover to cover.",
      "Deeper in. The stances get less honest. So do I.",
      "Duel {duel}. Try something new. I'll pretend it's working.",
      "Back from the fire. You smell of smoke and hope.",
      "You'll open with {move}. You do, {pct}% of the time. Prove me wrong.",
      "{pct}% of your duels begin with {move}. This one too?"
    ],

    // The other faces of the final duel: boss_<id>_intro when duel 7 begins, boss_<id>_p<k> as phase k begins.
    boss_three_faced_intro: [
      "I came as the Jester. Believe nothing below the neck.",
      "The laughing mask tonight. Only the teeth are sincere.",
      "Tonight I am several people. All of them know you."
    ],
    boss_three_faced_p2: [
      "The Jester is done laughing. The Mourner does not tire.",
      "A sadder face. It hits back harder when you strike."
    ],
    boss_three_faced_p3: [
      "No face now. Nothing to read. Only what I know of you.",
      "The last mask is no mask. Guess. I will not be guessing."
    ],
    boss_hours_intro: [
      "Vespers. The bell has put an edge on the air.",
      "You're late. The bell went, and the air went with it.",
      "Listen to that bell. Nothing in here will sit easy now."
    ],
    boss_hours_p2: [
      "Compline. The air has an edge now. It stays.",
      "One bell. The tension keeps a pip in reserve."
    ],
    boss_hours_p3: [
      "Matins. The dead of night. Two pips, always.",
      "Two bells. Every touch cuts deeper now."
    ],
    boss_hours_p4: [
      "Lauds. Dawn is close and every blow is the last one.",
      "The last bell. No small wounds from here."
    ],
    boss_reflection_intro: [
      "I kept a copy of everything you drafted. It suits me.",
      "Recognise these? You chose them. I only borrowed.",
      "I fight with your tools tonight. You keep them sharp."
    ],
    boss_reflection_p2: [
      "Look closer. This is how you move. I have been watching.",
      "I stopped predicting you. It is easier to be you."
    ],
    boss_reflection_p3: [
      "Your boons, your habits, your shape. Beat yourself.",
      "Everything you are, facing you. Prove you are more."
    ],

    final_duel_intro: [
      "Seven. The altar. Every stone in here has waited for you.",
      "No more lessons. I know you by heart. Come and be known.",
      "The altar. Twelve candles. One of them is yours.",
      "Last time you ended me with a {lastWinMove}. I've thought of little else.",
      "{lastWinHp} health. That's what you had left last time. I counted.",
      "{deaths} deaths to stand here. Was it worth it? Don't answer.",
      "This is the end of the aisle. I'm what's at the end.",
      "Everything I've learned about you is in this room. So am I."
    ],

    // The mask breaks. It may finally raise its voice.
    phase2: [
      "You broke the mask. Do you know how long I painted that smile?",
      "No more face. No more manners. LOOK AT ME.",
      "That was the polite half. This is the rest.",
      "Embers, now. The tension never leaves. NEITHER DO I.",
      "I will name your move before you make it. And be RIGHT.",
      "You wanted to see under the mask. Everyone does. ONCE.",
      "Every death of yours, I kept. They are all in HERE."
    ],

    // Called Shot: it names the move it expects.
    called_shot_call: [
      "You will {moveLower}. I've read this page already.",
      "{move}. That's your next move. Go on. Prove me wrong.",
      "I call it: {move}. Your hand is already moving.",
      "You're about to {moveLower}. I can hear you deciding."
    ],
    // The player played the called move and lost the exchange.
    called_shot_right: [
      "As called. You read from my script beautifully.",
      "{move}. I SAID {move}.",
      "Told you. I always tell you. You never listen.",
      "Called it. Paid in full."
    ],
    // The player played something else.
    called_shot_wrong: [
      "Wrong?! You... deviated. How dare you surprise me now.",
      "No. NO. That is not what you do.",
      "I called it wrong. Here, of all places. Tonight, of all nights.",
      "You broke the script. ...Good. Do it again. I dare you."
    ],

    // ---------------------------------------------------------------- the seventh fight (SEVENTH.md)
    // Pools with a number are keyed by movement id (altar.act), not by position: the order of the middle movements varies,
    // so no line may say what came before it or what comes next. Each movement has its voice: 1 formal, 2 breathless,
    // 3 talking past the screen, 4 nearly silent, 5 solemn, counting, 6 a showman, odious, 7 quiet and polite.
    // Short on purpose: these are heard mid-swing. Any line here may be met on a first run with no deaths,
    // except seventh_mem_*, seventh_closed_*, seventh_false_again and seventh_law_*.

    // Act I begins.
    seventh_intro_1: [
      "Run {runs}. I had the altar swept.",
      "Run {runs}. One of us is overdressed.",
      "Runs, {runs}. Deaths, {deaths}. Shall we add to one?",
      "Deaths: {deaths}. I have flowers ready.",
      "I've kept the evening free. All of it.",
      "I've told the bells not to interrupt.",
      "Mind the top step. Everyone trips on it.",
      "You look well. I'll see to that."
    ],
    // Its first words when it has kept something of your last seventh fight (R.Lesson7). It says exactly what it waits for.
    seventh_lesson_SS: ["I kept one thing of yours. After my Strike, you Strike.", "I remember one thing. After my Strike, you Strike."],
    seventh_lesson_SG: ["I kept one thing of yours. After my Strike, you Guard.", "I remember one thing. After my Strike, you Guard."],
    seventh_lesson_SF: ["I kept one thing of yours. After my Strike, you Feint.", "I remember one thing. After my Strike, you Feint."],
    seventh_lesson_GS: ["I kept one thing of yours. After my Guard, you Strike.", "I remember one thing. After my Guard, you Strike."],
    seventh_lesson_GG: ["I kept one thing of yours. After my Guard, you Guard.", "I remember one thing. After my Guard, you Guard."],
    seventh_lesson_GF: ["I kept one thing of yours. After my Guard, you Feint.", "I remember one thing. After my Guard, you Feint."],
    seventh_lesson_FS: ["I kept one thing of yours. After my Feint, you Strike.", "I remember one thing. After my Feint, you Strike."],
    seventh_lesson_FG: ["I kept one thing of yours. After my Feint, you Guard.", "I remember one thing. After my Feint, you Guard."],
    seventh_lesson_FF: ["I kept one thing of yours. After my Feint, you Feint.", "I remember one thing. After my Feint, you Feint."],
    seventh_lesson_tb: ["I kept one thing of yours. You beat the stance you see.", "I remember one thing. You beat the stance you see."],
    seventh_lesson_tc: ["I kept one thing of yours. You copy the stance you see.", "I remember one thing. You copy the stance you see."],
    seventh_lesson_tl: ["I kept one thing of yours. You play what my stance beats.", "I remember one thing. You play what my stance beats."],
    seventh_lesson_none: ["I looked for a habit of yours to keep. There was none.", "Last time I kept nothing. You left nothing."],
    // It was there before you; it has given up on it.
    seventh_lesson_hit: ["There it is.", "I was already standing there.", "I have waited a whole run for that.", "Word for word."],
    seventh_lesson_drop: ["So you do something else now. Noted.", "That page is no use any more.", "I practised for somebody else."],
    // Movement 2, the Storm: he goes through the back wall, onto the roof.
    seventh_m2: [
      "That wall took a century. Worth it!",
      "Mind the hole. I made it in a hurry!",
      "Get up. Get up, it's only plaster.",
      "Rain! I'd forgotten it was cold.",
      "Three at a time now. Keep up.",
      "Faster! I've been polite for so long."
    ],
    // Movement 3, the Thief: behind the victory screen.
    seventh_m3: [
      "Closer. I meant the one holding you.",
      "I can see your hand from here.",
      "Those buttons were a loan.",
      "Did you like your score? It tore easily.",
      "You'd have put me down and gone to bed.",
      "It's quiet out where you are. Isn't it."
    ],
    // Movement 4, the Still Water: under the mask is the player.
    seventh_m4: [
      "Oh. It's you.",
      "This is all there was under it.",
      "My hand is shaking. Don't be kind.",
      "{runs} of you came to watch.",
      "Slowly. I've nothing planned after this.",
      "You go first. I can't."
    ],
    // Movement 5, the Toll: the bell knocks the words off the screen.
    seventh_m5: [
      "After one, I stop warning you.",
      "Three, then two, then one, then one of us.",
      "It knocked the words down. Let them lie.",
      "That bell is for one of us.",
      "Kneel or don't. It counts either way.",
      "The rope is worn where I hold it."
    ],
    // Movement 6, the Wager: the buttons hang on strings, and his hand presses one.
    seventh_m6: [
      "I've bet the lot on you being you!",
      "Don't look at the strings! What strings?",
      "Your thumb has a tell, darling!",
      "Give them a hand! Not that one, it's mine.",
      "Smile! You're the main act and the prize!",
      "Step up, step up! Lose something nice!"
    ],
    // Movement 7, the Late Mirror: behind the title screen, a reflection that plays your last move.
    seventh_m7: [
      "Good evening. There are two of you now.",
      "It asked me how you usually begin.",
      "Please don't wave at it.",
      "It does what you did. Do be careful.",
      "I've asked it not to blink.",
      "It's very polite. It waits for you to finish."
    ],
    // Movement 11, the Scale: a beam on a needle.
    seventh_m11: [
      "Come in. Not all at once.",
      "We have been the same weight for years.",
      "One of us has been eating better.",
      "Please don't look at the needle. It's shy.",
      "I weighed your six fights. Go on. Ask.",
      "It is level until somebody means it."
    ],
    // Movement 12, the Page: a drawing that is not finished.
    seventh_m12: [
      "Mind the edges. They haven't been drawn yet.",
      "Somebody started on you and went to lunch.",
      "I asked for better hands. We'll see.",
      "You look well. It's mostly shading.",
      "Hold the pose. No? Nothing on paper does.",
      "There's a rubber somewhere. Don't look for it."
    ],
    // Movement 8, the Six (an opening): the altar is empty, and the six come back. They speak as one, a little ahead of itself.
    seventh_m8: [
      "Nobody here. Then all of us at once.",
      "You killed me six times. We compared notes.",
      "We drew lots for who goes first.",
      "Form an orderly line. No? Good.",
      "I brought everyone you've met.",
      "One at a time, we agreed. We lied."
    ],
    // One of them comes in. Heard over the last one falling, so very short.
    seventh_six_in: [
      "My turn.",
      "Behind you.",
      "Over here.",
      "Remember me?",
      "Next.",
      "Up here."
    ],
    // The blow that killed it goes through it.
    seventh_six_none: [
      "Not that. I've had that one.",
      "I died of it once already.",
      "That one is used up.",
      "That door is shut."
    ],
    // The wheel rises (movement 1, or what follows the six). _S/_G/_F: most blades are that blow. _even: no blow has most of them.
    seventh_arm: [
      "Six ways you killed me. I brought them.",
      "Look up. That's your handwriting.",
      "Six blades. You'll know your own work.",
      "I died six times tonight. I saved the parts.",
      "Count them. You were there for all six.",
      "These were in me. I had them cleaned."
    ],
    seventh_arm_S: [
      "Red, mostly. You have a favorite.",
      "Your Strike killed me until it couldn't.",
      "I've been cut so often I have seams.",
      "Your sword is in a rut. I live there now."
    ],
    seventh_arm_G: [
      "You killed me by standing still. Rude.",
      "Most of these are my own swings.",
      "Blue, mostly. I kept running at walls.",
      "I've stopped tripping over your Guard."
    ],
    seventh_arm_F: [
      "Violet, mostly. You lied me to death.",
      "I fell for it. And then for it. And then.",
      "I know which wrist you lie with.",
      "I was looking elsewhere for most of these."
    ],
    seventh_arm_even: [
      "No favorite? I had to learn everything.",
      "A bit of each. You've ruined my evening.",
      "You killed me like you were tasting wines.",
      "Couldn't settle on one? I'm almost touched."
    ],
    // He lost an exchange: the wheel turns one blade.
    seventh_turn: [
      "You hit me. I changed my mind.",
      "Next, please.",
      "That one's spent. I have five more.",
      "I turn the other cheek. It's sharper.",
      "Mind the wheel. It pinches.",
      "Do that again and see who's here.",
      "Good. Now I'm somebody else.",
      "Hear the clank? That's me learning."
    ],
    // The blow on the top blade: it does little.
    seventh_resist: [
      "I've died of that. It bored me.",
      "That worked better downstairs.",
      "Was that you, or a draft?",
      "You're hitting the scar. It doesn't mind.",
      "I barely creased.",
      "You killed me with that already.",
      "I have a blade for that. Look up.",
      "You had that one framed, didn't you."
    ],
    seventh_resist_S: [
      "You cut where I'm already cut.",
      "A Strike. I wore the thick coat.",
      "Your Strike knows the way. So do I."
    ],
    seventh_resist_G: [
      "That parry tripped me once. I bought shoes.",
      "I saw the wall coming. I slowed down.",
      "Your Guard again. I came in softly."
    ],
    seventh_resist_F: [
      "Half of that was real. I felt that half.",
      "We've met, your Feint and I.",
      "I saw the lie. I let it in to get warm."
    ],
    // A blow that is nowhere on the wheel: it hurts more.
    seventh_unlearned: [
      "Where were you keeping that?",
      "I've died six times. Not once of that.",
      "That isn't on my wheel.",
      "No scar there. Well. One now.",
      "Six duels and you never mentioned it.",
      "Nobody told me about that one."
    ],
    // ...and then it is on the wheel: that blow never surprises him again.
    seventh_learn: [
      "That was the last free one.",
      "I'm engraving it while you gloat.",
      "Once is a surprise. I collect those.",
      "It goes on the wheel with the rest.",
      "There. It has a blade of its own now.",
      "I have room for one more. Go on."
    ],
    // The Toll. _3/_2/_1: the count. _hit: the player loses the exchange on 0. _miss: the player wins it.
    // hold: a clash, so the count does not move.
    seventh_toll_3: [
      "Three.",
      "Three. Breathe.",
      "Three. It's early."
    ],
    seventh_toll_2: [
      "Two.",
      "Two. It's leaning.",
      "Two. Come closer."
    ],
    seventh_toll_1: [
      "One.",
      "One. Look while you can.",
      "One. Say something."
    ],
    seventh_toll_hit: [
      "That was the hour.",
      "You heard it coming. Everyone does.",
      "Now you're counted.",
      "The bell fell first. I followed it down.",
      "It rang through you."
    ],
    seventh_toll_miss: [
      "It rang for me.",
      "I counted wrong.",
      "I pulled the rope. It came down on me.",
      "So that's how loud it is.",
      "I should have stood further off."
    ],
    seventh_hold: [
      "Hold it. Hold it there.",
      "Not yet, then.",
      "The bell is waiting on us.",
      "Hush. We've stopped the hour."
    ],
    // The Wager. bet_<move>: he bets the player repeats it. _up: it was repeated, the stake rises.
    // _won: the player lost with that move. _lost: the player won with another.
    seventh_bet_S: [
      "Another Strike! My money's on Strike!",
      "One more Strike, for the cheap seats!",
      "You've got the Strike face on! I'm in!",
      "I'll put the altar on another Strike!"
    ],
    seventh_bet_G: [
      "Another Guard! They can't help it, folks!",
      "Hide again, friend. I've got money on it!",
      "Up goes the Guard! Who'll give me odds?",
      "My coat says you Guard. It's a good coat!"
    ],
    seventh_bet_F: [
      "Fool me twice! I've got money on it!",
      "Another Feint! It's basically a signature!",
      "Once more with the wiggle!",
      "You'll Feint. You're dying to. Feint!"
    ],
    seventh_bet_up: [
      "You did it! Oh, you did it! Raise it!",
      "Higher! They love you! I love you!",
      "More on the table! Bless this thumb!",
      "Somebody stop them! Don't you dare!",
      "Ooh, it's getting heavy. Feel that?"
    ],
    seventh_bet_won: [
      "Thank you! Tip your executioner!",
      "You're my favorite customer!",
      "Collecting! Mind your fingers!",
      "I'd frame that, but I've spent it!",
      "Never change! I've got a mortgage!",
      "And they said you had no pattern!"
    ],
    seventh_bet_lost: [
      "Fixed! Who fixed it? I fixed it!",
      "Best of three! Best of nine!",
      "That's my good coat you're winning!",
      "I know a man who has your money.",
      "Ow! The house does not enjoy this!",
      "Who told you to have a second idea?"
    ],
    // The Late Mirror. _win: the reflection cuts him. _lose: he cuts it, and the player bleeds.
    seventh_late_win: [
      "Excuse me. One of you has cut me.",
      "It caught me. It looked pleased.",
      "I was watching you. My mistake.",
      "It didn't breathe before it did that.",
      "That was the other one. Well done, both.",
      "You'd finished. It hadn't."
    ],
    seventh_late_lose: [
      "I'm sorry. I was aiming at it.",
      "You left it standing there for me.",
      "It made your mistake after you did.",
      "It reached for you just then.",
      "It bled. That's yours, I think.",
      "Be kinder to it. It learned from you."
    ],
    seventh_false_title: [
      "There is no menu. I'm sorry.",
      "I've been holding this pose for you.",
      "You haven't left. Please, sit.",
      "Please don't tap my face."
    ],
    // Act I, when the last seventh fight ended a certain way. S: he is furious. G: he bows.
    // F: the player wears the mask; he comes up the steps in the player's body.
    seventh_mem_S: [
      "You didn't even hesitate.",
      "You wiped the blade on my cloak.",
      "It hurt the whole way down.",
      "I had a speech ready. Have this instead."
    ],
    seventh_mem_G: [
      "You lowered your blade. I lost sleep.",
      "I owe you a bow. There. Paid.",
      "My first stance is true. Call it interest.",
      "I kept your mercy. It's in the way."
    ],
    seventh_mem_F: [
      "So these are the stairs. You might have said.",
      "Stand up straight. You're me tonight.",
      "I borrowed your habits. They're drafty.",
      "Warm in there, isn't it? I remember."
    ],
    // Three blows sealed at once (any law).
    seventh_string: [
      "Three. They're already on their way.",
      "One, two, and the one you'll miss.",
      "Here's a sentence. Read to the end.",
      "Big breath. It has to last you three.",
      "Three blows. I wrote them for you.",
      "Now, now and now.",
      "Count with me.",
      "Don't thank me until the third."
    ],
    seventh_lie_hit: [
      "That arm was lying.",
      "You believed the elbow.",
      "Bishops have fallen for that one.",
      "I practiced that lie on the candles.",
      "And you leaned right into it.",
      "I moved the wrong shoulder on purpose."
    ],
    // He is caught by reasoning, not luck.
    seventh_deduced: [
      "You did the sum.",
      "You worked that out while I swung at you?",
      "Arithmetic. In a sword fight.",
      "I left one thread. You pulled it.",
      "Caught me thinking.",
      "Yes. Show me how you got there.",
      "There you are. I wondered when.",
      "I heard you count."
    ],
    seventh_string_clean: [
      "All three. I'd like to sit down.",
      "I meant every one of those.",
      "You finished my sentence for me.",
      "Nothing? Not even the third?",
      "Three blows, and I hit the weather."
    ],
    seventh_balance_p: [
      "There go your knees.",
      "Up. The floor isn't in this duel.",
      "You lean when you're sure. So I pushed.",
      "Down there is where I keep the ash.",
      "Find your feet. I'll hold the sword.",
      "You planted your feet. I moved the floor."
    ],
    seventh_balance_r: [
      "My heel slipped. You saw nothing.",
      "I'm about to be undignified.",
      "Don't you dare push.",
      "The floor is closer than it was.",
      "I can't feel my wrist. Keep going.",
      "One good shove would do it. Forget I spoke."
    ],
    // Act III: he cuts a move off the screen and holds it. Then the player wins it back.
    seventh_steal_S: [
      "Your Strike. Lighter than it looks.",
      "Press Strike. Go on. Press it.",
      "I'll hold the sharp one.",
      "You'll have to beat me politely."
    ],
    seventh_steal_G: [
      "You hid behind this? It's so thin.",
      "Reach for Guard. Feel the hole?",
      "I'll take the door. You keep the draft.",
      "Guard is mine. It's warm from your hand."
    ],
    seventh_steal_F: [
      "Your Feint. It wriggles.",
      "You'll have to mean it now.",
      "I'll take the liar. We'll get along.",
      "No Feint. Now I get the real you."
    ],
    seventh_return: [
      "Ow. That was attached.",
      "Have it. It pined for you.",
      "You could have asked.",
      "I was going to give it back. Eventually.",
      "Fine. I was holding it wrong anyway."
    ],
    // The move torn back from him burns (burn), and its next win goes through everything he learned (burned).
    seventh_burn: [
      "Careful. It's hot from my hand.",
      "It's angry. I held it too tightly.",
      "You there, with the thumb. Mind the heat.",
      "I left a fire in it. Clumsy of me."
    ],
    seventh_burned: [
      "That one ignored everything I know.",
      "I only borrowed it. It took that badly.",
      "I should have let go sooner.",
      "We were not close."
    ],
    // Movement 4: one rule of the middle movements comes back (altar.rule).
    seventh_returns_2: [
      "Three more. For the rain.",
      "I saved you three blows.",
      "Three at once. Like on the roof."
    ],
    seventh_returns_5: [
      "Listen. It hasn't stopped ringing.",
      "I brought the bell. I can't say why.",
      "Three. Two. You know the rest."
    ],
    seventh_returns_6: [
      "One last bet. I've nothing left to lose.",
      "The same bet. Quieter.",
      "I'd put everything on you."
    ],
    seventh_returns_7: [
      "You're a beat late. Me too.",
      "The water has your last blow.",
      "There are two of you. I'm glad of both."
    ],
    // Act IV: his read of the player is on the screen.
    seventh_mind: [
      "You can see that?",
      "Don't read that. It's private.",
      "That's all I know about you.",
      "So now you know how I look at you.",
      "I can't make it close.",
      "Is it a good likeness?"
    ],
    // ...and that read was right / wrong.
    seventh_mind_right: [
      "I still know you.",
      "Good. I haven't lost all of you.",
      "You saw me see it. You did it anyway.",
      "I'd know that hand in the dark.",
      "You haven't changed."
    ],
    seventh_mind_wrong: [
      "I was so sure.",
      "That isn't you. Is it?",
      "When did you learn that?",
      "Then who have I been fighting?",
      "Do that again. I want to know it."
    ],
    seventh_clash4: [
      "Yes.",
      "Same.",
      "Don't let go.",
      "A little longer."
    ],
    // How the player ended an act: S cut deep, G caught their breath, F took his balance.
    seventh_fin_S: [
      "Right through the good lining.",
      "Greedy. I'd have done the same.",
      "You've been saving that.",
      "I'll feel that on the stairs.",
      "You leaned on it. I felt you lean."
    ],
    seventh_fin_G: [
      "You're resting? In front of me?",
      "You could have cut me there.",
      "Sensible. I'm almost hurt.",
      "Breathe, then. I'll count for you.",
      "Take your time. I've got nowhere nicer to be."
    ],
    seventh_fin_F: [
      "The knee. Of course, the knee.",
      "You tripped me. And no one here to tell.",
      "I'll be crooked for a while.",
      "That was the leg I bow with.",
      "Low. I wish I'd thought of it."
    ],
    // ...and the same finisher, closed at the next meeting.
    seventh_closed_S: [
      "I've had that wound. Pick another.",
      "Not there. I sewed that up myself.",
      "I wear a plate there now.",
      "You signed there already."
    ],
    seventh_closed_G: [
      "You rested here last time. I moved the chair.",
      "Breathe later. I had to.",
      "No. You came back up far too healthy.",
      "I let you breathe here once. Once."
    ],
    seventh_closed_F: [
      "That leg has been practicing.",
      "Not the knee. I've nailed it down.",
      "Both feet on the floor this time.",
      "I fell for you once already."
    ],
    // The last choice. S: end it. G: lower the blade. F: take the mask.
    seventh_end_S: [
      "I saw it coming. I stood still.",
      "That was clean. Thank you.",
      "Stay until it's dark. Then go.",
      "Good. I'd have made a speech."
    ],
    seventh_end_G: [
      "I don't know this one.",
      "Then who wins?",
      "What do I do with my hands?",
      "Put it up before I ask you why."
    ],
    seventh_end_F: [
      "It pinches on the left. You'll see.",
      "Stand where I stood.",
      "Keep it on. I'll know you.",
      "It's cold on the stairs. I'll hurry."
    ],
    // The player dies in movement 1..7 (movement id, not position).
    seventh_death_1: [
      "You died on the good carpet.",
      "And I'd only just taken off my gloves.",
      "There were three more of me upstairs.",
      "Leave the sword. You'll want it back."
    ],
    seventh_death_2: [
      "No, get up! It was going so well!",
      "You were so close to good!",
      "The rain will have you gone by morning.",
      "Already? I had three more for you!"
    ],
    seventh_death_3: [
      "The screen's dark. That's you, in it.",
      "Don't tap yet. Sit with me.",
      "You can close me. Go on. Try.",
      "I'm keeping your place. And your hand."
    ],
    seventh_death_4: [
      "I didn't mean to.",
      "No. Not here.",
      "I thought you had me.",
      "You'll come back. Won't you."
    ],
    seventh_death_5: [
      "None. That's the number after one.",
      "I'll stop the bell with my hand.",
      "It will ring a while without you.",
      "That was the last of them."
    ],
    seventh_death_6: [
      "That's the show! Mind the body!",
      "I'd like to thank your thumb!",
      "Don't clap! They were good. Clap a little!",
      "Same time tomorrow? I've sold your seat!"
    ],
    seventh_death_7: [
      "Please lie still. It's copying you.",
      "It fell a moment after you did.",
      "The other one is still standing.",
      "I'll see it out. You may stay."
    ],
    seventh_death_8: [
      "Which of us was that? Raise a hand.",
      "It took several of us. Be proud.",
      "Back in line, everyone.",
      "We'll each say we did it."
    ],
    // The false ending. _1: the line he "dies" on, the first time ever; it must not wink.
    seventh_false_1: [
      "There. That was the best one. Goodnight.",
      "Put out the candles when you go.",
      "I'm so tired of winning. Thank you."
    ],
    // ...the first words after he cuts the victory screen in half.
    seventh_false_cut: [
      "You believed a screen.",
      "Sorry. Were you reading that?",
      "You were reaching to tap. I saw.",
      "I lettered that myself. Convincing?",
      "You looked so pleased. I couldn't leave it."
    ],
    // ...and every later time.
    seventh_false_again: [
      "I know you know. I like the music.",
      "Act surprised. For me.",
      "Dying is my best scene. Let me have it.",
      "I got your score wrong. Did you notice?",
      "You didn't even reach for it. Rude."
    ],
    // The other moments that pretend it is over (src/scenes/_false7.js): his first words when each one breaks.
    // The campfire: he took the card you were reaching for.
    seventh_false_fire: [
      "I like that card too.",
      "You sat down. I didn't.",
      "There was never a seventh fire.",
      "Was that one yours?"
    ],
    // The credits: he climbed them, and kicked a name at you.
    seventh_false_roll: [
      "I'm billed first. I checked.",
      "Nobody reads these. I climb them.",
      "Mind your name. It's heavy.",
      "I'm not in this for the credit."
    ],
    // The death screen: your own ashes got up and put his mask on.
    seventh_false_dead: [
      "Get up. That was only a rehearsal.",
      "You looked good dead. Let me show you.",
      "You left that lying around.",
      "Not yet. I'd have felt it."
    ],
    // Duel 1 again: a painted cathedral, and it fell over.
    seventh_false_next: [
      "Mind the scenery.",
      "One, two, skip a few, seven.",
      "Did you miss who I was?",
      "It was only ever painted on."
    ],
    // A photograph in his notebook, and he climbed out of it.
    seventh_false_photo: [
      "I blinked. We'll take another.",
      "That's a bad page to end on.",
      "I don't keep well in frames.",
      "Hold still. No? Good."
    ],
    // The health bars were being put away, and yours was nailed down.
    seventh_false_hud: [
      "Keep it, then. You'll need it.",
      "I was only tidying.",
      "Fine. We'll leave them up."
    ],
    // The game was paused. He was not.
    seventh_false_pause: [
      "You stopped. I didn't.",
      "I don't have one of those.",
      "Finished resting?"
    ],
    // The first time a run uses this law.
    seventh_law_one_truth: [
      "Two lies and a confession. Find it.",
      "One of these stances means it.",
      "I was honest once. It felt awful."
    ],
    seventh_law_no_repeat: [
      "One of each. The order is my business.",
      "No stances tonight. Only what's left.",
      "Three blows and no twins."
    ],
    seventh_law_echo: [
      "The last one, you'll have met.",
      "Two blows. Then one comes back for you.",
      "I repeat myself. Only at the end."
    ],

    // 14 seconds without input.
    idle: [
      "Take your time. I have eternity and a very comfortable cloak.",
      "Thinking? That's new. I'll note the date.",
      "No rush. The candles are only burning down forever.",
      "Still deciding? I decided ages ago. It's sealed. Right there.",
      "I can wait. I'm excellent at it. Centuries of practice.",
      "Whatever you pick, you were always going to pick it.",
      "Dust is settling on you. I'd move, if I were you."
    ],

    // Death / victory screen: wraps one runInsights() stat (vars from R.Text.tauntVars).
    learned_lines: [
      "You {moveLower} {ctxPhrase}. {pct}% of the time, this run.",
      "{ctxPhrase}, you {moveLower}. {pct}%. I found you there.",
      "{ctxPhrase}, you {moveLower} {pct}% of the time. I used that.",
      "{ctxPhrase}, you {moveLower}. {pct}% this run. I waited for it.",
      "I learned this: {ctxPhrase}, you {moveLower}. {pct}%.",
      "You {moveLower} {ctxPhrase}, {pct}%. I wrote it down.",
      "Lesson: {ctxPhrase}, you {moveLower}. {pct}% this time.",
      "Noted this run: you {moveLower} {ctxPhrase}. {pct}%.",
      "You {moveLower} {ctxPhrase}. {pct}%. Into the book.",
      "{pct}% of the time, {ctxPhrase}, you {moveLower}. I counted."
    ],

    // Victory screen.
    victory_summary: [
      "You won. It took {deaths} deaths. I enjoyed every one.",
      "Run {runs}. The one where you finally listened.",
      "{hp} health left. You call that a victory? ...So do I.",
      "Enjoy it. I'm already studying how you did it.",
      "Wins: {wins}. I remember when that number was a joke.",
      "{turns} turns to beat me. I'll want every one of them back."
    ],

    // Credits roll: in-fiction heckles only. The one real credit is R.Text.ui.credit.
    credits_footnotes: [
      "Deaths provided by you. All {deaths} of them.",
      "One duelist was harmed. {deaths} times. I kept count.",
      "Candles lit by me. Every night. Nobody thanks me.",
      "The smile was painted by hand. Mine. It took an age.",
      "Your habits appear courtesy of you.",
      "Ash supplied by everything that came before.",
      "{runs} runs. I was there for all of them.",
      "Bell rung by no one. It rings anyway.",
      "I remain, as ever, your Rival.",
      "You may go now. You won't."
    ]
  };

  // The old names (by act) of the movement entry lines: the same arrays.
  taunts.seventh_p2 = taunts.seventh_m2;
  taunts.seventh_p3 = taunts.seventh_m3;
  taunts.seventh_p4 = taunts.seventh_m4;

  // The scripted first duel (DESIGN.md section 17), keyed by beat.
  var tutorial = {
    intro: "Ah. A new one. Lovely. Let me teach you how to lose.",
    t1_tell: "This is my Strike stance. Guard beats Strike. Go on.",
    t1_result: "Good. A trained crow could do it, but good.",
    t2_tell: "Now I Guard. A Feint slips past a Guard. Try it.",
    t2_result: "My guard is broken. No Guard for me next turn. See?",
    t3_tell: "Strike again. You know what beats it.",
    t3_guard: "Lesson three: I lie. A Strike would have cut that Feint down.",
    t3_strike: "...You didn't trust me. Good. Strike beats Feint. Remember it.",
    t3_feint: "A clash. Tension builds. The next hit lands harder.",
    t4_lie: "Also: I lie. Often.",
    first_clash: "Same move, no blood. That is a clash. Tension builds.",
    first_tension: "See the pips? Each one adds to the next hit. Three is the limit.",
    first_lie: "My stance said one thing. I did another. Get used to it.",
    bonfire_first: "I choose first. You may watch.",
    bonfire_cards: "Pick one. Choose badly; I enjoy that."
  };

  // The same lines as a plain category, in beat order (the scene uses R.Text.tutorial).
  taunts.first_run_tutorial = Object.keys(tutorial).map(function (k) { return tutorial[k]; });

  // ------------------------------------------------------------------ helpers

  function moveName(m) {
    if (typeof m !== 'string') return '';
    if (MOVE_NAME[m]) return MOVE_NAME[m];
    var k = m.charAt(0).toUpperCase();
    return (MOVE_NAME[k] && MOVE_NAME[k].toLowerCase() === m.toLowerCase()) ? MOVE_NAME[k] : '';
  }

  function lookup(vars, key) {
    var v = vars[key];
    if ((v === undefined || v === null) && key === 'moveLower') {
      // Derive the verb form from {move} when the caller only passed the move.
      var mv = lookup(vars, 'move');
      return mv === undefined ? undefined : mv.toLowerCase();
    }
    if (v === undefined || v === null) return undefined;
    if (typeof v === 'number') return isFinite(v) ? String(Math.round(v)) : undefined;
    if (typeof v !== 'string') return undefined;
    if (v === '') return undefined;
    if (MOVE_KEYS[key] && MOVE_NAME[v]) return MOVE_NAME[v];
    return v;
  }

  // Replace {name} with vars[name]. Null if any referenced variable is missing.
  // The first letter of the result is capitalised (a line may start with {ctxPhrase}).
  function fill(template, vars) {
    if (typeof template !== 'string') return null;
    vars = (vars && typeof vars === 'object') ? vars : {};
    var missing = false;
    var out = template.replace(/\{(\w+)\}/g, function (all, key) {
      var v = lookup(vars, key);
      if (v === undefined) { missing = true; return ''; }
      return v;
    });
    if (missing) return null;
    var c = out.charAt(0);
    if (c >= 'a' && c <= 'z') out = c.toUpperCase() + out.slice(1);
    return out;
  }

  // Fallback generator for when the caller passes no rng (never Math.random).
  var lcgState = 0x2545f491;
  var LCG = {
    next: function () {
      lcgState = (Math.imul(lcgState, 1664525) + 1013904223) >>> 0;
      return lcgState / 4294967296;
    }
  };

  // Shuffle bags: session-only, one per category. A line cannot recur until its bag is spent.
  var bags = {};

  function freshOrder(n, rng) {
    var order = [], i, j, t;
    for (i = 0; i < n; i++) order.push(i);
    for (i = n - 1; i > 0; i--) {
      j = Math.floor(rng.next() * (i + 1));
      if (!(j >= 0 && j <= i)) j = i;          // a misbehaving rng must not break the bag
      t = order[i]; order[i] = order[j]; order[j] = t;
    }
    return order;
  }

  function draw(list, bag, vars, skip) {
    for (var i = 0; i < bag.order.length; i++) {
      var idx = bag.order[i];
      if (idx === skip) continue;
      var s = fill(list[idx], vars);
      if (s !== null) {
        bag.order.splice(i, 1);
        bag.last = idx;
        return s;
      }
    }
    return null;
  }

  // Pick a line of `category` whose variables are all present in `vars`.
  // Null if the category does not exist or no line can be filled.
  function taunt(category, vars, rng) {
    var list = T.taunts ? T.taunts[category] : null;
    if (!Array.isArray(list) || list.length === 0) return null;
    var r = (rng && typeof rng.next === 'function') ? rng : LCG;
    var bag = bags[category];
    if (!bag || bag.list !== list) bag = bags[category] = { list: list, order: freshOrder(list.length, r), last: -1 };

    var s = draw(list, bag, vars, -1);
    if (s !== null) return s;
    // Nothing usable is left in the bag: refill it, and avoid an immediate repeat if we can.
    bag.order = freshOrder(list.length, r);
    s = draw(list, bag, vars, bag.last);
    if (s !== null) return s;
    return draw(list, bag, vars, -1);
  }

  // ------------------------------------------------------------------ exports

  T.taunts = Object.assign({}, T.taunts || {}, taunts);
  T.tutorial = Object.assign({}, T.tutorial || {}, tutorial);
  T.move = moveName;
  T.fill = fill;
  T.taunt = taunt;
  T.resetTaunts = function () { bags = {}; };   // forget every shuffle bag (tests, save reset)

})(globalThis.RIVAL = globalThis.RIVAL || {});
