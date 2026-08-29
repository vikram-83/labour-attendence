const transporter = require("../config/mail");

exports.send = (options) => transporter.sendMail(options);
