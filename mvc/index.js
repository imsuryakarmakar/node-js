const express = require("express");
const path = require("node:path");

const userRoutes = require("./routes/user.routes");

const PORT = 3000;

// create express app.
const app = express();

// setup template engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(userRoutes);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
