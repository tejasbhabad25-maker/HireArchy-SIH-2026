import React, { useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useThemeStore } from '../stores/themeStore'
import { UserRole } from '../types'
import { GraduationCap, Building2, Briefcase, Award, ShieldCheck, ArrowRight, Sparkles, Layers } from 'lucide-react'

interface LoginPageProps {
  onLoginSuccess?: () => void
}

const DEMO_ACCOUNTS = [
  {
    role: 'STUDENT' as UserRole,
    email: 'student@hirearchy.edu',
    password: 'password123',
    name: 'Aarav Sharma',
    badge: 'Student Portal',
    desc: 'Verify skills, level-up badges, apply for top jobs, submit NOC',
    icon: GraduationCap,
    color: '#6366F1',
    bg: 'rgba(99,102,241,0.08)',
    border: 'rgba(99,102,241,0.25)',
  },
  {
    role: 'TPO' as UserRole,
    email: 'tpo@hirearchy.edu',
    password: 'password123',
    name: 'Dr. Vikram Malhotra',
    badge: 'TPO Placement Office',
    desc: 'Review & digitally sign NOCs, monitor branch metrics, manage drives',
    icon: Briefcase,
    color: '#0EA5E9',
    bg: 'rgba(14,165,233,0.08)',
    border: 'rgba(14,165,233,0.25)',
  },
  {
    role: 'COMPANY' as UserRole,
    email: 'recruiter@google.com',
    password: 'password123',
    name: 'Sarah Jenkins (Google)',
    badge: 'Company Recruiter',
    desc: 'Post jobs with skill requirements, review verified candidates',
    icon: Building2,
    color: '#14B8A6',
    bg: 'rgba(20,184,166,0.08)',
    border: 'rgba(20,184,166,0.25)',
  },
  {
    role: 'ACADEMICIAN' as UserRole,
    email: 'faculty@hirearchy.edu',
    password: 'password123',
    name: 'Prof. Priya Nair',
    badge: 'Faculty / Dean',
    desc: 'Curriculum mapping, cohort skill analytics, student progress tracking',
    icon: Award,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.25)',
  },
]

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('student@hirearchy.edu')
  const [password, setPassword] = useState('password123')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<UserRole>('STUDENT')
  const [branch, setBranch] = useState('Computer Science')
  const [companyName, setCompanyName] = useState('')

  const { login, signup, isLoading, error } = useAuthStore()
  const { setRoleTheme } = useThemeStore()

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSignUp) {
      const ok = await signup({
        email,
        password,
        full_name: fullName || email.split('@')[0],
        role,
        branch: role === 'STUDENT' ? branch : undefined,
        company_name: role === 'COMPANY' ? companyName : undefined,
      })
      if (ok) {
        setRoleTheme(role)
        if (onLoginSuccess) onLoginSuccess()
      }
    } else {
      const ok = await login(email, password)
      if (ok) {
        setRoleTheme(role)
        if (onLoginSuccess) onLoginSuccess()
      }
    }
  }

  const handleQuickDemoLogin = async (acc: typeof DEMO_ACCOUNTS[0]) => {
    setEmail(acc.email)
    setPassword(acc.password)
    setRole(acc.role)
    const ok = await login(acc.email, acc.password)
    if (ok) {
      setRoleTheme(acc.role)
      if (onLoginSuccess) onLoginSuccess()
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{ background: 'linear-gradient(160deg, #E2F1FE 0%, #D5EAFF 55%, #EEF4FF 100%)' }}
    >
      {/* Decorative floating orbs */}
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '8%', left: '6%', width: 320, height: 320,
          background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
          borderRadius: '50%', animation: 'float 8s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '10%', right: '5%', width: 280, height: 280,
          background: 'radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%)',
          borderRadius: '50%', animation: 'float 10s ease-in-out infinite 2s',
        }} />
        <div style={{
          position: 'absolute', top: '45%', right: '25%', width: 180, height: 180,
          background: 'radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)',
          borderRadius: '50%', animation: 'float 12s ease-in-out infinite 1s',
        }} />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">

        {/* ── LEFT: Hero & Demo Accounts ──────────────────── */}
        <div className="space-y-7 animate-fade-in">
          {/* Brand */}
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)', boxShadow: '0 6px 20px rgba(59,130,246,0.4)' }}
              >
                <Layers className="h-5 w-5" />
              </div>
              <span className="text-2xl font-black tracking-tight" style={{ color: '#0F172A' }}>
                Hire<span style={{ color: '#3B82F6' }}>Archy</span>
              </span>
            </div>

            <div>
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 mb-4 text-xs font-bold font-mono tracking-wide"
                style={{
                  background: 'rgba(99,102,241,0.09)',
                  border: '1px solid rgba(99,102,241,0.25)',
                  borderRadius: '9999px',
                  color: '#6366F1',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Unified Academia-Industry Intelligence
              </div>
              <h1
                className="text-4xl md:text-5xl font-black tracking-tight leading-[1.05]"
                style={{ color: '#0F172A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Smart Placement,<br />
                <span style={{
                  background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  Verified Skills.
                </span>
              </h1>
              <p className="mt-3 text-sm md:text-base leading-relaxed" style={{ color: '#475569' }}>
                Precision Skill Verification, Automated NOC Digital Signatures,<br className="hidden md:block" /> and Real-Time Placement Matching.
              </p>
            </div>
          </div>

          {/* Demo accounts */}
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider font-mono" style={{ color: '#94A3B8' }}>
              [Demo] 1-Click Instant Access
            </p>
            <div className="flex flex-col gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const IconComponent = acc.icon
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleQuickDemoLogin(acc)}
                    className="group flex items-center justify-between p-3.5 text-left transition-all duration-200 cursor-pointer"
                    style={{
                      background: 'rgba(255,255,255,0.80)',
                      border: `1px solid ${acc.border}`,
                      borderRadius: '16px',
                      backdropFilter: 'blur(12px)',
                      WebkitBackdropFilter: 'blur(12px)',
                      boxShadow: '0 2px 12px rgba(59,130,246,0.06)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.96)'
                      e.currentTarget.style.boxShadow = `0 6px 24px ${acc.color}18`
                      e.currentTarget.style.transform = 'translateY(-1px)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.80)'
                      e.currentTarget.style.boxShadow = '0 2px 12px rgba(59,130,246,0.06)'
                      e.currentTarget.style.transform = 'translateY(0)'
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: acc.bg, color: acc.color }}
                      >
                        <IconComponent className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm" style={{ color: '#0F172A' }}>{acc.name}</span>
                          <span
                            className="text-[10px] px-2 py-0.5 font-bold font-mono"
                            style={{ backgroundColor: acc.bg, color: acc.color, borderRadius: '9999px' }}
                          >
                            {acc.role}
                          </span>
                        </div>
                        <p className="text-xs mt-0.5 leading-snug" style={{ color: '#64748B' }}>
                          {acc.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 ml-2 transition-transform group-hover:translate-x-1"
                      style={{ color: '#94A3B8' }}
                    />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── RIGHT: Auth Form ─────────────────────────────── */}
        <div
          className="max-w-md mx-auto w-full animate-fade-in-delay"
          style={{
            background: 'rgba(255,255,255,0.88)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(147,197,253,0.5)',
            borderRadius: '28px',
            padding: '2rem',
            boxShadow: '0 20px 60px rgba(59,130,246,0.10), 0 4px 20px rgba(59,130,246,0.07)',
          }}
        >
          {/* Sign In / Create Account Tabs */}
          <div
            className="flex mb-6"
            style={{ borderBottom: '1px solid #BFDBFE' }}
          >
            {['Sign In', 'Create Account'].map((tab, i) => {
              const active = i === 0 ? !isSignUp : isSignUp
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setIsSignUp(i === 1)}
                  className="flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent"
                  style={{
                    borderColor: active ? '#3B82F6' : 'transparent',
                    color: active ? '#3B82F6' : '#94A3B8',
                  }}
                >
                  {tab}
                </button>
              )
            })}
          </div>

          {/* Error */}
          {error && (
            <div
              className="p-3 mb-4 text-sm"
              style={{
                background: 'rgba(244,63,94,0.08)',
                border: '1px solid rgba(244,63,94,0.25)',
                borderRadius: '12px',
                color: '#E11D48',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1">
                <label className="label">Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  required={isSignUp}
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@hirearchy.edu"
                required
              />
            </div>

            <div className="space-y-1">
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

            {isSignUp && (
              <>
                <div className="space-y-2">
                  <label className="label">Select Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['STUDENT', 'TPO', 'COMPANY', 'ACADEMICIAN'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className="py-2 text-xs font-bold font-mono transition-all cursor-pointer"
                        style={{
                          borderRadius: '9999px',
                          border: role === r ? '1px solid #3B82F6' : '1px solid #BFDBFE',
                          background: role === r ? 'rgba(59,130,246,0.10)' : 'rgba(240,247,255,0.8)',
                          color: role === r ? '#3B82F6' : '#64748B',
                        }}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {role === 'STUDENT' && (
                  <div className="space-y-1">
                    <label className="label">Branch / Department</label>
                    <select className="input-field" value={branch} onChange={(e) => setBranch(e.target.value)}>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Electronics & Comm.">Electronics & Comm.</option>
                      <option value="Electrical Eng.">Electrical Eng.</option>
                      <option value="AI & Data Science">AI & Data Science</option>
                    </select>
                  </div>
                )}

                {role === 'COMPANY' && (
                  <div className="space-y-1">
                    <label className="label">Company Name</label>
                    <input
                      type="text"
                      className="input-field"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Google India"
                      required
                    />
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              className="btn-primary w-full py-3 text-sm font-bold mt-2"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In to Portal')}
            </button>
          </form>

          <div className="mt-5 text-center text-xs flex items-center justify-center gap-1.5" style={{ color: '#94A3B8' }}>
            <ShieldCheck className="h-4 w-4" style={{ color: '#22C55E' }} />
            <span>Secured with Digital Verification & JWT</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
