/* search.js: searches every section, the glossary and the cheat sheet, all in the browser. No server needed. */
(function (S) {
  "use strict";

  function decode(s) {
    return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  }
  function plain(html) { return decode(String(html || "").replace(/<[^>]+>/g, " ")).replace(/\[\[\d+\]\]/g, " ").replace(/\s+/g, " ").trim(); }

  // Collect every piece of text inside a block, however deep.
  var SKIP = { id: 1, type: 1, name: 1, kind: 1, cls: 1, lang: 1, answer: 1, bad: 1, target: 1, zone: 1 };
  function gather(v, out, key) {
    if (v === null || v === undefined || SKIP[key]) return;
    if (typeof v === "string") { out.push(v); return; }
    if (typeof v === "number" || typeof v === "boolean" || typeof v === "function") return;
    if (Array.isArray(v)) { v.forEach(function (x) { gather(x, out); }); return; }
    Object.keys(v).forEach(function (k) { gather(v[k], out, k); });
  }

  var index = null;
  function build() {
    index = [];
    (S.days || []).forEach(function (day) {
      day.sections.forEach(function (sec, i) {
        var bits = [];
        gather(sec.blocks, bits);
        index.push({
          kind: "section",
          title: plain(sec.title),
          where: day.name + ", part " + (i + 1),
          head: plain(sec.title + " " + sec.nav).toLowerCase(),
          text: plain([sec.lead, sec.review].concat(bits).join(" ")),
          href: "#/day/" + day.id + "/" + (i + 1)
        });
      });
    });
    var dayName = {};
    (S.days || []).forEach(function (d) { dayName[d.id] = d.name; });
    (S.glossary || []).forEach(function (g) {
      var w = (g.where || "").split("/");
      index.push({
        kind: "term",
        title: g.term,
        where: "Glossary" + (dayName[w[0]] ? ", taught " + dayName[w[0]] + " part " + w[1] : ""),
        head: g.term.toLowerCase(),
        text: plain(g.def),
        href: dayName[w[0]] ? "#/day/" + w[0] + "/" + w[1] : "#/glossary"
      });
    });
    if (S.cheatsheet) {
      var n = 0;
      S.cheatsheet.groups.forEach(function (grp) {
        grp.rows.forEach(function (r) {
          index.push({ kind: "cheat", title: r.ann, where: "Cheat sheet, " + grp.title, head: r.ann.toLowerCase(), text: plain(r.does), href: "#/cheatsheet/" + (n++) });
        });
      });
    }
  }

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function snippet(text, words) {
    var low = text.toLowerCase(), at = -1;
    for (var i = 0; i < words.length && at < 0; i++) at = low.indexOf(words[i]);
    var start = Math.max(0, at - 50);
    var s = (start > 0 ? "..." : "") + text.slice(start, start + 150) + (start + 150 < text.length ? "..." : "");
    var html = S.esc(s);
    words.forEach(function (w) { html = html.replace(new RegExp("(" + escRe(S.esc(w)) + ")", "ig"), "<mark>$1</mark>"); });
    return html;
  }

  function query(q) {
    if (!index) build();
    var words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var full = words.join(" ");
    var hits = [];
    index.forEach(function (it) {
      var hay = it.head + " " + it.text.toLowerCase();
      if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return;
      var score = 0;
      if (it.head === full) score += 100;
      if (it.head.indexOf(full) >= 0) score += 40;
      words.forEach(function (w) { if (it.head.indexOf(w) >= 0) score += 10; });
      if (it.kind === "term") score += 5;
      var count = hay.split(words[0]).length - 1;
      score += Math.min(count, 10);
      hits.push({ item: it, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    return hits.slice(0, 25).map(function (h) {
      var it = h.item;
      return { kind: it.kind, title: it.title, where: it.where, href: it.href, snippet: snippet(it.text, words) };
    });
  }

  function wire() {
    var input = document.getElementById("search-input");
    var box = document.getElementById("search-results");
    if (!input || !box) return;
    function show() {
      var q = input.value.trim();
      box.innerHTML = "";
      if (!q) { box.hidden = true; return; }
      var res = query(q);
      box.hidden = false;
      if (!res.length) { box.appendChild(S.h("div", { class: "search-empty", text: "Nothing found for \"" + q + "\". Try a shorter word." })); return; }
      res.forEach(function (r) {
        var a = S.h("a", { class: "search-hit", href: r.href },
          S.h("div", { class: "search-hit__top" },
            S.h("span", { class: "search-hit__title", text: r.title }),
            S.h("span", { class: "search-hit__where", text: r.where })),
          S.h("div", { class: "search-hit__snip", html: r.snippet }));
        box.appendChild(a);
      });
    }
    input.addEventListener("input", show);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var first = box.querySelector(".search-hit"); if (first) window.location.hash = first.getAttribute("href"); }
      if (e.key === "Escape") { input.value = ""; show(); }
    });
    show();
  }

  S.search = { query: query, wire: wire, rebuild: build };
})(window.SBW);
