# Express Validator

## `Importing the module`

```js
const { body, validationResult } = require("express-validator");
```

**What it does:** Loads the `express-validator` library and takes two functions: `body` (builds a validation chain for a field in `req.body`) and `validationResult` (reads the errors after validation).

**In this code:** Used in `routes/auth.js` to check the input of the `/register`, `/login-session` and `/forgot-pass` routes.

---

## `body`

```js
body("email")
  .notEmpty()
  .withMessage("Email is required")
  .bail()
  .isEmail()
  .withMessage("Please enter valid email")
  .normalizeEmail(),
```

**What it does:** Creates a validation chain for one field of `req.body`. Each method added to the chain is one check or one change to the value.

**Parameters:**

| Param     | Type   | Description                                                      |
| --------- | ------ | ---------------------------------------------------------------- |
| `field`   | string | Name of the field in `req.body`.                                 |
| `message` | string | Optional. Default error message for every check in the chain.   |

**Returns:** A validation chain. It is also a middleware function, so it can be placed in a route.

**In this code:** `body("email")`, `body("password")` and `body("confirmPassword")` are used in the arrays `validateRegister`, `validateLogin` and `validateEmail`. `validateEmail` passes a message as the second argument: `body("email", "Email must be provide with valid format")`.

---

## `notEmpty`

```js
body("email")
  .notEmpty()
  .withMessage("Email is required")
```

**What it does:** Fails if the value is an empty string.

**In this code:** Checks that `email` and `password` are sent.

---

## `isEmail`

```js
.isEmail()
.withMessage("Please enter valid email")
```

**What it does:** Fails if the value is not a valid email address.

**In this code:** Checks the format of `email`.

---

## `isLength`

```js
.isLength({ min: 6 })
.withMessage("Password minimum length is 6")
```

**What it does:** Fails if the length of the string is outside the given range.

**Parameter:**

| Param     | Type   | Description                                       |
| --------- | ------ | ------------------------------------------------- |
| `options` | object | `min` and `max` length. Only `min` is used here. |

**In this code:** `password` must have at least 6 characters.

---

## `withMessage`

```js
.notEmpty()
.withMessage("Email is required")
```

**What it does:** Sets the error message for the check just before it in the chain.

**Parameter:**

| Param     | Type   | Description                           |
| --------- | ------ | ------------------------------------- |
| `message` | string | Message stored in the error `msg`.    |

**In this code:** Gives each check its own message, such as `Password is required`.

---

## `bail`

```js
.notEmpty()
.withMessage("Email is required")
.bail()
.isEmail()
```

**What it does:** Stops the chain at the first failed check before it. Checks after `.bail()` do not run.

**In this code:** Used in `validateRegister`. An empty `email` gives only `Email is required`, not also `Please enter valid email`. In `validateLogin` the `.bail()` lines are commented out, so all checks run and one field can return several errors.

---

## `normalizeEmail`

```js
.isEmail()
.withMessage("Please enter valid email")
.normalizeEmail(),
```

**What it does:** A sanitizer. It changes the value in `req.body` to a standard email form (for example, lowercase domain).

**In this code:** The cleaned `email` is what the route later reads from `req.body`.

---

## `trim`

```js
.isLength({ min: 6 })
.withMessage("Password minimum length is 6")
.trim(),
```

**What it does:** A sanitizer. It removes spaces from the start and end of the value.

**In this code:** The `password` is trimmed after the length check, and the trimmed value is saved in `req.body.password`.

---

## `custom`

```js
body("confirmPassword").custom((value, { req }) => {
  if (value !== req.body.password) {
    throw new Error("Confirm password not match");
  }

  return true;
}),
```

**What it does:** Runs your own check. The check fails if the function throws an error or returns a falsy value.

**Parameter:**

| Param       | Type     | Description               |
| ----------- | -------- | ------------------------- |
| `validator` | function | The custom check function. |

| Arg     | Class    | What it is                                            |
| ------- | -------- | ----------------------------------------------------- |
| `value` | string   | The value of the field (`confirmPassword`).           |
| `meta`  | object   | Extra data. `{ req }` takes the request from it.      |

**In this code:** Fails with `Confirm password not match` when `confirmPassword` is different from `req.body.password`.

---

## `validateRegister`, `validateLogin` and `validateEmail`

```js
const validateRegister = [
  body("email")...,
  body("password")...,
  body("confirmPassword").custom(...),
];
const validateLogin = [
  body("email")...,
  body("password")...,
];
const validateEmail = [
  body("email", "Email must be provide with valid format")
    .notEmpty()
    .isEmail()
    .normalizeEmail(),
  ,
];
```

**What it does:** Each array holds the validation chains for one route. Express runs every chain in the array, in order, before the route handler.

**In this code:**

| Array              | Route             | Checks                                                  |
| ------------------ | ----------------- | ------------------------------------------------------- |
| `validateRegister` | `/register`       | `email`, `password` (min 6) and `confirmPassword` match. |
| `validateLogin`    | `/login-session`  | `email` and `password` (min 6).                         |
| `validateEmail`    | `/forgot-pass`    | `email` format.                                         |

`validateEmail` has an extra `,` after the chain, which leaves an empty slot at the end of the array.

---

## `validationResult`

```js
router.post("/register", validateRegister, (req, res) => {
  const { email, password, confirmPassword } = req.body;

  const error = validationResult(req);
  if (!error.isEmpty()) {
    return res.status(400).json({
      error: error.array(),
    });
  }
```

**What it does:** Collects the errors found by the validation chains for this request.

**Parameter:**

| Param | Type              | Description                       |
| ----- | ----------------- | --------------------------------- |
| `req` | `express.Request` | The request that was validated.   |

**Returns:** A result object.

| Method      | Description                                                          |
| ----------- | -------------------------------------------------------------------- |
| `isEmpty()` | Returns `true` if there are no errors.                               |
| `array()`   | Returns the errors as an array of objects (`type`, `value`, `msg`, `path`, `location`). |

**In this code:** The validation array is placed before the handler in `router.post`. The handler calls `validationResult(req)` first. If there are errors it replies `400` with `{ error: error.array() }` and stops; otherwise it continues to the database query. The same pattern is used in `/login-session` and `/forgot-pass`.
