const express = require("express");
const router = express.Router();
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { listTraps, getTrapMetrics, updateTrap, deleteTrap } = require("../controllers/trapController");

// NOTE: /metrics must be declared before /:id so Express doesn't treat "metrics" as a trap ID
router.get("/metrics", requireAuth, getTrapMetrics);
router.get("/",        requireAuth, listTraps);
router.put("/:id",     requireAdmin, updateTrap);
router.delete("/:id",  requireAdmin, deleteTrap);

module.exports = router;
