import React from 'react'
import { useAuthStore } from '../../stores/authStore'
import { useThemeStore } from '../../stores/themeStore'
import { UserRole } from '../../types'

const ROLE_PALETTE_INFO: Record<string, { name: string, primary: string, secondary: string }> = {
  STUDENT: { name: 'Student Portal', primary: '#4F46E5', secondary: '#10B981' },
  TPO: { name: 'Placement Office', primary: '#F59E0B', secondary: '#8B5CF6' },
  COMPANY: { name: 'Recruiter Dashboard', primary: '#EF4444', secondary: '#F97316' },
  ACADEMICIAN: { name: 'Academic Analytics', primary: '#0EA5E9', secondary: '#14B8A6' }
}

const ThemeSelector: React.FC = () => {
  const { user } = useAuthStore()
  const role = (user?.role || 'STUDENT') as UserRole
  const palette = ROLE_PALETTE_INFO[role] || ROLE_PALETTE_INFO.STUDENT

  return (
    <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: 'var(--bg)', border: `1px solid ${palette.primary}25` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
        <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)', fontWeight: 700 }}>
          Role Palette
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
        System-Assigned by Role
      </p>
    </div>
  )
}

export default ThemeSelector
