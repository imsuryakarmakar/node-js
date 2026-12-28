const express = require("express");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { body, validationResult } = require("express-validator");

const pgsqlDB = require("../libs/database/pgsql-db");
const { generateCsrfToken } = require("../middleware/csrf");
const {
  sendWelcomeMail,
  sendPassResetMail,
} = require("../libs/mail/nodemailer");

const router = express.Router();

const validateRegister = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please enter valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 6 })
    .withMessage("Password minimum length is 6")
    .trim(),

  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error("Confirm password not match");
    }

    return true;
  }),
];
const validateLogin = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    // .bail()
    .isEmail()
    .withMessage("Please enter valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    // .bail()
    .isLength({ min: 6 })
    .withMessage("Password minimum length is 6")
    .trim(),
];
const validateEmail = [
  body("email", "Email must be provide with valid format")
    .notEmpty()
    .isEmail()
    .normalizeEmail(),
  ,
];

router.get("/csrf-token", (req, res) => {
  const csrfToken = generateCsrfToken(req, res, { overwrite: true });
  res.json({ csrfToken });
});

router.post("/register", validateRegister, (req, res) => {
  const { email, password, confirmPassword } = req.body;

  const error = validationResult(req);
  if (!error.isEmpty()) {
    return res.status(400).json({
      error: error.array(),
    });
  }

  pgsqlDB
    .query("SELECT * FROM users WHERE email = $1", [email])
    .then(({ rows }) => {
      if (rows.length > 0) {
        return res.status(409).json({
          msg: "user already exists",
        });
      }

      return bcrypt.hash(password, 12).then((hashedPass) => {
        return pgsqlDB
          .query(
            "INSERT INTO public.users (email, password) VALUES($1, $2) RETURNING id, email",
            [email, hashedPass],
          )
          .then(({ rows }) => {
            if (rows.length > 0) {
              res.status(201).json({
                data: rows[0],
                msg: "user registered",
              });
              sendWelcomeMail(email);
            }
          });
      });
    })
    .catch((err) => {
      console.log(err);
      res.status(401).json({ msg: "user not register" });
    });
});

router.post("/login-session", validateLogin, (req, res) => {
  const { email, password } = req.body;

  const error = validationResult(req);
  if (!error.isEmpty()) {
    return res.status(400).json({
      error: error.array(),
    });
  }

  pgsqlDB
    .query("SELECT * FROM users WHERE email = $1", [email])
    .then(({ rows }) => {
      if (rows.length === 0) {
        return res.status(401).json({ msg: "incorrect credentials" });
      }

      const { password: hash, ...safeUser } = rows[0];
      return bcrypt.compare(password, hash).then((isMatch) => {
        if (!isMatch) {
          return res.status(401).json({ msg: "incorrect credentials" });
        }
        req.session.user = safeUser;
        res.json({ data: safeUser, msg: "user logged in" });
      });
    })
    .catch((err) => {
      console.log(err);
    });
});

router.post("/login", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  const accessToken = "access_token";
  const refreshToken = "refresh_token";

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 15 * 60 * 1000, // 15 minutes
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.json({
    msg: "logged in",
  });
});

router.post("/logout", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";

  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
  });
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
  });

  res.json({
    msg: "logged out",
  });
});

router.post("/logout-session", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({
      msg: "logged out",
    });
  });
});

router.get("/me", (req, res) => {
  const { email } = req.session?.user;

  pgsqlDB
    .query("SELECT id, email FROM users WHERE email = $1", [email])
    .then(({ rows }) => {
      res.json({
        data: rows[0],
      });
    })
    .catch((err) => console.log(err));
});

router.post("/forgot-pass", validateEmail, (req, res) => {
  const { email } = req.body;

  const error = validationResult(req);
  if (!error.isEmpty()) {
    return res.status(400).json({
      error: error.array(),
    });
  }

  pgsqlDB
    .query("SELECT * FROM users WHERE email = $1", [email])
    .then(({ rows }) => {
      if (rows.length > 0) {
        const token = crypto.randomBytes(32).toString("hex");
        const expTime = new Date(Date.now() + 60 * 60 * 1000);

        return pgsqlDB
          .query(
            "UPDATE users SET reset_token = $1, rest_exp_time = $2 WHERE email = $3 RETURNING email, reset_token, rest_exp_time",
            [token, expTime, email],
          )
          .then(({ rows }) => {
            sendPassResetMail(email, token);
          });
      }
    })
    .catch((err) => {
      console.log(err);
      res.status(401).json({
        msg: "something went wrong please try again",
      });
    });

  res.json({
    msg: "password rest link sended",
  });
});

router.post("/reset-pass", (req, res) => {
  const { password, confirmPassword, token } = req.body;

  pgsqlDB
    .query(
      "SELECT * FROM users WHERE reset_token = $1 AND rest_exp_time > NOW()",
      [token],
    )
    .then(({ rows }) => {
      if (rows.length > 0) {
        return bcrypt.hash(password, 12).then((hashedPass) => {
          return pgsqlDB
            .query(
              "UPDATE users SET password = $1, reset_token = NULL, rest_exp_time = NULL RETURNING id, email",
              [hashedPass],
            )
            .then(({ rows }) => {
              if (rows.length > 0) {
                res.status(201).json({
                  data: rows[0],
                  msg: "password reset sucessfully",
                });
              }
            });
        });
      }
      res.status(401).json({
        msg: "faild to reset password",
      });
    })
    .catch((err) => {
      console.log(err);
      res.status(401).json({
        msg: "something went wrong please try again",
      });
    });
});

module.exports = router;
