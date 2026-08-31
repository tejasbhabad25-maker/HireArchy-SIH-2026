import React, { useState } from 'react'
import { Bell, Download, Filter, Plus, Search, CheckCircle2, AlertCircle, X, Sparkles } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

interface HeaderProps {
  onSearch?: (query: string) => void
  onCreateNew?: () => void
  onExport?: () => void
  onFilter?: () => void
}

const ROLE_LABELS: Record<string, string> = {
  STUDENT: 'Student workspace',
  TPO: 'TPO placement office',
  COMPANY: 'Recruiter workspace',
  ACADEMICIAN: 'Faculty workspace',
}

interface NotificationItem {
  id: string
  title: string
  message: string
  time: string
  type: 'SUCCESS' | 'INFO' | 'URGENT'
  read: boolean
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Google Cloud SDE Drive Shortlist Released',
    message: 'Candidates with Full-Stack & DSA: EXPERT cleared Stage 1. Technical OA scheduled for Sep 5.',
    time: '10m ago',
    type: 'SUCCESS',
    read: false,
  },
  {
    id: 'n2',
    title: 'Microsoft IDC Internship NOC Digitally Sealed',
    message: 'Your NOC request for Microsoft IDC has been cryptographically signed with SHA-256 digital seal.',
    time: '2h ago',
    type: 'INFO',
    read: false,
  },
  {
    id: 'n3',
    title: 'Multimodal AI & Knowledge Graphs Opening',
    message: 'Prof. Priya Nair posted a funded research opening in Distributed Neural Knowledge Graphs.',
    time: '1d ago',
    type: 'INFO',
    read: true,
  },
]

const Header: React.FC<HeaderProps> = ({ onSearch, onCreateNew, onExport, onFilter }) => {
  const { user } = useAuthStore()
  const roleLabel = ROLE_LABELS[user?.role || 'STUDENT'] || 'HireArchy workspace'
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS)

  const unreadCount = notifications.filter(n => !n.read).length

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })))
  }

  return (
    <header className="app-header sticky top-0 z-40 flex min-h-[68px] w-full items-center justify-between gap-5 border-b px-8">
      <div className="header-search-wrap">
        <Search aria-hidden="true" className="header-search-icon" />
        <input
          aria-label="Search portal"
          type="search"
          placeholder="Search jobs, skills, verified drives..."
          onChange={(event) => onSearch?.(event.target.value)}
          className="header-search-input"
        />
      </div>

      <div className="flex min-w-0 items-center gap-2 relative">
        <span className="header-context hidden text-sm md:block">{roleLabel}</span>

        {/* Notifications Icon Button */}
        <div className="relative">
          <button
            type="button"
            className="header-icon-button relative"
            title="Notifications"
            aria-label="Notifications"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell aria-hidden="true" className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-rose-500" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-zinc-200 bg-white/95 backdrop-blur-xl p-4 shadow-2xl z-50 animate-fade-in text-zinc-900">
              <div className="flex items-center justify-between border-b pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-sky-600" />
                  <span className="font-bold text-xs uppercase tracking-wider text-zinc-700">
                    Notifications ({unreadCount} unread)
                  </span>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-[11px] font-semibold text-sky-600 hover:text-sky-700"
                  >
                    Mark read
                  </button>
                )}
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {notifications.map(n => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      n.read ? 'bg-zinc-50 border-zinc-200 opacity-75' : 'bg-sky-50/70 border-sky-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-xs text-zinc-900">{n.title}</span>
                      <span className="text-[10px] text-zinc-500">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-zinc-600 leading-snug">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button type="button" className="header-action hidden sm:inline-flex" onClick={onFilter}>
          <Filter aria-hidden="true" className="h-4 w-4" />
          Filter
        </button>
        <button type="button" className="header-action hidden sm:inline-flex" onClick={onExport}>
          <Download aria-hidden="true" className="h-4 w-4" />
          Export Report
        </button>
        <button type="button" className="header-create" onClick={onCreateNew}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          <span className="hidden sm:inline">Create new</span>
        </button>
        <div className="header-user hidden lg:block">
          <span className="header-user-name">{user?.full_name || 'User'}</span>
          <span className="header-user-email">{user?.email || 'user@hirearchy.edu'}</span>
        </div>
      </div>
    </header>
  )
}

export default Header
export { Header }
