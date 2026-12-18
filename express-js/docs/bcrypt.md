# Bcrypt

## `Importing the module`

```js
const bcrypt = require("bcrypt");
```

**What it does:** Loads the `bcrypt` library, which hashes and checks passwords.

**In this code:** `bcrypt` is used in `routes/auth.js` for the register and login routes.

---

## `bcrypt.hash`

```js
return bcrypt.hash(password, 12).then((hashedPass) => {
  // INSERT INTO public.users ...
});
```

**What it does:** Turns a plain password into a salted hash. The plain password is never stored.

**Parameters:**

| Param        | Type   | Description                                                  |
| ------------ | ------ | ------------------------------------------------------------ |
| `data`       | string | The plain password.                                          |
| `saltRounds` | number | Cost factor. A higher number is slower and harder to attack. |

**Returns:** A `Promise` that resolves with the hash string.

**In this code:** The `/register` route hashes `password` with 12 salt rounds, then saves `hashedPass` in the `password` column of `users`.

---

## `bcrypt.compare`

```js
return bcrypt.compare(password, hash).then((isMatch) => {
  if (!isMatch) {
    return res.status(401).json({ msg: "incorrect credentials" });
  }
  req.session.user = safeUser;
  res.json({ data: safeUser, msg: "user logged in" });
});
```

**What it does:** Checks a plain password against a stored hash.

**Parameters:**

| Param  | Type   | Description                  |
| ------ | ------ | ---------------------------- |
| `data` | string | The plain password to check. |
| `hash` | string | The stored hash.             |

**Returns:** A `Promise` that resolves with `true` if they match, otherwise `false`.

**In this code:** The `/login-session` route compares the submitted `password` with the `hash` from the database. On a match, it saves `safeUser` (the user without the password) in `req.session.user`.
