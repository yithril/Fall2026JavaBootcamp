/* content-mon.js: Monday. How the web works, HTTP verbs, URLs, JSON, status codes, REST, and the public API assignment. */
(function (SBW) {
  "use strict";
  SBW.days = SBW.days || [];

  var V = function (v) { return '<span class="verb verb--' + v + '">' + v + "</span>"; };

  SBW.days.push({
    id: "mon",
    short: "Mon",
    name: "Monday",
    title: "How the web talks: HTTP and APIs",
    blurb: "What happens when you visit a website, how programs ask each other for data, and how to read every part of a request and a response.",
    topics: ["How the web works", "HTTP verbs and status codes", "The recipe API in Insomnia"],
    sections: [

      // 1 ---------------------------------------------------------------
      {
        id: "internet",
        nav: "How the web works",
        title: "How the internet works",
        lead: "<p>Every time you open a website, two computers have a short conversation. Your computer (the <b>client</b>) asks for something, and another computer (the <b>server</b>) answers. Before it can ask, your computer has to find the server, and that's the job of <b>DNS</b>.</p>",
        review: "<ul><li>The <b>client</b> asks. In class that's usually your browser or Insomnia.</li><li>The <b>server</b> answers. It's a program running on some computer, waiting for requests.</li><li><b>DNS</b> is the internet's phone book. It turns a name like <code>recipes.dev</code> into an IP address like <code>203.0.113.7</code>.</li><li>A <b>web server</b> is the program that listens for requests and sends back responses. Spring Boot gives you one built in.</li><li>Every trip is one <b>request</b> and one <b>response</b>.</li></ul>",
        blocks: [
          { type: "anim", name: "roundTrip", title: "Watch one round trip", intro: "Press Play to watch the whole trip, or Step to go one move at a time." },
          { type: "tip", kind: "key", html: "The client always starts the conversation. A server never sends you something you didn't ask for. It waits, then answers." },
          {
            type: "mcq", id: "mon-net-q", title: "Quick check",
            items: [
              { q: "What does DNS do?", options: ["Stores the website's pictures", "Turns a name like <code>recipes.dev</code> into an IP address", "Encrypts your password", "Draws the page on your screen"], answer: 1, explain: "DNS is the phone book. Your computer knows the name, DNS gives back the number." },
              { q: "In our trip, which one is the <b>client</b>?", options: ["The DNS server", "The web server", "Your browser"], answer: 2, explain: "The client is whoever sends the request. Later today Insomnia will be your client too." },
              { q: "Which one comes first?", options: ["The server sends the page", "The browser asks DNS where the server is", "The browser draws the page"], answer: 1, explain: "Your computer needs the address before it can send anything." }
            ]
          },
          {
            type: "match", id: "mon-net-match", title: "Who does what?", intro: "Drag each job to the part that does it. You can also click a chip, then click a box.",
            chips: [["Sends the request", "client"], ["Shows you the result", "client"], ["Looks up the IP address", "dns"], ["Listens for requests", "server"], ["Sends back the response", "server"]],
            targets: [{ id: "client", label: "Client (browser)" }, { id: "dns", label: "DNS" }, { id: "server", label: "Web server" }],
            explain: "That's the whole cast. Today you'll spend most of your time on the request and the response in the middle."
          }
        ]
      },

      // 2 ---------------------------------------------------------------
      {
        id: "reqres",
        nav: "Request and response",
        title: "Requests, responses and APIs",
        lead: "<p>A web page is made for people. An <b>API</b> (Application Programming Interface) is made for programs. You send it a request and it answers with plain data, usually <b>JSON</b>, instead of a finished page.</p><p>Both use the same language, <b>HTTP</b>. A request says <i>what you want</i>. A response says <i>how it went</i> and hands back the data.</p>",
        review: "<ul><li>An <b>API</b> answers programs with data instead of a page for people.</li><li>A <b>request</b> has a verb (like GET), a URL, and sometimes a body.</li><li>A <b>response</b> has a status code (like 200) and usually a body.</li><li>Our APIs talk in <b>JSON</b>.</li></ul>",
        blocks: [
          {
            type: "html", html:
              '<div class="compare"><div><h4>A request</h4><pre class="json-view">GET /api/recipes/2 HTTP/1.1\nHost: localhost:8080\nAccept: application/json</pre><p>"Please send me recipe number 2."</p></div>' +
              '<div><h4>A response</h4><pre class="json-view">HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  "id": 2,\n  "name": "Chicken Noodle Soup",\n  "ingredients": "chicken, noodles, carrots, celery"\n}</pre><p>"Here it is, and it went fine."</p></div></div>'
          },
          { type: "tip", html: "On Tuesday you'll take these apart line by line. For today, spot the three big pieces: the <b>verb</b> and <b>URL</b> in the request, and the <b>status code</b> and <b>body</b> in the response." },
          {
            type: "mcq", id: "mon-rr-q", title: "Quick check",
            items: [
              { q: "What's the main difference between a website and an API?", options: ["An API is always faster", "An API answers with data for programs, a website answers with pages for people", "Websites use HTTP and APIs don't"], answer: 1, explain: "They both use HTTP. The difference is who the answer is for." },
              { q: "In the response above, what tells you the request worked?", options: ["<code>Content-Type</code>", "<code>200 OK</code>", "The word <code>id</code>"], answer: 1, explain: "The status code is the server's quick answer to \"how did it go?\"" }
            ]
          }
        ]
      },

      // 3 ---------------------------------------------------------------
      {
        id: "setup",
        nav: "Start the recipe API",
        title: "Start the recipe API and open Insomnia",
        lead: "<p>From here on you send real requests to a real API running on your own computer. This page tells you what to send. <b>Insomnia</b> (or Swagger) is where you send it.</p>",
        review: "<ul><li>Run <code>SpringDemoApplication</code> in IntelliJ and wait for <i>Started SpringDemoApplication</i>.</li><li>Every request starts with the base URL <code>http://localhost:8080</code>, unless the console shows a different port.</li><li>In Insomnia: pick the verb, paste the URL, and for POST, PUT and PATCH choose a JSON body.</li><li>Swagger lives at <code>/swagger-ui/index.html</code>: click an endpoint, then <b>Try it out</b>, then <b>Execute</b>.</li><li>Predict first, then send, then compare.</li></ul>",
        blocks: [
          {
            type: "panel", kind: "activity", title: "Get set up",
            html: "<ol><li>Open the recipe API project in <b>IntelliJ</b>.</li><li>Run <code>SpringDemoApplication</code> with the green play button.</li><li>Wait until the console says <code>Started SpringDemoApplication</code>. The line above it says which port Tomcat started on.</li><li>Open <b>Insomnia</b> and make a new request. Or open Swagger in your browser at <code>http://localhost:8080/swagger-ui/index.html</code>.</li></ol>"
          },
          {
            type: "html", html:
              '<table class="tbl"><thead><tr><th>In Insomnia</th><th>What to put there</th></tr></thead><tbody>' +
              "<tr><td>Method</td><td>The verb: GET, POST, PUT, PATCH or DELETE</td></tr>" +
              "<tr><td>URL</td><td><code>http://localhost:8080/api/recipes</code>, plus <code>/id</code> or <code>?filters</code> when you need them</td></tr>" +
              "<tr><td>Body</td><td>Choose <b>JSON</b> and paste the body. Only for POST, PUT and PATCH.</td></tr>" +
              "<tr><td>Response</td><td>The status code is at the top. The JSON body is under <b>Preview</b>.</td></tr>" +
              "</tbody></table>"
          },
          { type: "tip", kind: "warn", label: "Different port?", html: "Every URL on these pages starts with <code>http://localhost:8080</code>. If your console says Tomcat started on another port, like 8081, use that number instead." },
          { type: "tip", label: "Fresh start", html: "The app loads 18 sample recipes the first time it runs. If your list looks empty or wrong, stop the app, delete <code>database-name.db</code> in the project folder, and start it again." },
          {
            type: "tryIt", id: "mon-first", title: "Your first request", intro: "For every request: make a prediction, send it in Insomnia or Swagger, then type what came back and press Check.",
            items: [
              {
                verb: "GET", path: "/api/recipes",
                predict: { q: "What shape comes back?", options: ["One recipe object", "An array of recipes", "An HTML page"], answer: 1 },
                fields: [{ label: "Status code", accept: ["200", "200 ok"], answer: "200" }, { label: "How many recipes?", accept: ["18"], answer: "18" }],
                explain: "You asked for the whole collection, so you get a JSON array: <code>[ {...}, {...} ]</code>."
              }
            ]
          }
        ]
      },

      // 4 ---------------------------------------------------------------
      {
        id: "endpoints",
        nav: "Resources and endpoints",
        title: "Resources and endpoints",
        lead: "<p>A <b>resource</b> is a kind of thing the API knows about. In the recipe API the resource is <i>recipes</i>. An <b>endpoint</b> is one address you can send requests to, like <code>/api/recipes</code>.</p><p>Most resources have two kinds of endpoint: one for the <b>whole collection</b>, and one for a <b>single item</b> picked by its id.</p>",
        review: "<ul><li>A <b>resource</b> is a kind of thing: recipes, users, dogs.</li><li><code>/api/recipes</code> is the <b>collection</b> (all recipes).</li><li><code>/api/recipes/4</code> is <b>one item</b> (recipe 4).</li><li>Resource names are plural nouns. The verb goes in the request, never in the URL.</li><li>Asking for an id that doesn't exist gives <span class=\"status status--4\">404</span>.</li></ul>",
        blocks: [
          {
            type: "tryIt", id: "mon-ep-try", title: "One item by its id", intro: "Predict, send it in Insomnia, then fill in what came back.",
            items: [
              { verb: "GET", path: "/api/recipes/1", predict: { q: "What comes back?", options: ["An array", "One recipe object", "Nothing"], answer: 1 },
                fields: [{ label: "Status code", accept: ["200", "200 ok"], answer: "200" }, { label: "Recipe name", accept: ["Tomato Soup"], answer: "Tomato Soup", wide: true }],
                explain: "A number at the end of the path picks one item, so you get one object." },
              { verb: "GET", path: "/api/recipes/999", predict: { q: "There are 18 recipes. What status?", options: ["200", "400", "404", "500"], answer: 2 },
                fields: [{ label: "Status code", accept: ["404", "404 not found"], answer: "404" }],
                explain: "Recipe 999 doesn't exist, so the API says it couldn't find it. The body is empty." },
              { verb: "GET", path: "/api/recipes/abc", predict: { q: "The id should be a number. What status?", options: ["200", "400", "404", "500"], answer: 1 },
                fields: [{ label: "Status code", accept: ["400", "400 bad request"], answer: "400" }],
                explain: "<code>abc</code> can't be turned into a number, so the request itself is wrong: <code>Invalid value for parameter 'id'</code>." }
            ]
          },
          {
            type: "match", id: "mon-ep-match", title: "Collection or one item?", codeChips: true,
            chips: [["/api/recipes", "all"], ["/api/recipes?name=soup", "all"], ["/api/recipes/7", "one"], ["/api/dogs/17", "one"], ["/api/users", "all"], ["/api/orders/456", "one"]],
            targets: [{ id: "all", label: "A list (collection)", sub: "you get back an array" }, { id: "one", label: "One item", sub: "you get back one object" }],
            explain: "A number at the end of the path picks one item. A query string like <code>?name=soup</code> still gives you a list, just a shorter one."
          },
          {
            type: "mcq", id: "mon-ep-q", title: "Name it well",
            items: [
              { q: "Which endpoint follows the usual naming style?", options: ["<code>/api/getRecipes</code>", "<code>/api/recipes</code>", "<code>/api/recipe-list-all</code>"], answer: 1, explain: "Plural noun, no verb. The verb comes from the request itself (GET)." }
            ]
          }
        ]
      },

      // 4 ---------------------------------------------------------------
      {
        id: "verbs",
        nav: "HTTP verbs",
        title: "The HTTP verbs",
        lead: "<p>The URL says <i>which</i> thing. The <b>verb</b> (also called the <b>method</b>) says <i>what to do</i> with it. You already know these actions from SQL.</p>" +
          '<table class="tbl"><thead><tr><th>Verb</th><th>What it does</th><th>Like SQL</th><th>Usual success</th></tr></thead><tbody>' +
          "<tr><td>" + V("GET") + "</td><td>Read data</td><td><code>SELECT</code></td><td><span class=\"status status--2\">200</span></td></tr>" +
          "<tr><td>" + V("POST") + "</td><td>Create something new</td><td><code>INSERT</code></td><td><span class=\"status status--2\">201</span></td></tr>" +
          "<tr><td>" + V("PUT") + "</td><td>Replace a whole item</td><td><code>UPDATE</code> every column</td><td><span class=\"status status--2\">200</span></td></tr>" +
          "<tr><td>" + V("PATCH") + "</td><td>Change part of an item</td><td><code>UPDATE</code> some columns</td><td><span class=\"status status--2\">200</span></td></tr>" +
          "<tr><td>" + V("DELETE") + "</td><td>Remove an item</td><td><code>DELETE</code></td><td><span class=\"status status--2\">204</span></td></tr>" +
          "</tbody></table>",
        review: "<ul><li><b>GET</b> reads. <b>POST</b> creates. <b>PUT</b> replaces. <b>PATCH</b> changes part. <b>DELETE</b> removes.</li><li>Together they cover CRUD: Create, Read, Update, Delete.</li><li>POST goes to the collection (<code>/api/recipes</code>). PUT, PATCH and DELETE go to one item (<code>/api/recipes/2</code>).</li><li>POST and PUT/PATCH send a JSON <b>body</b>. GET and DELETE usually don't.</li></ul>",
        blocks: [
          {
            type: "match", id: "mon-verb-match", title: "Which verb?",
            chips: [["Show all recipes", "GET"], ["Search recipes by name", "GET"], ["Add a new recipe", "POST"], ["Replace recipe 2 with a new version", "PUT"], ["Fix just the name of recipe 2", "PATCH"], ["Remove recipe 3", "DELETE"]],
            targets: [{ id: "GET", label: V("GET") }, { id: "POST", label: V("POST") }, { id: "PUT", label: V("PUT") }, { id: "PATCH", label: V("PATCH") }, { id: "DELETE", label: V("DELETE") }],
            explain: "Searching is still reading, so it's a GET."
          },
          {
            type: "buildReq", id: "mon-build", title: "Build the request", intro: "Pick the verb and type the path for the recipe API. You'll send these for real in the next few parts.",
            items: [
              { task: "Get every recipe.", verb: "GET", path: ["/api/recipes"] },
              { task: "Get recipe 5.", verb: "GET", path: ["/api/recipes/5"] },
              { task: "Add a brand new recipe.", verb: "POST", path: ["/api/recipes"], note: "The new recipe goes in the body. The server picks the id.", hint: "You don't know the id yet. Send it to the collection." },
              { task: "Change only the ingredients of recipe 6.", verb: "PATCH", path: ["/api/recipes/6"], note: "Only the ingredients go in the body." },
              { task: "Delete recipe 12.", verb: "DELETE", path: ["/api/recipes/12"] },
              { task: "Find recipes with \"soup\" in the name.", verb: "GET", path: ["/api/recipes?name=soup"], note: "Filters ride in the query string." }
            ]
          }
        ]
      },

      // 5 ---------------------------------------------------------------
      {
        id: "url",
        nav: "Reading a URL",
        title: "Decoding a URL",
        lead: "<p>A URL looks like one long string, but it's made of parts, and each part has a job.</p>" +
          '<div class="tbl-wrap"><table class="tbl"><tbody>' +
          "<tr><td><b>Base URL</b></td><td><code>https://api.recipes.dev</code></td><td>Which server. The same for every request to this API.</td></tr>" +
          "<tr><td><b>Path</b></td><td><code>/api/recipes</code></td><td>Which resource.</td></tr>" +
          "<tr><td><b>Path parameter</b></td><td><code>/4</code></td><td>Which one item. Part of the path itself.</td></tr>" +
          "<tr><td><b>Query parameters</b></td><td><code>?name=soup&amp;ingredients=tomato</code></td><td>Optional extras like filters. Start with <code>?</code>, joined with <code>&amp;</code>.</td></tr>" +
          "</tbody></table></div>",
        review: "<ul><li><b>Base URL</b>: the server, like <code>http://localhost:8080</code>.</li><li><b>Path</b>: the resource, like <code>/api/recipes</code>.</li><li><b>Path parameter</b>: picks one item, like the <code>4</code> in <code>/api/recipes/4</code>.</li><li><b>Query parameters</b>: optional extras after <code>?</code>, as <code>key=value</code> pairs joined with <code>&amp;</code>.</li><li>An <b>endpoint</b> is the path part (with the verb), without the base URL.</li></ul>",
        blocks: [
          {
            type: "urlLabel", id: "mon-url", title: "Label every part", intro: "Click each highlighted piece and choose what it is.",
            labels: ["Base URL", "Path", "Path parameter", "Query parameter"],
            items: [
              { verb: "GET", parts: [["http://localhost:8080", "Base URL", "This part says which server."], ["/api/recipes/", "Path", "This part names the resource."], ["4", "Path parameter", "It sits inside the path and picks one item."]] },
              { verb: "GET", parts: [["http://localhost:8080", "Base URL"], ["/api/recipes", "Path"], ["?", null], ["name=soup", "Query parameter", "It comes after the ? so it's an optional extra."]] },
              { verb: "GET", parts: [["https://happypuppy.com", "Base URL"], ["/api/dogs/", "Path"], ["17", "Path parameter"]], ask: "What's the endpoint here, and what's the base URL?", askAnswer: "The base URL is <code>https://happypuppy.com</code>. The endpoint is <code>GET /api/dogs/17</code>." },
              { verb: "GET", parts: [["https://api.recipes.dev", "Base URL"], ["/api/recipes", "Path"], ["?", null], ["name=pasta", "Query parameter"], ["&", null], ["ingredients=basil", "Query parameter", "Each key=value after ? or & is its own query parameter."]], explain: "Two query parameters, joined with <code>&amp;</code>. Both are optional filters." },
              { verb: "GET", parts: [["https://api.example.com", "Base URL"], ["/api/users/", "Path"], ["42", "Path parameter"], ["/orders", "Path", "More path after the id. This means \"the orders that belong to user 42\"."], ["?", null], ["status=shipped", "Query parameter"]], explain: "Paths can nest: user 42, then that user's orders, then filtered to shipped ones." }
            ]
          },
          {
            type: "typed", id: "mon-url-typed", title: "Write the URL",
            items: [
              { q: "The base URL is <code>http://localhost:8080</code>. Write the full URL to get recipe 11.", accept: ["http://localhost:8080/api/recipes/11"], answer: "<code>http://localhost:8080/api/recipes/11</code>" },
              { q: "Same server. Write the full URL that finds recipes whose ingredients include <code>cheese</code>.", accept: ["http://localhost:8080/api/recipes?ingredients=cheese"], answer: "<code>http://localhost:8080/api/recipes?ingredients=cheese</code>" }
            ]
          },
          {
            type: "tryIt", id: "mon-filter-try", title: "Filter with query parameters", intro: "The recipe API filters by <code>name</code> and <code>ingredients</code> and matches any part of the text. Predict how many recipes come back, send it, then type the real count.",
            items: [
              { verb: "GET", path: "/api/recipes?name=soup", predict: { q: "How many?", options: ["0", "1", "3", "6", "18"], answer: 2 },
                fields: [{ label: "How many came back?", accept: ["3"], answer: "3" }], explain: "Tomato Soup, Chicken Noodle Soup and Minestrone Soup. Capital letters don't matter here." },
              { verb: "GET", path: "/api/recipes?ingredients=garlic", predict: { q: "How many?", options: ["0", "1", "3", "6", "18"], answer: 3 },
                fields: [{ label: "How many came back?", accept: ["6"], answer: "6" }] },
              { verb: "GET", path: "/api/recipes?ingredients=tomato", predict: { q: "How many?", options: ["0", "1", "3", "6", "18"], answer: 3 },
                fields: [{ label: "How many came back?", accept: ["6"], answer: "6" }], explain: "<code>tomato</code> also matches <code>tomatoes</code>, because the filter looks for the text anywhere." },
              { verb: "GET", path: "/api/recipes?name=pasta&ingredients=garlic", predict: { q: "Both filters at once. How many?", options: ["0", "1", "3", "6", "18"], answer: 1 },
                fields: [{ label: "How many came back?", accept: ["1"], answer: "1" }, { label: "Which recipe?", accept: ["Tomato Basil Pasta"], answer: "Tomato Basil Pasta", wide: true }], explain: "With two filters, a recipe has to match both." },
              { verb: "GET", path: "/api/recipes?name=xyznotfound", predict: { q: "Nothing matches. What happens?", options: ["404 Not Found", "200 with an empty array", "500 error"], answer: 1 },
                fields: [{ label: "Status code", accept: ["200", "200 ok"], answer: "200" }, { label: "How many came back?", accept: ["0"], answer: "0" }], explain: "An empty list is still a fine answer to \"show me the matches\", so it's 200 with <code>[]</code>. A 404 is for one item that doesn't exist." },
              { verb: "GET", path: "/api/recipes?color=red", predict: { q: "The API has no color filter. What happens?", options: ["400 Bad Request", "200 with every recipe", "200 with no recipes"], answer: 1 },
                fields: [{ label: "How many came back?", accept: ["18"], answer: "18" }], explain: "Spring quietly ignores a query parameter it doesn't know, so you get the whole list." }
            ]
          },
          {
            type: "reveal", id: "mon-url-reflect", title: "Think about it",
            items: [
              { q: "In <code>GET /api/recipes/5?name=soup</code>, which part is the path parameter and which is the query parameter?", a: "<code>5</code> is the path parameter: it picks one recipe. <code>name=soup</code> is the query parameter: an optional filter after the <code>?</code>." },
              { q: "What's the difference between a path parameter and a query parameter?", a: "A path parameter is part of the address and usually says <i>which one</i>. A query parameter comes after <code>?</code>, is optional, and usually <i>filters</i> a list." }
            ]
          }
        ]
      },

      // 6 ---------------------------------------------------------------
      {
        id: "json",
        nav: "JSON",
        title: "JSON",
        lead: "<p><b>JSON</b> (JavaScript Object Notation) is how APIs write data. It has only a few rules, and an API will refuse your request if you break one.</p>" +
          "<ul><li>An <b>object</b> sits inside <code>{ }</code> and holds <code>\"key\": value</code> pairs.</li><li>An <b>array</b> sits inside <code>[ ]</code> and holds a list of values.</li><li>Keys always use <b>double quotes</b>. So do text values.</li><li>Numbers, <code>true</code>, <code>false</code> and <code>null</code> have no quotes.</li><li>Commas go <b>between</b> items, never after the last one.</li></ul>",
        review: "<ul><li>Objects use <code>{ }</code>, arrays use <code>[ ]</code>.</li><li>Keys and text need double quotes. Single quotes break JSON.</li><li>Numbers, <code>true</code>, <code>false</code> and <code>null</code> have no quotes.</li><li>No comma after the last item.</li><li>A JSON object looks a lot like a Java object written out: field names and their values.</li></ul>",
        blocks: [
          {
            type: "jsonBug", id: "mon-jsonbug", title: "Spot what's broken",
            items: [
              { lines: ["{", "  \"id\": 4,", "  \"name\": \"Chocolate Chip Cookies\",", "  \"ingredients\": \"flour, butter, sugar, chocolate chips\",", "}"], bad: 3, explain: "There's a comma after the last pair. JSON doesn't allow a trailing comma." },
              { lines: ["{", "  \"id\": 5,", "  'name': \"Cornbread\",", "  \"ingredients\": \"cornmeal, milk, eggs\"", "}"], bad: 2, explain: "The key uses single quotes. JSON only accepts double quotes." },
              { lines: ["{", "  \"name\": \"Grilled Cheese\"", "  \"ingredients\": \"bread, cheese, butter\"", "}"], bad: 1, explain: "A comma is missing at the end of this line, between the two pairs." },
              { lines: ["[", "  { \"id\": 1, \"name\": \"Tomato Soup\" },", "  { \"id\": 2, \"name\": \"Chicken Noodle Soup\" ", "]"], bad: 2, explain: "This object opens with <code>{</code> but never closes. It needs a <code>}</code> before the <code>]</code>." },
              { lines: ["{", "  \"name\": \"Pancakes\",", "  \"vegetarian\": \"true\",", "  \"servings\": 4", "}"], bad: 2, q: "This one is valid JSON, but one value is probably the wrong type. Click it.", explain: "<code>\"true\"</code> in quotes is text. A yes or no value should be <code>true</code> with no quotes." }
            ]
          },
          { type: "jsonLab", id: "mon-jsonlab", title: "Write your own", intro: "Write a JSON object for a new recipe with a <code>name</code>, <code>ingredients</code> and <code>instructions</code>. The box tells you as you type whether it's valid. Next you'll send it.", start: "{\n  \"name\": \"\",\n  \"ingredients\": \"\",\n  \"instructions\": \"\"\n}" },
          {
            type: "tryIt", id: "mon-post-try", title: "Send JSON to the API", intro: "POST sends a JSON body. In Insomnia pick <b>POST</b>, paste the URL, choose <b>JSON</b> as the body and paste it in.",
            items: [
              { verb: "POST", path: "/api/recipes", task: "Use this body, or the recipe you wrote above.",
                body: "{\n  \"name\": \"Grilled Cheese\",\n  \"ingredients\": \"bread, cheddar, butter\",\n  \"instructions\": \"Butter bread, add cheese, grill until melted.\"\n}",
                predict: { q: "What status code?", options: ["200", "201", "204", "400"], answer: 1 },
                fields: [{ label: "Status code", accept: ["201", "201 created"], answer: "201" }, { label: "The <code>id</code> it got", accept: ["re:^\\d+$"], answer: "19 on a fresh start (any number is fine)" }],
                explain: "201 means something new was made. You didn't send an id: the database picked one. <b>Write your id down.</b> You'll change and delete this recipe later today." },
              { verb: "GET", path: "/api/recipes/{id}", task: "Swap <code>{id}</code> for the id you just got.",
                fields: [{ label: "Status code", accept: ["200", "200 ok"], answer: "200" }],
                explain: "Your recipe is saved in the database now, so you can read it back." },
              { verb: "POST", path: "/api/recipes", task: "This body breaks the rules: the name is too short and the ingredients are empty.",
                body: "{\n  \"name\": \"AB\",\n  \"ingredients\": \"\",\n  \"instructions\": \"Test\"\n}",
                predict: { q: "What status code?", options: ["201", "400", "404", "500"], answer: 1 },
                fields: [{ label: "Status code", accept: ["400", "400 bad request"], answer: "400" }, { label: "How many errors are listed?", accept: ["2"], answer: "2" }],
                explain: "The API checks every field and lists each problem: <i>Ingredients are mandatory</i> and <i>Name must be between 3 and 50 characters</i>." },
              { verb: "POST", path: "/api/recipes", task: "Now broken JSON. The closing <code>}</code> is missing.",
                body: "{\n  \"name\": \"Toast\"",
                predict: { q: "What status code?", options: ["201", "400", "404", "500"], answer: 1 },
                fields: [{ label: "Status code", accept: ["400", "400 bad request"], answer: "400" }, { label: "The <code>message</code>", accept: ["Malformed JSON request body"], answer: "Malformed JSON request body", wide: true }],
                explain: "The API couldn't even read the body, so it never got to checking the fields." }
            ]
          },
          {
            type: "mcq", id: "mon-json-q", title: "Quick check",
            items: [
              { q: "What does <code>GET /api/recipes</code> send back?", options: ["One JSON object", "A JSON array of recipe objects", "An HTML page"], answer: 1, explain: "A collection comes back as an array, <code>[ {...}, {...} ]</code>." },
              { q: "Which value is a number in JSON?", options: ["<code>\"18\"</code>", "<code>18</code>", "<code>'18'</code>"], answer: 1, explain: "No quotes means number. <code>\"18\"</code> is text, and <code>'18'</code> isn't valid JSON at all." }
            ]
          }
        ]
      },

      // 7 ---------------------------------------------------------------
      {
        id: "status",
        nav: "Status codes",
        title: "Status codes",
        lead: '<p>Every response starts with a three digit <b>status code</b>. The first digit tells you the family, so even a code you\'ve never seen tells you roughly what happened.</p>' +
          '<div class="families">' +
          '<div class="family family--1"><b>1xx</b><p>Hold on, still working. You\'ll rarely see these.</p></div>' +
          '<div class="family family--2"><b>2xx</b><p>It worked.</p></div>' +
          '<div class="family family--3"><b>3xx</b><p>Go look somewhere else (a redirect).</p></div>' +
          '<div class="family family--4"><b>4xx</b><p>The client made a mistake. Fix your request.</p></div>' +
          '<div class="family family--5"><b>5xx</b><p>The server broke. Not your request\'s fault.</p></div>' +
          "</div>",
        review: "<ul><li><b>200 OK</b>: it worked, here's your data.</li><li><b>201 Created</b>: your POST made something new.</li><li><b>204 No Content</b>: it worked, nothing to send back (common for DELETE).</li><li><b>400 Bad Request</b>: your request is wrong, like a missing field.</li><li><b>404 Not Found</b>: that thing doesn't exist.</li><li><b>500 Internal Server Error</b>: the server crashed.</li><li>4xx is the client's fault. 5xx is the server's.</li></ul>",
        blocks: [
          {
            type: "match", id: "mon-status-match", title: "Match the code to what happened",
            chips: [["You asked for all recipes and got them", "200"], ["You POSTed a new recipe and it was saved", "201"], ["You deleted recipe 3. Nothing to send back.", "204"], ["You sent a recipe with no name", "400"], ["You asked for recipe 99", "404"], ["The server's code threw an exception it didn't catch", "500"]],
            targets: [{ id: "200", label: '<span class="status status--2">200 OK</span>' }, { id: "201", label: '<span class="status status--2">201 Created</span>' }, { id: "204", label: '<span class="status status--2">204 No Content</span>' }, { id: "400", label: '<span class="status status--4">400 Bad Request</span>' }, { id: "404", label: '<span class="status status--4">404 Not Found</span>' }, { id: "500", label: '<span class="status status--5">500 Server Error</span>' }],
            explain: "Those six cover almost everything you'll see this week."
          },
          {
            type: "mcq", id: "mon-status-q", title: "Whose fault is it?",
            items: [
              { q: "You get a <span class=\"status status--4\">400</span>. Where do you look first?", options: ["At your request: the URL, the body, the JSON", "At the server logs", "Restart your computer"], answer: 0, explain: "A 4xx means the server thinks your request is wrong. Check what you sent." },
              { q: "You get a <span class=\"status status--5\">500</span> from an API you didn't write. What does that tell you?", options: ["Your JSON is broken", "Something went wrong inside the server", "The item doesn't exist"], answer: 1, explain: "A 5xx is on the server's side. When you write your own API this week, a 500 means look at your Java code and the console." }
            ]
          },
          { type: "tip", label: "Fun way to remember", html: 'Every status code has a dog: <a href="https://httpstatusdogs.com" target="_blank" rel="noopener">HTTP Status Dogs</a>. Look up 404 and 418.' }
        ]
      },

      // 8 ---------------------------------------------------------------
      {
        id: "putpatch",
        nav: "PUT, PATCH, DELETE",
        title: "PUT vs PATCH, then DELETE",
        lead: "<p>Both change an item that already exists. The difference is how much you send.</p><ul><li><b>PUT</b> replaces the <i>whole</i> item. Send every field, even the ones that stay the same.</li><li><b>PATCH</b> changes <i>part</i> of the item. Send only what changes.</li></ul>",
        review: "<ul><li><b>PUT</b> = replace the whole thing. Send every field.</li><li><b>PATCH</b> = change only the fields you send.</li><li>If you send PUT with only one field, some APIs wipe the missing fields. Ours answers 400 because <code>name</code>, <code>ingredients</code> and <code>instructions</code> are required.</li><li>Both go to one item, like <code>/api/recipes/2</code>.</li><li>DELETE answers 204 with no body. Delete again and you get 404.</li></ul>",
        blocks: [
          { type: "anim", name: "putPatch", title: "Side by side", intro: "Watch what each request does to recipe 2. Press Play to see all three, then send them for real below." },
          {
            type: "mcq", id: "mon-pp-q", title: "Which one would you use?",
            items: [
              { q: "You only want to fix a typo in the name of recipe 2.", options: [V("PUT") + " with just the name", V("PATCH") + " with just the name", V("POST") + " with the whole recipe"], answer: 1, explain: "One field changes, so PATCH with that one field." },
              { q: "Your app has an \"Edit recipe\" form that always sends every field.", options: [V("PUT"), V("PATCH"), "Either one works here"], answer: 2, explain: "Since every field is sent, PUT fits perfectly, and PATCH would also do the job. Many teams pick PUT for full edit forms." }
            ]
          },
          {
            type: "tryIt", id: "mon-pp-try", title: "Change your recipe for real", intro: "Use the id of the Grilled Cheese you made in the JSON part. Swap <code>{id}</code> for it in every URL.",
            items: [
              { verb: "PUT", path: "/api/recipes/{id}", task: "Replace the whole recipe.",
                body: "{\n  \"name\": \"Ultimate Grilled Cheese\",\n  \"ingredients\": \"sourdough, cheddar, gruyere, butter\",\n  \"instructions\": \"Grill slowly on medium heat until golden.\"\n}",
                predict: { q: "What status code?", options: ["200", "201", "204", "404"], answer: 0 },
                fields: [{ label: "Status code", accept: ["200", "200 ok"], answer: "200" }],
                explain: "PUT changed a recipe that already existed, so it's 200, not 201. Nothing new was made." },
              { verb: "PUT", path: "/api/recipes/99999", task: "Same body, but an id that doesn't exist.",
                body: "{\n  \"name\": \"Ultimate Grilled Cheese\",\n  \"ingredients\": \"sourdough, cheddar, gruyere, butter\",\n  \"instructions\": \"Grill slowly on medium heat until golden.\"\n}",
                predict: { q: "What status code?", options: ["200", "201", "400", "404"], answer: 3 },
                fields: [{ label: "Status code", accept: ["404", "404 not found"], answer: "404" }],
                explain: "There's nothing at 99999 to replace. This API doesn't create it for you." },
              { verb: "PUT", path: "/api/recipes/{id}", task: "PUT with only a name.",
                body: "{\n  \"name\": \"Soup\"\n}",
                predict: { q: "What happens?", options: ["Only the name changes", "400: fields are missing", "The other fields are wiped"], answer: 1 },
                fields: [{ label: "Status code", accept: ["400", "400 bad request"], answer: "400" }],
                explain: "PUT means \"here is the whole recipe\", so this API checks that every required field is there. Some APIs would wipe the missing fields instead." },
              { verb: "PATCH", path: "/api/recipes/{id}", task: "PATCH with only a name.",
                body: "{\n  \"name\": \"Super Grilled Cheese\"\n}",
                predict: { q: "What happens to ingredients and instructions?", options: ["They stay the same", "They get wiped", "400: fields are missing"], answer: 0 },
                fields: [{ label: "Status code", accept: ["200", "200 ok"], answer: "200" }, { label: "Did the ingredients change? (yes or no)", accept: ["no"], answer: "no" }],
                explain: "PATCH only touches the fields you send." },
              { verb: "PATCH", path: "/api/recipes/{id}", task: "PATCH with an empty body.",
                body: "{}",
                predict: { q: "What status code?", options: ["200", "204", "400", "404"], answer: 2 },
                fields: [{ label: "Status code", accept: ["400", "400 bad request"], answer: "400" }],
                explain: "There's nothing to change, so the API says so: <i>At least one field (name, ingredients, instructions) must be provided</i>." },
              { verb: "DELETE", path: "/api/recipes/{id}", task: "Done with it. Delete your test recipe (never one you still need).",
                predict: { q: "What comes back?", options: ["200 with the recipe", "204 with no body", "404"], answer: 1 },
                fields: [{ label: "Status code", accept: ["204", "204 no content"], answer: "204" }],
                explain: "204 means it worked and there's nothing to send back." },
              { verb: "GET", path: "/api/recipes/{id}", task: "Ask for it again.",
                fields: [{ label: "Status code", accept: ["404", "404 not found"], answer: "404" }] },
              { verb: "DELETE", path: "/api/recipes/{id}", task: "Delete it a second time.",
                predict: { q: "What status code?", options: ["204", "404", "500"], answer: 1 },
                fields: [{ label: "Status code", accept: ["404", "404 not found"], answer: "404" }],
                explain: "It's already gone, so there's nothing to delete." }
            ]
          },
          {
            type: "reveal", id: "mon-pp-reflect", title: "Put it in your own words",
            items: [
              { q: "Why does POST usually need a body, but GET usually doesn't?", a: "POST creates something, so you have to send the data for it. GET only reads, and the URL already says what you want." },
              { q: "In one sentence: when do you use POST, and when PUT?", a: "POST makes something new at the collection (<code>/api/recipes</code>). PUT replaces something that already exists (<code>/api/recipes/4</code>)." },
              { q: "When would you use PATCH instead of PUT?", a: "When you only want to change a few fields and leave the rest alone." }
            ]
          },
          {
            type: "panel", kind: "activity", title: "Stump your partner",
            html: "<ol><li>Write a request for your partner, like <i>GET recipes where ingredients has rice</i> or <i>PATCH recipe 2 with only new instructions</i>.</li><li>Your partner predicts the status code and what comes back, without sending it.</li><li>Send it together in Insomnia and see who was right.</li></ol>"
          }
        ]
      },

      // 9 ---------------------------------------------------------------
      {
        id: "rest",
        nav: "REST",
        title: "What makes an API RESTful",
        lead: "<p><b>REST</b> is a set of habits for designing web APIs. An API that follows them is called <b>RESTful</b>. You've already been using them all day.</p>" +
          "<ul><li><b>Resources as nouns</b> in the URL: <code>/api/recipes</code>, never <code>/api/getRecipes</code>.</li><li><b>Verbs say the action</b>: GET, POST, PUT, PATCH, DELETE.</li><li><b>Status codes say how it went</b>: 201 for created, 404 for missing.</li><li><b>Stateless</b>: every request carries everything the server needs. The server doesn't remember your last request.</li><li><b>Data as JSON</b> (usually).</li></ul>",
        review: "<ul><li>REST is a style for APIs, built on HTTP.</li><li>Nouns in URLs, verbs in the request method.</li><li>Use status codes honestly.</li><li>Each request stands on its own (stateless).</li></ul>",
        blocks: [
          {
            type: "mcq", id: "mon-rest-q", title: "RESTful or not?",
            items: [
              { q: "<code>POST /api/deleteRecipe?id=3</code>", options: ["RESTful", "Not RESTful"], answer: 1, explain: "The action is hiding in the URL. The RESTful version is " + V("DELETE") + " <code>/api/recipes/3</code>." },
              { q: "<code>GET /api/recipes?name=soup</code>", options: ["RESTful", "Not RESTful"], answer: 0, explain: "A GET on the collection with a filter in the query string. Textbook." },
              { q: "<code>GET /api/recipes/3/delete</code>", options: ["RESTful", "Not RESTful"], answer: 1, explain: "GET should only read. Deleting with GET is risky too, since browsers and tools assume GET is safe to repeat." },
              { q: "An API that answers <span class=\"status status--2\">200</span> with <code>{ \"error\": \"not found\" }</code> when an item is missing.", options: ["RESTful", "Not RESTful"], answer: 1, explain: "The status code should tell the truth: 404." }
            ]
          },
          {
            type: "reveal", id: "mon-rest-reveal", title: "Talk it through",
            items: [
              { q: "Why might it be a problem if the server remembered your last request?", a: "If the server kept a memory for every client, it would need to store all of that and get it right for thousands of people at once. Stateless requests are simpler: any server can answer any request, so you can add more servers when traffic grows." },
              { q: "Fix this endpoint: <code>GET /api/recipes/new?name=Toast</code>", a: V("POST") + " <code>/api/recipes</code> with the body <code>{ \"name\": \"Toast\", ... }</code>. Creating uses POST to the collection, and the data goes in the body." }
            ]
          }
        ]
      },

      // 10 --------------------------------------------------------------
      {
        id: "public-api",
        nav: "Your turn: a public API",
        title: "Find a free public API",
        tag: "Assignment",
        lead: "<p>Time to be the client. Pick a free public API, call it from <b>Insomnia</b>, and show the class what it does.</p>",
        review: "<ul><li>Pick an API that needs no key, or a free key.</li><li>Find its base URL and two or three endpoints in its docs.</li><li>Call them in Insomnia: at least one GET with a path parameter or a query parameter.</li><li>Be ready to point out the verb, URL parts, status code and JSON in each response.</li></ul>",
        blocks: [
          {
            type: "panel", kind: "assignment", title: "Present a public API",
            html: "<ol><li>Pick one API from the list below, or find your own.</li><li>Read its docs and find the <b>base URL</b> and two or three <b>endpoints</b>.</li><li>In Insomnia, make a request for each one. Try at least one <b>path parameter</b> and one <b>query parameter</b>.</li><li>Present to the class:<ul><li>What the API is for</li><li>One request: point out the verb, base URL, path and any parameters</li><li>The response: status code and the shape of the JSON (object or array? which keys?)</li><li>One request that gives a 404 on purpose</li></ul></li></ol>"
          },
          {
            type: "html", html:
              '<table class="tbl"><thead><tr><th>API</th><th>Try this first</th></tr></thead><tbody>' +
              "<tr><td><b>PokéAPI</b>: Pokémon data</td><td><code>https://pokeapi.co/api/v2/pokemon/pikachu</code></td></tr>" +
              "<tr><td><b>Dog CEO</b>: dog pictures</td><td><code>https://dog.ceo/api/breeds/image/random</code></td></tr>" +
              "<tr><td><b>TheMealDB</b>: recipes</td><td><code>https://www.themealdb.com/api/json/v1/1/search.php?s=soup</code></td></tr>" +
              "<tr><td><b>REST Countries</b>: country facts</td><td><code>https://restcountries.com/v3.1/name/japan</code></td></tr>" +
              "<tr><td><b>Open Library</b>: books</td><td><code>https://openlibrary.org/search.json?q=dune</code></td></tr>" +
              "<tr><td><b>Open-Meteo</b>: weather</td><td><code>https://api.open-meteo.com/v1/forecast?latitude=40.71&amp;longitude=-74.01&amp;current=temperature_2m</code></td></tr>" +
              "<tr><td><b>JSONPlaceholder</b>: fake practice data</td><td><code>https://jsonplaceholder.typicode.com/posts/1</code></td></tr>" +
              "</tbody></table>"
          },
          { type: "tip", kind: "warn", html: "Free APIs come and go. If one doesn't answer, pick another. And never paste a private key into a slide or a public repo." },
          {
            type: "reveal", id: "mon-pub-reveal", title: "Before you present",
            items: [
              { q: "In <code>https://pokeapi.co/api/v2/pokemon/pikachu</code>, what's the path parameter?", a: "<code>pikachu</code>. It picks one Pokémon, the same way <code>4</code> picks one recipe. A path parameter doesn't have to be a number." },
              { q: "How would you get a 404 from PokéAPI on purpose?", a: "Ask for a Pokémon that doesn't exist, like <code>/api/v2/pokemon/notarealmon</code>." }
            ]
          }
        ]
      }
    ]
  });
})(window.SBW);
