# PostgreSQL

## `Importing the module`

```js
const { Pool } = require("pg");
```

**What it does:** Loads the `pg` package and takes its `Pool` class.

**In this code:** Used in `libs/database/pgsql-db.js` to create the connection pool. The pool is then imported as `pgsqlDB` in `index.js` and `routes/product.js`.

## `Pool`

```js
const pool = new Pool({
  host: process.env.PGSQL_HOST,
  port: process.env.PGSQL_PORT,
  user: process.env.PGSQL_USER,
  password: process.env.PGSQL_PASS,
  database: process.env.PGSQL_DB,
});
```

**What it does:** Creates a pool of reusable PostgreSQL connections.

**Parameters:**

| Param      | Type   | Description                            |
| ---------- | ------ | -------------------------------------- |
| `host`     | string | PostgreSQL server host.                |
| `port`     | string | PostgreSQL server port.                |
| `user`     | string | PostgreSQL user name.                  |
| `password` | string | Password for the PostgreSQL user.      |
| `database` | string | Name of the database to connect to.    |

**Returns:** A `Pool` object.

**In this code:** The values come from `.env` through `process.env`. The pool is exported with `module.exports = pool`.

## `connect`

```js
pgsqlDB
  .connect()
  .then((client) => {
    console.log("Pgsql database connected.");
    client.release();
  })
  .catch((err) => console.log(err));
```

**What it does:** Takes one client from the pool to check that the database is reachable.

**Returns:** A `Promise` that resolves with a `PoolClient`.

**In this code:** Runs at startup in `index.js`. On success it logs `Pgsql database connected.` and releases the client back to the pool with `client.release()`; on failure it logs the error.

## `query`

```js
pgsqlDB
  .query("SELECT * FROM products")
  .then(({ rows }) => {
    res.send({
      data: rows,
    });
  })
  .catch((err) => console.log(err));
```

**What it does:** Runs a SQL query on a connection from the pool.

**Parameter:**

| Param | Type   | Description         |
| ----- | ------ | ------------------- |
| `sql` | string | The SQL to run.     |

**Returns:** A `Promise` that resolves with a result object. The result has a `rows` property.

**In this code:** Used by the `GET /product/pgsql` route in `routes/product.js`. It selects all rows from `products` and sends them as `{ data: rows }`. Errors are only logged, so the request gets no response on failure.

---

## `query` with values (`$1`, `$2` placeholders)

```js
pgsqlDB
  .query("SELECT * FROM users WHERE email = $1", [email])
```

**What it does:** Runs a parameterized query. Each `$n` in the SQL is replaced by the item at position `n` in the values array. `pg` sends the values separately from the SQL, so user input cannot change the SQL (protects against SQL injection).

**Parameters:**

| Param    | Type   | Description                                              |
| -------- | ------ | -------------------------------------------------------- |
| `sql`    | string | The SQL with `$1`, `$2`, ... placeholders.              |
| `values` | array  | Values for the placeholders, in order (`$1` is index 0). |

**Returns:** A `Promise` that resolves with a result object. `rows` is an array of the returned rows.

**In this code:** Every query in `routes/auth.js` uses placeholders for `email`, `token`, `hashedPass` and `expTime`.

---

## `SELECT * FROM users WHERE email = $1`

```js
pgsqlDB
  .query("SELECT * FROM users WHERE email = $1", [email])
  .then(({ rows }) => {
    if (rows.length > 0) {
      return res.status(409).json({
        msg: "user already exists",
      });
    }
```

**What it does:** Reads rows from a table. `*` means all columns. `WHERE` keeps only the rows that match the condition.

| Part                | Description                               |
| ------------------- | ----------------------------------------- |
| `SELECT *`          | Return every column.                      |
| `FROM users`        | Read from the `users` table.              |
| `WHERE email = $1`  | Keep only the row whose `email` is `$1`. |

**Returns:** `rows` with the matching users. An empty array means no match.

**In this code:** Used in `/register` (if a row exists, reply `409`), `/login-session` (gets the user and the password hash) and `/forgot-pass` (checks that the user exists).

---

## `INSERT INTO ... VALUES ... RETURNING`

```js
return pgsqlDB
  .query(
    "INSERT INTO public.users (email, password) VALUES($1, $2) RETURNING id, email",
    [email, hashedPass],
  )
```

**What it does:** Adds a new row to a table.

| Part                                 | Description                                          |
| ------------------------------------ | ---------------------------------------------------- |
| `INSERT INTO public.users`           | Insert into the `users` table in the `public` schema. |
| `(email, password)`                  | The columns to fill.                                 |
| `VALUES($1, $2)`                     | The values for those columns, in the same order.     |
| `RETURNING id, email`                | Send back these columns of the new row.             |

**Returns:** `rows` with one row holding `id` and `email` of the new user.

**In this code:** The `/register` route saves `email` and `hashedPass`, then replies `201` with `rows[0]`. The password hash is not returned because it is not in `RETURNING`.

---

## `SELECT id, email FROM users WHERE email = $1`

```js
pgsqlDB
  .query("SELECT id, email FROM users WHERE email = $1", [email])
  .then(({ rows }) => {
    res.json({
      data: rows[0],
    });
  })
```

**What it does:** Reads only the listed columns instead of all columns.

**Returns:** `rows` with objects that have only `id` and `email`.

**In this code:** The `/me` route gets the logged-in user by the `email` in `req.session.user` and sends `rows[0]`. The `password` column is never read.

---

## `UPDATE ... SET ... WHERE ... RETURNING`

```js
return pgsqlDB
  .query(
    "UPDATE users SET reset_token = $1, rest_exp_time = $2 WHERE email = $3 RETURNING email, reset_token, rest_exp_time",
    [token, expTime, email],
  )
```

**What it does:** Changes column values in existing rows.

| Part                                              | Description                                  |
| ------------------------------------------------- | -------------------------------------------- |
| `UPDATE users`                                    | Change rows in the `users` table.            |
| `SET reset_token = $1, rest_exp_time = $2`        | New values for these columns.                |
| `WHERE email = $3`                                | Change only the row with this `email`.       |
| `RETURNING email, reset_token, rest_exp_time`     | Send back these columns of the changed rows. |

**Returns:** `rows` with the changed rows. Without `WHERE`, every row in the table is changed.

**In this code:** The `/forgot-pass` route saves the reset `token` and the expiry `expTime` for the user with `email`.

---

## `WHERE ... AND rest_exp_time > NOW()`

```js
pgsqlDB
  .query(
    "SELECT * FROM users WHERE reset_token = $1 AND rest_exp_time > NOW()",
    [token],
  )
```

**What it does:** `AND` joins two conditions, and a row must match both. `NOW()` is a PostgreSQL function that returns the current date and time.

**Returns:** `rows` with users whose token matches and has not expired.

**In this code:** The `/reset-pass` route finds the user with `reset_token` equal to `token` only if `rest_exp_time` is still in the future. An expired token gives an empty `rows`.

---

## `SET column = NULL`

```js
return pgsqlDB
  .query(
    "UPDATE users SET password = $1, reset_token = NULL, rest_exp_time = NULL RETURNING id, email",
    [hashedPass],
  )
```

**What it does:** `NULL` means "no value". Setting a column to `NULL` clears it.

**Returns:** `rows` with `id` and `email` of the changed rows.

**In this code:** The `/reset-pass` route saves the new `hashedPass` and clears `reset_token` and `rest_exp_time`, so the same token cannot be used again. This `UPDATE` has no `WHERE`, so it changes every row in `users`.
