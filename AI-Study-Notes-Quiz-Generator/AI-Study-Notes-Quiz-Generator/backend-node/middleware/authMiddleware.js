const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { failure } = require('../utils/apiResponse');

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return failure(res, 'Not authorised: token missing', 401);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return failure(res, 'Not authorised: user no longer exists', 401);

    req.user = user;
    next();
  } catch (err) {
    return failure(res, 'Not authorised: invalid or expired token', 401);
  }
};
