import React from 'react'
import {
  Bell,
  Search,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

interface HeaderProps {
  onSearch?: (query: string) => void
  onCreateNew?: () => void
  onExport?: () => void
  onFilter?: () => void
}

const ROLE_COLORS: Record<string, string> = {
  STUDENT: '#8b5cf6', // Royal Purple
  TPO: '#06b6d4',     // Cyan
  COMPANY: '#10b981', // Mint Emerald
  ACADEMICIAN: '#f59e0b', // Amber
}

export const Header: React.FC<HeaderProps> = ({
  onSearch,
}) => {
  const { user, logout } = useAuthStore()
  const roleColor = user?.role ? ROLE_COLORS[user.role] || '#8b5cf6' : '#8b5cf6'

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-zinc-800/80 bg-zinc-950/80 px-6 backdrop-blur-md">
      {/* Search Bar */}
      <div className="flex flex-1 items-center gap-4 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search jobs, skills, verified drives..."
            onChange={(e) => onSearch && onSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 transition-all focus:border-purple-500 focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-inner"
          />
        </div>
      </div>

      {/* Right side items */}
      <div className="flex items-center gap-4">
        {/* Role Pill */}
        <span
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold font-mono tracking-wide"
          style={{
            backgroundColor: `${roleColor}18`,
            color: roleColor,
            borderColor: `${roleColor}35`,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: roleColor }} />
          {user?.role || 'STUDENT'}
        </span>

        {/* Notifications Icon */}
        <button
          type="button"
          title="Notifications"
          className="relative p-2 text-zinc-400 hover:text-white transition-colors rounded-lg hover:bg-zinc-900"
        >
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-zinc-950" />
        </button>

        {/* User Info & Logout */}
        <div className="flex items-center gap-3 pl-3 border-l border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white text-xs shadow-sm">
              {user?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="hidden lg:flex flex-col text-left leading-tight">
              <span className="text-xs font-bold text-white">{user?.full_name || 'User'}</span>
              <span className="text-[11px] text-zinc-400">{user?.email}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 transition-all hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
