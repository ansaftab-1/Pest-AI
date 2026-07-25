const { adminDb } = require("../config/firebaseConfig");

/**
 * GET /api/alerts?severity=&resolved=
 * List alerts ordered by timestamp desc. requireAuth — any logged-in user.
 */
const listAlerts = async (req, res) => {
  try {
    const { severity, resolved } = req.query;
    const snap = await adminDb.collection("alerts").orderBy("timestamp", "desc").get();
    let alerts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (severity) alerts = alerts.filter((a) => a.severity === severity.toUpperCase());
    if (resolved === "false") alerts = alerts.filter((a) => !a.resolved);
    return res.json({ success: true, data: alerts, count: alerts.length });
  } catch (err) {
    console.error("listAlerts error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * PATCH /api/alerts/:id/resolve
 * Mark a single alert as resolved. requireAdmin only.
 */
const resolveAlert = async (req, res) => {
  try {
    const { id } = req.params;
    await adminDb.collection("alerts").doc(id).update({
      resolved: true,
      resolvedAt: new Date().toISOString(),
      resolvedBy: req.userEmail || "admin",
    });
    return res.json({ success: true, message: "Alert resolved.", id });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { listAlerts, resolveAlert };
