/* state.js: remembers answers in localStorage so a refresh does not wipe them.
   Wrapped in try/catch: some browsers block storage for files opened from disk. */
(function (S) {
  "use strict";
  var KEY = "sbw:v1";
  var mem = {};
  var ok = true;
  try {
    var raw = window.localStorage.getItem(KEY);
    if (raw) mem = JSON.parse(raw) || {};
  } catch (e) { ok = false; }

  function save() {
    if (!ok) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { ok = false; }
  }

  S.state = {
    get: function (k, dflt) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : dflt; },
    set: function (k, v) { mem[k] = v; save(); },
    del: function (k) { delete mem[k]; save(); },
    clearPrefix: function (p) {
      Object.keys(mem).forEach(function (k) { if (k.indexOf(p) === 0) delete mem[k]; });
      save();
    }
  };
})(window.SBW);
