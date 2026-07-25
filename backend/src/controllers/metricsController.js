const { adminDb } = require("../config/firebaseConfig");

/**
 * GET /api/metrics/overview
 * Dashboard KPI snapshot. requireAuth — any logged-in user.
 */
const getOverview = async (req, res) => {
  try {
    const [trapsSnap, alertsSnap] = await Promise.all([
      adminDb.collection("traps").get(),
      adminDb.collection("alerts").where("resolved", "==", false).get(),
    ]);

    const tc = { online: 0, offline: 0, maintenance: 0, lowPower: 0, total: 0 };
    trapsSnap.docs.forEach((d) => {
      const t = d.data();
      tc.total++;
      if (t.status === "online")           tc.online++;
      else if (t.status === "offline")     tc.offline++;
      else if (t.status === "maintenance") tc.maintenance++;
      if (t.batteryLevel != null && t.batteryLevel <= 20) tc.lowPower++;
    });

    return res.json({
      success: true,
      data: {
        traps: tc,
        activeAlerts: alertsSnap.size,
        updatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("getOverview error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getOverview };
