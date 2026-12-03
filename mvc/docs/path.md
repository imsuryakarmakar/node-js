# Path

## `Importing the module`

```js
const path = require("node:path");
```

**What it does:** Loads the built-in `path` module. The `node:` prefix shows it is a core module.

**In this code:** Used to build the path of the `views` folder.

---

## `path.join()`

```js
path.join(__dirname, "views")
```

**What it does:** Joins path parts into one path using the correct separator for the operating system.

**Parameters:**

| Param      | Type   | Description                                              |
| ---------- | ------ | -------------------------------------------------------- |
| `...paths` | string | Path parts to join. Here `__dirname` and `"views"`.      |

**Returns:** string, the joined path.

**In this code:** Gives the absolute path of the `views` folder next to `index.js`.
