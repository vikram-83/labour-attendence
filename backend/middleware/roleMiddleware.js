const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const userRole = (req.user.role || "").toLowerCase();
    const formattedRoles = roles.map(r => r.toLowerCase());

    if (!formattedRoles.includes(userRole) && userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to [${roles.join(", ")}]. Current role: ${userRole}`
      });
    }

    next();
  };
};

module.exports = {
  allowRoles
};