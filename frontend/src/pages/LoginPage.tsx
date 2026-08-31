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
    name: 'Aarav Sharma (CSE 2026)',
    badge: 'Student Portal',
    desc: 'Verify Full-Stack & DSA skills, practice adaptive aptitude tests, apply for top internships, track digital NOCs',
    icon: GraduationCap,
    color: '#0284c7',
  },
  {
    role: 'TPO' as UserRole,
    email: 'tpo@hirearchy.edu',
    password: 'password123',
    name: 'Dr. Vikram Malhotra (TPO Head)',
    badge: 'TPO & Institute Admin',
    desc: 'Schedule placement drives, review & digitally sign NOCs with SHA-256 seals, monitor campus placement metrics',
    icon: Briefcase,
    color: '#0f766e',
  },
  {
    role: 'COMPANY' as UserRole,
    email: 'recruiter@google.com',
    password: 'password123',
    name: 'Sarah Jenkins (TechCorp Recruiter)',
    badge: 'Industry & Recruiter Partner',
    desc: 'Post tech internships & jobs, run proctored online assessments, shortlist candidates with verified skill matrices',
    icon: Building2,
    color: '#6366f1',
  },
  {
    role: 'ACADEMICIAN' as UserRole,
    email: 'faculty@hirearchy.edu',
    password: 'password123',
    name: 'Prof. Priya Nair (Academic Dean)',
    badge: 'Faculty & Research Head',
    desc: 'Analyze curriculum skill gaps, apply for Faculty Development Programs (FDPs), launch industry research projects',
    icon: Award,
    color: '#d97706',
  },
]

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('student@hirearchy.edu')
  const [password, setPassword] = useState('password123')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<UserRole>('STUDENT')
  const [branch, setBranch] = useState('Computer Science & Engineering')
  const [companyName, setCompanyName] = useState('')
  const { login, signup, isLoading, error } = useAuthStore()
  const { setRoleTheme } = useThemeStore()

  const handleAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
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
        onLoginSuccess?.()
      }
    } else {
      const ok = await login(email, password)
      if (ok) {
        setRoleTheme(role)
        onLoginSuccess?.()
      }
    }
  }

  const handleQuickDemoLogin = async (account: typeof DEMO_ACCOUNTS[number]) => {
    setEmail(account.email)
    setPassword(account.password)
    setRole(account.role)
    const ok = await login(account.email, account.password)
    if (ok) {
      setRoleTheme(account.role)
      onLoginSuccess?.()
    }
  }

  return (
    <div className="login-shell">
      {/* Background Glassmorphism Mesh Orbs */}
      <div className="glass-bg-container" aria-hidden="true">
        <div className="glass-orb glass-orb-1" />
        <div className="glass-orb glass-orb-2" />
        <div className="glass-orb glass-orb-3" />
        <div className="glass-orb glass-orb-4" />
      </div>

      <div className="login-grid">
        <section className="login-intro animate-fade-in">
          <div className="brand-lockup mb-9 flex items-center gap-3">
            <img
              src="/logo.png"
              alt="HireArchy"
              className="h-11 w-11 rounded-xl object-contain bg-white shadow-md ring-1 ring-slate-200/80 p-1"
            />
            <div className="text-left">
              <div className="text-[1.35rem] font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
                HireArchy
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-sky-500/15 text-sky-600 text-[10px] font-bold ring-1 ring-sky-500/30" title="Verified by HireArchy">✓</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-600">SIH 26044 &bull; National Skill &amp; Placement Platform</div>
            </div>
          </div>

          <div className="mb-9 max-w-xl">
            <div className="login-kicker mb-4 inline-flex items-center gap-2" style={{ backgroundColor: 'rgba(2,132,199,0.12)', color: '#0284c7' }}>
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              Unified Skill Profiling, Internship &amp; Placement Ecosystem
            </div>
            <h1 className="max-w-lg text-4xl font-bold leading-tight tracking-[-0.04em] text-slate-900 md:text-5xl">
              Verified Skills,<br />
              <span className="text-blue-700">Predictable Placements.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 md:text-base">
              Empowering students, academicians, institutions, and recruiters with verified skill profiling, adaptive assessments, automated digital NOCs, and AI-driven placement matching.
            </p>
          </div>

          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">[Demo] 1-Click Instant Access</p>
            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((account) => {
                const Icon = account.icon
                return (
                  <button key={account.role} type="button" onClick={() => handleQuickDemoLogin(account)} className="demo-card group">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="demo-card-icon" style={{ color: account.color }}><Icon aria-hidden="true" className="h-4 w-4" /></span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-semibold text-slate-900">{account.name}</span>
                          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">{account.badge}</span>
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{account.desc}</span>
                      </span>
                    </span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        <section className="login-card w-full max-w-md p-7 animate-fade-in-delay">
          <div className="mb-7 flex border-b border-slate-200">
            {['Sign In', 'Create Account'].map((tab, index) => {
              const active = index === 0 ? !isSignUp : isSignUp
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setIsSignUp(index === 1)}
                  className={`flex-1 border-b-2 pb-3 text-sm font-semibold transition-colors ${active ? 'border-blue-700 text-blue-700' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
                >
                  {tab}
                </button>
              )
            })}
          </div>

          {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="label">Full Name</label>
                <input type="text" className="input-field" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="e.g. Aarav Sharma" required />
              </div>
            )}

            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input-field" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@hirearchy.edu" required />
            </div>

            <div>
              <label className="label">Password</label>
              <input type="password" className="input-field" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" required />
            </div>

            {isSignUp && (
              <>
                <div>
                  <label className="label">Select Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['STUDENT', 'TPO', 'COMPANY', 'ACADEMICIAN'] as UserRole[]).map((option) => (
                      <button key={option} type="button" onClick={() => setRole(option)} className={`role-option ${role === option ? 'is-selected' : ''}`}>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {role === 'STUDENT' && (
                  <div>
                    <label className="label">Branch / Department</label>
                    <select className="input-field" value={branch} onChange={(event) => setBranch(event.target.value)}>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Electronics & Comm.">Electronics & Comm.</option>
                      <option value="Electrical Eng.">Electrical Eng.</option>
                      <option value="AI & Data Science">AI & Data Science</option>
                    </select>
                  </div>
                )}

                {role === 'COMPANY' && (
                  <div>
                    <label className="label">Company Name</label>
                    <input type="text" className="input-field" value={companyName} onChange={(event) => setCompanyName(event.target.value)} placeholder="e.g. Google India" required />
                  </div>
                )}
              </>
            )}

            <button type="submit" className="btn-primary mt-2 w-full" disabled={isLoading}>
              {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In to Portal')}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-emerald-600" />
            <span>Secured with Digital Verification & JWT</span>
          </div>
        </section>
      </div>
    </div>
  )
}

export default LoginPage
