/* dnd.js: drag chips into drop zones, or click a chip and then click a zone.
   Works with mouse and keyboard (Enter or Space picks and places). */
(function (S) {
  "use strict";
  var picked = null;     // chip waiting for a click-to-place
  var dragging = null;

  function clearPick() {
    if (picked) picked.classList.remove("is-picked");
    picked = null;
    S.$$(".is-picking").forEach(function (el) { el.classList.remove("is-picking"); });
  }

  function place(chip, zone, root, opts) {
    if (!zone || !chip) return;
    if (zone.getAttribute("data-single") === "1") {
      var existing = S.$(".chip", zone);
      if (existing && existing !== chip) S.$(".chip-bank", root).appendChild(existing);
    }
    zone.appendChild(chip);
    chip.classList.remove("is-right", "is-wrong");
    clearPick();
    if (opts.onChange) opts.onChange();
  }

  S.dnd = {
    chip: function (text, id, isCode) {
      return S.h("span", {
        class: "chip" + (isCode ? " chip--code" : ""), draggable: "true", tabindex: "0",
        "data-chip": id, role: "button", text: text
      });
    },
    // root holds one .chip-bank and any number of .dropzone / .blank elements
    wire: function (root, opts) {
      opts = opts || {};
      function zoneOf(el) { return el && el.closest ? el.closest(".dropzone, .blank, .chip-bank") : null; }

      root.addEventListener("dragstart", function (e) {
        var chip = e.target.closest && e.target.closest(".chip");
        if (!chip) return;
        dragging = chip;
        chip.classList.add("is-dragging");
        try { e.dataTransfer.setData("text/plain", chip.getAttribute("data-chip")); e.dataTransfer.effectAllowed = "move"; } catch (err) {}
      });
      root.addEventListener("dragend", function () {
        if (dragging) dragging.classList.remove("is-dragging");
        dragging = null;
        S.$$(".is-over", root).forEach(function (z) { z.classList.remove("is-over"); });
      });
      root.addEventListener("dragover", function (e) {
        var z = zoneOf(e.target);
        if (!z || !dragging) return;
        e.preventDefault();
        S.$$(".is-over", root).forEach(function (x) { if (x !== z) x.classList.remove("is-over"); });
        z.classList.add("is-over");
      });
      root.addEventListener("drop", function (e) {
        var z = zoneOf(e.target);
        if (!z || !dragging) return;
        e.preventDefault();
        z.classList.remove("is-over");
        place(dragging, z, root, opts);
      });

      function activate(target) {
        var chip = target.closest(".chip");
        var z = zoneOf(target);
        if (chip && root.contains(chip)) {
          var inBank = !!chip.closest(".chip-bank");
          if (picked === chip) { clearPick(); return; }
          if (!inBank && !picked) {           // click a placed chip to send it back
            S.$(".chip-bank", root).appendChild(chip);
            chip.classList.remove("is-right", "is-wrong");
            if (opts.onChange) opts.onChange();
            return;
          }
          if (picked && !inBank) { place(picked, z, root, opts); return; }
          clearPick();
          picked = chip;
          chip.classList.add("is-picked");
          root.classList.add("is-picking");
          return;
        }
        if (z && picked && root.contains(picked)) place(picked, z, root, opts);
      }
      root.addEventListener("click", function (e) { activate(e.target); });
      root.addEventListener("keydown", function (e) {
        if ((e.key === "Enter" || e.key === " ") && e.target.closest(".chip, .dropzone, .blank")) {
          e.preventDefault();
          activate(e.target);
        }
      });
    },
    // current placement map: chipId -> zoneId (null if in bank)
    read: function (root) {
      var map = {};
      S.$$(".chip", root).forEach(function (c) {
        var z = c.closest(".dropzone, .blank");
        map[c.getAttribute("data-chip")] = z ? z.getAttribute("data-zone") : null;
      });
      return map;
    },
    restore: function (root, map) {
      if (!map) return;
      Object.keys(map).forEach(function (cid) {
        if (!map[cid]) return;
        var chip = S.$('.chip[data-chip="' + cid + '"]', root);
        var zone = S.$('[data-zone="' + map[cid] + '"]', root);
        if (chip && zone) zone.appendChild(chip);
      });
    }
  };
})(window.SBW);
