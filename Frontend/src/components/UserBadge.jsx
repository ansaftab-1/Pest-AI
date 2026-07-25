import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LogOut, UserCircle, Settings, ChevronDown,
  ShieldCheck, Eye, Loader2
} from 'lucide-react'

// ────────────────────────────────────────────────────────────
// Utility: compute up-to-2-letter initials from a display name
// ────────────────────────────────────────────────────────────
export function getInitials(nameOrEmail = '') {
  if (!nameOrEmail) return '??'
  const raw = nameOrEmail.includes('@')
    ? nameOrEmail.split('@')[0].replace(/[^a-zA-Z\s-]/g, ' ')
    : nameOrEmail
  const words = raw.trim().split(/[\s_\-]+/).filter(Boolean)
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

// ────────────────────────────────────────────────────────────
// Gradient palette
// ────────────────────────────────────────────────────────────
const AVATAR_GRADIENTS = [
  'from-violet-500 to-indigo-500',
  'from-pink-500 to-rose-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
  'from-sky-500 to-blue-500',
  'from-purple-500 to-fuchsia-500',
]

function pickGradient(initials = '') {
  const sum = [...initials].reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length]
}

// ────────────────────────────────────────────────────────────
// Avatar circle
// ────────────────────────────────────────────────────────────
function Avatar({ initials, gradient, size = 'md' }) {
  const sizeClasses = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
  }
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white select-none ${sizeClasses[size]} ${gradient}`}>
      {initials}
    </div>
  )
}

// ────────────────────────────────────────────────────────────
// Role badge chip
// ────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const isAdmin = role === 'Admin'
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${isAdmin ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'}`}>
      {isAdmin ? <ShieldCheck className="h-2.5 w-2.5" /> : <Eye className="h-2.5 w-2.5" />}
      {role}
    </span>
  )
}

// ────────────────────────────────────────────────────────────
// Dropdown row
// ────────────────────────────────────────────────────────────
function DropdownItem({ icon: Icon, label, onClick, variant = 'default' }) {
  const base = 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors'
  const variants = {
    default: 'text-slate-300 hover:bg-white/5 hover:text-white',
    danger: 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-300',
  }
  return (
    <button onClick={onClick} className={`${base} ${variants[variant]}`}>
      <Icon size={15} strokeWidth={2} className="shrink-0" />
      {label}
    </button>
  )
}

// ────────────────────────────────────────────────────────────
// Portal dropdown — mounts on document.body, escapes all
// stacking contexts. Position tracked via getBoundingClientRect.
// ────────────────────────────────────────────────────────────
function DropdownPortal({ triggerRef, onClose, children }) {
  const [pos, setPos] = useState({ top: 0, right: 0 })

  const recompute = useCallback(() => {
    if (!triggerRef.current) return
    const r = triggerRef.current.getBoundingClientRect()
    setPos({
      top: r.bottom + 8,
      right: window.innerWidth - r.right,
    })
  }, [triggerRef])

  useEffect(() => {
    recompute()
    window.addEventListener('resize', recompute)
    window.addEventListener('scroll', recompute, true)
    return () => {
      window.removeEventListener('resize', recompute)
      window.removeEventListener('scroll', recompute, true)
    }
  }, [recompute])

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0"
        style={{ zIndex: 9998 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Card */}
      <div
        role="dialog"
        aria-label="User account menu"
        style={{
          position: 'fixed',
          top: pos.top,
          right: pos.right,
          zIndex: 9999,
          maxHeight: 'calc(100vh - 80px)',
          animation: 'userDropdownIn 0.15s ease-out both',
        }}
        className="w-72 overflow-y-auto overflow-x-hidden rounded-2xl border border-white/8 bg-[#0f0c1a]/95 shadow-2xl shadow-black/60 backdrop-blur-xl"
      >
        {children}
      </div>

      <style>{`
        @keyframes userDropdownIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
      `}</style>
    </>,
    document.body
  )
}

// ────────────────────────────────────────────────────────────
// Main UserBadge component
// ────────────────────────────────────────────────────────────
export default function UserBadge() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const triggerRef = useRef(null)

  useEffect(() => {
    function onKeydown(e) { if (e.key === 'Escape') setOpen(false) }
    if (open) document.addEventListener('keydown', onKeydown)
    return () => document.removeEventListener('keydown', onKeydown)
  }, [open])

  if (!user) {
    return (
      <button
        onClick={() => navigate('/login')}
        className="flex h-9 items-center gap-2 rounded-full border border-white/5 bg-base-800/80 px-4 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
      >
        Sign In
      </button>
    )
  }

  const displayName = user.displayName || user.email || 'PestAI User'
  const initials    = getInitials(displayName)
  const gradient    = pickGradient(initials)
  const userEmail   = user.email || ''

  const handleLogout = async () => {
    setLoggingOut(true)
    setOpen(false)
    try { await logout(); navigate('/') }
    finally { setLoggingOut(false) }
  }

  return (
    <>
      {/* Trigger pill */}
      <button
        id="user-badge-trigger"
        ref={triggerRef}
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`ml-1 flex h-9 items-center gap-2.5 rounded-full border py-1 pl-1 pr-3 transition-all duration-200 ${open ? 'border-accent-violet/50 bg-white/10' : 'border-white/5 bg-base-800/80 hover:bg-white/10'}`}
      >
        <Avatar initials={initials} gradient={gradient} size="sm" />
        <div className="hidden text-left leading-tight sm:block">
          <p className="max-w-[120px] truncate text-xs font-semibold text-slate-100">{displayName}</p>
          <p className="text-[10px] text-slate-500">{role ?? 'Viewer'}</p>
        </div>
        <ChevronDown size={12} className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Portal dropdown */}
      {open && (
        <DropdownPortal triggerRef={triggerRef} onClose={() => setOpen(false)}>
          {/* Profile header */}
          <div className="flex items-center gap-3 border-b border-white/6 px-4 py-4">
            <Avatar initials={initials} gradient={gradient} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">{displayName}</p>
              <p className="truncate text-[11px] text-slate-400">{userEmail}</p>
              <div className="mt-1.5"><RoleBadge role={role ?? 'Viewer'} /></div>
            </div>
          </div>

          {/* Menu items */}
          <div className="space-y-0.5 p-2">
            <DropdownItem icon={UserCircle} label="View Full Profile Details"
              onClick={() => { setOpen(false); navigate(role === 'Admin' ? '/admin' : '/dashboard') }} />
            <DropdownItem icon={Settings} label="Account Settings"
              onClick={() => { setOpen(false); navigate('/dashboard') }} />
          </div>

          {/* Sign out */}
          <div className="border-t border-white/6 p-2">
            <button onClick={handleLogout} disabled={loggingOut}
              className="flex w-full items-center gap-3 rounded-xl bg-rose-500/10 px-3 py-2.5 text-sm font-semibold text-rose-400 transition-colors hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-60">
              {loggingOut ? <Loader2 size={15} className="animate-spin shrink-0" /> : <LogOut size={15} strokeWidth={2} className="shrink-0" />}
              {loggingOut ? 'Signing out…' : 'Sign Out'}
            </button>
          </div>

          {/* Footer */}
          <div className="border-t border-white/6 px-4 py-2.5 text-[10px] text-slate-600">
            Session active · Initials computed from{' '}
            <span className="font-mono text-slate-500">user.displayName</span>
          </div>
        </DropdownPortal>
      )}
    </>
  )
}
