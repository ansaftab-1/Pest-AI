const express = require("express");
const router = express.Router();
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { listReports, generateReport, exportCsv, exportPdf } = require("../controllers/reportController");

// Static sub-paths must come before /:id
router.get("/export/csv",  requireAdmin, exportCsv);
router.get("/export/pdf",  requireAdmin, exportPdf);
router.get("/",            requireAuth,  listReports);
router.post("/generate",   requireAdmin, generateReport);

module.exports = router;
