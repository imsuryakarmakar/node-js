# Common

## `Importing the module`

```js
const userRoutes = require("./routes/user.routes");
const userController = require("../controllers/user.controller");
const User = require("../models/user.model");
```

**What it does:** Loads local files as modules. `require` returns whatever the file sets in `module.exports`.

**Parameter:**

| Param  | Type   | Description                                   |
| ------ | ------ | --------------------------------------------- |
| `path` | string | Relative path to the file, `.js` can be left out. |

**Returns:** The exported value of the file.

**In this code:** Each MVC layer imports the next one: `index.js` gets the routes, the routes get the controller, and the controller gets the model.

---

## `users`

```js
const users = [];
```

**What it does:** An array that holds all saved users in memory.

**In this code:** Works as the data store of the model. It is not exported, so only `User` can use it. Data is lost when the server restarts.

---

## `User`

```js
module.exports = class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  saveUser() {
    users.push(this);
  }

  static fetchUsers() {
    return users;
  }
};
```

**What it does:** The Model of the project. It describes a user and handles saving and reading users.

**Parameters (constructor):**

| Param   | Type   | Description    |
| ------- | ------ | -------------- |
| `name`  | string | User name.     |
| `email` | string | User email.    |

| Member         | Type            | Description                                         |
| -------------- | --------------- | --------------------------------------------------- |
| `name`         | string property | Set from the constructor.                           |
| `email`        | string property | Set from the constructor.                           |
| `saveUser()`   | method          | Adds the current user (`this`) to the `users` array. |
| `fetchUsers()` | static method   | Returns the `users` array. Called on the class.     |

**Returns:** `saveUser()` returns nothing. `fetchUsers()` returns an array of `User` objects.

**In this code:** The class is exported directly, so `require` gives the class itself.

---

## `getUsersPage`

```js
module.exports.getUsersPage = (req, res) => {
  const users = User.fetchUsers();
  res.render("user", { heading: "Users List", users });
};
```

**What it does:** Controller function for `GET /user`. It gets the users from the model and renders the view.

**Parameters:**

| Param | Type   | Description                      |
| ----- | ------ | -------------------------------- |
| `req` | object | The request.                     |
| `res` | object | The response used to send HTML.  |

**In this code:** Calls `User.fetchUsers()` for the data, then sends it to the `user` view.

---

## `createUser`

```js
module.exports.createUser = (req, res) => {
  const user = new User(req.body.name, req.body.email);
  user.saveUser();
  res.redirect("/user");
};
```

**What it does:** Controller function for `POST /user`. It creates a user from the form data, saves it, and redirects.

**Parameters:**

| Param | Type   | Description                                              |
| ----- | ------ | -------------------------------------------------------- |
| `req` | object | The request. `req.body` holds the form fields.           |
| `res` | object | The response used to redirect.                           |

**In this code:** Reads `name` and `email` from `req.body`, builds a `User`, calls `saveUser()`, then redirects to `/user`.
