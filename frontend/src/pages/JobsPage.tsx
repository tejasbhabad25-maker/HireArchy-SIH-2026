import React, { useEffect, useState } from 'react'
import { jobsApi, studentApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { JobPosting } from '../types'
import {
  MapPin, Search, CheckCircle2, Plus, X, Sparkles,
  Briefcase, Users, Eye, Bell, FileText, Filter,
  BarChart3, Clock, TrendingUp, Building2, AlertCircle,
  ChevronDown, GraduationCap, Star, Edit3, Trash2,
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────
// STUDENT VIEW — browse + apply
// ─────────────────────────────────────────────────────────────
const StudentJobsView: React.FC = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCgpa, setFilterCgpa] = useState(0)
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null)
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const load = async () => {
    try {
      const data = await jobsApi.listJobs()
      setJobs(data)
      const apps = await jobsApi.getMyApplications().catch(() => [])
      setAppliedIds(new Set(apps.map((a: any) => a.job_id)))
    } catch (e) { console.error(e) }
  }

  useEffect(() => { load() }, [])

  const handleApply = async (jobId: string) => {
    setApplyingJobId(jobId)
    try {
      await jobsApi.applyJob(jobId, { cover_note: 'Applied via HireArchy Portal' })
      setAppliedIds(new Set([...appliedIds, jobId]))
      showToast('✅ Application submitted successfully!')
    } catch (err: any) {
      showToast('❌ ' + (err.response?.data?.detail || 'Application failed.'))
    } finally { setApplyingJobId(null) }
  }

  const filtered = jobs.filter((j) => {
    const s = searchTerm.toLowerCase()
    return (
      (j.title.toLowerCase().includes(s) || j.company.toLowerCase().includes(s) || j.location.toLowerCase().includes(s)) &&
      (filterCgpa === 0 || j.min_cgpa <= filterCgpa)
    )
  })

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 200, padding: '0.85rem 1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-surface)', boxShadow: '0 8px 30px rgba(0,0,0,0.3)', fontWeight: 600, fontSize: '0.9rem' }}>
          {toast}
        </div>
      )}

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>Career Board</h1>
        <p style={{ color: 'var(--text-secondary)' }}>AI-matched opportunities based on your verified skill matrix & academic profile</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', width: '17px', height: '17px' }} />
          <input type="text" className="input-field" style={{ paddingLeft: '40px' }}
            placeholder="Search by role, company, or location..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <select className="input-field" style={{ width: '180px' }} value={filterCgpa}
          onChange={(e) => setFilterCgpa(parseFloat(e.target.value))}>
          <option value={0}>All CGPA Cutoffs</option>
          <option value={7.0}>Min CGPA ≤ 7.0</option>
          <option value={7.5}>Min CGPA ≤ 7.5</option>
          <option value={8.0}>Min CGPA ≤ 8.0</option>
          <option value={8.5}>Min CGPA ≤ 8.5</option>
        </select>
      </div>

      {/* Job Cards */}
      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {filtered.map((job) => {
          const isApplied = appliedIds.has(job.id) || job.has_applied
          const matchScore = job.match_percentage || 85
          return (
            <div key={job.id} className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px', border: '1px solid var(--border-surface)', display: 'flex', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: '300px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{job.title}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', fontWeight: 600 }}>@{job.company}</span>
                </div>
                <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><MapPin style={{ width: '14px', height: '14px' }} />{job.location}</span>
                  <span>• 💰 {job.salary}</span>
                  <span>• Min CGPA: <strong>{job.min_cgpa}</strong></span>
                  <span>• Backlogs: ≤{job.max_backlogs}</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1rem' }}>{job.description}</p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {Object.entries(job.required_skill_matrix || {}).map(([skill, lvl]) => (
                    <span key={skill} style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', borderRadius: '9999px', backgroundColor: 'rgba(139,92,246,0.12)', color: 'var(--accent-primary)', border: '1px solid rgba(139,92,246,0.3)', fontWeight: 600 }}>
                      {skill}: {lvl}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem', minWidth: '160px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.85rem', borderRadius: '9999px', backgroundColor: matchScore >= 75 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)', color: matchScore >= 75 ? '#10B981' : '#F59E0B', fontWeight: 700, fontSize: '0.82rem' }}>
                    <Sparkles style={{ width: '13px', height: '13px' }} />{matchScore}% Match
                  </div>
                  <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>{matchScore >= 80 ? 'High Candidate Fit ✓' : 'Skill Gaps Present'}</p>
                </div>
                {isApplied ? (
                  <button disabled style={{ padding: '0.65rem 1.25rem', borderRadius: '8px', backgroundColor: 'rgba(16,185,129,0.15)', border: '1px solid #10B981', color: '#10B981', fontWeight: 600, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <CheckCircle2 style={{ width: '15px', height: '15px' }} /> Applied
                  </button>
                ) : (
                  <button type="button" className="btn-primary"
                    onClick={() => handleApply(job.id)}
                    disabled={applyingJobId === job.id}
                    style={{ padding: '0.65rem 1.25rem', fontSize: '0.88rem' }}>
                    {applyingJobId === job.id ? 'Applying…' : 'Apply Now →'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <Briefcase style={{ width: '40px', height: '40px', margin: '0 auto 1rem', opacity: 0.4 }} />
            <p>No matching drives found. Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TPO VIEW — manage drives, publish notices, student pool
// ─────────────────────────────────────────────────────────────

interface NoticeItem { id: string; title: string; body: string; date: string; type: 'DRIVE' | 'GENERAL' | 'URGENT' }

const TPOJobsView: React.FC = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [activeTab, setActiveTab] = useState<'drives' | 'notices' | 'students'>('drives')
  const [showPostModal, setShowPostModal] = useState(false)
  const [showNoticeModal, setShowNoticeModal] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  // Sample students data (would come from API in production)
  const [students] = useState([
    { id: 'stu-0001', name: 'Aarav Sharma', branch: 'CSE', cgpa: 9.1, skills: 3, noc: 'APPROVED', placed: true },
    { id: 'stu-0002', name: 'Ananya Iyer', branch: 'IT', cgpa: 8.7, skills: 2, noc: 'PENDING', placed: false },
    { id: 'stu-0003', name: 'Rohan Verma', branch: 'ECE', cgpa: 8.2, skills: 1, noc: 'PENDING', placed: false },
    { id: 'stu-0004', name: 'Sneha Patel', branch: 'CSE', cgpa: 9.4, skills: 4, noc: 'APPROVED', placed: true },
    { id: 'stu-0005', name: 'Karan Mehta', branch: 'ME', cgpa: 7.8, skills: 1, noc: null, placed: false },
    { id: 'stu-0006', name: 'Pooja Reddy', branch: 'CSE', cgpa: 8.9, skills: 3, noc: 'APPROVED', placed: false },
  ])

  const [notices, setNotices] = useState<NoticeItem[]>([
    { id: 'n1', title: 'Google Drive – Shortlist Released', body: 'Students with DSA: EXPERT cleared Round 1. Interview scheduled for Sep 5.', date: '2026-08-28', type: 'DRIVE' },
    { id: 'n2', title: 'NOC Submission Deadline', body: 'All students with off-campus offers must submit NOC by Aug 31, 2026.', date: '2026-08-25', type: 'URGENT' },
    { id: 'n3', title: 'Pre-Placement Talk – Amazon', body: 'Amazon PPT on Sep 2 at 10 AM in Seminar Hall B. Attendance mandatory.', date: '2026-08-20', type: 'GENERAL' },
  ])

  const [newJob, setNewJob] = useState({ title: '', company: '', location: 'Bangalore, India', salary: '24 - 36 LPA', description: '', min_cgpa: 7.5, max_backlogs: 0, required_skill_matrix: { DSA: 'INTERMEDIATE' }, eligible_branches: ['Computer Science', 'Information Technology'], passing_years: [2025, 2026], is_mentorship_program: false })
  const [newNotice, setNewNotice] = useState({ title: '', body: '', type: 'GENERAL' as 'DRIVE' | 'GENERAL' | 'URGENT' })

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const load = async () => {
    try { const data = await jobsApi.listJobs(); setJobs(data) } catch (e) { console.error(e) }
  }
  useEffect(() => { load() }, [])

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await jobsApi.createJob(newJob)
      setShowPostModal(false)
      await load()
      showToast('✅ Placement drive published successfully!')
    } catch { showToast('❌ Failed to publish drive.') }
  }

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault()
    const notice: NoticeItem = { id: `n${Date.now()}`, title: newNotice.title, body: newNotice.body, type: newNotice.type, date: new Date().toISOString().split('T')[0] }
    setNotices([notice, ...notices])
    setShowNoticeModal(false)
    setNewNotice({ title: '', body: '', type: 'GENERAL' })
    showToast('✅ Notice published to all students!')
  }

  const deleteNotice = (id: string) => { setNotices(notices.filter((n) => n.id !== id)); showToast('🗑️ Notice removed.') }

  const NOTICE_COLORS: Record<string, { color: string; bg: string; label: string }> = {
    DRIVE: { color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)', label: '🏢 Drive' },
    URGENT: { color: '#EF4444', bg: 'rgba(239,68,68,0.12)', label: '🚨 Urgent' },
    GENERAL: { color: '#06B6D4', bg: 'rgba(6,182,212,0.12)', label: '📢 General' },
  }

  const nocColor = (s: string | null) => s === 'APPROVED' ? '#10B981' : s === 'PENDING' ? '#F59E0B' : 'var(--text-secondary)'
  const tabs = [
    { id: 'drives', label: 'Manage Drives', icon: Briefcase, count: jobs.length },
    { id: 'notices', label: 'Notices & Announcements', icon: Bell, count: notices.length },
    { id: 'students', label: 'Student Pool (TNP)', icon: Users, count: students.length },
  ]

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 200, padding: '0.85rem 1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-surface)', boxShadow: '0 8px 30px rgba(0,0,0,0.3)', fontWeight: 600, fontSize: '0.9rem' }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>TNP Management Console</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage placement drives, publish notices, and monitor student placement data</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={() => setShowNoticeModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
            <Bell style={{ width: '15px', height: '15px' }} /> Publish Notice
          </button>
          <button className="btn-primary" onClick={() => setShowPostModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Plus style={{ width: '16px', height: '16px' }} /> New Drive
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Active Drives', value: jobs.length, icon: Briefcase, color: '#8B5CF6' },
          { label: 'Total Students', value: students.length, icon: Users, color: '#06B6D4' },
          { label: 'Placed', value: students.filter(s => s.placed).length, icon: CheckCircle2, color: '#10B981' },
          { label: 'NOC Pending', value: students.filter(s => s.noc === 'PENDING').length, icon: Clock, color: '#F59E0B' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.25rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{kpi.label}</span>
              <kpi.icon style={{ width: '17px', height: '17px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-surface)', paddingBottom: '0' }}>
        {tabs.map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id as any)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem', borderRadius: '8px 8px 0 0', border: 'none', cursor: 'pointer', fontWeight: activeTab === tab.id ? 700 : 500, fontSize: '0.88rem', color: activeTab === tab.id ? '#06B6D4' : 'var(--text-secondary)', backgroundColor: activeTab === tab.id ? 'rgba(6,182,212,0.1)' : 'transparent', borderBottom: activeTab === tab.id ? '2px solid #06B6D4' : '2px solid transparent', transition: 'all 0.15s' }}>
            <tab.icon style={{ width: '16px', height: '16px' }} />
            {tab.label}
            <span style={{ padding: '0.1rem 0.45rem', borderRadius: '9999px', backgroundColor: activeTab === tab.id ? 'rgba(6,182,212,0.2)' : 'var(--bg-base)', fontSize: '0.72rem', fontWeight: 700 }}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* ── TAB: DRIVES ── */}
      {activeTab === 'drives' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {jobs.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <Briefcase style={{ width: '40px', height: '40px', margin: '0 auto 1rem', opacity: 0.4 }} />
              <p style={{ marginBottom: '1rem' }}>No drives yet. Publish your first placement drive.</p>
              <button className="btn-primary" onClick={() => setShowPostModal(true)}>+ New Drive</button>
            </div>
          )}
          {jobs.map((job) => (
            <div key={job.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{job.title}</h3>
                  <span style={{ fontSize: '0.8rem', color: '#8B5CF6', fontWeight: 600 }}>@{job.company}</span>
                  <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10B981', fontWeight: 700 }}>ACTIVE</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                  <span><MapPin style={{ width: '13px', height: '13px', display: 'inline', verticalAlign: 'middle' }} /> {job.location}</span>
                  <span>💰 {job.salary}</span>
                  <span>Min CGPA: {job.min_cgpa}</span>
                  <span>Backlogs: ≤{job.max_backlogs}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
                  {Object.entries(job.required_skill_matrix || {}).map(([skill, lvl]) => (
                    <span key={skill} style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', backgroundColor: 'rgba(139,92,246,0.12)', color: 'var(--accent-primary)', fontWeight: 600 }}>{skill}: {lvl}</span>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                <button className="btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Eye style={{ width: '14px', height: '14px' }} /> Applicants
                </button>
                <button className="btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#EF4444', borderColor: 'rgba(239,68,68,0.3)' }}>
                  <Trash2 style={{ width: '14px', height: '14px' }} /> Close
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── TAB: NOTICES ── */}
      {activeTab === 'notices' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.25rem' }}>
            <button className="btn-primary" onClick={() => setShowNoticeModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
              <Bell style={{ width: '15px', height: '15px' }} /> Publish New Notice
            </button>
          </div>
          {notices.map((notice) => {
            const nc = NOTICE_COLORS[notice.type]
            return (
              <div key={notice.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px', border: `1px solid ${nc.color}25`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', backgroundColor: nc.bg, color: nc.color, fontWeight: 700 }}>{nc.label}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{notice.date}</span>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem' }}>{notice.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{notice.body}</p>
                </div>
                <button onClick={() => deleteNotice(notice.id)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.25rem', flexShrink: 0 }}>
                  <X style={{ width: '16px', height: '16px' }} />
                </button>
              </div>
            )
          })}
          {notices.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <Bell style={{ width: '40px', height: '40px', margin: '0 auto 1rem', opacity: 0.4 }} />
              <p>No notices published yet.</p>
            </div>
          )}
        </div>
      )}

      {/* ── TAB: STUDENTS (TNP DATA) ── */}
      {activeTab === 'students' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
              <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', width: '15px', height: '15px', color: 'var(--text-secondary)' }} />
              <input type="text" className="input-field" style={{ paddingLeft: '34px', fontSize: '0.88rem' }} placeholder="Search students…" />
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {students.filter(s => s.placed).length} placed / {students.length} total
            </div>
          </div>

          {/* Table */}
          <div className="card-surface" style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-surface)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-surface)', backgroundColor: 'var(--bg-base)' }}>
                  {['Student', 'Branch', 'CGPA', 'Skills Verified', 'NOC Status', 'Placed', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: '0.85rem 1rem', textAlign: 'left', fontWeight: 700, fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={s.id} style={{ borderBottom: i < students.length - 1 ? '1px solid var(--border-surface)' : 'none', transition: 'background 0.12s' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-base)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 700 }}>{s.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.id}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ padding: '0.2rem 0.55rem', borderRadius: '6px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)', fontSize: '0.78rem', fontWeight: 600 }}>{s.branch}</span>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 700, color: s.cgpa >= 9 ? '#10B981' : s.cgpa >= 8 ? '#8B5CF6' : '#F59E0B' }}>{s.cgpa}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Star style={{ width: '14px', height: '14px', color: '#F59E0B' }} />
                        <span style={{ fontWeight: 600 }}>{s.skills}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ padding: '0.2rem 0.55rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, backgroundColor: `${nocColor(s.noc)}18`, color: nocColor(s.noc) }}>
                        {s.noc || 'Not Applied'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {s.placed
                        ? <span style={{ color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}><CheckCircle2 style={{ width: '14px', height: '14px' }} /> Yes</span>
                        : <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>—</span>}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Eye style={{ width: '13px', height: '13px' }} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── MODAL: Publish Drive ── */}
      {showPostModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card-surface" style={{ width: '100%', maxWidth: '600px', padding: '2rem', borderRadius: '16px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>📢 Publish Placement Drive</h2>
              <button type="button" onClick={() => setShowPostModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X style={{ width: '20px', height: '20px' }} /></button>
            </div>
            <form onSubmit={handleCreateDrive}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div><label className="label">Job Title</label><input type="text" className="input-field" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} placeholder="e.g. Software Development Engineer I" required /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div><label className="label">Company Name</label><input type="text" className="input-field" value={newJob.company} onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} placeholder="e.g. Google" required /></div>
                  <div><label className="label">Location</label><input type="text" className="input-field" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} required /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div><label className="label">Salary / CTC</label><input type="text" className="input-field" value={newJob.salary} onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })} required /></div>
                  <div><label className="label">Min CGPA Cutoff</label><input type="number" step="0.1" min="0" max="10" className="input-field" value={newJob.min_cgpa} onChange={(e) => setNewJob({ ...newJob, min_cgpa: parseFloat(e.target.value) || 0 })} required /></div>
                </div>
                <div><label className="label">Drive Description / JD</label><textarea className="input-field" rows={4} value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} placeholder="Key responsibilities, tech stack, expectations…" required /></div>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '1.5rem', fontSize: '1rem' }}>
                🚀 Publish Drive
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Publish Notice ── */}
      {showNoticeModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card-surface" style={{ width: '100%', maxWidth: '500px', padding: '2rem', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>📣 Publish Notice</h2>
              <button type="button" onClick={() => setShowNoticeModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X style={{ width: '20px', height: '20px' }} /></button>
            </div>
            <form onSubmit={handlePublishNotice}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <label className="label">Notice Type</label>
                  <select className="input-field" value={newNotice.type} onChange={(e) => setNewNotice({ ...newNotice, type: e.target.value as any })}>
                    <option value="GENERAL">📢 General Announcement</option>
                    <option value="DRIVE">🏢 Drive Update</option>
                    <option value="URGENT">🚨 Urgent Notice</option>
                  </select>
                </div>
                <div><label className="label">Title</label><input type="text" className="input-field" value={newNotice.title} onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })} placeholder="e.g. Shortlist Released – Round 2" required /></div>
                <div><label className="label">Message</label><textarea className="input-field" rows={4} value={newNotice.body} onChange={(e) => setNewNotice({ ...newNotice, body: e.target.value })} placeholder="Write the full announcement details here…" required /></div>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '1.25rem' }}>
                📣 Publish to All Students
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// COMPANY VIEW — post drives, see applicants
// ─────────────────────────────────────────────────────────────
const CompanyJobsView: React.FC = () => {
  const { user } = useAuthStore()
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [showPostModal, setShowPostModal] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [newJob, setNewJob] = useState({ title: '', company: user?.company_name || '', location: 'Bangalore, India', salary: '24 - 36 LPA', description: '', min_cgpa: 7.5, max_backlogs: 0, required_skill_matrix: { DSA: 'INTERMEDIATE' }, eligible_branches: ['Computer Science', 'Information Technology'], passing_years: [2025, 2026], is_mentorship_program: false })

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }
  const load = async () => { try { setJobs(await jobsApi.listJobs()) } catch (e) { console.error(e) } }
  useEffect(() => { load() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await jobsApi.createJob(newJob); setShowPostModal(false); await load(); showToast('✅ Job drive posted!') }
    catch { showToast('❌ Failed to post drive.') }
  }

  return (
    <div>
      {toast && (
        <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 200, padding: '0.85rem 1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-surface)', boxShadow: '0 8px 30px rgba(0,0,0,0.3)', fontWeight: 600, fontSize: '0.9rem' }}>{toast}</div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>My Job Drives</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Post campus drives and review skill-verified applicants</p>
        </div>
        <button className="btn-primary" onClick={() => setShowPostModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Plus style={{ width: '16px', height: '16px' }} /> Post New Drive
        </button>
      </div>

      <div style={{ display: 'grid', gap: '1.1rem' }}>
        {jobs.map((job) => (
          <div key={job.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{job.title}</h3>
                <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10B981', fontWeight: 700 }}>ACTIVE</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{job.location} · {job.salary} · Min CGPA {job.min_cgpa}</p>
            </div>
            <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem' }}>
              <Eye style={{ width: '14px', height: '14px' }} /> View Applicants
            </button>
          </div>
        ))}
        {jobs.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <Building2 style={{ width: '40px', height: '40px', margin: '0 auto 1rem', opacity: 0.4 }} />
            <p style={{ marginBottom: '1rem' }}>No drives posted yet.</p>
            <button className="btn-primary" onClick={() => setShowPostModal(true)}>Post First Drive →</button>
          </div>
        )}
      </div>

      {showPostModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card-surface" style={{ width: '100%', maxWidth: '580px', padding: '2rem', borderRadius: '16px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Post Campus Drive</h2>
              <button type="button" onClick={() => setShowPostModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X style={{ width: '20px', height: '20px' }} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div><label className="label">Job Title</label><input type="text" className="input-field" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} required placeholder="e.g. SDE-1" /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div><label className="label">Company</label><input type="text" className="input-field" value={newJob.company} onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} required /></div>
                  <div><label className="label">Location</label><input type="text" className="input-field" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} required /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div><label className="label">CTC / Salary</label><input type="text" className="input-field" value={newJob.salary} onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })} required /></div>
                  <div><label className="label">Min CGPA</label><input type="number" step="0.1" className="input-field" value={newJob.min_cgpa} onChange={(e) => setNewJob({ ...newJob, min_cgpa: parseFloat(e.target.value) })} required /></div>
                </div>
                <div><label className="label">Job Description</label><textarea className="input-field" rows={4} value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} required placeholder="Describe the role…" /></div>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '1.25rem' }}>🚀 Publish Drive</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

import CollaborationsPage from './CollaborationsPage'

// ─────────────────────────────────────────────────────────────
// ROUTER
// ─────────────────────────────────────────────────────────────
const JobsPage: React.FC = () => {
  const { user } = useAuthStore()
  if (user?.role === 'TPO') return <TPOJobsView />
  if (user?.role === 'COMPANY') return <CompanyJobsView />
  if (user?.role === 'ACADEMICIAN') return <CollaborationsPage />
  return <StudentJobsView />
}

export default JobsPage
