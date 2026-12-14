/* content-tue.js: Tuesday. URL warm-up, request anatomy, the network tab, then MVC and the layers inside a Spring app. */
(function (SBW) {
  "use strict";
  SBW.days = SBW.days || [];

  var V = function (v) { return '<span class="verb verb--' + v + '">' + v + "</span>"; };

  SBW.days.push({
    id: "tue",
    short: "Tue",
    name: "Tuesday",
    title: "Inside a request, and inside an app",
    blurb: "Take requests apart line by line, watch real traffic in the browser, then meet MVC and the layers that handle a request inside a Spring Boot app.",
    topics: ["Request anatomy", "The Network tab", "MVC and the layers"],
    sections: [

      // 1 ---------------------------------------------------------------
      {
        id: "warmup",
        nav: "Warm-up: read the URL",
        title: "Warm-up: what is this request doing?",
        tag: "Warm-up",
        lead: "<p>For each request, decide what action is happening and why. Jot your thoughts, talk it over with a neighbor, then reveal the discussion points.</p>",
        review: "<ul><li>The <b>verb</b> says the action. The <b>path</b> says which resource.</li><li>A <b>path parameter</b> (like <code>/users/123</code>) picks one item.</li><li><b>Query parameters</b> (after <code>?</code>) filter or search. They're optional extras.</li><li>The data you're creating or changing belongs in the <b>body</b>, not the query string.</li></ul>",
        blocks: [
          {
            type: "reveal", id: "tue-wu", title: "Talk it through",
            items: [
              { q: V("GET") + " <code>/books</code><br>What is this request likely doing? What does <code>books</code> stand for?", a: "It reads the list of all books. <code>books</code> is the <b>resource</b>: the kind of thing this API manages. Expect a JSON array back with <span class=\"status status--2\">200</span>." },
              { q: V("POST") + " <code>/users</code><br>What does this usually do? What would be in the body?", a: "It creates a new user. The body carries the new user's data as JSON, something like <code>{ \"name\": \"Ana\", \"email\": \"ana@example.com\" }</code>. There's no id yet because the server picks it. Expect <span class=\"status status--2\">201 Created</span>." },
              { q: V("GET") + " <code>/movies?genre=comedy&amp;year=2021</code><br>How do <code>genre</code> and <code>year</code> change the request?", a: "They're query parameters that filter the list. The client still asks for movies, but only comedies from 2021. Leave them off and you'd get every movie." },
              { q: V("PUT") + " <code>/users/123</code><br>What's the 123 for? How is this different from PUT to <code>/users</code>?", a: "<code>123</code> is a path parameter that picks one user. PUT replaces that user with the body you send. PUT to <code>/users</code> would mean \"replace the whole collection\", which almost no API allows." },
              { q: V("GET") + " <code>/search?q=java+programming</code><br>What's <code>q</code> for? What would come back?", a: "<code>q</code> is short for query: the search words. The <code>+</code> stands for a space. Expect a list of results that match \"java programming\", even if that list is empty." }
            ]
          },
          {
            type: "mcq", id: "tue-wu-off", title: "What's off about this URL?",
            intro: "These two work, but each one puts something in the wrong place.",
            items: [
              {
                q: V("DELETE") + " <code>/orders/456/items?productId=789</code><br>The goal is to remove product 789 from order 456. What would be cleaner?",
                options: [V("DELETE") + " <code>/orders/456/items/789</code>", V("GET") + " <code>/orders/456/deleteItem?productId=789</code>", "It's already perfect"],
                answer: 0,
                explain: "The item you're deleting is one specific thing, so its id belongs in the path, right after the collection it lives in. Query parameters are for optional filters.",
                wrong: { 1: "That hides the action in the URL and uses GET to delete. Both break REST habits.", 2: "It works, but the item id is the thing being acted on. That belongs in the path." }
              },
              {
                q: V("PATCH") + " <code>/blogs/42?published=true</code><br>The goal is to publish blog 42. What would be cleaner?",
                options: [V("PATCH") + " <code>/blogs/42</code> with body <code>{ \"published\": true }</code>", V("POST") + " <code>/blogs?published=true</code>", V("GET") + " <code>/blogs/42/publish</code>"],
                answer: 0,
                explain: "The change you're making is data, so it goes in the body. The path still picks which blog.",
                wrong: { 1: "POST to the collection would create a new blog.", 2: "GET should only read. Publishing changes data." }
              }
            ]
          }
        ]
      },

      // 2 ---------------------------------------------------------------
      {
        id: "practice",
        nav: "Practice: build requests",
        title: "Build requests for a new API",
        lead: "<p>Same skills, new API. This one manages a library's <b>books</b> at <code>/api/books</code>, and each book can have <b>reviews</b>.</p>",
        review: "<ul><li>Collection: <code>/api/books</code>. One item: <code>/api/books/{id}</code>.</li><li>Things that belong to a book nest under it: <code>/api/books/{id}/reviews</code>.</li><li>Create with POST to the collection. Change or remove one item with PUT, PATCH or DELETE on its own URL.</li></ul>",
        blocks: [
          {
            type: "buildReq", id: "tue-build",
            items: [
              { task: "List every book.", verb: "GET", path: ["/api/books"] },
              { task: "Show book 8.", verb: "GET", path: ["/api/books/8"] },
              { task: "Add a new book.", verb: "POST", path: ["/api/books"], note: "The book's data goes in the body." },
              { task: "Find books by the author Octavia Butler.", verb: "GET", path: ["/api/books?author=Octavia Butler", "/api/books?author=Octavia+Butler", "/api/books?author=Octavia%20Butler"], note: "A filter on the list goes in the query string.", hint: "Filter the collection with a query parameter called author." },
              { task: "Mark book 8 as checked out (change one field).", verb: "PATCH", path: ["/api/books/8"], note: "Body: <code>{ \"checkedOut\": true }</code>." },
              { task: "List the reviews for book 8.", verb: "GET", path: ["/api/books/8/reviews"], note: "Reviews belong to a book, so they nest under it." },
              { task: "Remove book 3 from the library.", verb: "DELETE", path: ["/api/books/3"] }
            ]
          }
        ]
      },

      // 3 ---------------------------------------------------------------
      {
        id: "anatomy",
        nav: "Request anatomy",
        title: "Anatomy of a request and a response",
        lead: "<p>Under the hood, a request is just lines of text sent to the server, and so is the response. Each one has the same four parts:</p><ol><li>A <b>first line</b>: the verb and URL (request), or the status code (response).</li><li><b>Headers</b>: extra information, one <code>Name: value</code> per line.</li><li>A <b>blank line</b> that says \"headers are done\".</li><li>The <b>body</b>: the data, if there is any.</li></ol>",
        review: "<ul><li><b>Request line</b> (required): verb, path, HTTP version.</li><li><b>Headers</b>: information about the message. <code>Host</code> is required. <code>Content-Type</code> is needed whenever you send a body.</li><li><b>Blank line</b>: marks the end of the headers.</li><li><b>Body</b> (optional): the JSON data. POST, PUT and PATCH carry one. GET and DELETE usually don't.</li><li>A response has the same shape, but its first line is the <b>status line</b>.</li></ul>",
        blocks: [
          {
            type: "anatomy", id: "tue-anat-req", title: "Click each line of the request",
            examples: [
              {
                label: "A POST",
                lines: [
                  ["POST /api/recipes HTTP/1.1", "start"],
                  ["Host: localhost:8080", "headers"],
                  ["Content-Type: application/json", "headers"],
                  ["Accept: application/json", "headers"],
                  ["", "blank"],
                  ["{", "body"],
                  ["  \"name\": \"Grilled Cheese\",", "body"],
                  ["  \"ingredients\": \"bread, cheese, butter\",", "body"],
                  ["  \"instructions\": \"Butter the bread and grill it.\"", "body"],
                  ["}", "body"]
                ]
              },
              {
                label: "A GET",
                lines: [
                  ["GET /api/recipes?name=soup HTTP/1.1", "start"],
                  ["Host: localhost:8080", "headers"],
                  ["Accept: application/json", "headers"],
                  ["User-Agent: insomnia/10.0", "headers"],
                  ["", "blank"]
                ]
              }
            ],
            parts: {
              start: { name: "Request line", req: "Required", desc: "<p>The verb, the path (with any query string) and the HTTP version. This line alone tells the server what you want.</p>" },
              headers: { name: "Headers", req: "Some required", desc: "<p>Information <i>about</i> the request, one per line. <code>Host</code> says which server. <code>Content-Type</code> says what kind of body you're sending, so it's needed when there is a body. <code>Accept</code> says what you'd like back. Later you'll see <code>Authorization</code> here, which carries a login token.</p>" },
              blank: { name: "Blank line", req: "Required", desc: "<p>An empty line that says \"the headers are over\". Everything after it is the body.</p>" },
              body: { name: "Body", req: "Optional", desc: "<p>The data you're sending, here a JSON recipe. POST, PUT and PATCH carry a body. GET and DELETE usually have none, like the GET example.</p>" }
            }
          },
          {
            type: "anatomy", id: "tue-anat-res", title: "Now the response",
            examples: [
              {
                label: "A 201 response",
                lines: [
                  ["HTTP/1.1 201 Created", "status"],
                  ["Content-Type: application/json", "headers"],
                  ["Location: /api/recipes/19", "headers"],
                  ["Date: Tue, 16 Dec 2026 14:02:11 GMT", "headers"],
                  ["", "blank"],
                  ["{", "body"],
                  ["  \"id\": 19,", "body"],
                  ["  \"name\": \"Grilled Cheese\",", "body"],
                  ["  \"ingredients\": \"bread, cheese, butter\",", "body"],
                  ["  \"instructions\": \"Butter the bread and grill it.\"", "body"],
                  ["}", "body"]
                ]
              }
            ],
            parts: {
              status: { name: "Status line", req: "Required", desc: "<p>The HTTP version, the status code and a short reason. <span class=\"status status--2\">201 Created</span> means the POST worked and made something new.</p>" },
              headers: { name: "Headers", req: "Optional", desc: "<p>Information about the response. <code>Content-Type</code> tells the client the body is JSON. <code>Location</code> points to the new recipe's address.</p>" },
              blank: { name: "Blank line", req: "Required", desc: "<p>Ends the headers.</p>" },
              body: { name: "Body", req: "Optional", desc: "<p>The saved recipe, now with the id the database picked. A <span class=\"status status--2\">204</span> response has no body at all.</p>" }
            }
          },
          {
            type: "match", id: "tue-body-match", title: "Does it usually send a body?",
            codeChips: true,
            chips: [["GET /api/recipes", "no"], ["POST /api/recipes", "yes"], ["PUT /api/recipes/2", "yes"], ["PATCH /api/recipes/2", "yes"], ["DELETE /api/recipes/3", "no"]],
            targets: [{ id: "yes", label: "Sends a JSON body" }, { id: "no", label: "No body" }],
            explain: "If you're sending new data, it rides in the body. Reading and deleting only need the URL."
          },
          {
            type: "mcq", id: "tue-anat-q", title: "Quick check",
            items: [
              { q: "Where does the JSON for a new recipe go?", options: ["In the URL", "In a header", "In the body"], answer: 2, explain: "Data goes in the body. Headers describe the message." },
              { q: "You send a POST with a JSON body but forget <code>Content-Type: application/json</code>. What might happen?", options: ["Nothing, it's optional", "The server may not understand the body and answer 415 or 400", "The server sends back HTML"], answer: 1, explain: "Without it, Spring doesn't know the body is JSON. Insomnia adds it for you when you pick JSON as the body type." },
              { q: "What do headers do?", options: ["Hold the main data", "Describe the message, like content type and login info", "Pick the server's IP address"], answer: 1, explain: "Headers are information about the request or response, not the data itself." }
            ]
          },
          {
            type: "tryIt", id: "tue-anat-try", title: "Find the parts in Insomnia", intro: "Start the recipe API from Monday. After you send each request, open Insomnia's <b>Timeline</b> tab: it shows the whole request and response, headers and all.",
            items: [
              { verb: "GET", path: "/api/recipes/1", task: "Send it, then look at the response headers in the Timeline.",
                fields: [{ label: "Response <code>Content-Type</code>", accept: ["application/json"], answer: "application/json", wide: true }],
                explain: "That header tells the client the body is JSON." },
              { verb: "POST", path: "/api/recipes", task: "Send this body as <b>JSON</b>. Then look at the request lines in the Timeline.",
                body: "{\n  \"name\": \"Toast\",\n  \"ingredients\": \"bread, butter\",\n  \"instructions\": \"Toast the bread and butter it.\"\n}",
                fields: [{ label: "Request <code>Content-Type</code>", accept: ["application/json"], answer: "application/json", wide: true }, { label: "Status code", accept: ["201", "201 created"], answer: "201" }],
                explain: "You never typed that header. Insomnia added it because you picked JSON as the body type." },
              { verb: "POST", path: "/api/recipes", task: "Send the same body again, but change the body type to <b>Plain text</b>.",
                body: "{\n  \"name\": \"Toast\",\n  \"ingredients\": \"bread, butter\",\n  \"instructions\": \"Toast the bread and butter it.\"\n}",
                predict: { q: "Same JSON, different <code>Content-Type</code>. What happens?", options: ["201, same as before", "An error status", "The server sends back HTML"], answer: 1 },
                fields: [{ label: "Status code", accept: ["415", "415 unsupported media type"], answer: "415" }],
                explain: "415 means <i>Unsupported Media Type</i>. The words were fine, but the header said plain text, and this endpoint only reads JSON. Headers matter." }
            ]
          }
        ]
      },

      // 4 ---------------------------------------------------------------
      {
        id: "network",
        nav: "The Network tab",
        title: "Watch real traffic: the Network tab",
        lead: "<p>Your browser sends requests all the time, and it lets you watch. Open <b>DevTools</b> with <kbd>F12</kbd> (or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd> on Windows, <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd> on a Mac), then click the <b>Network</b> tab and reload the page.</p>",
        review: "<ul><li>Open DevTools with F12, then the <b>Network</b> tab.</li><li>Every row is one request: the page, its CSS, its scripts, its images and its API calls.</li><li>The <b>Fetch/XHR</b> filter shows only the API calls.</li><li>Click a row to see its <b>Headers</b>, <b>Payload</b> (the body you sent) and <b>Response</b>.</li><li>Red rows failed, often with a 4xx or 5xx status.</li></ul>",
        blocks: [
          {
            type: "tryIt", id: "tue-net-try", title: "Watch the recipe page talk to the API", kind: "Try it in the browser", dataNote: false,
            intro: "The recipe front end from Monday is a web page that calls the recipe API. Open its Network tab and watch it work.",
            items: [
              { task: "Load the page and find its API call.",
                steps: "<ol><li>Start the recipe API in IntelliJ.</li><li>Open the recipe front end's <code>index.html</code> in Chrome.</li><li>Press <kbd>F12</kbd>, click <b>Network</b>, then the <b>Fetch/XHR</b> filter.</li><li>Reload the page and click the row that appears.</li></ol>",
                fields: [{ label: "The path it asked for", accept: ["/api/recipes", "api/recipes", "GET /api/recipes", "http://localhost:8080/api/recipes", "localhost:8080/api/recipes"], answer: "/api/recipes", wide: true }, { label: "Status", accept: ["200", "200 ok"], answer: "200" }],
                explain: "The page is just a client, like Insomnia. It sends the same GET you sent by hand on Monday." },
              { task: "Type <code>soup</code> in the page's search box and watch a new row appear.",
                predict: { q: "What will the new request look like?", options: ["/api/recipes/soup", "/api/recipes?name=soup", "/api/search?q=soup"], answer: 1 },
                fields: [{ label: "Query parameter", accept: ["name=soup", "?name=soup"], answer: "name=soup" }, { label: "Recipes in the Response tab", accept: ["3"], answer: "3" }],
                explain: "The search box turns into a query parameter. You may see a row for each pause while typing: look at the last one." },
              { task: "Click that row and open its <b>Headers</b> tab.",
                fields: [{ label: "Request Method", accept: ["GET"], answer: "GET" }, { label: "Response <code>Content-Type</code>", accept: ["application/json"], answer: "application/json", wide: true }] },
              { task: "Stop the API in IntelliJ, then search for something else.",
                predict: { q: "What will the new row show?", options: ["200 with no recipes", "404", "A failed request with no status code"], answer: 2 },
                fields: [{ label: "What the Status column says", accept: ["re:fail|refused"], answer: "(failed)", wide: true }],
                explain: "Nobody answered, so there's no status code at all. The page says it could not reach the API. Start the API again before you move on." }
            ]
          },
          {
            type: "mcq", id: "tue-net-q", title: "Read the Network tab",
            items: [
              { q: "You want to see only the calls a page makes to an API. Which filter?", options: ["Doc", "Fetch/XHR", "Img"], answer: 1, explain: "Fetch/XHR is where JavaScript's API calls show up." },
              { q: "Which tab shows the JSON the server sent back?", options: ["Headers", "Payload", "Response"], answer: 2, explain: "Response shows the body that came back. Payload shows what you sent." },
              { q: "One row shows <span class=\"status status--4\">404</span> for <code>favicon.ico</code>. Should you panic?", options: ["Yes, the site is broken", "No, the browser asked for a little tab icon the site doesn't have"], answer: 1, explain: "Browsers ask for a favicon on their own. A 404 there is harmless." }
            ]
          },
          {
            type: "panel", kind: "group", title: "Try it on a real site",
            html: "<ol><li>Open a site you use, like a weather or shopping site, and open the Network tab.</li><li>Reload, then click <b>Fetch/XHR</b>.</li><li>Do something on the page, like a search, and watch new rows appear.</li><li>Click one and find: the verb, the URL, the status code and the response body.</li></ol>"
          }
        ]
      },

      // 5 ---------------------------------------------------------------
      {
        id: "mvc-research",
        nav: "Group research: MVC",
        title: "Research MVC with your group",
        tag: "Group activity",
        lead: "<p>Before we look at how Spring does it, find out what other developers say about the <b>Model-View-Controller</b> pattern (MVC). Search for it, or use any resource you like. It won't be hard to find.</p>",
        review: "<p>MVC splits an app into three jobs: the <b>Model</b> holds the data and rules, the <b>View</b> shows it, and the <b>Controller</b> takes requests and decides what to do. Your group's answers to the five questions are the review for this part.</p>",
        blocks: [
          {
            type: "panel", kind: "group", title: "Answer as a group",
            html: "<ol><li>Define MVC in your own words.</li><li>What is the Model responsible for? The View? The Controller?</li><li>How do the Model, View and Controller interact?</li><li>Name some MVC frameworks. They don't have to be Java.</li><li>Why do you think developers use MVC?</li></ol>" +
              "<p>Places to start:</p><ul>" +
              '<li><a href="https://www.educative.io/blog/mvc-tutorial" target="_blank" rel="noopener">educative.io: MVC tutorial</a></li>' +
              '<li><a href="https://www.guru99.com/mvc-tutorial.html" target="_blank" rel="noopener">guru99: MVC tutorial</a></li>' +
              '<li><a href="https://www.tutorialspoint.com/mvc_framework/mvc_framework_introduction.html" target="_blank" rel="noopener">tutorialspoint: MVC introduction</a></li></ul>'
          },
          {
            type: "reveal", id: "tue-mvc-notes", title: "Your group's notes",
            items: [
              { q: "1. MVC in your own words", a: "One way to say it: MVC splits an app into three parts so each part has one job. The model handles data, the view shows it, and the controller connects the two." },
              { q: "2. What each part is responsible for", a: "<b>Model</b>: the data and the rules about it (a Recipe, and how it gets saved). <b>View</b>: what the user sees (a web page, or in an API, the JSON). <b>Controller</b>: receives the request, asks the model for what it needs, and picks the view to send back." },
              { q: "3. How they interact", a: "The user acts, the controller receives it, the controller asks the model to get or change data, and the result is handed to the view, which goes back to the user. The view and the model don't talk to each other directly." },
              { q: "4. Some frameworks", a: "Spring MVC (Java), ASP.NET MVC (C#), Ruby on Rails (Ruby), Django (Python, which calls it MTV), Laravel (PHP), Express apps often follow the idea too (JavaScript)." },
              { q: "5. Why developers use it", a: "Each part can change without breaking the others, teams can work on different parts at once, code is easier to find, and parts are easier to test on their own." }
            ]
          }
        ]
      },

      // 6 ---------------------------------------------------------------
      {
        id: "mvc",
        nav: "MVC",
        title: "Model, View, Controller",
        lead: '<div class="families" style="grid-template-columns:repeat(3,1fr)">' +
          '<div class="family family--2"><b>Model</b><p>The data and its rules. In our app: a <code>Recipe</code> and the code that saves and loads it.</p></div>' +
          '<div class="family family--3"><b>View</b><p>What goes back to the user. For a website it\'s a page. For our API it\'s the <b>JSON</b>.</p></div>' +
          '<div class="family family--4"><b>Controller</b><p>Receives each request, asks the model for what it needs, and sends back the view.</p></div></div>',
        review: "<ul><li><b>Model</b>: the data and the rules about it.</li><li><b>View</b>: what the user gets back. In a REST API, the JSON.</li><li><b>Controller</b>: the traffic cop. Takes the request, calls the model, returns the response.</li><li>The view and the model never talk directly. The controller sits in the middle.</li><li>In Spring, a class marked <code>@RestController</code> is a controller.</li></ul>",
        blocks: [
          { type: "anim", name: "mvcFlow", title: "Watch MVC handle one request" },
          {
            type: "match", id: "tue-mvc-match", title: "Which part does this?",
            chips: [["Has the fields id, name, ingredients", "model"], ["Checks that a recipe name isn't blank", "model"], ["The JSON list a user gets back", "view"], ["A web page that shows the recipes", "view"], ["Receives GET /api/recipes", "controller"], ["Decides to answer 404 when nothing is found", "controller"]],
            targets: [{ id: "model", label: "Model" }, { id: "view", label: "View" }, { id: "controller", label: "Controller" }],
            explain: "Data and rules live in the model, the output is the view, and the controller connects them."
          },
          {
            type: "mcq", id: "tue-mvc-q", title: "Quick check",
            items: [
              { q: "In a REST API with no web pages, what plays the part of the view?", options: ["There is no view", "The JSON response", "The database"], answer: 1, explain: "The JSON is what the user (or the front end) sees." },
              { q: "Who talks to the model?", options: ["The view", "The controller", "The browser"], answer: 1, explain: "The controller asks the model for data. The view only shows the result." }
            ]
          }
        ]
      },

      // 7 ---------------------------------------------------------------
      {
        id: "layers",
        nav: "Controller, service, repository",
        title: "The layers inside a Spring app",
        lead: "<p>Real Spring apps split the model's work further. A request travels down through three layers and back up:</p>" +
          '<table class="tbl"><tbody>' +
          "<tr><td><b>Controller</b></td><td>Speaks HTTP. Reads the URL and body, calls the service, picks the status code.</td></tr>" +
          "<tr><td><b>Service</b></td><td>The business rules. \"A recipe name must be unique.\" \"Can't delete an order that already shipped.\"</td></tr>" +
          "<tr><td><b>Repository</b></td><td>Talks to the database. Saves, finds and deletes rows. Nothing else.</td></tr>" +
          "</tbody></table>",
        review: "<ul><li><b>Controller</b>: HTTP in, HTTP out. No SQL, no business rules.</li><li><b>Service</b>: the rules and decisions.</li><li><b>Repository</b>: database access only.</li><li>Each layer only calls the one below it: controller to service, service to repository.</li><li>Splitting them means you can change the database, or the HTTP side, without rewriting everything.</li></ul>",
        blocks: [
          { type: "anim", name: "layersFlow", title: "Follow GET /api/recipes/5 down and back" },
          {
            type: "match", id: "tue-layers-match", title: "Which layer should own this code?",
            chips: [["@GetMapping(\"/{id}\")", "controller"], ["Return 201 Created after a save", "controller"], ["Refuse a recipe whose name already exists", "service"], ["Apply a 10% discount on orders over $100", "service"], ["Find recipes where the name contains \"soup\"", "repository"], ["Delete a row by id", "repository"]],
            targets: [{ id: "controller", label: "Controller", sub: "HTTP" }, { id: "service", label: "Service", sub: "rules" }, { id: "repository", label: "Repository", sub: "database" }],
            explain: "If it's about HTTP, it's the controller. If it's a rule of the business, it's the service. If it touches the database, it's the repository."
          },
          {
            type: "mcq", id: "tue-layers-q", title: "Services vs repositories",
            items: [
              { q: "Why not put the database code right in the controller?", options: ["It won't compile", "The controller would mix HTTP, rules and SQL, so every change touches everything", "Controllers can't use databases"], answer: 1, explain: "It would work, but it gets messy fast. Each layer having one job keeps changes small." },
              { q: "A rule says a recipe needs at least two ingredients. Where does it go?", options: ["Controller", "Service", "Repository"], answer: 1, explain: "It's a business rule, so the service." },
              { q: "Can the controller call the repository directly?", options: ["It can, but in our apps it always goes through the service", "No, Java forbids it"], answer: 0, explain: "Nothing stops it, but going through the service keeps the rules in one place." }
            ]
          },
          { type: "tip", html: "Tomorrow you'll see how Spring connects these layers for you, so the controller gets a service and the service gets a repository without you writing <code>new</code>." }
        ]
      }
    ]
  });
})(window.SBW);
