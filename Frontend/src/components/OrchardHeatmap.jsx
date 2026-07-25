import { useMemo } from 'react'
import { SlidersHorizontal, Triangle, Circle, Moon, Flame } from 'lucide-react'
import Card from './Card.jsx'

// Deterministic pseudo-random trap positions so the layout is stable across renders
function usePoints(count) {
  return useMemo(() => {
    let seed = 42
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 6 + rand() * 88,
      y: 10 + rand() * 78,
      intensity: rand(),
    }))
  }, [count])
}

export default function OrchardHeatmap() {
  const points = usePoints(24)

  return (
    <Card
      eyebrow="Digital Twin"
      title="Orchard Heatmap · 2,418 Smart Traps"
      className="h-full"
      action={
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <Legend color="bg-accent-green" label="Safe" />
          <Legend color="bg-accent-amber" label="Watch" />
          <Legend color="bg-accent-red" label="Outbreak" />
          <button className="rounded-full bg-base-900/60 p-1.5 hover:bg-white/5" aria-label="Filter">
            <SlidersHorizontal size={13} />
          </button>
        </div>
      }
    >
      <div className="relative h-64 w-full overflow-hidden rounded-xl border border-white/5 bg-[radial-gradient(circle_at_20%_20%,rgba(139,92,246,0.08),transparent_50%)] bg-base-900">
        {/* Grid backdrop */}
        <svg className="absolute inset-0 h-full w-full opacity-20" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {points.map((p) => (
          <span
            key={p.id}
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-red shadow-[0_0_10px_2px_rgba(239,68,68,0.7)]"
            style={{ left: `${p.x}%`, top: `${p.y}%`, opacity: 0.55 + p.intensity * 0.45 }}
          />
        ))}

        {/* Compass, bottom-right */}
        <div className="absolute bottom-16 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-base-900/80 text-[8px] font-semibold text-slate-500">
          <span className="absolute top-1">N</span>
          <span className="absolute bottom-1">S</span>
          <span className="absolute left-1.5">W</span>
          <span className="absolute right-1.5">E</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent-blue" />
        </div>

        {/* Controls overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-full border border-white/5 bg-base-900/90 px-3 py-2 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-slate-400">
            <Triangle size={12} className="fill-slate-500 text-slate-500" />
            <Flame size={12} className="fill-accent-amber text-accent-amber" />
            <Circle size={12} className="text-slate-500" />
            <Moon size={12} className="text-slate-500" />
            <span className="text-xs font-medium">40%</span>
          </div>
          <button className="ml-auto rounded-full bg-gradient-to-r from-accent-blue to-accent-violet px-3.5 py-1.5 text-[11px] font-semibold text-white hover:opacity-90">
            Upgrade Now
          </button>
        </div>
      </div>
    </Card>
  )
}

function Legend({ color, label }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      {label}
    </span>
  )
}
