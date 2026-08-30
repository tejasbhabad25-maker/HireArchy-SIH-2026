import React from 'react'
import {
  LayoutDashboard,
  User,
  Briefcase,
  Award,
  FileCheck,
  BarChart3,
  BookOpen,
  MessageSquare,
  LogOut,
  Building,
  Sparkles,
  Layers,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { UserRole } from '../../types'

interface SidebarProps {
  currentPage?: string
  onNavigate?: (page: string) => void
}

const ROLE_INFO: Record<UserRole, { label: string; badge: string; color: string; icon: React.ElementType }> = {
  STUDENT: { label: 'Student Talent Hub', badge: 'Tier-1 Verified', color: '#8b5cf6', icon: GraduationCap },
  TPO: { label: 'TPO Placement Ops', badge: 'University Admin', color: '#06b6d4', icon: ShieldCheck },
  COMPANY: { label: 'Recruiter Workspace', badge: 'Enterprise Partner', color: '#10b981', icon: Building },
  ACADEMICIAN: { label: 'Faculty & Curriculum', badge: 'Research Board', color: '#f59e0b', icon: BookOpen },
}

const ROLE_NAV: Record<string, { id: string; icon: React.ElementType; label: string }[]> = {
  STUDENT: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'profile', icon: User, label: 'Profile & Skills' },
    { id: 'jobs', icon: Briefcase, label: 'Career Board' },
    { id: 'assessments', icon: Award, label: 'Skill Tests' },
    { id: 'noc', icon: FileCheck, label: 'NOC Clearance' },
  ],
  TPO: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'noc', icon: FileCheck, label: 'NOC Approvals' },
    { id: 'jobs', icon: Briefcase, label: 'Placement Drives' },
    { id: 'analytics', icon: BarChart3, label: 'TNP Analytics' },
  ],
  COMPANY: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'jobs', icon: Briefcase, label: 'Job & Drive Board' },
    { id: 'analytics', icon: BarChart3, label: 'Recruiter Analytics' },
  ],
  ACADEMICIAN: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'collaborations', icon: BookOpen, label: 'Research & Internships' },
    { id: 'testimonials', icon: MessageSquare, label: 'Testimonials' },
    { id: 'analytics', icon: BarChart3, label: 'Curriculum Analytics' },
  ],
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage = 'dashboard',
  onNavigate,
}) => {
  const { user, logout } = useAuthStore()

  const activeRole = (user?.role || 'STUDENT') as UserRole
  const navItems = ROLE_NAV[activeRole] || ROLE_NAV.STUDENT
  const roleInfo = ROLE_INFO[activeRole] || ROLE_INFO.STUDENT
  const RoleIcon = roleInfo.icon

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col border-r border-zinc-800/80 bg-zinc-950 text-white select-none">
      {/* Brand Header */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-zinc-800/80">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 font-black text-white shadow-md shadow-sky-600/20">
          <Layers className="h-4 w-4" />
        </div>
        <div>
          <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1">
            Hire<span className="text-sky-400">Archy</span>
          </h1>
          <span className="text-[10px] font-semibold text-zinc-400 tracking-wider uppercase">
            Placement Intelligence
          </span>
        </div>
      </div>

      {/* 1. Static Secure Active Portal Banner */}
      <div className="px-3 py-3 border-b border-zinc-800/60">
        <div className="flex items-center gap-2.5 rounded-lg border border-zinc-800/90 bg-zinc-900/80 px-3 py-2">
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
            style={{ backgroundColor: `${roleInfo.color}20`, color: roleInfo.color }}
          >
            <RoleIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">
              {roleInfo.label}
            </p>
            <p className="text-[10px] font-medium" style={{ color: roleInfo.color }}>
              ● {roleInfo.badge}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Navigation Links List */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3 custom-scrollbar">
        <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive = currentPage === item.id
          const Icon = item.icon

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate && onNavigate(item.id)}
              className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? 'border border-purple-500/40 bg-purple-500/15 text-purple-300 font-bold shadow-sm'
                  : 'text-zinc-400 hover:border hover:border-zinc-800 hover:bg-zinc-900/90 hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  isActive ? 'text-purple-400' : 'text-zinc-400 group-hover:text-white'
                }`}
              />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* 3. Bottom Usage Widget: Role-tailored metrics */}
      <div className="p-3 border-t border-zinc-800/80">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-bold text-zinc-300">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" />
              {activeRole === 'STUDENT' ? 'Profile Readiness' : activeRole === 'TPO' ? 'Placement Index' : 'Talent Match Rate'}
            </span>
            <span className="text-[11px] font-bold text-purple-400">
              {activeRole === 'STUDENT' ? '84%' : '92%'}
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
              style={{ width: activeRole === 'STUDENT' ? '84%' : '92%' }}
            />
          </div>

          <p className="mt-1.5 text-[10px] text-zinc-400">
            {activeRole === 'STUDENT' ? 'Tier-1 Product Readiness' : 'High match confidence'}
          </p>

          <button
            type="button"
            onClick={() => onNavigate && onNavigate(activeRole === 'STUDENT' ? 'assessments' : 'jobs')}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:opacity-90 active:scale-95"
          >
            <Award className="h-3.5 w-3.5" />
            {activeRole === 'STUDENT' ? 'Verify New Skill' : 'Explore Drives'}
          </button>
        </div>
      </div>

      {/* 4. User Profile / Settings Quick Actions */}
      <div className="border-t border-zinc-800/80 p-3 bg-zinc-950">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 text-xs font-bold text-white shadow-xs">
              {user?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {user?.full_name || 'User'}
              </p>
              <p className="truncate text-[10px] text-zinc-400">
                {user?.email || 'user@hirearchy.edu'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Logout"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 text-zinc-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
