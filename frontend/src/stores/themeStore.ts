import { create } from 'zustand'

export type ThemeName = 'theme-student' | 'theme-tpo' | 'theme-company' | 'theme-academician'
export type UserRole = 'STUDENT' | 'COMPANY' | 'TPO' | 'ACADEMICIAN'

interface ThemeState {
  theme: ThemeName
  setRoleTheme: (role: UserRole) => void
  getRoleTheme: (role?: string) => ThemeName
}

export const ROLE_THEME_MAP: Record<UserRole, ThemeName> = {
  STUDENT: 'theme-student',
  TPO: 'theme-tpo',
  COMPANY: 'theme-company',
  ACADEMICIAN: 'theme-academician',
}

export const ROLE_PALETTE_INFO: Record<UserRole, { name: string; primary: string; secondary: string; label: string }> = {
  STUDENT: { name: 'Royal Purple', primary: '#8B5CF6', secondary: '#EC4899', label: 'Student Talent Theme' },
  TPO: { name: 'Cyber Cyan', primary: '#06B6D4', secondary: '#3B82F6', label: 'TPO Command Theme' },
  COMPANY: { name: 'Precision Emerald', primary: '#10B981', secondary: '#059669', label: 'Recruiter Pro Theme' },
  ACADEMICIAN: { name: 'Solar Amber', primary: '#F59E0B', secondary: '#D97706', label: 'Faculty Research Theme' },
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'theme-student',

  getRoleTheme: (role?: string) => {
    if (!role) return 'theme-student'
    return ROLE_THEME_MAP[role as UserRole] || 'theme-student'
  },

  setRoleTheme: (role: UserRole) => {
    const theme = ROLE_THEME_MAP[role] || 'theme-student'
    set({ theme })
  }
}))
