const express = require("express");
const mysqlDB = require("../libs/database/mysql-db");
const pgsqlDB = require("../libs/database/pgsql-db");

const router = express.Router();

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

router.get("/product", (req, res) => {
  console.log("cookie headers", req.headers.cookie);
  console.log("cookies objetc", req.cookies?.accessToken);
  console.log("session objetc", req.session?.accessToken);

  if (req.cookies?.accessToken || req.session?.accessToken) {
    // recive query params
    const { type } = req.query;
    if (type) {
      const filterProducts = products.filter((item) => item.type === type);
      return res.send(filterProducts);
    }
    return res.send(products);
  }

  res.status(401).json({
    mgs: "401 Unauthorized",
  });
});

router.get("/product/mysql", (req, res) => {
  mysqlDB
    .execute("SELECT * FROM products")
    .then(([rows]) => {
      res.send({
        data: rows,
      });
    })
    .catch((err) => console.log(err));
});

router.get("/product/pgsql", (req, res) => {
  pgsqlDB
    .query("SELECT * FROM products")
    .then(({ rows }) => {
      res.send({
        data: rows,
      });
    })
    .catch((err) => console.log(err));
});

router.post("/product", (req, res) => {
  products.push(req.body);
  res.send(products);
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
