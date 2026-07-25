const { adminDb } = require("../config/firebaseConfig");

/**
 * GET /api/traps?zone=&status=
 * List all traps — supports zone and status query filters.
 * requireAuth — any logged-in user.
 */
const listTraps = async (req, res) => {
  try {
    const { zone, status } = req.query;
    let query = adminDb.collection("traps");
    if (zone)   query = query.where("zone",   "==", zone);
    if (status) query = query.where("status", "==", status);
    const snap  = await query.orderBy("trapId").get();
    const traps = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return res.json({ success: true, data: traps, count: traps.length });
  } catch (err) {
    console.error("listTraps error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/traps/metrics
 * Aggregate KPI counts. requireAuth — any logged-in user.
 */
const getTrapMetrics = async (req, res) => {
  try {
    const snap = await adminDb.collection("traps").get();
    const counts = { online: 0, offline: 0, maintenance: 0, lowPower: 0, total: 0 };
    snap.docs.forEach((d) => {
      const t = d.data();
      counts.total++;
      if (t.status === "online")           counts.online++;
      else if (t.status === "offline")     counts.offline++;
      else if (t.status === "maintenance") counts.maintenance++;
      if (t.batteryLevel != null && t.batteryLevel <= 20) counts.lowPower++;
    });
    return res.json({ success: true, data: counts });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * PUT /api/traps/:id
 * Update trap metadata. requireAdmin only.
 */
const updateTrap = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    delete updates.id;
    updates.updatedAt = new Date().toISOString();
    await adminDb.collection("traps").doc(id).update(updates);
    return res.json({ success: true, message: "Trap updated.", id });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * DELETE /api/traps/:id
 * Delete a trap document. requireAdmin only.
 */
const deleteTrap = async (req, res) => {
  try {
    const { id } = req.params;
    await adminDb.collection("traps").doc(id).delete();
    return res.json({ success: true, message: "Trap deleted.", id });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { listTraps, getTrapMetrics, updateTrap, deleteTrap };
