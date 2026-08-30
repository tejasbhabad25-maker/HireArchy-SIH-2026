import React, { useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useThemeStore } from '../stores/themeStore'
import { UserRole } from '../types'
import { GraduationCap, Building2, Briefcase, Award, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react'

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
    color: '#8B5CF6'
  },
  {
    role: 'TPO' as UserRole,
    email: 'tpo@hirearchy.edu',
    password: 'password123',
    name: 'Dr. Vikram Malhotra',
    badge: 'TPO Placement Office',
    desc: 'Review & digitally sign NOCs, monitor branch metrics, manage drives',
    icon: Briefcase,
    color: '#F59E0B'
  },
  {
    role: 'COMPANY' as UserRole,
    email: 'recruiter@google.com',
    password: 'password123',
    name: 'Sarah Jenkins (Google)',
    badge: 'Company Recruiter',
    desc: 'Post jobs with skill requirements, review verified candidates',
    icon: Building2,
    color: '#06B6D4'
  },
  {
    role: 'ACADEMICIAN' as UserRole,
    email: 'faculty@hirearchy.edu',
    password: 'password123',
    name: 'Prof. Priya Nair',
    badge: 'Faculty / Dean',
    desc: 'Curriculum mapping, cohort skill analytics, student progress tracking',
    icon: Award,
    color: '#10B981'
  }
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
    <div className="min-h-screen flex items-center justify-center bg-bg-base px-4 py-8">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        {/* Left Side: Overview & Quick Demo Login */}
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-primary/10 border border-accent-primary/20 text-accent-primary text-xs font-bold font-mono tracking-wide">
              <Sparkles className="h-4 w-4" />
              Unified Academia-Industry Intelligence
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight font-heading leading-none text-white">
              <span className="accent-text">Hire</span>
              <span>Archy</span> 2.0
            </h1>
            <p className="text-text-secondary text-sm md:text-base leading-relaxed">
              Precision Skill Verification, Automated NOC Digital Signatures, and Real-Time Placement Matching.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary font-mono">
              [Demo] 1-Click Instant Demo Access
            </p>
            <div className="flex flex-col gap-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const IconComponent = acc.icon
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleQuickDemoLogin(acc)}
                    className="flex items-center justify-between p-4 rounded-xl bg-bg-surface border border-border-surface text-white text-left hover:scale-[1.01] hover:border-opacity-100 transition-all duration-200 cursor-pointer shadow-sm group"
                    style={{ borderColor: `rgba(${acc.role === 'STUDENT' ? '139,92,246' : acc.role === 'TPO' ? '245,158,11' : acc.role === 'COMPANY' ? '6,182,212' : '16,185,129'}, 0.3)` }}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="h-10 w-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${acc.color}15`, color: acc.color }}
                      >
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm group-hover:text-accent-primary transition-colors">{acc.name}</span>
                          <span 
                            className="text-[10px] px-2 py-0.5 rounded font-bold font-mono"
                            style={{ backgroundColor: `${acc.color}20`, color: acc.color }}
                          >
                            {acc.role}
                          </span>
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5 leading-snug">
                          {acc.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-text-secondary group-hover:translate-x-1 transition-transform" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="glass-card rounded-xl p-8 shadow-xl border border-border-surface max-w-md mx-auto w-full">
          {/* Tabs */}
          <div className="flex border-b border-border-surface mb-6">
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent border-transparent ${
                !isSignUp ? 'text-accent-primary border-accent-primary' : 'text-text-secondary hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent border-transparent ${
                isSignUp ? 'text-accent-primary border-accent-primary' : 'text-text-secondary hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 mb-4 bg-error-red/10 border border-error-red/30 rounded-lg text-error-red text-sm">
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
                placeholder="********"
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
                        className={`py-2 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                          role === r 
                            ? 'bg-accent-primary/10 border-accent-primary text-accent-primary' 
                            : 'bg-bg-base border-border-surface text-text-secondary hover:bg-bg-surface hover:text-white'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {role === 'STUDENT' && (
                  <div className="space-y-1">
                    <label className="label">Branch / Department</label>
                    <select
                      className="input-field"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                    >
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
              className="btn-primary w-full py-3 text-sm font-bold mt-4"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In to Portal')}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-text-secondary flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-success" />
            <span>Secured with Digital Verification & JWT</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
