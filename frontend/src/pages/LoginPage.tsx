import React, { useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useThemeStore } from '../stores/themeStore'
import { UserRole } from '../types'
import { GraduationCap, Building2, Briefcase, Award, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react'

interface LoginPageProps {
  onLoginSuccess?: () => void
  initialIsSignUp?: boolean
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
  },
  {
    role: 'TPO' as UserRole,
    email: 'tpo@hirearchy.edu',
    password: 'password123',
    name: 'Dr. Vikram Malhotra',
    badge: 'TPO Placement Office',
    desc: 'Review & digitally sign NOCs, monitor branch metrics, manage drives',
    icon: Briefcase,
  },
  {
    role: 'COMPANY' as UserRole,
    email: 'recruiter@google.com',
    password: 'password123',
    name: 'Sarah Jenkins (Google)',
    badge: 'Company Recruiter',
    desc: 'Post jobs with skill requirements, review verified candidates',
    icon: Building2,
  },
  {
    role: 'ACADEMICIAN' as UserRole,
    email: 'faculty@hirearchy.edu',
    password: 'password123',
    name: 'Prof. Priya Nair',
    badge: 'Faculty / Dean',
    desc: 'Curriculum mapping, cohort skill analytics, student progress tracking',
    icon: Award,
  }
]

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, initialIsSignUp = false }) => {
  const [isSignUp, setIsSignUp] = useState(initialIsSignUp)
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
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--bg)',
      padding: '2rem 1rem'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '1080px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '2.5rem',
        alignItems: 'center'
      }}>
        {/* Left Side: Overview & Quick Demo Login */}
        <div>
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.85rem', borderRadius: '4px', backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
              <Sparkles style={{ width: '15px', height: '15px', color: 'var(--primary)' }} />
              Unified Academia-Industry Intelligence
            </div>
            <h1 style={{ fontSize: '2.75rem', fontWeight: '800', lineHeight: 1.15, marginBottom: '0.75rem' }}>
              <span className="accent-text">Hire</span>
              <span>Archy</span> 2.0
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              Precision Skill Verification, Automated NOC Digital Signatures, and Real-Time Placement Matching.
            </p>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              ⚡ 1-Click Instant Demo Access
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {DEMO_ACCOUNTS.map((acc) => {
                const IconComponent = acc.icon
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleQuickDemoLogin(acc)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem 1.15rem',
                      borderRadius: '8px',
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)'
                      e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border)'
                      e.currentTarget.style.backgroundColor = 'var(--surface)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-secondary)'
                      }}>
                        <IconComponent style={{ width: '18px', height: '18px' }} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{acc.name}</span>
                          <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: 'var(--surface-elevated)', color: 'var(--text-secondary)', fontWeight: 600, border: '1px solid var(--border)' }}>
                            {acc.role}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                          {acc.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowRight style={{ width: '16px', height: '16px', color: 'var(--text-secondary)' }} />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="card-elevated" style={{
          padding: '2.5rem',
        }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '1.75rem' }}>
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              style={{
                flex: 1,
                padding: '0.75rem',
                fontWeight: 600,
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: !isSignUp ? '2px solid var(--primary)' : '2px solid transparent',
                color: !isSignUp ? 'var(--primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              style={{
                flex: 1,
                padding: '0.75rem',
                fontWeight: 600,
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: isSignUp ? '2px solid var(--primary)' : '2px solid transparent',
                color: isSignUp ? 'var(--primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div style={{
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--error)',
              borderRadius: '6px',
              color: 'var(--error)',
              fontSize: '0.875rem',
              marginBottom: '1.25rem'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleAuthSubmit}>
            {isSignUp && (
              <div style={{ marginBottom: '1rem' }}>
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

            <div style={{ marginBottom: '1rem' }}>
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

            {isSignUp && (
              <>
                <div style={{ marginBottom: '1rem' }}>
                  <label className="label">Select Role</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                    {(['STUDENT', 'TPO', 'COMPANY', 'ACADEMICIAN'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        style={{
                          padding: '0.65rem',
                          borderRadius: '6px',
                          border: role === r ? '2px solid var(--primary)' : '1px solid var(--border)',
                          backgroundColor: role === r ? 'var(--surface-elevated)' : 'var(--bg)',
                          color: role === r ? 'var(--primary)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '0.85rem'
                        }}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {role === 'STUDENT' && (
                  <div style={{ marginBottom: '1rem' }}>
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
                  <div style={{ marginBottom: '1rem' }}>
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
              className="btn-primary"
              style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', marginTop: '0.5rem' }}
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In to Portal')}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldCheck style={{ width: '16px', height: '16px', color: 'var(--success)' }} />
              Secured with SHA256 Digital Verification & JWT Authentication
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
