/* anim-dto.js: animations for Friday. dtoShield shows what goes wrong when the entity is the API contract
   and how DTOs fix it. searchBind shows Spring filling a search record from the query string.
   jsonLoop shows two entities that point at each other looping forever in JSON, and the DTO fix. */
(function (S) {
  "use strict";
  var h = S.h, A = S.anim;

  function card(rows) {
    // rows: [[name, value, cls]]
    var c = h("div", { class: "rec-card", style: { marginTop: ".3rem", textAlign: "left" } });
    c.paint = function (list) {
      c.innerHTML = "";
      list.forEach(function (r) {
        c.appendChild(h("div", { class: r[2] || "" }, h("b", { text: r[0] }), h("span", { text: r[1] })));
      });
    };
    c.paint(rows || []);
    return c;
  }

  // ======================= Entity as the contract vs DTOs =======================
  S.anims.dtoShield = function (b) {
    var mode = "entity";
    var stage = A.stage("", 360);
    var cCard = card(), mCard = card();
    var client = A.node(stage, { id: "client", x: 15, y: 50, icon: "🧑‍💻", name: "Client", sub: "Insomnia or a front end", extra: cCard });
    var mid = A.node(stage, { id: "mid", x: 49, y: 50, icon: "☕", name: "MovieController", sub: "takes and returns Movie", extra: mCard });
    var tb = h("tbody");
    var dbNode = A.node(stage, { id: "db", x: 84, y: 50, icon: "🗄️", name: "movie table", sub: "in MySQL",
      extra: h("table", { class: "fake-table", style: { marginTop: ".3rem" } }, h("thead", null, h("tr", null, h("th", { text: "id" }), h("th", { text: "title" }))), tb) });
    client.style.minWidth = "200px"; mid.style.minWidth = "210px"; dbNode.style.minWidth = "170px";
    var subEl = S.$(".node__sub", mid);
    var rows;

    function paintTable() {
      tb.innerHTML = "";
      rows.forEach(function (r) { tb.appendChild(h("tr", { class: r.cls || "" }, h("td", { class: "mono", text: String(r.id) }), h("td", { text: r.title }))); });
    }
    var body = [["\"id\"", "2"], ["\"title\"", "\"Cats\""], ["\"director\"", "\"Tom Hooper\""], ["\"releaseYear\"", "2019"], ["\"internalNotes\"", "\"hi\""]];

    function reset() {
      S.$$(".token", stage).forEach(function (t) { t.remove(); });
      rows = [{ id: 1, title: "Alien" }, { id: 2, title: "Arrival" }, { id: 3, title: "Coco" }];
      paintTable();
      cCard.paint([["body", "(nothing sent yet)"]]);
      mCard.paint([]);
      subEl.textContent = mode === "entity" ? "takes and returns Movie" : "takes MovieCreateRequest, returns MovieResponse";
    }

    var entitySteps = [
      { caption: "A client sends <code>POST /api/movies</code>. Look at the body: it includes <code>\"id\": 2</code> and an <code>internalNotes</code> field. Nothing stops it, because the controller takes the <code>Movie</code> entity as its <code>@RequestBody</code>.",
        run: function () { cCard.paint(body.map(function (r) { return [r[0], r[1], r[0] === "\"id\"" || r[0] === "\"internalNotes\"" ? "is-wiped" : ""]; })); return A.fly(stage, "POST /api/movies", "req", client, mid, 1300); } },
      { caption: "Spring copies <b>every</b> matching JSON field onto a <code>Movie</code> object, the id and the staff-only notes included.",
        run: function () { mCard.paint([["id", "2", "is-wiped"], ["title", "Cats"], ["director", "Tom Hooper"], ["releaseYear", "2019"], ["internalNotes", "hi", "is-wiped"]]); return A.pulse(mid, 800); } },
      { caption: "<code>save()</code> sees an id that already exists, so it <b>updates movie 2</b> instead of adding a new movie. Arrival is gone. The client just overwrote someone else's data.",
        run: function () {
          return A.fly(stage, "save(movie)", "err", mid, dbNode, 1200).then(function () { rows[1] = { id: 2, title: "Cats", cls: "is-changed" }; paintTable(); return A.pulse(dbNode, 700); });
        } },
      { caption: "Then someone calls <code>GET /api/movies/2</code>. The controller returns the entity, so <b>every</b> field goes out as JSON, <code>internalNotes</code> too. Fields meant for staff now leak to anyone.",
        run: function () {
          return A.fly(stage, "200 OK { ...internalNotes }", "err", mid, client, 1300).then(function () {
            cCard.paint([["id", "2"], ["title", "\"Cats\""], ["director", "\"Tom Hooper\""], ["releaseYear", "2019"], ["internalNotes", "\"hi\"", "is-wiped"]]);
          });
        } },
      { caption: "One more trap: rename a field in the entity and the JSON name changes with it. Every front end that reads the old name breaks. The entity is shaped for the <b>table</b>, so it makes a poor promise to clients.",
        run: function () { return A.pulse(client, 900); } }
    ];

    var dtoSteps = [
      { caption: "Same request, same sneaky body. This time the controller takes a <code>MovieCreateRequest</code> record.",
        run: function () { cCard.paint(body.map(function (r) { return [r[0], r[1]]; })); return A.fly(stage, "POST /api/movies", "req", client, mid, 1300); } },
      { caption: "The record only has <code>title</code>, <code>director</code>, <code>releaseYear</code> and <code>rating</code>. Spring ignores JSON fields that have no matching component, so <code>id</code> and <code>internalNotes</code> are dropped at the door.",
        run: function () {
          mCard.paint([["title", "Cats"], ["director", "Tom Hooper"], ["releaseYear", "2019"], ["rating", "null"], ["id", "ignored", "is-wiped"], ["internalNotes", "ignored", "is-wiped"]]);
          return A.pulse(mid, 900);
        } },
      { caption: "The mapper builds a brand new <code>Movie</code> with a <code>null</code> id. <code>save()</code> inserts a new row and MySQL picks id 4. Movie 2 is safe.",
        run: function () {
          return A.fly(stage, "save(toEntity(request))", "req", mid, dbNode, 1300).then(function () { rows.push({ id: 4, title: "Cats", cls: "is-new" }); paintTable(); return A.pulse(dbNode, 700); });
        } },
      { caption: "<code>toResponse</code> copies only the fields clients should see into a <code>MovieResponse</code>. <code>internalNotes</code> never leaves the server.",
        run: function () {
          return A.fly(stage, "201 { id: 4, title, ... }", "res", mid, client, 1300).then(function () {
            cCard.paint([["id", "4"], ["title", "\"Cats\""], ["director", "\"Tom Hooper\""], ["releaseYear", "2019"], ["rating", "null"]]);
          });
        } },
      { caption: "Now you can rename or add entity fields whenever you like. Only the mapper changes. The JSON your clients rely on stays exactly the same.",
        run: function () { return A.pulse(mid, 900); } }
    ];

    var btnEntity = h("button", { type: "button", class: "btn btn--sm btn--good", text: "Entity in and out" });
    var btnDto = h("button", { type: "button", class: "btn btn--sm", text: "With DTOs" });
    var p = A.player({
      title: b.title || "What gets in, what gets out",
      extraLeft: h("span", { style: { display: "inline-flex", gap: ".3rem" } }, btnEntity, btnDto),
      steps: function () { return mode === "entity" ? entitySteps : dtoSteps; },
      reset: reset
    });
    function setMode(m) {
      if (p.isBusy()) return;
      mode = m;
      btnEntity.className = "btn btn--sm" + (m === "entity" ? " btn--good" : "");
      btnDto.className = "btn btn--sm" + (m === "dto" ? " btn--good" : "");
      p.reset();
    }
    btnEntity.addEventListener("click", function () { setMode("entity"); });
    btnDto.addEventListener("click", function () { setMode("dto"); });
    setMode("entity");
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
  };

  // ======================= Query string to a search record =======================
  S.anims.searchBind = function (b) {
    var stage = A.stage("", 340);
    var urlBox = h("div", { class: "mono", style: { marginTop: ".3rem", fontSize: ".85rem" }, text: "GET /api/movies?director=Nolan&minYear=2010&minRating=8" });
    var url = A.node(stage, { id: "url", x: 50, y: 16, icon: "🔗", name: "The request", extra: urlBox });
    var rec = card();
    var recNode = A.node(stage, { id: "rec", x: 50, y: 70, icon: "📦", name: "MovieSearchParams params", sub: "the controller's only parameter", extra: rec });
    recNode.style.minWidth = "280px";
    var vals;
    function paint() { rec.paint(vals.map(function (v) { return [v[0] + " " + v[1], v[2], v[3]]; })); }
    function setVal(name, value, cls) { vals.forEach(function (v) { if (v[1] === name) { v[2] = value; v[3] = cls; } }); paint(); }
    function reset() {
      S.$$(".token", stage).forEach(function (t) { t.remove(); });
      vals = [["String", "title", "?", ""], ["String", "director", "?", ""], ["Integer", "minYear", "?", ""], ["Integer", "maxYear", "?", ""], ["Double", "minRating", "?", ""]];
      paint();
    }
    reset();
    var steps = [
      { caption: "A client asks for Nolan movies from 2010 on, rated 8 or more. Three filters are in the URL. <code>title</code> and <code>maxYear</code> are left out.",
        run: function () { return A.pulse(url, 900); } },
      { caption: "The controller method asks for one <code>MovieSearchParams</code>. Spring builds it by matching each query param <b>name</b> to a record component with the same name.",
        run: function () { return A.pulse(recNode, 800); } },
      { caption: "<code>director=Nolan</code> goes into <code>director</code>.",
        run: function () { return A.fly(stage, "director=Nolan", "req", url, recNode, 1000).then(function () { setVal("director", "\"Nolan\"", "is-changed"); }); } },
      { caption: "<code>minYear=2010</code> goes into <code>minYear</code>. The URL only holds text, so Spring converts <code>\"2010\"</code> into the <code>Integer</code> 2010 for you.",
        run: function () { return A.fly(stage, "minYear=2010", "req", url, recNode, 1000).then(function () { setVal("minYear", "2010", "is-changed"); }); } },
      { caption: "<code>minRating=8</code> becomes the <code>Double</code> 8.0.",
        run: function () { return A.fly(stage, "minRating=8", "req", url, recNode, 1000).then(function () { setVal("minRating", "8.0", "is-changed"); }); } },
      { caption: "Nothing came for <code>title</code> or <code>maxYear</code>, so they stay <code>null</code>. That is why the types are <code>Integer</code> and <code>Double</code> instead of <code>int</code> and <code>double</code>: <code>null</code> means \"no filter\".",
        run: function () { setVal("title", "null", "is-wiped"); setVal("maxYear", "null", "is-wiped"); return A.wait(700); } },
      { caption: "The service skips every filter that is <code>null</code>. Need a sixth filter next week? Add one component to the record. The controller method does not change at all.",
        run: function () { return A.pulse(recNode, 900); } }
    ];
    var p = A.player({ title: b.title || "Watch Spring fill a search record", steps: function () { return steps; }, reset: reset });
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
  };
  // ======================= Entities that point at each other loop forever in JSON =======================
  S.anims.jsonLoop = function (b) {
    var mode = "entity";
    var stage = A.stage("", 380);
    var pane = h("pre", { class: "code", style: { margin: ".3rem 0 0", maxHeight: "190px", overflow: "hidden", fontSize: ".78rem", textAlign: "left", whiteSpace: "pre" } });
    var depthEl = h("div", { class: "mono", style: { marginTop: ".3rem", fontSize: ".85rem" } });
    var client = A.node(stage, { id: "client", x: 22, y: 50, icon: "🧑‍💻", name: "Client", sub: "what arrives", extra: h("div", null, pane, depthEl) });
    var ctrl = A.node(stage, { id: "ctrl", x: 78, y: 50, icon: "☕", name: "AuthorController", sub: "returns the Author entity" });
    client.style.minWidth = "330px"; client.style.maxWidth = "360px"; ctrl.style.minWidth = "200px";
    var subEl = S.$(".node__sub", ctrl);
    var lines;
    function paint() { pane.textContent = lines.join("\n"); pane.scrollTop = pane.scrollHeight; }
    function add(arr) { lines = lines.concat(arr); paint(); }
    function pad(n) { return new Array(n + 1).join("  "); }
    function reset() {
      S.$$(".token", stage).forEach(function (t) { t.remove(); });
      lines = ["(nothing yet)"]; paint();
      depthEl.textContent = "";
      depthEl.style.color = "";
      subEl.textContent = mode === "entity" ? "returns the Author entity" : "returns AuthorResponse and BookResponse";
    }
    function author(d) { return [pad(d) + "{ \"id\": 1, \"name\": \"Octavia Butler\",", pad(d) + "  \"books\": ["]; }
    function book(d) { return [pad(d) + "{ \"id\": 1, \"title\": \"Kindred\",", pad(d) + "  \"author\":"]; }

    var entitySteps = [
      { caption: "The client asks for one author with <code>GET /api/authors/1</code>. The controller returns the <code>Author</code> entity itself.",
        run: function () { lines = []; paint(); return A.fly(stage, "GET /api/authors/1", "req", client, ctrl, 1100); } },
      { caption: "Jackson, the library that turns Java objects into JSON, writes every field it finds. It writes the author, then starts on the <code>books</code> list.",
        run: function () { add(author(0)); depthEl.textContent = "depth: 2"; return A.pulse(ctrl, 700); } },
      { caption: "Each book has an <code>author</code> field, so Jackson writes the author again inside the book.",
        run: function () { add(book(2)); add(author(3)); depthEl.textContent = "depth: 5"; return A.pulse(ctrl, 700); } },
      { caption: "That author has the same books, which have the same author, which has the same books. It never ends on its own.",
        run: function () {
          var d = 5, k = 0;
          function more() {
            if (k >= 4) return A.wait(200);
            add(book(Math.min(d, 9))); add(author(Math.min(d + 1, 9)));
            d += 3; k++; depthEl.textContent = "depth: " + d;
            return A.wait(380).then(more);
          }
          return more();
        } },
      { caption: "Jackson keeps going until it is 1000 levels deep, then gives up with an error. The answer to the client has already started, so the client gets a long, cut off piece of JSON that no program can read.",
        run: function () {
          add(["      ...", "      (about 36,000 characters later the text just stops)"]);
          depthEl.textContent = "Document nesting depth (1001) exceeds the maximum allowed (1000)";
          depthEl.style.color = "var(--bad)";
          return A.fly(stage, "broken JSON", "err", ctrl, client, 1200).then(function () { return A.pulse(client, 700); });
        } },
      { caption: "The cause is two entities that point at each other: <code>Author.books</code> and <code>Book.author</code>. Switch to <b>Return DTOs</b> to see the fix.",
        run: function () { return A.wait(300); } }
    ];

    var dtoSteps = [
      { caption: "Same request, <code>GET /api/authors/1</code>. This time the controller returns an <code>AuthorResponse</code> record.",
        run: function () { lines = []; paint(); return A.fly(stage, "GET /api/authors/1", "req", client, ctrl, 1100); } },
      { caption: "<code>AuthorResponse</code> has only <code>id</code> and <code>name</code>. There is no list of books to follow, so Jackson finishes right away.",
        run: function () {
          return A.fly(stage, "200 OK", "res", ctrl, client, 1000).then(function () {
            add(["{ \"id\": 1, \"name\": \"Octavia Butler\" }"]); depthEl.textContent = "depth: 1, done"; depthEl.style.color = "var(--good)";
          });
        } },
      { caption: "Want the books? Ask the nested endpoint <code>GET /api/authors/1/books</code>.",
        run: function () { return A.fly(stage, "GET /api/authors/1/books", "req", client, ctrl, 1100); } },
      { caption: "Each <code>BookResponse</code> points back to its author with just <code>authorId</code>, a plain number. A number has nothing inside it to follow, so nothing loops.",
        run: function () {
          return A.fly(stage, "200 OK", "res", ctrl, client, 1000).then(function () {
            add(["", "[", "  { \"id\": 1, \"title\": \"Kindred\", \"publishedYear\": 1979, \"authorId\": 1 },", "  { \"id\": 2, \"title\": \"Parable of the Sower\", \"publishedYear\": 1993, \"authorId\": 1 }", "]"]);
            depthEl.textContent = "depth: 2, done";
          });
        } },
      { caption: "The entities still point at each other inside your app, and that is fine. The DTOs decide what leaves, and the mapper copies only an id across the link.",
        run: function () { return A.pulse(client, 800); } }
    ];

    var btnEntity = h("button", { class: "btn btn--sm", type: "button", text: "Return the entity" });
    var btnDto = h("button", { class: "btn btn--sm", type: "button", text: "Return DTOs" });
    var p = A.player({
      title: b.title || "Why the JSON never ends",
      extraLeft: h("span", { style: { display: "inline-flex", gap: ".3rem" } }, btnEntity, btnDto),
      steps: function () { return mode === "entity" ? entitySteps : dtoSteps; },
      reset: reset
    });
    function setMode(m) {
      if (p.isBusy()) return;
      mode = m;
      btnEntity.className = "btn btn--sm" + (m === "entity" ? " btn--good" : "");
      btnDto.className = "btn btn--sm" + (m === "dto" ? " btn--good" : "");
      p.reset();
    }
    btnEntity.addEventListener("click", function () { setMode("entity"); });
    btnDto.addEventListener("click", function () { setMode("dto"); });
    setMode("entity");
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
  };
})(window.SBW);
