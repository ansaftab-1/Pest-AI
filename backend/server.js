const express = require("express");
const cors    = require("cors");
require("dotenv").config();

const authRoutes    = require("./src/routes/authRoutes");
const trapRoutes    = require("./src/routes/trapRoutes");
const alertRoutes   = require("./src/routes/alertRoutes");
const reportRoutes  = require("./src/routes/reportRoutes");
const metricsRoutes = require("./src/routes/metricsRoutes");

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Global Middleware ─────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Request Logger ────────────────────────────────────────────
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── API Routes ────────────────────────────────────────────────
app.use("/api/auth",    authRoutes);
app.use("/api/traps",   trapRoutes);
app.use("/api/alerts",  alertRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/metrics", metricsRoutes);

// ── Health Check ──────────────────────────────────────────────
app.get("/", (req, res) => {
  res.status(200).json({
    status:       "Online",
    message:      "PestAI API Server running.",
    version:      "2.0.0",
    adminAccount: process.env.ADMIN_EMAIL || "admin-peastai@gmail.com",
    routes: ["/api/auth", "/api/traps", "/api/alerts", "/api/reports", "/api/metrics"],
  });
});

// ── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log("====================================================");
  console.log("🚀 PestAI Express Backend running on port " + PORT);
  console.log("🔐 Admin: " + (process.env.ADMIN_EMAIL || "admin-peastai@gmail.com"));
  console.log("🌐 http://localhost:" + PORT);
  console.log("====================================================");
});

