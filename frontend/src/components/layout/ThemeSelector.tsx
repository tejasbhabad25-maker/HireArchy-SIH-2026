import React from 'react'
import { useAuthStore } from '../../stores/authStore'
import { ROLE_PALETTE_INFO, UserRole } from '../../stores/themeStore'

const ThemeSelector: React.FC = () => {
  const { user } = useAuthStore()
  const role = (user?.role || 'STUDENT') as UserRole
  const palette = ROLE_PALETTE_INFO[role] || ROLE_PALETTE_INFO.STUDENT

  return (
    <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: 'var(--bg-base)', border: `1px solid ${palette.primary}25` }}>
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
