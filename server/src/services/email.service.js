const mailer = require("../config/mailer");

async function sendEmail({ to, subject, text, html }) {
  if (!to || !subject) throw new Error("Email recipient and subject are required");
  return mailer.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER || process.env.GMAIL_USER,
    to,
    subject,
    text,
    html,
  });
}

const sendOtpEmail = (email, code) =>
  sendEmail({
    to: email,
    subject: "Your SecureNote verification code",
    text: `Your verification code is ${code}. It expires shortly.`,
  });

const sendPasswordResetEmail = (email, token) =>
  sendEmail({
    to: email,
    subject: "Reset your SecureNote password",
    text: `Use this password reset token: ${token}`,
  });

module.exports = { sendEmail, sendOtpEmail, sendPasswordResetEmail };
