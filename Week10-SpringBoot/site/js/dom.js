/* dom.js: tiny helpers shared by every other script. */
window.SBW = window.SBW || {};
(function (S) {
  "use strict";

  // h("div", {class: "x", onclick: fn, html: "<b>hi</b>"}, child, "text")
  S.h = function (tag, attrs) {
    var el = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) S.append(el, arguments[i]);
    return el;
  };

  S.append = function (el, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { S.append(el, c); }); return; }
    el.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
  };

  S.esc = function (s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };

  S.$ = function (sel, root) { return (root || document).querySelector(sel); };
  S.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  S.shuffle = function (arr, seed) {
    // deterministic shuffle so chips do not jump around on every re-render
    var a = arr.slice(), s = seed || 7;
    for (var i = a.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      var j = Math.floor((s / 233280) * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  S.hash = function (str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h) + 1;
  };

  // Where the recipe API runs on students' machines. Change it here if your copy uses another port.
  S.API_BASE = "http://localhost:8080";

  S.verb = function (v) { return '<span class="verb verb--' + v + '">' + v + "</span>"; };

  // A very small Java/JSON highlighter. Good enough for teaching snippets.
  var KW = "public private protected class interface extends implements return new void static final import package if else for while this null true false boolean long int String List Optional var throws throw try catch".split(" ");
  var KWSET = {};
  KW.forEach(function (k) { KWSET[k] = 1; });
  S.hlJava = function (src) {
    var re = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(@[A-Za-z]+)|(\b\d+\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)|([\s\S])/g;
    var out = "", m;
    while ((m = re.exec(src))) {
      if (m[1]) out += '<span class="com">' + S.esc(m[1]) + "</span>";
      else if (m[2]) out += '<span class="str">' + S.esc(m[2]) + "</span>";
      else if (m[3]) out += '<span class="ann">' + S.esc(m[3]) + "</span>";
      else if (m[4]) out += '<span class="num">' + m[4] + "</span>";
      else if (m[5]) {
        var w = m[5];
        if (KWSET[w] && w !== "String" && w !== "List" && w !== "Optional") out += '<span class="kw">' + w + "</span>";
        else if (/^[A-Z]/.test(w)) out += '<span class="type">' + w + "</span>";
        else out += w;
      } else out += S.esc(m[6]);
    }
    return out;
  };
})(window.SBW);
