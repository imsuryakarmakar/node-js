const express = require("express");

const userController = require("../controllers/user.controller");

const router = express.Router();

router.get("/user", userController.getUsersPage);
router.post("/user", userController.createUser);

module.exports = router;
