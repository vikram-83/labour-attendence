const nodemailer = require("nodemailer");

const emailConfigured = process.env.DISABLE_EMAIL !== "true" && Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const transporter = (() => {
  if (!emailConfigured) {
    console.warn("Email sending is disabled.");
    return {
      sendMail: async () => true
    };
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
})();

transporter.isConfigured = emailConfigured;

module.exports = transporter;