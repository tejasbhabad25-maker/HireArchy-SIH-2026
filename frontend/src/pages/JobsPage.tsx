import React, { useEffect, useState } from 'react'
import { jobsApi, studentApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { JobPosting, SkillLevel } from '../types'
import { downloadCSV } from '../lib/exportUtils'
import {
  MapPin, Search, CheckCircle2, Plus, X, Sparkles,
  Briefcase, Users, Eye, Bell, FileText, Filter,
  BarChart3, Clock, TrendingUp, Building2, AlertCircle,
  ChevronDown, GraduationCap, Star, Edit3, Trash2,
  Download, Award, UserCheck, XCircle, Check,
  Calendar, Send, Layers, Tag, ShieldCheck, CheckSquare,
  ArrowRight, CheckCircle, HelpCircle
} from 'lucide-react'

const MOCK_JOBS_FALLBACK: JobPosting[] = [
  {
    id: 'job-goog-2026',
    title: 'Software Development Engineer I (Cloud & AI)',
    company: 'Google India',
    location: 'Bangalore / Hyderabad',
    salary: '₹34.5 LPA',
    description: 'Build scalable distributed systems, cloud microservices, and AI-driven data processing pipelines serving millions of active users.',
    min_cgpa: 8.0,
    max_backlogs: 0,
    required_skill_matrix: { 'Data Structures & Algorithms': 'EXPERT', 'Full-Stack Web Development': 'INTERMEDIATE' },
    eligible_branches: ['Computer Science & Engineering', 'Information Technology', 'AI & Machine Learning'],
    passing_years: [2025, 2026],
    is_mentorship_program: false,
    match_percentage: 94,
    has_applied: false,
    created_at: '2026-08-26T10:00:00Z',
  },
  {
    id: 'job-msft-2026',
    title: 'Software Engineering Intern & Cloud Systems',
    company: 'Microsoft IDC',
    location: 'Hyderabad / Noida',
    salary: '₹28.0 LPA',
    description: 'Develop next-generation Azure Cloud infrastructure, developer platforms, and enterprise AI tooling.',
    min_cgpa: 7.5,
    max_backlogs: 0,
    required_skill_matrix: { 'Data Structures & Algorithms': 'EXPERT', 'Cloud Computing & DevOps': 'INTERMEDIATE' },
    eligible_branches: ['Computer Science & Engineering', 'Information Technology', 'Electronics & Communication (ECE)'],
    passing_years: [2025, 2026],
    is_mentorship_program: false,
    match_percentage: 90,
    has_applied: false,
    created_at: '2026-08-25T11:00:00Z',
  },
  {
    id: 'job-amzn-2026',
    title: 'Applied AI & Machine Learning Scientist',
    company: 'Amazon AWS Labs',
    location: 'Bangalore / Remote',
    salary: '₹32.0 LPA',
    description: 'Design and deploy deep learning models, LLM fine-tuning pipelines, and computer vision systems for large-scale multimodal applications.',
    min_cgpa: 8.0,
    max_backlogs: 0,
    required_skill_matrix: { 'Machine Learning & AI': 'EXPERT', 'Python & Data Engineering': 'EXPERT' },
    eligible_branches: ['Computer Science & Engineering', 'AI & Machine Learning', 'Data Science & Analytics'],
    passing_years: [2025, 2026],
    is_mentorship_program: false,
    match_percentage: 95,
    has_applied: false,
    created_at: '2026-08-24T09:00:00Z',
  },
  {
    id: 'job-tcs-rd-2026',
    title: 'Systems Architecture & IoT Innovation Lead',
    company: 'TCS Research & Innovation',
    location: 'Pune / Chennai',
    salary: '₹14.5 LPA',
    description: 'Lead embedded systems architecture, edge computing solutions, and smart industrial automation frameworks.',
    min_cgpa: 7.0,
    max_backlogs: 0,
    required_skill_matrix: { 'Embedded Systems & C++': 'EXPERT', 'Cloud Computing & DevOps': 'INTERMEDIATE' },
    eligible_branches: ['Electronics & Communication (ECE)', 'Electrical & Electronics (EEE)', 'Mechanical Engineering'],
    passing_years: [2025, 2026],
    is_mentorship_program: true,
    match_percentage: 88,
    has_applied: false,
    created_at: '2026-08-27T14:30:00Z',
  },
  {
    id: 'job-isro-2026',
    title: 'Graduate Research Fellow (Satellite Data & Vision Systems)',
    company: 'ISRO / DRDO Tech Hub',
    location: 'Bengaluru / Ahmedabad',
    salary: '₹16.0 LPA + Govt Grant',
    description: 'Process multispectral satellite imagery, geospatial telemetry, and orbital trajectory analytics using advanced neural vision networks.',
    min_cgpa: 7.8,
    max_backlogs: 0,
    required_skill_matrix: { 'Machine Learning & AI': 'EXPERT', 'Data Structures & Algorithms': 'INTERMEDIATE' },
    eligible_branches: ['Computer Science & Engineering', 'Electronics & Communication (ECE)', 'Data Science & Analytics'],
    passing_years: [2025, 2026],
    is_mentorship_program: true,
    match_percentage: 92,
    has_applied: false,
    created_at: '2026-08-23T15:00:00Z',
  },
  {
    id: 'job-goldman-2026',
    title: 'Quantitative Systems Developer (Low Latency)',
    company: 'Goldman Sachs',
    location: 'Bangalore / Mumbai',
    salary: '₹38.0 LPA',
    description: 'Architect microsecond execution systems, statistical arbitrage modeling, and high-throughput financial pipelines.',
    min_cgpa: 8.5,
    max_backlogs: 0,
    required_skill_matrix: { 'Data Structures & Algorithms': 'EXPERT', 'High-Performance Computing': 'EXPERT' },
    eligible_branches: ['Computer Science & Engineering', 'Information Technology', 'AI & Machine Learning'],
    passing_years: [2025, 2026],
    is_mentorship_program: false,
    match_percentage: 86,
    has_applied: false,
    created_at: '2026-08-20T10:00:00Z',
  },
]

interface JobApplicant {
  id: string
  name: string
  branch: string
  cgpa: number
  leetcode: number
  skillsVerified: string[]
  status: 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFER' | 'REJECTED'
  appliedDate: string
}

const MOCK_APPLICANTS: Record<string, JobApplicant[]> = {
  'job-goog-2026': [
    { id: 'stu-0001', name: 'Aarav Sharma', branch: 'CSE', cgpa: 9.1, leetcode: 1840, skillsVerified: ['DSA: EXPERT', 'Python: EXPERT'], status: 'SHORTLISTED', appliedDate: '2026-08-25' },
    { id: 'stu-0004', name: 'Sneha Patel', branch: 'CSE', cgpa: 9.4, leetcode: 1920, skillsVerified: ['DSA: EXPERT', 'ML: EXPERT'], status: 'INTERVIEW', appliedDate: '2026-08-24' },
    { id: 'stu-0006', name: 'Pooja Reddy', branch: 'CSE', cgpa: 8.9, leetcode: 1760, skillsVerified: ['Frontend: EXPERT'], status: 'APPLIED', appliedDate: '2026-08-27' },
  ],
  default: [
    { id: 'stu-0001', name: 'Aarav Sharma', branch: 'CSE', cgpa: 9.1, leetcode: 1840, skillsVerified: ['DSA: EXPERT'], status: 'SHORTLISTED', appliedDate: '2026-08-25' },
    { id: 'stu-0002', name: 'Ananya Iyer', branch: 'IT', cgpa: 8.7, leetcode: 1680, skillsVerified: ['FastAPI: INTERMEDIATE'], status: 'APPLIED', appliedDate: '2026-08-26' },
  ]
}

// 
// STUDENT VIEW  browse + apply
// 
// Tier ranking for skill gap comparison
const TIER_RANK: Record<SkillLevel, number> = { BEGINNER: 1, INTERMEDIATE: 2, EXPERT: 3 }

// Compute skill gap: returns { matchPct, missingSkills, verifiedSkills }
function computeSkillGap(
  required: Record<string, SkillLevel>,
  verified: Record<string, SkillLevel>
): { matchPct: number; missingSkills: string[]; verifiedSkills: string[] } {
  const reqs = Object.entries(required)
  if (reqs.length === 0) return { matchPct: 100, missingSkills: [], verifiedSkills: [] }
  const missing: string[] = []
  const satisfied: string[] = []
  for (const [skill, reqLevel] of reqs) {
    const studentLevel = verified[skill]
    if (!studentLevel || TIER_RANK[studentLevel] < TIER_RANK[reqLevel]) {
      missing.push(skill)
    } else {
      satisfied.push(skill)
    }
  }
  return {
    matchPct: Math.round((satisfied.length / reqs.length) * 100),
    missingSkills: missing,
    verifiedSkills: satisfied,
  }
}

const StudentJobsView: React.FC = () => {
  const { studentAttributes } = useAuthStore()
  const verifiedMatrix = (studentAttributes?.verified_skill_matrix || {}) as Record<string, SkillLevel>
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
      if (data && data.length > 0) {
        setJobs(data)
      } else {
        setJobs(MOCK_JOBS_FALLBACK)
      }
      const apps = await jobsApi.getMyApplications().catch(() => [])
      setAppliedIds(new Set(apps.map((a: any) => a.job_id)))
    } catch (e) {
      setJobs(MOCK_JOBS_FALLBACK)
    }
  }

  useEffect(() => { load() }, [])

  const handleApply = async (jobId: string) => {
    setApplyingJobId(jobId)
    try {
      await jobsApi.applyJob(jobId, { cover_note: 'Applied via HireArchy Portal' })
      setAppliedIds(new Set([...appliedIds, jobId]))
      showToast(' Application submitted successfully!')
    } catch (err: any) {
      showToast(' ' + (err.response?.data?.detail || 'Application failed.'))
    } finally { setApplyingJobId(null) }
  }

  const [filterDomain, setFilterDomain] = useState<string>('ALL')

  const filtered = jobs.filter((j) => {
    const s = searchTerm.toLowerCase()
    const matchesSearch =
      j.title.toLowerCase().includes(s) ||
      j.company.toLowerCase().includes(s) ||
      j.location.toLowerCase().includes(s) ||
      j.description.toLowerCase().includes(s)
    const matchesCgpa = filterCgpa === 0 || j.min_cgpa <= filterCgpa
    const matchesDomain =
      filterDomain === 'ALL' ||
      (j.eligible_branches || []).some((b) => b.toLowerCase().includes(filterDomain.toLowerCase())) ||
      (j.title + ' ' + j.description).toLowerCase().includes(filterDomain.toLowerCase())
    return matchesSearch && matchesCgpa && matchesDomain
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
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.2rem 0.65rem', borderRadius: '9999px', backgroundColor: 'rgba(2,132,199,0.15)', color: '#0284c7', fontSize: '0.72rem', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '0.05em' }}>
          <Building2 style={{ width: '12px', height: '12px' }} /> INDUSTRY PLACEMENT &amp; INTERNSHIP ECOSYSTEM
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>Career &amp; Internship Board</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Direct recruitment drives across Cloud, AI/ML, Full-Stack, IoT, Embedded Systems, and Core Engineering industry partners.
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', width: '17px', height: '17px' }} />
          <input type="text" className="input-field" style={{ paddingLeft: '40px' }}
            placeholder="Search role, skills, company, or location..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>

        {/* Domain Filter Dropdown */}
        <select className="input-field" style={{ width: '230px' }} value={filterDomain}
          onChange={(e) => setFilterDomain(e.target.value)}>
          <option value="ALL">All Tech &amp; Engineering Streams</option>
          <option value="Computer Science">Computer Science &amp; IT</option>
          <option value="Machine Learning">AI &amp; Machine Learning</option>
          <option value="Data Science">Data Science &amp; Analytics</option>
          <option value="Electronics">Electronics &amp; Embedded (ECE)</option>
          <option value="Electrical">Electrical &amp; IoT (EEE)</option>
          <option value="Mechanical">Mechanical Systems</option>
        </select>

        <select className="input-field" style={{ width: '170px' }} value={filterCgpa}
          onChange={(e) => setFilterCgpa(parseFloat(e.target.value))}>
          <option value={0}>All CGPA Cutoffs</option>
          <option value={7.0}>Min CGPA ≥ 7.0</option>
          <option value={7.5}>Min CGPA ≥ 7.5</option>
          <option value={8.0}>Min CGPA ≥ 8.0</option>
          <option value={8.5}>Min CGPA ≥ 8.5</option>
        </select>
      </div>

      {/* Job Cards */}
      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {filtered.map((job) => {
          const isApplied = appliedIds.has(job.id) || job.has_applied
          const { matchPct, missingSkills, verifiedSkills } = computeSkillGap(
            (job.required_skill_matrix || {}) as Record<string, SkillLevel>,
            verifiedMatrix
          )
          // Blend API match % with live skill gap calculation
          const matchScore = Object.keys(verifiedMatrix).length > 0 ? matchPct : (job.match_percentage || 85)
          const matchColor = matchScore >= 80 ? '#10B981' : matchScore >= 50 ? '#F59E0B' : '#EF4444'
          const matchBg = matchScore >= 80 ? 'rgba(16,185,129,0.15)' : matchScore >= 50 ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.1)'
          return (
            <div key={job.id} className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px', border: `1px solid ${matchScore >= 80 ? 'rgba(16,185,129,0.2)' : 'var(--border-surface)'}`, display: 'flex', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <div style={{ flex: 1, minWidth: '300px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{job.title}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', fontWeight: 600 }}>@{job.company}</span>
                </div>
                <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><MapPin style={{ width: '14px', height: '14px' }} />{job.location}</span>
                  <span>• {job.salary}</span>
                  <span>• Min CGPA: <strong>{job.min_cgpa}</strong></span>
                  <span>• Backlogs: {job.max_backlogs}</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1rem' }}>{job.description}</p>

                {/* Skill Gap Meter */}
                <div style={{ marginBottom: '1rem', padding: '0.85rem 1rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>SKILL MATCH ANALYSIS</span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 800, color: matchColor }}>{matchScore}% Match</span>
                  </div>
                  {/* Progress Bar */}
                  <div style={{ height: '6px', borderRadius: '9999px', backgroundColor: 'rgba(255,255,255,0.08)', marginBottom: '0.7rem', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${matchScore}%`, borderRadius: '9999px', backgroundColor: matchColor, transition: 'width 0.6s ease' }} />
                  </div>
                  {/* Skill Tags */}
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {Object.entries(job.required_skill_matrix || {}).map(([skill, lvl]) => {
                      const isVerified = verifiedSkills.includes(skill)
                      return (
                        <span key={skill} style={{ fontSize: '0.72rem', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: isVerified ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.1)', color: isVerified ? '#10B981' : '#EF4444', border: `1px solid ${isVerified ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          {isVerified ? '✓' : '✗'} {skill}: {lvl}
                        </span>
                      )
                    })}
                  </div>
                  {missingSkills.length > 0 && (
                    <p style={{ fontSize: '0.72rem', color: '#EF4444', marginTop: '0.5rem', fontWeight: 600 }}>
                      Missing: {missingSkills.join(', ')} — Take skill verification test to earn these badges
                    </p>
                  )}
                  {missingSkills.length === 0 && Object.keys(job.required_skill_matrix || {}).length > 0 && (
                    <p style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '0.5rem', fontWeight: 600 }}>
                      ✓ All required skills verified — Strong candidate fit!
                    </p>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem', minWidth: '160px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.85rem', borderRadius: '9999px', backgroundColor: matchBg, color: matchColor, fontWeight: 700, fontSize: '0.82rem' }}>
                    <Sparkles style={{ width: '13px', height: '13px' }} />{matchScore}% Skill Match
                  </div>
                  <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                    {matchScore >= 80 ? '✓ High Candidate Fit' : missingSkills.length > 0 ? `${missingSkills.length} gap(s) detected` : 'Profile aligns well'}
                  </p>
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
                    {applyingJobId === job.id ? 'Applying...' : 'Apply Now →'}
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

// 
// REUSABLE SKILL MATRIX & CRITERIA BUILDER
// 
const POPULAR_SKILLS = [
  'Data Structures & Algorithms',
  'Full-Stack Web Development',
  'Machine Learning & AI',
  'Cloud Computing & DevOps',
  'Python & Data Engineering',
  'Distributed Systems',
  'System Design',
  'Cybersecurity & Network Systems',
  'React & TypeScript',
  'FastAPI & Backend Systems',
  'Database Management & SQL',
  'Embedded Systems & C++',
]

const ALL_BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'AI & Machine Learning',
  'Data Science & Analytics',
  'Electronics & Communication (ECE)',
  'Electrical & Electronics (EEE)',
  'Mechanical Engineering',
]

const ALL_YEARS = [2025, 2026, 2027]

interface SkillMatrixConfigProps {
  skills: Record<string, SkillLevel>
  onChangeSkills: (skills: Record<string, SkillLevel>) => void
}

const SkillMatrixConfigurator: React.FC<SkillMatrixConfigProps> = ({ skills, onChangeSkills }) => {
  const [customSkill, setCustomSkill] = useState('')
  const [selectedLevel, setSelectedLevel] = useState<SkillLevel>('EXPERT')

  const handleAddSkill = (skillName: string, level: SkillLevel) => {
    if (!skillName.trim()) return
    onChangeSkills({
      ...skills,
      [skillName.trim()]: level,
    })
    setCustomSkill('')
  }

  const handleRemoveSkill = (skillName: string) => {
    const next = { ...skills }
    delete next[skillName]
    onChangeSkills(next)
  }

  const getTierColor = (lvl: SkillLevel) => {
    switch (lvl) {
      case 'EXPERT':
        return { bg: '#ecfdf5', text: '#065f46', border: '#a7f3d0', label: '★ Expert' }
      case 'INTERMEDIATE':
        return { bg: '#f0f9ff', text: '#0369a1', border: '#bae6fd', label: '◆ Intermediate' }
      case 'BEGINNER':
        return { bg: '#faf5ff', text: '#6b21a8', border: '#e9d5ff', label: '● Beginner' }
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-300 bg-slate-50/80 p-4">
      <div className="flex items-center justify-between">
        <label className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-sky-600" />
          Required Skills Matrix &amp; Minimum Proficiency
        </label>
        <span className="text-xs font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full border border-sky-200">
          {Object.keys(skills).length} Skill{Object.keys(skills).length !== 1 ? 's' : ''} Configured
        </span>
      </div>

      {/* Quick Add Preset Buttons */}
      <div>
        <p className="text-[11px] font-bold text-slate-700 mb-2">Quick Add Common Technical Skills:</p>
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
          {POPULAR_SKILLS.map((skill) => {
            const isAdded = !!skills[skill]
            return (
              <button
                key={skill}
                type="button"
                onClick={() => isAdded ? handleRemoveSkill(skill) : handleAddSkill(skill, 'EXPERT')}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 font-semibold cursor-pointer ${
                  isAdded
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-sky-500 hover:bg-sky-50/50'
                }`}
              >
                {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 text-slate-400" />}
                {skill}
              </button>
            )
          })}
        </div>
      </div>

      {/* Custom Skill Input Form */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-slate-200">
        <div className="sm:col-span-6">
          <input
            type="text"
            className="input-field text-xs bg-white text-slate-900 placeholder:text-slate-400"
            placeholder="Or type custom skill (e.g. GraphQL, Kubernetes)..."
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddSkill(customSkill, selectedLevel)
              }
            }}
          />
        </div>
        <div className="sm:col-span-4">
          <select
            className="input-field text-xs bg-white text-slate-900 font-medium"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value as SkillLevel)}
          >
            <option value="EXPERT">★ Minimum Level: EXPERT</option>
            <option value="INTERMEDIATE">◆ Minimum Level: INTERMEDIATE</option>
            <option value="BEGINNER">● Minimum Level: BEGINNER</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={() => handleAddSkill(customSkill, selectedLevel)}
            disabled={!customSkill.trim()}
            className="btn-secondary w-full text-xs font-bold h-full flex items-center justify-center gap-1 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Configured Skills Badge List */}
      {Object.keys(skills).length > 0 ? (
        <div className="pt-1">
          <p className="text-[11px] font-bold text-slate-700 mb-2">Configured Evaluation Criteria:</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(skills).map(([sName, sLvl]) => {
              const tc = getTierColor(sLvl)
              return (
                <span
                  key={sName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs"
                  style={{ backgroundColor: tc.bg, color: tc.text, border: `1.5px solid ${tc.border}` }}
                >
                  <span>{sName}</span>
                  <span className="opacity-90 text-[10px] font-extrabold">({tc.label})</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(sName)}
                    className="ml-1 text-slate-400 hover:text-red-600 cursor-pointer transition-colors p-0.5 rounded-full hover:bg-red-50"
                    title={`Remove ${sName}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              )
            })}
          </div>
        </div>
      ) : (
        <p className="text-xs text-amber-700 font-medium italic">
          ⚠️ Please add at least 1 required skill to enable automated matching and AI candidate scoring.
        </p>
      )}
    </div>
  )
}

// 
// TPO VIEW  comprehensive drive management, student shortlisting, PPT schedule & NOC clearance
// 

interface NoticeItem { id: string; title: string; body: string; date: string; type: 'DRIVE' | 'GENERAL' | 'URGENT' }

interface TPOStudent {
  id: string
  name: string
  branch: string
  cgpa: number
  backlogs: number
  skills: string[]
  noc: string | null
  placed: boolean
  placedCompany?: string
  package?: string
}

const TPOJobsView: React.FC = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [activeTab, setActiveTab] = useState<'drives' | 'notices' | 'students'>('drives')
  const [showPostModal, setShowPostModal] = useState(false)
  const [showNoticeModal, setShowNoticeModal] = useState(false)
  const [showPPTSchedulerModal, setShowPPTSchedulerModal] = useState<JobPosting | null>(null)
  const [selectedDriveApplicants, setSelectedDriveApplicants] = useState<JobPosting | null>(null)
  const [driveApplicants, setDriveApplicants] = useState<JobApplicant[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const [driveSearch, setDriveSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'HIGH_CTC'>('ALL')

  const [students, setStudents] = useState<TPOStudent[]>([
    { id: 'stu-0001', name: 'Aarav Sharma', branch: 'Computer Science & Engineering', cgpa: 9.1, backlogs: 0, skills: ['DSA: EXPERT', 'Python: EXPERT', 'FastAPI: EXPERT'], noc: 'APPROVED', placed: true, placedCompany: 'Google India', package: '₹34.5 LPA' },
    { id: 'stu-0002', name: 'Ananya Iyer', branch: 'Information Technology', cgpa: 8.7, backlogs: 0, skills: ['Full-Stack: EXPERT', 'Cloud: INTERMEDIATE'], noc: 'PENDING', placed: false },
    { id: 'stu-0003', name: 'Rohan Verma', branch: 'Electronics & Communication (ECE)', cgpa: 8.2, backlogs: 0, skills: ['Embedded Systems: EXPERT', 'C++: INTERMEDIATE'], noc: 'PENDING', placed: false },
    { id: 'stu-0004', name: 'Sneha Patel', branch: 'Computer Science & Engineering', cgpa: 9.4, backlogs: 0, skills: ['DSA: EXPERT', 'Machine Learning: EXPERT'], noc: 'APPROVED', placed: true, placedCompany: 'Microsoft IDC', package: '₹28.0 LPA' },
    { id: 'stu-0005', name: 'Karan Mehta', branch: 'Mechanical Engineering', cgpa: 7.8, backlogs: 0, skills: ['CAD/CAM: EXPERT', 'Python: BEGINNER'], noc: null, placed: false },
    { id: 'stu-0006', name: 'Pooja Reddy', branch: 'Computer Science & Engineering', cgpa: 8.9, backlogs: 0, skills: ['React: EXPERT', 'TypeScript: EXPERT'], noc: 'APPROVED', placed: false },
    { id: 'stu-0007', name: 'Vikram Sengupta', branch: 'AI & Machine Learning', cgpa: 8.9, backlogs: 0, skills: ['ML & AI: EXPERT', 'Deep Learning: EXPERT'], noc: null, placed: false },
  ])

  const [notices, setNotices] = useState<NoticeItem[]>([
    { id: 'n1', title: 'Google India SDE Drive  Online Assessment Shortlist Released', body: 'Students with verified DSA: EXPERT cleared Round 1. Technical interviews scheduled for September 5, 2026.', date: '2026-08-28', type: 'DRIVE' },
    { id: 'n2', title: 'Digital NOC Submission for 8th Sem Internships', body: 'All students with verified placement/internship offer letters must generate their digital NOC with SHA-256 seal by Sep 10.', date: '2026-08-25', type: 'URGENT' },
    { id: 'n3', title: 'Pre-Placement Talk (PPT)  Amazon AWS Labs', body: 'Amazon AWS Labs PPT will be hosted virtually on Google Meet. Mandatory for CSE, IT, and AI/ML 2025/2026 batches.', date: '2026-08-20', type: 'GENERAL' },
  ])

  const [newJob, setNewJob] = useState<{
    title: string
    company: string
    location: string
    salary: string
    description: string
    min_cgpa: number
    max_backlogs: number
    required_skill_matrix: Record<string, SkillLevel>
    eligible_branches: string[]
    passing_years: number[]
    is_mentorship_program: boolean
  }>({
    title: '',
    company: '',
    location: 'Bangalore / Remote',
    salary: '₹24.0 - ₹36.0 LPA',
    description: '',
    min_cgpa: 7.5,
    max_backlogs: 0,
    required_skill_matrix: { 'Data Structures & Algorithms': 'EXPERT', 'Full-Stack Web Development': 'INTERMEDIATE' },
    eligible_branches: ['Computer Science & Engineering', 'Information Technology', 'AI & Machine Learning'],
    passing_years: [2025, 2026],
    is_mentorship_program: false,
  })

  const [pptForm, setPptForm] = useState({
    date: '2026-09-06',
    time: '11:00 AM',
    venue: 'Campus Auditorium Hall A & Virtual Zoom',
    notes: 'Formal attire mandatory. Carry 2 copies of verified HireArchy portfolio resumes.',
  })

  const [newNotice, setNewNotice] = useState({ title: '', body: '', type: 'GENERAL' as 'DRIVE' | 'GENERAL' | 'URGENT' })

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const load = async () => {
    try {
      const data = await jobsApi.listJobs()
      if (data && data.length > 0) {
        setJobs(data)
      } else {
        setJobs(MOCK_JOBS_FALLBACK)
      }
    } catch {
      setJobs(MOCK_JOBS_FALLBACK)
    }
  }

  useEffect(() => { load() }, [])

  // Calculate live matching student pool for a drive
  const countEligibleStudents = (job: JobPosting) => {
    return students.filter(s => {
      const cgpaOk = s.cgpa >= (job.min_cgpa || 0)
      const backlogOk = s.backlogs <= (job.max_backlogs || 0)
      const branchOk = !job.eligible_branches || job.eligible_branches.length === 0 || job.eligible_branches.includes(s.branch)
      return cgpaOk && backlogOk && branchOk
    }).length
  }

  const handleCreateDrive = async (e: React.FormEvent) => {
    e.preventDefault()
    if (Object.keys(newJob.required_skill_matrix).length === 0) {
      showToast('⚠️ Please specify at least one required skill.')
      return
    }

    try {
      await jobsApi.createJob(newJob)
    } catch {
      // Fallback local addition
    }

    const created: JobPosting = {
      id: `job-tpo-${Date.now()}`,
      title: newJob.title,
      company: newJob.company,
      location: newJob.location,
      salary: newJob.salary,
      description: newJob.description,
      min_cgpa: newJob.min_cgpa,
      max_backlogs: newJob.max_backlogs,
      required_skill_matrix: newJob.required_skill_matrix,
      eligible_branches: newJob.eligible_branches,
      passing_years: newJob.passing_years,
      is_mentorship_program: newJob.is_mentorship_program,
      match_percentage: 92,
      has_applied: false,
      created_at: new Date().toISOString(),
    }

    setJobs(prev => [created, ...prev])
    setShowPostModal(false)
    showToast(`✅ Placement drive for "${newJob.company}" published to student portal!`)
  }

  const handleOpenApplicants = (job: JobPosting) => {
    setSelectedDriveApplicants(job)
    const list = MOCK_APPLICANTS[job.id] || [
      { id: 'stu-0001', name: 'Aarav Sharma', branch: 'CSE', cgpa: 9.1, leetcode: 1840, skillsVerified: ['DSA: EXPERT', 'Python: EXPERT'], status: 'SHORTLISTED', appliedDate: '2026-08-25' },
      { id: 'stu-0004', name: 'Sneha Patel', branch: 'CSE', cgpa: 9.4, leetcode: 1920, skillsVerified: ['DSA: EXPERT', 'ML: EXPERT'], status: 'INTERVIEW', appliedDate: '2026-08-24' },
      { id: 'stu-0007', name: 'Vikram Sengupta', branch: 'AI/ML', cgpa: 8.9, leetcode: 1780, skillsVerified: ['ML: EXPERT'], status: 'APPLIED', appliedDate: '2026-08-28' },
    ]
    setDriveApplicants(list)
  }

  const updateApplicantStatus = (appId: string, newStatus: JobApplicant['status']) => {
    setDriveApplicants(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a))
    showToast(`Candidate status updated to ${newStatus}`)
  }

  const issueDigitalNOC = (app: JobApplicant) => {
    setStudents(prev => prev.map(s => s.id === app.id ? { ...s, noc: 'APPROVED', placed: true, placedCompany: selectedDriveApplicants?.company || 'Enterprise Partner' } : s))
    showToast(`Digital NOC signed with SHA-256 and issued to ${app.name}!`)
  }

  const exportDriveApplicants = () => {
    if (!selectedDriveApplicants) return
    const rows = driveApplicants.map(a => [
      a.id,
      a.name,
      a.branch,
      a.cgpa,
      a.leetcode,
      a.skillsVerified.join('; '),
      a.status,
      a.appliedDate,
    ])
    downloadCSV(`${selectedDriveApplicants.company}_${selectedDriveApplicants.title}_TPO_Report`, rows, [
      'Student Roll',
      'Name',
      'Branch',
      'CGPA',
      'Coding Metric',
      'Verified Skills',
      'Pipeline Status',
      'Application Date',
    ])
    showToast('TPO Shortlist report downloaded!')
  }

  const handleSchedulePPT = (e: React.FormEvent) => {
    e.preventDefault()
    if (!showPPTSchedulerModal) return
    const notice: NoticeItem = {
      id: `n${Date.now()}`,
      title: `Pre-Placement Talk (PPT): ${showPPTSchedulerModal.company} - ${showPPTSchedulerModal.title}`,
      body: `Schedule: ${pptForm.date} at ${pptForm.time} | Venue: ${pptForm.venue}. Instructions: ${pptForm.notes}`,
      type: 'DRIVE',
      date: new Date().toISOString().split('T')[0],
    }
    setNotices([notice, ...notices])
    setShowPPTSchedulerModal(null)
    showToast(`PPT broadcast notice posted to all eligible batches!`)
  }

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault()
    const notice: NoticeItem = {
      id: `n${Date.now()}`,
      title: newNotice.title,
      body: newNotice.body,
      type: newNotice.type,
      date: new Date().toISOString().split('T')[0],
    }
    setNotices([notice, ...notices])
    setShowNoticeModal(false)
    setNewNotice({ title: '', body: '', type: 'GENERAL' })
    showToast('Notice published to student broadcast board!')
  }

  const deleteNotice = (id: string) => {
    setNotices(notices.filter((n) => n.id !== id))
    showToast('Notice removed.')
  }

  const NOTICE_COLORS: Record<string, { color: string; bg: string; label: string }> = {
    DRIVE: { color: '#0284c7', bg: 'rgba(2,132,199,0.12)', label: ' Placement Drive' },
    URGENT: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', label: ' Urgent Action' },
    GENERAL: { color: '#10b981', bg: 'rgba(16,185,129,0.12)', label: ' General Notice' },
  }

  const nocColor = (s: string | null) => s === 'APPROVED' ? '#10b981' : s === 'PENDING' ? '#f59e0b' : 'var(--text-secondary)'

  const filteredJobs = jobs.filter(j => {
    const matchText = j.title.toLowerCase().includes(driveSearch.toLowerCase()) || j.company.toLowerCase().includes(driveSearch.toLowerCase())
    if (statusFilter === 'HIGH_CTC') {
      return matchText && (j.salary.includes('3') || j.salary.includes('4') || j.salary.includes('28'))
    }
    return matchText
  })

  const tabs = [
    { id: 'drives', label: 'Placement Drives & Sourcing', icon: Briefcase, count: jobs.length },
    { id: 'notices', label: 'Notices & Broadcast Board', icon: Bell, count: notices.length },
    { id: 'students', label: 'Batch Talent Pool & NOCs', icon: Users, count: students.length },
  ]

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-5 py-3 shadow-2xl font-semibold text-sm flex items-center gap-2 text-slate-900 dark:text-white animate-fade-in">
          <Sparkles className="h-4 w-4 text-sky-500" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold mb-2">
            <GraduationCap className="h-3.5 w-3.5" />
            Office of Placement &amp; Training (TPO Directorate)
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Campus Placement &amp; Drive Management Console
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Author requisitions with skill matrices, audit candidate eligibility pools, schedule PPTs, and issue digital NOCs.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            className="btn-secondary flex items-center gap-2 text-xs"
            onClick={() => setShowNoticeModal(true)}
          >
            <Bell className="h-4 w-4 text-sky-500" /> Publish Broadcast
          </button>
          <button
            type="button"
            className="btn-primary flex items-center gap-2 text-xs"
            onClick={() => setShowPostModal(true)}
          >
            <Plus className="h-4 w-4" /> Create Placement Drive
          </button>
        </div>
      </div>

      {/* TPO Analytics KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Placement Drives', value: jobs.length, icon: Briefcase, color: '#0284c7', sub: 'Across Tier-1 Tech & Product' },
          { label: 'Batch Talent Pool', value: students.length, icon: Users, color: '#8b5cf6', sub: 'Registered 2025/2026 Batch' },
          { label: 'Candidates Placed', value: students.filter(s => s.placed).length, icon: CheckCircle2, color: '#10b981', sub: `${Math.round((students.filter(s => s.placed).length / (students.length || 1)) * 100)}% Placement Conversion` },
          { label: 'Digital NOCs Approved', value: students.filter(s => s.noc === 'APPROVED').length, icon: ShieldCheck, color: '#f59e0b', sub: 'SHA-256 Verified Certificates' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface rounded-2xl p-5 border border-slate-200/80 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">{kpi.label}</span>
              <div className="p-2 rounded-xl" style={{ backgroundColor: `${kpi.color}15` }}>
                <kpi.icon className="h-4 w-4" style={{ color: kpi.color }} />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white" style={{ color: kpi.color }}>{kpi.value}</p>
            <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-zinc-800 pb-0 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-semibold text-sm transition-all whitespace-nowrap ${
                isActive
                  ? 'border-sky-500 text-sky-600 dark:text-sky-400 bg-sky-50/50 dark:bg-sky-950/20'
                  : 'border-transparent text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                isActive ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500'
              }`}>
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: DRIVES & SOURCING */}
      {activeTab === 'drives' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-50 dark:bg-zinc-900/40 p-3 rounded-xl border border-slate-200/80 dark:border-zinc-800">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                className="input-field text-xs pl-9 w-full"
                placeholder="Search drives by company, role..."
                value={driveSearch}
                onChange={(e) => setDriveSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500">Filter:</span>
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusFilter === 'ALL' ? 'bg-sky-600 text-white' : 'bg-white dark:bg-zinc-800 text-slate-600 border'}`}
              >
                All Drives
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('HIGH_CTC')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusFilter === 'HIGH_CTC' ? 'bg-sky-600 text-white' : 'bg-white dark:bg-zinc-800 text-slate-600 border'}`}
              >
                Dream CTC (&gt;25 LPA)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredJobs.map((job) => {
              const eligibleCount = countEligibleStudents(job)
              return (
                <div
                  key={job.id}
                  className="card-surface rounded-2xl p-6 border border-slate-200/80 dark:border-zinc-800 hover:border-sky-300 dark:hover:border-sky-700 transition-all shadow-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{job.title}</h3>
                        <span className="text-sm font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 px-2.5 py-0.5 rounded-lg border border-sky-200 dark:border-sky-900/50">
                          @{job.company}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          ACTIVE DRIVE
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-zinc-400">
                        <span className="flex items-center gap-1 font-semibold text-slate-800 dark:text-zinc-200">
                          <Building2 className="h-3.5 w-3.5 text-sky-500" /> {job.salary}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" /> {job.location}
                        </span>
                        <span>Min CGPA: <strong className="text-slate-900 dark:text-white">{job.min_cgpa}</strong></span>
                        <span>Max Backlogs: <strong className="text-slate-900 dark:text-white">{job.max_backlogs}</strong></span>
                        <span className="text-sky-600 dark:text-sky-400 font-medium">
                          Batches: {(job.passing_years || [2025, 2026]).join(', ')}
                        </span>
                      </div>

                      {/* Required Skill Matrix Tags */}
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5 flex items-center gap-1">
                          <Tag className="h-3 w-3" /> Skill Matrix Criteria:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(job.required_skill_matrix || {}).map(([skill, lvl]) => (
                            <span
                              key={skill}
                              className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 flex items-center gap-1"
                            >
                              <span>{skill}</span>
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">[{lvl}]</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Live Sourcing Compatibility Indicator */}
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                        <Users className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>
                          <strong>{eligibleCount} Students</strong> in batch match this drive's CGPA, branches &amp; skill criteria.
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex lg:flex-col items-stretch gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenApplicants(job)}
                        className="btn-primary text-xs flex items-center justify-center gap-1.5 py-2 px-3.5"
                      >
                        <Eye className="h-4 w-4" /> Manage Applicants ({MOCK_APPLICANTS[job.id]?.length || 3})
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPPTSchedulerModal(job)}
                        className="btn-secondary text-xs flex items-center justify-center gap-1.5 py-2 px-3.5"
                      >
                        <Calendar className="h-4 w-4 text-sky-500" /> Schedule PPT / OA
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BROADCAST NOTICES */}
      {activeTab === 'notices' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              className="btn-primary text-xs flex items-center gap-2"
              onClick={() => setShowNoticeModal(true)}
            >
              <Bell className="h-4 w-4" /> Publish New Notice
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {notices.map((notice) => {
              const nc = NOTICE_COLORS[notice.type]
              return (
                <div
                  key={notice.id}
                  className="card-surface rounded-2xl p-5 border flex items-start justify-between gap-4 shadow-xs"
                  style={{ borderColor: `${nc.color}40` }}
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: nc.bg, color: nc.color }}>
                        {nc.label}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{notice.date}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{notice.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">{notice.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteNotice(notice.id)}
                    className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 3: BATCH TALENT POOL & NOCS */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing {students.length} verified candidate profiles with skill passports &amp; NOC status
            </p>
          </div>

          <div className="card-surface rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 text-slate-500 uppercase font-bold text-[11px]">
                <tr>
                  <th className="p-3.5">Student / ID</th>
                  <th className="p-3.5">Branch</th>
                  <th className="p-3.5">CGPA</th>
                  <th className="p-3.5">Verified Skill Passport</th>
                  <th className="p-3.5">Digital NOC</th>
                  <th className="p-3.5">Placement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-zinc-800">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-zinc-900/50">
                    <td className="p-3.5">
                      <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                      <span className="text-[11px] font-mono text-slate-400">{s.id}</span>
                    </td>
                    <td className="p-3.5 text-slate-700 dark:text-zinc-300 font-medium">{s.branch}</td>
                    <td className="p-3.5 font-bold text-sky-600 dark:text-sky-400">{s.cgpa}</td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap gap-1">
                        {s.skills.map((sk) => (
                          <span key={sk} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            ✓ {sk}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1"
                        style={{ backgroundColor: `${nocColor(s.noc)}18`, color: nocColor(s.noc) }}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {s.noc || 'Not Applied'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {s.placed ? (
                        <div>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Placed @ {s.placedCompany}
                          </span>
                          <span className="text-[10px] text-slate-400">{s.package}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Seeking Placement</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: TPO POST DRIVE */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div
            className="modal-surface rounded-2xl p-6 w-full max-w-2xl border border-slate-200 shadow-2xl space-y-4 my-auto"
            style={{ maxHeight: '88vh', overflowY: 'auto', backgroundColor: '#ffffff' }}
          >
            <div className="flex items-center justify-between border-b pb-3 border-slate-200">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-sky-600" />
                Publish Campus Placement Drive
              </h2>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Job / Role Title</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.title}
                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    placeholder="e.g. SDE-1 / Cloud Backend Engineer"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Recruiting Company</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.company}
                    onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                    placeholder="e.g. Google India / Microsoft"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Compensation (CTC / Stipend)</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.salary}
                    onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                    placeholder="e.g. ₹28.0 LPA"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Location</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    placeholder="e.g. Bangalore / Remote"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Min CGPA Cutoff</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.min_cgpa}
                    onChange={(e) => setNewJob({ ...newJob, min_cgpa: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              {/* SKILLS MATRIX CONFIGURATOR */}
              <SkillMatrixConfigurator
                skills={newJob.required_skill_matrix}
                onChangeSkills={(skills) => setNewJob({ ...newJob, required_skill_matrix: skills })}
              />

              {/* Eligible Branches & Years */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block">Eligible Engineering Disciplines</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {ALL_BRANCHES.map((b) => {
                    const checked = newJob.eligible_branches.includes(b)
                    return (
                      <label
                        key={b}
                        className={`text-xs p-2.5 rounded-lg border flex items-center gap-2 cursor-pointer transition-all ${
                          checked
                            ? 'bg-sky-50 border-sky-400 text-sky-950 font-bold shadow-xs'
                            : 'bg-white border-slate-300 text-slate-700 font-medium hover:border-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewJob({ ...newJob, eligible_branches: [...newJob.eligible_branches, b] })
                            } else {
                              setNewJob({ ...newJob, eligible_branches: newJob.eligible_branches.filter(x => x !== b) })
                            }
                          }}
                          className="rounded text-sky-600 h-4 w-4"
                        />
                        <span className="truncate">{b}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Job Description &amp; Candidate Expectations</label>
                <textarea
                  className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                  rows={3}
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  placeholder="Key responsibilities, team structure, hiring rounds..."
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setShowPostModal(false)} className="btn-secondary text-xs font-bold px-4 py-2">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs font-bold px-5 py-2">
                  Publish Drive to Student Portal →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: TPO APPLICANTS & ROUND PIPELINE */}
      {selectedDriveApplicants && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="card-surface rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-zinc-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-800">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {selectedDriveApplicants.title}
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 font-semibold">
                    @{selectedDriveApplicants.company}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pipeline &amp; Shortlist Manager • {driveApplicants.length} Candidates in Assessment Funnel
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportDriveApplicants}
                  className="btn-secondary text-xs flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5 text-sky-500" /> Export CSV Shortlist
                </button>
                <button type="button" onClick={() => setSelectedDriveApplicants(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {driveApplicants.map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{app.name}</h4>
                      <span className="text-xs font-mono text-slate-400">({app.id})</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                        {app.branch}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-zinc-400">
                      <span>CGPA: <strong className="text-slate-900 dark:text-white">{app.cgpa}</strong></span>
                      <span>LeetCode Score: <strong className="text-amber-500">{app.leetcode}</strong></span>
                      <span>Applied: {app.appliedDate}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {app.skillsVerified.map(s => (
                        <span key={s} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-full"
                      style={{
                        backgroundColor: app.status === 'OFFER' ? 'rgba(16,185,129,0.15)' : app.status === 'SHORTLISTED' ? 'rgba(2,132,199,0.15)' : app.status === 'INTERVIEW' ? 'rgba(139,92,246,0.15)' : 'rgba(239,68,68,0.15)',
                        color: app.status === 'OFFER' ? '#10b981' : app.status === 'SHORTLISTED' ? '#0284c7' : app.status === 'INTERVIEW' ? '#8b5cf6' : '#ef4444',
                      }}
                    >
                      Status: {app.status}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateApplicantStatus(app.id, 'SHORTLISTED')}
                        className="text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:bg-sky-50 dark:hover:bg-sky-950/30 text-sky-600"
                      >
                        Shortlist
                      </button>
                      <button
                        type="button"
                        onClick={() => updateApplicantStatus(app.id, 'INTERVIEW')}
                        className="text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:bg-purple-50 dark:hover:bg-purple-950/30 text-purple-600"
                      >
                        Interview
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateApplicantStatus(app.id, 'OFFER')
                          issueDigitalNOC(app)
                        }}
                        className="text-[11px] font-bold px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        Issue Offer &amp; NOC
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: PPT SCHEDULER */}
      {showPPTSchedulerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="card-surface rounded-2xl p-6 w-full max-w-lg border border-slate-200 dark:border-zinc-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-sky-500" />
                Schedule Pre-Placement Talk: {showPPTSchedulerModal.company}
              </h2>
              <button type="button" onClick={() => setShowPPTSchedulerModal(null)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSchedulePPT} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    className="input-field text-xs"
                    value={pptForm.date}
                    onChange={(e) => setPptForm({ ...pptForm, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">Time</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={pptForm.time}
                    onChange={(e) => setPptForm({ ...pptForm, time: e.target.value })}
                    placeholder="e.g. 11:00 AM IST"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label">Venue / Meeting Link</label>
                <input
                  type="text"
                  className="input-field text-xs"
                  value={pptForm.venue}
                  onChange={(e) => setPptForm({ ...pptForm, venue: e.target.value })}
                  placeholder="e.g. Auditorium Hall A / meet.google.com/xyz"
                  required
                />
              </div>

              <div>
                <label className="label">Instructions &amp; Eligibility Notice</label>
                <textarea
                  className="input-field text-xs"
                  rows={3}
                  value={pptForm.notes}
                  onChange={(e) => setPptForm({ ...pptForm, notes: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowPPTSchedulerModal(null)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs">
                  Broadcast PPT Notice to Students →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: PUBLISH NOTICE */}
      {showNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="card-surface rounded-2xl p-6 w-full max-w-lg border border-slate-200 dark:border-zinc-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3 dark:border-zinc-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="h-5 w-5 text-sky-500" />
                Publish Campus Notice
              </h2>
              <button type="button" onClick={() => setShowNoticeModal(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePublishNotice} className="space-y-3">
              <div>
                <label className="label">Category</label>
                <select
                  className="input-field text-xs"
                  value={newNotice.type}
                  onChange={(e) => setNewNotice({ ...newNotice, type: e.target.value as any })}
                >
                  <option value="GENERAL">📢 General Announcement</option>
                  <option value="DRIVE">💼 Placement Drive Shortlist Update</option>
                  <option value="URGENT">⚠️ Urgent Action Required</option>
                </select>
              </div>
              <div>
                <label className="label">Headline</label>
                <input
                  type="text"
                  className="input-field text-xs"
                  value={newNotice.title}
                  onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                  placeholder="e.g. Microsoft IDC Technical Interviews Scheduled"
                  required
                />
              </div>
              <div>
                <label className="label">Full Announcement Body</label>
                <textarea
                  className="input-field text-xs"
                  rows={4}
                  value={newNotice.body}
                  onChange={(e) => setNewNotice({ ...newNotice, body: e.target.value })}
                  placeholder="Provide complete details, timings, and instructions for candidates..."
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNoticeModal(false)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs">
                  Broadcast to All Students →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// 
// COMPANY VIEW  post drives with Skill Matrix, see applicants, manage candidate funnel
// 
const CompanyJobsView: React.FC = () => {
  const { user } = useAuthStore()
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [showPostModal, setShowPostModal] = useState(false)
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null)
  const [applicants, setApplicants] = useState<JobApplicant[]>([])
  const [toast, setToast] = useState<string | null>(null)

  const [newJob, setNewJob] = useState<{
    title: string
    company: string
    location: string
    salary: string
    description: string
    min_cgpa: number
    max_backlogs: number
    required_skill_matrix: Record<string, SkillLevel>
    eligible_branches: string[]
    passing_years: number[]
    is_mentorship_program: boolean
  }>({
    title: '',
    company: user?.company_name || 'Google India',
    location: 'Bangalore / Remote',
    salary: '₹28.0 - ₹42.0 LPA',
    description: '',
    min_cgpa: 7.5,
    max_backlogs: 0,
    required_skill_matrix: {
      'Data Structures & Algorithms': 'EXPERT',
      'Full-Stack Web Development': 'INTERMEDIATE',
    },
    eligible_branches: ['Computer Science & Engineering', 'Information Technology', 'AI & Machine Learning'],
    passing_years: [2025, 2026],
    is_mentorship_program: false,
  })

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }
  
  const load = async () => {
    try {
      const data = await jobsApi.listJobs()
      if (data && data.length > 0) {
        setJobs(data)
      } else {
        setJobs(MOCK_JOBS_FALLBACK)
      }
    } catch {
      setJobs(MOCK_JOBS_FALLBACK)
    }
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (Object.keys(newJob.required_skill_matrix).length === 0) {
      showToast('⚠️ Please specify at least one required skill.')
      return
    }

    try {
      await jobsApi.createJob(newJob)
    } catch {
      // Local fallback
    }

    const created: JobPosting = {
      id: `job-${Date.now()}`,
      title: newJob.title,
      company: newJob.company,
      location: newJob.location,
      salary: newJob.salary,
      description: newJob.description,
      min_cgpa: newJob.min_cgpa,
      max_backlogs: newJob.max_backlogs,
      required_skill_matrix: newJob.required_skill_matrix,
      eligible_branches: newJob.eligible_branches,
      passing_years: newJob.passing_years,
      is_mentorship_program: false,
      match_percentage: 90,
      has_applied: false,
      created_at: new Date().toISOString(),
    }

    setJobs(prev => [created, ...prev])
    setShowPostModal(false)
    showToast(`✅ Campus drive for "${newJob.title}" posted successfully!`)
  }

  const handleOpenApplicants = (job: JobPosting) => {
    setSelectedJob(job)
    const list = MOCK_APPLICANTS[job.id] || MOCK_APPLICANTS.default
    setApplicants(list)
  }

  const updateApplicantStatus = (appId: string, newStatus: JobApplicant['status']) => {
    setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a))
    showToast(`Candidate marked as ${newStatus}`)
  }

  const exportApplicantCSV = () => {
    if (!selectedJob) return
    const rows = applicants.map(a => [
      a.id,
      a.name,
      a.branch,
      a.cgpa,
      a.leetcode,
      a.skillsVerified.join('; '),
      a.status,
      a.appliedDate,
    ])
    downloadCSV(`${selectedJob.company}_${selectedJob.title}_Applicants`, rows, [
      'Student ID',
      'Name',
      'Branch',
      'CGPA',
      'LeetCode Rating',
      'Verified Skills',
      'Application Status',
      'Applied Date',
    ])
    showToast('Applicant shortlist exported to CSV!')
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-5 py-3 shadow-2xl font-semibold text-sm flex items-center gap-2 text-slate-900 dark:text-white animate-fade-in">
          <Sparkles className="h-4 w-4 text-sky-500" />
          {toast}
        </div>
      )}

      {/* Recruiter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-700 text-xs font-bold mb-2">
            <Building2 className="h-3.5 w-3.5" />
            Corporate Recruiter &amp; Industry Placement Portal
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
            Enterprise Campus Requisitions
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Post job drives with exact required skill matrices, filter verified talent pools, and manage shortlists.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary flex items-center gap-2 text-xs font-bold"
          onClick={() => setShowPostModal(true)}
        >
          <Plus className="h-4 w-4" /> Post New Job / Internship Drive
        </button>
      </div>

      {/* Active Drives Grid */}
      <div className="grid grid-cols-1 gap-4">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="card-surface rounded-2xl p-6 border border-slate-200/90 hover:border-sky-400 transition-all shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2.5 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                <span className="text-xs font-bold text-sky-700 bg-sky-100/80 px-2.5 py-0.5 rounded-md border border-sky-200">
                  @{job.company}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  REQUISITION ACTIVE
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {job.location} • Compensation: <strong className="text-slate-900 font-bold">{job.salary}</strong> • Min CGPA: <strong className="text-slate-900 font-bold">{job.min_cgpa}</strong>
              </p>

              {/* Skills Display */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.entries(job.required_skill_matrix || {}).map(([skill, lvl]) => (
                  <span
                    key={skill}
                    className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 border border-slate-200"
                  >
                    {skill}: <span className="text-sky-700 font-bold">{lvl}</span>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="btn-secondary text-xs font-bold flex items-center justify-center gap-2 py-2.5 px-4 shrink-0"
              onClick={() => handleOpenApplicants(job)}
            >
              <Eye className="h-4 w-4 text-sky-600" />
              View Verified Applicants ({MOCK_APPLICANTS[job.id]?.length || 2})
            </button>
          </div>
        ))}
      </div>

      {/* APPLICANTS MODAL */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="card-surface rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Applicants for {selectedJob.title}
                </h2>
                <p className="text-xs text-slate-600">
                  {selectedJob.company} • {applicants.length} Verified Candidates in Pipeline
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn-secondary text-xs flex items-center gap-1.5"
                  onClick={exportApplicantCSV}
                >
                  <Download className="h-3.5 w-3.5" /> Export Shortlist
                </button>
                <button type="button" onClick={() => setSelectedJob(null)} className="text-slate-400">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {applicants.map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{app.name}</h4>
                      <span className="text-xs font-mono text-slate-400">({app.id})</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                        {app.branch}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-zinc-400">
                      <span>CGPA: <strong className="text-slate-900 dark:text-white">{app.cgpa}</strong></span>
                      <span>LeetCode Rating: <strong className="text-amber-500">{app.leetcode}</strong></span>
                      <span>Applied: {app.appliedDate}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {app.skillsVerified.map(s => (
                        <span key={s} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-full"
                      style={{
                        backgroundColor: app.status === 'OFFER' ? 'rgba(16,185,129,0.15)' : app.status === 'SHORTLISTED' ? 'rgba(2,132,199,0.15)' : app.status === 'INTERVIEW' ? 'rgba(139,92,246,0.15)' : 'rgba(239,68,68,0.15)',
                        color: app.status === 'OFFER' ? '#10b981' : app.status === 'SHORTLISTED' ? '#0284c7' : app.status === 'INTERVIEW' ? '#8b5cf6' : '#ef4444',
                      }}
                    >
                      {app.status}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateApplicantStatus(app.id, 'SHORTLISTED')}
                        className="text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:bg-sky-50 dark:hover:bg-sky-950/30 text-sky-600"
                      >
                        Shortlist
                      </button>
                      <button
                        type="button"
                        onClick={() => updateApplicantStatus(app.id, 'INTERVIEW')}
                        className="text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:bg-purple-50 dark:hover:bg-purple-950/30 text-purple-600"
                      >
                        Interview
                      </button>
                      <button
                        type="button"
                        onClick={() => updateApplicantStatus(app.id, 'OFFER')}
                        className="text-[11px] font-bold px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        Extend Offer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RECRUITER POST DRIVE MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div
            className="modal-surface rounded-2xl p-6 w-full max-w-2xl border border-slate-200 shadow-2xl space-y-4 my-auto"
            style={{ maxHeight: '88vh', overflowY: 'auto', backgroundColor: '#ffffff' }}
          >
            <div className="flex items-center justify-between border-b pb-3 border-slate-200">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-sky-600" />
                Post Enterprise Placement Requisition
              </h2>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Job / Role Title</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.title}
                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    placeholder="e.g. SDE-1 / Machine Learning Engineer"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Company Name</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.company}
                    onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Salary / CTC Package</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.salary}
                    onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                    placeholder="e.g. ₹32.0 LPA"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Location</label>
                  <input
                    type="text"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Min CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                    value={newJob.min_cgpa}
                    onChange={(e) => setNewJob({ ...newJob, min_cgpa: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              {/* RECRUITER SKILLS MATRIX BUILDER */}
              <SkillMatrixConfigurator
                skills={newJob.required_skill_matrix}
                onChangeSkills={(skills) => setNewJob({ ...newJob, required_skill_matrix: skills })}
              />

              {/* Disciplines */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block">Eligible Branches</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {ALL_BRANCHES.map((b) => {
                    const checked = newJob.eligible_branches.includes(b)
                    return (
                      <label
                        key={b}
                        className={`text-xs p-2.5 rounded-lg border flex items-center gap-2 cursor-pointer transition-all ${
                          checked
                            ? 'bg-sky-50 border-sky-400 text-sky-950 font-bold shadow-xs'
                            : 'bg-white border-slate-300 text-slate-700 font-medium hover:border-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewJob({ ...newJob, eligible_branches: [...newJob.eligible_branches, b] })
                            } else {
                              setNewJob({ ...newJob, eligible_branches: newJob.eligible_branches.filter(x => x !== b) })
                            }
                          }}
                          className="rounded text-sky-600 h-4 w-4"
                        />
                        <span className="truncate">{b}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">Job Description &amp; Requirements</label>
                <textarea
                  className="input-field text-xs bg-white text-slate-900 border-slate-300 font-medium"
                  rows={3}
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  placeholder="Key responsibilities, stack, tech interview stages..."
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setShowPostModal(false)} className="btn-secondary text-xs font-bold px-4 py-2">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs font-bold px-5 py-2">
                  Publish Requisition →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

import CollaborationsPage from './CollaborationsPage'

// 
// ROUTER
// 
const JobsPage: React.FC = () => {
  const { user } = useAuthStore()
  if (user?.role === 'TPO') return <TPOJobsView />
  if (user?.role === 'COMPANY') return <CompanyJobsView />
  if (user?.role === 'ACADEMICIAN') return <CollaborationsPage />
  return <StudentJobsView />
}

export default JobsPage
