/**
 * apiService.js — centralized fetch wrapper for PestAI backend API.
 *
 * Automatically injects x-user-email and x-user-role headers from localStorage
 * so every request is authenticated with the current session.
 *
 * Usage:
 *   import { trapApi, alertApi, reportApi, metricsApi } from '../services/apiService'
 */

const BASE_URL = "http://localhost:5000/api";

// ── Auth Headers ──────────────────────────────────────────────
function authHeaders() {
  // Try localStorage for admin session, otherwise use stored email/role
  const adminSession = localStorage.getItem("pestai_admin_session");
  if (adminSession) {
    try {
      const admin = JSON.parse(adminSession);
      return {
        "Content-Type": "application/json",
        "x-user-email": admin.email || "",
        "x-user-role":  admin.role  || "Admin",
      };
    } catch (_) { /* fall through */ }
  }
  // Fallback: read from pestai_user key set on login
  const userSession = localStorage.getItem("pestai_user_session");
  if (userSession) {
    try {
      const u = JSON.parse(userSession);
      return {
        "Content-Type": "application/json",
        "x-user-email": u.email || "",
        "x-user-role":  u.role  || "Viewer",
      };
    } catch (_) { /* fall through */ }
  }
  return { "Content-Type": "application/json" };
}

// ── Generic fetch wrapper ─────────────────────────────────────
async function apiFetch(path, options = {}) {
  const res = await fetch(BASE_URL + path, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || "API error " + res.status);
  }

  // Some endpoints return binary (CSV/PDF) — handle raw response
  const contentType = res.headers.get("Content-Type") || "";
  if (contentType.includes("text/csv") || contentType.includes("text/html")) {
    return res; // caller handles raw response
  }
  return res.json();
}

// ── Trap API ──────────────────────────────────────────────────
export const trapApi = {
  /** List traps. Filters: { zone, status } */
  list: (filters = {}) => {
    const params = new URLSearchParams(
      Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    ).toString();
    return apiFetch("/traps" + (params ? "?" + params : ""));
  },

  /** Aggregate KPI counts */
  metrics: () => apiFetch("/traps/metrics"),

  /** Update trap (Admin only) */
  update: (id, data) =>
    apiFetch("/traps/" + id, { method: "PUT", body: JSON.stringify(data) }),

  /** Delete trap (Admin only) */
  delete: (id) =>
    apiFetch("/traps/" + id, { method: "DELETE" }),
};

// ── Alert API ─────────────────────────────────────────────────
export const alertApi = {
  /** List alerts. Filters: { severity, resolved } */
  list: (filters = {}) => {
    const params = new URLSearchParams(
      Object.fromEntries(Object.entries(filters).filter(([, v]) => v != null))
    ).toString();
    return apiFetch("/alerts" + (params ? "?" + params : ""));
  },

  /** Mark alert resolved (Admin only) */
  resolve: (id) =>
    apiFetch("/alerts/" + id + "/resolve", { method: "PATCH" }),
};

// ── Report API ────────────────────────────────────────────────
export const reportApi = {
  /** List archived reports */
  list: () => apiFetch("/reports"),

  /** Generate new report (Admin only) */
  generate: (config = {}) =>
    apiFetch("/reports/generate", { method: "POST", body: JSON.stringify(config) }),

  /**
   * Export CSV — streams telemetry CSV and triggers download.
   * (Admin only)
   */
  exportCsv: async () => {
    const res = await fetch(BASE_URL + "/reports/export/csv", {
      headers: authHeaders(),
    });
    if (res.status === 403) {
      throw new Error("Export restricted to Admin users.");
    }
    if (!res.ok) {
      const errData = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(errData.message || `CSV export failed (${res.status})`);
    }
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `pestai-telemetry-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  /**
   * Export PDF (HTML printable) — streams report and triggers download.
   * (Admin only)
   */
  exportPdf: async () => {
    const res = await fetch(BASE_URL + "/reports/export/pdf", {
      headers: authHeaders(),
    });
    if (res.status === 403) {
      throw new Error("Export restricted to Admin users.");
    }
    if (!res.ok) {
      const errData = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(errData.message || `PDF export failed (${res.status})`);
    }
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `pestai-report-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};

// ── Metrics API ───────────────────────────────────────────────
export const metricsApi = {
  /** Dashboard overview KPI snapshot */
  overview: () => apiFetch("/metrics/overview"),
};
