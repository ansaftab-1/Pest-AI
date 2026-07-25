const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin-peastai@gmail.com";

/**
 * requireAuth — any authenticated user (has x-user-email header set by frontend)
 */
const requireAuth = (req, res, next) => {
  const userEmail = req.headers["x-user-email"];
  if (!userEmail) {
    return res.status(401).json({ success: false, message: "Authentication required." });
  }
  req.userEmail = userEmail;
  req.userRole = req.headers["x-user-role"] || "Viewer";
  return next();
};

/**
 * requireAdmin — Admin role only
 */
const requireAdmin = (req, res, next) => {
  const userEmail = req.headers["x-user-email"] || req.body?.email;
  const userRole  = req.headers["x-user-role"]  || req.body?.role;

  if (userRole === "Admin" || (userEmail && userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase())) {
    req.userEmail = userEmail;
    req.userRole  = "Admin";
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access Denied: Admin privileges required.",
  });
};

module.exports = { requireAuth, requireAdmin };

