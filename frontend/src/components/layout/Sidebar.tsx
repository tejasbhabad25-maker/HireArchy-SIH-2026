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
  Sparkles,
  Shield,
  Palette,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { ROLE_PALETTE_INFO, UserRole } from '../../stores/themeStore'

interface SidebarProps {
  currentPage?: string
  onNavigate?: (page: string) => void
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
    { id: 'jobs', icon: Briefcase, label: 'Job & Internship Drives' },
    { id: 'analytics', icon: BarChart3, label: 'Recruiter Analytics' },
  ],
  ACADEMICIAN: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'collaborations', icon: BookOpen, label: 'Research & Internships' },
    { id: 'testimonials', icon: MessageSquare, label: 'Testimonials & Letters' },
    { id: 'analytics', icon: BarChart3, label: 'Curriculum Analytics' },
  ],
}

const ROLE_LABEL: Record<string, string> = {
  STUDENT: 'Student Portal',
  TPO: 'TPO Command Center',
  COMPANY: 'Recruiter Portal',
  ACADEMICIAN: 'Faculty Portal',
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage = 'dashboard', onNavigate }) => {
  const { user } = useAuthStore()
  const role = (user?.role || 'STUDENT') as UserRole
  const navItems = ROLE_NAV[role] || ROLE_NAV.STUDENT
  const palette = ROLE_PALETTE_INFO[role] || ROLE_PALETTE_INFO.STUDENT

  return (
    <div className="sidebar" style={{ width: '250px', position: 'fixed', left: 0, top: 0, height: '100vh', display: 'flex', flexDirection: 'column', zIndex: 30, backgroundColor: 'var(--bg-surface)', borderRight: '1px solid var(--border-surface)' }}>
      {/* Brand Header */}
      <div style={{ padding: '1.75rem 1.5rem 1.25rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
          <span className="accent-text">Hire</span>
          <span>Archy</span>
        </h1>
        {/* Role pill */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
          padding: '0.25rem 0.65rem', borderRadius: '9999px',
          backgroundColor: `${palette.primary}18`, color: palette.primary,
          fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.03em',
        }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: palette.primary }} />
          {ROLE_LABEL[role]}
        </div>
      </div>

      {/* Navigation List */}
      <nav style={{ flex: 1, padding: '0 0.75rem' }}>
        {navItems.map((item) => {
          const isActive = currentPage === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate && onNavigate(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: isActive ? `${palette.primary}20` : 'transparent',
                color: isActive ? palette.primary : 'var(--text-secondary)',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.88rem',
                cursor: 'pointer',
                marginBottom: '0.35rem',
                textAlign: 'left',
                transition: 'all 0.15s ease',
                boxShadow: isActive ? `inset 3px 0 0 ${palette.primary}` : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--bg-base)'
                  e.currentTarget.style.color = 'var(--text-primary)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }
              }}
            >
              <Icon style={{ width: '18px', height: '18px', marginRight: '0.75rem', flexShrink: 0 }} />
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Footer Role Palette Badge (Locked by System) */}
      <div style={{ padding: '1.25rem', borderTop: '1px solid var(--border-surface)' }}>
        <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: 'var(--bg-base)', border: `1px solid ${palette.primary}25` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)', fontWeight: 700 }}>
              Design Palette
            </span>
            <div style={{ display: 'flex', gap: '3px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: palette.primary }} />
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: palette.secondary }} />
            </div>
          </div>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: palette.primary }}>
            {palette.name}
          </p>
          <p style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            Locked by Role Access Control
          </p>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
