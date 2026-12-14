/* anim-http.js: animations and interactive labs for HTTP, REST and MVC. */
(function (S) {
  "use strict";
  var h = S.h, A = S.anim;

  // ---------- shared fake data (matches the recipe API students run on Monday) ----------
  var SEED = [
    ["Tomato Soup", "tomatoes, onion, garlic, vegetable broth, olive oil, basil"],
    ["Chicken Noodle Soup", "chicken, egg noodles, carrots, celery, onion, garlic, chicken broth"],
    ["Tomato Basil Pasta", "tomatoes, pasta, garlic, basil, olive oil, parmesan"],
    ["Chocolate Chip Cookies", "flour, butter, sugar, eggs, vanilla, chocolate chips, baking soda, salt"],
    ["Cornbread", "cornmeal, flour, milk, eggs, butter, sugar, baking powder, salt"],
    ["Minestrone Soup", "tomatoes, beans, pasta, carrots, celery, onion, garlic, vegetable broth"],
    ["Brownies", "chocolate, flour, butter, eggs, sugar, vanilla, salt"],
    ["Mac and Cheese", "macaroni, cheddar cheese, milk, butter, flour, salt, pepper"],
    ["Pancakes", "flour, milk, eggs, butter, sugar, baking powder, salt, maple syrup"],
    ["Poha", "flattened rice, onion, potato, peanuts, mustard seeds, turmeric, curry leaves, cilantro, lime"],
    ["Sambar", "toor dal, drumstick, carrot, tomato, onion, tamarind, sambar powder, mustard seeds, curry leaves"],
    ["Chana Masala", "chickpeas, onion, tomato, ginger, garlic, cumin, coriander, garam masala, cilantro"],
    ["Rajma", "kidney beans, onion, tomato, ginger, garlic, cumin, red chili powder, garam masala, cilantro"],
    ["Lemon Rice", "rice, lemon juice, peanuts, mustard seeds, turmeric, curry leaves, green chili, cilantro"],
    ["Dhokla", "gram flour, yogurt, ginger, green chili, eno, mustard seeds, curry leaves, cilantro, sugar"],
    ["Avial", "mixed vegetables, coconut, yogurt, green chili, curry leaves, coconut oil, cumin"],
    ["Upma", "semolina, onion, ginger, green chili, mustard seeds, urad dal, curry leaves, cilantro, ghee"],
    ["Masala Dosa", "rice, urad dal, potato, onion, mustard seeds, turmeric, curry leaves, oil, salt"]
  ];
  var INSTR = {
    1: "Saute onion and garlic in olive oil. Add tomatoes and broth, simmer 20 minutes, then blend until smooth.",
    2: "Simmer chicken in broth with vegetables until tender. Shred chicken, return to pot, and cook noodles until done.",
    3: "Cook pasta. Saute garlic in olive oil, add tomatoes, toss with pasta, basil, and parmesan.",
    4: "Cream butter and sugar, mix in eggs and vanilla, fold in dry ingredients and chips, bake at 350F for 10-12 minutes."
  };
  var STAMP = "2026-12-14T09:00:00";
  function rec(id) {
    return { id: id, name: SEED[id - 1][0], ingredients: SEED[id - 1][1], instructions: INSTR[id] || "See the recipe.", createdAt: STAMP, updatedAt: STAMP };
  }
  S.fakeRecipes = function (n) { var out = []; for (var i = 1; i <= n; i++) out.push(rec(i)); return out; };
  S.seedRecipes = SEED;
  function json(o) { return JSON.stringify(o, null, 2); }
  function short(s, n) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }

  function tableEl(rows, opts) {
    opts = opts || {};
    var tb = h("tbody");
    rows.forEach(function (r) {
      tb.appendChild(h("tr", { "data-id": r.id },
        h("td", { class: "mono", text: String(r.id) }),
        h("td", { "data-col": "name", text: r.name }),
        h("td", { "data-col": "ingredients", text: short(r.ingredients, opts.cut || 34) })));
    });
    return h("table", { class: "fake-table" },
      h("caption", { text: opts.caption || "recipe table (on the server)" }),
      h("thead", null, h("tr", null, h("th", { text: "id" }), h("th", { text: "name" }), h("th", { text: "ingredients" }))),
      tb);
  }

  function blockShell(title, intro) {
    var wrap = h("div", { class: "block anim" });
    var head = h("div", { class: "block__head" }, h("h3", { text: title }));
    wrap.appendChild(head);
    if (intro) wrap.appendChild(h("p", { class: "block__intro", html: intro }));
    return { wrap: wrap, head: head };
  }

  function statusEl(code) {
    var names = { 200: "OK", 201: "Created", 204: "No Content", 400: "Bad Request", 404: "Not Found", 500: "Internal Server Error" };
    return h("span", { class: "status status--" + String(code).charAt(0), text: code + " " + names[code] });
  }

  // ======================= Round trip with DNS =======================
  S.anims.roundTrip = function (b) {
    var stage = A.stage("", 310);
    var screenUrl = h("div", { class: "mini-screen__url", text: " " });
    var screenBody = h("div", { class: "mini-screen__body", text: "" });
    var browser = A.node(stage, { id: "browser", x: 14, y: 58, icon: "💻", name: "Browser", sub: "the client",
      extra: h("div", { class: "mini-screen" }, screenUrl, screenBody) });
    var dns = A.node(stage, { id: "dns", x: 50, y: 16, icon: "📖", name: "DNS server", sub: "the internet's phone book" });
    var serverSub = h("div", { class: "node__sub", text: "Spring Boot app at 203.0.113.7" });
    var server = A.node(stage, { id: "server", x: 85, y: 58, icon: "🖥️", name: "Web server", extra: serverSub });

    function reset() {
      screenUrl.textContent = " ";
      screenBody.textContent = "";
      serverSub.textContent = "Spring Boot app at 203.0.113.7";
      S.$$(".token", stage).forEach(function (t) { t.remove(); });
    }
    var steps = [
      { caption: "You type <code>recipes.example.com/api/recipes/1</code> into the browser. The browser is the <b>client</b>. It knows the site's name, but it does not know where on the internet that site lives.",
        run: function () { screenUrl.textContent = "recipes.example.com/api/recipes/1"; return A.pulse(browser, 900); } },
      { caption: "So the browser asks a <b>DNS server</b>: what is the address for recipes.example.com? DNS works like a phone book that turns names into numbers.",
        run: function () { return A.fly(stage, "recipes.example.com ?", "dns", browser, dns, 1300); } },
      { caption: "DNS answers with an <b>IP address</b>, the server's actual location on the network.",
        run: function () { return A.fly(stage, "203.0.113.7", "dns", dns, browser, 1300); } },
      { caption: "Now the browser sends a <b>request</b> to that address. The request says what it wants: <code>GET /api/recipes/1</code>.",
        run: function () { return A.fly(stage, "GET /api/recipes/1", "req", browser, server, 1500); } },
      { caption: "The <b>web server</b> receives the request. A web server is just a program that listens for requests. Ours is the Spring Boot app, and it goes and finds recipe 1.",
        run: function () { serverSub.textContent = "finding recipe 1..."; return A.pulse(server, 1100).then(function () { serverSub.textContent = "found it, building a response"; }); } },
      { caption: "The server sends back a <b>response</b>: a status code (<code>200 OK</code> means it worked) and a body, written in <b>JSON</b>.",
        run: function () { return A.fly(stage, "200 OK  { JSON }", "res", server, browser, 1500); } },
      { caption: "The browser shows what came back. That is the whole idea: the client asks, the server answers. Every click and every app you use runs this same round trip.",
        run: function () { screenBody.textContent = '{\n  "id": 1,\n  "name": "Tomato Soup"\n}'; serverSub.textContent = "Spring Boot app at 203.0.113.7"; return A.pulse(browser, 800); } }
    ];
    var p = A.player({ title: b.title || "Watch a request make the round trip", steps: function () { return steps; }, reset: reset });
    var wrap = h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
    return wrap;
  };

  // ======================= PUT vs PATCH side by side =======================
  S.anims.putPatch = function (b) {
    var shell = blockShell(b.title || "PUT vs PATCH, side by side",
      b.intro || "All three columns start with the same recipe 2. Press <b>Send</b> in each column and compare what happens to the record.");
    var start = { name: "Chicken Noodle Soup", ingredients: "chicken, egg noodles, carrots, celery, onion, garlic, chicken broth", instructions: "Simmer chicken in broth with vegetables until tender." };
    var cols = [
      { verb: "PUT", label: "PUT with every field", body: { name: "Chicken Soup Deluxe", ingredients: "chicken, noodles, carrots, garlic, broth", instructions: "Simmer for 30 minutes." },
        result: "full", note: "PUT <b>replaces</b> the whole recipe with what you sent. Every field changed. <code>200 OK</code>" },
      { verb: "PATCH", label: "PATCH with one field", body: { name: "Chicken Soup Deluxe" },
        result: "patch", note: "PATCH changes <b>only</b> the fields you send. Ingredients and instructions stayed the same. <code>200 OK</code>" },
      { verb: "PUT", label: "PUT with one field", body: { name: "Chicken Soup Deluxe" },
        result: "wipe", note: "PUT means <b>replace everything</b>, so the missing fields would become empty. Our recipe API protects you: it requires all three fields and answers <code>400 Bad Request</code>. Other APIs might really wipe them." }
    ];
    var grid = h("div", { class: "pp-grid" });
    var resets = [];
    cols.forEach(function (c) {
      var card = h("div", { class: "rec-card" });
      var noteEl = h("div", { class: "caption", style: { minHeight: "4.6rem", fontSize: ".86rem" }, html: "Press Send." });
      function paint(state, classes) {
        card.innerHTML = "";
        ["name", "ingredients", "instructions"].forEach(function (f) {
          card.appendChild(h("div", { class: (classes && classes[f]) || "" }, h("b", { text: f }), h("span", { text: state[f] === "" ? "(empty)" : state[f] })));
        });
      }
      paint(start);
      var send = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Send", style: { marginLeft: "auto" } });
      send.addEventListener("click", function () {
        send.disabled = true;
        var after, cls = {};
        if (c.result === "full") { after = c.body; cls = { name: "is-changed", ingredients: "is-changed", instructions: "is-changed" }; }
        else if (c.result === "patch") { after = { name: c.body.name, ingredients: start.ingredients, instructions: start.instructions }; cls = { name: "is-changed" }; }
        else { after = { name: c.body.name, ingredients: "", instructions: "" }; cls = { name: "is-changed", ingredients: "is-wiped", instructions: "is-wiped" }; }
        A.tween(card, [{ opacity: 1 }, { opacity: 0.25 }], 300).then(function () {
          paint(after, cls);
          return A.tween(card, [{ opacity: 0.25 }, { opacity: 1 }], 350);
        }).then(function () { noteEl.innerHTML = c.note; });
      });
      resets.push(function () { paint(start); send.disabled = false; noteEl.innerHTML = "Press Send."; });
      grid.appendChild(h("div", { class: "pp-col" },
        h("h4", null, h("span", { html: S.verb(c.verb) }), h("span", { text: c.label }), send),
        h("div", { class: "pp-col__label", text: "Request body" }),
        h("pre", { class: "json-view", text: json(c.body) }),
        h("div", { class: "pp-col__label", text: "Recipe 2 on the server" }),
        card, noteEl));
    });
    var resetBtn = h("button", { type: "button", class: "btn btn--ghost btn--sm", text: "Reset" });
    resetBtn.addEventListener("click", function () { resets.forEach(function (f) { f(); }); });
    shell.head.appendChild(h("div", { class: "block__actions" }, resetBtn));
    shell.wrap.appendChild(grid);
    return shell.wrap;
  };

  // ======================= MVC flow =======================
  S.anims.mvcFlow = function (b) {
    var stage = A.stage("", 330);
    var user = A.node(stage, { id: "user", x: 11, y: 50, icon: "🧑‍💻", name: "User", sub: "clicks or sends a request" });
    var ctrl = A.node(stage, { id: "ctrl", x: 47, y: 20, icon: "🚦", name: "Controller", sub: "the traffic cop" });
    var model = A.node(stage, { id: "model", x: 47, y: 80, icon: "🗄️", name: "Model", sub: "the data and its rules" });
    var view = A.node(stage, { id: "view", x: 85, y: 50, icon: "🖼️", name: "View", sub: "what the user sees" });
    function reset() { S.$$(".token", stage).forEach(function (t) { t.remove(); }); }
    var steps = [
      { caption: "A user clicks a link to see recipe 3. That click becomes a request, and the request goes to a <b>Controller</b>.",
        run: function () { return A.fly(stage, "GET /recipes/3", "req", user, ctrl, 1300); } },
      { caption: "The <b>Controller</b> is the traffic cop. It reads the request and decides what should happen next. It does not store data and it does not draw anything.",
        run: function () { return A.pulse(ctrl, 1000); } },
      { caption: "The Controller asks the <b>Model</b> for recipe 3. The Model is the data, plus the rules about that data.",
        run: function () { return A.fly(stage, "give me recipe 3", "req", ctrl, model, 1200); } },
      { caption: "The Model hands the recipe back to the Controller.",
        run: function () { return A.fly(stage, "Recipe { id: 3, ... }", "res", model, ctrl, 1200); } },
      { caption: "The Controller passes that data to the <b>View</b>. The View has one job: present the data.",
        run: function () { return A.fly(stage, "recipe data", "res", ctrl, view, 1200); } },
      { caption: "The View sends the finished result to the user. On a website that is an HTML page. In a REST API like ours, the <b>view is the JSON</b> in the response.",
        run: function () { return A.fly(stage, "HTML page or JSON", "res", view, user, 1400); } }
    ];
    var p = A.player({ title: b.title || "Watch MVC handle one click", steps: function () { return steps; }, reset: reset });
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
  };

  // ======================= Layers flow: controller, service, repository, database =======================
  S.anims.layersFlow = function (b) {
    var stage = A.stage("layers-stage", 470);
    var client = A.node(stage, { id: "client", x: 50, y: 8, icon: "💻", name: "Client", sub: "browser, Insomnia, an app" });
    var ctrl = A.node(stage, { id: "ctrl", x: 50, y: 29, name: "Controller", sub: "speaks HTTP" });
    var svc = A.node(stage, { id: "svc", x: 50, y: 50, name: "Service", sub: "business rules" });
    var repo = A.node(stage, { id: "repo", x: 50, y: 71, name: "Repository", sub: "talks to the database" });
    var db = A.node(stage, { id: "db", x: 50, y: 91, icon: "🗃️", name: "Database", sub: "rows in tables" });
    [ctrl, svc, repo].forEach(function (n) { n.style.minWidth = "200px"; });
    function reset() { S.$$(".token", stage).forEach(function (t) { t.remove(); }); }
    function down(a, bEl, text) { return A.fly(stage, text, "req", a, bEl, 1100); }
    function up(a, bEl, text) { return A.fly(stage, text, "res", a, bEl, 1100); }
    var steps = [
      { caption: "A client sends <code>GET /api/recipes/5</code>. The <b>controller</b> is the only layer that speaks HTTP. It pulls the 5 out of the path.",
        run: function () { return down(client, ctrl, "GET /api/recipes/5"); } },
      { caption: "The controller does not dig for data itself. It calls a method on the <b>service</b>.",
        run: function () { return down(ctrl, svc, "getRecipe(5)"); } },
      { caption: "The <b>service</b> is where the rules live (for example: what should happen if recipe 5 does not exist?). To get the data, it asks the <b>repository</b>.",
        run: function () { return A.pulse(svc, 700).then(function () { return down(svc, repo, "findById(5)"); }); } },
      { caption: "The <b>repository</b> is the only layer that talks to the database. Spring Data JPA writes this SQL for us.",
        run: function () { return down(repo, db, "SELECT * FROM recipe WHERE id = 5"); } },
      { caption: "The database sends back a row.",
        run: function () { return up(db, repo, "row: 5 | Cornbread | ..."); } },
      { caption: "The repository turns that row into a Java object, an <b>entity</b>. This is the <b>model</b>.",
        run: function () { return up(repo, svc, "Recipe object"); } },
      { caption: "The service hands the result back up to the controller.",
        run: function () { return up(svc, ctrl, "Recipe object"); } },
      { caption: "The controller turns it into an HTTP response: a status code and JSON. Notice that each layer only talks to its neighbor.",
        run: function () { return up(ctrl, client, "200 OK + JSON"); } }
    ];
    var p = A.player({ title: b.title || "Follow one request down the layers and back", steps: function () { return steps; }, reset: reset });
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
  };
})(window.SBW);
