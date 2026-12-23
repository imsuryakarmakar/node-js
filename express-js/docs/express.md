# Express

## `Importing the module`

```js
const express = require("express");
```

**What it does:** Loads the `express` package from `node_modules` using CommonJS `require`. The returned value is the main `express` function.

**Parameter:**

| Param       | Type   | Description          |
| ----------- | ------ | -------------------- |
| `"express"` | string | Name of the package. |

**Returns:** function — the `express` factory function, with helpers attached to it.

**In this code:** Stored in the constant `express` and used to create the app. `package.json` has `"type": "commonjs"`, so `require` works.

---

## `express()`

```js
const app = express();
```

**What it does:** Creates a new Express application. The app holds the middleware and routes and can start an HTTP server.

**Returns:** function — the `app` object. It has methods such as `use` and `listen`.

**In this code:** The result is stored in `app`. All middleware in this file is added to this `app`.

---

## `app.use`

```js
app.use((req, res, next) => {
  console.log("Log: Middleware 1");
  next();
});

app.use((req, res, next) => {
  console.log("Log: Middleware 2");
  next();
});
```

**What it does:** Adds a middleware function to the app. A middleware runs for every incoming request, in the order it was added. It can read or change `req` and `res`, end the response, or pass control on by calling `next()`.

**Parameter:**

| Param      | Type     | Description                                                |
| ---------- | -------- | ---------------------------------------------------------- |
| `callback` | function | The middleware function. No path, so it matches all paths. |

**Callback arguments:**

| Arg    | Class              | What it is                                          |
| ------ | ------------------ | --------------------------------------------------- |
| `req`  | `express.Request`  | The incoming request.                               |
| `res`  | `express.Response` | The response that will be sent back.                |
| `next` | function           | Passes control to the next middleware in the order. |

**Returns:** the `app` object, so calls can be chained.

**In this code:** Two middleware are added. For each request, the first logs `Log: Middleware 1` and calls `next()`. The second then logs `Log: Middleware 2` and calls `next()`. No route or response is defined, so after the second `next()` Express sends its default 404 response.

---

## `app.use(path, callback)`

```js
app.use("/", (req, res, next) => {
  console.log("Log: /");
  next();
});

app.use("/logs", (req, res, next) => {
  console.log("Log: /logs");
});
```

**What it does:** Adds a middleware function that runs only when the request path starts with the given `path`. Middleware run in the order they were added, from top to bottom. A request goes to the next matching middleware only if the current one calls `next()`.

**Parameters:**

| Param      | Type     | Description                                                 |
| ---------- | -------- | ----------------------------------------------------------- |
| `path`     | string   | The path prefix to match. `"/"` matches every request path. |
| `callback` | function | The middleware function.                                    |

**Callback arguments:**

| Arg    | Class              | What it is                                          |
| ------ | ------------------ | --------------------------------------------------- |
| `req`  | `express.Request`  | The incoming request.                               |
| `res`  | `express.Response` | The response that will be sent back.                |
| `next` | function           | Passes control to the next middleware in the order. |

**Returns:** the `app` object, so calls can be chained.

**In this code:** The `"/"` middleware is added after the two path-less middleware. It logs `Log: /` and calls `next()`, so every request continues to the next one. The `"/logs"` middleware is added after it and runs only for paths that start with `/logs`. It logs `Log: /logs` but does not call `next()` or send a response, so the request stops there and does not finish. For a request to `/logs`, the logs print in this order: `Log: Middleware 1`, `Log: Middleware 2`, `Log: /`, `Log: /logs`. For any other path, `Log: /logs` is not printed and Express sends its default 404 response.

---

## `express.json()`

```js
app.use(express.json());
```

**What it does:** Built-in middleware that reads a request body sent as JSON and parses it into a JavaScript object. It only parses requests whose `Content-Type` is `application/json`.

**Parameter:**

| Param     | Type   | Description                                                     |
| --------- | ------ | --------------------------------------------------------------- |
| `options` | object | Optional. Settings such as `limit` and `strict`. Not used here. |

**Returns:** A middleware function `(req, res, next)`.

**In this code:** `app.use(express.json())` runs for every request. After it runs, the parsed JSON is available as `req.body` in the route handlers below it.

---

## `res.send`

```js
res.send({
  data: products,
});
```

**What it does:** Sends the HTTP response and ends the request. If the argument is an object or array, Express sends it as JSON and sets `Content-Type: application/json`.

**Parameter:**

| Param  | Type                          | Description                     |
| ------ | ----------------------------- | ------------------------------- |
| `body` | object, array, string, Buffer | The data to send to the client. |

**Returns:** The `res` object, so calls can be chained.

**In this code:** Both `GET /products` and `POST /products` send an object with a `data` key that holds the `products` array.

---

## `req.body`

```js
products.push(req.body);
```

**What it does:** Holds the parsed body of the incoming request. It is `undefined` unless a body-parsing middleware such as `express.json()` ran before the handler.

**Property:**

| Property   | Type   | Description                                             |
| ---------- | ------ | ------------------------------------------------------- |
| `req.body` | object | The parsed request body (a JavaScript object for JSON). |

**In this code:** In `POST /products`, `req.body` is the JSON the client sent. It is pushed into the `products` array as a new item.

---

## `res.sendFile`

```js
app.use("/doc", (req, res, next) => {
  res.sendFile(path.join(__dirname, "views", "docs.html"));
});
```

**What it does:** Sends a file from disk as the response and ends the request. It sets the `Content-Type` from the file extension (for example `text/html` for `.html`).

**Parameter:**

| Param  | Type   | Description                                                               |
| ------ | ------ | ------------------------------------------------------------------------- |
| `path` | string | Absolute path of the file to send. A relative path needs a `root` option. |

**Returns:** Nothing useful. The file is streamed to the client.

**In this code:** Any request that starts with `/doc` sends `docs.html` from the project folder. `path.join(__dirname, "docs.html")` builds the absolute path.

---

## `express.Router()`

```js
const router = express.Router();

router.get("/user", (req, res) => {
  res.send(users);
});

router.post("/user", (req, res) => {
  users.push(req.body);
  res.send(users);
});

module.exports = router;
```

**What it does:** Creates a router, a small separate group of routes and middleware. Routes are defined on the router and then mounted on the app, so each file in `routes/` can hold its own routes.

**Returns:** A router object. It is also a middleware function, so it can be passed to `app.use()`.

**Router methods used:**

| Method                       | Description                                |
| ---------------------------- | ------------------------------------------ |
| `router.get(path, handler)`  | Handles `GET` requests that match `path`.  |
| `router.post(path, handler)` | Handles `POST` requests that match `path`. |

**In this code:** `routes/user.js` and `routes/product.js` each create a router with `GET` and `POST` routes, then export it with `module.exports`. In `index.js`, `app.use(userRoutes)` and `app.use(productRoutes)` mount them with no prefix, so the paths are `/user` and `/product`.

---

## `app.use("/admin", adminRoutes)`

```js
const adminRoutes = require("./routes/admin");

app.use("/admin", adminRoutes);
```

**What it does:** Mounts a router under a path prefix. The prefix is added in front of every route path inside the router.

**Parameters:**

| Param      | Type              | Description                                                    |
| ---------- | ----------------- | -------------------------------------------------------------- |
| `path`     | string            | The prefix. Only requests that start with it reach the router. |
| `callback` | function / router | The router to run for those requests.                          |

**In this code:** `routes/admin.js` defines `/user`, but it is mounted on `/admin`. The real routes are `GET /admin/user` and `POST /admin/user`. The routes from `routes/user.js` use the same `/user` path without a prefix, so the two do not clash.

---

## `app.engine`

```js
app.engine("hbs", engine({ defaultLayout: false }));
```

**What it does:** Registers a template engine for a file extension. Express uses it to render files that end with that extension.

**Parameters:**

| Param      | Type     | Description                                                          |
| ---------- | -------- | -------------------------------------------------------------------- |
| `ext`      | string   | The file extension, without the dot (for example `"hbs"`).           |
| `callback` | function | The engine function that reads the template and fills in the values. |

**In this code:** Files that end with `.hbs` are rendered by the `engine` from `express-handlebars`. The `ejs` engine is not registered here. Express loads it by itself when a `.ejs` file is rendered.

---

## `app.set("view engine")`

```js
app.set("view engine", "hbs");
app.set("view engine", "ejs");
```

**What it does:** Sets the default template engine. When `res.render()` gets a file name without an extension, Express uses this value as the extension.

**Parameters:**

| Param   | Type   | Description                                           |
| ------- | ------ | ----------------------------------------------------- |
| `name`  | string | The setting name. Here it is `"view engine"`.         |
| `value` | string | The default extension (for example `"hbs"`, `"ejs"`). |

**In this code:** The setting is written twice. The second call replaces the first, so the default engine is `ejs`. The routes below use a full file name with the extension (`docs.hbs`, `docs.ejs`), so each file uses its own engine.

---

## `app.set("views")`

```js
app.set("views", path.join(__dirname, "views"));
```

**What it does:** Sets the folder where Express looks for template files. The default is a `views` folder in the folder where the app starts.

**Parameters:**

| Param   | Type   | Description                                |
| ------- | ------ | ------------------------------------------ |
| `name`  | string | The setting name. Here it is `"views"`.    |
| `value` | string | The absolute path of the templates folder. |

**In this code:** `path.join(__dirname, "views")` points to the `views` folder next to `index.js`. `res.render()` looks for `docs.hbs` and `docs.ejs` there.

---

## `res.render`

```js
app.use("/docs-hbs", (req, res, next) => {
  res.render("docs.hbs", {
    heading: "Welcome to Node JS Documentation - HBS",
  });
});

app.use("/docs-ejs", (req, res, next) => {
  res.render("docs.ejs", {
    heading: "Welcome to Node JS Documentation - EJS",
  });
});
```

**What it does:** Renders a template file with the given values and sends the resulting HTML as the response. It ends the request.

**Parameters:**

| Param    | Type   | Description                                                                |
| -------- | ------ | -------------------------------------------------------------------------- |
| `view`   | string | The template file name, relative to the `views` folder.                    |
| `locals` | object | Optional. The values to pass to the template. Each key becomes a variable. |

**Returns:** Nothing useful. The HTML is sent to the client.

**In this code:** Both routes pass `{ heading: ... }`. In the template, `heading` is read as `{{heading}}` (HBS) or `<%= heading %>` (EJS). `/docs-hbs` uses the `hbs` engine and `/docs-ejs` uses the `ejs` engine, chosen by the file extension.

---

## `router.patch`

```js
router.patch("/product/:id", (req, res) => {
  const productId = req.params.id;
  const product = products.findIndex((item) => item.id === Number(productId));

  if (product >= 0) {
    products[product].name = req.body.name;
  }

  res.send(products[product] || "product not found");
});
```

**What it does:** Registers a handler that partially updates one product. It finds the product by the `:id` route parameter and changes its `name` to `req.body.name`.

**Parameters:**

| Param     | Type     | Description                                   |
| --------- | -------- | --------------------------------------------- |
| `path`    | string   | The route path. Here it is `"/product/:id"`.  |
| `handler` | function | The callback that runs when the route matches. |

Callback arguments:

| Arg   | Class                   | What it is                                  |
| ----- | ----------------------- | ------------------------------------------- |
| `req` | `express.Request`       | The request. `req.params.id` and `req.body` are read from it. |
| `res` | `express.Response`      | The response. `res.send` ends the request.  |

**Returns:** Nothing. `res.send` sends the updated product or `"product not found"`.

**In this code:** `req.params.id` is a string, so `Number(productId)` is used to compare it with the numeric `id`. `findIndex` returns the array index or `-1`. When the index is valid, only `name` is changed; other fields stay the same. If the product is missing, `products[-1]` is `undefined` and the response is `"product not found"`.

---

## `router.delete`

```js
router.delete("/product/:id", (req, res) => {
  const productId = req.params.id;

  const product = products.find((item) => item.id === Number(productId));

  if (product) {
    const newProducts = products.filter(
      (item) => item.id !== Number(productId),
    );
    products = newProducts;
  }

  res.send(product || "product not found");
});
```

**What it does:** Registers a handler that deletes one product by the `:id` route parameter. It removes the matching item from the `products` array and sends the deleted product back.

**Parameters:**

| Param     | Type     | Description                                   |
| --------- | -------- | --------------------------------------------- |
| `path`    | string   | The route path. Here it is `"/product/:id"`.  |
| `handler` | function | The callback that runs when the route matches. |

Callback arguments:

| Arg   | Class             | What it is                                  |
| ----- | ----------------- | ------------------------------------------- |
| `req` | `express.Request` | The request. `req.params.id` is read from it. |
| `res` | `express.Response` | The response. `res.send` ends the request.  |

**Returns:** Nothing. `res.send` sends the deleted product or `"product not found"`.

**In this code:** `find` gets the product first so it can be sent in the response. `filter` then builds a new array without that id and the `products` variable is reassigned, which is why `products` is declared with `let`. If no product matches, the array is unchanged and the response is `"product not found"`.

---

## `res.cookie`

```js
res.cookie("accessToken", accessToken, {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax",
  maxAge: 15 * 60 * 1000, // 15 minutes
});
```

**What it does:** Adds a `Set-Cookie` header to the response, so the browser stores the cookie.

**Parameters:**

| Param     | Type   | Description                         |
| --------- | ------ | ----------------------------------- |
| `name`    | string | Cookie name.                        |
| `value`   | string | Cookie value.                       |
| `options` | object | Optional. Cookie settings.          |

| Option     | Type    | Description                                                    |
| ---------- | ------- | -------------------------------------------------------------- |
| `httpOnly` | boolean | If `true`, browser JavaScript cannot read the cookie.          |
| `secure`   | boolean | If `true`, the cookie is sent only over HTTPS.                 |
| `sameSite` | string  | Controls cross-site sending (`"lax"`, `"strict"`, `"none"`).   |
| `maxAge`   | number  | Lifetime in milliseconds.                                      |

**Returns:** the `res` object, so calls can be chained.

**In this code:** The `/auth/login` route sets `accessToken` (15 minutes) and `refreshToken` (7 days). `secure` is only `true` when `NODE_ENV` is `"production"`.

---

## `res.clearCookie`

```js
res.clearCookie("accessToken", {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax",
});
```

**What it does:** Tells the browser to remove a cookie by sending a `Set-Cookie` header with an expired date.

**Parameters:**

| Param     | Type   | Description                                                                 |
| --------- | ------ | --------------------------------------------------------------------------- |
| `name`    | string | Name of the cookie to remove.                                               |
| `options` | object | Optional. Must match the `path` and `domain` used when the cookie was set.  |

**Returns:** the `res` object.

**In this code:** The `/auth/logout` route clears `accessToken` and `refreshToken` using the same `httpOnly`, `secure` and `sameSite` options as in login.

---

## `router.post`

```js
router.post("/register", (req, res) => {
  const { email, password } = req.body;
  const confirmPassword = req.body.confirmPassword;
```

**What it does:** Adds a handler for `POST` requests on a path in the router.

**Parameters:**

| Param      | Type     | Description                                                      |
| ---------- | -------- | ---------------------------------------------------------------- |
| `path`     | string   | The route path.                                                  |
| `callback` | function | The handler. Extra middleware, like `isAuth`, can come before it. |

**Callback arguments:**

| Arg   | Class                 | What it is   |
| ----- | --------------------- | ------------ |
| `req` | `http.IncomingMessage` | The request. |
| `res` | `http.ServerResponse`  | The response. |

**In this code:** `routes/auth.js` has `/register` (create user) and `/login-session` (log in with session). `/register` reads `email` and `password` from `req.body` and checks if the email already exists. If it does, it sends `409`. Otherwise it saves the user and sends `201`. `/login-session` sends `401` with `incorrect credentials` for an unknown email or a wrong password.

---

## `router.get`

```js
router.get("/me", (req, res) => {
  const { email } = req.session?.user;
```

**What it does:** Adds a handler for `GET` requests on a path in the router.

**Parameters:**

| Param      | Type     | Description     |
| ---------- | -------- | --------------- |
| `path`     | string   | The route path. |
| `callback` | function | The handler.    |

**In this code:** `/me` reads the `email` from `req.session.user`, then selects `id` and `email` from `users` and sends the first row as `{ data }`.

---

## `res.status`

```js
res.status(409).json({
  msg: "user already exists",
});
```

**What it does:** Sets the HTTP status code of the response.

**Parameter:**

| Param  | Type   | Description      |
| ------ | ------ | ---------------- |
| `code` | number | The status code. |

**Returns:** the `res` object, so calls can be chained.

**In this code:** Used with `409` (user exists), `201` (user registered) and `401` (bad credentials or not authorized).

---

## `res.json`

```js
res.json({ data: safeUser, msg: "user logged in" });
```

**What it does:** Sends a JSON response with the `Content-Type` header set to `application/json`.

**Parameter:**

| Param  | Type   | Description                      |
| ------ | ------ | -------------------------------- |
| `body` | object | The value to convert to JSON.    |

**In this code:** Sends the result or the `msg` in the register, login, `/me` and `isAuth` responses.

---

## `router.post("/forgot-pass")`

```js
router.post("/forgot-pass", (req, res) => {
  const { email } = req.body;

  pgsqlDB
    .query("SELECT * FROM users WHERE email = $1", [email])
    .then(({ rows }) => {
      if (rows.length > 0) {
        const token = crypto.randomBytes(32).toString("hex");
        const expTime = new Date(Date.now() + 60 * 60 * 1000);

        return pgsqlDB
          .query(
            "UPDATE users SET reset_token = $1, rest_exp_time = $2 WHERE email = $3 RETURNING email, reset_token, rest_exp_time",
            [token, expTime, email],
          )
          .then(({ rows }) => {
            sendPassResetMail(email, token);
          });
      }
    })
    .catch((err) => {
      console.log(err);
      res.status(401).json({
        msg: "something went wrong please try again",
      });
    });

  res.json({
    msg: "password rest link sended",
  });
});
```

**What it does:** Starts the forgot password flow. It creates a reset token for the user and emails a reset link.

| Arg   | Class                 | What it is                       |
| ----- | --------------------- | -------------------------------- |
| `req` | `express.Request`     | Holds `req.body.email`.          |
| `res` | `express.Response`    | Used to send the JSON response.  |

**In this code:**

- Looks up the user by `email`.
- If found, creates a random hex `token` with `crypto.randomBytes` and an expiry time `expTime` one hour from now (`Date.now()` plus `60 * 60 * 1000` ms).
- Saves `token` and `expTime` in the `reset_token` and `rest_exp_time` columns, then calls `sendPassResetMail(email, token)`.
- `res.json` runs right away, before the queries finish, so the reply is `password rest link sended` whether the email exists or not.

---

## `router.post("/reset-pass")`

```js
router.post("/reset-pass", (req, res) => {
  const { password, confirmPassword, token } = req.body;

  pgsqlDB
    .query(
      "SELECT * FROM users WHERE reset_token = $1 AND rest_exp_time > NOW()",
      [token],
    )
    .then(({ rows }) => {
      if (rows.length > 0) {
        return bcrypt.hash(password, 12).then((hashedPass) => {
          return pgsqlDB
            .query(
              "UPDATE users SET password = $1, reset_token = NULL, rest_exp_time = NULL RETURNING id, email",
              [hashedPass],
            )
            .then(({ rows }) => {
              if (rows.length > 0) {
                res.status(201).json({
                  data: rows[0],
                  msg: "password reset sucessfully",
                });
              }
            });
        });
      }
      res.status(401).json({
        msg: "faild to reset password",
      });
    })
    .catch((err) => {
      console.log(err);
      res.status(401).json({
        msg: "something went wrong please try again",
      });
    });
});
```

**What it does:** Finishes the reset flow. It checks the token and saves a new hashed password.

| Arg   | Class              | What it is                                              |
| ----- | ------------------ | ------------------------------------------------------- |
| `req` | `express.Request`  | Holds `password`, `confirmPassword` and `token` in `req.body`. |
| `res` | `express.Response` | Used to send the JSON response.                         |

**In this code:**

- Finds a user whose `reset_token` equals `token` and whose `rest_exp_time` is later than `NOW()`, so an expired token finds no row.
- If found, hashes `password` with `bcrypt.hash`, sets the new `password` and clears `reset_token` and `rest_exp_time` to `NULL`, then replies `201` with `id` and `email`.
- The `UPDATE` has no `WHERE` clause, so it changes every row in `users`.
- If no row is found, it replies `401` with `faild to reset password`.
- `confirmPassword` is read but not used.
