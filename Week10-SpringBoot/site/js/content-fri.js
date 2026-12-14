/* content-fri.js: Friday. DTOs, records, validation, a static mapper, relationships, a search record for many query params,
   and optional inheritance examples. Every Java example here was compiled and tested in a scratch Spring Boot 3.3 project. */
(function (SBW) {
  "use strict";

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function hl(src) { return SBW.hlJava ? SBW.hlJava(src) : esc(src); }
  function ideBox(file, src) {
    return '<div class="ide"><div class="ide__bar"><span class="ide__dots"><i></i><i></i><i></i></span><span>' + esc(file) +
      '</span></div><pre class="code">' + hl(src) + "</pre></div>";
  }

  var ENTITY_GROWN = `@Entity
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String director;
    private Integer releaseYear;
    private Double rating;

    // New: the server fills this in when the row is first saved
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    // New: notes for staff only, never for the public
    private String internalNotes;

    // constructors, getters and setters...
}`;

  var CLASS_VERSION = `public class MovieResponse {

    private final Long id;
    private final String title;
    private final String director;
    private final Integer releaseYear;
    private final Double rating;

    public MovieResponse(Long id, String title, String director,
                         Integer releaseYear, Double rating) {
        this.id = id;
        this.title = title;
        this.director = director;
        this.releaseYear = releaseYear;
        this.rating = rating;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDirector() { return director; }
    public Integer getReleaseYear() { return releaseYear; }
    public Double getRating() { return rating; }

    // ...plus equals(), hashCode() and toString(), another 30 lines
}`;

  var RECORD_VERSION = `public record MovieResponse(
        Long id,
        String title,
        String director,
        Integer releaseYear,
        Double rating
) {
}`;

  var RECORD_USE = `MovieResponse a = new MovieResponse(1L, "Coco", "Lee Unkrich", 2017, 8.4);

a.title();          // "Coco"         (no "get" in front)
a.releaseYear();    // 2017
a.toString();       // MovieResponse[id=1, title=Coco, director=Lee Unkrich, ...]

MovieResponse b = new MovieResponse(1L, "Coco", "Lee Unkrich", 2017, 8.4);
a.equals(b);        // true: same values means equal

a.setTitle("Up");   // does not compile: records have no setters`;

  var REQUEST_DTO = `package com.example.movies.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// What a client may send for POST and PUT. No id, no createdAt, no internalNotes.
public record MovieCreateRequest(

        @NotBlank(message = "title is required")
        @Size(max = 200)
        String title,

        @NotBlank(message = "director is required")
        String director,

        @NotNull
        @Min(1888)
        @Max(2100)
        Integer releaseYear,

        @DecimalMin("0.0")
        @DecimalMax("10.0")
        Double rating
) {
}`;

  var RESPONSE_DTO = `package com.example.movies.dto;

import java.time.LocalDateTime;

// What the API sends back. These names are the JSON field names clients see.
public record MovieResponse(
        Long id,
        String title,
        String director,
        Integer releaseYear,
        Double rating,
        LocalDateTime createdAt
) {
}`;

  var VALIDATION_DEP = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>`;

  var MAPPER = `package com.example.movies.dto;

import com.example.movies.models.Movie;

// A utility class: only static methods, so nobody ever needs a MovieMapper object
public final class MovieMapper {

    private MovieMapper() {
        // private constructor: "new MovieMapper()" will not compile
    }

    // request in, new entity out (id stays null, so save() inserts)
    public static Movie toEntity(MovieCreateRequest request) {
        Movie movie = new Movie();
        movie.setTitle(request.title());
        movie.setDirector(request.director());
        movie.setReleaseYear(request.releaseYear());
        movie.setRating(request.rating());
        return movie;
    }

    // for PUT: copy the request onto a movie you already loaded
    public static void updateEntity(Movie movie, MovieCreateRequest request) {
        movie.setTitle(request.title());
        movie.setDirector(request.director());
        movie.setReleaseYear(request.releaseYear());
        movie.setRating(request.rating());
    }

    // entity in, response out (internalNotes is left behind on purpose)
    public static MovieResponse toResponse(Movie movie) {
        return new MovieResponse(
                movie.getId(),
                movie.getTitle(),
                movie.getDirector(),
                movie.getReleaseYear(),
                movie.getRating(),
                movie.getCreatedAt()
        );
    }
}`;

  var SERVICE = `@Service
public class MovieService {

    private final MovieRepository movieRepository;

    // Only the repository is injected. The mapper is static, so there is nothing to inject.
    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public Optional<MovieResponse> findById(Long id) {
        return movieRepository.findById(id).map(MovieMapper::toResponse);
    }

    public MovieResponse create(MovieCreateRequest request) {
        Movie saved = movieRepository.save(MovieMapper.toEntity(request));
        return MovieMapper.toResponse(saved);
    }

    public Optional<MovieResponse> update(Long id, MovieCreateRequest request) {
        return movieRepository.findById(id).map(movie -> {
            MovieMapper.updateEntity(movie, request);
            return MovieMapper.toResponse(movieRepository.save(movie));
        });
    }

    public boolean delete(Long id) {
        if (!movieRepository.existsById(id)) {
            return false;
        }
        movieRepository.deleteById(id);
        return true;
    }

    // search comes in section 7
}`;

  var CONTROLLER = `package com.example.movies.controllers;

import com.example.movies.dto.MovieCreateRequest;
import com.example.movies.dto.MovieResponse;
import com.example.movies.dto.MovieSearchParams;
import com.example.movies.services.MovieService;
import jakarta.validation.Valid;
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

    // GET /api/movies?director=Nolan&minYear=2010  (see section 7)
    @GetMapping
    public List<MovieResponse> search(MovieSearchParams params) {
        return movieService.search(params);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MovieResponse> getById(@PathVariable Long id) {
        return movieService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<MovieResponse> create(@Valid @RequestBody MovieCreateRequest request) {
        MovieResponse created = movieService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MovieResponse> update(@PathVariable Long id,
                                                @Valid @RequestBody MovieCreateRequest request) {
        return movieService.update(id, request)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (movieService.delete(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}`;

  var MANY_PARAMS = `@GetMapping
public List<MovieResponse> search(
        @RequestParam(required = false) String title,
        @RequestParam(required = false) String director,
        @RequestParam(required = false) Integer minYear,
        @RequestParam(required = false) Integer maxYear,
        @RequestParam(required = false) Double minRating) {

    return movieService.search(title, director, minYear, maxYear, minRating);
}`;

  var SEARCH_RECORD = `// dto/MovieSearchParams.java
public record MovieSearchParams(
        String title,
        String director,
        Integer minYear,
        Integer maxYear,
        Double minRating
) {
}

// MovieController.java
@GetMapping
public List<MovieResponse> search(MovieSearchParams params) {
    return movieService.search(params);
}`;

  var SEARCH_SERVICE = `public List<MovieResponse> search(MovieSearchParams p) {
    return movieRepository.findAll().stream()
            .filter(m -> p.title() == null
                    || m.getTitle().toLowerCase().contains(p.title().toLowerCase()))
            .filter(m -> p.director() == null
                    || p.director().equalsIgnoreCase(m.getDirector()))
            .filter(m -> p.minYear() == null || m.getReleaseYear() >= p.minYear())
            .filter(m -> p.maxYear() == null || m.getReleaseYear() <= p.maxYear())
            .filter(m -> p.minRating() == null
                    || (m.getRating() != null && m.getRating() >= p.minRating()))
            .map(MovieMapper::toResponse)
            .toList();
}`;

  var BOOK_ENTITY = `@Entity
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private Integer publishedYear;

    // The owning side: the book table gets an author_id column
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id")
    private Author author;

    // constructors, getters and setters...
}`;

  var AUTHOR_ENTITY = `@Entity
public class Author {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // The other side. "author" is the name of the field in Book.
    // No column is made for this list.
    @OneToMany(mappedBy = "author")
    private List<Book> books = new ArrayList<>();

    // constructors, getters and setters...
}`;

  var MANY_TO_MANY = `@Entity
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @ManyToMany
    @JoinTable(
            name = "student_course",
            joinColumns = @JoinColumn(name = "student_id"),
            inverseJoinColumns = @JoinColumn(name = "course_id")
    )
    private Set<Course> courses = new HashSet<>();

    // constructors, getters and setters...
}

@Entity
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @ManyToMany(mappedBy = "courses")
    private Set<Student> students = new HashSet<>();

    // constructors, getters and setters...
}`;

  var BOOK_REQUEST = `import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BookRequest(
        @NotBlank String title,
        Integer publishedYear,
        @NotNull Long authorId
) {
}`;

  var BOOK_RESPONSE = `public record BookResponse(
        Long id,
        String title,
        Integer publishedYear,
        Long authorId        // just the id, never the whole Author
) {
}`;

  var AUTHOR_RESPONSE = `public record AuthorResponse(
        Long id,
        String name          // no list of books here
) {
}`;

  var LIBRARY_MAPPER = `public final class LibraryMapper {

    private LibraryMapper() {
    }

    public static AuthorResponse toResponse(Author author) {
        return new AuthorResponse(author.getId(), author.getName());
    }

    public static BookResponse toResponse(Book book) {
        Long authorId = book.getAuthor() == null ? null : book.getAuthor().getId();
        return new BookResponse(book.getId(), book.getTitle(),
                book.getPublishedYear(), authorId);
    }

    public static Book toEntity(BookRequest request, Author author) {
        Book book = new Book();
        book.setTitle(request.title());
        book.setPublishedYear(request.publishedYear());
        book.setAuthor(author);     // this is what fills author_id
        return book;
    }
}`;

  var BOOK_REPO = `import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {

    // "AuthorId" means: follow the author field, then match its id
    List<Book> findByAuthorId(Long authorId);
}`;

  var LIBRARY_SERVICE = `import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LibraryService {

    private final AuthorRepository authorRepository;
    private final BookRepository bookRepository;

    public LibraryService(AuthorRepository authorRepository, BookRepository bookRepository) {
        this.authorRepository = authorRepository;
        this.bookRepository = bookRepository;
    }

    public Optional<AuthorResponse> findAuthor(Long id) {
        return authorRepository.findById(id).map(LibraryMapper::toResponse);
    }

    public boolean authorExists(Long authorId) {
        return authorRepository.existsById(authorId);
    }

    public List<BookResponse> findBooksByAuthor(Long authorId) {
        return bookRepository.findByAuthorId(authorId).stream()
                .map(LibraryMapper::toResponse)
                .toList();
    }

    // empty Optional when no author has that id
    public Optional<BookResponse> addBook(BookRequest request) {
        return authorRepository.findById(request.authorId())
                .map(author -> LibraryMapper.toEntity(request, author))
                .map(bookRepository::save)
                .map(LibraryMapper::toResponse);
    }
}`;

  var AUTHOR_CONTROLLER = `import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/authors")
public class AuthorController {

    private final LibraryService libraryService;

    public AuthorController(LibraryService libraryService) {
        this.libraryService = libraryService;
    }

    // GET /api/authors/3
    @GetMapping("/{id}")
    public ResponseEntity<AuthorResponse> getById(@PathVariable Long id) {
        return libraryService.findAuthor(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // GET /api/authors/3/books
    @GetMapping("/{id}/books")
    public ResponseEntity<List<BookResponse>> getBooks(@PathVariable Long id) {
        if (!libraryService.authorExists(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(libraryService.findBooksByAuthor(id));
    }
}`;

  var PAY_MAPPED = `@MappedSuperclass
public abstract class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private BigDecimal amount;
    private LocalDateTime paidAt;

    // getters and setters...
}

@Entity
public class CardPayment extends Payment {

    private String cardLastFour;

    // getters and setters...
}

@Entity
public class BankTransfer extends Payment {

    private String bankName;
    private String referenceNumber;

    // getters and setters...
}`;

  var PAY_SINGLE = `@Entity
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "payment_type")
public abstract class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private BigDecimal amount;
    private LocalDateTime paidAt;

    // getters and setters...
}

@Entity
@DiscriminatorValue("CARD")
public class CardPayment extends Payment {

    private String cardLastFour;

    // getters and setters...
}

@Entity
@DiscriminatorValue("BANK")
public class BankTransfer extends Payment {

    private String bankName;
    private String referenceNumber;

    // getters and setters...
}`;

  var PAY_JOINED = `@Entity
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private BigDecimal amount;
    private LocalDateTime paidAt;

    // getters and setters...
}

@Entity
public class CardPayment extends Payment {

    private String cardLastFour;

    // getters and setters...
}

@Entity
public class BankTransfer extends Payment {

    private String bankName;
    private String referenceNumber;

    // getters and setters...
}`;

  var SQL_BY_HAND = `CREATE TABLE author (
    id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255)
);

CREATE TABLE book (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    title          VARCHAR(255),
    published_year INT,
    author_id      BIGINT,
    FOREIGN KEY (author_id) REFERENCES author (id)
);`;

  var SQL_HIBERNATE = `create table author (
    id bigint not null auto_increment,
    name varchar(255),
    primary key (id)
);

create table book (
    id bigint not null auto_increment,
    title varchar(255),
    published_year integer,
    author_id bigint,
    primary key (id)
);

alter table book
    add constraint FKklnrv3weler2ftkweewlky958
    foreign key (author_id)
    references author (id);`;

  var SQL_MANY = `create table student (
    id bigint not null auto_increment,
    name varchar(255),
    primary key (id)
);

create table course (
    id bigint not null auto_increment,
    title varchar(255),
    primary key (id)
);

-- the join table: one row per student in a course
create table student_course (
    student_id bigint not null,
    course_id bigint not null,
    primary key (course_id, student_id)
);
-- plus a foreign key from each column to its table`;

  var SQL_PERSON = `create table person (
    id bigint not null auto_increment,
    name varchar(255),
    passport_id bigint,
    primary key (id)
);

alter table person
    add constraint UK4ywbdqfnn1i820q1x6lj7tc0v unique (passport_id);

alter table person
    add constraint FKpm70pbnghc1m7eq6n4jf5fkd
    foreign key (passport_id)
    references passport (id);`;

  var SQL_PAY_MAPPED = `-- no payment table at all

create table card_payment (
    id bigint not null auto_increment,
    amount decimal(38,2),
    paid_at datetime(6),
    card_last_four varchar(255),
    primary key (id)
);

create table bank_transfer (
    id bigint not null auto_increment,
    amount decimal(38,2),
    paid_at datetime(6),
    bank_name varchar(255),
    reference_number varchar(255),
    primary key (id)
);`;

  var SQL_PAY_SINGLE = `-- one table for every kind of payment
create table payment (
    payment_type varchar(31) not null,   -- CARD or BANK
    id bigint not null auto_increment,
    amount decimal(38,2),
    paid_at datetime(6),
    card_last_four varchar(255),         -- empty for bank transfers
    bank_name varchar(255),              -- empty for card payments
    reference_number varchar(255),       -- empty for card payments
    primary key (id)
);`;

  var SQL_PAY_JOINED = `-- shared columns live in the parent table
create table payment (
    id bigint not null auto_increment,
    amount decimal(38,2),
    paid_at datetime(6),
    primary key (id)
);

-- each child table only has its own columns.
-- Its id is the same number as the matching payment row.
create table card_payment (
    id bigint not null,
    card_last_four varchar(255),
    primary key (id)
);

create table bank_transfer (
    id bigint not null,
    bank_name varchar(255),
    reference_number varchar(255),
    primary key (id)
);

alter table card_payment
    add constraint FKj4yrj0k4nt3m0efcym09h3s3p
    foreign key (id) references payment (id);
-- (and the same for bank_transfer)`;

  SBW.days = SBW.days || [];
  SBW.days.push({
    id: "fri",
    short: "Fri",
    name: "Friday",
    title: "DTOs, mappers and relationships",
    blurb: "Stop using the entity as your API contract. Add request and response records, validation and a static mapper, then connect entities to each other.",
    topics: ["DTOs and records", "Mappers and validation", "Relationships"],
    sections: [

      // ---------------------------------------------------------------- 1
      {
        id: "fri-why",
        nav: "Why DTOs",
        title: "Why the entity should not be your API",
        lead: "<p>Yesterday your controller took and returned the <code>Movie</code> entity. That was quick, and it ties three things together that should be free to change on their own: your <b>table</b>, your <b>Java code</b>, and the <b>JSON your clients rely on</b>.</p>" +
          "<p>Say the entity grows two fields: <code>createdAt</code>, which the server fills in, and <code>internalNotes</code>, which only staff should see.</p>",
        review: "<ul><li>An entity is shaped for the table. A DTO (data transfer object) is shaped for the API.</li><li>Entity in: clients can set fields they should never touch, like <code>id</code> or <code>createdAt</code>.</li><li>Entity out: every field leaks, even private ones like <code>internalNotes</code>.</li><li>Change the table, and the JSON changes with it, which breaks every client.</li><li>A request DTO says what may come in. A response DTO says what goes out.</li></ul>",
        blocks: [
          { type: "code", file: "models/Movie.java", code: ENTITY_GROWN, title: "The entity, two fields later" },
          { type: "anim", name: "dtoShield", intro: "Play <b>Entity in and out</b> first, then switch to <b>With DTOs</b> and play it again with the very same request." },
          { type: "tip", kind: "key", html: "A <b>DTO</b> (data transfer object) is a small class whose only job is to carry data across the edge of your app. You make one for what comes <b>in</b> (a request DTO) and one for what goes <b>out</b> (a response DTO). The entity stays inside, next to the database." },
          { type: "mcq", id: "fri-why-mcq",
            items: [
              { q: "With the entity as <code>@RequestBody</code>, a client POSTs <code>{\"id\": 2, \"title\": \"Cats\"}</code> and movie 2 exists. What happens?", options: ["A new movie is added with id 2", "Movie 2 is overwritten", "Spring rejects the id", "MySQL picks a new id"], answer: 1,
                explain: "<code>save()</code> sees an id that already exists and updates that row." },
              { q: "Which problem does a <b>response</b> DTO solve?", options: ["Clients setting the id", "Private fields like <code>internalNotes</code> leaking out", "Slow SQL", "Missing tables"], answer: 1,
                explain: "The response DTO only has the fields you choose to show. Anything you leave out of it never reaches the client. The request DTO is the one that stops clients setting the id." },
              { q: "You rename the entity field <code>title</code> to <code>name</code>. With DTOs, what else must change so clients still see <code>\"title\"</code>?", options: ["Every front end", "Only the mapper", "The table and the front end", "Nothing can keep it the same"], answer: 1,
                explain: "The response DTO still has <code>title</code>. The mapper now reads <code>movie.getName()</code> into it, and the JSON stays the same." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 2
      {
        id: "fri-records",
        nav: "Records",
        title: "Java records",
        lead: "<p>A DTO just carries values. Writing a full class for that means fields, a constructor, getters, <code>equals</code>, <code>hashCode</code> and <code>toString</code>. A <b>record</b> (Java 16 and up) gives you all of that from one line that lists the values.</p>",
        review: "<ul><li><code>public record MovieResponse(Long id, String title) {}</code> creates fields, a constructor, accessors, <code>equals</code>, <code>hashCode</code> and <code>toString</code>.</li><li>Accessors have no <code>get</code>: <code>response.title()</code>, never <code>getTitle()</code>.</li><li>Records are immutable: no setters, the values are fixed once it is built.</li><li>Two records with the same values are <code>equal</code>.</li><li>Records suit DTOs well. They cannot be entities, because JPA needs an empty constructor and fields it can change.</li></ul>",
        blocks: [
          { type: "html", html: '<div class="compare"><div><h4>As a normal class (about 50 lines)</h4>' + ideBox("MovieResponse.java", CLASS_VERSION) +
            '</div><div><h4>As a record (the same thing)</h4>' + ideBox("MovieResponse.java", RECORD_VERSION) + "</div></div>" },
          { type: "code", file: "RecordDemo.java", code: RECORD_USE, title: "Using a record" },
          { type: "mcq", id: "fri-rec-mcq",
            items: [
              { q: "You have <code>MovieResponse r</code>. How do you read its title?", options: ["<code>r.getTitle()</code>", "<code>r.title()</code>", "<code>r.title</code>", "<code>r.get(\"title\")</code>"], answer: 1,
                explain: "Record accessors are named exactly like the component, with no <code>get</code> in front." },
              { q: "Why are records a good fit for DTOs?", options: ["They are faster to save to MySQL", "They are short, and their values cannot change after they are made", "They can be entities", "They need no imports"], answer: 1,
                explain: "A DTO is a snapshot of data on its way in or out. Nobody should change it halfway, and a record makes that impossible." },
              { q: "Can <code>Movie</code> itself be a record?", options: ["Yes, always", "No, JPA needs an empty constructor and fields it can set", "Only with <code>@Entity(record = true)</code>", "Only in MySQL"], answer: 1,
                explain: "JPA builds an empty object, then sets each field from the row. A record has neither an empty constructor nor setters." }
            ] },
          { type: "typed", id: "fri-rec-typed", title: "Write the record",
            items: [
              { q: "Write a one-line record called <code>Director</code> with a <code>String name</code> and an <code>Integer born</code>.",
                accept: ["re:^(public\\s+)?record\\s+Director\\s*\\(\\s*String\\s+name\\s*,\\s*Integer\\s+born\\s*\\)\\s*\\{\\s*\\}\\s*;?$"],
                answer: "<code>public record Director(String name, Integer born) {}</code>", hint: "Start with <code>public record Director(</code> and end with <code>{}</code>." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 3
      {
        id: "fri-dtos",
        nav: "Request and response",
        title: "Request and response DTOs with validation",
        lead: "<p>Make a <code>dto</code> package with two records. <code>MovieCreateRequest</code> is what a client may send. <code>MovieResponse</code> is what you send back. PUT sends a whole movie too, so it reuses <code>MovieCreateRequest</code>. Some teams call it <code>MovieRequest</code> for that reason.</p>" +
          "<p>The request record also carries <b>Bean Validation</b> annotations. They describe what a good value looks like, and Spring checks them before your code runs.</p>",
        review: "<ul><li>Request DTO: only what a client may send. No <code>id</code>, no <code>createdAt</code>.</li><li>Response DTO: only what a client may see. Includes <code>id</code> and <code>createdAt</code>, leaves out <code>internalNotes</code>.</li><li>Add the <code>spring-boot-starter-validation</code> dependency.</li><li>Put <code>@NotBlank</code>, <code>@NotNull</code>, <code>@Min</code>, <code>@Max</code> and friends on the request components.</li><li>Put <code>@Valid</code> before <code>@RequestBody</code>. Without it the rules are never checked.</li><li>A failed check returns <b>400 Bad Request</b> and your method never runs.</li></ul>",
        blocks: [
          { type: "match", id: "fri-which-dto", title: "Which record gets the field?", intro: "Drag each entity field to where it belongs.", stack: true,
            targets: [
              { id: "both", label: "Request and response", sub: "the client sends it and sees it" },
              { id: "out", label: "Response only", sub: "the server sets it, the client may read it" },
              { id: "none", label: "Neither", sub: "stays inside the entity" }
            ],
            chips: [["title", "both"], ["director", "both"], ["releaseYear", "both"], ["rating", "both"], ["id", "out"], ["createdAt", "out"], ["internalNotes", "none"]],
            codeChips: true,
            explain: "The database picks <code>id</code> and the server fills <code>createdAt</code>, so clients only read them. <code>internalNotes</code> never leaves the server." },
          { type: "code", file: "pom.xml (inside <dependencies>)", lang: "plain", code: VALIDATION_DEP, title: "Add validation to the project", intro: "Bean Validation is a separate starter. Without it, the annotations below will not even import." },
          { type: "codeFill", id: "fri-fill-req", title: "Add the rules", file: "dto/MovieCreateRequest.java",
            intro: "Text must not be empty, the year is required and sensible, and the rating is between 0 and 10.",
            code: `public [[0]] MovieCreateRequest(

        [[1]]
        String title,

        @NotBlank
        String director,

        [[2]]
        @Min(1888)
        @Max(2100)
        Integer releaseYear,

        @DecimalMin("0.0")
        [[3]]("10.0")
        Double rating
) {
}`,
            answers: ["record", "@NotBlank", "@NotNull", "@DecimalMax"],
            extra: ["class", "@Email", "@Past", "@Max", "@Column"],
            explain: "<code>@NotBlank</code> is for text. For a number like <code>Integer</code> you use <code>@NotNull</code>. <code>@DecimalMin</code> and <code>@DecimalMax</code> suit decimal numbers like <code>Double</code>." },
          { type: "tabs", title: "Finished code: the two records", tabs: [
            { label: "MovieCreateRequest.java", blocks: [{ type: "code", file: "dto/MovieCreateRequest.java", code: REQUEST_DTO }] },
            { label: "MovieResponse.java", blocks: [{ type: "code", file: "dto/MovieResponse.java", code: RESPONSE_DTO }] }
          ] },
          { type: "mcq", id: "fri-val-mcq",
            items: [
              { q: "Which annotation rejects <code>\"title\": \"   \"</code> (only spaces)?", options: ["<code>@NotNull</code>", "<code>@NotEmpty</code>", "<code>@NotBlank</code>", "<code>@Size(max = 200)</code>"], answer: 2,
                explain: "<code>@NotNull</code> only rejects a missing value. <code>@NotEmpty</code> also rejects <code>\"\"</code>. <code>@NotBlank</code> also rejects text that is only spaces." },
              { q: "You add all the annotations but forget <code>@Valid</code> in the controller. A client sends a blank title. What happens?", options: ["400 Bad Request", "The movie is saved with a blank title", "The app will not start", "404"], answer: 1,
                explain: "The annotations only describe the rules. <code>@Valid</code> is what tells Spring to check them." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 4
      {
        id: "fri-mapper",
        nav: "The mapper",
        title: "A mapper class",
        lead: "<p>Something has to copy values between the records and the entity. Put that code in one place: a <code>MovieMapper</code> class. It keeps no data of its own and needs nothing from Spring, so we make it a <b>utility class</b>: <code>final</code>, a <code>private</code> constructor, and only <code>static</code> methods. You call it by class name, like <code>MovieMapper.toResponse(movie)</code>.</p>",
        review: "<ul><li>A mapper copies values between DTOs and entities, and nothing else.</li><li>Make it a utility class: <code>public final class</code>, a <code>private</code> constructor, and <code>static</code> methods.</li><li><code>toEntity(request)</code> builds a new <code>Movie</code> with a <code>null</code> id, so <code>save()</code> inserts.</li><li><code>toResponse(movie)</code> builds the record clients see.</li><li><code>updateEntity(movie, request)</code> copies new values onto a loaded movie for PUT.</li><li>Call it by class name: <code>MovieMapper.toResponse(movie)</code>, or <code>MovieMapper::toResponse</code> inside <code>map(...)</code>. Nothing is injected.</li></ul>",
        blocks: [
          { type: "codeFill", id: "fri-fill-mapper", title: "Finish the mapper", file: "dto/MovieMapper.java",
            code: `public [[0]] class MovieMapper {

    private MovieMapper() {
    }

    public [[1]] Movie toEntity(MovieCreateRequest request) {
        Movie movie = new Movie();
        movie.setTitle(request.[[2]]());
        movie.setDirector(request.director());
        movie.setReleaseYear(request.releaseYear());
        movie.setRating(request.rating());
        return movie;
    }

    public static [[3]] toResponse(Movie movie) {
        return new MovieResponse(
                movie.[[4]](),
                movie.getTitle(),
                movie.getDirector(),
                movie.getReleaseYear(),
                movie.getRating(),
                movie.getCreatedAt()
        );
    }
}`,
            answers: ["final", "static", "title", "MovieResponse", "getId"],
            extra: ["@Component", "abstract", "getTitle", "Movie", "id"],
            explain: "<code>final</code> and the private constructor say \"nobody makes one of these\". <code>static</code> lets you call the method on the class itself. Read the record with <code>title()</code>, read the entity with <code>getId()</code>: records have accessors, entities have getters." },
          { type: "tabs", title: "Finished code", tabs: [
            { label: "MovieMapper.java", blocks: [{ type: "code", file: "dto/MovieMapper.java", code: MAPPER }] },
            { label: "MovieService.java", blocks: [{ type: "code", file: "services/MovieService.java", code: SERVICE }] }
          ] },
          { type: "mcq", id: "fri-mapper-mcq",
            items: [
              { q: "How does <code>MovieService</code> get the mapper now?", options: ["Through its constructor, like the repository", "With <code>@Autowired</code> on a field", "It doesn't need to: it calls <code>MovieMapper.toResponse(...)</code> on the class", "With <code>new MovieMapper()</code>"], answer: 2,
                explain: "Static methods belong to the class, so there is no object to inject. <code>new MovieMapper()</code> will not even compile, because the constructor is private." },
              { q: "Inside <code>findById</code>, which line turns an <code>Optional&lt;Movie&gt;</code> into an <code>Optional&lt;MovieResponse&gt;</code>?", options: ["<code>.map(MovieMapper::toResponse)</code>", "<code>.map(movieMapper.toResponse)</code>", "<code>.get(MovieResponse.class)</code>", "<code>(MovieResponse) movie</code>"], answer: 0,
                explain: "<code>MovieMapper::toResponse</code> is a method reference to the static method. <code>map</code> calls it on the movie, if there is one." }
            ] },
          { type: "reveal", id: "fri-mapper-why",
            items: [
              { q: "Why put the mapping in its own class instead of inside the service or controller?", a: "Every endpoint needs the same conversions. In one class, you fix or change a field once. The service stays about logic, and the controller stays about HTTP." },
              { q: "Why static methods instead of making the mapper a <code>@Component</code> bean?", a: "The mapper keeps no data and needs nothing injected. It only copies values from one object to another. Static methods are the simplest way to share that, and you can call them from anywhere. You will see both styles in real projects. A mapper bean is common when the mapper itself needs another bean." },
              { q: "Why does the service now return <code>MovieResponse</code> instead of <code>Movie</code>?", a: "So the entity never leaves the service. The controller only ever sees DTOs, which means it cannot leak an entity by accident." },
              { q: "In <code>update</code>, why load the movie and call <code>updateEntity</code> instead of calling <code>toEntity</code>?", a: "<code>toEntity</code> makes a new movie with a <code>null</code> id, so <code>save()</code> would insert a second row. Loading the existing movie keeps its id, so <code>save()</code> updates it." }
            ] },
          { type: "tip", kind: "tip", label: "Side note", html: "Libraries like <b>MapStruct</b> can write mapper code for you from an interface. Plenty of teams use them. In this class we write our mappers by hand, so you can see every value being copied." }
        ]
      },

      // ---------------------------------------------------------------- 5
      {
        id: "fri-controller",
        nav: "Controller with DTOs",
        title: "The controller with DTOs",
        lead: "<p>The controller barely changes. Entities are swapped for records, and <code>@Valid</code> goes in front of each <code>@RequestBody</code>.</p>",
        review: "<ul><li>Controller methods take <code>MovieCreateRequest</code> and return <code>MovieResponse</code>.</li><li><code>@Valid @RequestBody</code> runs the checks before your method.</li><li>A failed check gives a 400 automatically. The default body is short. A <code>@RestControllerAdvice</code> class can list each field's message instead.</li><li>Spring ignores extra JSON fields like <code>id</code> that the request record does not have.</li></ul>",
        blocks: [
          { type: "code", file: "controllers/MovieController.java", code: CONTROLLER, title: "Finished code: MovieController.java" },
          { type: "jsonBug", id: "fri-bad-body", title: "Which line fails validation?",
            items: [
              { q: "POST this to <code>/api/movies</code>. Click the line that makes it a 400.", lines: ["{", "  \"title\": \"Nosferatu\",", "  \"director\": \"F. W. Murnau\",", "  \"releaseYear\": 1822,", "  \"rating\": 7.9", "}"], bad: 3,
                explain: "<code>@Min(1888)</code> rejects 1822. The film came out in 1922." },
              { q: "And this one?", lines: ["{", "  \"title\": \"\",", "  \"director\": \"Greta Gerwig\",", "  \"releaseYear\": 2019,", "  \"rating\": 7.8", "}"], bad: 1,
                explain: "<code>@NotBlank</code> rejects an empty title." },
              { q: "And this one?", lines: ["{", "  \"title\": \"Paddington 2\",", "  \"director\": \"Paul King\",", "  \"releaseYear\": 2017,", "  \"rating\": 12", "}"], bad: 4,
                explain: "<code>@DecimalMax(\"10.0\")</code> rejects 12." }
            ] },
          { type: "mcq", id: "fri-ctrl-mcq",
            items: [
              { q: "A client POSTs a valid body that also has <code>\"id\": 2</code>. What happens now?", options: ["Movie 2 is overwritten", "400 because of the extra field", "The id is ignored and a new movie is added", "500"], answer: 2,
                explain: "<code>MovieCreateRequest</code> has no <code>id</code>, so Spring drops it. The mapper builds a movie with a <code>null</code> id and <code>save()</code> inserts." },
              { q: "When validation fails, does your controller method run?", options: ["Yes, with null values", "No, Spring answers 400 before it is called", "Only the first line", "Only if you catch the error"], answer: 1,
                explain: "That is the point of <code>@Valid</code>: bad data never reaches your service or the database." }
            ] },
          { type: "tip", kind: "tip", label: "Nicer 400s", html: "The default 400 body says \"Bad Request\" without naming the field. The recipe API in class has a <code>GlobalExceptionHandler</code> marked <code>@RestControllerAdvice</code> that returns each field and its message instead. It is a stretch goal in the Workshop." }
        ]
      },

      // ---------------------------------------------------------------- 6
      {
        id: "fri-rel",
        nav: "Relationships",
        title: "Relationships between entities",
        lead: "<p>Last week you linked tables in SQL with foreign keys and join tables. In JPA you link <b>entities</b> instead: one entity gets a field that holds another entity, and an annotation tells Hibernate which table gets the foreign key.</p>" +
          "<p>The examples use a library: one <b>author</b> writes many <b>books</b> (one-to-many), and one <b>person</b> has one <b>passport</b> (one-to-one).</p>",
        review: "<ul><li><b>Owning side:</b> the entity whose table holds the foreign key. In one-to-many it is always the many side (<code>Book</code>).</li><li>Owning side: <code>@ManyToOne</code> plus <code>@JoinColumn(name = \"author_id\")</code>. That adds an <code>author_id</code> column to <code>book</code>.</li><li>Other side (optional): <code>@OneToMany(mappedBy = \"author\")</code>. <code>mappedBy</code> names the Java field in <code>Book</code>. It adds no column.</li><li>Hibernate only reads the owning side when it saves, so always call <code>book.setAuthor(author)</code>.</li><li>One-to-many needs a column. Many-to-many needs a join table (<code>@ManyToMany</code> with <code>@JoinTable</code>).</li><li><code>fetch = FetchType.LAZY</code> on <code>@ManyToOne</code> and <code>@OneToOne</code> loads the other entity only when you use it.</li><li>Entities that point at each other loop forever in JSON. Return DTOs that carry an id, like <code>authorId</code>.</li></ul>",
        blocks: [
          { type: "html", html: '<div class="compare"><div><h4>The many side (owning side)</h4>' + ideBox("Book.java", BOOK_ENTITY) +
            '</div><div><h4>The one side (other side)</h4>' + ideBox("Author.java", AUTHOR_ENTITY) + "</div></div>" },
          { type: "tip", kind: "key", label: "The owning side", html: "The <b>owning side</b> is the entity whose table holds the foreign key. Many books point to one author, so <code>Book</code> owns it: <code>@ManyToOne</code> says \"many books, one author\", and <code>@JoinColumn(name = \"author_id\")</code> names the column. On <code>Author</code>, <code>mappedBy = \"author\"</code> means \"the link is already described by the field called <code>author</code> in <code>Book</code>\". It names a <b>Java field</b>, and no column is made for the list." },
          { type: "html", html: '<div class="compare"><div><h4>SQL you would write by hand</h4>' + ideBox("schema.sql", SQL_BY_HAND) +
            '</div><div><h4>What Hibernate makes from the two entities</h4>' + ideBox("from ddl-auto, MySQL", SQL_HIBERNATE) + "</div></div>" +
            "<p>Same idea, same column. Hibernate writes the foreign key as a separate <code>alter table</code> and gives it a random looking name. (Trimmed a little: it also adds <code>engine=InnoDB</code>.)</p>" },
          { type: "match", id: "fri-rel-sides", title: "Which class gets it?", intro: "Drag each piece to the class it belongs in.",
            targets: [
              { id: "book", label: "Book", sub: "the many side, owns the link" },
              { id: "author", label: "Author", sub: "the one side" }
            ],
            chips: [["@ManyToOne", "book"], ["@JoinColumn(name = \"author_id\")", "book"], ["private Author author;", "book"], ["@OneToMany(mappedBy = \"author\")", "author"], ["private List<Book> books;", "author"]],
            codeChips: true,
            explain: "<code>Book</code> holds a single <code>Author</code> and owns the <code>author_id</code> column. <code>Author</code> holds a list of books and points at the <code>author</code> field with <code>mappedBy</code>." },
          { type: "tip", kind: "warn", label: "Set the owning side", html: "Hibernate only looks at the owning side when it saves. <code>author.getBooks().add(book)</code> on its own leaves <code>author_id</code> empty in the table. Always call <code>book.setAuthor(author)</code> before you save the book." },
          { type: "html", html: '<div class="compare"><div><h4>One-to-many: a foreign key column</h4><p>Each book has one author, so the book row just remembers which one.</p><table class="fake-table"><thead><tr><th>book.id</th><th>title</th><th>author_id</th></tr></thead><tbody><tr><td>1</td><td>Kindred</td><td>1</td></tr><tr><td>2</td><td>Parable of the Sower</td><td>1</td></tr><tr><td>3</td><td>Exhalation</td><td>2</td></tr></tbody></table></div><div><h4>Many-to-many: a join table</h4><p>A student takes many courses and a course has many students. One column can\'t hold that, so a third table pairs them up.</p><table class="fake-table"><thead><tr><th>student_id</th><th>course_id</th></tr></thead><tbody><tr><td>1</td><td>10</td></tr><tr><td>1</td><td>11</td></tr><tr><td>2</td><td>10</td></tr></tbody></table></div></div>' +
            "<p>Last week your vehicle script used a join table to connect vehicles and dealerships. A join table lets one vehicle belong to many dealerships. When each row belongs to just one parent, a single foreign key column on the child table is all you need, and that is what <code>@ManyToOne</code> makes.</p>" },
          { type: "tabs", title: "When you really have many-to-many", tabs: [
            { label: "Student.java and Course.java", blocks: [{ type: "code", file: "Student.java and Course.java", code: MANY_TO_MANY }] },
            { label: "Tables Hibernate makes", blocks: [{ type: "code", file: "from ddl-auto, MySQL", lang: "plain", code: SQL_MANY }] }
          ] },
          { type: "tip", kind: "tip", label: "LAZY loading", html: "When Hibernate loads a book, should it load the author too? <code>@ManyToOne</code> and <code>@OneToOne</code> say yes by default (EAGER), which means extra queries you may not need. <code>fetch = FetchType.LAZY</code> says \"wait until I ask\". Hibernate puts a stand-in object in the field and runs the query the first time you read something from it. Reading just <code>book.getAuthor().getId()</code> needs no query at all, because the stand-in already knows the id. <code>@OneToMany</code> and <code>@ManyToMany</code> are LAZY by default." },
          { type: "codeFill", id: "fri-fill-one", title: "Now one-to-one: a person and a passport", file: "Person.java and Passport.java",
            intro: "The person table holds the foreign key, so <code>Person</code> is the owning side. Load the passport only when it is needed.",
            code: `@Entity
public class Person {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    [[0]](fetch = FetchType.[[1]])
    [[2]](name = "passport_id")
    private Passport passport;
}

@Entity
public class Passport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String passportNumber;
    private LocalDate expiresOn;

    // Optional other side, only if you need to go from passport to person
    @OneToOne([[3]] = "passport")
    private Person person;
}`,
            answers: ["@OneToOne", "LAZY", "@JoinColumn", "mappedBy"],
            extra: ["@ManyToOne", "@OneToMany", "EAGER", "@Column"],
            explain: "<code>Person</code> owns the link with <code>@OneToOne</code> and <code>@JoinColumn</code>. <code>Passport</code> can point back with <code>mappedBy</code>, which names the <code>passport</code> field in <code>Person</code>." },
          { type: "code", file: "from ddl-auto, MySQL", lang: "plain", code: SQL_PERSON, title: "The person table Hibernate makes",
            intro: "Look at the <code>unique</code> rule. It stops two people sharing one passport, and that is what makes it one-to-one in the database." },
          { type: "anim", name: "jsonLoop", intro: "Play <b>Return the entity</b> first, then switch to <b>Return DTOs</b>." },
          { type: "tip", kind: "tip", label: "Other fixes you may see", html: "Online you will find <code>@JsonIgnore</code>, or <code>@JsonManagedReference</code> with <code>@JsonBackReference</code>, on entity fields. They stop the loop too, and they put JSON rules inside your entity. With DTOs the entity never becomes JSON at all, so the problem can't happen." },
          { type: "tabs", title: "Finished code: DTOs for the library", tabs: [
            { label: "Records", blocks: [
              { type: "code", file: "BookResponse.java", code: BOOK_RESPONSE },
              { type: "code", file: "AuthorResponse.java", code: AUTHOR_RESPONSE },
              { type: "code", file: "BookRequest.java", code: BOOK_REQUEST }
            ] },
            { label: "LibraryMapper.java", blocks: [{ type: "code", file: "LibraryMapper.java", code: LIBRARY_MAPPER }] },
            { label: "BookRepository.java", blocks: [{ type: "code", file: "BookRepository.java", code: BOOK_REPO }] },
            { label: "LibraryService.java", blocks: [{ type: "code", file: "LibraryService.java", code: LIBRARY_SERVICE }] },
            { label: "AuthorController.java", blocks: [{ type: "code", file: "AuthorController.java", code: AUTHOR_CONTROLLER }] }
          ] },
          { type: "mcq", id: "fri-rel-mcq",
            items: [
              { q: "Which table gets the <code>author_id</code> column?", options: ["<code>author</code>", "<code>book</code>", "Both", "A new <code>author_book</code> table"], answer: 1,
                explain: "The many side holds the foreign key. Each book row stores which author it belongs to." },
              { q: "In <code>@OneToMany(mappedBy = \"author\")</code>, what is <code>\"author\"</code>?", options: ["The name of the author table", "The name of a column", "The name of the field in <code>Book</code> that holds the author", "The name of the repository"], answer: 2,
                explain: "<code>mappedBy</code> always names a Java field on the owning side. Hibernate looks there to find the <code>@JoinColumn</code>." },
              { q: "Your controller returns an <code>Author</code> entity whose books each hold that author. What does the client get?", options: ["A clean list of books", "A 404", "JSON that repeats author and books over and over until Jackson gives up, cut off and broken", "Just the author's id"], answer: 2,
                explain: "Jackson follows <code>books</code>, then <code>author</code>, then <code>books</code> again. A DTO with <code>authorId</code> stops the loop." },
              { q: "Each employee has one manager, and a manager has many employees. What does the employee table need?", options: ["A join table", "A <code>manager_id</code> foreign key column", "Nothing", "A copy of every manager field"], answer: 1,
                explain: "One-to-many only needs a foreign key on the many side. Save join tables for many-to-many." }
            ] },
          { type: "typed", id: "fri-rel-typed", title: "Write it yourself",
            items: [
              { q: "In <code>BookRepository</code>, write the derived query method that returns every book for an author id.",
                accept: ["re:^(public\\s+)?List\\s*<\\s*Book\\s*>\\s+findByAuthorId\\s*\\(\\s*Long\\s+\\w+\\s*\\)\\s*;?$"],
                answer: "<code>List&lt;Book&gt; findByAuthorId(Long authorId);</code>", explain: "<code>AuthorId</code> tells Spring Data to follow the <code>author</code> field and match its <code>id</code>.",
                hint: "It returns <code>List&lt;Book&gt;</code> and the name starts with <code>findBy</code>." },
              { q: "Write the path that lists the books of author 7.", accept: ["re:^(https?://[^/]+)?/api/authors/7/books/?$"], answer: "<code>/api/authors/7/books</code>",
                explain: "A nested endpoint: the author's id in the path, then the collection you want from that author." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 7
      {
        id: "fri-search",
        nav: "Many query params",
        title: "Best practice: a record for many query params",
        tag: "Advanced",
        lead: "<p>Clients want to filter movies by title, director, a year range and a minimum rating. That is five optional query params. You could list five <code>@RequestParam</code> arguments. A cleaner way is one record that holds them all, often called a <b>query object</b>.</p>",
        review: "<ul><li>Put the filters in one record, like <code>MovieSearchParams</code>.</li><li>Take it as a controller parameter with no annotation (or with <code>@ModelAttribute</code>). Spring fills it from the query string by matching names.</li><li>Use <code>Integer</code> and <code>Double</code> so a missing filter is <code>null</code>.</li><li>The service skips every filter that is <code>null</code>.</li><li>Adding a filter means adding one component. The controller and service signatures stay the same.</li></ul>",
        blocks: [
          { type: "tabs", title: "Two ways to take five filters", tabs: [
            { label: "Five @RequestParams", blocks: [
              { type: "code", file: "MovieController.java", code: MANY_PARAMS },
              { type: "html", html: "<p>It works, and it gets heavy fast. Every new filter touches the controller signature, the service signature and every call in between. Five values of similar types in a row are also easy to pass in the wrong order.</p>" }
            ] },
            { label: "One search record", blocks: [
              { type: "code", file: "MovieSearchParams.java and MovieController.java", code: SEARCH_RECORD },
              { type: "html", html: "<p>No annotation needed. Spring sees a record that is not a simple value, so it builds it from the query params. Adding <code>@ModelAttribute</code> in front does the same thing and makes it obvious to the reader.</p>" }
            ] }
          ] },
          { type: "anim", name: "searchBind" },
          { type: "code", file: "services/MovieService.java", code: SEARCH_SERVICE, title: "The service: skip filters that are null",
            intro: "This loads every movie and filters in Java, which is fine for class-sized data. With millions of rows you would filter in the database instead." },
          { type: "tip", kind: "warn", label: "Names must match", html: "Spring matches by name. <code>?minYear=2010</code> fills <code>minYear</code>. <code>?min_year=2010</code> or <code>?minyear=2010</code> fills nothing, and the filter is quietly skipped." },
          { type: "typed", id: "fri-search-url", title: "Write the URL",
            items: [
              { q: "Write the path and query string for movies by Greta Gerwig released in 2019 or later.",
                accept: ["re:^(https?://[^/]+)?/api/movies\\?(director=greta(\\s|%20|\\+)gerwig&minYear=2019|minYear=2019&director=greta(\\s|%20|\\+)gerwig)$"],
                answer: "<code>/api/movies?director=Greta Gerwig&amp;minYear=2019</code>", explain: "The order of the params does not matter. A real client would send the space as <code>%20</code>.",
                hint: "Use <code>?</code> before the first param and <code>&amp;</code> between them. The names are <code>director</code> and <code>minYear</code>." },
              { q: "Which filter is <code>null</code> when the request is <code>/api/movies?minRating=8</code> and you check <code>params.maxYear()</code>?", accept: ["null"], answer: "<code>null</code>", explain: "Anything not in the URL stays <code>null</code>, so the service skips it." }
            ] },
          { type: "reveal", id: "fri-search-why",
            items: [
              { q: "Why are the components <code>Integer</code> and <code>Double</code> instead of <code>int</code> and <code>double</code>?", a: "A missing filter needs to be <code>null</code>, meaning \"do not filter on this\". A primitive cannot be <code>null</code>, so a missing <code>minYear</code> would fail or turn into a real value." },
              { q: "The recipe API in class only filters by <code>name</code> and <code>ingredients</code>. When would a search record start paying off there?", a: "As soon as a third or fourth filter shows up. Two <code>@RequestParam</code>s are fine. Past that, one record keeps the controller and service tidy." }
            ] },
          { type: "panel", kind: "assignment", title: "Your turn", html: "<ol><li>Change your Movie API from Thursday to use <code>MovieCreateRequest</code>, <code>MovieResponse</code> and <code>MovieMapper</code>.</li><li>Add validation and prove it in Swagger or Insomnia: send a blank title and a rating of 12, and check you get 400.</li><li>Replace the <code>?title=</code> parameter with <code>MovieSearchParams</code> and try three filters at once.</li></ol><p>You will keep building on this in the Workshop.</p>" }
        ]
      },

      // ---------------------------------------------------------------- 8
      {
        id: "fri-inherit",
        nav: "Inheritance (optional)",
        title: "Optional: inheritance in JPA",
        tag: "Advanced",
        lead: "<p><b>You don't need this for the workshop. Read it if you're curious.</b></p>" +
          "<p>Sometimes two kinds of thing share most of their fields. A shop takes <b>card payments</b> and <b>bank transfers</b>. Both have an amount and a time paid. A card payment also has the last four digits of the card, and a bank transfer has a bank name and a reference number. In Java you would write a <code>Payment</code> parent class with two children. JPA gives you three ways to store that in tables.</p>",
        review: "<ul><li><code>@MappedSuperclass</code>: the parent only shares its fields. Each child gets its own full table, and there is no payment table.</li><li><code>SINGLE_TABLE</code>: one table for every kind, plus a <b>discriminator column</b> (<code>@DiscriminatorColumn</code>) that says which kind each row is. Child-only columns must allow empty values.</li><li><code>JOINED</code>: a parent table for the shared columns and a table per child for its own columns, linked by the same id. Reading a child needs a join.</li><li><code>@DiscriminatorValue(\"CARD\")</code> sets the value stored for each child.</li><li>Sending different kinds through one JSON endpoint needs extra Jackson setup. Separate endpoints per kind are simpler.</li></ul>",
        blocks: [
          { type: "tabs", title: "Three ways to store the same classes", tabs: [
            { label: "@MappedSuperclass", blocks: [
              { type: "code", file: "Payment.java, CardPayment.java, BankTransfer.java", code: PAY_MAPPED },
              { type: "code", file: "Tables Hibernate makes (MySQL)", lang: "plain", code: SQL_PAY_MAPPED },
              { type: "html", html: "<p><b>Good:</b> simple tables, no empty columns, no joins. Handy for fields every entity shares, like <code>id</code> or a created date.</p><p><b>Catch:</b> <code>Payment</code> is not an entity, so you can't make a repository for it or ask for \"all payments\" in one query.</p>" }
            ] },
            { label: "SINGLE_TABLE", blocks: [
              { type: "code", file: "Payment.java, CardPayment.java, BankTransfer.java", code: PAY_SINGLE },
              { type: "code", file: "Tables Hibernate makes (MySQL)", lang: "plain", code: SQL_PAY_SINGLE },
              { type: "html", html: "<p><b>Good:</b> one table, so listing every payment is fast and needs no join. A <code>PaymentRepository</code> can return cards and transfers together.</p><p><b>Catch:</b> every child column lives in the same table, so a card row has empty <code>bank_name</code> and <code>reference_number</code>. You can't mark those columns <code>NOT NULL</code>.</p>" }
            ] },
            { label: "JOINED", blocks: [
              { type: "code", file: "Payment.java, CardPayment.java, BankTransfer.java", code: PAY_JOINED },
              { type: "code", file: "Tables Hibernate makes (MySQL)", lang: "plain", code: SQL_PAY_JOINED },
              { type: "html", html: "<p><b>Good:</b> each table only has columns that make sense for it, so child columns can be <code>NOT NULL</code>. It looks like a table design you would draw by hand.</p><p><b>Catch:</b> saving a card payment writes two rows, and reading one joins two tables.</p>" }
            ] }
          ] },
          { type: "match", id: "fri-inh-match", title: "Which strategy is it?", intro: "Drag each fact to the strategy it describes.", stack: true,
            targets: [
              { id: "mapped", label: "@MappedSuperclass" },
              { id: "single", label: "SINGLE_TABLE" },
              { id: "joined", label: "JOINED" }
            ],
            chips: [["There is no payment table at all", "mapped"], ["You can't make a repository for Payment", "mapped"], ["One table with a payment_type column", "single"], ["Card rows have an empty bank_name", "single"], ["A child row's id matches a row in payment", "joined"], ["Reading a card payment joins two tables", "joined"]],
            explain: "SINGLE_TABLE keeps everything in one table and tells rows apart with the discriminator. JOINED splits shared and child columns into linked tables. <code>@MappedSuperclass</code> only shares Java fields, so each child table stands alone." },
          { type: "tip", kind: "warn", label: "JSON with more than one kind", html: "One endpoint that accepts either a card payment or a bank transfer has to tell Jackson which class to build from the JSON. That needs extra annotations like <code>@JsonTypeInfo</code> and <code>@JsonSubTypes</code>. Separate endpoints, like <code>/api/card-payments</code> and <code>/api/bank-transfers</code>, each with their own request and response records, are much simpler." },
          { type: "reveal", id: "fri-inh-think",
            items: [
              { q: "The two kinds share almost every column and only differ in one field. Which strategy would you try first, and why?", a: "SINGLE_TABLE. Only one column sits empty for the other kind, and you get one simple table with no joins." },
              { q: "The two kinds share only an id and a date, and each has many fields of its own that must never be empty. Which strategy fits?", a: "JOINED, so each child keeps its own columns and they can be <code>NOT NULL</code>. If you never need to list both kinds together, <code>@MappedSuperclass</code> also works and needs no join." },
              { q: "Do you need inheritance at all?", a: "Often not. Two separate entities with a few repeated fields is fine, and it is easier to read. Reach for inheritance when you really need to treat both kinds as one, like listing every payment together." }
            ] }
        ]
      }
    ]
  });

  SBW.glossary = (SBW.glossary || []).concat([
    { term: "record", def: "A short Java class for carrying values: <code>record MovieResponse(Long id, String title) {}</code>. You get a constructor, accessors like <code>title()</code>, <code>equals</code> and <code>toString</code>. Its values cannot change.", where: "fri/2" },
    { term: "accessor", def: "The method a record makes for each value, named exactly like it: <code>response.title()</code>.", where: "fri/2" },
    { term: "request DTO", def: "A record that holds what a client may send in, such as <code>MovieCreateRequest</code>. It leaves out fields the server controls, like <code>id</code>.", where: "fri/3" },
    { term: "response DTO", def: "A record that holds what the API sends back, such as <code>MovieResponse</code>. It leaves out private fields.", where: "fri/3" },
    { term: "Bean Validation", def: "Annotations like <code>@NotBlank</code>, <code>@NotNull</code> and <code>@Min</code> that describe a good value. Spring checks them in Java when a parameter has <code>@Valid</code>, and answers 400 if one fails.", where: "fri/3" },
    { term: "@Valid", def: "Put in front of <code>@RequestBody</code> to make Spring run the Bean Validation checks on the body before your method runs.", where: "fri/3" },
    { term: "mapper", def: "A class that copies values between DTOs and entities, like <code>MovieMapper.toResponse(movie)</code>. In this class a mapper is a utility class with only static methods.", where: "fri/4" },
    { term: "utility class", def: "A <code>final</code> class with a <code>private</code> constructor and only <code>static</code> methods. You call it by class name and never make an object of it, like <code>MovieMapper.toEntity(request)</code>.", where: "fri/4" },
    { term: "MapStruct", def: "A library that writes mapper code for you from an interface. We write our mappers by hand instead.", where: "fri/4" },
    { term: "query object", def: "One record that holds all the optional filters from the query string, like <code>MovieSearchParams</code>. Spring fills it by matching param names.", where: "fri/7" },
    { term: "@ModelAttribute", def: "Tells Spring to build an object from request params. For a record controller parameter it is optional, because Spring does this anyway.", where: "fri/7" },
    { term: "owning side", def: "In a relationship, the entity whose table holds the foreign key. It gets <code>@ManyToOne</code> or <code>@OneToOne</code> with <code>@JoinColumn</code>. Hibernate only reads this side when it saves the link.", where: "fri/6" },
    { term: "foreign key", def: "A column that holds the id of a row in another table, like <code>author_id</code> in <code>book</code>. <code>@JoinColumn</code> names it.", where: "fri/6" },
    { term: "join table", def: "A third table that pairs up ids from two tables, like <code>student_course</code>. Many-to-many needs one. One-to-many only needs a foreign key column.", where: "fri/6" },
    { term: "mappedBy", def: "Used on the side that does not own a relationship, like <code>@OneToMany(mappedBy = \"author\")</code>. It names the Java field on the owning side, and adds no column.", where: "fri/6" },
    { term: "lazy loading", def: "<code>fetch = FetchType.LAZY</code>: Hibernate loads a related entity only when you first use it, instead of right away.", where: "fri/6" },
    { term: "inheritance strategy", def: "How JPA stores a parent class and its children in tables: <code>SINGLE_TABLE</code>, <code>JOINED</code>, or just shared fields with <code>@MappedSuperclass</code>.", where: "fri/8" },
    { term: "discriminator column", def: "In <code>SINGLE_TABLE</code> inheritance, the column that says which child class each row is, like <code>payment_type</code> holding <code>CARD</code> or <code>BANK</code>.", where: "fri/8" }
  ]);
})(window.SBW);
