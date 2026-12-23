# Nodemailer

## `Importing the module`

```js
const nodemailer = require("nodemailer");
const { env } = require("node:process");
```

**What it does:** Loads the `nodemailer` library, which sends emails over SMTP. `env` is taken from the built-in `node:process` module and holds the environment variables.

**In this code:** Used in `libs/mail/nodemailer.js`. `env` gives the mail server settings (`MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`).

---

## `nodemailer.createTransport`

```js
const transporter = nodemailer.createTransport({
  host: env.MAIL_HOST,
  port: env.MAIL_PORT,
  secure: false,
  auth: {
    user: env.MAIL_USER,
    pass: env.MAIL_PASS,
  },
});
```

**What it does:** Creates a transporter object that knows how to connect to a mail server and send emails.

**Parameter:**

| Param     | Type   | Description                                                                 |
| --------- | ------ | --------------------------------------------------------------------------- |
| `options` | object | SMTP settings: `host`, `port`, `secure` (use TLS from the start), `auth`. |

| Property    | Type    | Description                                                     |
| ----------- | ------- | --------------------------------------------------------------- |
| `host`      | string  | Address of the SMTP server.                                     |
| `port`      | number  | Port of the SMTP server.                                        |
| `secure`    | boolean | `false` means the connection starts plain and can upgrade to TLS. |
| `auth.user` | string  | SMTP username.                                                  |
| `auth.pass` | string  | SMTP password.                                                  |

**Returns:** A `Transporter` object with a `sendMail` method.

**In this code:** Creates one `transporter` with the settings from `env`. It is shared by `sendWelcomeMail` and `sendPassResetMail`.

---

## `transporter.sendMail`

```js
transporter
  .sendMail({
    from: "Mailgun Sandbox <postmaster@sandbox2637da5f7b6441698df01a32c0ccd74b.mailgun.org>",
    to: email,
    subject: "Welcome",
    html: `<h1>User with this email: ${email} registered.</h1>`,
  })
  .then((info) => console.log(info.messageId))
  .catch((err) => console.log(err));
```

**What it does:** Sends one email through the transporter.

**Parameter:**

| Param     | Type   | Description                                   |
| --------- | ------ | --------------------------------------------- |
| `message` | object | The email: `from`, `to`, `subject`, `html`. |

| Property  | Type   | Description                  |
| --------- | ------ | ---------------------------- |
| `from`    | string | Sender name and address.     |
| `to`      | string | Receiver address.            |
| `subject` | string | Subject line.                |
| `html`    | string | Email body as HTML.          |

**Returns:** A `Promise` that resolves with an `info` object. `info.messageId` is the id of the sent message.

**In this code:** On success it logs `info.messageId`; on failure it logs the error.

---

## `sendWelcomeMail`

```js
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
```

**What it does:** Sends a welcome email to a new user.

**Parameter:**

| Param   | Type   | Description             |
| ------- | ------ | ----------------------- |
| `email` | string | Address of the new user. |

**In this code:** Called in the `/register` route in `routes/auth.js` with `sendWelcomeMail(email);` after the user is saved and the response is sent.

---

## `sendPassResetMail`

```js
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
```

**What it does:** Sends an email with a password reset link that contains the reset token.

**Parameters:**

| Param   | Type   | Description                         |
| ------- | ------ | ----------------------------------- |
| `email` | string | Address of the user.                |
| `token` | string | Reset token added to the link URL.  |

**In this code:** Called in the `/forgot-pass` route in `routes/auth.js` after the token is saved in the `users` table.
