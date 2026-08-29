const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

exports.hashPassword = (password) => bcrypt.hash(password, 10);
exports.comparePassword = (password, hash) => bcrypt.compare(password, hash);
exports.createSession = (user) => ({ token: generateToken({ id: user.id, role: user.role }), user });
