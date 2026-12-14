/* cheatsheet.js: data for the annotations cheat sheet.
   kind "db"     = shapes the table, or adds a rule the database itself enforces
   kind "app"    = Bean Validation: checked in Java before anything reaches the database
   kind "spring" = Spring wiring and web annotations */
(function (SBW) {
  "use strict";

  SBW.cheatsheet = {
    intro: "<p>Every annotation from this week on one page. The color tells you <b>where the rule lives</b>:</p>" +
      "<ul><li><b>Database</b> annotations shape the table. The database enforces them, and a broken rule shows up as a database error, usually a 500.</li>" +
      "<li><b>App check</b> annotations are Bean Validation. Java checks them when <code>@Valid</code> is present, before your code or the database ever sees the data, and the client gets a clear 400.</li>" +
      "<li><b>Spring</b> annotations wire your classes together and connect them to HTTP.</li></ul>",
    groups: [
      {
        title: "Entity and table (JPA)",
        note: "<code>ddl-auto</code> only applies these when it <b>creates</b> a table or column. With <code>update</code>, an existing column is never changed, so adding <code>nullable = false</code> or <code>length = 50</code> later does nothing until you rebuild the table.",
        rows: [
          { ann: "@Entity", kind: "db", does: "Makes the class a table. Each field becomes a column.", example: "@Entity\npublic class Movie { ... }" },
          { ann: "@Table(name = \"movies\")", kind: "db", does: "Sets the table name when you do not want the default (the class name in snake_case).", example: "@Entity\n@Table(name = \"movies\")\npublic class Movie" },
          { ann: "@Id", kind: "db", does: "Marks the primary key field.", example: "@Id\nprivate Long id;" },
          { ann: "@GeneratedValue(strategy = GenerationType.IDENTITY)", kind: "db", does: "The database picks the id with AUTO_INCREMENT. You never set it yourself.", example: "@Id\n@GeneratedValue(strategy = GenerationType.IDENTITY)\nprivate Long id;" },
          { ann: "@Column(name = \"...\")", kind: "db", does: "Sets the column name when you do not want the default.", example: "@Column(name = \"year_made\")\nprivate Integer releaseYear;" },
          { ann: "@Column(nullable = false)", kind: "db", does: "Adds NOT NULL to the column. Saving a null makes the database refuse the row.", example: "@Column(nullable = false)\nprivate String title;" },
          { ann: "@Column(unique = true)", kind: "db", does: "Adds a UNIQUE constraint. A duplicate makes the database refuse the row.", example: "@Column(unique = true)\nprivate String vin;" },
          { ann: "@Column(length = 50)", kind: "db", does: "Makes a text column VARCHAR(50) instead of VARCHAR(255). Longer text is refused by MySQL.", example: "@Column(length = 50)\nprivate String color;" },
          { ann: "@Column(updatable = false)", kind: "db", does: "Hibernate writes the value on insert and never changes it in an update.", example: "@Column(updatable = false)\nprivate LocalDateTime createdAt;" },
          { ann: "@Enumerated(EnumType.STRING)", kind: "db", does: "Stores an enum by its name, like SUV. Without it JPA stores a position number, which breaks if you reorder the enum.", example: "@Enumerated(EnumType.STRING)\nprivate VehicleType vehicleType;" },
          { ann: "@Transient", kind: "db", does: "The opposite of a column: this field is NOT saved. Use it for values you work out in Java.", example: "@Transient\nprivate int ageInYears;" },
          { ann: "@CreationTimestamp", kind: "db", does: "Hibernate fills in the date and time when the row is first saved.", example: "@CreationTimestamp\n@Column(updatable = false)\nprivate LocalDateTime createdAt;" },
          { ann: "@UpdateTimestamp", kind: "db", does: "Hibernate fills in the date and time every time the row is saved.", example: "@UpdateTimestamp\nprivate LocalDateTime updatedAt;" }
        ]
      },
      {
        title: "Relationships and inheritance (JPA)",
        note: "The <b>owning side</b> of a relationship is the entity whose table holds the foreign key. Hibernate only reads the owning side when it saves the link. These are database annotations: they describe how tables link to each other. The setting <code>fetch = FetchType.LAZY</code> inside <code>@ManyToOne</code> or <code>@OneToOne</code> changes nothing in the tables. It only makes Hibernate load the related entity the first time you use it.",
        rows: [
          { ann: "@ManyToOne", kind: "db", does: "Many of this entity point to one of another. Goes on the owning side, and adds a foreign key column to this table.", example: "@ManyToOne(fetch = FetchType.LAZY)\n@JoinColumn(name = \"author_id\")\nprivate Author author;" },
          { ann: "@JoinColumn(name = \"...\")", kind: "db", does: "Names the foreign key column on the owning side. Without it Hibernate picks a name like author_id for you.", example: "@JoinColumn(name = \"author_id\")" },
          { ann: "@OneToMany(mappedBy = \"...\")", kind: "db", does: "The other side of a @ManyToOne: one of this entity has a list of the other. mappedBy names the Java field on the owning side. It adds no column.", example: "@OneToMany(mappedBy = \"author\")\nprivate List<Book> books = new ArrayList<>();" },
          { ann: "@OneToOne", kind: "db", does: "One of this entity goes with exactly one of another. With @JoinColumn it adds a foreign key column that also gets a UNIQUE rule.", example: "@OneToOne(fetch = FetchType.LAZY)\n@JoinColumn(name = \"passport_id\")\nprivate Passport passport;" },
          { ann: "@ManyToMany with @JoinTable", kind: "db", does: "Many on both sides, like students and courses. Makes a join table that pairs the two ids. The other side uses mappedBy.", example: "@ManyToMany\n@JoinTable(name = \"student_course\",\n    joinColumns = @JoinColumn(name = \"student_id\"),\n    inverseJoinColumns = @JoinColumn(name = \"course_id\"))\nprivate Set<Course> courses = new HashSet<>();" },
          { ann: "@MappedSuperclass", kind: "db", does: "A parent class that only shares its fields. Each child entity gets its own full table, and the parent gets none.", example: "@MappedSuperclass\npublic abstract class Payment { ... }" },
          { ann: "@Inheritance(strategy = ...)", kind: "db", does: "On a parent @Entity: how to store its children. SINGLE_TABLE puts every kind in one table. JOINED gives the parent and each child their own linked tables.", example: "@Entity\n@Inheritance(strategy = InheritanceType.SINGLE_TABLE)\npublic abstract class Payment" },
          { ann: "@DiscriminatorColumn(name = \"...\")", kind: "db", does: "With SINGLE_TABLE: the column that says which child each row is.", example: "@DiscriminatorColumn(name = \"payment_type\")" },
          { ann: "@DiscriminatorValue(\"...\")", kind: "db", does: "On a child entity: the value stored in the discriminator column for that kind.", example: "@Entity\n@DiscriminatorValue(\"CARD\")\npublic class CardPayment extends Payment" }
        ]
      },
      {
        title: "Validation (Bean Validation)",
        note: "Needs the <code>spring-boot-starter-validation</code> dependency. Put these on your request record, and put <code>@Valid</code> before <code>@RequestBody</code>. A failed check gives 400 and your method never runs. When Hibernate creates a table, it also copies a few of these, like <code>@NotNull</code> and <code>@Size(max)</code>, into the column as a bonus. The check to rely on is still the one in Java.",
        rows: [
          { ann: "@Valid", kind: "app", does: "Switches the checks on. Without it, every other annotation in this group is ignored.", example: "create(@Valid @RequestBody MovieCreateRequest request)" },
          { ann: "@NotNull", kind: "app", does: "The value must be there. Any value counts, even an empty string.", example: "@NotNull\nInteger releaseYear" },
          { ann: "@NotEmpty", kind: "app", does: "Text or a list must be there and have at least one character or item.", example: "@NotEmpty\nList<String> genres" },
          { ann: "@NotBlank", kind: "app", does: "Text must be there and contain something other than spaces. The usual choice for required text.", example: "@NotBlank\nString title" },
          { ann: "@Size(min = 3, max = 50)", kind: "app", does: "Text length (or list size) must be in the range.", example: "@Size(min = 3, max = 50)\nString name" },
          { ann: "@Min(1888)", kind: "app", does: "A whole number must be at least this.", example: "@Min(1888)\nInteger releaseYear" },
          { ann: "@Max(2100)", kind: "app", does: "A whole number must be at most this.", example: "@Max(2100)\nInteger releaseYear" },
          { ann: "@DecimalMin(\"0.0\")", kind: "app", does: "Like @Min, for decimal numbers such as Double or BigDecimal.", example: "@DecimalMin(\"0.0\")\nDouble rating" },
          { ann: "@DecimalMax(\"10.0\")", kind: "app", does: "Like @Max, for decimal numbers.", example: "@DecimalMax(\"10.0\")\nDouble rating" },
          { ann: "@Positive", kind: "app", does: "The number must be more than 0.", example: "@Positive\nBigDecimal price" },
          { ann: "@PositiveOrZero", kind: "app", does: "The number must be 0 or more.", example: "@PositiveOrZero\nInteger odometer" },
          { ann: "@Email", kind: "app", does: "Text must look like an email address.", example: "@Email\nString contactEmail" },
          { ann: "@Past", kind: "app", does: "A date must be before today.", example: "@Past\nLocalDate birthday" },
          { ann: "@Pattern(regexp = \"...\")", kind: "app", does: "Text must match a regular expression.", example: "@Pattern(regexp = \"[A-Z0-9]{17}\")\nString vin" }
        ]
      },
      {
        title: "Beans and wiring",
        note: "These tell Spring which classes to create and how to connect them.",
        rows: [
          { ann: "@SpringBootApplication", kind: "spring", does: "Marks the main class. Turns on auto setup and scans this package and the ones below it for beans.", example: "@SpringBootApplication\npublic class MoviesApplication" },
          { ann: "@Component", kind: "spring", does: "Makes the class a bean that Spring creates and can inject. The general version.", example: "@Component\npublic class PriceCalculator" },
          { ann: "@Service", kind: "spring", does: "A @Component for your business logic layer. Same effect, clearer name.", example: "@Service\npublic class MovieService" },
          { ann: "@Repository", kind: "spring", does: "A @Component for data access. Optional on an interface that extends JpaRepository.", example: "@Repository\npublic interface MovieRepository extends JpaRepository<Movie, Long>" },
          { ann: "@Autowired", kind: "spring", does: "Asks Spring to inject a bean. Not needed when a class has just one constructor.", example: "@Autowired\nprivate Engine engine;" },
          { ann: "@Primary", kind: "spring", does: "When two beans fit, this one wins by default.", example: "@Component\n@Primary\npublic class GasolineEngine implements Engine" },
          { ann: "@Qualifier(\"name\")", kind: "spring", does: "Picks one specific bean by name when more than one fits.", example: "public Car(@Qualifier(\"electricEngine\") Engine engine)" }
        ]
      },
      {
        title: "Web and controllers",
        note: "These connect your methods to HTTP requests.",
        rows: [
          { ann: "@RestController", kind: "spring", does: "A controller whose return values are written straight into the response as JSON.", example: "@RestController\npublic class MovieController" },
          { ann: "@RequestMapping(\"/api/movies\")", kind: "spring", does: "On the class: the base path for every method inside.", example: "@RestController\n@RequestMapping(\"/api/movies\")" },
          { ann: "@GetMapping", kind: "spring", does: "Handles GET. Add a path for more, like \"/{id}\".", example: "@GetMapping(\"/{id}\")" },
          { ann: "@PostMapping", kind: "spring", does: "Handles POST, usually to create.", example: "@PostMapping" },
          { ann: "@PutMapping", kind: "spring", does: "Handles PUT, to replace a whole item.", example: "@PutMapping(\"/{id}\")" },
          { ann: "@PatchMapping", kind: "spring", does: "Handles PATCH, to change some fields of an item.", example: "@PatchMapping(\"/{id}\")" },
          { ann: "@DeleteMapping", kind: "spring", does: "Handles DELETE.", example: "@DeleteMapping(\"/{id}\")" },
          { ann: "@PathVariable", kind: "spring", does: "Reads a piece of the path, like the 3 in /api/movies/3.", example: "getById(@PathVariable Long id)" },
          { ann: "@RequestParam", kind: "spring", does: "Reads one query string value, like ?title=dark. Add required = false for optional ones.", example: "getAll(@RequestParam(required = false) String title)" },
          { ann: "@RequestBody", kind: "spring", does: "Turns the JSON body into a Java object.", example: "create(@RequestBody MovieCreateRequest request)" },
          { ann: "@ModelAttribute", kind: "spring", does: "Builds an object from the query params by matching names. Optional for a record parameter.", example: "search(@ModelAttribute MovieSearchParams params)" },
          { ann: "@CrossOrigin(origins = \"*\")", kind: "spring", does: "Lets a web page from another address call this controller from the browser.", example: "@CrossOrigin(origins = \"*\")\npublic class VehicleController" },
          { ann: "@RestControllerAdvice", kind: "spring", does: "A class that handles errors for every controller, so you can shape error responses in one place.", example: "@RestControllerAdvice\npublic class GlobalExceptionHandler" },
          { ann: "@ExceptionHandler", kind: "spring", does: "Inside an advice class: the method that runs when a given exception is thrown.", example: "@ExceptionHandler(MethodArgumentNotValidException.class)" }
        ]
      }
    ],
    pairs: [
      {
        a: "@Column(nullable = false)",
        b: "@NotNull and @NotBlank",
        html: "<p><code>@Column(nullable = false)</code> is a <b>database</b> rule. A null is not caught until the row is being saved. The save fails and the client sees a 500.</p>" +
          "<p><code>@NotNull</code> is an <b>app check</b>. It stops a missing value in Java and the client gets a 400 that names the field. <code>@NotBlank</code> goes further for text: it also rejects <code>\"\"</code> and <code>\"   \"</code>, which <code>nullable = false</code> and <code>@NotNull</code> both let through.</p>" +
          "<p>Use both: the app check gives a friendly answer, and the database rule is the safety net.</p>"
      },
      {
        a: "@Column(length = 50)",
        b: "@Size(max = 50)",
        html: "<p><code>length = 50</code> makes the column <code>VARCHAR(50)</code>. Text that is too long is refused by MySQL, and the client sees a 500. It only takes effect when the column is created.</p>" +
          "<p><code>@Size(max = 50)</code> checks the length in Java and gives a 400 before anything is saved. It can also set a minimum, which a column cannot.</p>" +
          "<p>Keep the two numbers the same so they agree.</p>"
      },
      {
        a: "@Column(unique = true)",
        b: "(no validation annotation)",
        html: "<p>There is no Bean Validation annotation for \"unique\", because Java cannot know what is already in the table without asking the database.</p>" +
          "<p><code>unique = true</code> makes the database refuse a duplicate. Unless you handle that, the client sees a 500 with no friendly message.</p>" +
          "<p>For a clear answer, check first in the service with a derived query like <code>existsByVin(vin)</code> and send <b>409 Conflict</b> yourself. Keep the unique column as the safety net.</p>"
      },
      {
        a: "@ManyToOne with @JoinColumn",
        b: "@OneToMany(mappedBy)",
        html: "<p>These are the two ends of one link. <code>@ManyToOne</code> with <code>@JoinColumn</code> goes on the <b>owning side</b>, the entity whose table holds the foreign key, and it makes the column.</p>" +
          "<p><code>@OneToMany(mappedBy = \"author\")</code> goes on the other side. It makes nothing in the database. It only lets you go from the author to its books in Java, and <code>mappedBy</code> points at the field that really owns the link.</p>" +
          "<p>Hibernate saves the link from the owning side only, so always set <code>book.setAuthor(author)</code>.</p>"
      },
      {
        a: "@Transient",
        b: "a field with no annotation",
        html: "<p>In an <code>@Entity</code>, a plain field with no annotation <b>is</b> a column. You do not need <code>@Column</code> for that. <code>@Transient</code> is how you say the opposite: keep this field in Java only and never save it.</p>"
      },
      {
        a: "@PathVariable",
        b: "@RequestParam",
        html: "<p><code>@PathVariable</code> reads part of the path: <code>/api/movies/<b>3</b></code>. Use it to point at one item.</p>" +
          "<p><code>@RequestParam</code> reads the query string: <code>/api/movies?<b>title=dark</b></code>. Use it for optional filters and options.</p>"
      },
      {
        a: "@Component",
        b: "@Service and @Repository",
        html: "<p>All three make a bean. <code>@Service</code> and <code>@Repository</code> are <code>@Component</code> with a name that says which layer the class belongs to. Use the one that matches the job, and plain <code>@Component</code> for any other helper bean.</p>" +
          "<p>Our mappers need none of these. They are utility classes with only <code>static</code> methods, so Spring never makes them.</p>"
      }
    ]
  };
})(window.SBW);
