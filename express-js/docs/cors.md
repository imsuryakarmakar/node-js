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

---

## `cors()` with `origin` and `credentials`

```js
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);
```

**What it does:** Creates the `cors` middleware with options. It allows only one origin and lets the browser send cookies on cross-origin requests.

**Parameter:**

| Param     | Type   | Description                          |
| --------- | ------ | ------------------------------------ |
| `options` | object | Settings for the CORS headers.       |

**Options used:**

| Option        | Type    | Description                                                                             |
| ------------- | ------- | --------------------------------------------------------------------------------------- |
| `origin`      | string  | The one origin that is allowed. It sets `Access-Control-Allow-Origin`.                  |
| `credentials` | boolean | `true` sets `Access-Control-Allow-Credentials`, so cookies and sessions can be used.    |

**In this code:** The origin is `CLIENT_ORIGIN` from `.env`, or `http://localhost:5173`. `credentials: true` is needed so the browser sends `connect.sid` and the CSRF cookie. The browser does not accept `credentials` with `origin: "*"`, so a fixed origin is used. The client must also send requests with credentials.
