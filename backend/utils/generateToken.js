const crypto = require("crypto");

module.exports = (payload = {}) => `${Buffer.from(JSON.stringify(payload)).toString("base64url")}.${crypto.randomBytes(16).toString("hex")}`;
