# CORS

## `Importing the module`

```js
const cors = require("cors");
```

**What it does:** Loads the `cors` package and stores the exported function in `cors`.

**Returns:** a function that creates CORS middleware. It also has properties such as `cors.origin` for reference.

**In this code:** The function is imported so it can be passed to `app.use`.

---

## `cors()`

```js
app.use(cors());
```

**What it does:** Creates the `cors` middleware with the default options and adds it to the app.

**Returns:** a middleware function `(req, res, next)` that adds the CORS headers and handles preflight requests.

**In this code:** Added near the top of the app, before the template engine, routes, and other middleware. With no options, it allows every origin, uses its default method list, and answers `OPTIONS` preflight requests by default.
