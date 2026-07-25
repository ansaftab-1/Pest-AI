const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/authMiddleware");
const { getOverview } = require("../controllers/metricsController");

router.get("/overview", requireAuth, getOverview);

module.exports = router;
