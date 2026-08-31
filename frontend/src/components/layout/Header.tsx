import React from 'react'
import {
  Bell,
  Search,
  LogOut,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

interface HeaderProps {
  onSearch?: (query: string) => void
  onCreateNew?: () => void
  onExport?: () => void
  onFilter?: () => void
}

const ROLE_COLORS: Record<string, string> = {
  STUDENT:     '#6366F1',
  TPO:         '#0EA5E9',
  COMPANY:     '#14B8A6',
  ACADEMICIAN: '#F59E0B',
}

const ROLE_BG: Record<string, string> = {
  STUDENT:     'rgba(99,102,241,0.10)',
  TPO:         'rgba(14,165,233,0.10)',
  COMPANY:     'rgba(20,184,166,0.10)',
  ACADEMICIAN: 'rgba(245,158,11,0.10)',
}

const ROLE_BORDER: Record<string, string> = {
  STUDENT:     'rgba(99,102,241,0.30)',
  TPO:         'rgba(14,165,233,0.30)',
  COMPANY:     'rgba(20,184,166,0.30)',
  ACADEMICIAN: 'rgba(245,158,11,0.30)',
}

export const Header: React.FC<HeaderProps> = ({ onSearch }) => {
  const { user, logout } = useAuthStore()
  const role = user?.role || 'STUDENT'
  const roleColor  = ROLE_COLORS[role]  || '#3B82F6'
  const roleBg     = ROLE_BG[role]      || 'rgba(59,130,246,0.10)'
  const roleBorder = ROLE_BORDER[role]  || 'rgba(59,130,246,0.30)'

  return (
    <header
      className="sticky top-0 z-40 flex h-16 w-full items-center justify-between px-6"
      style={{
        background: 'rgba(255, 255, 255, 0.80)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(147, 197, 253, 0.45)',
        boxShadow: '0 1px 20px rgba(59, 130, 246, 0.07)',
      }}
    >
      {/* Search Bar */}
      <div className="flex flex-1 items-center gap-4 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search jobs, skills, verified drives..."
            onChange={(e) => onSearch && onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm text-slate-800 placeholder-slate-400 transition-all focus:outline-none"
            style={{
              background: 'rgba(241, 247, 255, 0.9)',
              border: '1px solid #BFDBFE',
              borderRadius: '9999px',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#60A5FA'
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)'
              e.currentTarget.style.background = '#FFFFFF'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#BFDBFE'
              e.currentTarget.style.boxShadow = 'none'
              e.currentTarget.style.background = 'rgba(241,247,255,0.9)'
            }}
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3">
        {/* Role Pill */}
        <span
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold font-mono tracking-wide"
          style={{
            backgroundColor: roleBg,
            color: roleColor,
            border: `1px solid ${roleBorder}`,
            borderRadius: '9999px',
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: roleColor }} />
          {role}
        </span>

        {/* Notifications */}
        <button
          type="button"
          title="Notifications"
          className="relative p-2 text-slate-500 hover:text-slate-800 transition-colors"
          style={{ borderRadius: '10px' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(219,234,254,0.6)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Bell className="h-4.5 w-4.5" />
          <span
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500"
            style={{ boxShadow: '0 0 0 2px rgba(255,255,255,0.9)' }}
          />
        </button>

        {/* User + Logout */}
        <div
          className="flex items-center gap-3 pl-3"
          style={{ borderLeft: '1px solid #BFDBFE' }}
        >
          <div className="flex items-center gap-2.5">
            {/* Avatar */}
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center font-bold text-white text-xs shadow-sm"
              style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}bb)` }}
            >
              {user?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="hidden lg:flex flex-col text-left leading-tight">
              <span className="text-xs font-bold text-slate-800">{user?.full_name || 'User'}</span>
              <span className="text-[11px] text-slate-500">{user?.email}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            className="flex h-8 w-8 items-center justify-center text-slate-500 transition-all"
            style={{ border: '1px solid #BFDBFE', borderRadius: '10px' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(244,63,94,0.4)'
              e.currentTarget.style.background   = 'rgba(244,63,94,0.08)'
              e.currentTarget.style.color        = '#F43F5E'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#BFDBFE'
              e.currentTarget.style.background   = 'transparent'
              e.currentTarget.style.color        = ''
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
