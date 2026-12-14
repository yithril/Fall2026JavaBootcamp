/* anim.js: a small animation kit. Nodes sit on a stage, tokens fly between them,
   and a player steps through a list of captioned steps (Play, Step, Reset). */
(function (S) {
  "use strict";
  var h = S.h;
  var reduce = false;
  try { reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var A = (S.anim = {});
  S.anims = S.anims || {};
  A.speed = reduce ? 0.25 : 1;

  A.wait = function (ms) {
    return new Promise(function (r) { setTimeout(r, Math.max(0, ms * A.speed)); });
  };

  // Animate with the Web Animations API when it exists, else jump to the end.
  A.tween = function (el, frames, ms) {
    if (el.animate) {
      try {
        var an = el.animate(frames, { duration: Math.max(1, ms * A.speed), easing: "ease-in-out", fill: "forwards" });
        return an.finished.then(function () {
          var last = frames[frames.length - 1];
          Object.keys(last).forEach(function (k) { if (k !== "offset") el.style[k] = last[k]; });
          try { an.cancel(); } catch (e) {}
        }, function () {});
      } catch (e) { /* fall through */ }
    }
    var end = frames[frames.length - 1];
    Object.keys(end).forEach(function (k) { if (k !== "offset") el.style[k] = end[k]; });
    return Promise.resolve();
  };

  A.stage = function (cls, height) {
    return h("div", { class: "stage " + (cls || ""), style: height ? { height: height + "px" } : null });
  };

  // x and y are percentages of the stage
  A.node = function (stage, o) {
    var n = h("div", { class: "node" + (o.cls ? " " + o.cls : ""), "data-node": o.id, style: { left: o.x + "%", top: o.y + "%" } },
      o.icon ? h("div", { class: "node__icon", text: o.icon }) : null,
      h("div", { class: "node__name", html: o.name }),
      o.sub ? h("div", { class: "node__sub", html: o.sub }) : null,
      o.extra || null);
    stage.appendChild(n);
    return n;
  };

  function center(stage, el) {
    var sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (!sr.width) {
      // no layout (tests) : fall back to the percentage position
      return { x: parseFloat(el.style.left) || 0, y: parseFloat(el.style.top) || 0 };
    }
    return { x: r.left - sr.left + r.width / 2, y: r.top - sr.top + r.height / 2 };
  }
  A.center = center;

  A.token = function (stage, text, kind) {
    var t = h("div", { class: "token token--" + (kind || "req"), text: text });
    t.style.opacity = "0";
    stage.appendChild(t);
    return t;
  };

  // Fly a token from one element to another, then fade it out unless keep is set.
  A.fly = function (stage, text, kind, fromEl, toEl, ms, keep) {
    var t = A.token(stage, text, kind);
    var a = center(stage, fromEl), b = center(stage, toEl);
    var tw = t.offsetWidth || 80, th = t.offsetHeight || 20;
    var from = "translate(" + (a.x - tw / 2) + "px," + (a.y - th / 2) + "px)";
    var to = "translate(" + (b.x - tw / 2) + "px," + (b.y - th / 2) + "px)";
    t.style.transform = from;
    return A.tween(t, [{ transform: from, opacity: 0 }, { transform: from, opacity: 1, offset: 0.12 }, { transform: to, opacity: 1 }], ms || 1100)
      .then(function () {
        if (keep) return t;
        return A.tween(t, [{ opacity: 1 }, { opacity: 0 }], 250).then(function () { t.remove(); });
      });
  };

  A.pulse = function (el, ms) {
    el.classList.add("is-hot");
    return A.wait(ms || 700).then(function () { el.classList.remove("is-hot"); });
  };

  // A line between two nodes (drawn after layout exists)
  A.wire = function (stage, aEl, bEl) {
    var w = h("div", { class: "wire" });
    stage.insertBefore(w, stage.firstChild);
    function draw() {
      var a = center(stage, aEl), b = center(stage, bEl);
      var dx = b.x - a.x, dy = b.y - a.y;
      w.style.left = a.x + "px";
      w.style.top = a.y + "px";
      w.style.width = Math.sqrt(dx * dx + dy * dy) + "px";
      w.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
    }
    draw();
    w.redraw = draw;
    return w;
  };

  /* Player: steps = [{caption, run(ctx) -> promise}], reset(ctx) puts the scene back.
     Returns {bar, caption}. The bar holds the title and buttons on one row. */
  A.player = function (o) {
    var i = 0, busy = false, stopped = false;
    var title = o.title ? h("h3", { text: o.title }) : null;
    var btnPlay = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Play" });
    var btnStep = h("button", { type: "button", class: "btn btn--sm", text: "Step" });
    var btnReset = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Reset" });
    var bar = h("div", { class: "anim__bar" }, title, o.extraLeft || null, h("span", { class: "spacer" }), btnPlay, btnStep, btnReset);
    var cap = h("div", { class: "caption", "aria-live": "polite", html: o.idle || "Press <b>Play</b> to watch it all, or <b>Step</b> to go one move at a time." });

    function setButtons() {
      btnPlay.disabled = busy || i >= o.steps().length;
      btnStep.disabled = busy || i >= o.steps().length;
      btnReset.disabled = busy;
    }
    function show(k) {
      var steps = o.steps();
      cap.innerHTML = '<span class="caption__step">Step ' + (k + 1) + " of " + steps.length + "</span>" + steps[k].caption;
    }
    function runOne() {
      var steps = o.steps();
      if (i >= steps.length) return Promise.resolve(false);
      show(i);
      var p = steps[i].run ? steps[i].run() : A.wait(400);
      i++;
      return Promise.resolve(p).then(function () { return true; });
    }
    function play() {
      if (busy) return;
      busy = true; stopped = false; setButtons();
      (function loop() {
        runOne().then(function (more) {
          if (more && !stopped && i < o.steps().length) return A.wait(650).then(loop);
          busy = false; setButtons();
        });
      })();
    }
    function step() {
      if (busy) return;
      busy = true; setButtons();
      runOne().then(function () { busy = false; setButtons(); });
    }
    function reset() {
      stopped = true;
      i = 0;
      if (o.reset) o.reset();
      cap.innerHTML = o.idle || "Press <b>Play</b> to watch it all, or <b>Step</b> to go one move at a time.";
      setButtons();
    }
    btnPlay.addEventListener("click", play);
    btnStep.addEventListener("click", step);
    btnReset.addEventListener("click", reset);
    setButtons();
    return { bar: bar, caption: cap, reset: reset, play: play, step: step, isBusy: function () { return busy; } };
  };

  // Standard wrapper used by build.js for an animation block
  A.block = function (title, intro) {
    var wrap = h("div", { class: "block anim" });
    return { wrap: wrap, title: title, intro: intro };
  };
})(window.SBW);
