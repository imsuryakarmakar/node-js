const express = require("express");

const router = express.Router();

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

router.post("/login-session", (req, res) => {
  const accessToken = "access_token";
  const refreshToken = "refresh_token";

  req.session.accessToken = accessToken;
  req.session.refreshToken = refreshToken;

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
    res.json({
      msg: "logged out",
    });
  });
});

module.exports = router;
