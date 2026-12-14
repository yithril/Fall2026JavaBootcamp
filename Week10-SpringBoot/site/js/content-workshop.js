/* content-workshop.js: the Workshop. Students build their own vehicle API that a ready-made front end talks to.
   Everything here matches the vehicle contract (CONTRACT.md in the vehicle folder).
   The field list lives in one place below, so it is easy to change if the contract changes. */
(function (SBW) {
  "use strict";

  // JSON name, Java type, notes, example. Keep in step with the vehicle contract.
  var FIELDS = [
    ["id", "Long", "Made by the database: <code>@Id</code> and <code>@GeneratedValue(strategy = GenerationType.IDENTITY)</code>. In responses only.", "1"],
    ["vin", "String", "Real VINs are 17 letters and numbers.", "\"1HGCM82633A004352\""],
    ["year", "int", "Model year.", "2019"],
    ["make", "String", "Brand, like Honda.", "\"Honda\""],
    ["model", "String", "Like Civic.", "\"Civic\""],
    ["color", "String", "A plain color name like Red or Silver also paints the car on the page.", "\"Blue\""],
    ["vehicleType", "VehicleType (enum)", "One of CAR, TRUCK, SUV, VAN, MOTORCYCLE.", "\"CAR\""],
    ["odometer", "int", "Miles.", "42150"],
    ["price", "BigDecimal", "Money is always <code>BigDecimal</code>.", "17499.00"]
  ];

  function fieldTable() {
    return "<table class=\"fake-table\"><thead><tr><th>JSON name</th><th>Java type</th><th>Notes</th><th>Example</th></tr></thead><tbody>" +
      FIELDS.map(function (f) {
        return "<tr><td class=\"mono\">" + f[0] + "</td><td class=\"mono\">" + f[1] + "</td><td>" + f[2] + "</td><td class=\"mono\">" + f[3].replace(/</g, "&lt;") + "</td></tr>";
      }).join("") + "</tbody></table>";
  }

  function endpointTable(rows) {
    return "<table class=\"fake-table\"><thead><tr><th>Method</th><th>Path</th><th>Body</th><th>Success</th><th>When it's missing</th></tr></thead><tbody>" +
      rows.map(function (r) {
        return "<tr><td>" + r[0] + "</td><td class=\"mono\">" + r[1] + "</td><td>" + r[2] + "</td><td>" + r[3] + "</td><td>" + r[4] + "</td></tr>";
      }).join("") + "</tbody></table>";
  }

  var EXAMPLE_JSON = `{
  "id": 1,
  "vin": "1HGCM82633A004352",
  "year": 2019,
  "make": "Honda",
  "model": "Civic",
  "color": "Blue",
  "vehicleType": "CAR",
  "odometer": 42150,
  "price": 17499.00
}`;

  var ENUM = `public enum VehicleType {
    CAR, TRUCK, SUV, VAN, MOTORCYCLE
}

// In the entity, store the name ("SUV") instead of a number:
@Enumerated(EnumType.STRING)
private VehicleType vehicleType;`;

  var CROSS = `@RestController
@RequestMapping("/api/vehicles")
@CrossOrigin(origins = "*")
public class VehicleController {`;

  var MAPPER = `public final class VehicleMapper {

    private VehicleMapper() {
    }

    public static VehicleResponse toResponse(Vehicle vehicle) { ... }

    public static Vehicle toEntity(VehicleRequest request) { ... }

    // For PUT: copy every field of the request onto the vehicle you found
    public static void applyUpdate(Vehicle vehicle, VehicleRequest request) { ... }
}

// In the service, call it by its class name:
return VehicleMapper.toResponse(vehicleRepository.save(vehicle));`;

  var SEARCH = `public record VehicleSearch(String make, VehicleType vehicleType) { }

@GetMapping
public List<VehicleResponse> getAllVehicles(VehicleSearch search) { ... }`;

  var PATCH = `// Integer instead of int, so a field the client left out arrives as null
public record VehiclePatchRequest(
        String vin,
        Integer year,
        String make,
        String model,
        String color,
        VehicleType vehicleType,
        Integer odometer,
        BigDecimal price
) {
}

// In VehicleMapper: only copy what was sent
public static void applyPatch(Vehicle vehicle, VehiclePatchRequest patch) {
    if (patch.odometer() != null) vehicle.setOdometer(patch.odometer());
    if (patch.price() != null) vehicle.setPrice(patch.price());
    // ...one line for each field
}`;

  var DEALER_JSON = `{
  "id": 1,
  "name": "Downtown Motors",
  "address": "120 Main St, Detroit, MI",
  "phone": "313-555-0142"
}`;

  var VEHICLE_WITH_DEALER = `{
  "id": 1,
  "vin": "1HGCM82633A004352",
  "year": 2019,
  "make": "Honda",
  "model": "Civic",
  "color": "Blue",
  "vehicleType": "CAR",
  "odometer": 42150,
  "price": 17499.00,
  "dealershipId": 1
}`;

  SBW.days = SBW.days || [];
  SBW.days.push({
    id: "workshop",
    short: "Workshop",
    name: "Workshop",
    title: "Build your own vehicle API",
    blurb: "Put the whole week together. Build a Spring Boot API for a car lot that a ready-made vehicle front end can talk to.",
    topics: ["Vehicle CRUD API", "Dealerships for Exceeding"],
    sections: [

      // ---------------------------------------------------------------- 1
      {
        id: "ws-what",
        nav: "What you're building",
        title: "What you're building",
        lead: "<p>A car lot needs an API for its vehicles. Your instructor will share the vehicle front end: a web page that lists vehicles, filters them, and adds, edits and deletes them. It already knows exactly which URLs to call and which JSON to expect. Your job is to build the Spring Boot API behind it, with MySQL as the database. You write no HTML, CSS or JavaScript.</p>" +
          "<p>Because the front end is already written, the paths, JSON field names and status codes are a <b>contract</b>. Match them exactly, including upper and lower case. Inside your Java code you are free to organize things your own way.</p>",
        review: "<ul><li>You build the API. The front end is given to you.</li><li>JSON fields: <code>id</code>, <code>vin</code>, <code>year</code>, <code>make</code>, <code>model</code>, <code>color</code>, <code>vehicleType</code>, <code>odometer</code>, <code>price</code>.</li><li>Base path <code>/api/vehicles</code>, on port 8080, with <code>@CrossOrigin(origins = \"*\")</code>.</li><li>Levels: Meeting is vehicle CRUD. Bonus adds filters and PATCH. Exceeding adds dealerships. Contracts are an optional big challenge.</li><li>The page's <b>Check my API</b> button tests every endpoint for you.</li></ul>",
        blocks: [
          { type: "html", html: "<h3>The levels</h3><table class=\"fake-table\"><thead><tr><th>Level</th><th>What you build</th></tr></thead><tbody>" +
            "<tr><td><b>Meeting</b></td><td>Vehicle CRUD: the five vehicle endpoints</td></tr>" +
            "<tr><td><b>Bonus</b></td><td>Filters on the vehicle list, and PATCH</td></tr>" +
            "<tr><td><b>Exceeding</b></td><td>Dealerships: vehicles belong to a dealership</td></tr>" +
            "<tr><td>Big challenge</td><td>Contracts with inheritance. Completely optional.</td></tr>" +
            "</tbody></table>" },
          { type: "tip", kind: "key", label: "Meeting is a complete project", html: "The front end shows a <b>Dealerships</b> tab only when your API answers <code>/api/dealerships</code>. A Meeting API still looks finished on the page. Get Meeting working first, then go further if you have time." },
          { type: "html", html: "<h3>The vehicle, as the front end sees it</h3>" + fieldTable() },
          { type: "code", file: "GET /api/vehicles/1 (response)", lang: "plain", code: EXAMPLE_JSON, title: "One vehicle in JSON" },
          { type: "code", file: "models/VehicleType.java", code: ENUM, title: "The vehicle type enum",
            intro: "An <b>enum</b> is a type with a fixed list of values. In JSON the value is just its name, like <code>\"SUV\"</code>. Without <code>@Enumerated(EnumType.STRING)</code> the database stores 0, 1, 2 and so on, and the page can't tell which type is which." },
          { type: "code", file: "controllers/VehicleController.java", code: CROSS, title: "One line every controller needs",
            intro: "The page runs from a file on your computer and your API runs on <code>localhost:8080</code>. Browsers block that unless your API says it's allowed." },
          { type: "tip", kind: "tip", label: "Using the page", html: "Start your API, then open the front end in Chrome. The pill at the top right shows whether the page can reach your API. Click <b>Check my API</b> any time: it tries every endpoint and tells you what to fix." }
        ]
      },

      // ---------------------------------------------------------------- 2
      {
        id: "ws-meeting",
        nav: "Meeting: vehicle CRUD",
        title: "Meeting: vehicle CRUD",
        tag: "Assignment",
        lead: "<p>This is the level everyone builds: a REST API for vehicles with all four layers, DTOs and a mapper.</p>",
        review: "<ul><li>Five endpoints on <code>/api/vehicles</code>: list, get one, POST (201), PUT (200), DELETE (204), with 404 for a missing id.</li><li>Request and response records. The request has no <code>id</code>.</li><li>A static mapper class.</li><li>A service that returns DTOs, never entities.</li><li>MySQL with <code>ddl-auto=update</code>.</li></ul>",
        blocks: [
          { type: "html", html: "<h3>Vehicle endpoints</h3>" + endpointTable([
            ["GET", "/api/vehicles", "", "200 with a JSON list of vehicles", ""],
            ["GET", "/api/vehicles/{id}", "", "200 with one vehicle", "404"],
            ["POST", "/api/vehicles", "vehicle without <code>id</code>", "201 with the saved vehicle, including its new <code>id</code>", ""],
            ["PUT", "/api/vehicles/{id}", "vehicle without <code>id</code>", "200 with the updated vehicle", "404"],
            ["DELETE", "/api/vehicles/{id}", "", "204 with no body", "404"]
          ]) +
            "<ul><li>An empty list is fine. It answers 200 with <code>[]</code>.</li><li>PUT changes the vehicle whose id is in the URL. It must not create a new one.</li><li>For a missing id, answer 404. A 500 here usually means <code>.get()</code> on an empty <code>Optional</code>.</li></ul>" },
          { type: "html", html: "<h3>Checklist</h3><ul>" +
            "<li><b>Entity:</b> <code>Vehicle</code> with every field in the table, <code>@Id</code> and <code>@GeneratedValue(strategy = GenerationType.IDENTITY)</code> on <code>id</code>, and <code>@Enumerated(EnumType.STRING)</code> on <code>vehicleType</code>.</li>" +
            "<li><b>Repository:</b> <code>VehicleRepository extends JpaRepository&lt;Vehicle, Long&gt;</code>.</li>" +
            "<li><b>DTOs:</b> a <code>VehicleRequest</code> record (every field except <code>id</code>) and a <code>VehicleResponse</code> record (every field, <code>id</code> included).</li>" +
            "<li><b>Mapper:</b> a static utility class <code>VehicleMapper</code> with <code>toResponse</code>, <code>toEntity</code> and <code>applyUpdate</code> for PUT.</li>" +
            "<li><b>Service:</b> <code>@Service VehicleService</code> that gets the repository through its constructor and returns DTOs, never entities.</li>" +
            "<li><b>Controller:</b> <code>@RestController</code>, <code>@RequestMapping(\"/api/vehicles\")</code>, <code>@CrossOrigin(origins = \"*\")</code>, and the status codes in the table.</li>" +
            "<li><b>Database:</b> MySQL, <code>spring.jpa.hibernate.ddl-auto=update</code>, <code>spring.jpa.show-sql=true</code>.</li>" +
            "<li><b>Validation (recommended):</b> <code>@Valid</code> on the POST and PUT bodies, with rules like <code>@NotBlank</code> on <code>vin</code>, <code>make</code> and <code>model</code>, <code>@NotNull</code> on <code>vehicleType</code> and <code>price</code>, and <code>@PositiveOrZero</code> on <code>odometer</code> and <code>price</code>. Bad data then gets a 400.</li>" +
            "</ul>" },
          { type: "code", file: "dto/VehicleMapper.java", code: MAPPER, title: "The mapper is a static utility class",
            intro: "A mapper only copies fields. It keeps no data of its own, so it needs no object and no <code>@Component</code>. A <code>final</code> class with a <code>private</code> constructor and <code>static</code> methods is all it takes. (You may see tools like MapStruct write mappers for you. You don't need one here.)" },
          { type: "buildReq", id: "ws-req", title: "What will the front end send?", intro: "Each of these is something the vehicle page does. Write the request it makes.",
            items: [
              { task: "Show every vehicle on the lot.", verb: "GET", path: ["/api/vehicles"] },
              { task: "Open the details for vehicle 4.", verb: "GET", path: ["/api/vehicles/4"] },
              { task: "Save a new vehicle from the Add form.", verb: "POST", path: ["/api/vehicles"], note: "Your API answers 201 with the saved vehicle, including its new id." },
              { task: "Save every field of vehicle 4 from the Edit form.", verb: "PUT", path: ["/api/vehicles/4"] },
              { task: "Remove vehicle 4.", verb: "DELETE", path: ["/api/vehicles/4"], note: "Your API answers 204 with no body." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 3
      {
        id: "ws-bonus",
        nav: "Bonus: filters, PATCH",
        title: "Bonus: filters and PATCH",
        lead: "<p>Meeting works on the page? These two additions make the front end's filters and its quick mileage edit work.</p>",
        review: "<ul><li>Filters: <code>?make=</code> (any case) and <code>?vehicleType=</code>, alone or together, held in a <code>VehicleSearch</code> record.</li><li>PATCH <code>/api/vehicles/{id}</code> changes only the fields that were sent. 200, or 404 when missing.</li><li>The PATCH record uses <code>Integer</code>, so a missing number is <code>null</code> and you skip it.</li></ul>",
        blocks: [
          { type: "html", html: "<h3>Filters</h3><p>Both are optional, and they can be used together.</p><table class=\"fake-table\"><thead><tr><th>Example</th><th>Returns</th></tr></thead><tbody>" +
            "<tr><td class=\"mono\">GET /api/vehicles?make=honda</td><td>Only Hondas. Upper and lower case don't matter.</td></tr>" +
            "<tr><td class=\"mono\">GET /api/vehicles?vehicleType=SUV</td><td>Only SUVs</td></tr>" +
            "<tr><td class=\"mono\">GET /api/vehicles?make=honda&amp;vehicleType=CAR</td><td>Only Honda cars</td></tr>" +
            "</tbody></table>" },
          { type: "code", file: "dto/VehicleSearch.java and VehicleController.java", code: SEARCH, title: "One record holds every filter",
            intro: "Spring fills the record from the query string by matching names, the same as Friday's <i>Best practice: a record for many query params</i>. In the service, check which filters are <code>null</code> and call the matching repository method, like <code>findByMakeIgnoreCase</code>, <code>findByVehicleType</code> or <code>findByMakeIgnoreCaseAndVehicleType</code>." },
          { type: "html", html: "<h3>PATCH</h3>" + endpointTable([
            ["PATCH", "/api/vehicles/{id}", "only the fields to change", "200 with the updated vehicle", "404"]
          ]) + "<p>The page uses PATCH when you click a vehicle's mileage. It sends just one field: <code>{ \"odometer\": 43000 }</code>. Every field you didn't receive must stay the same.</p>" },
          { type: "code", file: "dto/VehiclePatchRequest.java and VehicleMapper.java", code: PATCH, title: "A head start on PATCH" },
          { type: "mcq", id: "ws-patch", title: "Check yourself",
            items: [
              { q: "Your PATCH record uses <code>int odometer</code>. The page sends <code>{ \"price\": 15000 }</code>. What happens to the odometer?",
                options: ["It stays the same", "It becomes 0", "Spring answers 400", "It becomes null"], answer: 1,
                explain: "A missing <code>int</code> arrives as 0, and your mapper copies it. The car now shows 0 miles. With <code>Integer</code> it arrives as <code>null</code>, and the mapper skips it." },
              { q: "Which request should return 200 with only SUVs?",
                options: ["<code>GET /api/vehicles/SUV</code>", "<code>GET /api/vehicles?vehicleType=SUV</code>", "<code>GET /api/vehicles?type=suv</code>", "<code>POST /api/vehicles/search</code>"], answer: 1,
                explain: "The filter goes in the query string, with the exact name <code>vehicleType</code> and the enum value in capitals." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 4
      {
        id: "ws-exceeding",
        nav: "Exceeding: dealerships",
        title: "Exceeding: dealerships",
        lead: "<p>A dealership has many vehicles, and each vehicle belongs to one dealership (or none). This is a many-to-one relationship, which you already know from SQL. Friday's <i>Relationships between entities</i> shows how to write it in JPA with <code>@ManyToOne</code> and <code>@OneToMany(mappedBy = ...)</code>.</p>",
        review: "<ul><li>New entity <code>Dealership</code>: <code>id</code>, <code>name</code>, <code>address</code>, <code>phone</code>.</li><li>Vehicle JSON gains <code>dealershipId</code> (can be <code>null</code>). Send only the id, never the whole dealership.</li><li>Six dealership endpoints, including <code>GET /api/dealerships/{id}/vehicles</code>.</li><li>Unknown <code>dealershipId</code> in a vehicle body: 400.</li><li>Deleting a dealership that still has vehicles: 409 Conflict, and nothing is deleted.</li></ul>",
        blocks: [
          { type: "code", file: "Dealership JSON", lang: "plain", code: DEALER_JSON, title: "One dealership in JSON",
            intro: "The request body for POST and PUT is the same without <code>id</code>. Leave the vehicles out of the dealership JSON. The nested route below lists them." },
          { type: "code", file: "Vehicle JSON at the Exceeding level", lang: "plain", code: VEHICLE_WITH_DEALER, title: "Vehicles get a dealershipId",
            intro: "Vehicle JSON gains one field. It can be <code>null</code> when the vehicle isn't at a dealership. Send <code>dealershipId</code> in the vehicle request body too. If no dealership has that id, answer 400." },
          { type: "html", html: "<h3>Dealership endpoints</h3>" + endpointTable([
            ["GET", "/api/dealerships", "", "200 with a JSON list", ""],
            ["GET", "/api/dealerships/{id}", "", "200 with one dealership", "404"],
            ["GET", "/api/dealerships/{id}/vehicles", "", "200 with that dealership's vehicles (can be <code>[]</code>)", "404"],
            ["POST", "/api/dealerships", "dealership without <code>id</code>", "201 with the saved dealership", ""],
            ["PUT", "/api/dealerships/{id}", "dealership without <code>id</code>", "200 with the updated dealership", "404"],
            ["DELETE", "/api/dealerships/{id}", "", "204 with no body", "404"]
          ]) + "<p>If a dealership still has vehicles, DELETE answers <b>409 Conflict</b> and deletes nothing. Otherwise those vehicles would point at a dealership that no longer exists.</p>" },
          { type: "tip", kind: "warn", label: "The JSON loop", html: "If a vehicle's JSON holds its dealership, and the dealership's JSON holds its vehicles, Jackson keeps going back and forth until it crashes. Your DTOs prevent that: <code>VehicleResponse</code> carries only <code>dealershipId</code>, and <code>DealershipResponse</code> carries no vehicles. This is the payoff for Friday's DTO lesson." },
          { type: "tip", kind: "tip", label: "Your SQL script vs JPA", html: "In your SQL workshop you may have joined vehicles and dealerships with a separate table. With <code>@ManyToOne</code> and <code>@JoinColumn(name = \"dealership_id\")</code>, JPA just adds a <code>dealership_id</code> column to the <code>vehicle</code> table. Start the app and look at the table to see it." },
          { type: "reveal", id: "ws-dealer-think", title: "Think it through",
            items: [
              { q: "The service gets a vehicle request with <code>dealershipId: 7</code>. How do you turn that into the dealership the entity needs?", a: "Look it up with <code>dealershipRepository.findById(7)</code>. If it's there, pass the <code>Dealership</code> to the mapper so it can call <code>vehicle.setDealership(...)</code>. If it isn't, answer 400. If <code>dealershipId</code> is <code>null</code>, the vehicle has no dealership." },
              { q: "How would you answer <code>GET /api/dealerships/3/vehicles</code>?", a: "First check that dealership 3 exists (404 if not). Then a derived query like <code>vehicleRepository.findByDealershipId(3)</code>, mapped to <code>VehicleResponse</code> records." },
              { q: "Where does the 409 check go, and what does it look at?", a: "In the dealership service's delete method. Before deleting, ask the vehicle repository whether any vehicle still points at this dealership, for example <code>existsByDealershipId(id)</code>. If one does, answer 409 and stop." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 5
      {
        id: "ws-contracts",
        nav: "Big challenge: contracts",
        title: "Big challenge: contracts",
        tag: "Advanced",
        lead: "<p><b>Only if you want a big challenge.</b> Nobody needs this to finish the workshop. Meeting and Exceeding are complete projects on their own. Contracts aren't part of the front end either, so you'd test them in Swagger or Insomnia.</p>" +
          "<p>In your SQL workshop, a car lot had sales contracts and lease contracts. They share some columns (like the date, the customer and the vehicle) and each kind has columns of its own (like monthly payment and lease term for a lease). In Java that is a parent class with two children. JPA can store a class tree like that, and there is more than one way to do it.</p>",
        review: "<ul><li>Completely optional.</li><li>Sales and lease contracts share some fields and each has its own.</li><li>Friday's <i>Optional: inheritance in JPA</i> shows the strategies on a different example.</li><li>Pick a strategy, decide on one endpoint or two, and keep shared fields in one place.</li></ul>",
        blocks: [
          { type: "tip", kind: "key", label: "Where to look", html: "Friday's <i>Optional: inheritance in JPA</i> shows how JPA stores a parent class and its children, with examples that have nothing to do with cars. There is no answer for contracts on this site. Figuring out the design is the challenge." },
          { type: "reveal", id: "ws-contract-think", title: "Questions to think about before you code",
            items: [
              { q: "Which inheritance strategy would you pick for contracts, and why? Think about how many columns each kind adds and whether empty columns bother you.", a: "There is no single right answer. One table for both kinds is simple and fast, but each row has empty columns for the other kind. A table per kind, joined to a shared parent table, keeps columns tidy but needs joins. Say which trade you'd make and why." },
              { q: "One endpoint for every contract, or one per kind (like <code>/api/sales-contracts</code> and <code>/api/lease-contracts</code>)? What does each choice mean for the request body?", a: "One endpoint per kind is easier: each has its own request record, so Spring always knows which class to build. One shared endpoint means the JSON has to say which kind it is, which takes extra Jackson setup. Both can work." },
              { q: "How would you keep the shared fields in one place, in the entities and in the DTOs?", a: "In the entities, the shared fields live in the parent class. Records can't extend each other, so the request and response records repeat the shared fields, or hold a small shared record inside them. The mapper is a good place to keep the copying of shared fields in one method." },
              { q: "How does a contract point at its vehicle? Which relationship is it?", a: "Many contracts could mention the same vehicle over time, so it's usually <code>@ManyToOne</code> from contract to vehicle, the same idea as vehicle to dealership." }
            ] }
        ]
      },

      // ---------------------------------------------------------------- 6
      {
        id: "ws-plan",
        nav: "Step-by-step plan",
        title: "Step-by-step plan",
        lead: "<p>Build in this order. After each step, run the app and make sure it still starts. If you get stuck, the section named in each step shows the same thing for movies.</p>",
        review: "<ol><li>New project and MySQL settings.</li><li>Enum and entity. Check the table.</li><li>Repository.</li><li>Request and response records.</li><li>Static mapper, then service, then controller.</li><li>Test every endpoint in Swagger or Insomnia.</li><li>Open the front end and click Check my API.</li><li>Then Bonus, then Exceeding.</li></ol>",
        blocks: [
          { type: "html", html: "<ol>" +
            "<li><b>Create the project.</b> In Spring Initializr pick <b>Spring Web</b>, <b>Spring Data JPA</b>, <b>MySQL Driver</b> and <b>Validation</b>. Add the <code>springdoc-openapi-starter-webmvc-ui</code> dependency for Swagger. Make the packages <code>models</code>, <code>repository</code>, <code>dto</code>, <code>services</code> and <code>controllers</code>.</li>" +
            "<li><b>Connect MySQL.</b> Create an empty database (for example <code>CREATE DATABASE vehicledb;</code>) and fill in <code>application.properties</code>. See Thursday, <i>How Spring Data JPA creates and updates tables</i>.</li>" +
            "<li><b>Write the enum and the entity.</b> Start the app and look at the <code>vehicle</code> table in MySQL. Does every column match the field table? See Thursday, <i>From a Java class to a SQL table</i> and <i>Build step 1: the Movie entity</i>.</li>" +
            "<li><b>Write the repository.</b> See Thursday, <i>Build step 2: the repository</i>.</li>" +
            "<li><b>Write the records.</b> <code>VehicleRequest</code> and <code>VehicleResponse</code>. See Friday, <i>Request and response DTOs with validation</i>.</li>" +
            "<li><b>Write the static mapper.</b> See Friday, <i>A mapper class</i>.</li>" +
            "<li><b>Write the service.</b> Constructor injection of the repository. Return DTOs. See Thursday, <i>Build step 3: the service</i>.</li>" +
            "<li><b>Write the controller.</b> Match the endpoints table exactly and add <code>@CrossOrigin(origins = \"*\")</code>. See Friday, <i>The controller with DTOs</i>.</li>" +
            "<li><b>Test in Swagger or Insomnia.</b> Hit every row of the endpoints table, including the 404s. See Thursday, <i>Try your API in Swagger or Insomnia</i>.</li>" +
            "<li><b>Connect the front end.</b> With your API running on port 8080, open the vehicle page, click <b>Check my API</b>, and fix anything it lists. That's Meeting.</li>" +
            "<li><b>Go further.</b> Add the Bonus filters and PATCH, then dealerships for Exceeding. Click Check my API again after each one.</li>" +
            "</ol>" },
          { type: "tip", kind: "tip", label: "Stuck on an annotation?", html: "The annotations cheat sheet lists every annotation from this week, and marks which ones change the table and which ones are checks in Java." },
          { type: "tip", kind: "warn", label: "Empty list on the page?", html: "Check three things in order. Is the API running on port 8080? Does <code>GET /api/vehicles</code> work in Insomnia? Does the browser console say <i>CORS</i>? If so, <code>@CrossOrigin</code> is missing." }
        ]
      },

      // ---------------------------------------------------------------- 7
      {
        id: "ws-check",
        nav: "Self-check",
        title: "Self-check",
        lead: "<p>Answer these about <b>your own</b> code before you call it done. Think first, then open the answer.</p>",
        review: "<ul><li>Can you trace one request through every layer?</li><li>Do you know where each status code comes from?</li><li>Do you know why the entity never leaves the service?</li><li>Can a client set the id? (It should not be able to.)</li></ul>",
        blocks: [
          { type: "reveal", id: "ws-self",
            items: [
              { q: "Trace <code>GET /api/vehicles/3</code> through your code. Which method runs in each layer?", a: "The controller's get-by-id method reads <code>3</code> with <code>@PathVariable</code> and calls the service. The service calls <code>vehicleRepository.findById(3)</code> and maps the result with <code>VehicleMapper::toResponse</code>. The controller turns the <code>Optional</code> into 200 or 404." },
              { q: "Where does your 201 come from? Where does your 204 come from?", a: "201: <code>ResponseEntity.status(HttpStatus.CREATED).body(...)</code> in the POST method. 204: <code>ResponseEntity.noContent().build()</code> in the DELETE method." },
              { q: "A client POSTs a vehicle with <code>\"id\": 1</code> in the body. What happens in your API, and why?", a: "A new vehicle is added with a new id. <code>VehicleRequest</code> has no <code>id</code>, so Spring ignores it, and the mapper builds an entity with a <code>null</code> id. If your vehicle 1 changed, your controller is still taking the entity." },
              { q: "A client POSTs <code>\"vehicleType\": \"BOAT\"</code>. What should come back?", a: "400 Bad Request. <code>BOAT</code> is not one of the enum values, so Spring cannot read the body." },
              { q: "PUT <code>/api/vehicles/3</code> made a brand new vehicle 9. What went wrong?", a: "The service saved a new entity from the request instead of finding vehicle 3 and copying the request onto it with <code>applyUpdate</code>. The new entity had a <code>null</code> id, so <code>save()</code> inserted a row." },
              { q: "Why does <code>vehicleType</code> use <code>@Enumerated(EnumType.STRING)</code>?", a: "Without it, JPA stores the position in the list: CAR is 0, TRUCK is 1, and so on. Add a new type in the middle and every saved row now means something else. <code>STRING</code> stores the name, which is safe and readable." },
              { q: "You rename the entity field <code>odometer</code> to <code>miles</code>. What else must change so the front end keeps working?", a: "Only the mapper (and the column, which <code>update</code> adds as a new one). <code>VehicleResponse</code> still has <code>odometer</code>, so the JSON the page reads stays the same." }
            ] },
          { type: "mcq", id: "ws-codes", title: "Quick status code check",
            items: [
              { q: "PUT <code>/api/vehicles/99</code> and there is no vehicle 99.", options: ["200", "201", "404", "500"], answer: 2, explain: "Nothing to replace, so 404." },
              { q: "DELETE <code>/api/vehicles/2</code> works.", options: ["200 with the vehicle", "204 with no body", "201", "404"], answer: 1, explain: "The vehicle is gone, so there is nothing to send back." },
              { q: "Exceeding: POST a vehicle with <code>\"dealershipId\": 42</code>, and there is no dealership 42.", options: ["201", "400", "404", "409"], answer: 1, explain: "The URL is fine. The body points at something that doesn't exist, so the request itself is bad: 400." },
              { q: "Exceeding: DELETE <code>/api/dealerships/1</code> while two vehicles still belong to it.", options: ["204", "400", "404", "409"], answer: 3, explain: "409 Conflict: the delete clashes with data that still points at the dealership, so nothing is deleted." }
            ] }
        ]
      }
    ]
  });

  SBW.glossary = (SBW.glossary || []).concat([
    { term: "contract", def: "The exact URLs, field names and status codes an API promises. A front end is written against it, so changing a name breaks the front end.", where: "workshop/1" },
    { term: "enum", def: "A Java type with a fixed list of values, like <code>VehicleType</code> with CAR, TRUCK, SUV, VAN and MOTORCYCLE. Store it with <code>@Enumerated(EnumType.STRING)</code>.", where: "workshop/1" },
    { term: "BigDecimal", def: "A Java number type that keeps decimals exact. Use it for money instead of <code>double</code>.", where: "workshop/1" },
    { term: "static utility class", def: "A <code>final</code> class with a <code>private</code> constructor and only <code>static</code> methods, like <code>VehicleMapper</code>. You call its methods by the class name and never make an object.", where: "workshop/2" },
    { term: "409 Conflict", def: "A status code meaning the request clashes with data that already exists, such as deleting a dealership that still has vehicles.", where: "workshop/4" }
  ]);
})(window.SBW);
