# Error Middleware

## `app.use(error middleware)`

```js
// error-handling middleware
app.use((error, req, res, next) => {
  console.log("Error Middleware; ", error);
  res.status(500).json({
    msg: "Something went wrong",
    error: error,
  });
});
```

**What it does:** Registers an error-handling middleware. Express knows it is an error handler because the callback has four arguments. It runs when `next(error)` is called with an argument or when a handler throws.

**Parameter:**

| Param      | Type     | Description                                   |
| ---------- | -------- | --------------------------------------------- |
| `callback` | function | Error-handling function with four parameters. |

| Arg     | Class      | What it is                                |
| ------- | ---------- | ----------------------------------------- |
| `error` | `Error`    | The error passed to `next(error)`.        |
| `req`   | `Request`  | The request object.                       |
| `res`   | `Response` | The response object.                      |
| `next`  | function   | Passes control to the next error handler. |

**In this code:** It is placed after all routes and before `app.listen`. It logs the error with `console.log`, then replies with status `500` and a JSON body holding `msg` (`"Something went wrong"`) and `error` (the error object).

---

## `.catch` with `next(newErr)` (promise based)

```js
router.get("/product/mysql", (req, res, next) => {
  mysqlDB
    .execute("SELECT * FROM products")
    .then(([rows]) => {
      res.send({
        data: rows,
      });
    })
    .catch((err) => {
      const newErr = new Error("Faild to connect database");
      newErr.httpStatusCode = 500;
      newErr.errorStack = err;
      next(newErr);
    });
});
```

**What it does:** Handles a rejected promise with `.catch`. The callback builds a new `Error` and passes it to `next`, which sends it to the error middleware.

**Parameter:**

| Param      | Type     | Description                              |
| ---------- | -------- | ---------------------------------------- |
| `callback` | function | Runs when the promise chain is rejected. |

| Arg   | Class   | What it is                   |
| ----- | ------- | ---------------------------- |
| `err` | `Error` | The error from the database. |

**In this code:** `newErr` gets a custom message, `httpStatusCode` set to `500`, and `errorStack` holding the original `err`. `next(newErr)` forwards it to the error middleware.

---

## `try/catch` with `next(newErr)` (async/await based)

```js
router.get("/product/pgsql", async (req, res, next) => {
  try {
    const { rows } = await pgsqlDB.query("SELECT * FROM products");
    res.send({
      data: rows,
    });
  } catch (err) {
    const newErr = new Error("Faild to connect database");
    newErr.httpStatusCode = 500;
    newErr.errorStack = err;
    next(newErr);
  }
});
```

**What it does:** Uses `await` inside `try`. If the awaited promise rejects, execution jumps to `catch`, where the error is passed to `next`.

**Parameters:**

| Param      | Type     | Description                                 |
| ---------- | -------- | ------------------------------------------- |
| `path`     | string   | Route path, `"/product/pgsql"`.             |
| `callback` | function | Async handler with `req`, `res` and `next`. |

| Arg    | Class      | What it is                                |
| ------ | ---------- | ----------------------------------------- |
| `req`  | `Request`  | The request object.                       |
| `res`  | `Response` | The response object.                      |
| `next` | function   | Passes the error to the error middleware. |

**In this code:** The rows from `pgsqlDB.query` are sent as `data`. On failure, the same `newErr` shape as the promise version is created (`httpStatusCode` `500`, `errorStack` as the original error) and passed to `next(newErr)`.

---

## `throw new Error` in `try/catch` (sync)

```js
router.get("/product", isAuth, (req, res) => {
  const { type } = req.query;

  try {
    if (type) {
      const filterProducts = products.filter((item) => item.type === type);
      return res.send(filterProducts);
    }
    return res.send(products);
  } catch (err) {
    throw new Error(err);
  }
});
```

**What it does:** Throws a new `Error` from inside `catch`. In a synchronous handler, Express catches a thrown error and passes it to the error middleware.

**Parameter:**

| Param         | Type              | Description                          |
| ------------- | ----------------- | ------------------------------------ |
| `err` (`new Error(err)`) | any | The caught value, used as the message. |

**In this code:** The handler is sync and has no `next` parameter. The thrown error reaches the `app.use((error, req, res, next) => …)` middleware, which replies with `500`.

---

## Errors in Express 5 (`throw` and `next(error)`)

```js
// sync: throw
throw new Error(err);

// sync or async: next(error)
next(newErr);
```

**What it does:** In Express 5 (`"express": "^5.3.0"`), both ways reach the error-handling middleware, for sync and async handlers:

| Way                 | Sync handler | Async handler                                           |
| ------------------- | ------------ | ------------------------------------------------------- |
| `throw error`       | Goes to error middleware. | Goes to error middleware (the rejected promise is caught by Express 5). |
| `next(error)`       | Goes to error middleware. | Goes to error middleware.                               |

**In this code:** `/product` uses `throw`, `/product/mysql` and `/product/pgsql` use `next(newErr)`. All three end in the same error middleware. In Express 4, a `throw` inside an async handler was not caught and needed `next(error)`.
