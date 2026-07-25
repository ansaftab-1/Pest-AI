import { useState, useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import Card from './Card.jsx'

const RANGES = ['24H', '7D', '30D']

function useSeries(points) {
  return useMemo(() => {
    let seed = 7
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }
    return Array.from({ length: points }, (_, i) => {
      const base = 40 + Math.sin(i / 4) * 18
      return {
        t: i,
        detections: Math.max(10, base + rand() * 14),
        hatch: Math.max(5, base * 0.55 + rand() * 10),
      }
    })
  }, [points])
}

export default function DetectionsChart() {
  const [range, setRange] = useState('24H')
  const data = useSeries(28)

  return (
    <Card
      eyebrow="Live Telemetry"
      title="Detections & Hatch Probability"
      className="h-full"
      action={
        <div className="flex gap-1 rounded-lg bg-base-900/60 p-0.5">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                range === r ? 'bg-accent-violet/25 text-white' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      }
    >
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="detGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="hatchGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#221d42" vertical={false} />
            <XAxis dataKey="t" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} width={28} />
            <Tooltip
              contentStyle={{
                background: '#161230',
                border: '1px solid #2c2650',
                borderRadius: 10,
                fontSize: 12,
              }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area
              type="monotone"
              dataKey="detections"
              stroke="#a78bfa"
              strokeWidth={2}
              fill="url(#detGradient)"
            />
            <Area
              type="monotone"
              dataKey="hatch"
              stroke="#4ade80"
              strokeWidth={2}
              fill="url(#hatchGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
