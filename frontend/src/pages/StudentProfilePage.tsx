import React, { useEffect, useState } from 'react'

import { useAuthStore } from '../stores/authStore'

import { studentApi } from '../lib/api'

import { StudentAttributes, SkillLevel } from '../types'

import {

  GraduationCap,

  Code2,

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

  Github,

  Globe,

  Plus

} from 'lucide-react'



interface StudentProfilePageProps {

  onNavigateToTest?: (skillId?: string) => void

}



const TIER_CONFIG: Record<SkillLevel, { color: string; bg: string; border: string; label: string; icon: string }> = {

  EXPERT: { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.4)', label: 'Expert Verified (85%+)', icon: '?' },

  INTERMEDIATE: { color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)', border: 'rgba(139, 92, 246, 0.4)', label: 'Intermediate (70-84%)', icon: '??' },

  BEGINNER: { color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.4)', label: 'Beginner (50-69%)', icon: '??' }

}



const StudentProfilePage: React.FC<StudentProfilePageProps> = ({ onNavigateToTest }) => {

  const { user, studentAttributes, setStudentAttributes, refreshStudentAttributes } = useAuthStore()

  const [isEditing, setIsEditing] = useState(false)

  const [syncingCP, setSyncingCP] = useState(false)

  const [loading, setLoading] = useState(false)

  const [successMsg, setSuccessMsg] = useState<string | null>(null)



  // Form State

  const [formData, setFormData] = useState<Partial<StudentAttributes>>({

    branch: 'Computer Science',

    passing_year: 2025,

    cgpa: 8.9,

    active_backlogs: 0,

    cp_leetcode_rating: 1780,

    cp_codeforces_rank: 'Specialist',

    resume_url: 'https://hirearchy.edu/resumes/aarav.pdf',

    linkedin_url: 'https://linkedin.com/in/aarav-sharma-cse',

    github_url: 'https://github.com/aaravsharma-dev',

    portfolio_url: 'https://aaravsharma.dev',

  })



  useEffect(() => {

    if (studentAttributes) {

      setFormData({

        branch: studentAttributes.branch,

        passing_year: studentAttributes.passing_year,

        cgpa: studentAttributes.cgpa,

        active_backlogs: studentAttributes.active_backlogs,

        cp_leetcode_rating: studentAttributes.cp_leetcode_rating,

        cp_codeforces_rank: studentAttributes.cp_codeforces_rank,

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

        cp_hackerrank_badges: studentAttributes?.cp_hackerrank_badges || ['5? Problem Solving', '5? Python'],

      })

      setStudentAttributes(updated)

      setIsEditing(false)

      setSuccessMsg('Academic profile updated successfully!')

      setTimeout(() => setSuccessMsg(null), 3500)

    } catch (err) {

      alert('Failed to update attributes.')

    } finally {

      setLoading(false)

    }

  }



  const handleSyncCP = async () => {

    setSyncingCP(true)

    try {

      const res = await studentApi.syncCP()

      await refreshStudentAttributes()

      setSuccessMsg(res.message || 'CP ratings synchronized!')

      setTimeout(() => setSuccessMsg(null), 3500)

    } catch (e) {

      alert('Could not sync CP platforms.')

    } finally {

      setSyncingCP(false)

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

            <span>Student Intelligence Profile</span>

            <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.3)', fontWeight: 600 }}>

              Verified Candidate

            </span>

          </h1>

          <p style={{ color: 'var(--text-secondary)' }}>

            Academia-Industry verified portfolio, skill matrix tiers, and CP ratings

          </p>

        </div>



        <div style={{ display: 'flex', gap: '0.75rem' }}>

          <button

            type="button"

            className="btn-secondary"

            onClick={handleSyncCP}

            disabled={syncingCP}

            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}

          >

            <RefreshCw style={{ width: '16px', height: '16px', animation: syncingCP ? 'spin 1s linear infinite' : 'none' }} />

            {syncingCP ? 'Syncing CP...' : 'Sync LeetCode/CF'}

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

        <div style={{ padding: '0.85rem 1.25rem', backgroundColor: 'var(--surface-elevated)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: '#10B981', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>

          <ShieldCheck style={{ width: '18px', height: '18px' }} />

          {successMsg}

        </div>

      )}



      {/* Main Profile Info Card */}

      <div className="card-surface" style={{ padding: '2rem', borderRadius: '14px', marginBottom: '2rem' }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>

          <div style={{

            width: '85px',

            height: '85px',

            borderRadius: '50%',

            backgroundColor: 'var(--surface-elevated)',

            display: 'flex',

            alignItems: 'center',

            justifyContent: 'center',

            fontSize: '2.25rem',

            fontWeight: 'bold',

            color: 'white',

            

          }}>

            {user?.full_name?.charAt(0).toUpperCase() || 'S'}

          </div>



          <div style={{ flex: 1 }}>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>

              {user?.full_name || 'Student Candidate'}

            </h2>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{user?.email}</p>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>

              <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px', backgroundColor: 'var(--surface-elevated)', color: 'var(--primary)', fontWeight: 600 }}>

                {studentAttributes?.branch || 'Computer Science'} � Batch {studentAttributes?.passing_year || 2025}

              </span>

              <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px', backgroundColor: 'var(--surface-elevated)', color: '#10B981', fontWeight: 600 }}>

                CGPA: {studentAttributes?.cgpa ?? 8.9} / 10.0

              </span>

              <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px', backgroundColor: 'var(--surface-elevated)', color: '#06B6D4', fontWeight: 600 }}>

                Backlogs: {studentAttributes?.active_backlogs ?? 0}

              </span>

            </div>

          </div>

        </div>



        {/* Edit Form Mode */}

        {isEditing ? (

          <form onSubmit={handleSaveProfile} style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>Edit Academic & Profile Information</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>

              <div>

                <label className="label">Branch</label>

                <select

                  className="input-field"

                  value={formData.branch}

                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}

                >

                  <option value="Computer Science">Computer Science</option>

                  <option value="Information Technology">Information Technology</option>

                  <option value="Electronics & Comm.">Electronics & Comm.</option>

                  <option value="Electrical Eng.">Electrical Eng.</option>

                  <option value="AI & Data Science">AI & Data Science</option>

                </select>

              </div>



              <div>

                <label className="label">CGPA (0 - 10.0)</label>

                <input

                  type="number"

                  step="0.01"

                  min="0"

                  max="10"

                  className="input-field"

                  value={formData.cgpa}

                  onChange={(e) => setFormData({ ...formData, cgpa: parseFloat(e.target.value) || 0 })}

                  required

                />

              </div>



              <div>

                <label className="label">Passing Year</label>

                <input

                  type="number"

                  className="input-field"

                  value={formData.passing_year}

                  onChange={(e) => setFormData({ ...formData, passing_year: parseInt(e.target.value) || 2025 })}

                  required

                />

              </div>



              <div>

                <label className="label">Active Backlogs</label>

                <input

                  type="number"

                  min="0"

                  className="input-field"

                  value={formData.active_backlogs}

                  onChange={(e) => setFormData({ ...formData, active_backlogs: parseInt(e.target.value) || 0 })}

                  required

                />

              </div>



              <div>

                <label className="label">LeetCode Rating</label>

                <input

                  type="number"

                  className="input-field"

                  value={formData.cp_leetcode_rating}

                  onChange={(e) => setFormData({ ...formData, cp_leetcode_rating: parseInt(e.target.value) || 0 })}

                />

              </div>



              <div>

                <label className="label">Codeforces Rank</label>

                <input

                  type="text"

                  className="input-field"

                  value={formData.cp_codeforces_rank}

                  onChange={(e) => setFormData({ ...formData, cp_codeforces_rank: e.target.value })}

                />

              </div>

            </div>



            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>

              <div>

                <label className="label">Resume URL</label>

                <input

                  type="url"

                  className="input-field"

                  value={formData.resume_url}

                  onChange={(e) => setFormData({ ...formData, resume_url: e.target.value })}

                />

              </div>

              <div>

                <label className="label">LinkedIn Profile URL</label>

                <input

                  type="url"

                  className="input-field"

                  value={formData.linkedin_url}

                  onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}

                />

              </div>

              <div>

                <label className="label">GitHub Profile URL</label>

                <input

                  type="url"

                  className="input-field"

                  value={formData.github_url}

                  onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}

                />

              </div>

              <div>

                <label className="label">Portfolio Website URL</label>

                <input

                  type="url"

                  className="input-field"

                  value={formData.portfolio_url}

                  onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}

                />

              </div>

            </div>



            <button type="submit" className="btn-primary" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>

              <Save style={{ width: '16px', height: '16px' }} />

              {loading ? 'Saving Changes...' : 'Save Academic Profile'}

            </button>

          </form>

        ) : (

          /* View Mode Cards */

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>

            <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--primary)' }}>

                <GraduationCap style={{ width: '20px', height: '20px' }} />

                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Academic Standing</span>

              </div>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>

                Branch: <strong style={{ color: 'var(--text-primary)' }}>{studentAttributes?.branch || 'Computer Science'}</strong>

              </p>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>

                CGPA: <strong style={{ color: '#10B981' }}>{studentAttributes?.cgpa ?? 8.9} / 10</strong>

              </p>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>

                Batch: <strong style={{ color: 'var(--text-primary)' }}>{studentAttributes?.passing_year || 2025}</strong>

              </p>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>

                Backlogs: <strong style={{ color: studentAttributes?.active_backlogs ? '#EF4444' : '#10B981' }}>{studentAttributes?.active_backlogs ?? 0}</strong>

              </p>

            </div>



            <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#06B6D4' }}>

                <Code2 style={{ width: '20px', height: '20px' }} />

                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Competitive Profiles</span>

              </div>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>

                LeetCode Rating: <strong style={{ color: '#06B6D4' }}>{studentAttributes?.cp_leetcode_rating || 1780}</strong>

              </p>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>

                Codeforces: <strong style={{ color: '#F59E0B' }}>{studentAttributes?.cp_codeforces_rank || 'Specialist'}</strong>

              </p>

              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>

                {(studentAttributes?.cp_hackerrank_badges || ['5? Problem Solving', '5? Python']).map((badge) => (

                  <span key={badge} style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: 'var(--surface-elevated)', color: '#06B6D4' }}>

                    {badge}

                  </span>

                ))}

              </div>

            </div>



            <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#10B981' }}>

                <Globe style={{ width: '20px', height: '20px' }} />

                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Portfolios & Resume</span>

              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>

                <a href={studentAttributes?.resume_url || '#'} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>

                  <FileText style={{ width: '14px', height: '14px' }} /> Verified PDF Resume <ExternalLink style={{ width: '12px', height: '12px' }} />

                </a>

                <a href={studentAttributes?.linkedin_url || '#'} target="_blank" rel="noreferrer" style={{ color: '#06B6D4', display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>

                  <Linkedin style={{ width: '14px', height: '14px' }} /> LinkedIn Profile <ExternalLink style={{ width: '12px', height: '12px' }} />

                </a>

                <a href={studentAttributes?.github_url || '#'} target="_blank" rel="noreferrer" style={{ color: '#A0A6B2', display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>

                  <Github style={{ width: '14px', height: '14px' }} /> GitHub Repositories <ExternalLink style={{ width: '12px', height: '12px' }} />

                </a>

              </div>

            </div>

          </div>

        )}

      </div>



      {/* VERIFIED SKILL MATRIX SECTION */}

      <div className="card-surface" style={{ padding: '2rem', borderRadius: '14px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>

          <div>

            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>

              <Award style={{ width: '24px', height: '24px', color: 'var(--primary)' }} />

              Verified Skills Matrix ({skillsCount})

            </h2>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>

              Standardized skill certifications evaluated against industry benchmarks: Beginner (50%+), Intermediate (70%+), Expert (85%+)

            </p>

          </div>



          <button

            type="button"

            className="btn-primary"

            onClick={() => onNavigateToTest && onNavigateToTest()}

            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem' }}

          >

            <Plus style={{ width: '16px', height: '16px' }} />

            Take New Assessment

          </button>

        </div>



        {skillsCount === 0 ? (

          <div style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: 'var(--bg)', borderRadius: '10px' }}>

            <Sparkles style={{ width: '40px', height: '40px', color: 'var(--primary)', margin: '0 auto 1rem' }} />

            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No Verified Skills Yet</h3>

            <p style={{ color: 'var(--text-secondary)', maxWidth: '450px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>

              Take standardized assessments in Data Structures, Python, DBMS, or VLSI to unlock verified badges for top job placements.

            </p>

            <button className="btn-primary" onClick={() => onNavigateToTest && onNavigateToTest()}>

              Explore Skill Assessments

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

                    padding: '1.25rem',

                    borderRadius: '10px',

                    backgroundColor: 'var(--bg)',

                    border: `1px solid ${tier.border}`,

                    position: 'relative',

                    overflow: 'hidden',

                  }}

                >

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>

                    <div>

                      <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.2rem' }}>{skillName}</h4>

                      <span style={{

                        display: 'inline-flex',

                        alignItems: 'center',

                        gap: '0.35rem',

                        fontSize: '0.75rem',

                        fontWeight: 700,

                        padding: '0.25rem 0.65rem',

                        borderRadius: '9999px',

                        backgroundColor: tier.bg,

                        color: tier.color,

                        border: `1px solid ${tier.border}`

                      }}>

                        {tier.icon} {tier.label}

                      </span>

                    </div>

                  </div>



                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>

                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>

                      Credential Verified ?

                    </span>

                    <button

                      type="button"

                      onClick={() => onNavigateToTest && onNavigateToTest(skillName.toLowerCase())}

                      style={{

                        padding: '0.35rem 0.75rem',

                        fontSize: '0.75rem',

                        fontWeight: 600,

                        borderRadius: '6px',

                        backgroundColor: 'transparent',

                        border: '1px solid var(--primary)',

                        color: 'var(--primary)',

                        cursor: 'pointer'

                      }}

                    >

                      Level Up Test ?

                    </button>

                  </div>

                </div>

              )

            })}

          </div>

        )}

      </div>

    </div>

  )

}



export default StudentProfilePage

