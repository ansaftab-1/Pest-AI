import Card from './Card.jsx'

const TRAPS = [
  { id: 'T-001', sector: 'North', count: 60, battery: 45, signal: 63, status: 'Outbreak' },
  { id: 'T-002', sector: 'East', count: 50, battery: 52, signal: 70, status: 'Outbreak' },
  { id: 'T-003', sector: 'South', count: 60, battery: 65, signal: 89, status: 'Outbreak' },
  { id: 'T-004', sector: 'West', count: 60, battery: 37, signal: 60, status: 'Outbreak' },
  { id: 'T-005', sector: 'North', count: 73, battery: 55, signal: 58, status: 'Outbreak' },
  { id: 'T-006', sector: 'East', count: 88, battery: 26, signal: 45, status: 'Outbreak' },
  { id: 'T-007', sector: 'East', count: 60, battery: 38, signal: 65, status: 'Outbreak' },
  { id: 'T-008', sector: 'South', count: 79, battery: 38, signal: 75, status: 'Outbreak' },
]

function Bar({ value, color }) {
  return (
    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/5">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  )
}

export default function SmartTrapStatus() {
  return (
    <Card
      eyebrow="Alert"
      title="Smart Trap Status"
      className="h-full"
      action={<button className="text-xs font-medium text-accent-violet hover:underline">View all</button>}
    >
      <div className="scrollbar-thin -mx-1 overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-xs">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-slate-500">
              <th className="px-3 py-2 font-medium">Trap</th>
              <th className="px-3 py-2 font-medium">Sector</th>
              <th className="px-3 py-2 font-medium">Bug Count</th>
              <th className="px-3 py-2 font-medium">Battery</th>
              <th className="px-3 py-2 font-medium">Signal</th>
              <th className="px-3 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {TRAPS.map((t) => (
              <tr key={t.id} className="border-t border-white/5">
                <td className="px-3 py-2.5 font-semibold text-slate-200">{t.id}</td>
                <td className="px-3 py-2.5 text-slate-400">{t.sector}</td>
                <td className="px-3 py-2.5 text-slate-400">{t.count}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Bar value={t.battery} color="bg-accent-green" />
                    <span className="text-slate-400">{t.battery}%</span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Bar value={t.signal} color="bg-accent-blue" />
                    <span className="text-slate-400">{t.signal}%</span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded-full bg-accent-red/10 px-2.5 py-1 text-[10px] font-semibold text-accent-red">
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
