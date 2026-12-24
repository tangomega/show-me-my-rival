// SHOW ME MY RIVAL - words for what you took (R.Text.things7). One order each: what it does, never how.
(function (R) {
  'use strict';
  var T = R.Text = R.Text || {};
  var NAME = { door: 'THE DOOR', bell: 'THE BELL', reflection: 'THE GLASS', wind: 'THE WIND', ghost: 'THE GHOST', eye: 'THE EYE', coal: 'THE COAL', cup: 'THE CUP', curtain: 'THE CURTAIN' };
  T.things7 = {
    name: NAME,
    line: {
      door: 'YOU STAND FIRM AGAIN', bell: 'NEXT HIT +4 FOR EITHER', reflection: 'SHOWS ITS REAL MOVE', wind: 'STRAINS ITS POSTURE BY 4', ghost: 'TAKES THE NEXT HIT',
      eye: 'IS THE STANCE A LIE?', coal: 'YOUR NEXT HIT +3', cup: 'HEALS THE LAST HIT, UP TO 5', curtain: 'UNDOES THE LAST TURN'
    },
    has: 'IT HAS ', theirs: { door: 'IT CAN STAND FIRM AGAIN', bell: 'NEXT HIT +4 FOR EITHER', reflection: 'IT CAN HIDE ITS STANCE', wind: 'STRAINS YOUR POSTURE BY 4', ghost: 'TAKES YOUR NEXT HIT', eye: 'IT CAN HIDE ITS STANCE', coal: 'ITS NEXT HIT +3', cup: 'HEALS THE LAST HIT, UP TO 5', curtain: 'IT CAN UNDO A HIT OF 5 OR MORE' },
    tap: 'TAP AGAIN TO USE IT ONCE', not: 'NOT NOW',
    // it has been used: by you, by it
    used: function (o) {
      return { door: 'YOU STAND FIRM', bell: 'NEXT HIT +4', reflection: 'ITS REAL MOVE', wind: 'ITS POSTURE STRAINS', ghost: 'IT STANDS BEFORE YOU', eye: 'IT CANNOT HIDE', coal: 'YOUR NEXT HIT +3', cup: '+' + o.n, curtain: 'IT NEVER HAPPENED' }[o.id];
    },
    its: function (o) {
      return { door: 'THE DOOR: IT STANDS FIRM', bell: 'ITS BELL: NEXT HIT +4', reflection: 'ITS GLASS: NO STANCE', wind: 'ITS WIND STRAINS YOU', ghost: 'ITS GHOST TAKES A HIT', eye: 'ITS EYE SHUTS: NO STANCE', coal: 'ITS COAL: ITS HIT +3', cup: 'ITS CUP: HEALS ' + o.n, curtain: 'IT NEVER HAPPENED' }[o.id];
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
