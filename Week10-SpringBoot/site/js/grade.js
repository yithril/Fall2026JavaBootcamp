/* grade.js: checks typed answers. Forgiving about case, spaces and quotes. */
(function (S) {
  "use strict";
  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[‘’“”"'`]/g, "")
      .replace(/\s+/g, " ")
      .replace(/^\s+|\s+$/g, "")
      .replace(/[.!;,]+$/, "");
  }
  S.grade = {
    norm: norm,
    // accept: array of plain strings or strings that start with "re:" for a regular expression
    typed: function (value, accept) {
      var v = norm(value);
      if (!v) return null;
      return accept.some(function (a) {
        if (a.indexOf("re:") === 0) return new RegExp(a.slice(3), "i").test(String(value).trim());
        return norm(a) === v;
      });
    },
    // path compare for build-a-request: ignore a trailing slash and a leading host
    path: function (value, accepts) {
      var v = String(value || "").trim().replace(/^https?:\/\/[^/]+/i, "").replace(/\/+$/, "");
      if (!v) return null;
      if (v.charAt(0) !== "/") v = "/" + v;
      return accepts.some(function (a) { return a.replace(/\/+$/, "").toLowerCase() === v.toLowerCase(); });
    }
  };
})(window.SBW);
