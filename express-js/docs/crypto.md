# Crypto

## `Importing the module`

```js
const crypto = require("crypto");
```

**What it does:** Loads the built-in Node.js `crypto` module, which gives cryptographic functions such as secure random data.

**In this code:** Used in `routes/auth.js` to create password reset tokens.

---

## `crypto.randomBytes`

```js
const token = crypto.randomBytes(32).toString("hex");
```

**What it does:** Creates cryptographically strong random bytes.

**Parameter:**

| Param  | Type   | Description                   |
| ------ | ------ | ----------------------------- |
| `size` | number | Number of bytes to generate. |

**Returns:** A `Buffer` with `size` random bytes (when no callback is given).

**In this code:** Creates 32 random bytes for the reset token in the `/forgot-pass` route.

---

## `buffer.toString("hex")`

```js
const token = crypto.randomBytes(32).toString("hex");
```

**What it does:** Converts a `Buffer` into a string using the given encoding.

**Parameter:**

| Param      | Type   | Description                                   |
| ---------- | ------ | --------------------------------------------- |
| `encoding` | string | Output format. `"hex"` gives 2 characters per byte. |

**Returns:** A string.

**In this code:** Turns the 32 random bytes into a 64-character hex string `token`, which is saved in `users.reset_token` and sent in the reset email.
