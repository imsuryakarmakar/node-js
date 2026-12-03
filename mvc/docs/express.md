# Express

## `Importing the module`

```js
const express = require("express");
```

**What it does:** Loads the `express` package and stores it in `express`. It is a function that creates an app and also holds helpers like `express.Router`, `express.json` and `express.urlencoded`.

**In this code:** Used in `index.js` to create the app and in `routes/user.routes.js` to create the router.

---

## `express()`

```js
const app = express();
```

**What it does:** Creates a new Express application.

**Returns:** An `app` object (a function that works as a request handler for `http.createServer`).

**In this code:** `app` is the server of the project. Settings, middleware, routes and `listen` are all added to it.

---

## `app.set("view engine", "ejs")`

```js
app.set("view engine", "ejs");
```

**What it does:** Saves an app setting. The `view engine` setting tells Express which template engine renders view files.

**Parameters:**

| Param   | Type   | Description                         |
| ------- | ------ | ----------------------------------- |
| `name`  | string | Setting name: `"view engine"`.      |
| `value` | string | Value of the setting: `"ejs"`.     |

**In this code:** `res.render("user", ...)` now loads `user.ejs` and renders it with EJS, so the file extension is not needed.

---

## `app.set("views", ...)`

```js
app.set("views", path.join(__dirname, "views"));
```

**What it does:** Sets the folder where Express looks for view files.

**Parameters:**

| Param   | Type   | Description                              |
| ------- | ------ | ---------------------------------------- |
| `name`  | string | Setting name: `"views"`.                 |
| `value` | string | Absolute path to the views folder.       |

**In this code:** Points to the `views` folder next to `index.js`. This is the View part of MVC.

---

## `express.urlencoded()`

```js
app.use(express.urlencoded({ extended: true }));
```

**What it does:** Middleware that reads form data (`application/x-www-form-urlencoded`) from the request body and puts it in `req.body`.

**Parameter:**

| Param     | Type   | Description                                                    |
| --------- | ------ | -------------------------------------------------------------- |
| `options` | object | `extended: true` parses nested data with the `qs` library.     |

**Returns:** A middleware function.

**In this code:** Lets the controller read `req.body.name` and `req.body.email` from the HTML form.

---

## `express.json()`

```js
app.use(express.json());
```

**What it does:** Middleware that reads a JSON request body (`application/json`) and puts the result in `req.body`.

**Returns:** A middleware function.

**In this code:** Runs for every request, so JSON bodies also fill `req.body`.

---

## `app.use(userRoutes)`

```js
app.use(userRoutes);
```

**What it does:** Mounts the router from `routes/user.routes.js` on the app, with no path prefix.

**Parameter:**

| Param        | Type            | Description                   |
| ------------ | --------------- | ----------------------------- |
| `userRoutes` | `express.Router` | Router with the user routes. |

**In this code:** Requests to `/user` reach the routes defined in the router. This connects the app to the Routes layer.

---

## `app.listen()`

```js
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
```

**What it does:** Starts the HTTP server and listens for connections on a port.

**Parameters:**

| Param      | Type     | Description                                |
| ---------- | -------- | ------------------------------------------ |
| `port`     | number   | Port to listen on. Here `PORT` is `3000`.  |
| `callback` | function | Runs once when the server is listening.    |

**Returns:** An `http.Server` object.

**In this code:** Starts the server on port `3000` and prints the URL.

---

## `express.Router()`

```js
const router = express.Router();
```

**What it does:** Creates a router, a small group of routes and middleware that can be mounted on the app.

**Returns:** A `router` object.

**In this code:** `router` collects the `/user` routes in `routes/user.routes.js`.

---

## `router.get()`

```js
router.get("/user", userController.getUsersPage);
```

**What it does:** Registers a handler for `GET` requests to a path.

**Parameters:**

| Param     | Type     | Description                             |
| --------- | -------- | --------------------------------------- |
| `path`    | string   | URL path to match: `"/user"`.           |
| `handler` | function | Function called with `(req, res)`.      |

**In this code:** `GET /user` calls `userController.getUsersPage`, which shows the page.

---

## `router.post()`

```js
router.post("/user", userController.createUser);
```

**What it does:** Registers a handler for `POST` requests to a path.

**Parameters:**

| Param     | Type     | Description                             |
| --------- | -------- | --------------------------------------- |
| `path`    | string   | URL path to match: `"/user"`.           |
| `handler` | function | Function called with `(req, res)`.      |

**In this code:** `POST /user` (the form submit) calls `userController.createUser`.

---

## `module.exports = router`

```js
module.exports = router;
```

**What it does:** Makes `router` the value returned by `require("./routes/user.routes")`.

**In this code:** `index.js` receives this router as `userRoutes`.

---

## `res.render()`

```js
res.render("user", { heading: "Users List", users });
```

**What it does:** Renders a view file with data and sends the HTML as the response.

**Parameters:**

| Param  | Type   | Description                                              |
| ------ | ------ | -------------------------------------------------------- |
| `view` | string | View name, without extension: `"user"`.                  |
| `data` | object | Values the template can use as variables.                |

**In this code:** Renders `views/user.ejs` and passes `heading` and `users`. The template uses `users`.

---

## `res.redirect()`

```js
res.redirect("/user");
```

**What it does:** Sends a redirect response (status `302`) that tells the browser to request another URL.

**Parameter:**

| Param  | Type   | Description                |
| ------ | ------ | -------------------------- |
| `path` | string | URL to redirect to.        |

**In this code:** After a user is saved, the browser is sent to `GET /user` to see the updated list.
