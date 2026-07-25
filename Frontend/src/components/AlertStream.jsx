import { CheckCircle2, AlertTriangle, XCircle, Loader2 } from "lucide-react";
import Card from "./Card.jsx";
import { useLiveAlerts } from "../hooks/useLiveAlerts";

const SEVERITY_ICON = {
  INFO:     { icon: CheckCircle2, tone: "green" },
  WARNING:  { icon: AlertTriangle, tone: "amber" },
  CRITICAL: { icon: XCircle, tone: "red" },
};

const TONE_STYLES = {
  green: "bg-accent-green/10 text-accent-green",
  amber: "bg-accent-amber/10 text-accent-amber",
  red:   "bg-accent-red/10 text-accent-red",
};

function relativeTime(isoString) {
  if (!isoString) return "";
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)   return "just now";
  if (mins < 60)  return mins + " min ago";
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return hrs + " hr ago";
  return Math.floor(hrs / 24) + " days ago";
}

/**
 * AlertStream — live dashboard widget showing the 5 most recent alerts from Firestore.
 */
export default function AlertStream() {
  const { alerts, loading, error } = useLiveAlerts({ resolved: false });
  const recent = alerts.slice(0, 5);

  return (
    <Card eyebrow="Real-Time" title="Alert Stream" className="h-full">
      <div className="scrollbar-thin max-h-56 space-y-2 overflow-y-auto pr-1">
        {loading && (
          <div className="flex items-center justify-center py-6 text-slate-500 gap-2">
            <Loader2 size={14} className="animate-spin" />
            <span className="text-xs">Loading alerts…</span>
          </div>
        )}
        {error && (
          <p className="text-xs text-accent-red py-4 text-center">
            Failed to load alerts
          </p>
        )}
        {!loading && !error && recent.length === 0 && (
          <p className="text-xs text-slate-500 py-4 text-center">No active alerts 🎉</p>
        )}
        {!loading &&
          recent.map((a) => {
            const cfg = SEVERITY_ICON[a.severity] || SEVERITY_ICON.INFO;
            const Icon = cfg.icon;
            return (
              <div
                key={a.id}
                className="flex items-start gap-3 rounded-lg border border-white/5 bg-base-900/40 p-2.5"
              >
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${TONE_STYLES[cfg.tone]}`}
                >
                  <Icon size={13} />
                </div>
                <div>
                  <p className="text-xs leading-snug text-slate-200">{a.text}</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {a.zone} · {relativeTime(a.timestamp)}
                  </p>
                </div>
              </div>
            );
          })}
      </div>
    </Card>
  );
}
