const User = require("../models/user.model");

module.exports.getUsersPage = (req, res) => {
  const users = User.fetchUsers();
  res.render("user", { users });
};

module.exports.createUser = (req, res) => {
  const user = new User(req.body.name, req.body.email);
  user.saveUser();
  res.redirect("/user");
};
