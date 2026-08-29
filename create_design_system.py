import os
import json

# ============================================
# CREATE TAILWIND CONFIG
# ============================================
tailwind_config = '''/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': '#181A1D',
        'bg-surface': '#20242A',
        'border-surface': '#2E3440',
        'text-primary': '#FFFFFF',
        'text-secondary': '#A0A6B2',
        'accent-primary': 'var(--accent-primary)',
        'accent-secondary': 'var(--accent-secondary)',
        'accent-hover': 'var(--accent-hover)',
        'border-tint': 'var(--border-tint)',
      },
      borderRadius: {
        'lg': '12px',
        'md': '8px',
        'sm': '4px',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse': 'pulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          'from': { opacity: '0', transform: 'translateY(10px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          'from': { transform: 'translateX(-100%)' },
          'to': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
'''

with open('frontend/tailwind.config.js', 'w') as f:
    f.write(tailwind_config)

print("✅ tailwind.config.js created")

# ============================================
# CREATE COMPLETE INDEX.CSS
# ============================================
index_css = '''@tailwind base;
@tailwind components;
@tailwind utilities;

/* ============================================
   HIREARCHY DESIGN SYSTEM
   Complete Color Palette Implementation
   ============================================ */

:root {
  /* Base Surface Colors */
  --bg-base: #181A1D;
  --bg-surface: #20242A;
  --border-surface: #2E3440;
  --text-primary: #FFFFFF;
  --text-secondary: #A0A6B2;
  
  /* Default Theme - Neon Purple-Pink */
  --accent-primary: #8B5CF6;
  --accent-secondary: #EC4899;
  --accent-hover: #A78BFA;
  --border-tint: #7C3AED;
}

/* ============================================
   THEME 1: NEON PURPLE-PINK (Default/General)
   ============================================ */
.theme-neon {
  --accent-primary: #8B5CF6;
  --accent-secondary: #EC4899;
  --accent-hover: #A78BFA;
  --border-tint: #7C3AED;
}

/* ============================================
   THEME 2: MINT GREEN/EMERALD (Student)
   ============================================ */
.theme-mint {
  --accent-primary: #10B981;
  --accent-secondary: #34D399;
  --accent-hover: #6EE7B7;
  --border-tint: #059669;
}

/* ============================================
   THEME 3: ELECTRIC CYAN/BLUE (Industry)
   ============================================ */
.theme-cyan {
  --accent-primary: #06B6D4;
  --accent-secondary: #38BDF8;
  --accent-hover: #67E8F9;
  --border-tint: #0284C7;
}

/* ============================================
   THEME 4: WARM AMBER/GOLD (Academician)
   ============================================ */
.theme-amber {
  --accent-primary: #F59E0B;
  --accent-secondary: #FBBF24;
  --accent-hover: #FCD34D;
  --border-tint: #D97706;
}

/* ============================================
   THEME 5: BRIGHT ORANGE/CORAL (TPO)
   ============================================ */
.theme-coral {
  --accent-primary: #F97316;
  --accent-secondary: #FB923C;
  --accent-hover: #FDBA74;
  --border-tint: #EA580C;
}

/* ============================================
   BASE STYLES
   ============================================ */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background-color: var(--bg-base);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ============================================
   COMPONENT CLASSES
   ============================================ */

/* Cards */
.card-surface {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-surface);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.card-surface:hover {
  border-color: var(--border-tint);
}

/* Buttons */
.btn-primary {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover {
  background: linear-gradient(135deg, var(--accent-hover), var(--accent-secondary));
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  background: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border-surface);
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-secondary:hover {
  border-color: var(--accent-primary);
  color: var(--text-primary);
  background-color: var(--bg-base);
}

/* Inputs */
.input-field {
  width: 100%;
  padding: 0.75rem 1rem;
  background-color: var(--bg-base);
  border: 1px solid var(--border-surface);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.3s ease;
}

.input-field:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.input-field::placeholder {
  color: var(--text-secondary);
}

/* Labels */
.label {
  display: block;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

/* Accent Text */
.accent-text {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.accent-gradient {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
}

/* ============================================
   SIDEBAR STYLES
   ============================================ */

.sidebar {
  width: 250px;
  background-color: var(--bg-surface);
  border-right: 1px solid var(--border-surface);
  display: flex;
  flex-direction: column;
  padding: 1.5rem 0;
  min-height: 100vh;
}

.nav-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0.75rem 1.5rem;
  background-color: transparent;
  border: none;
  border-right: 3px solid transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 0.25rem;
}

.nav-item:hover {
  background-color: var(--bg-base);
  color: var(--text-primary);
}

.nav-item.active {
  background-color: var(--bg-base);
  border-right: 3px solid var(--accent-primary);
  color: var(--text-primary);
}

/* ============================================
   THEME SELECTOR
   ============================================ */

.theme-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.theme-dot:hover {
  transform: scale(1.2);
}

.theme-dot.active {
  border: 2px solid white;
  transform: scale(1.2);
}

/* ============================================
   ANIMATIONS
   ============================================ */

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes slideIn {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}

.slide-in {
  animation: slideIn 0.3s ease-out;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.pulse {
  animation: pulse 2s ease-in-out infinite;
}

/* ============================================
   SCROLLBAR
   ============================================ */

::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-base);
}

::-webkit-scrollbar-thumb {
  background: var(--border-surface);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--accent-primary);
}

/* ============================================
   ROLE-BASED THEME AUTO-APPLICATION
   ============================================ */

.role-student {
  --accent-primary: #10B981;
  --accent-secondary: #34D399;
  --accent-hover: #6EE7B7;
  --border-tint: #059669;
}

.role-company {
  --accent-primary: #06B6D4;
  --accent-secondary: #38BDF8;
  --accent-hover: #67E8F9;
  --border-tint: #0284C7;
}

.role-academician {
  --accent-primary: #F59E0B;
  --accent-secondary: #FBBF24;
  --accent-hover: #FCD34D;
  --border-tint: #D97706;
}

.role-tpo {
  --accent-primary: #F97316;
  --accent-secondary: #FB923C;
  --accent-hover: #FDBA74;
  --border-tint: #EA580C;
}

/* ============================================
   UTILITY CLASSES
   ============================================ */

.text-primary {
  color: var(--text-primary);
}

.text-secondary {
  color: var(--text-secondary);
}

.bg-base {
  background-color: var(--bg-base);
}

.bg-surface {
  background-color: var(--bg-surface);
}

.border-surface {
  border-color: var(--border-surface);
}

.text-accent {
  color: var(--accent-primary);
}

.bg-accent {
  background-color: var(--accent-primary);
}

.border-accent {
  border-color: var(--accent-primary);
}

.hover-accent:hover {
  color: var(--accent-hover);
}

.hover-bg-accent:hover {
  background-color: var(--accent-hover);
}

.hover-border-accent:hover {
  border-color: var(--border-tint);
}
'''

with open('frontend/src/index.css', 'w') as f:
    f.write(index_css)

print("✅ index.css created with complete design system")

# ============================================
# UPDATE PACKAGE.JSON WITH TAILWIND
# ============================================
package_json = {
    "name": "hirearchy-frontend",
    "version": "1.0.0",
    "private": True,
    "type": "module",
    "scripts": {
        "dev": "vite",
        "build": "tsc && vite build",
        "preview": "vite preview",
        "lint": "eslint . --ext ts,tsx"
    },
    "dependencies": {
        "@monaco-editor/react": "^4.6.0",
        "@supabase/supabase-js": "^2.39.0",
        "axios": "^1.6.2",
        "framer-motion": "^10.16.16",
        "lucide-react": "^0.294.0",
        "react": "^18.2.0",
        "react-dom": "^18.2.0",
        "react-router-dom": "^6.20.1",
        "recharts": "^2.10.3",
        "zustand": "^4.4.7"
    },
    "devDependencies": {
        "@types/react": "^18.2.43",
        "@types/react-dom": "^18.2.17",
        "@vitejs/plugin-react": "^4.2.1",
        "autoprefixer": "^10.4.16",
        "postcss": "^8.4.32",
        "tailwindcss": "^3.3.6",
        "tailwindcss-animate": "^1.0.7",
        "typescript": "^5.3.2",
        "vite": "^5.0.8"
    }
}

with open('frontend/package.json', 'w') as f:
    json.dump(package_json, f, indent=2)

print("✅ package.json updated with Tailwind dependencies")

# ============================================
# CREATE POSTCSS CONFIG
# ============================================
postcss_config = '''export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
'''

with open('frontend/postcss.config.js', 'w') as f:
    f.write(postcss_config)

print("✅ postcss.config.js created")

# ============================================
# CREATE THEME STORE WITH ROLE-BASED THEMES
# ============================================
theme_store = '''import { create } from 'zustand'

type ThemeName = 'theme-neon' | 'theme-mint' | 'theme-cyan' | 'theme-amber' | 'theme-coral'
type UserRole = 'STUDENT' | 'COMPANY' | 'TPO' | 'ACADEMICIAN'

interface ThemeState {
  theme: ThemeName
  setTheme: (theme: ThemeName) => void
  setRoleTheme: (role: UserRole) => void
}

const roleThemeMap: Record<UserRole, ThemeName> = {
  STUDENT: 'theme-mint',
  COMPANY: 'theme-cyan',
  TPO: 'theme-coral',
  ACADEMICIAN: 'theme-amber',
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: 'theme-neon',
  
  setTheme: (theme) => {
    set({ theme })
    localStorage.setItem('theme', theme)
  },
  
  setRoleTheme: (role) => {
    const theme = roleThemeMap[role] || 'theme-neon'
    set({ theme })
    localStorage.setItem('theme', theme)
  }
}))

// Initialize theme from localStorage
const savedTheme = localStorage.getItem('theme') as ThemeName | null
if (savedTheme) {
  useThemeStore.setState({ theme: savedTheme })
}
'''

with open('frontend/src/stores/themeStore.ts', 'w') as f:
    f.write(theme_store)

print("✅ themeStore.ts created with role-based themes")

# ============================================
# CREATE THEME SELECTOR COMPONENT
# ============================================
theme_selector = '''import { useThemeStore } from '../../stores/themeStore'

const ThemeSelector = () => {
  const { theme, setTheme } = useThemeStore()

  const themes = [
    { name: 'theme-neon', label: 'Neon Purple-Pink', color1: '#8B5CF6', color2: '#EC4899' },
    { name: 'theme-mint', label: 'Mint Green', color1: '#10B981', color2: '#34D399' },
    { name: 'theme-cyan', label: 'Electric Cyan', color1: '#06B6D4', color2: '#38BDF8' },
    { name: 'theme-amber', label: 'Warm Amber', color1: '#F59E0B', color2: '#FBBF24' },
    { name: 'theme-coral', label: 'Bright Coral', color1: '#F97316', color2: '#FB923C' },
  ]

  return (
    <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-surface)' }}>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', fontWeight: '600' }}>
        THEME
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        {themes.map((t) => (
          <button
            key={t.name}
            onClick={() => setTheme(t.name as any)}
            className="theme-dot"
            style={{
              background: `linear-gradient(135deg, ${t.color1}, ${t.color2})`,
              border: theme === t.name ? '2px solid white' : '2px solid transparent',
              transform: theme === t.name ? 'scale(1.2)' : 'scale(1)',
            }}
            title={t.label}
          />
        ))}
      </div>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
        Current: {themes.find(t => t.name === theme)?.label}
      </p>
    </div>
  )
}

export default ThemeSelector
'''

with open('frontend/src/components/layout/ThemeSelector.tsx', 'w') as f:
    f.write(theme_selector)

print("✅ ThemeSelector.tsx created")

# ============================================
# CREATE UPDATED SIDEBAR WITH THEME SELECTOR
# ============================================
sidebar_tsx = '''import { useNavigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  User, 
  Briefcase, 
  FileCode2, 
  FileCheck, 
  BarChart3
} from 'lucide-react'
import ThemeSelector from './ThemeSelector'

const Sidebar = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/profile', icon: User, label: 'Profile' },
    { path: '/jobs', icon: Briefcase, label: 'Jobs' },
    { path: '/assessment', icon: FileCode2, label: 'Assessments' },
    { path: '/noc', icon: FileCheck, label: 'NOC Requests' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  ]

  return (
    <div className="sidebar">
      <div style={{ padding: '0 1.5rem', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
          <span className="accent-text">Hire</span>
          <span>Archy</span>
        </h1>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          Academia-Industry Ecosystem
        </p>
      </div>

      <nav style={{ flex: 1 }}>
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <item.icon style={{ width: '20px', height: '20px', marginRight: '0.75rem' }} />
            {item.label}
          </button>
        ))}
      </nav>

      <ThemeSelector />
    </div>
  )
}

export default Sidebar
'''

with open('frontend/src/components/layout/Sidebar.tsx', 'w') as f:
    f.write(sidebar_tsx)

print("✅ Sidebar.tsx updated with ThemeSelector")

# ============================================
# CREATE UPDATED APP.TSX WITH ROLE-BASED THEME
# ============================================
app_tsx = '''import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useThemeStore } from './stores/themeStore'
import { useAuthStore } from './stores/authStore'
import Layout from './components/layout/Layout'
import DashboardPage from './pages/DashboardPage'
import JobsPage from './pages/JobsPage'
import StudentProfilePage from './pages/StudentProfilePage'
import AssessmentPage from './pages/AssessmentPage'
import NOCPage from './pages/NOCPage'
import AnalyticsPage from './pages/AnalyticsPage'
import LoginPage from './pages/LoginPage'

function App() {
  const { theme, setRoleTheme } = useThemeStore()
  const { user, isAuthenticated } = useAuthStore()
  const [showLogin, setShowLogin] = useState(true)

  useEffect(() => {
    if (user) {
      setRoleTheme(user.role)
    }
  }, [user])

  if (!isAuthenticated) {
    return (
      <div className={theme}>
        <LoginPage onLogin={() => setShowLogin(false)} />
      </div>
    )
  }

  return (
    <div className={theme}>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/profile" element={<StudentProfilePage />} />
          <Route path="/assessment" element={<AssessmentPage />} />
          <Route path="/noc" element={<NOCPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Routes>
      </Layout>
    </div>
  )
}

export default App
'''

with open('frontend/src/App.tsx', 'w') as f:
    f.write(app_tsx)

print("✅ App.tsx updated with role-based theme")

# ============================================
# CREATE UPDATED AUTH STORE
# ============================================
auth_store = '''import { create } from 'zustand'

export interface User {
  id: string
  email: string
  full_name: string
  role: 'STUDENT' | 'COMPANY' | 'TPO' | 'ACADEMICIAN'
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  
  login: (user) => {
    set({ user, isAuthenticated: true })
    localStorage.setItem('user', JSON.stringify(user))
  },
  
  logout: () => {
    set({ user: null, isAuthenticated: false })
    localStorage.removeItem('user')
  }
}))

// Initialize from localStorage
const savedUser = localStorage.getItem('user')
if (savedUser) {
  const user = JSON.parse(savedUser)
  useAuthStore.setState({ user, isAuthenticated: true })
}
'''

with open('frontend/src/stores/authStore.ts', 'w') as f:
    f.write(auth_store)

print("✅ authStore.ts created")

# ============================================
# CREATE UPDATED LOGIN PAGE WITH ROLE SELECTION
# ============================================
login_page = '''import { useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useThemeStore } from '../stores/themeStore'

interface LoginPageProps {
  onLogin: () => void
}

const LoginPage = ({ onLogin }: LoginPageProps) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'STUDENT' | 'COMPANY' | 'TPO' | 'ACADEMICIAN'>('STUDENT')
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const { setRoleTheme } = useThemeStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    setTimeout(() => {
      const user = {
        id: 'user123',
        email,
        full_name: email.split('@')[0],
        role
      }
      login(user)
      setRoleTheme(role)
      setLoading(false)
      onLogin()
    }, 1500)
  }

  const roles = [
    { value: 'STUDENT', label: 'Student', color: '#10B981' },
    { value: 'COMPANY', label: 'Company', color: '#06B6D4' },
    { value: 'TPO', label: 'TPO', color: '#F97316' },
    { value: 'ACADEMICIAN', label: 'Academician', color: '#F59E0B' },
  ]

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--bg-base)',
      padding: '1rem'
    }}>
      <div className="card-surface" style={{
        padding: '2.5rem',
        width: '100%',
        maxWidth: '450px',
        animation: 'fadeIn 0.5s ease-out'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            <span className="accent-text">Hire</span>
            <span>Archy</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Unified Academia-Industry Intelligence & Placement Ecosystem
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label className="label">Email</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label className="label">Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label className="label">Select Role</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
              {roles.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value as any)}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: role === r.value ? `2px solid ${r.color}` : '1px solid var(--border-surface)',
                    backgroundColor: role === r.value ? 'var(--bg-base)' : 'transparent',
                    color: role === r.value ? r.color : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    fontWeight: role === r.value ? '600' : '400'
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginBottom: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%' }}
          >
            Create Account
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
'''

with open('frontend/src/pages/LoginPage.tsx', 'w') as f:
    f.write(login_page)

print("✅ LoginPage.tsx created with role selection")

print("\n========================================")
print("✅ DESIGN SYSTEM COMPLETE!")
print("========================================")
print("\nCreated files:")
print("  - tailwind.config.js")
print("  - postcss.config.js")
print("  - src/index.css (Complete design system)")
print("  - src/stores/themeStore.ts (Role-based themes)")
print("  - src/stores/authStore.ts (Authentication)")
print("  - src/components/layout/ThemeSelector.tsx")
print("  - src/components/layout/Sidebar.tsx (Updated)")
print("  - src/pages/LoginPage.tsx (Role selection)")
print("  - src/App.tsx (Role-based theme)")
print("\nNext steps:")
print("  1. cd frontend")
print("  2. npm install")
print("  3. npm run dev")
