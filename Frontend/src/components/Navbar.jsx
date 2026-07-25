import { Link } from 'react-router-dom'
import { Bug, Search, Bell, RefreshCw, ChevronLeft } from 'lucide-react'
import UserBadge from './UserBadge'

function IconButton({ children, badge, ...props }) {
  return (
    <button
      className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/5 bg-base-800/80 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-200"
      {...props}
    >
      {children}
      {badge && (
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent-red ring-2 ring-base-900" />
      )}
    </button>
  )
}

export default function Navbar() {
  return (
    <header id="main-navbar" className="flex shrink-0 items-center gap-3 border-b border-white/5 bg-base-900/90 px-6 py-3 backdrop-blur-sm">
      <Link to="/dashboard" className="flex items-center gap-2.5 transition hover:opacity-80">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent-violet to-accent-pink">
          <Bug size={16} strokeWidth={2.25} className="text-white" />
        </div>
        <span className="text-[15px] font-bold tracking-tight text-white">PestAI</span>
      </Link>

      <div className="flex h-9 items-center gap-1.5 rounded-full border border-white/5 bg-base-800/80 px-3.5 text-[11px] font-medium text-slate-300">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-green opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent-green" />
        </span>
        Live &middot; {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>

      <div className="relative mx-2 hidden max-w-md flex-1 sm:block">
        <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search trap ID, sector, alert..."
          className="h-9 w-full rounded-full border border-white/5 bg-base-800/80 pl-10 pr-14 text-xs text-slate-300 placeholder:text-slate-500 transition-colors focus:border-accent-violet/50 focus:outline-none"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <IconButton aria-label="Notifications" badge>
          <Bell size={15} />
        </IconButton>
        <IconButton aria-label="Refresh">
          <RefreshCw size={15} />
        </IconButton>

        <Link
          to="/dashboard"
          className="flex h-9 items-center gap-1.5 rounded-full border border-white/5 bg-base-800/80 px-3.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft size={13} />
          Overview
        </Link>

        <UserBadge />
      </div>
    </header>
  )
}
