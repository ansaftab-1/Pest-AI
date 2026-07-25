const express = require("express");
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  logoutUser, 
  verifyToken 
} = require("../controllers/authController");
const { requireAdmin } = require("../middleware/authMiddleware");

// Public Auth Routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/verify-token", verifyToken);

// Protected Admin Only Endpoint Example
router.get("/admin-panel-data", requireAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Protected Admin Command Center Data.",
    stats: {
      totalUsers: 1420,
      activeTraps: 312,
      systemHealth: "99.8%",
      alertsResolved: 154,
    },
  });
});

module.exports = router;
