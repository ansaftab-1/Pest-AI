import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import Card from './Card.jsx'

const DATA = [
  { name: 'Peach Fruitfly', value: 68, color: '#8b5cf6' },
  { name: 'Med Fruitfly', value: 18, color: '#ec4899' },
  { name: 'Oriental Fruitfly', value: 9, color: '#f59e0b' },
  { name: 'Other', value: 5, color: '#38bdf8' },
]

export default function SpeciesBreakdown() {
  const top = DATA[0]

  return (
    <Card eyebrow="Vision Classifier" title="Species Breakdown" className="h-full">
      <div className="flex items-center gap-4">
        <div className="relative h-28 w-28 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={DATA}
                dataKey="value"
                innerRadius={38}
                outerRadius={54}
                paddingAngle={3}
                stroke="none"
              >
                {DATA.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-white">{top.value}%</span>
          </div>
        </div>

        <div className="space-y-2">
          {DATA.map((d) => (
            <div key={d.name} className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
              <span className="text-slate-400">{d.name}</span>
              <span className="ml-auto font-semibold text-slate-200">{d.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
