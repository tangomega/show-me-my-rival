// SHOW ME MY RIVAL - Rival Arena SDK registry (pure; zero DOM / clock / randomness).
// Every selectable rival registers its pure rules via R.Rivals.register(def) (src/rivals/<id>/rules.js)
// and its optional visual/audio/HUD layer via R.Rivals.present(id, ui) (src/rivals/<id>/present.js).
(function (R) {
  'use strict';

  var list = [];
  var byId = Object.create(null);
  var pres = Object.create(null);

  var CLASSIC = {
    id: 'classic',
    name: 'ORIGINAL',
    tagline: null,
    accent: 18,
    brainKey: 'brain',
    metaKey: null,
    isClassic: true
  };
  list.push(CLASSIC);
  byId.classic = CLASSIC;

  function register(def) {
    if (!def || !def.id || def.id === 'classic') return def;
    var id = String(def.id), k, i;
    if (byId[id]) {
      for (k in def) if (Object.prototype.hasOwnProperty.call(def, k)) byId[id][k] = def[k];
      return byId[id];
    }
    def.id = id;
    def.name = String(def.name || id.toUpperCase());
    def.brainKey = def.brainKey || (id + 'Brain');
    def.metaKey = def.metaKey || id;
    def.accent = def.accent || 31;
    def.isClassic = false;
    list.push(def);
    byId[id] = def;
    if (def.boons && R.Boons && typeof R.Boons.register === 'function') {
      for (i = 0; i < def.boons.length; i++) R.Boons.register(def.boons[i], id);
    }
    if (def.unlocks && R.Run && typeof R.Run.registerUnlocks === 'function') {
      R.Run.registerUnlocks(id, def.unlocks);
    }
    return def;
  }

  function present(id, ui) {
    if (!id || !ui) return ui;
    var cur = pres[id] || (pres[id] = {}), k;
    for (k in ui) if (Object.prototype.hasOwnProperty.call(ui, k)) cur[k] = ui[k];
    return cur;
  }

  function get(id) { return (id && byId[id]) || CLASSIC; }
  function getPres(id) { return (id && pres[id]) || null; }
  function ids() {
    var out = [], i;
    for (i = 0; i < list.length; i++) out.push(list[i].id);
    return out;
  }
  function ofRun(run) { return get(run && run.rival); }
  function isClassic(runOrId) {
    var id = typeof runOrId === 'string' ? runOrId : (runOrId && runOrId.rival);
    return !id || id === 'classic' || !byId[id];
  }
  function indexOf(id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return 0;
  }
  function nextId(curId, dir) {
    var n = list.length;
    if (n <= 1) return CLASSIC.id;
    var i = indexOf(curId);
    return list[((i + (dir < 0 ? -1 : 1)) % n + n) % n].id;
  }

  R.Rivals = {
    list: list,
    byId: byId,
    pres: pres,
    register: register,
    present: present,
    get: get,
    getPres: getPres,
    ids: ids,
    ofRun: ofRun,
    isClassic: isClassic,
    indexOf: indexOf,
    nextId: nextId
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
