const nodemailer = require("nodemailer");

const transporter = (() => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("EMAIL_USER or EMAIL_PASS is not set. Email sending is disabled.");
    return {
      sendMail: async (options) => {
        console.log("[mail] OTP email skipped in demo mode:", options);
        return true;
      },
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

module.exports = transporter;