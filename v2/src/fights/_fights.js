// SHOW ME MY RIVAL 2.0 - R.Fights: the list of fights the fight scene can play. See v2/INTERFACES.md.
(function (R) {
  'use strict';
  var all = {};
  R.Fights = {
    add: function (def) { all[def.id] = def; return def; },
    get: function (id) { return all[id] || null; },
    all: all
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
