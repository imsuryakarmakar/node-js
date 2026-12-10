# Cookie Parser

## `Importing the module`

```js
const cookieParser = require("cookie-parser");
```

**What it does:** Loads the `cookie-parser` package. It exports one function that creates the cookie parsing middleware.

**Returns:** a function (`cookieParser`).

**In this code:** The function is imported so it can be passed to `app.use`.

---

## `cookieParser()`

```js
app.use(cookieParser());
```

**What it does:** Creates a middleware that reads the `Cookie` request header, parses it, and puts the result on `req.cookies`.

**Parameters:**

| Param    | Type             | Description                                                   |
| -------- | ---------------- | ------------------------------------------------------------- |
| `secret` | string or array  | Optional. Secret used to read signed cookies into `req.signedCookies`. |
| `options`| object           | Optional. Options passed to the cookie decode step.           |

**Returns:** a middleware function `(req, res, next)`.

**In this code:** Called with no arguments, so only `req.cookies` is filled. It is added after `cors()` and before the routes, so every route can read cookies.

---

## `req.cookies`

```js
const accessToken = req.cookies?.accessToken;
```

**What it does:** An object that holds the parsed cookies of the request. Each cookie name is a key and its value is a string.

**Returns:** object (`{}` if the request has no cookies). It is `undefined` if `cookieParser()` is not used, which is why `?.` is used here.

**In this code:** Reads the `accessToken` cookie in the `/product` route.
