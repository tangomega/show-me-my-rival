// The record lasts between visits. It lives in the browser and nowhere else.
(function (B) {
  'use strict';
  var KEY = 'smr.building.v1';
  B.Save = {
    load: function (rec) { try { return rec.load(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return false; } },
    store: function (rec) { try { localStorage.setItem(KEY, JSON.stringify(rec.dump())); } catch (e) {} },
    forget: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
})(window.B = window.B || {});
