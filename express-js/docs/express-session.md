# Express Session

## `Importing the module`

```js
const session = require("express-session");
```

**What it does:** Loads the `express-session` package. It exports the `session` function that creates the session middleware.

**In this code:** The result is stored in `session` and used in `app.use()`.

---

## `session()`

```js
app.use(
  session({
    secret: "my_session_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    },
  }),
);
```

**What it does:** Creates middleware that gives each client a session. The session data is kept on the server (in memory by default). Only a session id is sent to the client in a cookie. It adds `req.session` to the request.

**Parameter:**

| Param     | Type   | Description               |
| --------- | ------ | ------------------------- |
| `options` | object | Settings for the session. |

**Options used:**

| Option              | Type    | Description                                                      |
| ------------------- | ------- | ---------------------------------------------------------------- |
| `secret`            | string  | Key used to sign the session id cookie.                          |
| `resave`            | boolean | If `false`, the session is not saved again when it is unchanged. |
| `saveUninitialized` | boolean | If `false`, a new session with no data is not saved.             |
| `cookie`            | object  | Settings for the session id cookie.                              |

**Cookie options used:**

| Option     | Type    | Description                                               |
| ---------- | ------- | --------------------------------------------------------- |
| `httpOnly` | boolean | The cookie cannot be read by browser JavaScript.          |
| `secure`   | boolean | The cookie is sent only over HTTPS.                       |
| `sameSite` | string  | `"lax"` limits sending the cookie on cross-site requests. |
| `maxAge`   | number  | Cookie lifetime in milliseconds.                          |

**Returns:** function, a middleware `(req, res, next)`.

**In this code:** Added after `cookieParser()` and before the routes. `secure` is `true` only when `NODE_ENV` is `production`. `maxAge` is `15 * 60 * 1000`, which is 15 minutes.

---

## `req.session`

```js
req.session.accessToken = accessToken;
req.session.refreshToken = refreshToken;
```

```js
console.log("session objetc", req.session?.accessToken);
```

**What it does:** An object that holds the session data of the current client. Properties set on it are saved on the server and are available in later requests that carry the same session cookie.

**Returns:** object. It is `undefined` if `session()` is not used, which is why `?.` is used when reading.

**In this code:** The `/login-session` route sets `accessToken` and `refreshToken` on `req.session`. The `/product` route reads `req.session?.accessToken`.

---

## `connect-pg-simple`

```js
const pgSession = require("connect-pg-simple")(session);
```

**What it does:** Loads `connect-pg-simple`, which exports a function. Calling it with `session` returns the `PGStore` class, a session store that saves sessions in a PostgreSQL table.

**Parameter:**

| Param     | Type     | Description                                 |
| --------- | -------- | ------------------------------------------- |
| `session` | function | The `express-session` function (see above). |

**Returns:** class, the PostgreSQL session store.

**In this code:** Stored in `pgSession` and used with `new` to create the store.

---

## `pgSessionStore`

```js
const pgSessionStore = new pgSession({
  pool: pgsqlDB,
  tableName: "sessions",
  createTableIfMissing: true,
});
```

**What it does:** Creates a session store object that reads and writes session data in a PostgreSQL table.

**Parameter:**

| Param     | Type   | Description             |
| --------- | ------ | ----------------------- |
| `options` | object | Settings for the store. |

**Options used:**

| Option                 | Type    | Description                                            |
| ---------------------- | ------- | ------------------------------------------------------ |
| `pool`                 | object  | The `pg` connection pool (`pgsqlDB`) used for queries. |
| `tableName`            | string  | Name of the table that holds sessions.                 |
| `createTableIfMissing` | boolean | If `true`, creates the table when it does not exist.   |

**In this code:** Passed to `session()` as the `store` option.

---

## `session()` with `store` (non-DB vs DB)

```js
app.use(
  session({
    store: pgSessionStore,
    secret: "my_session_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    },
  }),
);
```

**What it does:** Same middleware as above, with the `store` option added. Without `store`, `express-session` uses its default `MemoryStore`. With `store`, session data goes to the given store.

**Side by side:**

| Item                 | Non-DB (default `MemoryStore`) | DB (`pgSessionStore`)       |
| -------------------- | ------------------------------ | --------------------------- |
| `store` option       | Not set                        | `store: pgSessionStore`     |
| Where data is kept   | Server process memory          | PostgreSQL table `sessions` |
| After server restart | Sessions are lost              | Sessions stay               |
| Multiple servers     | Each has its own sessions      | All share the same sessions |
| Memory growth        | Grows with sessions            | Not held in process memory  |
| Extra package        | None                           | `connect-pg-simple`         |

---

## `ttl`

```js
ttl: 15 * 60, // ttl in a seconds
```

**What it does:** Option of `pgSessionStore`. It sets how long a session row lives in the database, in seconds. After that time the row is expired and removed by the store's cleanup.

**In this code:** `15 * 60` (900 in seconds). It matches `maxAge: 15 * 60 * 1000` (9,00,000 in milliseconds) in the cookie options. `ttl` controls the database row. `maxAge` controls the browser cookie.

---

## `cookie.maxAge`

```js
cookie: {
  maxAge: 15 * 60 * 1000, // maxAge in a milliseconds
},
```

**What it does:** Sets the lifetime of the session cookie in the browser, in milliseconds. If it is not set, the cookie is a session cookie.

**With and without `maxAge` (browser behavior):**

| Item                  | No `maxAge` (session cookie)                                             | With `maxAge` (persistent cookie)                |
| --------------------- | ------------------------------------------------------------------------ | ------------------------------------------------ |
| Cookie expiry         | No `Expires` or `Max-Age` is sent                                        | `Expires` and `Max-Age` are sent                 |
| Browser is closed     | Cookie is removed, so the session id is lost                             | Cookie stays until the time ends                 |
| Browser is reopened   | Client looks like a new user, a new session starts                       | Same session continues if the time has not ended |
| After the time ends   | Cookie is kept until the browser closes                                  | Browser deletes the cookie                       |
| Session data in store | Not removed when the browser closes. It stays until the store expires it | Removed when the store expires it (`ttl`)        |

**In this code:** `maxAge` is set, so the cookie survives a browser close for up to 900 seconds. With the PostgreSQL store, the row also expires by `ttl`. If the cookie has no `maxAge`, the store uses its own `ttl` (or a default of one day) for the row.

---

## `req.session.destroy()`

```js
router.post("/logout-session", (req, res) => {
  req.session.destroy(() => {
    res.json({
      msg: "logged out",
    });
  });
});
```

**What it does:** Deletes the session of the current client from the store and removes `req.session`. With `pgSessionStore`, the row is deleted from the `sessions` table.

**Parameter:**

| Param      | Type     | Description                           |
| ---------- | -------- | ------------------------------------- |
| `callback` | function | Called when the session is destroyed. |

**Callback arguments:**

| Arg   | Class              | What it is                                                            |
| ----- | ------------------ | --------------------------------------------------------------------- |
| `err` | Error \| undefined | Set if the store could not delete the session. Not used in this code. |

**In this code:** The `/logout-session` route destroys the session, then sends `{ msg: "logged out" }`. The response is sent inside the callback, after the database delete is done. The cookie is not cleared by this call, but its session id no longer matches any row.
