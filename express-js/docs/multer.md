# Multer

## `Importing the module`

```js
const multer = require("multer");
```

**What it does:** Loads `multer`, a middleware for handling `multipart/form-data` (file uploads).

**In this code:** Imported in `routes/product.js` to create upload middleware and in `index.js` to check for `multer.MulterError`.

---

## `multer.diskStorage`

```js
const storageCongig = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
```

**What it does:** Creates a storage engine that saves uploaded files on disk and lets you choose the folder and file name.

**Parameter:**

| Param     | Type     | Description                                    |
| --------- | -------- | ---------------------------------------------- |
| `options` | `Object` | Holds the `destination` and `filename` functions. |

**Returns:** A storage engine object, used as the `storage` option of `multer()`.

**In this code:** Files are saved in the `uploads` folder. The file name is `Date.now()`, a `-`, and the original file name. The same storage is used for single and multiple file uploads.

**Callback (`destination` and `filename`):**

| Arg    | Class                 | What it is                                              |
| ------ | --------------------- | ------------------------------------------------------- |
| `req`  | `express.Request`     | The current request.                                    |
| `file` | `Object`              | File info (`originalname`, `mimetype`, and others).     |
| `cb`   | `Function`            | `cb(error, value)`. Pass `null` as the error, then the folder or file name. |

---

## `fileFilterConfig`

```js
const fileFilterConfig = (req, file, cb) => {
  if (
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg" ||
    file.mimetype === "image/jpeg"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};
```

**What it does:** A function for the `fileFilter` option. It decides if a file is accepted or skipped.

**Parameters:**

| Param  | Type                | Description                      |
| ------ | ------------------- | -------------------------------- |
| `req`  | `express.Request`   | The current request.             |
| `file` | `Object`            | The uploaded file info.          |
| `cb`   | `Function`          | `cb(error, acceptFile)`.         |

**In this code:** Only `image/png`, `image/jpg` and `image/jpeg` are accepted (`cb(null, true)`). Other files are skipped (`cb(null, false)`) without an error.

---

## `multer(options)`

```js
const upload = multer({
  // dest: "uploads",
  storage: storageCongig,
  fileFilter: fileFilterConfig,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
  },
});
```

**What it does:** Creates a multer instance that gives upload middleware such as `single()` and `array()`.

**Parameter:**

| Param     | Type     | Description                                                |
| --------- | -------- | ---------------------------------------------------------- |
| `options` | `Object` | Settings: `storage`, `fileFilter`, `limits`, `dest`.       |

**Returns:** A multer instance (`upload`).

**In this code:** One instance, `upload`, is used for both single and multiple file routes. `storage` sets where files go, `fileFilter` limits file types, and `limits.fileSize` sets the max file size in bytes (2 MB). `dest` is commented out.

---

## `upload.single`

```js
router.post("/product", upload.single("image"), (req, res) => {
  console.log(req.file);
  products.push(req.body);
  res.send(products);
});
```

**What it does:** Middleware that accepts one file from a form field and stores it in `req.file`. Other text fields go to `req.body`.

**Parameter:**

| Param       | Type     | Description                      |
| ----------- | -------- | -------------------------------- |
| `fieldname` | `String` | Name of the form field with the file. |

**Returns:** A middleware function.

**In this code:** The `image` field of `POST /product` is saved, then the handler pushes `req.body` to `products`.

---

## `upload.array`

```js
router.post("/product/images", upload.array("images"), (req, res) => {
  console.log(req.files);
  products.push(req.body);
  res.send(products);
});
```

**What it does:** Middleware that accepts many files from one form field and stores them in `req.files` (an array).

**Parameters:**

| Param       | Type     | Description                                   |
| ----------- | -------- | --------------------------------------------- |
| `fieldname` | `String` | Name of the form field with the files.        |
| `maxCount`  | `Number` | Optional. Max number of files. Not used here. |

**Returns:** A middleware function.

**In this code:** The `images` field of `POST /product/images` is saved.

---

## `multer.MulterError` in a route callback

```js
// file upload error handling
router.post("/upload", (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: "File size must be 2 MB or less.",
      });
    }
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ file: req.file });
  });
});
```

**What it does:** Calls the multer middleware by hand with a callback, so upload errors can be handled inside the route.

**Parameters (callback):**

| Arg   | Class                      | What it is                                  |
| ----- | -------------------------- | ------------------------------------------- |
| `err` | `multer.MulterError`/`Error` | The upload error, or empty if it succeeded. |

**In this code:** `LIMIT_FILE_SIZE` returns status `413` with a message. Any other error returns status `500` with `err.message`. On success it sends the `req.file` object as JSON.

---

## `multer.MulterError` in the error middleware

```js
if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
  return res.status(413).json({
    error: "File size must be 2 MB or less.",
  });
}
```

**What it does:** Checks inside the Express error-handling middleware if the error came from multer and the file was too large.

**In this code:** When a route using `upload.single()` or `upload.array()` has a file over `limits.fileSize`, multer passes a `MulterError` with code `LIMIT_FILE_SIZE` to `next`. The check is placed before the generic `500` response in `index.js` and returns status `413`.
