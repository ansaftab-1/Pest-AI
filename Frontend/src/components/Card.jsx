export default function Card({ title, eyebrow, action, className = '', children }) {
  return (
    <div
      className={`rounded-2xl border border-white/5 bg-base-800/60 shadow-card backdrop-blur-sm ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-5 pt-4">
          <div>
            {eyebrow && (
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                {eyebrow}
              </p>
            )}
            {title && <h3 className="text-sm font-semibold text-slate-100">{title}</h3>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  )
}
