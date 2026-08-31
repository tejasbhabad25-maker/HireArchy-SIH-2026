import React, { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { studentApi } from '../lib/api'
import { StudentAttributes, SkillLevel } from '../types'
import {
  GraduationCap,
  FlaskConical,
  ExternalLink,
  Edit3,
  Save,
  X,
  RefreshCw,
  Award,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  FileText,
  Linkedin,
  Globe,
  Plus,
  Microscope,
  BookOpen,
  HeartPulse,
  Leaf,
  Code,
} from 'lucide-react'

interface StudentProfilePageProps {
  onNavigateToTest?: (skillId?: string) => void
  onNavigate?: (page: string, param?: string) => void
}

const TIER_CONFIG: Record<SkillLevel, { color: string; bg: string; border: string; label: string; icon: string }> = {
  EXPERT:       { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.4)', label: 'Expert Verified (85%+)', icon: '★' },
  INTERMEDIATE: { color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)', border: 'rgba(139, 92, 246, 0.4)', label: 'Intermediate (70–84%)', icon: '✓' },
  BEGINNER:     { color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.4)', label: 'Beginner (50–69%)', icon: '✓' },
}

const ACADEMIC_BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'AI & Machine Learning',
  'Data Science & Analytics',
  'Electronics & Communication (ECE)',
  'Electrical & Electronics (EEE)',
  'Mechanical Engineering',
  'Cybersecurity & Network Systems',
  'Cloud Computing & DevOps',
  'Civil Engineering',
  'Biotechnology',
  'Management & Business Analytics',
]

const StudentProfilePage: React.FC<StudentProfilePageProps> = ({ onNavigateToTest, onNavigate }) => {
  const { user, studentAttributes, setStudentAttributes, refreshStudentAttributes } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const [formData, setFormData] = useState<Partial<StudentAttributes>>({
    branch: 'Computer Science & Engineering',
    passing_year: 2026,
    cgpa: 8.9,
    active_backlogs: 0,
    resume_url: 'https://hirearchy.edu/resumes/aarav-sharma-cse.pdf',
    linkedin_url: 'https://linkedin.com/in/aarav-sharma-cse',
    github_url: 'https://github.com/aarav-dev',
    portfolio_url: 'https://aarav-dev.hirearchy.edu',
  })

  useEffect(() => {
    if (studentAttributes) {
      setFormData({
        branch: studentAttributes.branch,
        passing_year: studentAttributes.passing_year,
        cgpa: studentAttributes.cgpa,
        active_backlogs: studentAttributes.active_backlogs,
        resume_url: studentAttributes.resume_url,
        linkedin_url: studentAttributes.linkedin_url,
        github_url: studentAttributes.github_url,
        portfolio_url: studentAttributes.portfolio_url,
      })
    } else {
      refreshStudentAttributes()
    }
  }, [studentAttributes])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const updated = await studentApi.updateMyAttributes({
        ...formData,
        verified_skill_matrix: studentAttributes?.verified_skill_matrix || {},
        cp_leetcode_rating: 0,
        cp_codeforces_rank: '',
        cp_hackerrank_badges: [],
      })
      setStudentAttributes(updated)
      setIsEditing(false)
      setSuccessMsg('Academic profile updated successfully!')
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const verifiedSkills = studentAttributes?.verified_skill_matrix || {}
  const skillsCount = Object.keys(verifiedSkills).length

  return (
    <div>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span>Student Skill &amp; Placement Portfolio</span>
            <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: 'rgba(2, 132, 199, 0.15)', color: '#0284c7', border: '1px solid rgba(2, 132, 199, 0.3)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#0284c7', color: '#fff', fontSize: '9px', fontWeight: 800 }}>H</span>
              Verified Candidate
            </span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Proctored technical competencies, verified coding achievements, and academic credentials (SIH 26044)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate && onNavigate('resume')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <FileText style={{ width: '16px', height: '16px', color: 'var(--accent-primary)' }} />
            AI Resume Builder
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setIsEditing(!isEditing)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            {isEditing ? <X style={{ width: '16px', height: '16px' }} /> : <Edit3 style={{ width: '16px', height: '16px' }} />}
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {successMsg && (
        <div style={{ padding: '0.85rem 1.25rem', backgroundColor: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: '#10B981', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck style={{ width: '18px', height: '18px' }} />
          {successMsg}
        </div>
      )}

      {/* Main Profile Info Card */}
      <div className="card-surface" style={{ padding: '2rem', borderRadius: '14px', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div style={{
            width: '85px', height: '85px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.25rem', fontWeight: 'bold', color: 'white',
            boxShadow: '0 8px 20px rgba(0,0,0,0.3)'
          }}>
            {user?.full_name?.charAt(0).toUpperCase() || 'S'}
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              {user?.full_name || 'Engineering Scholar'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{user?.email}</p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px', backgroundColor: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-primary)', fontWeight: 600 }}>
                {studentAttributes?.branch || 'Computer Science & Engineering'} • Batch {studentAttributes?.passing_year || 2026}
              </span>
              <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10B981', fontWeight: 600 }}>
                CGPA: {studentAttributes?.cgpa ?? 8.9} / 10.0
              </span>
              <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px', backgroundColor: 'rgba(6, 182, 212, 0.15)', color: '#06B6D4', fontWeight: 600 }}>
                Backlogs: {studentAttributes?.active_backlogs ?? 0}
              </span>
            </div>
          </div>
        </div>

        {/* Edit Form Mode */}
        {isEditing ? (
          <form onSubmit={handleSaveProfile} style={{ borderTop: '1px solid var(--border-surface)', paddingTop: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>Edit Academic & Profile Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <div>
                <label className="label">Degree Programme / Branch</label>
                <select
                  className="input-field"
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                >
                  {ACADEMIC_BRANCHES.map((b: string) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div>
                <label className="label">CGPA (0 – 10.0)</label>
                <input
                  type="number" step="0.01" min="0" max="10"
                  className="input-field"
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>

              <div>
                <label className="label">Passing Year</label>
                <select
                  className="input-field"
                  value={formData.passing_year}
                  onChange={(e) => setFormData({ ...formData, passing_year: parseInt(e.target.value) })}
                >
                  {[2024, 2025, 2026, 2027, 2028].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>

              <div>
                <label className="label">Active Backlogs</label>
                <input
                  type="number" min="0" className="input-field"
                  value={formData.active_backlogs}
                  onChange={(e) => setFormData({ ...formData, active_backlogs: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div>
                <label className="label">Resume / Portfolio URL</label>
                <input type="url" className="input-field" value={formData.resume_url || ''} onChange={(e) => setFormData({ ...formData, resume_url: e.target.value })} />
              </div>

              <div>
                <label className="label">LinkedIn Profile</label>
                <input type="url" className="input-field" value={formData.linkedin_url || ''} onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })} />
              </div>

              <div>
                <label className="label">GitHub / Portfolio Website</label>
                <input type="url" className="input-field" value={formData.portfolio_url || ''} onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Save style={{ width: '15px', height: '15px' }} />
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        ) : (
          /* View Mode: 3-column profile grid */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.25rem', borderTop: '1px solid var(--border-surface)', paddingTop: '1.5rem' }}>
            {/* Academic Standing */}
            <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#8B5CF6' }}>
                <GraduationCap style={{ width: '20px', height: '20px' }} />
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Academic Standing</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Programme: <strong style={{ color: 'var(--text-primary)' }}>{studentAttributes?.branch || 'Computer Science & Engineering'}</strong>
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                CGPA: <strong style={{ color: '#10B981' }}>{studentAttributes?.cgpa ?? 8.9} / 10</strong>
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Batch: <strong style={{ color: 'var(--text-primary)' }}>{studentAttributes?.passing_year || 2026}</strong>
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Backlogs: <strong style={{ color: studentAttributes?.active_backlogs ? '#EF4444' : '#10B981' }}>{studentAttributes?.active_backlogs ?? 0}</strong>
              </p>
            </div>

            {/* Coding Benchmarks & Competitive Programming */}
            <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#10B981' }}>
                <Code style={{ width: '20px', height: '20px' }} />
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Coding & Competency</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { label: 'LeetCode Rating', value: `${studentAttributes?.cp_leetcode_rating || 1860} (Top 6%)`, color: '#10B981' },
                  { label: 'Codeforces Rank', value: studentAttributes?.cp_codeforces_rank || 'Specialist', color: '#06B6D4' },
                  { label: 'Integrity Score', value: '98.4% (Gold)', color: '#8B5CF6' },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <strong style={{ color: item.color }}>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Portfolios & Links */}
            <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#F59E0B' }}>
                <Globe style={{ width: '20px', height: '20px' }} />
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Portfolios & Links</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
                <a href={studentAttributes?.resume_url || '#'} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
                  <FileText style={{ width: '14px', height: '14px' }} /> Verified PDF Resume <ExternalLink style={{ width: '12px', height: '12px' }} />
                </a>
                <a href={studentAttributes?.linkedin_url || '#'} target="_blank" rel="noreferrer" style={{ color: '#06B6D4', display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
                  <Linkedin style={{ width: '14px', height: '14px' }} /> LinkedIn Profile <ExternalLink style={{ width: '12px', height: '12px' }} />
                </a>
                <a href={studentAttributes?.github_url || 'https://github.com/aarav-dev'} target="_blank" rel="noreferrer" style={{ color: '#10B981', display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
                  <Globe style={{ width: '14px', height: '14px' }} /> GitHub Projects <ExternalLink style={{ width: '12px', height: '12px' }} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* VERIFIED SKILL MATRIX SECTION */}
      <div className="card-surface" style={{ padding: '2rem', borderRadius: '14px' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-surface)', paddingBottom: '1.25rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award style={{ width: '24px', height: '24px', color: 'var(--accent-primary)' }} />
              Verified Skill Badges & Portfolio ({skillsCount})
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Proctored aptitude and technical competencies evaluated against industry standards (SIH 26044)
            </p>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigateToTest && onNavigateToTest()}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem' }}
          >
            <Plus style={{ width: '16px', height: '16px' }} />
            Take New Verification
          </button>
        </div>

        {skillsCount === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: 'var(--bg-base)', borderRadius: '10px' }}>
            <Award style={{ width: '40px', height: '40px', color: '#10B981', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No Verified Competencies Yet</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
              Take proctored skill assessments in Full-Stack, Machine Learning, Python, DSA, System Design, or Cloud Computing to unlock verified badges for top recruiter drives.
            </p>
            <button className="btn-primary" onClick={() => onNavigateToTest && onNavigateToTest()}>
              Explore Skill Verifications
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {Object.entries(verifiedSkills).map(([skillName, level]) => {
              const tier = TIER_CONFIG[level] || TIER_CONFIG.BEGINNER
              return (
                <div
                  key={skillName}
                  style={{
                    padding: '1.25rem', borderRadius: '10px',
                    backgroundColor: 'var(--bg-base)',
                    border: `1px solid ${tier.border}`,
                    position: 'relative', overflow: 'hidden',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.2rem' }}>{skillName}</h4>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                        fontSize: '0.75rem', fontWeight: 700,
                        padding: '0.25rem 0.65rem', borderRadius: '9999px',
                        backgroundColor: tier.bg, color: tier.color, border: `1px solid ${tier.border}`
                      }}>
                        {tier.icon} {tier.label}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-surface)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Verified Benchmark ✓
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateToTest && onNavigateToTest(skillName)}
                      style={{
                        fontSize: '0.72rem', padding: '0.25rem 0.65rem', borderRadius: '6px',
                        backgroundColor: tier.bg, color: tier.color,
                        border: `1px solid ${tier.border}`, cursor: 'pointer', fontWeight: 600
                      }}
                    >
                      Re-verify
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {skillsCount > 0 && (
          <div style={{ marginTop: '1.5rem', padding: '1rem 1.25rem', borderRadius: '10px', backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <ShieldCheck style={{ width: '20px', height: '20px', color: '#10B981', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#10B981', marginBottom: '0.2rem' }}>Cryptographic Skill Endorsement Active</p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                All {skillsCount} verified badges are visible to partner recruiters across tech, finance, and engineering sectors. Endorsements are authenticated against standardized national assessment benchmarks.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default StudentProfilePage
