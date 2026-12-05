# dotenv

## `dotenv.config()`

```js
require("dotenv").config();
```

**What it does:** Reads the `.env` file and copies its variables into `process.env`.

**Returns:** An object with `parsed` (the loaded variables) and `error` (if loading failed).

**In this code:** Called in `index.js` before the database modules are imported, so their `process.env.MYSQL_*` and `process.env.PGSQL_*` values are available when the pools are created.
