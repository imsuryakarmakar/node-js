const { doubleCsrf } = require("csrf-csrf");

const isProd = process.env.NODE_ENV === "production";

const {
  invalidCsrfTokenError,
  generateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET || "fallback_dev_csrf_secret",
  getSessionIdentifier: (req) => {
    if (req.cookies?.["connect.sid"] && req.sessionID) {
      return req.sessionID;
    }
    if (req.cookies?.accessToken) {
      return req.cookies.accessToken;
    }
    return "anonymous";
  },
  cookieName: isProd ? "__Host-psifi.x-csrf-token" : "x-csrf-token",
  cookieOptions: {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
  },
  ignoredMethods: ["GET", "HEAD", "OPTIONS"],
  getCsrfTokenFromRequest: (req) => req.headers["x-csrf-token"],
});

const csrfErrorHandler = (err, req, res, next) => {
  if (err === invalidCsrfTokenError || err?.code === "EBADCSRFTOKEN") {
    return res.status(403).json({
      msg: "Invalid or missing CSRF token",
    });
  }
  return next(err);
};

module.exports = {
  generateCsrfToken,
  doubleCsrfProtection,
  csrfErrorHandler,
};
