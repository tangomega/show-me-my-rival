// SHOW ME MY RIVAL 2.0 - the liar's own two sounds.
//   R.Audio.glass(true|false)  one thin glass tone that holds while one of his blows is wrapped. It sounds the same
//                              whether that blow is the false one or not. Off: it fades in a quarter second.
//   R.Audio.gunshot()          one dry crack: no echo, no tail.
// Both do nothing without an audio context.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit, tone = null;
  if (!A) return;
  function bus() { try { var c = K && K.ctx && K.ctx(), g = K && K.graph && K.graph(); return c && g ? { c: c, out: g.sfx } : null; } catch (e) { return null; } }
  A.glass = function (on) {
    var b = bus(), t;
    if (!b) return;
    t = b.c.currentTime;
    if (on && !tone) {
      var g = b.c.createGain(), o1 = b.c.createOscillator(), o2 = b.c.createOscillator(), g2 = b.c.createGain(), lfo = b.c.createOscillator(), lg = b.c.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 1.2); g.connect(b.out);
      o1.type = 'sine'; o1.frequency.value = 2093; o1.connect(g);                       // a high C, as from a wet finger on a glass
      o2.type = 'sine'; o2.frequency.value = 2093 * 2.76; g2.gain.value = 0.18; o2.connect(g2); g2.connect(g);   // the glass's own overtone
      lfo.frequency.value = 5.3; lg.gain.value = 3; lfo.connect(lg); lg.connect(o1.frequency);                    // it trembles a little
      o1.start(t); o2.start(t); lfo.start(t);
      tone = { g: g, o: [o1, o2, lfo] };
    } else if (!on && tone) {
      var x = tone; tone = null;
      try { x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(x.g.gain.value, t); x.g.gain.linearRampToValueAtTime(0, t + 0.25); x.o.forEach(function (o) { o.stop(t + 0.3); }); } catch (e) { /* silent */ }
    }
  };
  A.gunshot = function () {
    var b = bus(), t, n, buf, d, i, s, g, hp, o, og;
    if (!b) return;
    t = b.c.currentTime; n = Math.floor(b.c.sampleRate * 0.09); buf = b.c.createBuffer(1, n, b.c.sampleRate); d = buf.getChannelData(0);
    for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);                                // a burst of noise, gone in a tenth of a second
    s = b.c.createBufferSource(); s.buffer = buf; hp = b.c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    g = b.c.createGain(); g.gain.value = 1.1; s.connect(hp); hp.connect(g); g.connect(b.out); s.start(t);
    o = b.c.createOscillator(); og = b.c.createGain(); o.type = 'square'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.05);   // the thump under it
    og.gain.setValueAtTime(0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(og); og.connect(b.out); o.start(t); o.stop(t + 0.08);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
