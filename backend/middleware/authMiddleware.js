const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "labour-attendance-dev-secret-change-in-production";

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.query && req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required"
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;

    // Attach full database user if available
    try {
      if (decoded.id && !decoded.id.startsWith("mem-")) {
        const dbUser = await User.findById(decoded.id).select("-password");
        if (dbUser) {
          req.dbUser = dbUser;
          req.user.role = dbUser.role;
        }
      }
    } catch {
      // Continue with decoded user
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication session. Please login again.",
      error: error.message
    });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    }
  } catch {
    // Ignore optional auth failure
  }
  next();
};

module.exports = {
  protect,
  optionalAuth
};