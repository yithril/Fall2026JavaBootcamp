/* anim-capstone.js: animations for Capstone prep.
   jwtFlow: log in, get a token, send it on later requests, and see what the security filter does with it.
   jwtDecode: split a JSON Web Token into its three parts and read the header and payload. */
(function (S) {
  "use strict";
  var h = S.h, A = S.anim;

  // A real HS256 token, signed with the made-up key "class-demo-secret".
  var TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" +
    ".eyJzdWIiOiJzYW0iLCJyb2xlIjoiVVNFUiIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjoxNzY3MjI5MjAwfQ" +
    ".huZbHuKRblMyGLPEkWxigIgVgZnlYt8UuTftUILz8Rw";
  S.exampleJwt = TOKEN;

  var PART_COLORS = ["#c2410c", "#7c3aed", "#1d4ed8"];

  function card() {
    var c = h("div", { class: "rec-card", style: { marginTop: ".3rem", textAlign: "left" } });
    c.paint = function (list) {
      c.innerHTML = "";
      list.forEach(function (r) { c.appendChild(h("div", { class: r[2] || "" }, h("b", { text: r[0] }), h("span", { text: r[1] }))); });
    };
    return c;
  }

  // ======================= Login, token, later requests =======================
  S.anims.jwtFlow = function (b) {
    var mode = "good";
    var stage = A.stage("", 360);
    var cCard = card(), fCard = card(), sCard = card();
    var client = A.node(stage, { id: "client", x: 13, y: 50, icon: "🧑‍💻", name: "Client", sub: "front end or Insomnia", extra: cCard });
    var filter = A.node(stage, { id: "filter", x: 47, y: 50, icon: "🛡️", name: "Security filter", sub: "runs before every controller", extra: fCard });
    var server = A.node(stage, { id: "server", x: 83, y: 50, icon: "☕", name: "Controllers", sub: "AuthController, OrderController", extra: sCard });
    client.style.minWidth = "190px"; filter.style.minWidth = "190px"; server.style.minWidth = "190px";

    function reset() {
      S.$$(".token", stage).forEach(function (t) { t.remove(); });
      cCard.paint([["token", "(none yet)"]]);
      fCard.paint([["checks", "every request"]]);
      sCard.paint([["secret key", "only the server has it"]]);
    }

    var login = [
      { caption: "Sam logs in. The client sends <code>POST /api/auth/login</code> with a username and password in the body. The filter lets the login path through, because nobody has a token before they log in.",
        run: function () { return A.fly(stage, "POST /api/auth/login", "req", client, filter, 1100).then(function () { return A.fly(stage, "{ username, password }", "req", filter, server, 1000); }); } },
      { caption: "The server checks the password. It is right, so the server builds a token that says <b>who</b> Sam is and <b>what</b> Sam may do, and signs it with its secret key.",
        run: function () { sCard.paint([["secret key", "only the server has it"], ["new token", "sub: sam, role: USER", "is-changed"], ["signed", "yes", "is-changed"]]); return A.pulse(server, 900); } },
      { caption: "<code>200 OK</code> comes back with the token in the body. The client keeps it. From now on Sam does not send the password again.",
        run: function () { return A.fly(stage, "200 { token: eyJhbGci... }", "res", server, client, 1300).then(function () { cCard.paint([["token", "eyJhbGci...", "is-changed"], ["expires", "in 1 hour"]]); }); } }
    ];

    var tails = {
      good: [
        { caption: "Later, Sam asks for their orders. The client adds a header: <code>Authorization: Bearer eyJhbGci...</code>. Bearer means \"whoever carries this token\".",
          run: function () { return A.fly(stage, "GET /api/orders + Bearer token", "req", client, filter, 1300); } },
        { caption: "The filter checks the signature with the secret key and checks that the token has not expired. Both are fine, so it now knows this is Sam with the role USER.",
          run: function () { fCard.paint([["signature", "matches", "is-changed"], ["expired?", "no", "is-changed"], ["user", "sam (USER)", "is-changed"]]); return A.pulse(filter, 900); } },
        { caption: "Only now does the request reach the controller. The controller and service work exactly as you learned this week.",
          run: function () { return A.fly(stage, "GET /api/orders", "req", filter, server, 1000); } },
        { caption: "<code>200 OK</code> with Sam's orders. Every later request repeats this: send the token, the filter checks it, the controller answers.",
          run: function () { return A.fly(stage, "200 [ orders ]", "res", server, client, 1200); } }
      ],
      none: [
        { caption: "This time the client forgets the header and sends <code>GET /api/orders</code> with no token.",
          run: function () { return A.fly(stage, "GET /api/orders (no token)", "req", client, filter, 1300); } },
        { caption: "The filter cannot tell who is asking. The request never reaches a controller.",
          run: function () { fCard.paint([["token", "missing", "is-wiped"], ["user", "unknown", "is-wiped"]]); return A.pulse(filter, 900); } },
        { caption: "<code>401 Unauthorized</code>: \"I don't know who you are.\" The fix is to log in and send the token.",
          run: function () { return A.fly(stage, "401 Unauthorized", "err", filter, client, 1200); } }
      ],
      edited: [
        { caption: "Someone copies Sam's token and edits the payload to say <code>role: ADMIN</code>. Anyone can read and edit the payload, because it is only base64url text.",
          run: function () { cCard.paint([["token", "eyJ... (role: ADMIN)", "is-wiped"]]); return A.fly(stage, "GET /api/orders + edited token", "req", client, filter, 1300); } },
        { caption: "The filter recalculates the signature from the header and payload with the secret key. The payload changed, so the result no longer matches the signature on the token.",
          run: function () { fCard.paint([["signature", "does not match", "is-wiped"], ["user", "not trusted", "is-wiped"]]); return A.pulse(filter, 900); } },
        { caption: "<code>401 Unauthorized</code>. Without the secret key, nobody can make a valid signature. That is the whole point of signing.",
          run: function () { return A.fly(stage, "401 Unauthorized", "err", filter, client, 1200); } }
      ],
      forbidden: [
        { caption: "Sam sends a valid token, but asks to delete a user: <code>DELETE /api/users/5</code>. Only ADMIN may do that.",
          run: function () { return A.fly(stage, "DELETE /api/users/5 + Bearer token", "req", client, filter, 1300); } },
        { caption: "The token is genuine, so the filter knows this is Sam. Sam's role is USER, and this path needs ADMIN.",
          run: function () { fCard.paint([["signature", "matches", "is-changed"], ["user", "sam (USER)", "is-changed"], ["needs", "ADMIN", "is-wiped"]]); return A.pulse(filter, 900); } },
        { caption: "<code>403 Forbidden</code>: \"I know who you are, and you are not allowed to do this.\" Logging in again will not help.",
          run: function () { return A.fly(stage, "403 Forbidden", "err", filter, client, 1200); } }
      ]
    };

    var labels = { good: "Valid token", none: "No token", edited: "Edited token", forbidden: "Wrong role" };
    var btns = {};
    var group = h("span", { style: { display: "inline-flex", gap: ".3rem", flexWrap: "wrap" } });
    Object.keys(labels).forEach(function (k) {
      btns[k] = h("button", { type: "button", class: "btn btn--sm", text: labels[k] });
      btns[k].addEventListener("click", function () { setMode(k); });
      group.appendChild(btns[k]);
    });
    var p = A.player({
      title: b.title || "Log in once, send the token every time",
      extraLeft: group,
      steps: function () { return login.concat(tails[mode]); },
      reset: reset
    });
    function setMode(m) {
      if (p.isBusy()) return;
      mode = m;
      Object.keys(btns).forEach(function (k) { btns[k].className = "btn btn--sm" + (k === m ? " btn--good" : ""); });
      p.reset();
    }
    setMode("good");
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
  };

  // ======================= Decode a token =======================
  function b64urlDecode(s) {
    var t = s.replace(/-/g, "+").replace(/_/g, "/");
    while (t.length % 4) t += "=";
    var bin = atob(t);
    try { return decodeURIComponent(escape(bin)); } catch (e) { return bin; }
  }

  function when(sec) {
    var d = new Date(sec * 1000);
    if (isNaN(d.getTime())) return "";
    return d.toUTCString().replace(" GMT", " UTC");
  }

  S.anims.jwtDecode = function (b) {
    var head = h("div", { class: "block__head" }, h("span", { class: "block__kind", text: "Try it" }), h("h3", { text: b.title || "Decode a token" }));
    var ta = h("textarea", { spellcheck: "false", rows: "4", "aria-label": "Token to decode", style: { width: "100%", fontFamily: "var(--mono)", fontSize: ".82rem" } });
    ta.value = TOKEN;
    var colored = h("div", { class: "mono", style: { wordBreak: "break-all", fontSize: ".85rem", margin: ".5rem 0", lineHeight: "1.5" } });
    var out = h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: ".6rem" } });
    var fbEl = h("div", { class: "fb", hidden: true });
    var btnReset = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Use the example" });
    head.appendChild(h("div", { class: "block__actions" }, btnReset));

    function panel(title, color, bodyHtml) {
      return h("div", { style: { border: "1px solid var(--line)", borderTop: "4px solid " + color, borderRadius: "8px", padding: ".5rem .6rem", background: "#fff" } },
        h("div", { style: { fontWeight: "700", fontSize: ".82rem", color: color, marginBottom: ".3rem" }, text: title }),
        h("div", { html: bodyHtml }));
    }

    function decode() {
      var raw = ta.value.trim();
      colored.innerHTML = ""; out.innerHTML = ""; fbEl.hidden = true;
      if (!raw) return;
      var parts = raw.split(".");
      parts.forEach(function (pt, i) {
        if (i) colored.appendChild(h("span", { text: "." , style: { fontWeight: "700" } }));
        colored.appendChild(h("span", { text: pt, style: { color: PART_COLORS[i] || "inherit" } }));
      });
      if (parts.length !== 3) {
        fbEl.className = "fb fb--bad"; fbEl.hidden = false;
        fbEl.innerHTML = "A JWT has exactly three parts separated by dots. This has " + parts.length + ".";
        return;
      }
      var header, payload;
      try {
        header = JSON.parse(b64urlDecode(parts[0]));
        payload = JSON.parse(b64urlDecode(parts[1]));
      } catch (e) {
        fbEl.className = "fb fb--bad"; fbEl.hidden = false;
        fbEl.innerHTML = "The header or payload is not valid base64url JSON, so this is not a JWT (or a piece is missing).";
        return;
      }
      var notes = [];
      ["iat", "exp"].forEach(function (k) {
        if (typeof payload[k] === "number") notes.push("<code>" + k + "</code> " + (k === "iat" ? "(issued at)" : "(expires)") + ": " + S.esc(when(payload[k])));
      });
      out.appendChild(panel("Header", PART_COLORS[0], "<pre class=\"mono\" style=\"margin:0;white-space:pre-wrap\">" + S.esc(JSON.stringify(header, null, 2)) + "</pre><p style=\"font-size:.82rem;margin:.3rem 0 0\">Which signing method was used.</p>"));
      out.appendChild(panel("Payload", PART_COLORS[1], "<pre class=\"mono\" style=\"margin:0;white-space:pre-wrap\">" + S.esc(JSON.stringify(payload, null, 2)) + "</pre>" +
        (notes.length ? "<p style=\"font-size:.82rem;margin:.3rem 0 0\">" + notes.join("<br>") + "</p>" : "") +
        "<p style=\"font-size:.82rem;margin:.3rem 0 0\">The claims: who this is and what they may do. Anyone can read this.</p>"));
      out.appendChild(panel("Signature", PART_COLORS[2], "<p style=\"font-size:.82rem;margin:0\">Not readable text. The server made it from the header, the payload and its secret key. Only the server can check it, and a token with any edited character fails that check.</p>"));
    }
    ta.addEventListener("input", decode);
    btnReset.addEventListener("click", function () { ta.value = TOKEN; decode(); });
    decode();
    return h("div", { class: "block" }, head,
      b.intro ? h("p", { class: "block__intro", html: b.intro }) : null,
      ta, colored, fbEl, out);
  };
})(window.SBW);
