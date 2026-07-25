const express = require("express");
const router = express.Router();
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { listAlerts, resolveAlert } = require("../controllers/alertController");

router.get("/",              requireAuth,  listAlerts);
router.patch("/:id/resolve", requireAdmin, resolveAlert);

module.exports = router;
