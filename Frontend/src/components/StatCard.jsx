export default function StatCard({
  label,
  value,
  sub,
  subColor = "text-slate-500",
  glow,
  icon: Icon,
  iconColor = "text-slate-400",
  iconBg = "bg-white/5",
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0d0b18] p-5 shadow-[0_2px_20px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-slate-700 hover:shadow-[0_4px_30px_rgba(0,0,0,0.6)]">

      {/* Ambient glow blob — top-right corner */}
      {glow && (
        <div
          className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl transition-opacity duration-500 group-hover:opacity-50"
          style={{ background: glow, opacity: 0.28 }}
        />
      )}

      {/* Top row: label + icon */}
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          {label}
        </p>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-white/5 ${iconBg} transition-transform duration-200 group-hover:scale-110`}
          >
            <Icon size={14} strokeWidth={2} className={iconColor} />
          </div>
        )}
      </div>

      {/* Stat value */}
      <p className="mt-3 text-[26px] font-extrabold leading-none tracking-tight text-white">
        {value}
      </p>

      {/* Sub-label */}
      {sub && (
        <p className={`mt-2 text-[11px] font-semibold ${subColor}`}>{sub}</p>
      )}

      {/* Bottom separator accent line */}
      <div className="mt-4 h-px w-full rounded-full bg-gradient-to-r from-white/5 via-white/10 to-transparent" />
    </div>
  );
}
