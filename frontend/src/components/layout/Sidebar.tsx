import React from 'react'
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Building,
  FileCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { UserRole } from '../../types'

interface SidebarProps {
  currentPage?: string
  onNavigate?: (page: string) => void
}

const ROLE_INFO: Record<UserRole, { label: string; badge: string; icon: React.ElementType }> = {
  STUDENT: { label: 'Student Skill Portal', badge: 'Tier-1 Verified', icon: GraduationCap },
  TPO: { label: 'Office of Placement & TPO', badge: 'Directorate Cell', icon: ShieldCheck },
  COMPANY: { label: 'Corporate Recruiter & Industry', badge: 'Enterprise Partner', icon: Building },
  ACADEMICIAN: { label: 'Academic Faculty & Research', badge: 'Faculty Board', icon: BookOpen },
}

const ROLE_NAV: Record<UserRole, { id: string; icon: React.ElementType; label: string }[]> = {
  STUDENT: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'profile', icon: User, label: 'Student Profile & Badges' },
    { id: 'resume', icon: FileText, label: 'AI Resume Builder' },
    { id: 'jobs', icon: Briefcase, label: 'Jobs & Internships' },
    { id: 'assessments', icon: Award, label: 'Skill Assessments' },
    { id: 'noc', icon: FileCheck, label: 'Internship NOC Portal' },
  ],
  TPO: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'noc', icon: FileCheck, label: 'NOC Approvals' },
    { id: 'jobs', icon: Briefcase, label: 'Placement Drives' },
    { id: 'analytics', icon: BarChart3, label: 'Placement & Skill Matrix' },
  ],
  COMPANY: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'jobs', icon: Briefcase, label: 'Job & Internship Board' },
    { id: 'analytics', icon: BarChart3, label: 'Talent Demand Matrix' },
  ],
  ACADEMICIAN: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'collaborations', icon: BookOpen, label: 'Research & Internships' },
    { id: 'testimonials', icon: MessageSquare, label: 'Endorsements' },
    { id: 'analytics', icon: BarChart3, label: 'Curriculum Analytics' },
  ],
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage = 'dashboard', onNavigate }) => {
  const { user, logout } = useAuthStore()
  const activeRole = (user?.role || 'STUDENT') as UserRole
  const roleInfo = ROLE_INFO[activeRole] || ROLE_INFO.STUDENT
  const navItems = ROLE_NAV[activeRole] || ROLE_NAV.STUDENT
  const RoleIcon = roleInfo.icon

  return (
    <aside className="app-sidebar fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col select-none">
      <div className="sidebar-brand flex items-center gap-3 px-6 py-5">
        <img
          src="/logo.png"
          alt="HireArchy"
          className="h-9 w-9 rounded-lg object-contain bg-white shadow-sm ring-1 ring-slate-200/80 p-0.5"
        />
        <div className="min-w-0">
          <h1 className="brand-name flex items-center gap-1.5">
            HireArchy
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 text-[10px] font-bold ring-1 ring-sky-500/30" title="Verified by HireArchy">✓</span>
          </h1>
          <p className="brand-caption">National Skill &amp; Placement Platform</p>
        </div>
      </div>

      <div className="sidebar-role mx-4 mt-5 flex items-center gap-3">
        <div className="sidebar-role-icon" aria-hidden="true"><RoleIcon className="h-4 w-4" /></div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{roleInfo.label}</p>
          <p className="sidebar-role-badge">{roleInfo.badge}</p>
        </div>
      </div>

      <nav className="sidebar-nav flex-1 overflow-y-auto px-4 py-7" aria-label="Main navigation">
        <p className="sidebar-section-label">Workspace</p>
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate?.(item.id)}
                className={`sidebar-nav-item ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon aria-hidden="true" className="h-[17px] w-[17px]" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <div className="sidebar-account border-t px-4 py-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="account-avatar" aria-hidden="true">{user?.full_name?.charAt(0).toUpperCase() || 'U'}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.full_name || 'User'}</p>
            <p className="truncate text-xs text-slate-500">{user?.email || 'user@hirearchy.edu'}</p>
          </div>
        </div>
        <button type="button" onClick={logout} className="sidebar-logout">
          <LogOut aria-hidden="true" className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
export { Sidebar }
