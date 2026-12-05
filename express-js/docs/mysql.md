# MySQL

## `Importing the module`

```js
const mysql = require("mysql2/promise");
```

**What it does:** Loads the `mysql2` package in promise mode.

**Returns:** The `mysql` module object, which contains `createPool`.

**In this code:** Used in `libs/database/mysql-db.js` to create the connection pool. The pool is then imported as `mysqlDB` in `index.js` and `routes/product.js`.

## `mysql.createPool`

```js
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  port: process.env.MYSQL_PORT,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASS,
  database: process.env.MYSQL_DB,
});
```

**What it does:** Creates a pool of reusable MySQL connections.

**Parameters:**

| Param      | Type   | Description                          |
| ---------- | ------ | ------------------------------------ |
| `host`     | string | MySQL server host.                   |
| `port`     | string | MySQL server port.                   |
| `user`     | string | MySQL user name.                     |
| `password` | string | Password for the MySQL user.         |
| `database` | string | Name of the database to connect to.  |

**Returns:** A `Pool` object.

**In this code:** The values come from `.env` through `process.env`. The pool is exported with `module.exports = pool`.

## `getConnection`

```js
mysqlDB
  .getConnection()
  .then((connection) => {
    console.log("Mysql database connected.");
    connection.release();
  })
  .catch((err) => console.log(err));
```

**What it does:** Takes one connection from the pool to check that the database is reachable.

**Returns:** A `Promise` that resolves with a `PoolConnection`.

**In this code:** Runs at startup in `index.js`. On success it logs `Mysql database connected.` and releases the connection back to the pool with `connection.release()`; on failure it logs the error.

## `execute`

```js
mysqlDB
  .execute("SELECT * FROM products")
  .then(([rows]) => {
    res.send({
      data: rows,
    });
  })
  .catch((err) => console.log(err));
```

**What it does:** Runs a SQL statement using a prepared statement.

**Parameter:**

| Param | Type   | Description          |
| ----- | ------ | -------------------- |
| `sql` | string | The SQL to execute.  |

**Returns:** A `Promise` that resolves with an array of `[rows, fields]`.

**In this code:** Used by the `GET /product/mysql` route in `routes/product.js`. It selects all rows from `products` and sends them as `{ data: rows }`. Errors are only logged, so the request gets no response on failure.
