// SHOW ME MY RIVAL 2.0 - R.Bus: plain events between modules (pure). The recorder, the book and karma listen here.
// Events the fight scene and the run send (payloads are plain JSON; see v2/INTERFACES.md):
//   'run.start' 'fight.start' 'exchange' 'fight.end' 'fire' 'run.end'
(function (R) {
  'use strict';
  var L = {};
  R.Bus = {
    on: function (name, fn) { (L[name] = L[name] || []).push(fn); return fn; },
    off: function (name, fn) { var a = L[name]; if (!a) return; var i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); },
    emit: function (name, data) { var a = L[name]; if (!a) return; for (var i = 0; i < a.length; i++) { try { a[i](data); } catch (e) { if (R.Bus.onError) R.Bus.onError(e, name); } } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
