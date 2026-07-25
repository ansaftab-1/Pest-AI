import { Thermometer, Droplets, Wind } from 'lucide-react'
import Card from './Card.jsx'

const READINGS = [
  { icon: Thermometer, value: '27.6°C', label: 'Temperature', color: 'text-accent-amber' },
  { icon: Droplets, value: '71%', label: 'Humidity', color: 'text-accent-blue' },
  { icon: Wind, value: '7.1kt', label: 'Wind', color: 'text-accent-green' },
]

export default function FieldConditions() {
  return (
    <Card eyebrow="Weather" title="Field Conditions">
      <div className="grid grid-cols-3 gap-3">
        {READINGS.map((r) => (
          <div
            key={r.label}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-white/5 bg-base-900/40 py-3"
          >
            <r.icon size={16} className={r.color} />
            <span className="text-sm font-bold text-white">{r.value}</span>
            <span className="text-[10px] text-slate-500">{r.label}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
