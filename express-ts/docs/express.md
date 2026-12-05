# Express

## `Importing the module`

```ts
import express from "express";
```

**What it does:** Loads the default export of the `express` package.

**In this code:** Binds the `express` factory function so it can create the application.

---

## `Importing the type definitions`

```ts
import type { Request, Response } from "express";
```

**What it does:** Imports only the TypeScript types `Request` and `Response` from `express`.

**In this code:** Types the two arguments of the route handler. The import is removed from the compiled output because it is a type-only import.

---

## `express()`

```ts
const app = express();
```

**What it does:** Creates an Express application object.

**Returns:** An Express application that holds routes and middleware.

**In this code:** Stores the application in `app`, which is used to register the route and start the server.

---

## `app.get()`

```ts
app.get("/health", (req: Request, res: Response) => {
  res.send({ msg: "ok" });
});
```

**What it does:** Registers a handler for HTTP `GET` requests on a path.

**Parameters:**

| Param     | Type     | Description                        |
| --------- | -------- | ---------------------------------- |
| `path`    | string   | The route path, here `/health`.    |
| `handler` | function | The function called for the route. |

**Callback arguments:**

| Arg   | Class      | What it is                  |
| ----- | ---------- | --------------------------- |
| `req` | `Request`  | The incoming HTTP request.  |
| `res` | `Response` | The outgoing HTTP response. |

**Returns:** The `app` object.

**In this code:** Responds to `GET /health` by sending `{ msg: "ok" }`.

---

## `res.send()`

```ts
res.send({ msg: "ok" });
```

**What it does:** Sends the HTTP response body to the client.

**Parameter:**

| Param  | Type   | Description                                 |
| ------ | ------ | ------------------------------------------- |
| `body` | object | The data to send; objects are sent as JSON. |

**Returns:** The `Response` object.

**In this code:** Sends `{ msg: "ok" }` with a JSON content type.

---

## `app.listen()`

```ts
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
```

**What it does:** Starts an HTTP server that listens for connections on a port.

**Parameters:**

| Param      | Type     | Description                              |
| ---------- | -------- | ---------------------------------------- |
| `port`     | number   | The port to listen on, here `3000`.      |
| `callback` | function | Called once the server starts listening. |

**Returns:** The underlying `http.Server` object.

**In this code:** Starts the server on port `3000` and logs the local URL when it is ready.
