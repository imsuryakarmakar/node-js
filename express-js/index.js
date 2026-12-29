const express = require("express");
const path = require("node:path");
const { engine } = require("express-handlebars");
const cors = require("cors");
require("dotenv").config();
const cookieParser = require("cookie-parser");
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const multer = require("multer");

const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const adminRoutes = require("./routes/admin");
const authRoutes = require("./routes/auth");
const { doubleCsrfProtection, csrfErrorHandler } = require("./middleware/csrf");
const mysqlDB = require("./libs/database/mysql-db");
const pgsqlDB = require("./libs/database/pgsql-db");

const PORT = 3000;

const pgSessionStore = new pgSession({
  pool: pgsqlDB,
  tableName: "sessions",
  createTableIfMissing: true,
  ttl: 15 * 60, // ttl in a seconds
});

// create express app.
const app = express();

// enable CORS with explicit origin and credentials for cookie/session auth
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);

// parse cookie form request object
app.use(cookieParser());

// initialize session middleware
app.use(
  session({
    store: pgSessionStore,
    secret: "my_session_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // maxAge in a milliseconds
    },
  }),
);

// setup template engine
app.engine("hbs", engine({ defaultLayout: false }));
app.set("view engine", "hbs");
app.set("view engine", "ejs"); // default template engine
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// protect all state-changing routes (POST, PUT, PATCH, DELETE) from CSRF
app.use(doubleCsrfProtection);

// apis routes
app.use(userRoutes);
app.use(productRoutes);
app.use("/admin", adminRoutes);
app.use("/auth", authRoutes);

// handle invalid/missing CSRF token errors
app.use(csrfErrorHandler);

// adds middleware function to the app.
app.use((req, res, next) => {
  console.log("Log: Middleware 1");
  // passes control to the next middleware in the order.
  next();
});

app.use((req, res, next) => {
  console.log("Log: Middleware 2");
  next();
});

// order matters: handlers run top to bottom, and the first one that matches.
app.use("/", (req, res, next) => {
  console.log("Log: /");
  next();
});

// put specific routes before general ones.
app.use("/logs", (req, res, next) => {
  console.log("Log: /logs");
  next();
});

// send html
app.use("/docs-html", (req, res, next) => {
  res.sendFile(path.join(__dirname, "views", "docs.html"));
});

// renders hbs template
app.use("/docs-hbs", (req, res, next) => {
  res.render("docs.hbs", {
    heading: "Welcome to Node JS Documentation - HBS",
  });
});

// renders ejs template
app.use("/docs-ejs", (req, res, next) => {
  res.render("docs.ejs", {
    heading: "Welcome to Node JS Documentation - EJS",
  });
});

// check mysql db connection
// mysqlDB
//   .getConnection()
//   .then((connection) => {
//     console.log("Mysql database connected.");
//     connection.release();
//   })
//   .catch((err) => console.log(err));

// check pgsql db connection
// pgsqlDB
//   .connect()
//   .then((client) => {
//     console.log("Pgsql database connected.");
//     client.release();
//   })
//   .catch((err) => console.log(err));

// error-handling middleware
app.use((error, req, res, next) => {
  console.log("Error Middleware; ", error);

  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: "File size must be 2 MB or less.",
    });
  }
  res.status(500).json({
    msg: "Something went wrong",
    error: error,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
