const express = require("express");
const multer = require("multer");

const mysqlDB = require("../libs/database/mysql-db");
const pgsqlDB = require("../libs/database/pgsql-db");
const isAuth = require("../middleware/is-auth");

const router = express.Router();

const storageCongig = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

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

const upload = multer({
  // dest: "uploads",
  storage: storageCongig,
  fileFilter: fileFilterConfig,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
  },
});

let products = [
  {
    id: 1,
    name: "Iphone 18",
    type: "phone",
  },
  {
    id: 2,
    name: "Macbook",
    type: "laptop",
  },
  {
    id: 3,
    name: "Iphone 17",
    type: "phone",
  },
];

router.get("/product", isAuth, (req, res) => {
  console.log("cookie headers", req.headers.cookie);
  console.log("cookies objetc", req.cookies?.accessToken);
  console.log("session objetc", req.session?.user);

  // recive query params
  const { type } = req.query;

  try {
    if (type) {
      const filterProducts = products.filter((item) => item.type === type);
      return res.send(filterProducts);
    }
    return res.send(products);
  } catch (err) {
    throw new Error(err);
  }
});

router.get("/product/mysql", (req, res, next) => {
  mysqlDB
    .execute("SELECT * FROM products")
    .then(([rows]) => {
      res.send({
        data: rows,
      });
    })
    .catch((err) => {
      const newErr = new Error("Faild to connect database");
      newErr.httpStatusCode = 500;
      newErr.errorStack = err;
      next(newErr);
    });
});

router.get("/product/pgsql", async (req, res, next) => {
  try {
    const { rows } = await pgsqlDB.query("SELECT * FROM products");
    res.send({
      data: rows,
    });
  } catch (err) {
    const newErr = new Error("Faild to connect database");
    newErr.httpStatusCode = 500;
    newErr.errorStack = err;
    next(newErr);
  }
});

router.post("/product", upload.single("image"), (req, res) => {
  console.log(req.file);
  products.push(req.body);
  res.send(products);
});

router.post("/product/images", upload.array("images"), (req, res) => {
  console.log(req.files);
  products.push(req.body);
  res.send(products);
});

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

// recive params
router.get("/product/:id", (req, res) => {
  const productId = req.params.id;
  const product = products.find((item) => item.id === Number(productId));
  res.send(product || "product not found");
});

router.patch("/product/:id", (req, res) => {
  const productId = req.params.id;
  const product = products.findIndex((item) => item.id === Number(productId));

  if (product >= 0) {
    products[product].name = req.body.name;
  }

  res.send(products[product] || "product not found");
});

router.delete("/product/:id", (req, res) => {
  const productId = req.params.id;

  const product = products.find((item) => item.id === Number(productId));

  if (product) {
    const newProducts = products.filter(
      (item) => item.id !== Number(productId),
    );
    products = newProducts;
  }

  res.send(product || "product not found");
});

module.exports = router;
