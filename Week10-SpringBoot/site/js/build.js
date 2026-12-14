/* build.js: turns the content objects into page elements, one renderer per block type. */
(function (S) {
  "use strict";
  var h = S.h, st = S.state;
  var R = {};
  var ctx = { day: null };

  function key(b, suffix) { return ctx.day.id + ":" + b.id + (suffix !== undefined ? ":" + suffix : ""); }

  function shell(b, kind) {
    var head = h("div", { class: "block__head" },
      kind ? h("span", { class: "block__kind", text: kind }) : null,
      b.title ? h("h3", { html: b.title }) : null);
    var actions = h("div", { class: "block__actions" });
    head.appendChild(actions);
    var wrap = h("div", { class: "block" + (b.cls ? " " + b.cls : "") }, head);
    if (b.intro) wrap.appendChild(h("p", { class: "block__intro", html: b.intro }));
    return { wrap: wrap, actions: actions, head: head };
  }

  function fb(el, kind, html) {
    el.className = "fb fb--" + kind;
    el.innerHTML = html;
    el.hidden = false;
  }

  // ---------- simple blocks ----------
  R.html = function (b) { return h("div", { class: "block block--plain prose", html: b.html }); };
  R.tip = function (b) {
    return h("div", { class: "tip tip--" + (b.kind || "tip") },
      h("span", { class: "tip__label", text: b.label || (b.kind === "key" ? "Key idea" : b.kind === "warn" ? "Watch out" : "Tip") }),
      h("span", { html: b.html }));
  };
  R.code = function (b) {
    var pre = h("pre", { class: "code", html: b.lang === "plain" ? S.esc(b.code) : S.hlJava(b.code) });
    var box = h("div", { class: "ide" + (b.compact ? " ide--compact" : "") },
      h("div", { class: "ide__bar" }, h("span", { class: "ide__dots", html: "<i></i><i></i><i></i>" }), h("span", { text: b.file || "" })), pre);
    if (!b.title && !b.intro) return h("div", { class: "block block--plain" }, box);
    var s = shell(b);
    s.wrap.appendChild(box);
    return s.wrap;
  };
  R.anim = function (b) {
    var make = S.anims[b.name];
    if (!make) return h("div", { class: "block", text: "(missing animation: " + b.name + ")" });
    return make(b);
  };
  R.panel = function (b) {
    var s = shell(b, b.kind === "group" ? "Group activity" : b.kind === "assignment" ? "Assignment" : "Activity");
    s.wrap.classList.add("panel", "panel--" + (b.kind || "group"));
    s.wrap.appendChild(h("div", { class: "prose", html: b.html }));
    return s.wrap;
  };
  R.tabs = function (b) {
    var s = shell(b);
    var bar = h("div", { class: "tabs__bar" });
    var bodies = [];
    b.tabs.forEach(function (t, i) {
      var body = h("div", { class: "tabs__body" }, t.blocks.map(render));
      body.hidden = i !== 0;
      bodies.push(body);
      var btn = h("button", { type: "button", class: "tabs__btn" + (i === 0 ? " is-active" : ""), text: t.label });
      btn.addEventListener("click", function () {
        S.$$(".tabs__btn", bar).forEach(function (x) { x.classList.toggle("is-active", x === btn); });
        bodies.forEach(function (bd, j) { bd.hidden = j !== i; });
      });
      bar.appendChild(btn);
    });
    s.wrap.appendChild(bar);
    bodies.forEach(function (bd) { s.wrap.appendChild(bd); });
    return s.wrap;
  };

  // ---------- multiple choice: instant feedback per click ----------
  R.mcq = function (b) {
    var s = shell(b, b.kind || "Check yourself");
    b.items.forEach(function (it, qi) {
      var tried = st.get(key(b, qi), []);
      var out = h("div", { class: "fb", hidden: true });
      var opts = h("div", { class: "mcq__opts" });
      function mark(oi, quiet) {
        var btn = opts.children[oi];
        var right = oi === it.answer;
        btn.classList.add(right ? "is-right" : "is-wrong");
        if (right) fb(out, "good", "<b>Yes.</b> " + (it.explain || ""));
        else if (!quiet) fb(out, "bad", it.wrong && it.wrong[oi] ? it.wrong[oi] : "Not that one. Try again.");
      }
      it.options.forEach(function (o, oi) {
        var btn = h("button", { type: "button", class: "opt", html: o });
        btn.addEventListener("click", function () {
          if (tried.indexOf(oi) < 0) { tried.push(oi); st.set(key(b, qi), tried); }
          mark(oi);
        });
        opts.appendChild(btn);
      });
      tried.forEach(function (oi) { if (opts.children[oi]) mark(oi, true); });
      s.wrap.appendChild(h("div", { class: "mcq" },
        h("div", { class: "mcq__q", html: (b.items.length > 1 ? '<span class="qn">' + (qi + 1) + ".</span>" : "") + it.q }),
        opts, out));
    });
    return s.wrap;
  };

  // ---------- typed short answers checked on Enter or Check ----------
  R.typed = function (b) {
    var s = shell(b, b.kind || "Type it");
    b.items.forEach(function (it, qi) {
      var input = h("input", { type: "text", placeholder: it.placeholder || "Type your answer", "aria-label": "Answer", autocomplete: "off", spellcheck: "false" });
      input.value = st.get(key(b, qi), "");
      var out = h("div", { class: "fb", hidden: true });
      function check() {
        st.set(key(b, qi), input.value);
        var ok = S.grade.typed(input.value, it.accept);
        input.classList.remove("is-right", "is-wrong");
        if (ok === null) { fb(out, "info", "Type something first."); return; }
        input.classList.add(ok ? "is-right" : "is-wrong");
        if (ok) fb(out, "good", "<b>Yes.</b> " + (it.explain || ""));
        else fb(out, "bad", it.hint || "Not quite. Try again, or press Show answer.");
      }
      var btnCheck = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Check" });
      var btnShow = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Show answer" });
      btnCheck.addEventListener("click", check);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      input.addEventListener("change", function () { st.set(key(b, qi), input.value); });
      btnShow.addEventListener("click", function () { fb(out, "info", "<b>Answer:</b> " + it.answer + (it.explain ? " " + it.explain : "")); });
      s.wrap.appendChild(h("div", { class: "typed" },
        h("div", { class: "typed__q", html: (b.items.length > 1 ? '<b class="qn" style="color:var(--ink-3)">' + (qi + 1) + ".</b> " : "") + it.q }),
        h("div", { class: "typed__row" }, input, btnCheck, btnShow), out));
    });
    return s.wrap;
  };

  // ---------- open questions: write your thoughts, then Show answer ----------
  R.reveal = function (b) {
    var s = shell(b, b.kind || "Think, then reveal");
    b.items.forEach(function (it, qi) {
      var ans = h("div", { class: "answer-box", html: it.a, hidden: true });
      var btn = h("button", { type: "button", class: "btn btn--sm", text: "Show answer" });
      btn.addEventListener("click", function () {
        ans.hidden = !ans.hidden;
        btn.textContent = ans.hidden ? "Show answer" : "Hide answer";
      });
      var ta = null;
      if (b.notes !== false) {
        ta = h("textarea", { rows: "2", placeholder: "Your thoughts (just for you)", "aria-label": "Your thoughts" });
        ta.value = st.get(key(b, qi), "");
        ta.addEventListener("input", function () { st.set(key(b, qi), ta.value); });
      }
      s.wrap.appendChild(h("div", { class: "reveal" },
        h("div", { class: "reveal__top" },
          h("div", { class: "reveal__q", html: (b.items.length > 1 ? '<span class="qn">' + (qi + 1) + ".</span>" : "") + it.q }), btn),
        ta, ans));
    });
    return s.wrap;
  };

  // ---------- drag-to-match ----------
  R.match = function (b) {
    var s = shell(b, b.kind || "Drag to match");
    var bank = h("div", { class: "chip-bank", "aria-label": "Chips to place" });
    var chips = b.chips.map(function (c, i) { return { text: c[0], target: c[1], id: "c" + i }; });
    S.shuffle(chips, S.hash(b.id)).forEach(function (c) { bank.appendChild(S.dnd.chip(c.text, c.id, b.codeChips)); });
    var targets = h("div", { class: "targets" });
    b.targets.forEach(function (t) {
      targets.appendChild(h("div", { class: "target" },
        h("div", { class: "target__label", html: t.label }),
        t.sub ? h("div", { class: "target__sub", html: t.sub }) : null,
        h("div", { class: "dropzone", "data-zone": t.id, tabindex: "0" })));
    });
    var area = h("div", { class: "match" + (b.stack ? " match--stack" : "") }, bank, targets);
    var out = h("div", { class: "fb", hidden: true });
    S.dnd.wire(area, { onChange: function () { st.set(key(b), S.dnd.read(area)); out.hidden = true; } });
    S.dnd.restore(area, st.get(key(b)));
    var btnCheck = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Check" });
    var btnReset = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Reset" });
    btnCheck.addEventListener("click", function () {
      var anyWrong = false, inBank = S.$$(".chip", bank).length;
      chips.forEach(function (c) {
        var el = S.$('[data-chip="' + c.id + '"]', area);
        var z = el.closest(".dropzone");
        el.classList.remove("is-right", "is-wrong");
        if (!z) return;
        var ok = z.getAttribute("data-zone") === c.target;
        el.classList.add(ok ? "is-right" : "is-wrong");
        if (!ok) anyWrong = true;
      });
      if (anyWrong) fb(out, "bad", "The red ones belong somewhere else. Click one to send it back to the bank, then try again.");
      else if (inBank) fb(out, "info", "Everything you placed is right. Some chips are still waiting in the bank.");
      else fb(out, "good", "<b>All matched.</b> " + (b.explain || ""));
    });
    btnReset.addEventListener("click", function () {
      S.$$(".chip", area).forEach(function (c) { c.classList.remove("is-right", "is-wrong"); bank.appendChild(c); });
      st.del(key(b)); out.hidden = true;
    });
    s.actions.appendChild(btnCheck);
    s.actions.appendChild(btnReset);
    s.wrap.appendChild(area);
    s.wrap.appendChild(out);
    return s.wrap;
  };

  // ---------- IDE fill-in-the-blank ----------
  R.codeFill = function (b) {
    var s = shell(b, b.kind || "Fill in the code");
    var parts = b.code.split(/\[\[(\d+)\]\]/);
    var html = "";
    for (var i = 0; i < parts.length; i++) {
      if (i % 2 === 0) html += S.hlJava(parts[i]);
      else html += '<span class="blank" data-single="1" tabindex="0" data-zone="b' + parts[i] + '"></span>';
    }
    var pre = h("pre", { class: "code", html: html });
    var ide = h("div", { class: "ide" }, h("div", { class: "ide__bar" }, h("span", { class: "ide__dots", html: "<i></i><i></i><i></i>" }), h("span", { text: b.file })), pre);
    var words = b.answers.concat(b.extra || []);
    var seen = {};
    var chipList = [];
    words.forEach(function (w, i) { if (b.uniqueChips && seen[w]) return; seen[w] = 1; chipList.push({ text: w, id: "w" + i }); });
    var bank = h("div", { class: "chip-bank" });
    S.shuffle(chipList, S.hash(b.id)).forEach(function (c) { bank.appendChild(S.dnd.chip(c.text, c.id, true)); });
    var area = h("div", { class: "split" }, ide, h("aside", { class: "bank-panel" }, h("h4", { text: "Word bank" }), bank,
      b.bankNote ? h("p", { class: "block__intro", style: { marginTop: ".5rem", fontSize: ".85rem" }, html: b.bankNote }) : null));
    var out = h("div", { class: "fb", hidden: true });
    S.dnd.wire(area, { onChange: function () { st.set(key(b), S.dnd.read(area)); out.hidden = true; } });
    S.dnd.restore(area, st.get(key(b)));
    var btnCheck = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Check" });
    var btnReset = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Reset" });
    btnCheck.addEventListener("click", function () {
      var wrong = false, empty = false;
      S.$$(".blank", pre).forEach(function (z) {
        var idx = +z.getAttribute("data-zone").slice(1);
        var chip = S.$(".chip", z);
        if (!chip) { empty = true; return; }
        var ok = chip.textContent === b.answers[idx];
        chip.classList.remove("is-right", "is-wrong");
        chip.classList.add(ok ? "is-right" : "is-wrong");
        if (!ok) wrong = true;
      });
      if (wrong) fb(out, "bad", "The red ones are not right yet. Click one to send it back, then try another word.");
      else if (empty) fb(out, "info", "So far so good. Some blanks are still empty.");
      else fb(out, "good", "<b>All correct.</b> " + (b.explain || ""));
    });
    btnReset.addEventListener("click", function () {
      S.$$(".chip", area).forEach(function (c) { c.classList.remove("is-right", "is-wrong"); bank.appendChild(c); });
      st.del(key(b)); out.hidden = true;
    });
    s.actions.appendChild(btnCheck);
    s.actions.appendChild(btnReset);
    s.wrap.appendChild(area);
    s.wrap.appendChild(out);
    return s.wrap;
  };

  // ---------- URL labeler: click a piece, choose what it is ----------
  R.urlLabel = function (b) {
    var s = shell(b, b.kind || "Decode the URL");
    var openMenu = null;
    function closeMenu() { if (openMenu) { openMenu.remove(); openMenu = null; } }
    document.addEventListener("click", function (e) { if (openMenu && !e.target.closest(".url-part")) closeMenu(); });
    b.items.forEach(function (it, qi) {
      var done = st.get(key(b, qi), {});
      var out = h("div", { class: "fb", hidden: true });
      var line = h("div", { class: "url-line" });
      if (it.verb) line.appendChild(h("span", { html: S.verb(it.verb), style: { marginRight: ".4rem" } }));
      it.parts.forEach(function (p, pi) {
        if (!p[1]) { line.appendChild(h("span", { class: "url-part is-plain", text: p[0] })); return; }
        var tag = h("span", { class: "url-part__tag" });
        var el = h("span", { class: "url-part", tabindex: "0", role: "button" }, tag, h("span", { text: p[0] }));
        function setRight() { el.classList.remove("is-wrong"); el.classList.add("is-right"); tag.textContent = p[1]; }
        if (done[pi]) setRight();
        function open() {
          closeMenu();
          if (el.classList.contains("is-right")) return;
          var menu = h("div", { class: "label-menu" });
          b.labels.forEach(function (lab) {
            var mb = h("button", { type: "button", text: lab });
            mb.addEventListener("click", function (e) {
              e.stopPropagation();
              closeMenu();
              if (lab === p[1]) {
                setRight(); done[pi] = 1; st.set(key(b, qi), done);
                var left = S.$$(".url-part:not(.is-plain):not(.is-right)", line).length;
                if (!left) fb(out, "good", "<b>All labeled.</b> " + (it.explain || ""));
                else fb(out, "good", "Yes, <code>" + S.esc(p[0]) + "</code> is the " + lab.toLowerCase() + ".");
              } else {
                el.classList.add("is-wrong");
                fb(out, "bad", "<code>" + S.esc(p[0]) + "</code> is not the " + lab.toLowerCase() + ". " + (p[2] || "Try another label."));
              }
            });
            menu.appendChild(mb);
          });
          el.appendChild(menu);
          openMenu = menu;
        }
        el.addEventListener("click", function (e) { if (!e.target.closest(".label-menu")) open(); });
        el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
        line.appendChild(el);
      });
      s.wrap.appendChild(h("div", { class: "url-item" }, line, out));
      if (it.ask) s.wrap.lastChild.appendChild(R.reveal({ id: b.id + "-ask" + qi, items: [{ q: it.ask, a: it.askAnswer }], notes: false, cls: "block--plain" }));
    });
    return s.wrap;
  };

  // ---------- JSON: click the broken line ----------
  R.jsonBug = function (b) {
    var s = shell(b, b.kind || "Spot the mistake");
    b.items.forEach(function (it, qi) {
      var out = h("div", { class: "fb", hidden: true });
      var box = h("div", { class: "json-lines" });
      it.lines.forEach(function (ln, li) {
        var btn = h("button", { type: "button", class: "json-line", text: ln || " " });
        btn.addEventListener("click", function () {
          if (li === it.bad) { btn.classList.add("is-right"); fb(out, "good", "<b>Found it.</b> " + it.explain); }
          else { btn.classList.add("is-wrong"); fb(out, "bad", "That line is fine. Look again."); }
        });
        box.appendChild(btn);
      });
      s.wrap.appendChild(h("div", { class: "json-bug" }, h("div", { class: "typed__q", html: (b.items.length > 1 ? "<b>" + (qi + 1) + ".</b> " : "") + (it.q || "Click the line with the mistake.") }), box, out));
    });
    return s.wrap;
  };

  // ---------- JSON playground: live validity check ----------
  R.jsonLab = function (b) {
    var s = shell(b, b.kind || "Try it");
    var ta = h("textarea", { spellcheck: "false", "aria-label": "JSON to check" });
    ta.value = st.get(key(b), b.start || "{\n  \n}");
    var out = h("div", { class: "fb" });
    function check() {
      st.set(key(b), ta.value);
      if (!ta.value.trim()) { fb(out, "info", "Type some JSON."); return; }
      try {
        var v = JSON.parse(ta.value);
        var kind = Array.isArray(v) ? "an array with " + v.length + " item" + (v.length === 1 ? "" : "s") : v === null ? "null" : typeof v === "object" ? "an object with " + Object.keys(v).length + " key" + (Object.keys(v).length === 1 ? "" : "s") : "a single " + typeof v;
        fb(out, "good", "<b>Valid JSON.</b> This is " + kind + ".");
      } catch (e) {
        fb(out, "bad", "<b>Not valid JSON yet.</b> " + S.esc(String(e.message).replace(/^JSON\.parse: /, "")));
      }
    }
    ta.addEventListener("input", check);
    var btnReset = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Start over" });
    btnReset.addEventListener("click", function () { ta.value = b.start || ""; check(); });
    s.actions.appendChild(btnReset);
    s.wrap.appendChild(h("div", { class: "json-lab" }, ta));
    s.wrap.appendChild(out);
    check();
    return s.wrap;
  };

  // ---------- Build the request: choose a verb, type the path ----------
  R.buildReq = function (b) {
    var s = shell(b, b.kind || "Build the request");
    s.wrap.classList.add("build-req");
    b.items.forEach(function (it, qi) {
      var saved = st.get(key(b, qi), {});
      var sel = h("select", { "aria-label": "HTTP verb" }, ["verb", "GET", "POST", "PUT", "PATCH", "DELETE"].map(function (v) { return h("option", { value: v === "verb" ? "" : v, text: v === "verb" ? "Verb..." : v }); }));
      sel.value = saved.v || "";
      var input = h("input", { type: "text", placeholder: "/api/...", "aria-label": "Path", spellcheck: "false", autocomplete: "off" });
      input.value = saved.p || "";
      var out = h("div", { class: "fb", hidden: true });
      function check() {
        st.set(key(b, qi), { v: sel.value, p: input.value });
        var vOk = sel.value === it.verb, pOk = S.grade.path(input.value, it.path);
        input.classList.remove("is-right", "is-wrong");
        if (!sel.value || pOk === null) { fb(out, "info", "Pick a verb and type a path."); return; }
        input.classList.add(vOk && pOk ? "is-right" : "is-wrong");
        if (vOk && pOk) fb(out, "good", "<b>Yes:</b> " + S.verb(it.verb) + " <code>" + S.esc(it.path[0]) + "</code>. " + (it.note || ""));
        else if (!vOk && pOk) fb(out, "bad", "The path is right. Think again about the verb: what kind of action is this?");
        else if (vOk) fb(out, "bad", "Right verb. The path is not quite right. " + (it.hint || ""));
        else fb(out, "bad", "Not yet. Think about the action first (the verb), then which resource and which item (the path).");
      }
      var btn = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Check" });
      var show = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Show answer" });
      btn.addEventListener("click", check);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      show.addEventListener("click", function () { fb(out, "info", "<b>Answer:</b> " + S.verb(it.verb) + " <code>" + S.esc(it.path[0]) + "</code>. " + (it.note || "")); });
      s.wrap.appendChild(h("div", { class: "typed" }, h("div", { class: "typed__q", html: "<b>" + (qi + 1) + ".</b> " + it.task }),
        h("div", { class: "typed__row" }, sel, input, btn, show), out));
    });
    return s.wrap;
  };

  // ---------- Anatomy of an HTTP message ----------
  R.anatomy = function (b) {
    var s = shell(b, b.kind || "Click each part");
    var bar = h("div", { class: "tabs__bar" });
    var bodies = [];
    b.examples.forEach(function (ex, i) {
      var info = h("div", { class: "anatomy__info", html: "<h4>Click a line</h4><p>Click any colored line on the left to see what that part is for.</p>" });
      var msg = h("div", { class: "anatomy__msg" });
      ex.lines.forEach(function (ln) {
        var btn = h("button", { type: "button", class: "anatomy__line", "data-part": ln[1], text: ln[0] || " " });
        btn.addEventListener("click", function () {
          S.$$(".anatomy__line", msg).forEach(function (x) { x.classList.toggle("is-on", x.getAttribute("data-part") === ln[1]); });
          var p = b.parts[ln[1]];
          info.innerHTML = "<h4>" + p.name + "</h4>" + (p.req ? '<span class="req req--' + (p.req === "Required" ? "yes" : "no") + '">' + p.req + "</span>" : "") + p.desc;
        });
        msg.appendChild(btn);
      });
      var body = h("div", { class: "anatomy" }, msg, info);
      body.hidden = i !== 0;
      bodies.push(body);
      var tb = h("button", { type: "button", class: "tabs__btn" + (i === 0 ? " is-active" : ""), text: ex.label });
      tb.addEventListener("click", function () {
        S.$$(".tabs__btn", bar).forEach(function (x) { x.classList.toggle("is-active", x === tb); });
        bodies.forEach(function (bd, j) { bd.hidden = j !== i; });
      });
      bar.appendChild(tb);
    });
    if (b.examples.length > 1) s.wrap.appendChild(bar);
    bodies.forEach(function (bd) { s.wrap.appendChild(bd); });
    return s.wrap;
  };

  // ---------- Try it in Insomnia: predict, send it yourself, then say what came back ----------
  function copyText(text, btn) {
    function done() { var t = btn.textContent; btn.textContent = "Copied"; setTimeout(function () { btn.textContent = t; }, 1200); }
    function fallback() {
      var ta = h("textarea", { style: { position: "fixed", left: "-9999px" } });
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* the text is on screen, they can select it */ }
      document.body.removeChild(ta);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    } catch (e) { fallback(); }
  }

  R.tryIt = function (b) {
    var s = shell(b, b.kind || "Try it in Insomnia");
    s.wrap.classList.add("try-block");
    var base = b.base || S.API_BASE;
    b.items.forEach(function (it, qi) {
      var row = h("div", { class: "try" });
      var num = h("span", { class: "qn try__num", text: (qi + 1) + "." });
      if (it.path) {
        var url = base + it.path;
        var copyBtn = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Copy URL" });
        copyBtn.addEventListener("click", function () { copyText(url, copyBtn); });
        row.appendChild(h("div", { class: "try__req" }, num, h("span", { html: S.verb(it.verb) }), h("code", { class: "try__url", text: url }), copyBtn));
      } else {
        row.appendChild(h("div", { class: "try__req" }, num, h("span", { class: "try__task", html: it.task || "" })));
      }
      if (it.task && it.path) row.appendChild(h("div", { class: "try__task try__task--sub", html: it.task }));
      if (it.body) {
        var bodyBtn = h("button", { type: "button", class: "btn btn--ghost btn--sm try__copy-body", text: "Copy body" });
        bodyBtn.addEventListener("click", function () { copyText(it.body, bodyBtn); });
        row.appendChild(h("div", { class: "try__body" }, h("pre", { class: "json-view", text: it.body }), bodyBtn));
      }
      if (it.steps) row.appendChild(h("div", { class: "try__steps prose", html: it.steps }));

      var picked = st.get(key(b, qi + ":p"), -1);
      var predictBox = null;
      if (it.predict) {
        var opts = h("div", { class: "try__opts" });
        it.predict.options.forEach(function (o, oi) {
          var ob = h("button", { type: "button", class: "opt opt--sm" + (oi === picked ? " is-picked" : ""), html: o });
          ob.addEventListener("click", function () {
            picked = oi; st.set(key(b, qi + ":p"), oi);
            S.$$(".opt", opts).forEach(function (x, xi) { x.classList.toggle("is-picked", xi === oi); });
          });
          opts.appendChild(ob);
        });
        predictBox = h("div", { class: "try__predict" }, h("span", { class: "try__label", text: "Predict" }), h("span", { class: "try__pq", html: it.predict.q }), opts);
        row.appendChild(predictBox);
      }

      var inputs = [];
      var fieldsRow = h("div", { class: "try__fields" }, h("span", { class: "try__label", text: it.predict ? "Then send it" : "What you saw" }));
      (it.fields || []).forEach(function (f, fi) {
        var inp = h("input", { type: "text", class: f.wide ? "is-wide" : null, placeholder: f.placeholder || "", "aria-label": f.label, autocomplete: "off", spellcheck: "false" });
        inp.value = st.get(key(b, qi + ":f" + fi), "");
        inp.addEventListener("change", function () { st.set(key(b, qi + ":f" + fi), inp.value); });
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
        inputs.push(inp);
        fieldsRow.appendChild(h("label", { class: "try__field" }, h("span", { html: f.label }), inp));
      });
      var out = h("div", { class: "fb", hidden: true });
      function predictLine() {
        if (!it.predict || it.predict.answer === undefined) return "";
        if (picked < 0) return "";
        if (picked === it.predict.answer) return " Your prediction was right.";
        return " You predicted <i>" + it.predict.options[picked] + "</i>. Worth a second look at why it came out differently.";
      }
      function check() {
        var empty = false, wrong = false;
        (it.fields || []).forEach(function (f, fi) {
          var inp = inputs[fi];
          st.set(key(b, qi + ":f" + fi), inp.value);
          inp.classList.remove("is-right", "is-wrong");
          if (!f.accept) return;
          var ok = S.grade.typed(inp.value, f.accept);
          if (ok === null) { empty = true; return; }
          inp.classList.add(ok ? "is-right" : "is-wrong");
          if (!ok) wrong = true;
        });
        if (empty) { fb(out, "info", "Send the request first, then fill in what came back."); return; }
        if (wrong) { fb(out, "bad", "The red box doesn't match what this API sends. Look at the response again" + (b.dataNote === false ? "" : ", and check your copy has the 18 sample recipes") + ", or press Show answer."); return; }
        fb(out, "good", "<b>That matches the API.</b>" + predictLine() + (it.explain ? " " + it.explain : ""));
      }
      var btnCheck = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Check" });
      var btnShow = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Show answer" });
      btnCheck.addEventListener("click", check);
      btnShow.addEventListener("click", function () {
        var list = (it.fields || []).filter(function (f) { return f.answer; }).map(function (f) { return f.label.replace(/<[^>]+>/g, "") + ": <b>" + f.answer + "</b>"; }).join(". ");
        fb(out, "info", (list ? list + "." : "") + predictLine() + (it.explain ? " " + it.explain : ""));
      });
      fieldsRow.appendChild(h("span", { class: "try__btns" }, btnCheck, btnShow));
      row.appendChild(fieldsRow);
      row.appendChild(out);
      s.wrap.appendChild(row);
    });
    return s.wrap;
  };

  function render(b) {
    var fn = R[b.type];
    if (!fn) return h("div", { class: "block", text: "(unknown block type " + b.type + ")" });
    return fn(b);
  }

  S.build = {
    renderers: R,
    section: function (day, idx) {
      ctx.day = day;
      var sec = day.sections[idx];
      var head = h("div", { class: "part-head" },
        h("span", { class: "part-num", text: String(idx + 1) }),
        h("h2", { html: sec.title }),
        sec.tag ? h("span", { class: "part-tag part-tag--" + sec.tag.toLowerCase().replace(/[^a-z]/g, ""), text: sec.tag }) : null);
      if (sec.review) {
        var rb = h("button", { type: "button", class: "btn btn--ghost btn--sm part-head__review", text: "Short review" });
        rb.addEventListener("click", function () { S.app.openReview(sec); });
        head.appendChild(rb);
      }
      var el = h("section", { class: "part", id: "sec-" + sec.id }, head);
      if (sec.lead) el.appendChild(h("div", { class: "prose", html: sec.lead }));
      sec.blocks.forEach(function (b) { el.appendChild(render(b)); });
      return el;
    }
  };
})(window.SBW);
