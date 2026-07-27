const nodemailer = require("nodemailer");

const gmailAuth =
  process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD
    ? {
        service: "gmail",
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD.replaceAll(" ", ""),
        },
      }
    : null;

const smtpAuth = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth:
    process.env.SMTP_USER && process.env.SMTP_PASS
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
};

const mailer = nodemailer.createTransport(gmailAuth || smtpAuth);

module.exports = mailer;
