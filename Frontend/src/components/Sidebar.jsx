import { Link, useLocation } from 'react-router-dom'
import {
  LayoutGrid,
  Map,
  BarChart2,
  BellRing,
  FileText,
} from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Overview', icon: LayoutGrid, path: '/dashboard' },
  { label: 'Orchard Map', icon: Map, path: '/orchard-maps' },
  { label: 'Trap Analytics', icon: BarChart2, path: '/trap-analytics' },
  { label: 'Pest Alerts', icon: BellRing, path: '/pest-alerts' },
  { label: 'IPM Reports', icon: FileText, path: '/reports' },
]

function NavItem({ label, icon: Icon, path }) {
  const location = useLocation()
  const active = location.pathname === path

  return (
    <Link
      to={path}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${active
        ? 'bg-gradient-to-r from-accent-violet/20 to-accent-purple/10 text-white shadow-glow'
        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
        }`}
    >
      <Icon size={17} strokeWidth={2} />
      <span className="font-medium">{label}</span>
    </Link>
  )
}

export default function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-white/5 bg-base-900 p-4 lg:flex">
      <div>
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
          Workspace
        </p>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
        </nav>
      </div>
    </aside>
  )
}
