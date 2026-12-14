/* content-adv.js: Advanced extras for the week. Choosing between two beans, and handling errors in one place. */
(function (SBW) {
  "use strict";
  SBW.days = SBW.days || [];

  var PRIMARY = `@Component
@Primary
public class GasolineEngine implements Engine {
    // ...
}

@Component
public class ElectricEngine implements Engine {
    // ...
}`;

  var QUALIFIER = `@Component
public class Car {

    private final Engine engine;

    public Car(@Qualifier("electricEngine") Engine engine) {
        this.engine = engine;
    }
}`;

  var BOTH = `@Component
public class Garage {

    private final Engine gas;
    private final Engine electric;

    public Garage(@Qualifier("gasolineEngine") Engine gas,
                  @Qualifier("electricEngine") Engine electric) {
        this.gas = gas;
        this.electric = electric;
    }
}`;

  var EXCEPTION = `public class RecipeNotFoundException extends RuntimeException {

    public RecipeNotFoundException(Long id) {
        super("Recipe " + id + " was not found");
    }
}`;

  var SERVICE_THROWS = `@Service
public class RecipeService {

    private final RecipeRepository recipeRepository;

    public RecipeService(RecipeRepository recipeRepository) {
        this.recipeRepository = recipeRepository;
    }

    public Recipe findById(Long id) {
        return recipeRepository.findById(id)
                .orElseThrow(() -> new RecipeNotFoundException(id));
    }
}`;

  var CONTROLLER_SIMPLE = `@GetMapping("/{id}")
public Recipe getOne(@PathVariable Long id) {
    return recipeService.findById(id);   // no Optional, no if, no 404 code here
}`;

  var HANDLER = `@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RecipeNotFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(RecipeNotFoundException ex) {
        ApiError body = new ApiError(404, ex.getMessage());
        return ResponseEntity.status(404).body(body);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleInvalid(MethodArgumentNotValidException ex) {
        ApiError body = new ApiError(400, "Validation failed");
        return ResponseEntity.badRequest().body(body);
    }
}

public record ApiError(int status, String message) { }`;

  SBW.days.push({
    id: "adv",
    short: "Advanced",
    name: "Advanced",
    title: "Extras for when you want more",
    blurb: "Optional topics for anyone who finishes early: choosing between two beans of the same type, and turning exceptions into clean error responses in one place.",
    topics: ["@Primary and @Qualifier", "A global exception handler"],
    sections: [
      {
        id: "two-engines",
        nav: "Two engines",
        title: "What if you had both engines?",
        tag: "Advanced",
        lead: "<p>In the car project, <code>GasolineEngine</code> and <code>ElectricEngine</code> are both <code>@Component</code>s, and both are an <code>Engine</code>. When <code>Car</code> asks for \"an Engine\", Spring finds two and stops.</p><p>You have two ways to settle it:</p><ul><li><code>@Primary</code> on one class: \"use this one unless someone says otherwise.\"</li><li><code>@Qualifier(\"beanName\")</code> where you ask for it: \"I want <i>this</i> one.\" A bean's name is its class name with a lowercase first letter.</li></ul>",
        review: "<ul><li>Two beans of the same type means Spring can't choose by itself.</li><li><code>@Primary</code> marks the default choice.</li><li><code>@Qualifier(\"electricEngine\")</code> asks for one bean by name, and beats <code>@Primary</code>.</li><li>Default bean name: the class name with a lowercase first letter.</li><li>In the car project, <code>@Primary</code> on the gas engine is why the electric engine never shows up.</li></ul>",
        blocks: [
          { type: "anim", name: "qualifier", title: "Start the app three ways", intro: "Start with nothing, then turn on @Primary, then @Qualifier, and watch which engine the car gets." },
          {
            type: "tabs", title: "The code",
            tabs: [
              { label: "@Primary", blocks: [{ type: "code", file: "Engines", code: PRIMARY }] },
              { label: "@Qualifier", blocks: [{ type: "code", file: "Car.java", code: QUALIFIER }] },
              { label: "Both at once", blocks: [{ type: "code", file: "Garage.java", code: BOTH }, { type: "tip", html: "A class can ask for both beans, one per constructor argument." }] }
            ]
          },
          {
            type: "mcq", id: "adv-eng-q", title: "Quick check",
            items: [
              { q: "<code>GasolineEngine</code> has <code>@Primary</code>. <code>Car</code>'s constructor says <code>@Qualifier(\"electricEngine\") Engine engine</code>. Which engine does the car get?", options: ["Gasoline, because it's primary", "Electric, because the qualifier asks for it by name", "The app fails to start"], answer: 1, explain: "A qualifier is a direct request, so it wins over the default." },
              { q: "What's the default bean name of <code>ElectricEngine</code>?", options: ["<code>ElectricEngine</code>", "<code>electricEngine</code>", "<code>engine</code>"], answer: 1 },
              { q: "Neither engine has <code>@Primary</code> and <code>Car</code> has no qualifier. What happens?", options: ["Spring picks the first one it finds", "The app fails to start: \"required a single bean, but 2 were found\"", "The car gets no engine"], answer: 1 }
            ]
          }
        ]
      },
      {
        id: "exceptions",
        nav: "Exceptions and a global handler",
        title: "Services that throw, and one place to handle errors",
        tag: "Advanced",
        lead: "<p>So far, the service returned an <code>Optional</code> and every controller method decided between 200 and 404. That gets repetitive. Another common style:</p><ol><li>The service <b>throws</b> a custom exception when something is missing.</li><li>The controller just returns the result.</li><li>One <b>global exception handler</b> turns each kind of exception into the right status code and a JSON error body.</li></ol>",
        review: "<ul><li>Make a custom exception like <code>RecipeNotFoundException extends RuntimeException</code>.</li><li>The service throws it with <code>orElseThrow</code>.</li><li><code>@RestControllerAdvice</code> marks a class that handles exceptions for every controller.</li><li><code>@ExceptionHandler(SomeException.class)</code> marks the method that turns that exception into a response.</li><li>Without a handler, an uncaught exception becomes a <span class=\"status status--5\">500</span>.</li></ul>",
        blocks: [
          {
            type: "tabs", title: "The three pieces",
            tabs: [
              { label: "1. The exception", blocks: [{ type: "code", file: "RecipeNotFoundException.java", code: EXCEPTION }] },
              { label: "2. The service throws", blocks: [{ type: "code", file: "RecipeService.java", code: SERVICE_THROWS }, { type: "code", file: "RecipeController.java", code: CONTROLLER_SIMPLE }] },
              { label: "3. The handler", blocks: [{ type: "code", file: "GlobalExceptionHandler.java", code: HANDLER }] }
            ]
          },
          {
            type: "mcq", id: "adv-ex-q", title: "Quick check",
            items: [
              { q: "The service throws <code>RecipeNotFoundException</code> and there's <b>no</b> handler. What does the client get?", options: ["404", "500", "200 with an empty body"], answer: 1, explain: "Spring doesn't know that exception means \"not found\", so it treats it as a server error." },
              { q: "Which annotation tells Spring a class handles exceptions for all controllers?", options: ["<code>@ControllerAdvice</code> or <code>@RestControllerAdvice</code>", "<code>@ExceptionHandler</code>", "<code>@Service</code>"], answer: 0, explain: "<code>@ExceptionHandler</code> goes on the methods inside it." }
            ]
          },
          { type: "tip", html: "The recipe API you used on Monday has a <code>GlobalExceptionHandler</code> like this one. Its error body also lists each field that failed validation." }
        ]
      }
    ]
  });
})(window.SBW);
