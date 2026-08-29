import React from 'react'
import { Bell, Search, LogOut, UserCheck } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

interface HeaderProps {
  onSearch?: (query: string) => void
}

const ROLE_COLORS: Record<string, string> = {
  STUDENT: '#8B5CF6',
  TPO: '#F59E0B',
  COMPANY: '#06B6D4',
  ACADEMICIAN: '#10B981',
}

const Header: React.FC<HeaderProps> = ({ onSearch }) => {
  const { user, logout } = useAuthStore()

  const roleColor = user?.role ? (ROLE_COLORS[user.role] || '#8B5CF6') : '#8B5CF6'

  return (
    <header style={{
      backgroundColor: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border-surface)',
      padding: '1rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 20,
    }}>
      <div style={{ flex: 1, maxWidth: '420px', position: 'relative' }}>
        <Search style={{
          position: 'absolute',
          left: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-secondary)',
          width: '18px',
          height: '18px',
        }} />
        <input
          type="text"
          placeholder="Search jobs, skills, candidates..."
          onChange={(e) => onSearch && onSearch(e.target.value)}
          className="input-field"
          style={{ paddingLeft: '38px', paddingRight: '12px', height: '40px', fontSize: '0.875rem' }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        {/* Role Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            fontSize: '0.75rem',
            padding: '0.25rem 0.65rem',
            borderRadius: '9999px',
            fontWeight: 700,
            backgroundColor: `${roleColor}20`,
            color: roleColor,
            border: `1px solid ${roleColor}40`,
          }}>
            ● {user?.role || 'STUDENT'}
          </span>
        </div>

        {/* Notification Bell */}
        <button
          type="button"
          style={{
            position: 'relative',
            padding: '0.5rem',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Bell style={{ width: '18px', height: '18px' }} />
          <span style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            width: '7px',
            height: '7px',
            backgroundColor: '#10B981',
            borderRadius: '50%',
          }} />
        </button>

        {/* User Avatar & Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: 'white',
            fontSize: '0.9rem',
          }}>
            {user?.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user?.full_name || 'User'}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user?.email}</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={logout}
          title="Sign Out"
          style={{
            background: 'transparent',
            border: '1px solid var(--border-surface)',
            borderRadius: '8px',
            padding: '0.45rem',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#EF4444'
            e.currentTarget.style.borderColor = '#EF4444'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary)'
            e.currentTarget.style.borderColor = 'var(--border-surface)'
          }}
        >
          <LogOut style={{ width: '16px', height: '16px' }} />
        </button>
      </div>
    </header>
  )
}

export default Header
