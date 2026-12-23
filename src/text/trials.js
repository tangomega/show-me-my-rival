// SHOW ME MY RIVAL — what the Rival says in the six rooms (ROOMS.md). Categories: room_<id>_<when>.
//   intro   as the fight begins        turn    at the turning point
//   beat    when the room's own rule has just hurt you
//   open    moon: it dies under an open eye, but no pattern was broken
//   sig     as it dies the signature way         plain   as it dies any other way
(function (R) {
  'use strict';

  var ROOMS = {
    nave: {
      intro: [
        'They carried me in through those doors. Nobody has carried me out.',
        'Forty paces of stone. You may have them one at a time.',
        'Come in. Mind the pews. The last one fell just there.',
        'You are standing where they stood to pray. It did them no good either.',
        'Three good strikes and you will have me at the doors. They all count to two.'
      ],
      turn: ['Who opened the doors? Who opened the DOORS?', 'Cold air. I had forgotten it.', 'Not outside. You do not want me outside.'],
      beat: ['Back you go.', 'That was my floor. It still is.', 'One step forward for you. One step is all it was.', 'You lean when you are winning.', 'You should have stopped at two.', 'All that ground. You only had to keep it.'],
      sig: ['Oh. There is a sky.', 'So that is what is past the doors. I will see you in the next room.', 'You did not beat me. You only put me out.', 'It is snowing out here. Did you know?'],
      plain: ['Leave me by the third pillar. I liked it there.', 'The doors were right behind me. You did not even need them.', 'All that floor, and you chose blood.']
    },
    vespers: {
      intro: [
        'Do you hear how it holds its breath? It is counting too.',
        'The bell gives no warning. It gives a number.',
        'Up here one mistake is quiet. Three are a melody.',
        'They rang this for the dead. Then the dead asked them to stop.',
        'Three strokes. Three answers. You will not have time to think between them.'
      ],
      turn: ['It has lost count. Now it only rings.', 'Again. Again. It wants an ending.', 'You feel it in your teeth now. So do I.'],
      beat: ['One, two, three. You came in late.', 'You had the notes. In the wrong order.', 'The bell liked my version better.', 'I wrote that one while you were climbing.'],
      sig: ['On the beat. Oh, that was well played.', 'You let the bell do it. Clever. Cruel.', 'Let it ring. Let it ring until I am out of it.'],
      plain: ['In the silence. Nobody will even look up.', 'You killed me between the strokes. How rude.', 'It was about to ring. You heard it too.']
    },
    leak: {
      intro: [
        'One of us is lying. I have not told it which.',
        'The water came up in the night. Something in it learned to stand.',
        'Look at me. Now look at my feet. Choose who you believe.',
        'You have a reflection too. Yours has been very quiet.',
        'Mind the surface. It holds what you did last.'
      ],
      turn: ['Which way were you standing?', 'There. Now you are the reflection.', 'Up is only a habit.'],
      beat: ['You believed the wrong one of me.', 'The water did tell you. You were watching my hands.', 'We had a bet, the water and I.', 'It lied for me. It has never done that for you.'],
      sig: ['It went down first. Did you see? It went first.', 'You held your breath longer than I did.', 'Deep enough now. Leave the water where it is.'],
      plain: ['Ankle deep. I drowned ankle deep.', 'My reflection is still standing. Do not turn your back on it.', 'You never let it rise. Afraid of what was in it?']
    },
    draught: {
      intro: [
        'The wall fell in the winter. I never learned to miss it.',
        'Whoever hit last has the wind. It is a simple creature.',
        'Lean when it leans. That is what the candles learned.',
        'It grows while you wait. So does what you want to do with it.',
        'It is a long way down. I have counted. Twice.'
      ],
      turn: ['There goes the rest of the wall.', 'It is not blowing any more. It is breathing.', 'It grows faster now. Hold on to something.'],
      beat: ['That was not me. That was the weather.', 'You were leaning the wrong way.', 'You saved all that up for me? How kind.', 'You let it grow. What did you expect?'],
      sig: ['It has me. It has', 'Let go, it says. How reasonable.', 'You waited until it was big enough. Good. Goodb'],
      plain: ['Not a breath of wind. What a small way to go.', 'And now it is calm. Now.', 'Close the shutters when you leave. If you find any.']
    },
    wake: {
      intro: [
        'We are gathered for someone who always did the same thing.',
        'Three of you came this far. I kept what they did with their hands.',
        'Do not wake them roughly. You were not a morning person either.',
        'Each of them had one habit. It was enough.',
        'Sit where you like. That row is yours.'
      ],
      turn: ['This one died most recently. You may remember it.', 'The last one is very fresh. It is still doing what you do.', 'It is not copying you. It is remembering you.'],
      beat: ['It broke its habit for you. What an honour.', 'You were sure of it. So was it, once.', 'They can surprise you. You could, too, before.', 'It told you what it would do. It did not promise.'],
      sig: ['There. You know that one by heart.', 'You saw it coming. They never did.', 'Rest now. You always did that. Rest.'],
      plain: ['You could have listened to it. You just hit it.', 'It wanted to be known. Only that.', 'Blow the candles out. There is a row still empty.']
    },
    moon: {
      intro: [
        'It opened its first eye the night you arrived.',
        'Do a thing twice up here and something leans closer.',
        'While its eyes are shut I still have to stand somehow. Once they open, I do not.',
        'It loves a pattern. Feed it one. Then see what you can take back.',
        'Everyone buried here was very reliable.'
      ],
      turn: ['It has stopped blinking.', 'Now it is only looking at you.', 'That one will not close again. I am sorry. I am not.'],
      beat: ['It bet on you. It won.', 'Again? Oh, it hoped you would do that again.', 'You fed it and forgot to stop.', 'That is what a favourite move costs.'],
      sig: ['It was so sure of you. We both were.', 'You taught it to trust you. And then that.', 'All its eyes at once. I have never seen it flinch.'],
      plain: ['Without once letting it see you. Shy.', 'It was hardly even watching.', 'Then you do not know what it would have paid.'],
      open: ['It was watching. It saw you do it.', 'You did it to its face. No trick at all.', 'It had its eye open and its bet down, and you did not care.']
    }
  };

  // The fourth beat of the scripted first fight: the room's own lesson (duel.js).
  var LESSON = { t4_tell: 'Go on, Strike. Strikes in a row drive me to those doors.', t4_result: 'Further each time. Guard or Feint keeps the ground. Losing does not.' };

  var T = R.Text = R.Text || {}, id, k;
  T.tutorial = T.tutorial || {};
  for (k in LESSON) T.tutorial[k] = LESSON[k];
  T.taunts = T.taunts || {};
  for (id in ROOMS) for (k in ROOMS[id]) T.taunts['room_' + id + '_' + k] = ROOMS[id][k];

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
