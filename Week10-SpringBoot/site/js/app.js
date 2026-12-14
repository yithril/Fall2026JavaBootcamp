/* app.js: the page itself. Home cards, the day view with its sidebar and day picker, the glossary,
   the annotations cheat sheet, the review pop-up, and hash routing (#/day/mon/3) so links and
   the browser's Back button work even when the page is opened straight from disk. */
(function (S) {
  "use strict";
  var h = S.h, $ = S.$;
  var days = S.days || [];
  var cur = { day: null, idx: 0 };

  var BOOK = '<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M3 4.5c2.2-.9 4.6-.9 7 .6 2.4-1.5 4.8-1.5 7-.6v11c-2.2-.9-4.6-.9-7 .6-2.4-1.5-4.8-1.5-7-.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 5.1v11" stroke="currentColor" stroke-width="1.5"/></svg>';

  function dayById(id) { for (var i = 0; i < days.length; i++) if (days[i].id === id) return days[i]; return null; }
  function dayIndex(d) { return days.indexOf(d); }

  function showView(id) {
    ["view-home", "view-day", "view-glossary", "view-cheat"].forEach(function (v) {
      var el = document.getElementById(v);
      if (el) el.hidden = v !== id;
    });
  }

  // ---------- home ----------
  function renderHome() {
    var box = $("#day-cards");
    box.innerHTML = "";
    days.forEach(function (d) {
      var card = h("a", { class: "day-card day-card--" + d.id, href: "#/day/" + d.id + "/1" },
        h("span", { class: "day-card__day", text: d.name }),
        h("h2", { text: d.title }),
        h("div", { class: "day-card__ideas" }, (d.topics || []).map(function (t) { return h("span", { class: "idea", text: t }); })));
      box.appendChild(card);
    });
  }

  // ---------- day view ----------
  function fillPicker() {
    var sel = $("#day-picker");
    sel.innerHTML = "";
    days.forEach(function (d) { sel.appendChild(h("option", { value: d.id, text: d.name })); });
    sel.addEventListener("change", function () { go("#/day/" + sel.value + "/1"); });
  }

  function renderNav() {
    var d = cur.day, nav = $("#section-nav");
    nav.innerHTML = "";
    d.sections.forEach(function (sec, i) {
      var link = h("a", { class: "nav-link" + (i === cur.idx ? " is-active" : ""), href: "#/day/" + d.id + "/" + (i + 1) },
        h("span", { class: "nav-link__num", text: String(i + 1) }),
        h("span", { class: "nav-link__label", text: sec.nav || sec.title }),
        sec.tag ? h("span", { class: "nav-link__tag", text: sec.tag }) : null);
      if (i === cur.idx) link.setAttribute("aria-current", "page");
      var row = h("div", { class: "nav-row" }, link);
      if (sec.review) {
        var rb = h("button", { type: "button", class: "nav-read", title: "Read a short review", "aria-label": "Read a short review of " + (sec.nav || sec.title), html: BOOK });
        rb.addEventListener("click", function () { openReview(sec); });
        row.appendChild(rb);
      } else row.appendChild(h("span", { class: "nav-read-spacer" }));
      nav.appendChild(row);
    });
  }

  function neighbor(step) {
    var di = dayIndex(cur.day), si = cur.idx + step;
    if (si >= 0 && si < cur.day.sections.length) return { day: cur.day, idx: si };
    var nd = days[di + step];
    if (!nd) return null;
    return { day: nd, idx: step > 0 ? 0 : nd.sections.length - 1 };
  }

  function renderSection() {
    var d = cur.day, host = $("#section-host");
    host.innerHTML = "";
    host.appendChild(S.build.section(d, cur.idx));
    host.scrollTop = 0;
    $("#day-picker").value = d.id;
    $("#day-subtitle").textContent = d.title;
    $("#footer-where").textContent = d.name + ": part " + (cur.idx + 1) + " of " + d.sections.length;
    var prev = neighbor(-1), next = neighbor(1);
    var bp = $("#btn-prev"), bn = $("#btn-next");
    bp.disabled = !prev; bn.disabled = !next;
    bp.textContent = prev && prev.day !== d ? "Previous: " + prev.day.name : "Previous";
    bn.textContent = next && next.day !== d ? "Next: " + next.day.name : "Next";
    bp.onclick = function () { if (prev) go("#/day/" + prev.day.id + "/" + (prev.idx + 1)); };
    bn.onclick = function () { if (next) go("#/day/" + next.day.id + "/" + (next.idx + 1)); };
    renderNav();
    document.title = d.name + ": " + S.h("div", { html: d.sections[cur.idx].title }).textContent + " | Spring Boot Week";
    S.state.set("last", "#/day/" + d.id + "/" + (cur.idx + 1));
  }

  // ---------- review pop-up ----------
  function openReview(sec) {
    $("#review-title").innerHTML = "Short review: " + (sec.nav || sec.title);
    $("#review-body").innerHTML = '<div class="prose">' + sec.review + "</div>";
    $("#review-modal").hidden = false;
    $("#review-close").focus();
  }
  function closeReview() { $("#review-modal").hidden = true; }

  // ---------- glossary ----------
  function renderGlossary(filter, flash) {
    var list = $("#gloss-list");
    list.innerHTML = "";
    var f = (filter || "").toLowerCase();
    var any = false;
    (S.glossary || []).forEach(function (g) {
      var plain = g.def.replace(/<[^>]+>/g, "");
      if (f && g.term.toLowerCase().indexOf(f) < 0 && plain.toLowerCase().indexOf(f) < 0) return;
      any = true;
      var w = (g.where || "").split("/"), d = dayById(w[0]);
      var dt = h("dt", { text: g.term, id: "term-" + g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-") });
      var dd = h("dd", null, h("span", { html: g.def + " " }),
        d ? h("a", { class: "where", href: "#/day/" + d.id + "/" + w[1], text: "See " + d.name + ", part " + w[1] }) : null);
      list.appendChild(dt); list.appendChild(dd);
      if (flash && flash === g.term) { dt.classList.add("is-flash"); setTimeout(function () { dt.scrollIntoView({ block: "center" }); }, 0); }
    });
    if (!any) list.appendChild(h("p", { text: "No terms match that yet." }));
  }

  // ---------- cheat sheet ----------
  var KIND = { db: "Database", app: "App check", spring: "Spring" };
  function renderCheat(flashIdx) {
    var cs = S.cheatsheet, body = $("#cheat-body");
    if (!cs) { body.textContent = "The cheat sheet didn't load."; return; }
    body.innerHTML = "";
    body.appendChild(h("div", { class: "prose cheat__intro", html: cs.intro }));
    var n = 0;
    cs.groups.forEach(function (grp) {
      var sec = h("section", { class: "cheat__group" }, h("h2", { text: grp.title }), grp.note ? h("p", { class: "cheat__note", html: grp.note }) : null);
      var tbl = h("table", { class: "tbl cheat__tbl" },
        h("thead", null, h("tr", null, h("th", { text: "Annotation" }), h("th", { text: "Where it lives" }), h("th", { text: "What it does" }), h("th", { text: "Example" }))));
      var tb = h("tbody");
      grp.rows.forEach(function (r) {
        var tr = h("tr", { id: "cheat-" + n, "data-kind": r.kind },
          h("td", null, h("code", { class: "cheat__ann", text: r.ann })),
          h("td", null, h("span", { class: "kind kind--" + r.kind, text: KIND[r.kind] || r.kind })),
          h("td", { text: r.does }),
          h("td", null, h("pre", { class: "cheat__ex", html: S.hlJava(r.example || "") })));
        if (flashIdx === n) { tr.classList.add("is-flash"); (function (el) { setTimeout(function () { el.scrollIntoView({ block: "center" }); }, 0); })(tr); }
        tb.appendChild(tr);
        n++;
      });
      tbl.appendChild(tb);
      sec.appendChild(tbl);
      body.appendChild(sec);
    });
    if (cs.pairs && cs.pairs.length) {
      var ps = h("section", { class: "cheat__group" }, h("h2", { text: "Look-alikes that do different things" }));
      var grid = h("div", { class: "pairs" });
      cs.pairs.forEach(function (p) {
        grid.appendChild(h("div", { class: "pair" },
          h("div", { class: "pair__head" }, h("code", { text: p.a }), h("span", { class: "pair__vs", text: "vs" }), h("code", { text: p.b })),
          h("div", { class: "prose", html: p.html })));
      });
      ps.appendChild(grid);
      body.appendChild(ps);
    }
    applyCheatFilter();
  }
  function applyCheatFilter() {
    var on = {};
    S.$$(".cheat__toggle").forEach(function (b) { on[b.getAttribute("data-kind")] = b.getAttribute("aria-pressed") === "true"; });
    var f = ($("#cheat-filter").value || "").toLowerCase();
    S.$$(".cheat__tbl tbody tr").forEach(function (tr) {
      var k = tr.getAttribute("data-kind");
      var textOk = !f || tr.textContent.toLowerCase().indexOf(f) >= 0;
      tr.hidden = !(on[k] !== false && textOk);
    });
    S.$$(".cheat__group").forEach(function (g) {
      var rows = S.$$("tbody tr", g);
      if (rows.length) g.hidden = rows.every(function (r) { return r.hidden; });
    });
  }

  // ---------- routing ----------
  function go(hash) { if (window.location.hash === hash) route(); else window.location.hash = hash; }

  function route() {
    closeReview();
    var parts = (window.location.hash || "").replace(/^#\/?/, "").split("/");
    if (parts[0] === "day") {
      var d = dayById(parts[1]);
      if (d) {
        var n = parseInt(parts[2], 10);
        cur.day = d;
        cur.idx = n >= 1 && n <= d.sections.length ? n - 1 : 0;
        showView("view-day");
        renderSection();
        return;
      }
    }
    if (parts[0] === "glossary") {
      showView("view-glossary");
      var term = parts[1] ? decodeURIComponent(parts[1]) : "";
      $("#gloss-filter").value = "";
      renderGlossary("", term);
      document.title = "Glossary | Spring Boot Week";
      return;
    }
    if (parts[0] === "cheatsheet") {
      showView("view-cheat");
      $("#cheat-filter").value = "";
      renderCheat(parts[1] !== undefined && parts[1] !== "" ? parseInt(parts[1], 10) : -1);
      document.title = "Annotations cheat sheet | Spring Boot Week";
      if (parts[1] === undefined) window.scrollTo(0, 0);
      return;
    }
    showView("view-home");
    document.title = "Spring Boot Week";
  }

  function init() {
    renderHome();
    fillPicker();
    S.search.wire();

    $("#btn-home").addEventListener("click", function () { go("#/"); });
    $("#btn-gloss-home").addEventListener("click", function () { go("#/"); });
    $("#btn-cheat-home").addEventListener("click", function () { go("#/"); });
    $("#review-close").addEventListener("click", closeReview);
    $("#review-modal").addEventListener("click", function (e) { if (e.target === e.currentTarget) closeReview(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeReview(); });
    $("#gloss-filter").addEventListener("input", function (e) { renderGlossary(e.target.value); });
    $("#cheat-filter").addEventListener("input", applyCheatFilter);
    S.$$(".cheat__toggle").forEach(function (b) {
      b.addEventListener("click", function () {
        b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
        applyCheatFilter();
      });
    });
    $("#btn-clear").addEventListener("click", function () {
      if (!cur.day) return;
      if (!window.confirm("Clear every answer you gave on " + cur.day.name + "? This can't be undone.")) return;
      S.state.clearPrefix(cur.day.id + ":");
      renderSection();
    });
    var last = S.state.get("last", "");
    if (last) {
      var cont = $("#btn-continue");
      if (cont) { cont.hidden = false; cont.setAttribute("href", last); }
    }
    window.addEventListener("hashchange", route);
    route();
  }

  S.app = { openReview: openReview, go: go };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window.SBW);
