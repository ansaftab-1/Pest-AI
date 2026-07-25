import { Cpu, Cloud, Radio, Smartphone } from 'lucide-react'

const SERVICES = [
  { icon: Cpu, name: 'Edge AI', status: 'Online 24ms', color: 'text-accent-green', ring: 'ring-accent-green/40' },
  { icon: Cloud, name: 'Cloud API', status: 'Online', color: 'text-accent-violet', ring: 'ring-accent-violet/40' },
  { icon: Radio, name: 'MQTT', status: 'Online', color: 'text-accent-amber', ring: 'ring-accent-amber/40' },
  { icon: Smartphone, name: 'Mobile Sync', status: 'Synced', color: 'text-accent-blue', ring: 'ring-accent-blue/40' },
]

export default function SystemHealth() {
  return (
    <div className="rounded-2xl border border-white/5 bg-base-800/60 p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Infrastructure
        </p>
        <span className="text-xs font-medium text-slate-500">System Health</span>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {SERVICES.map((s) => (
          <div key={s.name} className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-base-900 ring-2 ${s.ring}`}>
              <s.icon size={16} className={s.color} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">{s.name}</p>
              <p className="text-[10px] text-slate-500">{s.status}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
