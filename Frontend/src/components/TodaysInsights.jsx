import { Sparkles, ChevronRight, TrendingUp, Wind, BatteryWarning } from 'lucide-react'
import Card from './Card.jsx'

const INSIGHTS = [
  {
    icon: TrendingUp,
    tone: 'text-accent-red',
    bg: 'bg-accent-red/10',
    title: 'Forecast',
    heading: 'Sector B outbreak in 36h',
    body: 'Model predicts pheromone catch will cross threshold. Suggested action: deploy pheromone refill team.',
  },
  {
    icon: Wind,
    tone: 'text-accent-amber',
    bg: 'bg-accent-amber/10',
    title: 'Pattern',
    heading: 'Wind-driven drift detected',
    body: 'Catch density is shifting east. Recommend trap repositioning along row 14-22.',
  },
  {
    icon: BatteryWarning,
    tone: 'text-accent-green',
    bg: 'bg-accent-green/10',
    title: 'Health',
    heading: '12 traps need batteries',
    body: 'Solar yield 14% below average this week. Cluster scheduled for Friday.',
  },
]

export default function TodaysInsights() {
  return (
    <Card
      eyebrow={
        <span className="flex items-center gap-1.5">
          <Sparkles size={11} className="text-accent-purple" />
          AI Co-Pilot
        </span>
      }
      title="Today's Insights"
      action={
        <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-medium text-slate-400">
          YOLOv8 &middot; v4.2
        </span>
      }
      className="h-full"
    >
      <div className="space-y-3">
        {INSIGHTS.map((item) => (
          <button
            key={item.title}
            className="flex w-full items-start gap-3 rounded-xl border border-white/5 bg-base-900/40 p-3 text-left transition-colors hover:border-white/10"
          >
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.bg}`}>
              <item.icon size={15} className={item.tone} />
            </div>
            <div className="flex-1">
              <p className={`text-[10px] font-semibold uppercase tracking-wide ${item.tone}`}>{item.title}</p>
              <p className="mt-0.5 text-xs font-semibold text-slate-200">{item.heading}</p>
              <p className="mt-0.5 text-xs leading-snug text-slate-400">{item.body}</p>
            </div>
            <ChevronRight size={14} className="mt-1 shrink-0 text-slate-600" />
          </button>
        ))}
      </div>
    </Card>
  )
}
