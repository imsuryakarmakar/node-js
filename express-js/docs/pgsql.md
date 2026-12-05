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
