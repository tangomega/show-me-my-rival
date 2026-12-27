// SHOW ME MY RIVAL - words for the pages (R.Text.pages, DOSSIER.md): what the Rival wrote about you, in the hand your endings
// have given it. Loaded after trials.js. Every entry says the habit itself in plain words: when, and which move ({m}).
(function (R) {
  'use strict';

  var T = R.Text = R.Text || {}, NAME = { S: 'Strike', G: 'Guard', F: 'Feint' };

  // By trigger (R.Pages.IDS). For N, nobody in particular; S, an autopsy; G, letters; F, entries that take themselves back.
  var LINES = {
    N: {
      open: ['First turn: {m}. You decided on the stairs.', 'You open with {m}. Every door, the same hello.', 'It begins with {m}. It began so last time.'],
      hurt: ['Hurt it, and it will {m}. I tested this.', 'After a wound: {m}. Pain has one idea.', 'I cut you. You {m}. We could set a clock by it.'],
      hit: ['You land one, then you {m}. Pleased with yourself.', 'After a good hit: {m}. Success makes you simple.', 'You hit me and {m}. You never wait to see.'],
      tie: ['We clash, and then you {m}. You hate a draw.', 'After a clash: {m}. The noise decides for you.', 'Blades meet. You {m}. I had time to write it down.'],
      S: ['After a Strike comes a {m}. Hum it with me.', 'You Strike, then {m}. Two steps, one dance.'],
      G: ['After a Guard comes a {m}. You cannot sit still.', 'You Guard, then {m}. I counted the breaths.'],
      F: ['After a Feint comes a {m}. The trick ends there.', 'You Feint, then {m}. The second one is honest.']
    },
    S: {
      open: ['Found at the scene: one {m}, on the first turn.', 'Cause of death begins with {m}. It always opens so.'],
      hurt: ['When cut, the body will {m}. A reflex. Not a thought.', 'Wounded, the subject does {m}. Repeats until cold.'],
      hit: ['After it draws blood the subject will {m}. Excited.', 'One hit in, it does {m}. It has smelled something.'],
      tie: ['After a clash the hand does {m}. The nerve is short.', 'Blades meet; the arm does {m}. No sign of a brain.'],
      S: ['Strike, then {m}. The muscle remembers. Only that.', 'After a Strike the wrist turns to {m}.'],
      G: ['Guard, then {m}. The ribs open first.', 'After a Guard the weight shifts: {m}.'],
      F: ['Feint, then {m}. The second cut is the real one.', 'After a Feint the shoulder drops: {m}.']
    },
    G: {
      open: ['You always greet me with a {m}. I look forward to it.', 'Dear you: another first turn, another {m}.'],
      hurt: ['When I hurt you, you {m}. I am sorry. I still wrote it.', 'You {m} when it hurts. I would, too.'],
      hit: ['You hit me, then you {m}, as if to say sorry.', 'After you hurt me you {m}. I noticed. Thank you?'],
      tie: ['When we clash you {m} next. I think you are shy.', 'We think alike, and then you {m}.'],
      S: ['After a Strike you {m}. You never mean the first one.', 'You Strike, then {m}. I kept both.'],
      G: ['After a Guard you {m}. You were being careful.', 'You Guard, then {m}. I wait for it now.'],
      F: ['After a Feint you {m}. You are a poor liar. Stay so.', 'You Feint, then {m}. I pretend not to know.']
    },
    F: {
      open: ['First turn: {m}. I made that up. I did not.', 'You never open with {m}. (You always do.)'],
      hurt: ['Hurt, you {m}. This page is about somebody else.', 'I would never tell you that you {m} when hurt.'],
      hit: ['After a hit you {m}. Forget you read this.', 'You {m} after a hit. Or I do. One of us.'],
      tie: ['After a clash you {m}. Trust me. Do not trust me.', 'We clash, you {m}. That is not my handwriting.'],
      S: ['Strike, then {m}. The rest of the page is lies.', 'After a Strike: {m}. I swear on your face.'],
      G: ['Guard, then {m}. I saw it through your eyes.', 'After a Guard: {m}. You told me so yourself.'],
      F: ['Feint, then {m}. You learned it from me.', 'After a Feint: {m}. We are so alike.']
    }
  };

  T.pages = {
    LINES: LINES,
    // the trigger: on a card (two short lines), and in the fight (one)
    card: { open: ['FIRST', 'TURN'], hurt: ['WHEN', 'HURT'], hit: ['AFTER', 'YOUR HIT'], tie: ['AFTER', 'A CLASH'], S: ['AFTER', 'STRIKE'], G: ['AFTER', 'GUARD'], F: ['AFTER', 'FEINT'] },
    when: { open: 'FIRST TURN', hurt: 'WHEN HURT', hit: 'AFTER YOUR HIT', tie: 'AFTER A CLASH', S: 'AFTER STRIKE', G: 'AFTER GUARD', F: 'AFTER FEINT' },
    odds: ['', '1 TIME IN 3', '1 TIME IN 2', 'EVERY TIME'],
    ask: 'BURN ONE PAGE', hint: ['It keeps the others and plays', 'against them in the next fights.'], burn: 'BURN IT',
    writes: 'IT WRITES SOMETHING DOWN',
    seen: function (p) { return p.from ? 'SEEN ' + p.seen + ' OF ' + p.of + (p.of === 1 ? ' TIME' : ' TIMES') : 'KEPT FROM YOUR LAST RUN'; },
    kept: function (a, ink) { return 'IF KEPT, IT ' + a + 'S ' + T.pages.odds[ink]; },
    // in the fight
    so: function (a, ink) { return ink > 2 ? 'SO IT WILL ' + a + '. EVERY TIME' : 'SO IT MAY ' + a + ': ' + T.pages.odds[ink]; },
    lie: function (n) { return 'A LIE +' + n; },
    believed: 'IT BELIEVED THAT +', knew: 'IT WAS WRITTEN +',
    out: { fed: 'IT WRITES MORE', full: 'IT IS SURE OF THIS', doubt: 'IT DOUBTS THIS', wrong: 'CROSSED OUT', lie: 'YOU LIED TO IT' },
    first: ['A PAGE IS OPEN', function (when, m, a, b, n) { return 'It wrote: ' + when.toLowerCase() + ', you ' + m + '. So it may ' + a + '. Beat that with ' + b + ' and you hit for ' + n + ' more. Each time you do as written, the ink grows.'; }],
    said: {
      lie: ['That is not what I wrote. That is NOT what I wrote.', 'You let me write that. You held the pen.', 'I checked it twice. You let me check it twice.', 'A whole page. You lied for a whole page.'],
      burnt: ['I know most of it by heart. Most of it.', 'That one took me three candles.', 'Burn it. I have your other habits.', 'Fine. The ink was bad.']
    },
    // the dossier
    tabs: ['YOU', 'HABITS', 'IT', 'MAP', 'PAST'],
    title: { N: 'ON THE SUBJECT OF YOU', S: 'FINDINGS, PREMATURE', G: 'DEAR YOU', F: 'NOTHING BUT THE TRUTH' },
    under: { N: 'A sketch. It would not hold still.', S: 'Opened from left to right. Nothing unusual inside.', G: 'I drew you from memory. You looked kinder.', F: 'A portrait of me. Notice the likeness.' },
    live: 'PAGES IT HAS ON YOU', none: 'None now. It fills one in as you fight, and lays them out at the fire.', liveHint: 'It plays against these. Beat its answer: you hit harder by the ink.',
    gone: 'PAGES IT LOST', end: { lie: 'YOU LIED', wrong: 'WRONG', burnt: 'BURNT' },
    itTitle: { N: 'WHAT YOU KNOW OF IT', S: 'IT DOES NOT TALK MUCH NOW', G: 'IT ANSWERS WHEN ASKED', F: 'IT SAYS IT IS YOU' }, noRun: 'No run is open. Its body gives nothing away until you fight.',
    signs: 'ITS BODY, THIS RUN', signHow: 'Two of its signs show in a run. One comes only with lies.', signRow: function (l, n) { return !n ? 'NOT SEEN YET' : l + ' OF ' + n + ' WERE LIES'; }, only: 'COULD BE THE ONE', notOnly: 'NOT THE ONE',
    stances: 'LIES IT TOLD YOU', caught: 'YOU CAUGHT', worked: 'YOU FELL FOR', met: 'RIVALS YOU MADE', of: ' OF ',
    mapTitle: 'WHERE YOUR ENDINGS LEAD', mapHow: 'Each finishing blow pulls you one step. After six, you have a place, and fight 7 is made from it.', places: function (n, all) { return n + ' OF ' + all + ' PLACES REACHED'; }, now: 'THIS RUN SO FAR',
    lies: 'LIES IT BELIEVED', liesJab: [[0, 'None. You are welcome to try.'], [4, 'I have marked those pages. In red.'], [14, 'I no longer read this out loud.'], [Infinity, 'I should stop writing. I will not.']],
    burnt: 'PAGES BURNT', burntJab: [[0, 'Nothing burnt. I keep it dry.'], [9, 'You read them first. I saw you.'], [Infinity, 'It is mostly you that keeps us warm.']],
    line: line, name: function (m) { return NAME[m]; }
  };

  // One entry in its own hand. lean: 'S', 'G', 'F' or null (R.Karma.mood); the same page always reads the same.
  function line(p, lean) {
    var set = (LINES[lean] || LINES.N)[p.t] || LINES.N.open;
    return set[(p.from * 3 + p.m.charCodeAt(0)) % set.length].replace(/\{m\}/g, NAME[p.m]);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
