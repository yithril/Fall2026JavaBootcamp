/* glossary.js: Monday to Wednesday terms, plus the ones each later day added. Loaded after every content file.
   where = "<day id>/<section number>" so search and the glossary can jump to where a term is taught. */
(function (SBW) {
  "use strict";

  var mine = [
    // Monday
    { term: "client", def: "The program that sends a request, like your browser or Insomnia.", where: "mon/1" },
    { term: "server", def: "A program that waits for requests and sends back responses.", where: "mon/1" },
    { term: "DNS", def: "Domain Name System. The internet's phone book: it turns a name like recipes.dev into an IP address.", where: "mon/1" },
    { term: "IP address", def: "The number that identifies a computer on a network, like 203.0.113.7.", where: "mon/1" },
    { term: "web server", def: "The program that listens for HTTP requests and answers them. Spring Boot comes with one built in (Tomcat).", where: "mon/1" },
    { term: "HTTP", def: "HyperText Transfer Protocol. The language clients and servers use for requests and responses.", where: "mon/2" },
    { term: "API", def: "Application Programming Interface. A way for programs to ask another program for data or actions. Web APIs answer with data, usually JSON.", where: "mon/2" },
    { term: "request", def: "What the client sends: a verb, a URL, headers and sometimes a body.", where: "mon/2" },
    { term: "response", def: "What the server sends back: a status code, headers and usually a body.", where: "mon/2" },
    { term: "resource", def: "A kind of thing an API manages, like recipes or users. Named with a plural noun in the URL.", where: "mon/4" },
    { term: "endpoint", def: "One address you can send requests to, like GET /api/recipes/{id}. The path and verb, without the base URL.", where: "mon/4" },
    { term: "collection", def: "The endpoint for all items of a resource, like /api/recipes. It returns a list.", where: "mon/4" },
    { term: "HTTP verb", def: "Also called the HTTP method. The action in a request: GET, POST, PUT, PATCH or DELETE.", where: "mon/5" },
    { term: "GET", def: "Reads data. Never changes anything. Usual success: 200.", where: "mon/5" },
    { term: "POST", def: "Creates something new, sent to the collection with the data in the body. Usual success: 201.", where: "mon/5" },
    { term: "PUT", def: "Replaces a whole item. Send every field. Usual success: 200.", where: "mon/9" },
    { term: "PATCH", def: "Changes part of an item. Send only the fields that change. Usual success: 200.", where: "mon/9" },
    { term: "DELETE", def: "Removes an item. Usual success: 204 with no body.", where: "mon/5" },
    { term: "CRUD", def: "Create, Read, Update, Delete: the four basic things you do with data.", where: "mon/5" },
    { term: "base URL", def: "The start of every URL for an API, saying which server, like http://localhost:8080.", where: "mon/6" },
    { term: "path", def: "The part of a URL after the base URL that names the resource, like /api/recipes.", where: "mon/6" },
    { term: "path parameter", def: "A value inside the path that picks one item, like the 4 in /api/recipes/4. Read in Spring with @PathVariable.", where: "mon/6" },
    { term: "query parameter", def: "An optional key=value pair after the ? in a URL, like ?name=soup. Several are joined with &. Read in Spring with @RequestParam.", where: "mon/6" },
    { term: "query string", def: "Everything after the ? in a URL: all the query parameters together.", where: "mon/6" },
    { term: "JSON", def: "JavaScript Object Notation. The text format APIs use for data: objects in { }, arrays in [ ], keys in double quotes.", where: "mon/7" },
    { term: "status code", def: "The three digit number at the start of a response that says how it went. 2xx worked, 4xx client mistake, 5xx server problem.", where: "mon/8" },
    { term: "200 OK", def: "The request worked and here's the data.", where: "mon/8" },
    { term: "201 Created", def: "A POST worked and made something new.", where: "mon/8" },
    { term: "204 No Content", def: "It worked and there's nothing to send back. Common for DELETE.", where: "mon/8" },
    { term: "400 Bad Request", def: "The request is wrong, like missing or invalid fields.", where: "mon/8" },
    { term: "404 Not Found", def: "The thing you asked for doesn't exist.", where: "mon/8" },
    { term: "500 Internal Server Error", def: "Something broke inside the server, like an exception nobody caught.", where: "mon/8" },
    { term: "REST", def: "A style for designing web APIs: nouns in URLs, HTTP verbs for actions, honest status codes, stateless requests.", where: "mon/10" },
    { term: "stateless", def: "Each request carries everything the server needs. The server doesn't remember earlier requests.", where: "mon/10" },
    { term: "Insomnia", def: "An app for sending HTTP requests by hand and reading the responses. Postman is a similar tool.", where: "mon/3" },
    { term: "Swagger UI", def: "A web page that lists an API's endpoints and lets you try each one with <b>Try it out</b> and <b>Execute</b>. In Spring Boot it comes from the springdoc dependency, at <code>/swagger-ui/index.html</code>.", where: "mon/3" },
    { term: "415 Unsupported Media Type", def: "The server can't read the body in the format the <code>Content-Type</code> header names, like plain text sent to an endpoint that only reads JSON.", where: "tue/3" },
    // Tuesday
    { term: "header", def: "A Name: value line of information about a request or response, like Content-Type: application/json.", where: "tue/3" },
    { term: "body", def: "The data part of a request or response, usually JSON. POST, PUT and PATCH send one.", where: "tue/3" },
    { term: "Content-Type", def: "The header that says what kind of body is attached, like application/json.", where: "tue/3" },
    { term: "DevTools", def: "The developer tools built into the browser. Open them with F12.", where: "tue/4" },
    { term: "Network tab", def: "The part of DevTools that lists every request the page makes, with headers, payload and response.", where: "tue/4" },
    { term: "Fetch/XHR", def: "The Network tab filter that shows only the API calls JavaScript makes.", where: "tue/4" },
    { term: "payload", def: "The body you sent with a request. The Network tab shows it in the Payload tab.", where: "tue/4" },
    { term: "MVC", def: "Model-View-Controller. A pattern that splits an app into data and rules (model), output (view) and request handling (controller).", where: "tue/6" },
    { term: "model", def: "In MVC, the data and the rules about it.", where: "tue/6" },
    { term: "view", def: "In MVC, what goes back to the user. In a REST API, the JSON.", where: "tue/6" },
    { term: "controller", def: "The class that receives HTTP requests, calls the service and picks the status code. Marked @RestController.", where: "tue/7" },
    { term: "service", def: "The class that holds business rules. It sits between the controller and the repository. Marked @Service.", where: "tue/7" },
    { term: "repository", def: "The class (or interface) that talks to the database. With Spring Data JPA, an interface that extends JpaRepository.", where: "tue/7" },
    { term: "layer", def: "One part of the app with one job: controller, service or repository. Each calls only the one below it.", where: "tue/7" },
    // Wednesday
    { term: "dependency", def: "An object your class needs to do its job. A Car depends on an Engine.", where: "wed/3" },
    { term: "dependency injection", def: "Giving a class its dependencies from outside, usually through the constructor, instead of letting it build them with new.", where: "wed/3" },
    { term: "Spring container", def: "Also called the application context. The part of Spring that creates beans, keeps them, and injects them where they're needed.", where: "wed/3" },
    { term: "bean", def: "An object that Spring created and manages.", where: "wed/4" },
    { term: "@Component", def: "Marks a class so Spring makes a bean of it.", where: "wed/4" },
    { term: "@Autowired", def: "Asks Spring to inject a matching bean. On a constructor, Spring passes in every argument.", where: "wed/4" },
    { term: "constructor injection", def: "Dependencies come in through the constructor. The style we use.", where: "wed/4" },
    { term: "field injection", def: "@Autowired on a field. Works, but you'll mostly see it in older code.", where: "wed/4" },
    { term: "@Service", def: "A @Component for service classes.", where: "wed/7" },
    { term: "@Repository", def: "A @Component for classes that talk to the database. Optional on a Spring Data JPA interface.", where: "wed/6" },
    { term: "@RestController", def: "Marks a class whose methods answer HTTP requests and return JSON.", where: "wed/8" },
    { term: "entity", def: "A Java class that maps to a database table. Each object is a row and each field is a column.", where: "wed/5" },
    { term: "JPA", def: "Jakarta Persistence API. The standard way to save Java objects to a relational database.", where: "wed/5" },
    { term: "@Entity", def: "Marks a class as a table.", where: "wed/5" },
    { term: "@Id", def: "Marks the primary key field of an entity.", where: "wed/5" },
    { term: "@GeneratedValue", def: "Lets the database pick the id. With GenerationType.IDENTITY, that's AUTO_INCREMENT in MySQL.", where: "wed/5" },
    { term: "JDBC", def: "Java Database Connectivity. Plain Java code that sends SQL and copies results into objects by hand.", where: "wed/6" },
    { term: "Spring Data JPA", def: "Writes repository classes for you from an interface, including queries built from method names.", where: "wed/6" },
    { term: "JpaRepository", def: "The interface your repository extends, like JpaRepository<Recipe, Long>. Gives you findAll, findById, save, deleteById and more.", where: "wed/6" },
    { term: "@RequestMapping", def: "On a controller class, the start of every path in it, like /api/recipes.", where: "wed/8" },
    { term: "@GetMapping", def: "Marks the method that answers GET requests. @PostMapping, @PutMapping, @PatchMapping and @DeleteMapping work the same way.", where: "wed/8" },
    { term: "@PathVariable", def: "Reads a path parameter, like the {id} in /api/recipes/{id}.", where: "wed/8" },
    { term: "@RequestParam", def: "Reads a query parameter, like name in ?name=soup.", where: "wed/8" },
    { term: "@RequestBody", def: "Turns the JSON body of a request into a Java object.", where: "wed/8" },
    // Advanced
    { term: "@Primary", def: "Marks the bean Spring should use when two beans of the same type could fit.", where: "adv/1" },
    { term: "@Qualifier", def: "Asks for one bean by name, like @Qualifier(\"electricEngine\"). Wins over @Primary.", where: "adv/1" },
    { term: "global exception handler", def: "One class, marked @RestControllerAdvice, that turns exceptions from any controller into proper error responses.", where: "adv/2" },
    { term: "@ExceptionHandler", def: "Marks a method that handles one kind of exception and returns a response.", where: "adv/2" }
  ];

  // Mine first, then what each later day added. Drop any repeat of a term already listed.
  mine.forEach(function (g) { g.def = g.def.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); });
  var seen = {};
  var all = mine.concat(SBW.glossary || []).filter(function (g) {
    var k = g.term.toLowerCase();
    if (seen[k]) return false;
    seen[k] = 1;
    return true;
  });
  all.sort(function (a, b) {
    var x = a.term.replace(/^[^a-z0-9]+/i, "").toLowerCase(), y = b.term.replace(/^[^a-z0-9]+/i, "").toLowerCase();
    return x < y ? -1 : x > y ? 1 : 0;
  });
  SBW.glossary = all;
})(window.SBW);
