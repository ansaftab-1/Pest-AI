const { adminDb } = require("../config/firebaseConfig");

/**
 * GET /api/reports
 * List archived report records ordered by generation time. requireAuth.
 */
const listReports = async (req, res) => {
  try {
    const snap = await adminDb.collection("reports").orderBy("generatedAt", "desc").get();
    const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return res.json({ success: true, data: reports });
  } catch (err) {
    console.error("listReports error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/reports/generate
 * Create a new report record in Firestore. requireAdmin.
 */
const generateReport = async (req, res) => {
  try {
    const { title, zone, dateRange, type } = req.body;
    const [trapsSnap, alertsSnap] = await Promise.all([
      adminDb.collection("traps").get(),
      adminDb.collection("alerts").get(),
    ]);
    const trapData  = trapsSnap.docs.map((d) => d.data());
    const alertData = alertsSnap.docs.map((d) => d.data());

    const reportDoc = {
      title:          title    || "IPM Report — " + new Date().toLocaleDateString(),
      zone:           zone     || "All Zones",
      type:           type     || "Full",
      dateRange:      dateRange || "Last 30 days",
      trapCount:      trapData.length,
      alertCount:     alertData.length,
      resolvedAlerts: alertData.filter((a) => a.resolved).length,
      onlineTraps:    trapData.filter((t) => t.status === "online").length,
      generatedAt:    new Date().toISOString(),
      generatedBy:    req.userEmail || "admin",
      status:         "ready",
    };

    const ref = await adminDb.collection("reports").add(reportDoc);
    return res.status(201).json({
      success: true,
      message: "Report generated successfully.",
      id: ref.id,
      data: reportDoc,
    });
  } catch (err) {
    console.error("generateReport error:", err);
    return res.status(500).json({ success: false, message: "Report generation failed: " + err.message });
  }
};

/**
 * GET /api/reports/export/csv
 * Stream live trap telemetry as CSV. requireAdmin.
 */
const exportCsv = async (req, res) => {
  try {
    const snap  = await adminDb.collection("traps").get();
    const traps = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (!traps || traps.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No trap telemetry data available in database for export.",
      });
    }

    const header = "Trap ID,Zone,Status,Species,Catch Count,Battery (%),Signal Strength,Last Sync\n";
    const rows   = traps
      .map((t) =>
        [
          `"${t.trapId          || ""}"`,
          `"${t.zone            || ""}"`,
          `"${t.status          || ""}"`,
          `"${t.species         || ""}"`,
          t.catchCount      ?? 0,
          t.batteryLevel    ?? 0,
          t.signalStrength  ?? 0,
          `"${t.lastSync        || ""}"`,
        ].join(",")
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="pestai-telemetry-${Date.now()}.csv"`
    );
    return res.status(200).send(header + rows);
  } catch (err) {
    console.error("exportCsv error:", err);
    return res.status(500).json({ success: false, message: "CSV export failed: " + err.message });
  }
};

/**
 * GET /api/reports/export/pdf
 * Stream a printable HTML/PDF report summary. requireAdmin.
 */
const exportPdf = async (req, res) => {
  try {
    const [trapsSnap, alertsSnap] = await Promise.all([
      adminDb.collection("traps").get(),
      adminDb.collection("alerts").get(),
    ]);
    const traps  = trapsSnap.docs.map((d) => d.data());
    const alerts = alertsSnap.docs.map((d) => d.data());

    if (!traps || traps.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No telemetry data available in database to generate report.",
      });
    }

    const now      = new Date().toLocaleString();
    const online   = traps.filter((t) => t.status === "online").length;
    const resolved = alerts.filter((a) => a.resolved).length;

    const trapRows = traps
      .slice(0, 30)
      .map(
        (t) =>
          "<tr><td>" +
          (t.trapId || "")       + "</td><td>" +
          (t.zone || "")         + "</td><td>" +
          (t.status || "")       + "</td><td>" +
          (t.species || "")      + "</td><td>" +
          (t.catchCount ?? 0)   + "</td><td>" +
          (t.batteryLevel ?? 0) + "%</td></tr>"
      )
      .join("");

    const html =
      "<!DOCTYPE html><html><head><meta charset='UTF-8'>" +
      "<title>PestAI IPM Report</title>" +
      "<style>body{font-family:Segoe UI,Tahoma,Geneva,Verdana,sans-serif;padding:40px;color:#111;background:#fafafa}" +
      ".container{max-width:900px;margin:0 auto;background:#fff;padding:32px;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.08)}" +
      "h1{color:#5B4EFF;margin-bottom:4px;font-size:26px}h2{color:#333;margin-top:32px;font-size:18px;border-bottom:2px solid #5B4EFF;padding-bottom:6px}" +
      ".meta{color:#666;font-size:13px;margin-bottom:24px;border-bottom:1px solid #eee;padding-bottom:12px}" +
      "table{width:100%;border-collapse:collapse;margin-top:12px}" +
      "th,td{border:1px solid #e5e7eb;padding:10px 14px;text-align:left;font-size:13px}" +
      "th{background:#5B4EFF;color:#fff;font-weight:600}tr:nth-child(even){background:#f9fafb}" +
      ".footer{margin-top:40px;text-align:center;font-size:12px;color:#9ca3af}" +
      "</style></head><body><div class='container'>" +
      "<h1>PestAI Integrated Pest Management Report</h1>" +
      "<div class='meta'>Generated: " + now + " &nbsp;|&nbsp; Generated By: " + (req.userEmail || "admin@pestai.com") + "</div>" +
      "<h2>Executive Summary</h2>" +
      "<table><tr><th>Metric</th><th>Value</th></tr>" +
      "<tr><td>Total Traps Deployed</td><td>" + traps.length + "</td></tr>" +
      "<tr><td>Online Traps</td><td>" + online + "</td></tr>" +
      "<tr><td>Total Pest Alerts</td><td>" + alerts.length + "</td></tr>" +
      "<tr><td>Resolved Alerts</td><td>" + resolved + "</td></tr>" +
      "<tr><td>Active Outbreaks</td><td>" + (alerts.length - resolved) + "</td></tr>" +
      "</table>" +
      "<h2>Trap Telemetry Breakdown (Top 30 Units)</h2>" +
      "<table><tr><th>Trap ID</th><th>Zone</th><th>Status</th><th>Species</th><th>Catch Count</th><th>Battery</th></tr>" +
      trapRows +
      "</table>" +
      "<div class='footer'>PestAI Precision Agriculture Telemetry &bull; Confidential</div>" +
      "</div></body></html>";

    res.setHeader("Content-Type", "text/html");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="pestai-report-${Date.now()}.html"`
    );
    return res.status(200).send(html);
  } catch (err) {
    console.error("exportPdf error:", err);
    return res.status(500).json({ success: false, message: "Report export failed: " + err.message });
  }
};

module.exports = { listReports, generateReport, exportCsv, exportPdf };
