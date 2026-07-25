/**
 * seedDatabase.js — one-shot Firestore seeder for PestAI
 * Run once: node seedDatabase.js
 *
 * Populates:
 *   traps/      — 20 trap documents
 *   alerts/     — 15 alert documents
 *   metrics/overview — aggregated KPI snapshot
 */
require("dotenv").config();
const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID,
});

const db = admin.firestore();

// ── Helpers ───────────────────────────────────────────────────
const rnd  = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const minsAgo = (m) => new Date(Date.now() - m * 60 * 1000).toISOString();

const ZONES    = ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E"];
const STATUSES = ["online", "online", "online", "online", "offline", "maintenance"];
const SPECIES  = ["Codling Moth", "Aphid", "Whitefly", "Thrips", "Mealybug", "Spider Mite"];

// ── Traps ─────────────────────────────────────────────────────
const traps = Array.from({ length: 20 }, (_, i) => {
  const idx    = i + 1;
  const status = pick(STATUSES);
  return {
    trapId:         "T-" + String(200 + idx).padStart(3, "0"),
    zone:           pick(ZONES),
    status,
    species:        pick(SPECIES),
    catchCount:     rnd(0, 450),
    batteryLevel:   rnd(10, 100),
    signalStrength: rnd(40, 100),
    pestDensity:    pick(["Low", "Medium", "High", "Critical"]),
    lastSync:       minsAgo(rnd(1, 120)),
    lat:            31.5 + (Math.random() - 0.5) * 0.5,
    lng:            74.3 + (Math.random() - 0.5) * 0.5,
    model:          "PestSense-" + pick(["X1", "X2", "Pro"]),
    firmware:       "v" + rnd(2, 4) + "." + rnd(0, 9),
    createdAt:      new Date().toISOString(),
    updatedAt:      new Date().toISOString(),
  };
});

// ── Alerts ────────────────────────────────────────────────────
const ALERT_TYPES = [
  { severity: "CRITICAL", text: "Outbreak threshold crossed in {zone} — {species} count > 400" },
  { severity: "WARNING",  text: "Pheromone lure depleted in trap {trap}" },
  { severity: "WARNING",  text: "Low battery on {trap} — {battery}% remaining" },
  { severity: "INFO",     text: "Pheromone resync complete on {trap}" },
  { severity: "INFO",     text: "AI model retrained on 412 new images from {zone}" },
  { severity: "CRITICAL", text: "{species} migration front detected approaching {zone}" },
  { severity: "WARNING",  text: "Signal degraded on {trap} — {signal}% strength" },
  { severity: "INFO",     text: "Scheduled maintenance completed for {trap}" },
];

const alerts = Array.from({ length: 15 }, (_, i) => {
  const tpl      = ALERT_TYPES[i % ALERT_TYPES.length];
  const trapId   = "T-" + String(200 + rnd(1, 20)).padStart(3, "0");
  const zone     = pick(ZONES);
  const species  = pick(SPECIES);
  const battery  = rnd(5, 25);
  const signal   = rnd(20, 50);
  const text     = tpl.text
    .replace("{zone}",    zone)
    .replace("{trap}",    trapId)
    .replace("{species}", species)
    .replace("{battery}", battery)
    .replace("{signal}",  signal);

  return {
    trapId,
    zone,
    severity:  tpl.severity,
    text,
    resolved:  i > 9,                        // last 5 already resolved
    resolvedAt: i > 9 ? minsAgo(rnd(5, 60)) : null,
    resolvedBy: i > 9 ? "admin-peastai@gmail.com" : null,
    timestamp:  minsAgo(rnd(1, 480)),
    createdAt:  new Date().toISOString(),
  };
});

// ── Seed ──────────────────────────────────────────────────────
async function seed() {
  console.log("🌱 Seeding PestAI Firestore...\n");

  // Traps
  const trapBatch = db.batch();
  traps.forEach((t) => {
    const ref = db.collection("traps").doc();
    trapBatch.set(ref, t);
  });
  await trapBatch.commit();
  console.log("✅ Seeded " + traps.length + " traps");

  // Alerts
  const alertBatch = db.batch();
  alerts.forEach((a) => {
    const ref = db.collection("alerts").doc();
    alertBatch.set(ref, a);
  });
  await alertBatch.commit();
  console.log("✅ Seeded " + alerts.length + " alerts");

  // Metrics overview doc
  const tc = { online: 0, offline: 0, maintenance: 0, lowPower: 0, total: traps.length };
  traps.forEach((t) => {
    if (t.status === "online")           tc.online++;
    else if (t.status === "offline")     tc.offline++;
    else if (t.status === "maintenance") tc.maintenance++;
    if (t.batteryLevel <= 20)            tc.lowPower++;
  });

  await db.collection("metrics").doc("overview").set({
    traps: tc,
    activeAlerts: alerts.filter((a) => !a.resolved).length,
    updatedAt: new Date().toISOString(),
  });
  console.log("✅ Seeded metrics/overview");

  console.log("\n🎉 Done! Open Firebase Console to verify the collections.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
