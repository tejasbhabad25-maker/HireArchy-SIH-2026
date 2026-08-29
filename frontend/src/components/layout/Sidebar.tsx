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
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { UserRole } from '../../types'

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

  return (
    <div className="sidebar" style={{ width: '250px', position: 'fixed', left: 0, top: 0, height: '100vh', display: 'flex', flexDirection: 'column', zIndex: 30, backgroundColor: 'var(--surface)', borderRight: '1px solid var(--border)' }}>
      {/* Brand Header */}
      <div style={{ padding: '1.75rem 1.5rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <img 
          src="/LOGO1.jpeg" 
          alt="HireArchy Logo" 
          style={{ 
            height: '42px', 
            objectFit: 'contain', 
            objectPosition: 'left',
            display: 'block' 
          }} 
        />
        {/* Role pill */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
          padding: '0.25rem 0.65rem', borderRadius: '4px',
          backgroundColor: 'var(--surface-elevated)', color: 'var(--text-secondary)',
          border: '1px solid var(--border)',
          fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.03em',
        }}>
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
                borderRadius: '6px',
                border: 'none',
                backgroundColor: isActive ? 'var(--surface-elevated)' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.88rem',
                cursor: 'pointer',
                marginBottom: '0.35rem',
                textAlign: 'left',
                transition: 'all 0.15s ease',
                borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--bg)'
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
    </div>
  )
}

export default Sidebar
