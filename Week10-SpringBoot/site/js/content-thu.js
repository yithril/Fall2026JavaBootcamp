/* content-thu.js: Thursday. Entities and tables, how JPA builds them, then a Movie API built layer by layer. */
(function (SBW) {
  "use strict";

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function hl(src) { return SBW.hlJava ? SBW.hlJava(src) : esc(src); }
  function ideBox(file, src, plain) {
    return '<div class="ide"><div class="ide__bar"><span class="ide__dots"><i></i><i></i><i></i></span><span>' + esc(file) +
      '</span></div><pre class="code">' + (plain ? esc(src) : hl(src)) + "</pre></div>";
  }

  var SQL_TABLE = `CREATE TABLE movie (
  id            BIGINT NOT NULL AUTO_INCREMENT,
  title         VARCHAR(255) NOT NULL,
  director      VARCHAR(255),
  release_year  INT,
  rating        DOUBLE,
  PRIMARY KEY (id)
);`;

  var ENTITY_SHORT = `@Entity
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String director;
    private Integer releaseYear;
    private Double rating;
}`;

  var PROPS = `# Which MySQL database to use (create the moviedb database first)
spring.datasource.url=jdbc:mysql://localhost:3306/moviedb
spring.datasource.username=root
spring.datasource.password=your_password_here

# Let Hibernate create and update tables from your entities
spring.jpa.hibernate.ddl-auto=update

# Print every SQL statement Hibernate runs in the console
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true`;

  var ENTITY_FULL = `package com.example.movies.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String director;
    private Integer releaseYear;
    private Double rating;

    // JPA needs an empty constructor so it can build a Movie from a row
    public Movie() {
    }

    public Movie(String title, String director, Integer releaseYear, Double rating) {
        this.title = title;
        this.director = director;
        this.releaseYear = releaseYear;
        this.rating = rating;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDirector() { return director; }
    public void setDirector(String director) { this.director = director; }

    public Integer getReleaseYear() { return releaseYear; }
    public void setReleaseYear(Integer releaseYear) { this.releaseYear = releaseYear; }

    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
}`;

  var REPO_FULL = `package com.example.movies.repository;

import com.example.movies.models.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {

    // SELECT * FROM movie WHERE LOWER(title) LIKE LOWER('%text%')
    List<Movie> findByTitleContainingIgnoreCase(String title);

    // SELECT * FROM movie WHERE LOWER(director) = LOWER('name')
    List<Movie> findByDirectorIgnoreCase(String director);
}`;

  var SERVICE_FULL = `package com.example.movies.services;

import com.example.movies.models.Movie;
import com.example.movies.repository.MovieRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    // Constructor injection: Spring hands us the repository bean
    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Movie> findAll(String title) {
        if (title == null || title.isBlank()) {
            return movieRepository.findAll();
        }
        return movieRepository.findByTitleContainingIgnoreCase(title);
    }

    public Optional<Movie> findById(Long id) {
        return movieRepository.findById(id);
    }

    public Movie create(Movie movie) {
        return movieRepository.save(movie);
    }

    public Optional<Movie> update(Long id, Movie changes) {
        return movieRepository.findById(id).map(movie -> {
            movie.setTitle(changes.getTitle());
            movie.setDirector(changes.getDirector());
            movie.setReleaseYear(changes.getReleaseYear());
            movie.setRating(changes.getRating());
            return movieRepository.save(movie);
        });
    }

    public boolean delete(Long id) {
        if (!movieRepository.existsById(id)) {
            return false;
        }
        movieRepository.deleteById(id);
        return true;
    }
}`;

  var CONTROLLER_FULL = `package com.example.movies.controllers;

import com.example.movies.models.Movie;
import com.example.movies.services.MovieService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    // GET /api/movies   or   GET /api/movies?title=dark
    @GetMapping
    public List<Movie> getAll(@RequestParam(required = false) String title) {
        return movieService.findAll(title);
    }

    // GET /api/movies/3  (404 if there is no movie 3)
    @GetMapping("/{id}")
    public ResponseEntity<Movie> getById(@PathVariable Long id) {
        return movieService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /api/movies  (201 Created)
    @PostMapping
    public ResponseEntity<Movie> create(@RequestBody Movie movie) {
        Movie saved = movieService.create(movie);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // PUT /api/movies/3  (200, or 404)
    @PutMapping("/{id}")
    public ResponseEntity<Movie> update(@PathVariable Long id, @RequestBody Movie changes) {
        return movieService.update(id, changes)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/movies/3  (204 No Content, or 404)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (movieService.delete(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}`;

  SBW.days = SBW.days || [];
  SBW.days.push({
    id: "thu",
    short: "Thu",
    name: "Thursday",
    title: "Entities, tables and building an API",
    blurb: "See the table your entity turns into, learn how Spring Data JPA creates and updates it, then build a Movie API one layer at a time.",
    topics: ["Entities become tables", "Build a Movie API"],
    sections: [

      // ---------------------------------------------------------------- 1
      {
        id: "thu-table",
        nav: "Entity vs table",
        title: "From a Java class to a SQL table",
        tag: "Warm-up",
        lead: "<p>On Wednesday you saw that an <code>@Entity</code> class maps to a table. Today you see <b>exactly</b> which table. Put the SQL you would write by hand next to the Java class that makes it. Every line on the left has a partner on the right.</p>",
        review: "<ul><li>Each <code>@Entity</code> class becomes one table. Each field becomes one column.</li><li><code>@Id</code> marks the primary key. <code>@GeneratedValue(strategy = GenerationType.IDENTITY)</code> becomes <code>AUTO_INCREMENT</code>, so the database picks the id.</li><li>Java types turn into column types: <code>Long</code> to <code>BIGINT</code>, <code>String</code> to <code>VARCHAR(255)</code>, <code>Integer</code> to <code>INT</code>, <code>Double</code> to <code>DOUBLE</code>.</li><li>camelCase names become snake_case: <code>releaseYear</code> becomes <code>release_year</code>.</li><li>A primitive like <code>int</code> can never be null, so its column gets <code>NOT NULL</code>.</li></ul>",
        blocks: [
          { type: "html", html: '<div class="compare"><div><h4>What you would write in MySQL</h4>' + ideBox("schema.sql", SQL_TABLE, true) +
            '</div><div><h4>What you write in Java instead</h4>' + ideBox("Movie.java", ENTITY_SHORT) + "</div></div>" },
          { type: "html", html: "<p>Line them up:</p><ul><li><code>@Entity</code> on <code>class Movie</code> gives you <code>CREATE TABLE movie</code>. The class name becomes the table name.</li><li><code>@Id</code> gives you <code>PRIMARY KEY (id)</code>.</li><li><code>@GeneratedValue(strategy = GenerationType.IDENTITY)</code> gives you <code>AUTO_INCREMENT</code>. MySQL picks 1, 2, 3 and so on. You never set the id yourself.</li><li><code>@Column(nullable = false)</code> gives you <code>NOT NULL</code> on that one column.</li><li>A field with no annotation still becomes a column. You only add annotations when you want something different from the default.</li></ul>" },
          { type: "match", id: "thu-types", title: "Java type to column type", intro: "Drag each Java field type to the MySQL column type Hibernate makes for it.",
            targets: [
              { id: "bigint", label: "<code>BIGINT</code>", sub: "a big whole number" },
              { id: "varchar", label: "<code>VARCHAR(255)</code>", sub: "text up to 255 characters" },
              { id: "int", label: "<code>INT</code>", sub: "a normal whole number" },
              { id: "double", label: "<code>DOUBLE</code>", sub: "a decimal number" },
              { id: "bit", label: "<code>BIT</code>", sub: "true or false" },
              { id: "date", label: "<code>DATE</code>", sub: "a day with no time" }
            ],
            chips: [["Long", "bigint"], ["String", "varchar"], ["Integer", "int"], ["Double", "double"], ["Boolean", "bit"], ["LocalDate", "date"]],
            codeChips: true,
            explain: "If you watch the SQL log you may see <code>float(53)</code> for a <code>Double</code>. MySQL stores that as a <code>DOUBLE</code>, so it is the same thing." },
          { type: "tip", kind: "key", label: "Naming rule", html: "Spring Boot turns camelCase into snake_case for you. The field <code>releaseYear</code> lives in the column <code>release_year</code>. The class <code>MovieReview</code> lives in the table <code>movie_review</code>. In Java you always use the Java name. In SQL you use the column name." },
          { type: "typed", id: "thu-snake", title: "What is the column called?",
            items: [
              { q: "Field <code>private Integer releaseYear;</code> becomes the column...", accept: ["release_year"], answer: "<code>release_year</code>", explain: "Each capital letter becomes an underscore plus the lowercase letter." },
              { q: "Field <code>private LocalDateTime createdAt;</code> becomes the column...", accept: ["created_at"], answer: "<code>created_at</code>" },
              { q: "Class <code>public class MovieReview</code> becomes the table...", accept: ["movie_review"], answer: "<code>movie_review</code>", explain: "Class names follow the same rule." }
            ] },
          { type: "mcq", id: "thu-table-mcq",
            items: [
              { q: "You change <code>private Integer releaseYear;</code> to <code>private int releaseYear;</code> and build a fresh table. What changes in the column?", options: ["Nothing at all", "It becomes <code>NOT NULL</code>", "It becomes <code>VARCHAR</code>", "It gets <code>AUTO_INCREMENT</code>"], answer: 1,
                explain: "A primitive <code>int</code> can never hold null, so Hibernate makes the column <code>NOT NULL</code>. Use <code>Integer</code> when a value is allowed to be missing." },
              { q: "Which annotation makes MySQL choose the id for each new row?", options: ["<code>@Id</code>", "<code>@Column</code>", "<code>@GeneratedValue(strategy = GenerationType.IDENTITY)</code>", "<code>@Entity</code>"], answer: 2,
                explain: "<code>@Id</code> says which field is the primary key. <code>@GeneratedValue</code> with <code>IDENTITY</code> says the database fills it in with <code>AUTO_INCREMENT</code>." },
              { q: "You want the table to be called <code>movies</code> (plural) while the class stays <code>Movie</code>. What do you add?", options: ["<code>@Table(name = \"movies\")</code>", "<code>@Entity(\"movies\")</code>", "Rename the class to <code>Movies</code>, there is no other way", "<code>@Column(name = \"movies\")</code>"], answer: 0,
                explain: "<code>@Table</code> sets the table name. <code>@Column(name = ...)</code> does the same job for one column." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 2
      {
        id: "thu-ddl",
        nav: "How JPA builds tables",
        title: "How Spring Data JPA creates and updates tables",
        lead: "<p>You never ran that <code>CREATE TABLE</code> yourself. Hibernate, the engine inside Spring Data JPA, can write it for you when the app starts. One setting in <code>application.properties</code> decides how much it is allowed to do: <code>spring.jpa.hibernate.ddl-auto</code>.</p>",
        review: "<ul><li><code>ddl-auto</code> decides what Hibernate does to your tables when the app starts.</li><li><code>none</code>: touch nothing. <code>validate</code>: check the tables match, and refuse to start if they do not.</li><li><code>update</code>: create missing tables and add missing columns. It never drops a column or a table.</li><li><code>create</code>: drop and rebuild every table at start, so all data is wiped each run. <code>create-drop</code>: the same, and it also drops the tables when the app stops.</li><li>With MySQL the default is <code>none</code>, so set it yourself.</li><li><code>spring.jpa.show-sql=true</code> prints the SQL so you can see what Hibernate did.</li></ul>",
        blocks: [
          { type: "code", file: "src/main/resources/application.properties", lang: "plain", code: PROPS, title: "Settings for MySQL",
            intro: "You also need the <b>MySQL Driver</b> dependency (<code>mysql-connector-j</code>). Create the empty database once in MySQL with <code>CREATE DATABASE moviedb;</code>. Hibernate makes the tables, it does not make the database." },
          { type: "html", html: "<h3>The five ddl-auto values</h3><table class=\"fake-table\"><thead><tr><th>Value</th><th>What happens when the app starts</th><th>Your data</th><th>When to use it</th></tr></thead><tbody>" +
            "<tr><td class=\"mono\">none</td><td>Nothing. Hibernate leaves the tables alone.</td><td>Safe</td><td>Someone else manages the tables</td></tr>" +
            "<tr><td class=\"mono\">validate</td><td>Checks that every entity has a matching table and columns. If something is missing, the app refuses to start.</td><td>Safe</td><td>Real jobs, to catch mistakes early</td></tr>" +
            "<tr><td class=\"mono\">update</td><td>Creates missing tables and adds missing columns.</td><td>Kept</td><td>Class projects like ours</td></tr>" +
            "<tr><td class=\"mono\">create</td><td>Drops every table, then builds them fresh.</td><td>Wiped on every start</td><td>Experiments</td></tr>" +
            "<tr><td class=\"mono\">create-drop</td><td>Like <code>create</code>, and it also drops the tables when the app stops.</td><td>Gone when you stop</td><td>Tests and quick demos</td></tr>" +
            "</tbody></table>" },
          { type: "anim", name: "ddlAuto", intro: "Watch <code>update</code> handle a new field, a deleted field and a renamed field. Keep an eye on the columns that stay behind." },
          { type: "tip", kind: "warn", html: "<code>update</code> <b>only adds</b>. Delete a field, and its column stays. Rename a field, and you get a second column while the old one sits there. It also will not change an existing column, so adding <code>@Column(nullable = false)</code> later does nothing to a column that already exists. When your table gets messy while you are learning, drop the table in MySQL (or run once with <code>create</code>) and let Hibernate build it clean." },
          { type: "tip", kind: "tip", label: "Did not set it?", html: "If you leave <code>ddl-auto</code> out, Spring Boot uses <code>none</code> for MySQL. Then your first request fails with an error like <i>Table 'moviedb.movie' doesn't exist</i>. Add <code>spring.jpa.hibernate.ddl-auto=update</code> and restart." },
          { type: "mcq", id: "thu-ddl-mcq",
            items: [
              { q: "You saved 20 movies yesterday with <code>ddl-auto=create</code>. Today you restart the app. How many movies are in the table?", options: ["20", "0", "40", "The app will not start"], answer: 1,
                explain: "<code>create</code> drops and rebuilds every table at start, so the rows are gone." },
              { q: "With <code>ddl-auto=update</code>, you delete the <code>director</code> field and restart. What happens to the <code>director</code> column?", options: ["It is dropped", "It is renamed", "It stays, unused", "The app crashes"], answer: 2,
                explain: "<code>update</code> never drops anything, because dropping a column could destroy data you wanted." },
              { q: "Your teammate's app runs with <code>validate</code>. They add a field to an entity but nobody adds the column. What happens?", options: ["Hibernate adds the column", "The app refuses to start and names the missing column", "The field is ignored", "The table is wiped"], answer: 1,
                explain: "<code>validate</code> only checks. It changes nothing, so a mismatch stops the app before anything goes wrong." },
              { q: "Which line lets you see the SQL Hibernate runs?", options: ["<code>spring.jpa.show-sql=true</code>", "<code>spring.jpa.hibernate.ddl-auto=update</code>", "<code>logging.sql=on</code>", "<code>spring.datasource.url=...</code>"], answer: 0,
                explain: "Turn it on while you learn. Every <code>select</code>, <code>insert</code> and <code>alter table</code> shows up in your console." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 3
      {
        id: "thu-entity",
        nav: "Step 1: entity",
        title: "Build step 1: the Movie entity",
        lead: "<p>For the rest of today you build a <b>Movie API</b> from an empty project, one layer at a time, in the same order every time: <b>entity, repository, service, controller</b>. Each step has a short check, then the finished code to compare with yours.</p>" +
          "<p>Start a project in Spring Initializr with <b>Spring Web</b>, <b>Spring Data JPA</b> and <b>MySQL Driver</b>. Make four packages next to your main class: <code>models</code>, <code>repository</code>, <code>services</code> and <code>controllers</code>.</p>",
        review: "<ul><li>The entity lives in <code>models</code> and is marked <code>@Entity</code>.</li><li>Fields: <code>id</code> (<code>Long</code>, with <code>@Id</code> and <code>@GeneratedValue</code>), <code>title</code>, <code>director</code>, <code>releaseYear</code>, <code>rating</code>.</li><li>JPA needs an empty constructor so it can rebuild objects from rows.</li><li>Getters and setters let JPA and your code read and change the fields.</li></ul>",
        blocks: [
          { type: "codeFill", id: "thu-fill-entity", title: "Finish the entity", file: "models/Movie.java",
            code: `[[0]]
public class Movie {

    [[1]]
    @GeneratedValue(strategy = GenerationType.[[2]])
    private [[3]] id;

    @Column(nullable = [[4]])
    private String title;

    private String director;
    private Integer releaseYear;
    private Double rating;

    public [[5]]() {
    }
}`,
            answers: ["@Entity", "@Id", "IDENTITY", "Long", "false", "Movie"],
            extra: ["@Table", "@Service", "AUTO", "String", "true", "void"],
            explain: "The empty constructor is named after the class, with no return type. <code>nullable = false</code> means the title column is <code>NOT NULL</code>." },
          { type: "code", file: "models/Movie.java", code: ENTITY_FULL, title: "Finished code: Movie.java" },
          { type: "reveal", id: "thu-entity-why",
            items: [
              { q: "Why does <code>id</code> use <code>Long</code> and not <code>long</code>?", a: "A new movie has no id until the database picks one. <code>Long</code> can be <code>null</code> to mean \"not saved yet\". A primitive <code>long</code> would be <code>0</code>, which looks like a real id." },
              { q: "Why does JPA need the empty constructor <code>public Movie() {}</code>?", a: "When JPA reads a row, it first makes an empty <code>Movie</code>, then fills in each field from the columns. Without an empty constructor it cannot make that first object." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 4
      {
        id: "thu-repo",
        nav: "Step 2: repository",
        title: "Build step 2: the repository",
        lead: "<p>The repository is an <b>interface</b>. You never write a class for it. Spring Data JPA builds the class while the app starts, and it already knows <code>findAll</code>, <code>findById</code>, <code>save</code>, <code>deleteById</code>, <code>existsById</code> and <code>count</code>.</p>" +
          "<p>You can add your own searches just by <b>naming a method</b> the right way. These are called <b>derived queries</b>: Spring reads the method name and writes the SQL.</p>",
        review: "<ul><li><code>MovieRepository extends JpaRepository&lt;Movie, Long&gt;</code>: the entity type, then the id type.</li><li>Spring builds the class for you, with <code>findAll</code>, <code>findById</code>, <code>save</code>, <code>deleteById</code> and more.</li><li>Derived queries: <code>findBy</code> plus a field name, plus optional words like <code>Containing</code> and <code>IgnoreCase</code>.</li><li>The field name in the method must match the Java field, so <code>findByReleaseYear</code>, never <code>findByRelease_year</code>.</li></ul>",
        blocks: [
          { type: "codeFill", id: "thu-fill-repo", title: "Finish the repository", file: "repository/MovieRepository.java",
            code: `@Repository
public [[0]] MovieRepository extends [[1]]<[[2]], [[3]]> {

    List<Movie> findByTitleContainingIgnoreCase(String title);

    List<Movie> [[4]](String director);
}`,
            answers: ["interface", "JpaRepository", "Movie", "Long", "findByDirectorIgnoreCase"],
            extra: ["class", "CrudController", "Integer", "getDirector", "searchDirector"],
            explain: "The first type is the entity, the second is the type of its <code>@Id</code> field." },
          { type: "code", file: "repository/MovieRepository.java", code: REPO_FULL, title: "Finished code: MovieRepository.java" },
          { type: "typed", id: "thu-derived", title: "Name the method", intro: "Write just the method name. Spring will turn it into SQL.",
            items: [
              { q: "Find every movie released in a given year. <code>List&lt;Movie&gt; ____(Integer releaseYear);</code>", accept: ["findByReleaseYear"], answer: "<code>findByReleaseYear</code>", explain: "<code>findBy</code> plus the Java field name, with a capital first letter." },
              { q: "Find movies with a rating of at least some number. <code>List&lt;Movie&gt; ____(Double rating);</code>", accept: ["findByRatingGreaterThanEqual", "findByRatingGreaterThanEqualOrderByRatingDesc"], answer: "<code>findByRatingGreaterThanEqual</code>", explain: "<code>GreaterThanEqual</code> means <code>&gt;=</code>. <code>GreaterThan</code> alone means <code>&gt;</code>.", hint: "Start with findByRating, then add the word for \"greater than or equal\"." }
            ] },
          { type: "mcq", id: "thu-repo-mcq",
            items: [
              { q: "<code>findByTitleContainingIgnoreCase(\"dark\")</code> runs which search?", options: ["<code>title = 'dark'</code>", "<code>LOWER(title) LIKE '%dark%'</code>", "<code>title LIKE 'dark%'</code>", "It does not compile"], answer: 1,
                explain: "<code>Containing</code> wraps the text in <code>%</code> on both sides, and <code>IgnoreCase</code> lowercases both sides. So it finds \"The Dark Knight\" and \"Darkest Hour\"." },
              { q: "Where does the code for <code>save()</code> come from?", options: ["You write it in MovieRepository", "Spring Data JPA generates it while the app starts", "MySQL", "The controller"], answer: 1,
                explain: "You only write the interface. Spring makes a class behind it and registers it as a bean you can inject." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 5
      {
        id: "thu-service",
        nav: "Step 3: service",
        title: "Build step 3: the service",
        lead: "<p>The service holds the logic between the web and the database. It asks for the repository through its <b>constructor</b>, and Spring hands it over. That is the dependency injection you saw on Wednesday, now in your own code.</p>",
        review: "<ul><li>Mark the class <code>@Service</code> so Spring makes it a bean.</li><li>Ask for the repository in the constructor and keep it in a <code>private final</code> field. With one constructor you do not need <code>@Autowired</code>.</li><li><code>findById</code> returns an <code>Optional</code>: maybe a movie, maybe empty.</li><li><code>update</code> loads the existing movie, copies the new values onto it, then saves.</li><li><code>delete</code> returns <code>false</code> when there was nothing to delete, so the controller can send a 404.</li></ul>",
        blocks: [
          { type: "codeFill", id: "thu-fill-service", title: "Finish the service", file: "services/MovieService.java",
            code: `[[0]]
public class MovieService {

    private [[1]] MovieRepository movieRepository;

    public [[2]](MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public [[3]]<Movie> findById(Long id) {
        return movieRepository.findById(id);
    }

    public Movie create(Movie movie) {
        return movieRepository.[[4]](movie);
    }
}`,
            answers: ["@Service", "final", "MovieService", "Optional", "save"],
            extra: ["@Entity", "static", "void", "List", "insert"],
            explain: "<code>final</code> means the field is set once in the constructor and never swapped. <code>save</code> inserts when the id is null." },
          { type: "code", file: "services/MovieService.java", code: SERVICE_FULL, title: "Finished code: MovieService.java" },
          { type: "reveal", id: "thu-service-why",
            items: [
              { q: "Why does <code>findById</code> return <code>Optional&lt;Movie&gt;</code> instead of just <code>Movie</code>?", a: "The movie might not exist. An <code>Optional</code> forces the caller to decide what to do when it is empty. The controller uses that to send a 404 instead of crashing on a <code>null</code>." },
              { q: "In <code>update</code>, why load the movie first instead of saving <code>changes</code> straight away?", a: "Loading first tells you whether the movie exists. If it does not, you return an empty <code>Optional</code> and the controller sends 404. It also keeps the existing id, so <code>save</code> updates the same row." },
              { q: "Why not put this logic straight in the controller?", a: "Keeping it in the service keeps each layer to one job. The controller only deals with HTTP. Tomorrow the service also does the DTO mapping, and the controller barely changes." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 6
      {
        id: "thu-controller",
        nav: "Step 4: controller",
        title: "Build step 4: the controller",
        lead: "<p>The controller turns HTTP requests into service calls and picks the status code for each answer. Here are the five endpoints you are building:</p>" +
          "<table class=\"fake-table\"><thead><tr><th>Request</th><th>Does</th><th>Success</th><th>Missing id</th></tr></thead><tbody>" +
          "<tr><td>GET <code>/api/movies</code> (optional <code>?title=</code>)</td><td>List movies</td><td>200</td><td></td></tr>" +
          "<tr><td>GET <code>/api/movies/{id}</code></td><td>One movie</td><td>200</td><td>404</td></tr>" +
          "<tr><td>POST <code>/api/movies</code></td><td>Add a movie</td><td>201</td><td></td></tr>" +
          "<tr><td>PUT <code>/api/movies/{id}</code></td><td>Replace a movie</td><td>200</td><td>404</td></tr>" +
          "<tr><td>DELETE <code>/api/movies/{id}</code></td><td>Remove a movie</td><td>204</td><td>404</td></tr>" +
          "</tbody></table>",
        review: "<ul><li><code>@RestController</code> plus <code>@RequestMapping(\"/api/movies\")</code> sets the base path for every method.</li><li><code>@GetMapping</code>, <code>@PostMapping</code>, <code>@PutMapping</code> and <code>@DeleteMapping</code> pick the verb.</li><li><code>@PathVariable</code> reads <code>{id}</code> from the path. <code>@RequestParam(required = false)</code> reads an optional <code>?title=</code>.</li><li><code>@RequestBody</code> turns the JSON body into a Java object.</li><li><code>ResponseEntity</code> lets you choose the status: <code>ok</code> (200), <code>status(HttpStatus.CREATED)</code> (201), <code>noContent()</code> (204), <code>notFound()</code> (404).</li></ul>",
        blocks: [
          { type: "codeFill", id: "thu-fill-ctrl", title: "Finish the controller", file: "controllers/MovieController.java",
            code: `@RestController
@RequestMapping("/api/movies")
public class MovieController {

    // constructor injection of movieService left out to save space

    @GetMapping
    public List<Movie> getAll([[0]](required = false) String title) {
        return movieService.findAll(title);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Movie> getById([[1]] Long id) {
        return movieService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.[[2]]().build());
    }

    [[3]]
    public ResponseEntity<Movie> create([[4]] Movie movie) {
        Movie saved = movieService.create(movie);
        return ResponseEntity.status(HttpStatus.[[5]]).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (movieService.delete(id)) {
            return ResponseEntity.[[6]]().build();
        }
        return ResponseEntity.notFound().build();
    }
}`,
            answers: ["@RequestParam", "@PathVariable", "notFound", "@PostMapping", "@RequestBody", "CREATED", "noContent"],
            extra: ["@RequestHeader", "badRequest", "@PutMapping", "OK", "ok"],
            explain: "Path pieces use <code>@PathVariable</code>, the query string uses <code>@RequestParam</code>, and the JSON body uses <code>@RequestBody</code>." },
          { type: "code", file: "controllers/MovieController.java", code: CONTROLLER_FULL, title: "Finished code: MovieController.java" },
          { type: "mcq", id: "thu-ctrl-mcq",
            items: [
              { q: "A client sends <code>GET /api/movies/999</code> and there is no movie 999. What comes back?", options: ["200 with an empty body", "404 Not Found", "500 Internal Server Error", "204 No Content"], answer: 1,
                explain: "<code>findById</code> returns an empty <code>Optional</code>, so <code>.orElse(ResponseEntity.notFound().build())</code> runs." },
              { q: "Why does <code>delete</code> return <code>ResponseEntity&lt;Void&gt;</code>?", options: ["Because 204 has no body", "Because Void is faster", "Because DELETE is not allowed to return anything ever", "It is a typo"], answer: 0,
                explain: "204 No Content means \"it worked, and there is nothing to show you\". <code>Void</code> says there is no body." },
              { q: "Which request reaches <code>getAll</code> with <code>title</code> set to <code>\"star\"</code>?", options: ["<code>GET /api/movies/star</code>", "<code>GET /api/movies?title=star</code>", "<code>POST /api/movies</code> with <code>{\"title\":\"star\"}</code>", "<code>GET /api/movies/title/star</code>"], answer: 1,
                explain: "<code>@RequestParam</code> reads the query string, the part after <code>?</code>." }
            ] },
          { type: "tip", kind: "warn", label: "Coming Friday", html: "Today the controller takes and returns the <code>Movie</code> entity itself. That works, and it has a hole: if a client sends <code>\"id\": 3</code> in a POST body, <code>save()</code> sees an id that exists and <b>overwrites movie 3</b>. On Friday you fix this with DTOs, small classes that control exactly what goes in and out." }
        ]
      },

      // ---------------------------------------------------------------- 7
      {
        id: "thu-try",
        nav: "Try it",
        title: "Try your API in Swagger or Insomnia",
        lead: "<p>Run the app and send it real requests. Use whichever tool you like.</p>" +
          "<ul><li><b>Swagger UI:</b> add the <code>springdoc-openapi-starter-webmvc-ui</code> dependency, restart, and open <code>http://localhost:8080/swagger-ui/index.html</code>. Click an endpoint, then <b>Try it out</b>.</li>" +
          "<li><b>Insomnia:</b> make a new request, pick the verb, type <code>http://localhost:8080/api/movies</code>, and for POST or PUT choose a JSON body.</li></ul>",
        review: "<ul><li>Swagger UI lists your endpoints at <code>/swagger-ui/index.html</code> once springdoc is added.</li><li>POST with a JSON body. Expect 201 and the saved movie with its new id.</li><li>Check every status code: 200, 201, 204 and 404.</li><li>Watch the console: with <code>show-sql</code> on you see each SQL statement.</li></ul>",
        blocks: [
          { type: "code", file: "POST /api/movies (body)", lang: "plain", code: `{
  "title": "Spirited Away",
  "director": "Hayao Miyazaki",
  "releaseYear": 2001,
  "rating": 8.6
}`, title: "A body to POST", intro: "No <code>id</code> in the body. The database picks it." },
          { type: "buildReq", id: "thu-req", title: "Build each test request", intro: "Write each request here first, then send it to your own API in Swagger or Insomnia and check the status code you get.",
            items: [
              { task: "Add Spirited Away (the body above).", verb: "POST", path: ["/api/movies"], note: "Expect 201 Created and the movie back with its new id." },
              { task: "See every movie.", verb: "GET", path: ["/api/movies"] },
              { task: "Search for movies with \"away\" in the title.", verb: "GET", path: ["/api/movies?title=away"], hint: "The search goes in the query string." },
              { task: "Fetch movie 1.", verb: "GET", path: ["/api/movies/1"] },
              { task: "Replace movie 1 with new values.", verb: "PUT", path: ["/api/movies/1"], note: "Send the whole movie in the body." },
              { task: "Remove movie 1.", verb: "DELETE", path: ["/api/movies/1"], note: "Expect 204 No Content. Ask for it again and you get 404." }
            ] },
          { type: "reveal", id: "thu-try-think",
            items: [
              { q: "You POST a movie, stop the app, change <code>ddl-auto</code> to <code>create</code>, and start it again. Where is your movie?", a: "Gone. <code>create</code> drops and rebuilds the table at start. Switch back to <code>update</code> to keep your rows." },
              { q: "You send a POST body with <code>\"releaseYear\": \"two thousand\"</code>. What do you expect, and why?", a: "A 400 Bad Request. Spring cannot turn that text into an <code>Integer</code>, so it rejects the body before your code runs." },
              { q: "Look at the console after a GET by id. What SQL do you see?", a: "A <code>select</code> from <code>movie</code> with <code>where m1_0.id=?</code> (the alias may differ). The <code>?</code> is where Hibernate safely plugs in the id." }
            ] },
          { type: "panel", kind: "assignment", title: "Your turn", html: "<ol><li>Add a derived query <code>findByDirectorIgnoreCase</code> to the service and controller so <code>GET /api/movies?director=nolan</code> works. Keep <code>?title=</code> working too.</li><li>Add a field <code>private String genre;</code> to the entity, restart with <code>update</code>, and look at the table in MySQL. Which SQL did Hibernate run?</li><li>Try to make <code>GET /api/movies/abc</code> happen. What status do you get, and why?</li></ol><p>Tomorrow you add DTOs, validation and a cleaner way to handle many filters.</p>" }
        ]
      }
    ]
  });

  SBW.glossary = (SBW.glossary || []).concat([
    { term: "ddl-auto", def: "The setting <code>spring.jpa.hibernate.ddl-auto</code>. It decides what Hibernate does to your tables at start: <code>none</code>, <code>validate</code>, <code>update</code>, <code>create</code> or <code>create-drop</code>.", where: "thu/2" },
    { term: "Hibernate", def: "The library inside Spring Data JPA that turns entities into SQL. It writes the <code>CREATE TABLE</code>, <code>INSERT</code> and <code>SELECT</code> statements for you.", where: "thu/2" },
    { term: "show-sql", def: "<code>spring.jpa.show-sql=true</code> prints every SQL statement Hibernate runs, so you can see what your code did to the database.", where: "thu/2" },
    { term: "snake_case", def: "Words in lowercase joined with underscores, like <code>release_year</code>. Spring Boot names columns this way from camelCase Java fields.", where: "thu/1" },
    { term: "AUTO_INCREMENT", def: "A MySQL column option that picks the next number for each new row. <code>@GeneratedValue(strategy = GenerationType.IDENTITY)</code> asks for it.", where: "thu/1" },
    { term: "derived query", def: "A repository method whose name Spring turns into SQL, like <code>findByTitleContainingIgnoreCase</code>. You write no query yourself.", where: "thu/4" },
    { term: "Optional", def: "A Java box that holds a value or is empty. <code>findById</code> returns one, so you must handle the \"not found\" case.", where: "thu/5" },
    { term: "ResponseEntity", def: "A Spring class that holds a response body plus its status code and headers, so a controller can send 201, 204 or 404.", where: "thu/6" }
  ]);
})(window.SBW);
