const nodemailer = require("nodemailer");
const { env } = require("node:process");

const transporter = nodemailer.createTransport({
  host: env.MAIL_HOST,
  port: env.MAIL_PORT,
  secure: false,
  auth: {
    user: env.MAIL_USER,
    pass: env.MAIL_PASS,
  },
});

module.exports.sendWelcomeMail = (email) => {
  transporter
    .sendMail({
      from: "Mailgun Sandbox <postmaster@sandbox2637da5f7b6441698df01a32c0ccd74b.mailgun.org>",
      to: email,
      subject: "Welcome",
      html: `<h1>User with this email: ${email} registered.</h1>`,
    })
    .then((info) => console.log(info.messageId))
    .catch((err) => console.log(err));
};

module.exports.sendPassResetMail = (email, token) => {
  transporter
    .sendMail({
      from: "Mailgun Sandbox <postmaster@sandbox2637da5f7b6441698df01a32c0ccd74b.mailgun.org>",
      to: email,
      subject: "Password Reset Link",
      html: `<h1>Open this <a href=http://localhost:3000/${token}>link</a> to rest password</h1>`,
    })
    .then((info) => console.log(info.messageId))
    .catch((err) => console.log(err));
};
