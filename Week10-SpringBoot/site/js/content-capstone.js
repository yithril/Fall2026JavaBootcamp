/* content-capstone.js: Capstone prep. No day or date. JWT logins and testing in Spring.
   Every Java test shown here was compiled and run on Spring Boot 3.5 (and on 3.3.5 with @MockBean). */
(function (SBW) {
  "use strict";

  // ----- the small app the tests are about -----
  var BOOK_SERVICE = `@Service
public class BookService {
    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public Optional<BookResponse> findById(Long id) {
        return bookRepository.findById(id).map(BookMapper::toResponse);
    }

    public BookResponse create(BookRequest request) {
        return BookMapper.toResponse(bookRepository.save(BookMapper.toEntity(request)));
    }
}`;

  var BOOK_CONTROLLER = `@RestController
@RequestMapping("/api/books")
public class BookController {
    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookResponse> getBook(@PathVariable Long id) {
        return bookService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<BookResponse> addBook(@Valid @RequestBody BookRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookService.create(request));
    }
}`;

  var BOOK_REST = `public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByAuthorIgnoreCase(String author);
}

public record BookRequest(@NotBlank String title, @NotBlank String author, @Positive int pages) { }

public record BookResponse(Long id, String title, String author, int pages) { }

// Book is an @Entity with id, title, author and pages.
// BookMapper is a static utility class with toResponse and toEntity.`;

  // ----- tests (compiled and passing) -----
  var MAPPER_TEST = `class BookMapperTest {

    @Test
    void toResponseCopiesEveryField() {
        Book book = new Book("Dune", "Frank Herbert", 412);
        book.setId(7L);

        BookResponse response = BookMapper.toResponse(book);

        assertEquals(7L, response.id());
        assertEquals("Dune", response.title());
        assertEquals("Frank Herbert", response.author());
        assertEquals(412, response.pages());
    }
}`;

  var SERVICE_TEST = `@ExtendWith(MockitoExtension.class)
class BookServiceTest {

    @Mock
    private BookRepository bookRepository;

    @InjectMocks
    private BookService bookService;

    @Test
    void findByIdReturnsTheBookWhenItExists() {
        Book book = new Book("Dune", "Frank Herbert", 412);
        book.setId(1L);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));

        Optional<BookResponse> result = bookService.findById(1L);

        assertTrue(result.isPresent());
        assertEquals("Dune", result.get().title());
    }

    @Test
    void findByIdIsEmptyWhenTheBookIsMissing() {
        when(bookRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<BookResponse> result = bookService.findById(99L);

        assertTrue(result.isEmpty());
    }
}`;

  var SERVICE_FILL = `@ExtendWith(MockitoExtension.class)
class BookServiceTest {

    [[0]]
    private BookRepository bookRepository;

    [[1]]
    private BookService bookService;

    @Test
    void findByIdIsEmptyWhenTheBookIsMissing() {
        [[2]](bookRepository.findById(99L)).[[3]](Optional.empty());

        Optional<BookResponse> result = bookService.findById(99L);

        [[4]](result.isEmpty());
    }
}`;

  var CONTROLLER_TEST = `@WebMvcTest(BookController.class)
class BookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BookService bookService;

    @Test
    void getOneBookReturns200AndTheJson() throws Exception {
        when(bookService.findById(1L))
                .thenReturn(Optional.of(new BookResponse(1L, "Dune", "Frank Herbert", 412)));

        mockMvc.perform(get("/api/books/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Dune"))
                .andExpect(jsonPath("$.pages").value(412));
    }

    @Test
    void missingBookReturns404() throws Exception {
        when(bookService.findById(99L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/books/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void blankTitleReturns400() throws Exception {
        String body = """
                { "title": "", "author": "Frank Herbert", "pages": 412 }
                """;

        mockMvc.perform(post("/api/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());
    }
}`;

  var CONTROLLER_FILL = `[[0]](BookController.class)
class BookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    [[1]]
    private BookService bookService;

    @Test
    void getOneBookReturns200AndTheJson() throws Exception {
        when(bookService.findById(1L))
                .thenReturn(Optional.of(new BookResponse(1L, "Dune", "Frank Herbert", 412)));

        mockMvc.perform([[2]]("/api/books/1"))
                .andExpect(status().[[3]]())
                .andExpect([[4]]("$.title").value("Dune"));
    }
}`;

  var REPO_TEST = `@DataJpaTest
class BookRepositoryTest {

    @Autowired
    private BookRepository bookRepository;

    @Test
    void findByAuthorIgnoresCase() {
        bookRepository.save(new Book("Dune", "Frank Herbert", 412));
        bookRepository.save(new Book("Emma", "Jane Austen", 474));

        List<Book> found = bookRepository.findByAuthorIgnoreCase("frank herbert");

        assertEquals(1, found.size());
        assertEquals("Dune", found.get(0).getTitle());
    }
}`;

  var APP_TEST = `@SpringBootTest
@AutoConfigureMockMvc
class BookApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private BookRepository bookRepository;

    @Test
    void savedBookCanBeReadThroughTheApi() throws Exception {
        Book saved = bookRepository.save(new Book("Dune", "Frank Herbert", 412));

        mockMvc.perform(get("/api/books/" + saved.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.author").value("Frank Herbert"));
    }
}`;

  var IMPORTS = `// Plain JUnit and Mockito
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

// Spring test slices
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;`;

  var REQUEST = `POST /api/auth/login
Content-Type: application/json

{ "username": "sam", "password": "correct-horse" }

200 OK
{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOi..." }


GET /api/orders
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOi...

200 OK
[ ... Sam's orders ... ]`;

  var PREDICT_SETUP = `// Every test below sits in BookControllerTest, with the same
// @WebMvcTest(BookController.class), MockMvc and @MockitoBean BookService as above.`;

  function tableHtml() {
    var rows = [
      ["Plain JUnit (with Mockito)", "Nothing from Spring. Just your class and mocks you make.", "Fastest", "Logic in a service or a mapper"],
      ["<code>@WebMvcTest</code>", "Controllers, JSON conversion, validation. No services, repositories or database.", "Fast", "Paths, status codes, JSON, 400s"],
      ["<code>@DataJpaTest</code>", "Entities, repositories and a test database. No controllers or services.", "Medium", "Derived queries and custom queries"],
      ["<code>@SpringBootTest</code>", "The whole application, every bean.", "Slowest", "One request through every layer"]
    ];
    return "<table class=\"fake-table\"><thead><tr><th>Test type</th><th>What it loads</th><th>Speed</th><th>Use it for</th></tr></thead><tbody>" +
      rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td><td>" + r[3] + "</td></tr>"; }).join("") +
      "</tbody></table>";
  }

  SBW.days = SBW.days || [];
  SBW.days.push({
    id: "capstone",
    short: "Capstone",
    name: "Capstone prep",
    title: "Getting ready for the capstone",
    blurb: "The capstone is a pre-built application that you fix and add onto. Learn how to find your way around it, how it logs people in with JSON Web Tokens, and how its tests work.",
    topics: ["Reading code you didn't write", "JWT logins", "Spring tests"],
    sections: [

      // ---------------------------------------------------------------- 1
      {
        id: "cap-what",
        nav: "What the capstone is",
        title: "What the capstone is",
        lead: "<p>The capstone is a <b>pre-built application</b>. You won't start from an empty project. You'll fix things that are broken and add features to code someone else wrote. Most developers spend their days doing exactly that, so this is real practice.</p>" +
          "<p>The good news: it uses the same layers you used all week. Controllers, services, repositories, entities, DTOs. Two things in it are new: it logs users in with <b>JSON Web Tokens</b>, and it has <b>Spring tests</b>. The next sections cover both.</p>",
        review: "<ul><li>The capstone is a pre-built app you fix and add onto.</li><li>Start at the controllers, then follow one request through service and repository.</li><li>Read the entities to learn the data, and <code>application.properties</code> to learn the setup.</li><li>Run it, open Swagger, and try requests in Insomnia before changing anything.</li></ul>",
        blocks: [
          { type: "html", html: "<h3>How to find your way around code you didn't write</h3><ol>" +
            "<li><b>Run it first.</b> Make sure it starts before you change anything. Then you know any new error is yours.</li>" +
            "<li><b>Read <code>application.properties</code>.</b> It tells you the database, the port and other settings.</li>" +
            "<li><b>Open Swagger or Insomnia.</b> List the endpoints and call a few. You know how from Monday.</li>" +
            "<li><b>Start at the controllers.</b> Every feature begins at a URL. Find the <code>@RestController</code> and the <code>@GetMapping</code> or <code>@PostMapping</code> for it.</li>" +
            "<li><b>Follow one request down.</b> Controller, then service, then repository. Use your IDE's <i>Go to definition</i> on each method call.</li>" +
            "<li><b>Read the entities.</b> They show the tables and the relationships between them.</li>" +
            "<li><b>Read the tests.</b> A test shows how a class is meant to be used, and it tells you quickly when you break something.</li>" +
            "</ol>" },
          { type: "match", id: "cap-where", title: "Where would you look?", intro: "Drag each question to the place in the project that answers it.",
            chips: [
              ["Which database and port does the app use?", "props"],
              ["Which URL adds a new review?", "ctrl"],
              ["What happens to a review before it is saved?", "svc"],
              ["Which columns does the review table have?", "ent"],
              ["How do I find all reviews for one product?", "repo"],
              ["What should this class do when the id is missing?", "test"]
            ],
            targets: [
              { id: "props", label: "application.properties" },
              { id: "ctrl", label: "A controller" },
              { id: "svc", label: "A service" },
              { id: "ent", label: "An entity" },
              { id: "repo", label: "A repository" },
              { id: "test", label: "A test class" }
            ],
            explain: "Each layer answers its own kind of question. Knowing which file to open first saves a lot of searching." },
          { type: "reveal", id: "cap-first-day",
            items: [
              { q: "You're asked to fix a bug: <code>GET /api/products/3</code> returns 500 when product 3 doesn't exist. Where do you start, and what are you probably looking for?", a: "Start at the controller method for <code>/api/products/{id}</code> and follow it into the service. A 500 for a missing id usually means <code>.get()</code> on an empty <code>Optional</code>, or an exception nobody turns into a 404." },
              { q: "Why run the app and its tests before you change a single line?", a: "So you know what already works. If something fails after your change, you know your change caused it." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 2
      {
        id: "cap-jwt",
        nav: "JSON Web Tokens",
        title: "Logging in with JSON Web Tokens",
        lead: "<p>Until now every API you built answered anyone. A real app has to know <b>who</b> is asking and <b>what</b> they may do. Those are two different questions:</p>" +
          "<ul><li><b>Authentication:</b> who are you? (Logging in.)</li><li><b>Authorization:</b> what are you allowed to do? (Can this user delete other users?)</li></ul>" +
          "<p>HTTP has no memory between requests, so the server needs a way to recognize you on every request without asking for your password each time. The capstone uses a <b>JSON Web Token</b> (JWT, said \"jot\"): you log in once, get a token back, and send that token with every later request.</p>",
        review: "<ul><li>Authentication is who you are. Authorization is what you may do.</li><li>Log in once with <code>POST</code>, get a token back.</li><li>Send it on every later request in the header <code>Authorization: Bearer &lt;token&gt;</code>.</li><li>A JWT is <code>header.payload.signature</code>. Anyone can read the header and payload, so never put secrets in them.</li><li>The signature proves the server made the token. An edited token fails the check.</li><li>401: we don't know who you are. 403: we know, and you're not allowed.</li></ul>",
        blocks: [
          { type: "anim", name: "jwtFlow", intro: "Play the valid token first. Then try the other three buttons to see what goes wrong and which status code comes back." },
          { type: "code", file: "Two requests in Insomnia", lang: "plain", code: REQUEST, title: "What the requests look like",
            intro: "The login request carries the password once. Every later request carries the token in the <code>Authorization</code> header instead." },
          { type: "typed", id: "cap-header",
            items: [
              { q: "Which request header carries the token?", accept: ["Authorization", "Authorization:"], answer: "Authorization", explain: "The value is the word <code>Bearer</code>, a space, then the token." },
              { q: "Which word comes before the token in that header's value?", accept: ["Bearer"], answer: "Bearer", explain: "\"Bearer\" means whoever carries this token. In Insomnia, the Auth tab has a <i>Bearer Token</i> option that writes the header for you." }
            ] },
          { type: "html", html: "<h3>What's inside a token</h3><p>A JWT is three pieces of text joined by dots: <b>header</b>, <b>payload</b> and <b>signature</b>. The header and payload are JSON written in <b>base64url</b>, a way of turning text into letters and numbers that are safe in a URL. That is <b>encoding</b>: anyone can undo it, so it locks nothing away.</p>" },
          { type: "anim", name: "jwtDecode", intro: "This is a real token made for this page. Edit a character in the payload and watch what changes. Only practice with example tokens like this one: never paste a real login token into a website." },
          { type: "tip", kind: "warn", label: "Readable by anyone", html: "Put an id, a username and a role in a token, never a password or anything private. The signature stops people from <b>changing</b> the payload. It does nothing to stop them <b>reading</b> it." },
          { type: "mcq", id: "cap-jwt-check", title: "Check yourself",
            items: [
              { q: "A request has no <code>Authorization</code> header and the path needs a logged-in user. What comes back?", options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"], answer: 1,
                explain: "401 means the server doesn't know who you are. Log in and send the token." },
              { q: "Sam's token is valid. Sam has the role USER and calls an ADMIN-only endpoint. What comes back?", options: ["200 OK", "401 Unauthorized", "403 Forbidden", "500"], answer: 2,
                explain: "403 means the server knows exactly who you are, and you're not allowed. Logging in again won't change that." },
              { q: "Someone decodes Sam's token, changes <code>\"role\": \"USER\"</code> to <code>\"ADMIN\"</code>, and sends it. Why doesn't that work?", options: ["The payload is encrypted, so it can't be edited", "The signature no longer matches the header and payload", "Tokens only work from the computer that logged in", "The server remembers every token it gave out"], answer: 1,
                explain: "The server recalculates the signature with its secret key. Changed payload, different signature, so the token is rejected. Nobody can make a matching signature without the key." },
              { q: "Where does the token get checked in a Spring app?", options: ["In every controller method", "In a security filter that runs before any controller", "In the repository", "In the database"], answer: 1,
                explain: "A filter sits in front of the controllers, like a guard at the door. Your controllers stay the same as this week. The capstone already has this set up." }
            ] },
          { type: "tip", kind: "key", label: "In the capstone", html: "Spring Security and the token code are already written. You won't build them from scratch. You need to know how to log in, where the token goes, and what 401 and 403 mean when you test endpoints in Insomnia." }
        ]
      },

      // ---------------------------------------------------------------- 3
      {
        id: "cap-unit",
        nav: "Unit tests and Mockito",
        title: "Unit tests and Mockito",
        lead: "<p>You already know JUnit: <code>@Test</code>, call a method, <code>assertEquals</code>. That works perfectly for a class that depends on nothing, like a static mapper. A service is harder: it needs a repository, and a repository needs a database. Testing a service shouldn't need MySQL running.</p>" +
          "<p>The fix is a <b>mock</b>: a fake object that stands in for the real one, and that you tell exactly what to return. <b>Mockito</b> is the library that makes mocks, and Spring Boot includes it in <code>spring-boot-starter-test</code>.</p>",
        review: "<ul><li>A plain JUnit test works for classes with no dependencies, like a static mapper.</li><li>A <b>mock</b> is a fake that returns what you tell it.</li><li><code>@Mock</code> makes a mock. <code>@InjectMocks</code> builds the real class and hands it the mocks.</li><li><code>when(...).thenReturn(...)</code> tells the mock what to answer.</li><li>No Spring and no database, so these tests are very fast.</li></ul>",
        blocks: [
          { type: "tabs", title: "The small Book API these tests are about",
            tabs: [
              { label: "BookService", blocks: [{ type: "code", file: "BookService.java", code: BOOK_SERVICE }] },
              { label: "BookController", blocks: [{ type: "code", file: "BookController.java", code: BOOK_CONTROLLER }] },
              { label: "The rest", blocks: [{ type: "code", file: "BookRepository, BookRequest, BookResponse", code: BOOK_REST }] }
            ] },
          { type: "code", file: "BookMapperTest.java", code: MAPPER_TEST, title: "What you already know",
            intro: "A static mapper depends on nothing, so a plain JUnit test is all it needs. No Spring, no mocks." },
          { type: "code", file: "BookServiceTest.java", code: SERVICE_TEST, title: "A service test with a mock repository",
            intro: "<code>@ExtendWith(MockitoExtension.class)</code> turns Mockito on. <code>@Mock</code> makes a fake <code>BookRepository</code>. <code>@InjectMocks</code> builds a real <code>BookService</code> and passes the fake to its constructor. Then each test says what the fake should return and checks what the service does with it." },
          { type: "tip", kind: "tip", label: "Arrange, act, assert", html: "Most tests have three parts, often split by blank lines. <b>Arrange:</b> set up data and mocks. <b>Act:</b> call the one method you're testing. <b>Assert:</b> check the result." },
          { type: "codeFill", id: "cap-fill-svc", file: "BookServiceTest.java", title: "Fill in the service test",
            code: SERVICE_FILL,
            answers: ["@Mock", "@InjectMocks", "when", "thenReturn", "assertTrue"],
            extra: ["@Autowired", "@Service", "assertEquals", "thenThrow"],
            explain: "The repository is the fake (<code>@Mock</code>), the service is the real class under test (<code>@InjectMocks</code>), and <code>when(...).thenReturn(...)</code> scripts the fake." },
          { type: "mcq", id: "cap-mock-check", title: "Check yourself",
            items: [
              { q: "In <code>BookServiceTest</code>, which object is real and which is fake?", options: ["Both are real", "The service is real, the repository is a mock", "The service is a mock, the repository is real", "Both are mocks"], answer: 1,
                explain: "You test the real service. The repository is faked so the test needs no database." },
              { q: "Why does this test need no <code>@SpringBootTest</code>?", options: ["Mockito starts Spring by itself", "The service is built by Mockito with plain Java, so Spring isn't needed", "Services can't be tested with Spring", "It does need it, the test will fail"], answer: 1,
                explain: "Constructor injection pays off here: Mockito just calls the constructor with the mock. That's one more reason to prefer it over field <code>@Autowired</code>." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 4
      {
        id: "cap-spring",
        nav: "Spring test slices",
        title: "Testing controllers, repositories and the whole app",
        lead: "<p>Some things only make sense with Spring running: does <code>/api/books/1</code> reach the right method? Does a blank title give a 400? Does a derived query work? For those, Spring can start just the part of the app you need. These partial starts are called <b>slices</b>.</p>",
        review: "<ul><li><code>@WebMvcTest</code>: controllers only. Use <code>MockMvc</code> to send fake requests and <code>@MockitoBean</code> for the service.</li><li><code>@DataJpaTest</code>: repositories with a test database.</li><li><code>@SpringBootTest</code>: the whole app. Slowest, so use it for a few end-to-end checks.</li><li>Older code (Spring Boot before 3.4) uses <code>@MockBean</code> instead of <code>@MockitoBean</code>.</li><li><code>andExpect(status().isOk())</code> checks the status. <code>jsonPath(\"$.title\")</code> reads a field from the JSON.</li></ul>",
        blocks: [
          { type: "html", html: "<h3>Four kinds of test</h3>" + tableHtml() },
          { type: "code", file: "BookControllerTest.java", code: CONTROLLER_TEST, title: "@WebMvcTest: the controller and its JSON",
            intro: "<code>@WebMvcTest(BookController.class)</code> starts only the web layer for that controller. <code>MockMvc</code> sends requests to it without a real server or port. The service isn't loaded, so <code>@MockitoBean</code> puts a Mockito mock in its place. Then you check the status and read fields from the JSON with <code>jsonPath</code>, where <code>$</code> means the whole response." },
          { type: "tip", kind: "warn", label: "@MockBean or @MockitoBean?", html: "<code>@MockitoBean</code> arrived in Spring Boot 3.4 and replaced <code>@MockBean</code>, which is now deprecated. Older projects use <code>@MockBean</code> (from <code>org.springframework.boot.test.mock.mockito</code>). Both do the same job, so use whichever one your project's Spring Boot version has. The recipe API from class is on 3.3.5, so it would need <code>@MockBean</code>." },
          { type: "codeFill", id: "cap-fill-mvc", file: "BookControllerTest.java", title: "Fill in the controller test",
            code: CONTROLLER_FILL,
            answers: ["@WebMvcTest", "@MockitoBean", "get", "isOk", "jsonPath"],
            extra: ["@SpringBootTest", "@Mock", "post", "isCreated", "@DataJpaTest"],
            explain: "A controller slice, a Spring-managed mock for the service, a GET request, a 200 and a check on the JSON." },
          { type: "code", file: "BookRepositoryTest.java", code: REPO_TEST, title: "@DataJpaTest: the repository",
            intro: "Starts entities and repositories with an in-memory test database (H2, when it's on the test classpath), and rolls back after each test, so tests don't leak data into each other." },
          { type: "code", file: "BookApiTest.java", code: APP_TEST, title: "@SpringBootTest: the whole app",
            intro: "Starts every bean, like running the app. <code>@AutoConfigureMockMvc</code> adds MockMvc so you can send a request through controller, service, repository and database in one go. It's the slowest kind, so keep a few of these for the most important paths." },
          { type: "match", id: "cap-which-test", title: "Which kind of test?", intro: "Drag each thing you want to check to the test annotation you'd use.",
            chips: [
              ["POST with a blank title gives 400", "web"],
              ["GET /api/books/99 gives 404", "web"],
              ["findByAuthorIgnoreCase finds \"frank herbert\"", "jpa"],
              ["A saved book can be read back through the API", "boot"],
              ["The service returns empty when the repository has nothing", "unit"],
              ["The mapper copies every field", "unit"]
            ],
            targets: [
              { id: "unit", label: "Plain JUnit + Mockito", sub: "no Spring" },
              { id: "web", label: "@WebMvcTest", sub: "controllers only" },
              { id: "jpa", label: "@DataJpaTest", sub: "repositories only" },
              { id: "boot", label: "@SpringBootTest", sub: "everything" }
            ],
            explain: "Pick the smallest test that can answer the question. It runs faster and points straight at the problem when it fails." },
          { type: "code", file: "BookControllerTest.java", code: PREDICT_SETUP, title: "Pass or fail?",
            intro: "Read each test below and predict whether it passes against the <code>BookController</code> above." },
          { type: "mcq", id: "cap-predict", kind: "Predict",
            items: [
              { q: "<pre class=\"mono\" style=\"white-space:pre-wrap;margin:.3rem 0\">when(bookService.findById(1L))\n        .thenReturn(Optional.of(new BookResponse(1L, \"Dune\", \"Frank Herbert\", 412)));\n\nmockMvc.perform(get(\"/api/books/1\"))\n        .andExpect(status().isCreated());</pre>",
                options: ["Passes", "Fails"], answer: 1,
                explain: "The GET method answers 200, and the test expects 201. JUnit reports: <i>Status expected:&lt;201&gt; but was:&lt;200&gt;</i>. 201 is for POST." },
              { q: "<pre class=\"mono\" style=\"white-space:pre-wrap;margin:.3rem 0\">when(bookService.findById(1L))\n        .thenReturn(Optional.of(new BookResponse(1L, \"Dune\", \"Frank Herbert\", 412)));\n\nmockMvc.perform(get(\"/api/books/1\"))\n        .andExpect(status().isOk())\n        .andExpect(jsonPath(\"$.name\").value(\"Dune\"));</pre>",
                options: ["Passes", "Fails"], answer: 1,
                explain: "The JSON field is called <code>title</code>, and there is no <code>name</code> field. JUnit reports: <i>No value at JSON path \"$.name\"</i>. The JSON names come from the record's components." },
              { q: "<pre class=\"mono\" style=\"white-space:pre-wrap;margin:.3rem 0\">// no when(...) at all\nmockMvc.perform(get(\"/api/books/5\"))\n        .andExpect(status().isNotFound());</pre>",
                options: ["Passes", "Fails"], answer: 0,
                explain: "A tricky one. A Mockito mock that wasn't told what to return gives a default: <code>null</code> for most objects, but an empty <code>Optional</code> for a method that returns <code>Optional</code>. So the controller sees empty and answers 404." },
              { q: "<pre class=\"mono\" style=\"white-space:pre-wrap;margin:.3rem 0\">when(bookService.findById(2L))\n        .thenReturn(Optional.of(new BookResponse(2L, \"Emma\", \"Jane Austen\", 474)));\n\nmockMvc.perform(get(\"/api/books/2\"))\n        .andExpect(status().isOk())\n        .andExpect(jsonPath(\"$.author\").value(\"Jane Austen\"));</pre>",
                options: ["Passes", "Fails"], answer: 0,
                explain: "The mock returns Emma, the controller answers 200, and <code>author</code> is a real field in the JSON." }
            ] },
          { type: "code", file: "Imports used on this page", code: IMPORTS, title: "Where everything comes from",
            intro: "All of it is in <code>spring-boot-starter-test</code>, which new Spring Boot projects already include. Your IDE adds most imports for you, but the <code>static</code> ones for <code>get</code>, <code>status</code> and <code>jsonPath</code> sometimes need typing by hand." }
        ]
      }
    ]
  });

  SBW.glossary = (SBW.glossary || []).concat([
    { term: "authentication", def: "Proving who you are, usually by logging in.", where: "capstone/2" },
    { term: "authorization", def: "Deciding what a known user is allowed to do, often from their role.", where: "capstone/2" },
    { term: "JWT (JSON Web Token)", def: "A signed token the server gives you when you log in: <code>header.payload.signature</code>. You send it with later requests so the server knows who you are.", where: "capstone/2" },
    { term: "bearer token", def: "A token sent in the header <code>Authorization: Bearer &lt;token&gt;</code>. Whoever carries it is treated as its owner, so keep it private.", where: "capstone/2" },
    { term: "base64url", def: "A way to write any text using only letters, digits, - and _. It is encoding, which anyone can undo, so it hides nothing.", where: "capstone/2" },
    { term: "401 Unauthorized", def: "The server doesn't know who you are: the token is missing, expired or invalid.", where: "capstone/2" },
    { term: "403 Forbidden", def: "The server knows who you are, and you're not allowed to do this.", where: "capstone/2" },
    { term: "security filter", def: "Code that runs before every controller and checks the token. It stops requests with no valid token before they reach your code.", where: "capstone/2" },
    { term: "mock", def: "A fake object used in a test. You tell it what to return, so the test doesn't need the real thing (like a database).", where: "capstone/3" },
    { term: "Mockito", def: "The Java library that makes mocks: <code>@Mock</code>, <code>@InjectMocks</code>, <code>when(...).thenReturn(...)</code>.", where: "capstone/3" },
    { term: "@InjectMocks", def: "Mockito builds the real class under test and passes the <code>@Mock</code> fields into its constructor.", where: "capstone/3" },
    { term: "MockMvc", def: "Sends fake HTTP requests to your controllers inside a test, with no real server, and checks the status and JSON.", where: "capstone/4" },
    { term: "@WebMvcTest", def: "A test that starts only the web layer (controllers, JSON, validation). Services must be mocked.", where: "capstone/4" },
    { term: "@MockitoBean", def: "Puts a Mockito mock into Spring in place of a real bean, for example a service in a <code>@WebMvcTest</code>. Older projects use <code>@MockBean</code>.", where: "capstone/4" },
    { term: "@DataJpaTest", def: "A test that starts only entities and repositories, with a test database that is rolled back after each test.", where: "capstone/4" },
    { term: "@SpringBootTest", def: "A test that starts the whole application. The most complete and the slowest.", where: "capstone/4" },
    { term: "jsonPath", def: "Reads one value out of a JSON response in a test. <code>$</code> is the whole response, so <code>$.title</code> is its title field.", where: "capstone/4" }
  ]);
})(window.SBW);
