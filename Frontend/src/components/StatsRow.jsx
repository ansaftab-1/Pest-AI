import { Crosshair, Wifi, Gauge, TriangleAlert } from "lucide-react";
import StatCard from "./StatCard.jsx";
import { useLiveTraps } from "../hooks/useLiveTraps";
import { useLiveAlerts } from "../hooks/useLiveAlerts";

/**
 * StatsRow — live KPI banner fed by Firestore onSnapshot.
 * No hardcoded numbers: all values derived from useLiveTraps + useLiveAlerts.
 */
export default function StatsRow() {
  const { metrics: trapMetrics, loading: trapsLoading } = useLiveTraps();
  const { unresolved, loading: alertsLoading }          = useLiveAlerts();

  const loading = trapsLoading || alertsLoading;

  const trapsOnline = trapMetrics.online  ?? 0;
  const trapsTotal  = trapMetrics.total   ?? 0;
  const lowPower    = trapMetrics.lowPower ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

      {/* 1 — TRAPS ONLINE */}
      <StatCard
        label="Traps Online"
        value={loading ? "—" : `${trapsOnline} / ${trapsTotal}`}
        sub={loading ? "Loading…" : `${lowPower} low power`}
        subColor={lowPower > 0 ? "text-amber-400" : "text-emerald-400"}
        icon={Wifi}
        iconBg="bg-cyan-500/10"
        iconColor="text-cyan-400"
        glow="#06b6d4"
      />

      {/* 2 — OFFLINE / MAINTENANCE */}
      <StatCard
        label="Offline / Maintenance"
        value={loading ? "—" : `${trapMetrics.offline ?? 0} / ${trapMetrics.maintenance ?? 0}`}
        sub={loading ? "Loading…" : "↘ needs attention"}
        subColor="text-rose-400"
        icon={Crosshair}
        iconBg="bg-violet-500/10"
        iconColor="text-violet-400"
        glow="#8b5cf6"
      />

      {/* 3 — LOW POWER TRAPS */}
      <StatCard
        label="Low Power Traps"
        value={loading ? "—" : lowPower}
        sub={loading ? "Loading…" : "≤ 20% battery"}
        subColor={lowPower > 0 ? "text-amber-400" : "text-emerald-400"}
        icon={Gauge}
        iconBg="bg-amber-500/10"
        iconColor="text-amber-400"
        glow="#f59e0b"
      />

      {/* 4 — ACTIVE OUTBREAKS */}
      <StatCard
        label="Active Outbreaks"
        value={loading ? "—" : unresolved}
        sub={loading ? "Loading…" : unresolved > 0 ? "↘ Critical" : "✓ All clear"}
        subColor={unresolved > 0 ? "text-rose-400" : "text-emerald-400"}
        icon={TriangleAlert}
        iconBg="bg-rose-500/10"
        iconColor="text-rose-400"
        glow="#f43f5e"
      />
    </div>
  );
}
