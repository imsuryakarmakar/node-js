# Is Auth Middleware

## `isAuth`

```js
module.exports = (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({
      msg: "unauthorized access",
    });
  }
  next();
};
```

**What it does:** A middleware that lets a request continue only if a user is logged in through the session.

**Parameters:**

| Param  | Type     | Description                                |
| ------ | -------- | ------------------------------------------ |
| `req`  | object   | The request. Holds `req.session`.          |
| `res`  | object   | The response.                              |
| `next` | function | Passes control to the next handler.        |

**In this code:** If `req.session.user` is missing, it sends status `401` with `{ msg: "unauthorized access" }`. Otherwise it calls `next()`.

---

## `isAuth` on a route

```js
const isAuth = require("../middleware/is-auth");

router.get("/product", isAuth, (req, res) => {
```

**What it does:** Puts `isAuth` before the route handler, so the handler runs only for logged-in users.

**In this code:** `GET /product` in `routes/product.js` is protected. The old check of `req.cookies?.accessToken` and `req.session?.accessToken` inside the handler was removed.
