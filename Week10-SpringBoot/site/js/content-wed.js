/* content-wed.js: Wednesday. Quiz warm-up, MVC review, dependency injection, then entities, repositories, services and controllers. */
(function (SBW) {
  "use strict";
  SBW.days = SBW.days || [];

  var V = function (v) { return '<span class="verb verb--' + v + '">' + v + "</span>"; };

  var CAR_BY_HAND = `public class Main {
    public static void main(String[] args) {
        OilFilter oilFilter = new OilFilter();
        FuelSensor fuelSensor = new FuelSensor();
        FuelCleaner cleaner = new FuelCleaner(oilFilter, fuelSensor);
        Engine engine = new GasolineEngine(cleaner);
        Car car = new Car(engine);
        car.start();
    }
}`;

  var CAR_SPRING = `@Component
public class Car {

    private final Engine engine;

    @Autowired
    public Car(Engine engine) {
        this.engine = engine;
    }

    public void start() {
        engine.performMaintenance();
        engine.start();
    }
}`;

  var FIELD_INJECTION = `@Component
public class Car {

    @Autowired
    private Engine engine;   // Spring sets this field after it builds the Car
}`;

  var RECIPE_ENTITY = `@Entity
public class Recipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String ingredients;
    private String instructions;

    public Recipe() { }

    // getters and setters for every field
}`;

  var JDBC_VERSION = `public Recipe findById(long id) throws SQLException {
    String sql = "SELECT id, name, ingredients, instructions FROM recipe WHERE id = ?";
    try (Connection conn = dataSource.getConnection();
         PreparedStatement stmt = conn.prepareStatement(sql)) {
        stmt.setLong(1, id);
        try (ResultSet rs = stmt.executeQuery()) {
            if (rs.next()) {
                Recipe recipe = new Recipe();
                recipe.setId(rs.getLong("id"));
                recipe.setName(rs.getString("name"));
                recipe.setIngredients(rs.getString("ingredients"));
                recipe.setInstructions(rs.getString("instructions"));
                return recipe;
            }
            return null;
        }
    }
}`;

  var JPA_VERSION = `public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    List<Recipe> findByNameContaining(String name);

    List<Recipe> findByIngredientsContaining(String ingredients);
}

// That's it. No class to write. Spring builds one for you, and you get:
// findAll(), findById(id), save(recipe), deleteById(id), count() ...`;

  var SERVICE = `@Service
public class RecipeService {

    private final RecipeRepository recipeRepository;

    public RecipeService(RecipeRepository recipeRepository) {
        this.recipeRepository = recipeRepository;
    }

    public List<Recipe> findAll(String name) {
        if (name != null) {
            return recipeRepository.findByNameContaining(name);
        }
        return recipeRepository.findAll();
    }

    public Optional<Recipe> findById(Long id) {
        return recipeRepository.findById(id);
    }

    public Recipe create(Recipe recipe) {
        return recipeRepository.save(recipe);
    }
}`;

  var CONTROLLER = `@RestController
@RequestMapping("/api/recipes")
public class RecipeController {

    private final RecipeService recipeService;

    public RecipeController(RecipeService recipeService) {
        this.recipeService = recipeService;
    }

    @GetMapping
    public List<Recipe> getAll(@RequestParam(required = false) String name) {
        return recipeService.findAll(name);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Recipe> getOne(@PathVariable Long id) {
        return recipeService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Recipe> create(@RequestBody Recipe recipe) {
        Recipe saved = recipeService.create(recipe);
        return ResponseEntity.status(201).body(saved);
    }
}`;

  SBW.days.push({
    id: "wed",
    short: "Wed",
    name: "Wednesday",
    title: "How Spring builds your app",
    blurb: "A quiz to warm up, then dependency injection with the car project, and the four building blocks of a Spring API: entities, repositories, services and controllers.",
    topics: ["Dependency injection", "Entities and repositories", "Services and controllers"],
    sections: [

      // 1 ---------------------------------------------------------------
      {
        id: "quiz",
        nav: "Warm-up quiz",
        title: "Warm-up: HTTP, APIs and REST quiz",
        tag: "Warm-up",
        lead: "<p>A quick look back at Monday and Tuesday. Multiple choice answers check right away. For the short answers, type or think first, then press Show answer.</p>",
        review: "<ul><li>GET reads, POST creates, PUT replaces, PATCH changes part, DELETE removes.</li><li>JSON travels in the body. Headers describe the message.</li><li>DNS turns a name into an IP address.</li><li>The endpoint is the path without the base URL.</li></ul>",
        blocks: [
          {
            type: "mcq", id: "wed-quiz-mc", title: "Multiple choice",
            items: [
              { q: "What does the HTTP verb <code>GET</code> do?", options: ["Sends data to the server", "Updates existing data", "Retrieves data from the server", "Deletes data on the server"], answer: 2, explain: "GET only reads." },
              { q: "Which part of an HTTP request usually holds the JSON data?", options: ["URL", "Header", "Body", "Cookie"], answer: 2, explain: "The body carries the data." },
              { q: "What does this JSON represent?<pre class=\"json-view\">{\n  \"name\": \"Buddy\",\n  \"age\": 3,\n  \"breed\": \"Labrador\"\n}</pre>", options: ["An API", "A dog object", "An endpoint", "A header"], answer: 1, explain: "It's one object describing one dog." },
              { q: "What does the <code>POST</code> verb usually do?", options: ["Reads information from the server", "Creates a new resource on the server", "Deletes a resource", "Changes one field of a resource"], answer: 1, explain: "POST creates. It goes to the collection, like <code>POST /api/dogs</code>, and usually answers 201." },
              { q: "What role do headers play in an HTTP request?", options: ["They store the main data", "They describe information like the content type and login details", "They say which endpoint to call", "They decide the server's IP address"], answer: 1, explain: "Headers are information about the message." },
              { q: "You type <code>happypuppy.com</code> in your browser. What helps your computer find the right server?", options: ["JSON", "API", "DNS", "HTTP"], answer: 2, explain: "DNS looks up the IP address for the name." }
            ]
          },
          {
            type: "typed", id: "wed-quiz-typed", title: "Short answers",
            items: [
              { q: "What does JSON stand for?", accept: ["JavaScript Object Notation", "Java Script Object Notation"], answer: "JavaScript Object Notation." },
              { q: "<code>GET https://happypuppy.com/api/dogs/17</code><br>What is the base URL?", accept: ["https://happypuppy.com", "happypuppy.com", "https://happypuppy.com/"], answer: "<code>https://happypuppy.com</code>" },
              { q: "Same request. What is the endpoint?", accept: ["/api/dogs/17", "GET /api/dogs/17", "api/dogs/17"], answer: "<code>/api/dogs/17</code> (with GET, that's the endpoint <code>GET /api/dogs/17</code>)." },
              { q: "You want to update just a user's profile picture. Which HTTP verb fits best?", accept: ["PATCH", "PUT"], answer: "<b>PATCH</b> is the best fit, since only one field changes.", explain: "PUT is also defensible if your API always sends the whole user. Either answer counts here." }
            ]
          },
          {
            type: "reveal", id: "wed-quiz-rest", title: "In your own words",
            items: [{ q: "What is a REST API?", a: "One good answer: an API that follows REST habits. Resources are nouns in the URL (<code>/api/dogs</code>), HTTP verbs say the action, status codes say how it went, each request stands on its own, and data usually travels as JSON." }]
          }
        ]
      },

      // 2 ---------------------------------------------------------------
      {
        id: "mvc-review",
        nav: "MVC review",
        title: "Review: MVC and the layers",
        lead: "<p>Yesterday a request went <b>controller</b> to <b>service</b> to <b>repository</b> to the database, and back. Today you'll write each of those classes. First, a quick check that the map is clear.</p>",
        review: "<ul><li>Controller: HTTP in and out.</li><li>Service: business rules.</li><li>Repository: database access.</li><li>Entity: a Java class that matches a table. It's part of the model.</li></ul>",
        blocks: [
          { type: "anim", name: "layersFlow", title: "One more trip down the layers" },
          {
            type: "match", id: "wed-review-match", title: "Put each class in its layer", codeChips: true,
            chips: [["RecipeController", "controller"], ["RecipeService", "service"], ["RecipeRepository", "repository"], ["Recipe", "model"], ["@GetMapping", "controller"], ["findByNameContaining", "repository"]],
            targets: [{ id: "controller", label: "Controller" }, { id: "service", label: "Service" }, { id: "repository", label: "Repository" }, { id: "model", label: "Model (entity)" }],
            explain: "Names usually tell you the layer. Spring projects use these names on purpose."
          }
        ]
      },

      // 3 ---------------------------------------------------------------
      {
        id: "di-problem",
        nav: "The problem DI solves",
        title: "Building a car by hand",
        lead: "<p>A <code>Car</code> needs an <code>Engine</code>. A <code>GasolineEngine</code> needs a <code>FuelCleaner</code>. A <code>FuelCleaner</code> needs an <code>OilFilter</code> and a <code>FuelSensor</code>. Something has to build all of them, in the right order, and hand each one to the next.</p><p>A class that needs another class to do its job has a <b>dependency</b>. Handing it that dependency from outside, instead of letting it build its own, is called <b>dependency injection</b> (DI).</p>",
        review: "<ul><li>A <b>dependency</b> is an object your class needs to do its job.</li><li><b>Dependency injection</b>: the class receives its dependencies (usually through the constructor) instead of creating them with <code>new</code>.</li><li>By hand, <code>main</code> has to build the whole tree in the right order.</li><li>Spring can build the tree for you. It keeps the objects it built in its <b>container</b>.</li></ul>",
        blocks: [
          { type: "code", file: "Main.java (by hand)", code: CAR_BY_HAND, title: "The painful version" },
          {
            type: "reveal", id: "wed-di-pain", title: "What hurts here?",
            items: [
              { q: "You want an electric car instead. What has to change in <code>main</code>?", a: "You build a <code>BatteryHealthMonitor</code>, then a <code>BatteryChecker</code>, then an <code>ElectricEngine</code>, and pass that to <code>Car</code>. Every layer of the tree is your job." },
              { q: "Now imagine 40 classes, each needing two or three others. What goes wrong?", a: "<code>main</code> becomes a wall of <code>new</code>, the order matters, and one new constructor argument means fixing every place that builds that class." }
            ]
          },
          { type: "anim", name: "diBuild", title: "By hand vs letting Spring do it", intro: "Try both modes and watch who builds the tree." },
          { type: "tip", kind: "key", html: "The classes didn't change. A <code>Car</code> still asks for an <code>Engine</code> in its constructor. What changed is <i>who</i> builds everything: you, or Spring." }
        ]
      },

      // 4 ---------------------------------------------------------------
      {
        id: "autowired",
        nav: "@Component and @Autowired",
        title: "@Component and @Autowired",
        lead: "<p>Two annotations make Spring build the tree for you:</p><ul><li><code>@Component</code> on a class says \"Spring, please create one of these and keep it.\" An object Spring creates and keeps is called a <b>bean</b>.</li><li><code>@Autowired</code> says \"Spring, fill this in with a bean you already have.\" Put it on the constructor, and Spring passes the right beans in.</li></ul>",
        review: "<ul><li><code>@Component</code>: Spring makes a bean of this class.</li><li>A <b>bean</b> is an object Spring creates and manages.</li><li><code>@Autowired</code>: Spring injects a matching bean. On a constructor, Spring passes in every argument.</li><li>If a class has only one constructor, Spring uses it even without <code>@Autowired</code>.</li><li><code>@Service</code>, <code>@Repository</code> and <code>@RestController</code> are special kinds of <code>@Component</code>.</li></ul>",
        blocks: [
          {
            type: "codeFill", id: "wed-car-fill", title: "Let Spring build the Car", file: "Car.java",
            code: "[[0]]\npublic class Car {\n\n    private final Engine engine;\n\n    [[1]]\n    public Car([[2]] engine) {\n        this.engine = engine;\n    }\n\n    public void start() {\n        engine.performMaintenance();\n        engine.start();\n    }\n}",
            answers: ["@Component", "@Autowired", "Engine"],
            extra: ["@Entity", "new Engine()", "@Bean", "GasolineEngine"],
            explain: "Spring sees <code>@Component</code>, needs an <code>Engine</code> for the constructor, finds the engine bean, and passes it in."
          },
          { type: "code", file: "Car.java (finished)", code: CAR_SPRING, compact: true },
          {
            type: "tabs", title: "Two places you'll see @Autowired",
            tabs: [
              { label: "On the constructor (use this)", blocks: [{ type: "code", file: "Car.java", code: CAR_SPRING }, { type: "tip", html: "The field can be <code>final</code>, you can see every dependency in one place, and you can build a <code>Car</code> in a test with <code>new Car(fakeEngine)</code>." }] },
              { label: "On the field", blocks: [{ type: "code", file: "Car.java", code: FIELD_INJECTION }, { type: "tip", kind: "warn", html: "This works and you'll see it in older code, including the car project, which has <code>@Autowired</code> on the fields <i>and</i> a constructor. One of them is enough. In our own code we use the constructor." }] }
            ]
          },
          {
            type: "mcq", id: "wed-aw-q", title: "Quick check",
            items: [
              { q: "What is a bean?", options: ["A Java class with getters and setters", "An object that Spring created and keeps in its container", "A row in the database"], answer: 1, explain: "Spring makes beans from classes marked <code>@Component</code> (and its cousins)." },
              { q: "You remove <code>@Component</code> from <code>FuelCleaner</code>. What happens when the app starts?", options: ["Nothing, Spring guesses", "It fails: <code>GasolineEngine</code> needs a <code>FuelCleaner</code> bean and there isn't one", "Spring builds it with <code>new</code> anyway"], answer: 1, explain: "Spring only injects beans it knows about. The error says something like \"required a bean of type FuelCleaner that could not be found\"." },
              { q: "Both <code>GasolineEngine</code> and <code>ElectricEngine</code> are <code>@Component</code>s, and <code>Car</code> asks for an <code>Engine</code>. What does Spring do?", options: ["Picks one at random", "Stops with an error: it found two beans and doesn't know which", "Gives the car both"], answer: 1, explain: "Spring refuses to guess. The car project uses <code>@Primary</code> on the gas engine to settle it. The Advanced tab shows how to choose on purpose." }
            ]
          },
          { type: "tip", label: "Going further", html: 'Want both engines in the same app? See <a href="#/day/adv/1">Advanced: two engines</a>.' }
        ]
      },

      // 5 ---------------------------------------------------------------
      {
        id: "entities",
        nav: "Entities",
        title: "Entities: Java classes that become tables",
        lead: "<p>An <b>entity</b> is a Java class that matches a database table. Each object is one row, and each field is one column. You mark it with <code>@Entity</code>, and tell JPA which field is the primary key with <code>@Id</code>.</p><p><b>JPA</b> (Jakarta Persistence API) is the standard for saving Java objects to a database. <b>Hibernate</b> is the library that does the work behind the scenes.</p>",
        review: "<ul><li><code>@Entity</code>: this class maps to a table.</li><li><code>@Id</code>: this field is the primary key.</li><li><code>@GeneratedValue(strategy = GenerationType.IDENTITY)</code>: the database picks the id (AUTO_INCREMENT in MySQL).</li><li>An entity needs a no-argument constructor, plus getters and setters.</li><li>When you save a new object, the id starts as <code>null</code> and comes back filled in.</li></ul>",
        blocks: [
          { type: "anim", name: "entitySave", title: "Save one recipe and watch the id" },
          {
            type: "codeFill", id: "wed-entity-fill", title: "Finish the entity", file: "Recipe.java",
            code: "[[0]]\npublic class Recipe {\n\n    [[1]]\n    [[2]](strategy = GenerationType.IDENTITY)\n    private [[3]] id;\n\n    private String name;\n    private String ingredients;\n    private String instructions;\n\n    public Recipe() { }\n\n    // getters and setters\n}",
            answers: ["@Entity", "@Id", "@GeneratedValue", "Long"],
            extra: ["@Component", "@Table", "int", "@Column"],
            explain: "Use <code>Long</code> (capital L) so the id can be <code>null</code> before the row is saved."
          },
          {
            type: "mcq", id: "wed-entity-q", title: "Quick check",
            items: [
              { q: "Why is the id a <code>Long</code> and not a <code>long</code>?", options: ["It's faster", "A <code>Long</code> can be <code>null</code>, which means \"not saved yet\"", "JPA can't read <code>long</code>"], answer: 1, explain: "Before the first save there's no id yet. <code>null</code> says that clearly." },
              { q: "Each object of an entity class is...", options: ["A table", "A row", "A column"], answer: 1, explain: "Class = table, object = row, field = column." }
            ]
          },
          { type: "tip", html: "Thursday goes deeper: how the entity turns into a <code>CREATE TABLE</code>, and what happens when you change it." }
        ]
      },

      // 6 ---------------------------------------------------------------
      {
        id: "repositories",
        nav: "Repositories",
        title: "Repositories: JDBC vs Spring Data JPA",
        lead: "<p>Last week you wrote SQL yourself. With <b>JDBC</b>, Java code opens a connection, sends the SQL, and copies each column into an object by hand. <b>Spring Data JPA</b> does all of that for you. You write an interface, and Spring writes the class.</p>",
        review: "<ul><li>With JDBC you write the SQL, the connection code and the copying from <code>ResultSet</code> to object.</li><li>With Spring Data JPA you write an interface that extends <code>JpaRepository&lt;Recipe, Long&gt;</code>.</li><li>You get <code>findAll</code>, <code>findById</code>, <code>save</code>, <code>deleteById</code> and more for free.</li><li><b>Derived queries</b>: name a method like <code>findByNameContaining</code> and Spring writes the SQL from the name.</li><li><code>findById</code> returns an <code>Optional</code>, because the row might not exist.</li></ul>",
        blocks: [
          {
            type: "tabs", title: "Same job, two ways",
            tabs: [
              { label: "JDBC (by hand)", blocks: [{ type: "code", file: "RecipeJdbcRepository.java", code: JDBC_VERSION }] },
              { label: "Spring Data JPA", blocks: [{ type: "code", file: "RecipeRepository.java", code: JPA_VERSION }] }
            ]
          },
          {
            type: "match", id: "wed-derived-match", title: "Which SQL does each method name make?", codeChips: true, stack: true,
            chips: [["findAll()", "all"], ["findById(5L)", "id"], ["findByNameContaining(\"soup\")", "like"], ["findByIngredientsContaining(\"basil\")", "ingr"], ["deleteById(3L)", "del"]],
            targets: [
              { id: "all", label: "<code>SELECT * FROM recipe</code>" },
              { id: "id", label: "<code>SELECT * FROM recipe WHERE id = 5</code>" },
              { id: "like", label: "<code>SELECT * FROM recipe WHERE name LIKE '%soup%'</code>" },
              { id: "ingr", label: "<code>SELECT * FROM recipe WHERE ingredients LIKE '%basil%'</code>" },
              { id: "del", label: "<code>DELETE FROM recipe WHERE id = 3</code>" }
            ],
            explain: "Spring reads the method name: <code>findBy</code>, then the field, then a keyword like <code>Containing</code>."
          },
          {
            type: "typed", id: "wed-derived-typed", title: "Name the method",
            items: [
              { q: "Write the method name that finds recipes whose name is exactly the text you pass in.", accept: ["findByName", "findByName(String name)", "List<Recipe> findByName(String name)", "List<Recipe> findByName(String name);"], answer: "<code>findByName</code>", explain: "No keyword after the field means \"equals\"." },
              { q: "Write the method name that finds recipes whose ingredients contain some text, ignoring upper and lower case.", accept: ["findByIngredientsContainingIgnoreCase", "List<Recipe> findByIngredientsContainingIgnoreCase(String ingredients)", "List<Recipe> findByIngredientsContainingIgnoreCase(String ingredients);"], answer: "<code>findByIngredientsContainingIgnoreCase</code>" }
            ]
          }
        ]
      },

      // 7 ---------------------------------------------------------------
      {
        id: "services",
        nav: "Services",
        title: "Services: where the rules live",
        lead: "<p>A service sits between the controller and the repository. It's marked <code>@Service</code> and gets its repository through the constructor, the same way <code>Car</code> got its <code>Engine</code>.</p>",
        review: "<ul><li><code>@Service</code> makes the class a bean.</li><li>The repository comes in through the constructor (dependency injection).</li><li>Business rules and decisions go here. HTTP details don't.</li><li>A service can return an <code>Optional</code> and let the controller decide between 200 and 404.</li></ul>",
        blocks: [
          { type: "code", file: "RecipeService.java", code: SERVICE, title: "A small service" },
          {
            type: "codeFill", id: "wed-svc-fill", title: "Wire it up", file: "RecipeService.java",
            code: "[[0]]\npublic class RecipeService {\n\n    private final [[1]] recipeRepository;\n\n    public RecipeService(RecipeRepository recipeRepository) {\n        this.recipeRepository = recipeRepository;\n    }\n\n    public Recipe create(Recipe recipe) {\n        return recipeRepository.[[2]](recipe);\n    }\n}",
            answers: ["@Service", "RecipeRepository", "save"],
            extra: ["@RestController", "new RecipeRepository()", "insert", "@Entity"],
            explain: "No <code>new</code> anywhere. Spring builds the repository and hands it to the service."
          },
          {
            type: "mcq", id: "wed-svc-q", title: "Quick check",
            items: [
              { q: "Why does the service never write <code>new RecipeRepository()</code>?", options: ["Because it's an interface, and Spring builds the real class and injects it", "Because services can't use <code>new</code>"], answer: 0, explain: "Spring writes the class behind the interface and injects it as a bean." },
              { q: "Where should the rule \"no two recipes can have the same name\" go?", options: ["Controller", "Service", "Entity"], answer: 1, explain: "It's a business rule, and services own the rules." }
            ]
          },
          { type: "tip", label: "Going further", html: 'What should a service do when a recipe isn\'t found? One option is to throw an exception and handle it in one place. See <a href="#/day/adv/2">Advanced: exceptions and a global handler</a>.' }
        ]
      },

      // 8 ---------------------------------------------------------------
      {
        id: "controllers",
        nav: "Controllers",
        title: "Controllers: HTTP in, HTTP out",
        lead: "<p>The controller is the only layer that knows about URLs, verbs and status codes. Each method answers one endpoint.</p>",
        review: "<ul><li><code>@RestController</code>: this class answers HTTP requests and returns JSON.</li><li><code>@RequestMapping(\"/api/recipes\")</code>: the start of every path in this class.</li><li><code>@GetMapping</code>, <code>@PostMapping</code>, <code>@PutMapping</code>, <code>@PatchMapping</code>, <code>@DeleteMapping</code>: one per verb.</li><li><code>@PathVariable</code> reads the <code>{id}</code> in the path. <code>@RequestParam</code> reads a query parameter. <code>@RequestBody</code> turns the JSON body into a Java object.</li><li><code>ResponseEntity</code> lets you pick the status code.</li></ul>",
        blocks: [
          { type: "code", file: "RecipeController.java", code: CONTROLLER, title: "A small controller" },
          {
            type: "codeFill", id: "wed-ctrl-fill", title: "Fill in the annotations", file: "RecipeController.java",
            code: "[[0]]\n[[1]](\"/api/recipes\")\npublic class RecipeController {\n\n    // constructor injection of RecipeService here\n\n    [[2]](\"/{id}\")\n    public ResponseEntity<Recipe> getOne([[3]] Long id) {\n        return recipeService.findById(id)\n                .map(ResponseEntity::ok)\n                .orElse(ResponseEntity.notFound().build());\n    }\n\n    [[4]]\n    public ResponseEntity<Recipe> create([[5]] Recipe recipe) {\n        return ResponseEntity.status(201).body(recipeService.create(recipe));\n    }\n}",
            answers: ["@RestController", "@RequestMapping", "@GetMapping", "@PathVariable", "@PostMapping", "@RequestBody"],
            extra: ["@RequestParam", "@Service", "@PutMapping", "@Entity"],
            explain: "That's the whole set for a basic controller."
          },
          {
            type: "match", id: "wed-ctrl-match", title: "Where does each value come from?", codeChips: true,
            chips: [["@PathVariable Long id", "path"], ["@RequestParam String name", "query"], ["@RequestBody Recipe recipe", "body"]],
            targets: [
              { id: "path", label: "<code>/api/recipes/<b>5</b></code>", sub: "the path" },
              { id: "query", label: "<code>/api/recipes?name=<b>soup</b></code>", sub: "the query string" },
              { id: "body", label: "<code>{ \"name\": \"Toast\", ... }</code>", sub: "the body" }
            ],
            explain: "Path, query string and body: the same three places you labeled on Monday."
          },
          {
            type: "mcq", id: "wed-ctrl-q", title: "Quick check",
            items: [
              { q: "Which status does <code>ResponseEntity.notFound().build()</code> send?", options: ["200", "204", "404"], answer: 2 },
              { q: "A controller method returns a plain <code>List&lt;Recipe&gt;</code>. Which status goes back?", options: ["200, Spring's default", "201", "None, you must use ResponseEntity"], answer: 0, explain: "If you don't say otherwise, a successful method answers 200." },
              { q: "What would a POST to <code>/api/recipes</code> answer with this controller?", options: ["200", "201 with the saved recipe", "204"], answer: 1 }
            ]
          }
        ]
      },

      // 9 ---------------------------------------------------------------
      {
        id: "annotations",
        nav: "Annotation roundup",
        title: "Annotation roundup",
        lead: '<p>You met a lot of annotations today. Sort them by what they\'re for. For the full list, including the ones that change the database table, open the <a href="#/cheatsheet">annotations cheat sheet</a>. You can reach it from any day.</p>',
        review: "<ul><li>Making beans: <code>@Component</code>, <code>@Service</code>, <code>@Repository</code>, <code>@RestController</code>.</li><li>Wiring beans: <code>@Autowired</code>.</li><li>Database: <code>@Entity</code>, <code>@Id</code>, <code>@GeneratedValue</code>.</li><li>Web: <code>@RequestMapping</code>, <code>@GetMapping</code> and friends, <code>@PathVariable</code>, <code>@RequestParam</code>, <code>@RequestBody</code>.</li></ul>",
        blocks: [
          {
            type: "match", id: "wed-ann-match", title: "What is each annotation for?", codeChips: true,
            chips: [["@Component", "bean"], ["@Service", "bean"], ["@Autowired", "wire"], ["@Entity", "db"], ["@Id", "db"], ["@GeneratedValue", "db"], ["@GetMapping", "web"], ["@PathVariable", "web"], ["@RequestBody", "web"]],
            targets: [{ id: "bean", label: "Make a bean" }, { id: "wire", label: "Inject a bean" }, { id: "db", label: "Map to the database" }, { id: "web", label: "Handle HTTP" }],
            explain: "Tomorrow you'll use all of them to build a whole API."
          }
        ]
      }
    ]
  });
})(window.SBW);
