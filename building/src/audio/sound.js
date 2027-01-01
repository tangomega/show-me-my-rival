// Sound. The Building holds one low note and never a tune. The only tune is his, and it comes from the door he bets on.
// In a meeting there is no music at all: feet, breath of air, and blows.
(function (B) {
  'use strict';
  var AC = null, master, drone, tune, S = B.Sound = {};
  var NOTES = [0, 3, 7, 8, 7, 3, 2, 0, -2, 0, 3, 2];
  S.on = function () {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    var lim = AC.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 12; lim.connect(AC.destination);
    master = AC.createGain(); master.gain.value = 0.8; master.connect(lim);
    drone = { g: AC.createGain(), o: [] }; drone.g.gain.value = 0; drone.g.connect(master);
    [80, 240, 400, 560, 720, 40].forEach(function (f, i) { var o = AC.createOscillator(), gg = AC.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; gg.gain.value = 0; o.connect(gg); gg.connect(drone.g); o.start(); drone.o.push(gg); });
    tune = { g: AC.createGain(), pan: AC.createStereoPanner ? AC.createStereoPanner() : null, next: 0, i: 0 }; tune.g.gain.value = 0;
    if (tune.pan) { tune.g.connect(tune.pan); tune.pan.connect(master); } else tune.g.connect(master);
    if (S.lastPlace) S.place.apply(S, S.lastPlace);
  };
  // The one note: overtones are added going up, a note an octave lower going down. Outside and on the roof it is silent.
  S.place = function (y, silent) {
    S.lastPlace = [y, silent]; if (!AC) return; var t = AC.currentTime;
    drone.g.gain.setTargetAtTime(silent ? 0 : 0.5, t, 0.6);
    drone.o.forEach(function (gg, i) { var v = i === 0 ? (y <= -2 ? 0.05 : 0.22) : i === 5 ? (y < 0 ? 0.3 : 0) : (y >= i ? 0.06 / i : 0); gg.gain.setTargetAtTime(v, t, 0.5); });
  };
  S.hush = function (tc) { if (AC) tune.g.gain.setTargetAtTime(0, AC.currentTime, tc || 0.25); };
  // His tune: louder the surer he is and the nearer you are to his door, and it comes from that side.
  S.tune = function (sure, dx) {
    if (!AC) return; var t = AC.currentTime, vol = Math.min(1, sure * 1.5) * (0.25 + 0.75 / (1 + Math.abs(dx) / 420));
    tune.g.gain.setTargetAtTime(0.2 * vol, t, 0.25); if (tune.pan) tune.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, dx / 500)), t, 0.2);
    if (t < tune.next) return;
    var n = NOTES[tune.i++ % NOTES.length], o = AC.createOscillator(), gg = AC.createGain();
    o.type = 'triangle'; o.frequency.value = 226 * Math.pow(2, n / 12); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.9, t + 0.08); gg.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
    o.connect(gg); gg.connect(tune.g); o.start(t); o.stop(t + 1.6); tune.next = t + (tune.i % 4 === 0 ? 1.5 : 0.72);
  };
  function noise(dur, freq, vol, type, at) {
    var n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0), i;
    for (i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), gg = AC.createGain(); s.buffer = b; f.type = type || 'lowpass'; f.frequency.value = freq; gg.gain.value = vol; s.connect(f); f.connect(gg); gg.connect(master); s.start(AC.currentTime + (at || 0));
  }
  function thump(f, vol, dur, at) {
    var o = AC.createOscillator(), gg = AC.createGain(), t = AC.currentTime + (at || 0); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f / 3, t + dur);
    gg.gain.setValueAtTime(vol, t); gg.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(gg); gg.connect(master); o.start(t); o.stop(t + dur);
  }
  // A blow that lands: the crack of it, the weight of it, and for a heavy one the floor.
  S.hit = function (n) { if (!AC) return; noise(0.05, 3200, 0.5, 'highpass'); thump(130, 1, 0.26); noise(0.18 + 0.05 * n, 700 + 260 * n, 0.9); thump(62, 0.7 + 0.1 * n, 0.4); if (n >= 3) { thump(44, 1, 0.7, 0.03); noise(0.4, 240, 0.6, 'lowpass', 0.05); } };
  S.clash = function () { if (!AC) return; noise(0.1, 2400, 0.7, 'bandpass'); thump(200, 0.5, 0.1); thump(90, 0.6, 0.2); };
  S.foot = function () { if (!AC) return; thump(70, 0.55, 0.14); noise(0.05, 500, 0.25); };
  S.swing = function () { if (!AC) return; noise(0.16, 900, 0.22, 'bandpass'); };
  S.stop = function () { if (!AC) return; thump(60, 0.6, 0.7); };
  S.body = function () { if (!AC) return; thump(52, 1, 0.5); noise(0.3, 320, 0.7); };
  S.fall = function (d) {
    if (!AC) return; var n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0), i;
    for (i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) * 0.6;
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), gg = AC.createGain(), t = AC.currentTime; s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1400, t + d * 0.8);
    gg.gain.value = 0.5; s.connect(f); f.connect(gg); gg.connect(master); s.start(); thump(50, 1, 0.7, d - 0.08); noise(0.3, 400, 0.7, 'lowpass', d - 0.08);
  };
})(window.B = window.B || {});
