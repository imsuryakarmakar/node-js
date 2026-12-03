# EJS

## `<% if %>`

```ejs
<% if (users.length) { %>
  ...
<% } else { %>
  <p>No users found.</p>
<% } %>
```

**What it does:** `<% %>` runs JavaScript in the template without printing anything. Here it makes an `if / else` block.

**In this code:** If `users` has items the list is shown. Otherwise the page shows `No users found.`

---

## `<%= %>`

```ejs
<li>Name: <%= user.name %>, Email: <%= user.email %></li>
```

**What it does:** Prints the value of a JavaScript expression into the HTML. The value is HTML-escaped.

**In this code:** Prints `name` and `email` of each user inside a `li`. `users` comes from `res.render`.

---

## `users.map()`

```ejs
<% users.map(user => { %>
  <li>Name: <%= user.name %>, Email: <%= user.email %></li>
<% }) %>
```

**What it does:** Loops over the `users` array. The template output between the tags is repeated for each item.

**Parameter:**

| Param      | Type     | Description                               |
| ---------- | -------- | ----------------------------------------- |
| `callback` | function | Called once for each user in the array.   |

| Arg    | Class  | What it is                     |
| ------ | ------ | ------------------------------ |
| `user` | `User` | The current user from `users`. |

**In this code:** Creates one `li` for each user.

---

## `<form>`

```html
<form action="/user" method="POST">
```

**What it does:** An HTML form. On submit the browser sends its fields to the `action` URL using the `method`.

**In this code:** Sends `name` and `email` with `POST /user`. The input `name` attributes become the keys of `req.body`.
