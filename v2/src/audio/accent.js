// SHOW ME MY RIVAL 2.0 - R.Audio.accent(): how many seconds until the music's next strong beat, so that a hit can land on it.
// Each piece of music keeps its own clock in R.Audio._accents[cue](audio time, tight) -> audio time. tight: the next step of its grid instead of the next strong beat.
// 0 when no music plays, the music has no beat (the Cruel), or the next beat is further off than `most` seconds (default 0.6): a blow must not wait for a slow bar.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit, music, name = null;
  if (!K || !K.ctx) return;
  music = A.music;
  A.music = function (n, fade) { name = n || null; music(n, fade); };
  A.accent = function (most, tight) {
    var c = K.ctx(), f = name && A._accents && A._accents[name], now, t, d;
    if (!c || !f) return 0;
    now = c.currentTime; most = most === undefined ? 0.6 : most;
    t = f(now, false); d = t - now;
    if (tight || !(d <= most)) { t = f(now, true); d = t - now; }
    return d >= 0 && d <= most ? d : 0;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
