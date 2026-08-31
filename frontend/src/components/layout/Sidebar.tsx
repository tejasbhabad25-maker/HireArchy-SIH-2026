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

const ROLE_INFO: Record<UserRole, { label: string; badge: string; color: string; bgColor: string; icon: React.ElementType }> = {
  STUDENT:     { label: 'Student Talent Hub',   badge: 'Tier-1 Verified',    color: '#6366F1', bgColor: 'rgba(99,102,241,0.10)',  icon: GraduationCap },
  TPO:         { label: 'TPO Placement Ops',    badge: 'University Admin',   color: '#0EA5E9', bgColor: 'rgba(14,165,233,0.10)', icon: ShieldCheck },
  COMPANY:     { label: 'Recruiter Workspace',  badge: 'Enterprise Partner', color: '#14B8A6', bgColor: 'rgba(20,184,166,0.10)', icon: Building },
  ACADEMICIAN: { label: 'Faculty & Curriculum', badge: 'Research Board',     color: '#F59E0B', bgColor: 'rgba(245,158,11,0.10)', icon: BookOpen },
}

const ROLE_NAV: Record<string, { id: string; icon: React.ElementType; label: string }[]> = {
  STUDENT: [
    { id: 'dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'profile',    icon: User,            label: 'Profile & Skills' },
    { id: 'jobs',       icon: Briefcase,       label: 'Career Board' },
    { id: 'assessments',icon: Award,           label: 'Skill Tests' },
    { id: 'noc',        icon: FileCheck,       label: 'NOC Clearance' },
  ],
  TPO: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'noc',       icon: FileCheck,       label: 'NOC Approvals' },
    { id: 'jobs',      icon: Briefcase,       label: 'Placement Drives' },
    { id: 'analytics', icon: BarChart3,       label: 'TNP Analytics' },
  ],
  COMPANY: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'jobs',      icon: Briefcase,       label: 'Job & Drive Board' },
    { id: 'analytics', icon: BarChart3,       label: 'Recruiter Analytics' },
  ],
  ACADEMICIAN: [
    { id: 'dashboard',       icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'collaborations',  icon: BookOpen,        label: 'Research & Internships' },
    { id: 'testimonials',    icon: MessageSquare,   label: 'Testimonials' },
    { id: 'analytics',       icon: BarChart3,       label: 'Curriculum Analytics' },
  ],
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage = 'dashboard',
  onNavigate,
}) => {
  const { user, logout } = useAuthStore()

  const activeRole = (user?.role || 'STUDENT') as UserRole
  const navItems  = ROLE_NAV[activeRole]  || ROLE_NAV.STUDENT
  const roleInfo  = ROLE_INFO[activeRole] || ROLE_INFO.STUDENT
  const RoleIcon  = roleInfo.icon

  return (
    <aside
      className="fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col select-none"
      style={{
        background: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(147, 197, 253, 0.45)',
        boxShadow: '2px 0 24px rgba(59, 130, 246, 0.07)',
      }}
    >
      {/* ── Brand Header ─────────────────────────────────── */}
      <div
        className="flex items-center gap-2.5 px-5 py-4"
        style={{ borderBottom: '1px solid rgba(147, 197, 253, 0.3)' }}
      >
        <div
          className="flex h-8 w-8 items-center justify-center rounded-xl font-black text-white shadow-md"
          style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)', boxShadow: '0 4px 12px rgba(59,130,246,0.4)' }}
        >
          <Layers className="h-4 w-4" />
        </div>
        <div>
          <h1 className="text-base font-black tracking-tight flex items-center gap-0.5" style={{ color: '#0F172A' }}>
            Hire<span style={{ color: '#3B82F6' }}>Archy</span>
          </h1>
          <span className="text-[10px] font-semibold tracking-wider uppercase" style={{ color: '#94A3B8' }}>
            Placement Intelligence
          </span>
        </div>
      </div>

      {/* ── Role Banner ───────────────────────────────────── */}
      <div className="px-3 py-3" style={{ borderBottom: '1px solid rgba(147,197,253,0.2)' }}>
        <div
          className="flex items-center gap-2.5 px-3 py-2.5"
          style={{
            background: roleInfo.bgColor,
            border: `1px solid ${roleInfo.color}30`,
            borderRadius: '14px',
          }}
        >
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${roleInfo.color}18`, color: roleInfo.color }}
          >
            <RoleIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold" style={{ color: '#0F172A' }}>
              {roleInfo.label}
            </p>
            <p className="text-[10px] font-semibold" style={{ color: roleInfo.color }}>
              ● {roleInfo.badge}
            </p>
          </div>
        </div>
      </div>

      {/* ── Navigation ───────────────────────────────────── */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
        <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#94A3B8' }}>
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
              className="group flex w-full items-center gap-3 px-3 py-2.5 text-xs font-semibold transition-all"
              style={{
                borderRadius: '12px',
                background: isActive ? `${roleInfo.color}12` : 'transparent',
                border: isActive ? `1px solid ${roleInfo.color}35` : '1px solid transparent',
                color: isActive ? roleInfo.color : '#475569',
                fontWeight: isActive ? 700 : 600,
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(219,234,254,0.5)'
                  e.currentTarget.style.color = '#0F172A'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#475569'
                }
              }}
            >
              <Icon
                className="h-4 w-4 shrink-0 transition-colors"
                style={{ color: isActive ? roleInfo.color : 'inherit' }}
              />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* ── Bottom Widget ─────────────────────────────────── */}
      <div className="p-3" style={{ borderTop: '1px solid rgba(147,197,253,0.3)' }}>
        <div
          className="p-4"
          style={{
            background: 'rgba(255,255,255,0.9)',
            border: '1px solid rgba(147,197,253,0.4)',
            borderRadius: '20px',
            boxShadow: '0 4px 16px rgba(59,130,246,0.07)',
          }}
        >
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="flex items-center gap-1.5 font-bold" style={{ color: '#0F172A' }}>
              <Sparkles className="h-3.5 w-3.5" style={{ color: roleInfo.color }} />
              {activeRole === 'STUDENT' ? 'Profile Readiness' : activeRole === 'TPO' ? 'Placement Index' : 'Talent Match Rate'}
            </span>
            <span className="text-[11px] font-bold" style={{ color: roleInfo.color }}>
              {activeRole === 'STUDENT' ? '84%' : '92%'}
            </span>
          </div>

          {/* Progress Bar */}
          <div
            className="h-1.5 w-full overflow-hidden"
            style={{ background: 'rgba(147,197,253,0.25)', borderRadius: '9999px' }}
          >
            <div
              className="h-full"
              style={{
                width: activeRole === 'STUDENT' ? '84%' : '92%',
                background: `linear-gradient(90deg, ${roleInfo.color}, ${roleInfo.color}bb)`,
                borderRadius: '9999px',
                boxShadow: `0 0 8px ${roleInfo.color}50`,
              }}
            />
          </div>

          <p className="mt-1.5 text-[10px]" style={{ color: '#94A3B8' }}>
            {activeRole === 'STUDENT' ? 'Tier-1 Product Readiness' : 'High match confidence'}
          </p>

          <button
            type="button"
            onClick={() => onNavigate && onNavigate(activeRole === 'STUDENT' ? 'assessments' : 'jobs')}
            className="mt-3 flex w-full items-center justify-center gap-1.5 py-2 text-xs font-bold text-white transition-all active:scale-95"
            style={{
              background: `linear-gradient(135deg, ${roleInfo.color}, ${roleInfo.color}cc)`,
              borderRadius: '9999px',
              boxShadow: `0 4px 12px ${roleInfo.color}40`,
              border: 'none',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            <Award className="h-3.5 w-3.5" />
            {activeRole === 'STUDENT' ? 'Verify New Skill' : 'Explore Drives'}
          </button>
        </div>
      </div>

      {/* ── User Profile Footer ───────────────────────────── */}
      <div
        className="p-3"
        style={{
          borderTop: '1px solid rgba(147,197,253,0.3)',
          background: 'rgba(240,247,255,0.6)',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm"
              style={{ background: `linear-gradient(135deg, ${roleInfo.color}, ${roleInfo.color}aa)` }}
            >
              {user?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold" style={{ color: '#0F172A' }}>
                {user?.full_name || 'User'}
              </p>
              <p className="truncate text-[10px]" style={{ color: '#94A3B8' }}>
                {user?.email || 'user@hirearchy.edu'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Logout"
            className="flex h-7 w-7 items-center justify-center transition-all"
            style={{ border: '1px solid #BFDBFE', borderRadius: '8px', color: '#94A3B8' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(244,63,94,0.4)'
              e.currentTarget.style.background = 'rgba(244,63,94,0.08)'
              e.currentTarget.style.color = '#F43F5E'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#BFDBFE'
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.color = '#94A3B8'
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
