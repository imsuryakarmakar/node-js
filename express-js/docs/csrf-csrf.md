# CSRF (csrf-csrf)

## `Importing the module`

```js
const { doubleCsrf } = require("csrf-csrf");
```

**What it does:** Loads the `csrf-csrf` package and takes out `doubleCsrf`, the function that builds the CSRF protection.

**In this code:** Used in `middleware/csrf.js`.

---

## `doubleCsrf`

```js
const {
  invalidCsrfTokenError,
  generateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET || "fallback_dev_csrf_secret",
  // ...options
});
```

**What it does:** Sets up the "double submit cookie" CSRF protection. CSRF means another site makes the browser send a request to this server, and the browser adds the cookies by itself. To stop this, the server needs a token that only its own pages can read. The token is stored in a cookie and must also be sent back in a request header. A different site can make the browser send the cookie, but it cannot read the token to put it in the header.

**Parameter:**

| Param     | Type   | Description                                 |
| --------- | ------ | ------------------------------------------- |
| `options` | object | The settings listed in the topics below.    |

**Returns:** An object with these members.

| Property                | Type     | Description                                                  |
| ----------------------- | -------- | ------------------------------------------------------------ |
| `invalidCsrfTokenError` | object   | The error that is raised when the token is missing or wrong. |
| `generateCsrfToken`     | function | Makes a token and sets the CSRF cookie.                      |
| `doubleCsrfProtection`  | function | Middleware that checks the token.                            |

**In this code:** `getSecret` returns `CSRF_SECRET` from `.env`, or a fallback value for development.

---

## `getSessionIdentifier`

```js
getSessionIdentifier: (req) => {
  if (req.cookies?.["connect.sid"] && req.sessionID) {
    return req.sessionID;
  }
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  return "anonymous";
},
```

**What it does:** Returns a value that identifies the current user. The token is tied to this value, so a token made for one user does not work for another.

**Parameter:**

| Param | Type   | Description  |
| ----- | ------ | ------------ |
| `req` | object | The request. |

**Returns:** string.

**In this code:** For session login, the cookie `connect.sid` (from `express-session`) is set, so it returns `req.sessionID`. For cookie login, it returns the `accessToken` cookie value. If neither exists, it returns `"anonymous"`. These values are read through `req.cookies`, so `cookieParser()` must run before the CSRF middleware.

---

## `cookieName` and `cookieOptions`

```js
cookieName: isProd ? "__Host-psifi.x-csrf-token" : "x-csrf-token",
cookieOptions: {
  httpOnly: true,
  sameSite: "lax",
  secure: isProd,
  path: "/",
},
```

**What it does:** Sets the name and the options of the cookie that holds the CSRF token (the CSRF cookie).

**Options used:**

| Option     | Type    | Description                                                                 |
| ---------- | ------- | --------------------------------------------------------------------------- |
| `httpOnly` | boolean | `true`: JavaScript in the browser cannot read the cookie.                   |
| `sameSite` | string  | `"lax"`: the browser does not send the cookie on cross-site `POST` requests. |
| `secure`   | boolean | `true` only in production: the cookie is sent only over HTTPS.              |
| `path`     | string  | `"/"`: the cookie is sent for every route.                                  |

**In this code:** In production the name is `__Host-psifi.x-csrf-token`. The `__Host-` prefix needs `secure`, `path: "/"` and no `domain`. In development the name is `x-csrf-token`.

---

## `ignoredMethods`

```js
ignoredMethods: ["GET", "HEAD", "OPTIONS"],
```

**What it does:** Lists the HTTP methods that are not checked.

**In this code:** These methods only read data. `POST`, `PUT`, `PATCH` and `DELETE` must have a valid token.

---

## `getCsrfTokenFromRequest`

```js
getCsrfTokenFromRequest: (req) => req.headers["x-csrf-token"],
```

**What it does:** Tells the middleware where to find the token sent by the client.

**Parameter:**

| Param | Type   | Description  |
| ----- | ------ | ------------ |
| `req` | object | The request. |

**Returns:** string or `undefined`. The token from the request header.

**In this code:** The token is read from the `x-csrf-token` header. The middleware compares it with the token in the CSRF cookie. They must match and belong to the same session identifier.

---

## `generateCsrfToken`

```js
router.get("/csrf-token", (req, res) => {
  const csrfToken = generateCsrfToken(req, res, { overwrite: true });
  res.json({ csrfToken });
});
```

**What it does:** Makes a new token, saves it in the CSRF cookie, and returns it.

**Parameters:**

| Param     | Type   | Description                                                              |
| --------- | ------ | ------------------------------------------------------------------------ |
| `req`     | object | The request.                                                             |
| `res`     | object | The response. The cookie is set on it.                                   |
| `options` | object | `overwrite: true` makes a new token even if the cookie already exists.   |

**Returns:** string. The token.

**In this code:** `GET /auth/csrf-token` sends the token in the JSON body and sets the CSRF cookie. The client keeps the token and sends it in the `x-csrf-token` header on each `POST`, `PUT`, `PATCH` or `DELETE` request, with credentials so the cookies go too. `overwrite: true` is used so a new token is made again after login or logout, because the session identifier changes.

---

## `doubleCsrfProtection`

```js
// protect all state-changing routes (POST, PUT, PATCH, DELETE) from CSRF
app.use(doubleCsrfProtection);
```

**What it does:** A middleware that checks the CSRF token on every request that is not in `ignoredMethods`.

**Parameters:**

| Param  | Type     | Description                         |
| ------ | -------- | ----------------------------------- |
| `req`  | object   | The request.                        |
| `res`  | object   | The response.                       |
| `next` | function | Passes control to the next handler. |

**In this code:** It is added in `index.js` after `express.json()` and before the route files. For each checked request it:

1. Reads the token from the `x-csrf-token` header.
2. Reads the CSRF cookie.
3. Gets the session identifier from `getSessionIdentifier`.
4. Calls `next()` if the header token and the cookie match for that identifier. Otherwise it raises `invalidCsrfTokenError`.

---

## `csrfErrorHandler`

```js
const csrfErrorHandler = (err, req, res, next) => {
  if (err === invalidCsrfTokenError || err?.code === "EBADCSRFTOKEN") {
    return res.status(403).json({
      msg: "Invalid or missing CSRF token",
    });
  }
  return next(err);
};
```

**What it does:** An error-handling middleware. It turns a CSRF error into a `403` response.

**Parameters:**

| Param  | Type     | Description                            |
| ------ | -------- | -------------------------------------- |
| `err`  | Error    | The error raised earlier.              |
| `req`  | object   | The request.                           |
| `res`  | object   | The response.                          |
| `next` | function | Passes the error on to the next handler. |

**In this code:** Added with `app.use(csrfErrorHandler)` after the route files. A CSRF error gets `403` with `{ msg: "Invalid or missing CSRF token" }`. Any other error goes on with `next(err)`.
