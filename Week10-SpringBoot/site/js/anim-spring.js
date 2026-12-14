/* anim-spring.js: animations for dependency injection, beans, entities and tables. */
(function (S) {
  "use strict";
  var h = S.h, A = S.anim;

  function ide(file, lines) {
    var pre = h("pre", { class: "code" });
    var box = h("div", { class: "ide" }, h("div", { class: "ide__bar" }, h("span", { class: "ide__dots", html: "<i></i><i></i><i></i>" }), h("span", { text: file })), pre);
    box.pre = pre;
    box.setLines = function (arr, hot, dim) {
      pre.innerHTML = arr.map(function (ln, i) {
        var cls = (hot && hot.indexOf(i) >= 0) ? "hl" : (dim && dim.indexOf(i) >= 0 ? "dim" : "");
        var html = S.hlJava(ln) || " ";
        return cls ? '<span class="' + cls + '">' + html + "</span>" : html;
      }).join("\n");
    };
    box.setLines(lines || []);
    return box;
  }
  S.ide = ide;

  function stamp(node, text, spring) {
    var old = S.$(".node__stamp", node);
    if (old) old.remove();
    node.appendChild(h("span", { class: "node__stamp" + (spring ? " node__stamp--spring" : ""), text: text }));
  }

  // ======================= DI: build the car by hand vs let Spring do it =======================
  S.anims.diBuild = function (b) {
    var mode = "hand";
    var stage = A.stage("di-stage", 400);
    var box = h("div", { class: "container-box", style: { left: "3%", top: "3%", width: "94%", height: "94%", opacity: "0" } },
      h("span", { class: "container-box__label", text: "Spring container (ApplicationContext)" }));
    stage.appendChild(box);
    var N = {
      car: A.node(stage, { id: "car", x: 50, y: 15, name: "Car", sub: "needs an Engine" }),
      eng: A.node(stage, { id: "eng", x: 50, y: 39, name: "GasolineEngine", sub: "needs a FuelCleaner" }),
      clean: A.node(stage, { id: "clean", x: 50, y: 63, name: "FuelCleaner", sub: "needs OilFilter + FuelSensor" }),
      oil: A.node(stage, { id: "oil", x: 27, y: 87, name: "OilFilter", sub: "needs nothing" }),
      sensor: A.node(stage, { id: "sensor", x: 73, y: 87, name: "FuelSensor", sub: "needs nothing" })
    };
    var wires = [];
    function link(a, bb) { var w = A.wire(stage, N[a], N[bb]); wires.push(w); return w; }

    var handCode = [
      "public static void main(String[] args) {",
      "    OilFilter oilFilter = new OilFilter();",
      "    FuelSensor fuelSensor = new FuelSensor();",
      "    FuelCleaner fuelCleaner = new FuelCleaner(oilFilter, fuelSensor);",
      "    GasolineEngine engine = new GasolineEngine(fuelCleaner);",
      "    Car car = new Car(engine);",
      "    car.start();",
      "",
      "    // and again for the electric car...",
      "    BatteryHealthMonitor bhm = new BatteryHealthMonitor();",
      "    BatteryChecker bc = new BatteryChecker(bhm);",
      "    ElectricEngine electricEngine = new ElectricEngine(bc);",
      "    Car ev = new Car(electricEngine);",
      "    ev.start();",
      "}"
    ];
    var springCode = [
      "@SpringBootApplication",
      "public class Main {",
      "    public static void main(String[] args) {",
      "        ApplicationContext context = SpringApplication.run(Main.class, args);",
      "",
      "        // Spring built the whole tree for us",
      "        Car car = context.getBean(Car.class);",
      "        car.start();",
      "    }",
      "}"
    ];
    var code = ide("Main.java", []);
    var shown = 0;

    function reset() {
      S.$$(".token", stage).forEach(function (t) { t.remove(); });
      wires.forEach(function (w) { w.remove(); }); wires = [];
      Object.keys(N).forEach(function (k) {
        N[k].className = "node is-ghost";
        var st = S.$(".node__stamp", N[k]); if (st) st.remove();
      });
      box.style.opacity = "0";
      shown = 0;
      if (mode === "hand") code.setLines(["public static void main(String[] args) {", "", "}"]);
      else code.setLines(springCode, [], springCode.map(function (_, i) { return i; }));
    }
    function make(k, spring) {
      N[k].className = "node is-made";
      stamp(N[k], spring ? "Spring made it" : "new", spring);
      return A.tween(N[k], [{ transform: "translate(-50%,-50%) scale(.85)" }, { transform: "translate(-50%,-50%) scale(1.06)" }, { transform: "translate(-50%,-50%) scale(1)" }], 380);
    }
    function showHand(n, hot) { code.setLines(handCode.slice(0, n).concat(["}"]), hot); }

    var handSteps = [
      { caption: "A <code>Car</code> needs an <code>Engine</code>. A <code>GasolineEngine</code> needs a <code>FuelCleaner</code>. A <code>FuelCleaner</code> needs an <code>OilFilter</code> and a <code>FuelSensor</code>. You cannot build the top until the bottom exists, so you start at the bottom.",
        run: function () { return A.pulse(N.car, 700); } },
      { caption: "Line 1: <code>new OilFilter()</code>. Easy, it needs nothing.", run: function () { showHand(2, [1]); return make("oil"); } },
      { caption: "<code>new FuelSensor()</code>. Also needs nothing.", run: function () { showHand(3, [2]); return make("sensor"); } },
      { caption: "Now you can make a <code>FuelCleaner</code>, and you have to hand it both parts yourself.",
        run: function () { showHand(4, [3]); link("clean", "oil"); link("clean", "sensor"); return make("clean"); } },
      { caption: "Then the engine, handing it the cleaner.", run: function () { showHand(5, [4]); link("eng", "clean"); return make("eng"); } },
      { caption: "Finally the <code>Car</code>, handing it the engine. Five <code>new</code> calls, in exactly the right order, just to start one car.",
        run: function () { showHand(7, [5, 6]); link("car", "eng"); return make("car"); } },
      { caption: "Want an electric car too? Four more lines. And if <code>FuelCleaner</code> ever needs a new part, every place that builds one has to change. That is the pain. This is the problem dependency injection solves.",
        run: function () { code.setLines(handCode, [8, 9, 10, 11, 12, 13]); return A.wait(900); } }
    ];
    var springSteps = [
      { caption: "Spring Boot starts. It scans your package for classes marked <code>@Component</code> and puts each one on its list of <b>beans</b> to manage.",
        run: function () {
          box.style.opacity = "1";
          code.setLines(springCode, [3]);
          return Object.keys(N).reduce(function (p, k) {
            return p.then(function () { N[k].className = "node"; stamp(N[k], "@Component", true); return A.wait(160); });
          }, Promise.resolve());
        } },
      { caption: "Spring reads each constructor to see what every bean needs. Now it knows the whole tree, and the order to build it in.",
        run: function () { link("car", "eng"); link("eng", "clean"); link("clean", "oil"); link("clean", "sensor"); return A.wait(900); } },
      { caption: "Spring creates the beans for you, bottom first.",
        run: function () {
          return ["oil", "sensor", "clean", "eng", "car"].reduce(function (p, k) { return p.then(function () { return make(k, true).then(function () { return A.wait(120); }); }); }, Promise.resolve());
        } },
      { caption: "As it creates each bean, Spring hands it the beans it needs. Handing a class its dependencies from the outside is called <b>dependency injection</b>. The thing doing the handing is the <b>Spring container</b>.",
        run: function () { wires.forEach(function (w) { w.classList.add("is-solid"); }); return A.fly(stage, "inject", "res", N.oil, N.clean, 700).then(function () { return A.fly(stage, "inject", "res", N.clean, N.eng, 700); }).then(function () { return A.fly(stage, "inject", "res", N.eng, N.car, 700); }); } },
      { caption: "Your code just asks for the finished <code>Car</code>: <code>context.getBean(Car.class)</code>. Zero <code>new</code> calls. In a web app you will not even write that line, because Spring injects beans into your controllers for you.",
        run: function () { code.setLines(springCode, [6, 7]); return A.pulse(N.car, 900); } }
    ];

    var btnHand = h("button", { type: "button", class: "btn btn--sm btn--good", text: "Build it by hand" });
    var btnSpring = h("button", { type: "button", class: "btn btn--sm", text: "Let Spring build it" });
    var p = A.player({
      title: b.title || "Who builds the car?",
      extraLeft: h("span", { style: { display: "inline-flex", gap: ".3rem" } }, btnHand, btnSpring),
      steps: function () { return mode === "hand" ? handSteps : springSteps; },
      reset: reset
    });
    function setMode(m) {
      if (p.isBusy()) return;
      mode = m;
      btnHand.className = "btn btn--sm" + (m === "hand" ? " btn--good" : "");
      btnSpring.className = "btn btn--sm" + (m === "spring" ? " btn--good" : "");
      code.querySelector(".ide__bar span:last-child").textContent = "Main.java (" + (m === "hand" ? "plain Java" : "Spring Boot") + ")";
      p.reset();
    }
    btnHand.addEventListener("click", function () { setMode("hand"); });
    btnSpring.addEventListener("click", function () { setMode("spring"); });
    setMode("hand");
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null,
      h("div", { class: "di-wrap" }, h("div", { class: "di-code" }, code), stage), p.caption);
  };

  // ======================= Advanced: two engines, @Primary and @Qualifier =======================
  S.anims.qualifier = function (b) {
    var stage = A.stage("", 330);
    var car = A.node(stage, { id: "car", x: 50, y: 16, name: "Car", sub: "constructor asks for an <code>Engine</code>" });
    var gas = A.node(stage, { id: "gas", x: 25, y: 58, name: "GasolineEngine", sub: "@Component, implements Engine" });
    var ev = A.node(stage, { id: "ev", x: 75, y: 58, name: "ElectricEngine", sub: "@Component, implements Engine" });
    var errBox = null, wire = null;
    var code = ide("Car.java", []);
    var state = { primary: false, qualifier: false };
    function carLines() {
      return [
        "@Component",
        "public class Car {",
        "    private final Engine engine;",
        "",
        "    @Autowired",
        state.qualifier ? '    public Car(@Qualifier("electricEngine") Engine engine) {' : "    public Car(Engine engine) {",
        "        this.engine = engine;",
        "    }",
        "}"
      ];
    }
    var caption = h("div", { class: "caption", html: "Both engines are beans, and the <code>Car</code> only says it wants <em>an</em> <code>Engine</code>. Press <b>Start the app</b> to see what Spring does." });
    function clear() {
      if (errBox) { errBox.remove(); errBox = null; }
      if (wire) { wire.remove(); wire = null; }
      [car, gas, ev].forEach(function (n) { n.className = "node"; var s = S.$(".node__stamp", n); if (s) s.remove(); });
      S.$$(".token", stage).forEach(function (t) { t.remove(); });
    }
    function paintCode() { code.setLines(carLines(), state.qualifier ? [5] : []); }
    var gasSub = S.$(".node__sub", gas);
    function start() {
      clear();
      gasSub.innerHTML = state.primary ? "<b>@Primary</b> @Component" : "@Component, implements Engine";
      return A.fly(stage, "Engine?", "req", car, gas, 700).then(function () { return A.fly(stage, "Engine?", "req", car, ev, 700); }).then(function () {
        var pick = state.qualifier ? ev : state.primary ? gas : null;
        if (!pick) {
          [gas, ev].forEach(function (n) { n.className = "node is-err"; });
          car.className = "node is-err";
          errBox = h("div", { class: "err-box", text: "APPLICATION FAILED TO START\n\nParameter 0 of constructor in Car required a single bean, but 2 were found:\n  - electricEngine\n  - gasolineEngine" });
          stage.appendChild(errBox);
          caption.innerHTML = "Spring found <b>two</b> beans that fit and refuses to guess. The app will not even start. Try one of the two fixes.";
          return;
        }
        car.className = "node is-made";
        pick.className = "node is-made";
        stamp(pick, "injected", true);
        wire = A.wire(stage, car, pick); wire.classList.add("is-solid");
        caption.innerHTML = state.qualifier
          ? "<code>@Qualifier(\"electricEngine\")</code> names the exact bean the <code>Car</code> wants, so Spring injects the <b>ElectricEngine</b>. A qualifier on the injection point wins over <code>@Primary</code>."
          : "<code>@Primary</code> marks <b>GasolineEngine</b> as the default whenever someone asks for an <code>Engine</code>. That is what your Spring version of the car demo does, which is why the electric engine never shows up there.";
        return A.fly(stage, state.qualifier ? "ElectricEngine" : "GasolineEngine", "res", pick, car, 800);
      });
    }
    var bStart = h("button", { type: "button", class: "btn btn--primary btn--sm", text: "Start the app" });
    var bPrim = h("button", { type: "button", class: "btn btn--sm", text: "Toggle @Primary on GasolineEngine" });
    var bQual = h("button", { type: "button", class: "btn btn--sm", text: "Toggle @Qualifier in Car" });
    var busy = false;
    function guard(fn) { return function () { if (busy) return; busy = true; Promise.resolve(fn()).then(function () { busy = false; }); }; }
    bStart.addEventListener("click", guard(start));
    bPrim.addEventListener("click", guard(function () { state.primary = !state.primary; bPrim.classList.toggle("btn--good", state.primary); paintCode(); return start(); }));
    bQual.addEventListener("click", guard(function () { state.qualifier = !state.qualifier; bQual.classList.toggle("btn--good", state.qualifier); paintCode(); return start(); }));
    paintCode();
    var bar = h("div", { class: "anim__bar" }, h("h3", { text: b.title || "What if there are two engines?" }), h("span", { class: "spacer" }), bStart, bPrim, bQual);
    return h("div", { class: "block anim" }, bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null,
      h("div", { class: "di-wrap" }, h("div", { class: "di-code", style: { minHeight: "0" } }, code), stage), caption);
  };

  // ======================= Entity save: object becomes a row =======================
  S.anims.entitySave = function (b) {
    var stage = A.stage("", 300);
    var objFields = h("div", { class: "rec-card", style: { marginTop: ".3rem" } });
    function paintObj(id) {
      objFields.innerHTML = "";
      [["id", id === null ? "null" : String(id)], ["name", "\"Grilled Cheese\""], ["ingredients", "\"bread, cheddar, butter\""], ["instructions", "\"Butter bread...\""]].forEach(function (f, i) {
        objFields.appendChild(h("div", { class: i === 0 && id !== null ? "is-changed" : "" }, h("b", { text: f[0] }), h("span", { text: f[1] })));
      });
    }
    paintObj(null);
    var obj = A.node(stage, { id: "obj", x: 22, y: 50, name: "Recipe object", sub: "in Java memory", extra: objFields });
    obj.style.minWidth = "240px";
    var rows = S.fakeRecipes(4);
    var tb = h("tbody");
    function paintTable(withNew) {
      tb.innerHTML = "";
      rows.forEach(function (r) { tb.appendChild(h("tr", null, h("td", { class: "mono", text: String(r.id) }), h("td", { text: r.name }))); });
      if (withNew) tb.appendChild(h("tr", { class: "is-new" }, h("td", { class: "mono", text: "5" }), h("td", { text: "Grilled Cheese" })));
    }
    paintTable(false);
    var tableNode = A.node(stage, { id: "tbl", x: 76, y: 50, name: "recipe table", sub: "in the database",
      extra: h("table", { class: "fake-table", style: { marginTop: ".3rem" } }, h("thead", null, h("tr", null, h("th", { text: "id" }), h("th", { text: "name" }))), tb) });
    tableNode.style.minWidth = "230px";
    function reset() { paintObj(null); paintTable(false); S.$$(".token", stage).forEach(function (t) { t.remove(); }); }
    var steps = [
      { caption: "Here is a plain Java object. Because the class is marked <code>@Entity</code>, JPA knows it maps to the <code>recipe</code> table: each field becomes a column. Its <code>id</code> is still <code>null</code>.",
        run: function () { return A.pulse(obj, 900); } },
      { caption: "You call <code>recipeRepository.save(recipe)</code>. Spring Data JPA writes the SQL for you.",
        run: function () { return A.fly(stage, "INSERT INTO recipe (name, ingredients, instructions) VALUES (...)", "req", obj, tableNode, 1600); } },
      { caption: "The database adds a new row and picks the id itself. That is what <code>@GeneratedValue</code> means.",
        run: function () { paintTable(true); return A.pulse(tableNode, 800); } },
      { caption: "JPA copies the new id back onto your object. <code>recipe.getId()</code> now returns 5. You never wrote a line of SQL.",
        run: function () { return A.fly(stage, "id = 5", "res", tableNode, obj, 1000).then(function () { paintObj(5); }); } }
    ];
    var p = A.player({ title: b.title || "Watch save() turn an object into a row", steps: function () { return steps; }, reset: reset });
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null, stage, p.caption);
  };

  // ======================= Thursday: ddl-auto creates and updates tables =======================
  S.anims.ddlAuto = function (b) {
    var fields = [];
    var columns = [];
    var log = h("pre", { class: "json-view", style: { minHeight: "4.5rem", maxHeight: "8rem" }, text: "(Hibernate's SQL log will show up here. Turn on spring.jpa.show-sql=true to see it in your own console.)" });
    var code = ide("Movie.java", []);
    var tb = h("tbody");
    var table = h("table", { class: "fake-table" }, h("caption", { text: "movie table in MySQL" }),
      h("thead", null, h("tr", null, h("th", { text: "column" }), h("th", { text: "type" }), h("th", { text: "note" }))), tb);
    function paintCode(hot) {
      var lines = ["@Entity", "public class Movie {", "    @Id", "    @GeneratedValue(strategy = GenerationType.IDENTITY)", "    private Long id;", ""];
      var hotIdx = [];
      fields.forEach(function (f) { if (f.hot) hotIdx.push(lines.length); lines.push("    private " + f.type + " " + f.name + ";"); });
      lines.push("", "    // constructors, getters and setters...", "}");
      code.setLines(lines, hot === false ? [] : hotIdx);
    }
    function paintTable() {
      tb.innerHTML = "";
      if (!columns.length) { tb.appendChild(h("tr", null, h("td", { colspan: "3", text: "(no table yet)" }))); return; }
      columns.forEach(function (c) {
        tb.appendChild(h("tr", { class: c.cls || "" }, h("td", { class: "mono", text: c.name }), h("td", { class: "mono", text: c.type }), h("td", { text: c.note || "" })));
      });
    }
    function col(name) { for (var i = 0; i < columns.length; i++) if (columns[i].name === name) return columns[i]; return null; }
    function calm() { columns.forEach(function (c) { if (c.cls !== "is-gone") c.cls = ""; }); fields.forEach(function (f) { f.hot = false; }); }
    function reset() {
      fields = [{ type: "String", name: "title" }, { type: "String", name: "director" }, { type: "Integer", name: "releaseYear" }];
      columns = [];
      paintCode(false); paintTable();
      log.textContent = "(Hibernate's SQL log will show up here. Turn on spring.jpa.show-sql=true to see it in your own console.)";
    }
    reset();
    var steps = [
      { caption: "You wrote a <code>Movie</code> entity and set <code>spring.jpa.hibernate.ddl-auto=update</code>. There is no <code>movie</code> table yet. Start the app...",
        run: function () { return A.wait(500); } },
      { caption: "Hibernate (the engine inside Spring Data JPA) sees the entity has no table, so it runs <code>CREATE TABLE</code> for you. Notice the Java name <code>releaseYear</code> became the column <code>release_year</code>.",
        run: function () {
          columns = [{ name: "id", type: "bigint auto_increment", note: "primary key from @Id", cls: "is-new" }, { name: "director", type: "varchar(255)", cls: "is-new" }, { name: "release_year", type: "integer", cls: "is-new" }, { name: "title", type: "varchar(255)", cls: "is-new" }];
          paintTable();
          log.textContent = "create table movie (\n  id bigint not null auto_increment,\n  director varchar(255),\n  release_year integer,\n  title varchar(255),\n  primary key (id)\n) engine=InnoDB";
          return A.wait(700);
        } },
      { caption: "Now you add a new field to the class: <code>private Double rating;</code>",
        run: function () { calm(); fields.push({ type: "Double", name: "rating", hot: true }); paintCode(); paintTable(); return A.wait(500); } },
      { caption: "Restart the app. With <code>update</code>, Hibernate compares the class to the table, notices the missing column, and adds it. Your existing rows stay put.",
        run: function () { columns.push({ name: "rating", type: "float(53)", note: "added by update", cls: "is-new" }); paintTable(); log.textContent = "alter table movie add column rating float(53)"; return A.wait(700); } },
      { caption: "Now delete the <code>director</code> field from the class and restart.",
        run: function () { calm(); fields = fields.filter(function (f) { return f.name !== "director"; }); paintCode(); paintTable(); return A.wait(500); } },
      { caption: "Surprise: the <code>director</code> column is <b>still there</b>. <code>update</code> only ever adds. It never drops a column or a table, because dropping could destroy data. The column just sits there unused.",
        run: function () { var c = col("director"); c.cls = "is-gone"; c.note = "still here, update never drops"; paintTable(); log.textContent = "(nothing: update does not drop columns)"; return A.wait(700); } },
      { caption: "Same thing with a rename. Change <code>title</code> to <code>name</code> and restart: you get a brand new <code>name</code> column, and the old <code>title</code> column stays behind. While you are learning, the easy fix is <code>create-drop</code>, or deleting the table, so Hibernate builds it fresh.",
        run: function () {
          calm();
          fields.forEach(function (f) { if (f.name === "title") { f.name = "name"; f.hot = true; } });
          paintCode();
          columns.push({ name: "name", type: "varchar(255)", note: "added by update", cls: "is-new" });
          var t = col("title"); t.cls = "is-gone"; t.note = "left behind";
          paintTable();
          log.textContent = "alter table movie add column name varchar(255)";
          return A.wait(700);
        } }
    ];
    var p = A.player({ title: b.title || "Watch ddl-auto=update build and change a table", steps: function () { return steps; }, reset: reset });
    return h("div", { class: "block anim" }, p.bar, b.intro ? h("p", { class: "block__intro", html: b.intro }) : null,
      h("div", { class: "di-wrap" }, h("div", null, code), h("div", null, table, h("div", { class: "pp-col__label", text: "SQL that Hibernate ran" }), log)), p.caption);
  };
})(window.SBW);
