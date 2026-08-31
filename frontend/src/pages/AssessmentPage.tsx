import React, { useEffect, useState } from 'react'
import {
  Code2,
  Database,
  Monitor,
  Server,
  Brain,
  TrendingUp,
  Cpu,
  Zap,
  Shield,
  Cloud,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Play,
  Award,
  Sparkles,
  Building,
  GraduationCap,
  Calendar,
  Layers,
  ArrowRight,
  ShieldAlert,
  Users,
  Check,
  ShieldCheck,
} from 'lucide-react'
import { assessmentApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { SkillTest } from '../types'
import ExamSessionView from '../components/assessment/ExamSessionView'

interface AssessmentPageProps {
  initialSkillId?: string | null
  onExamActiveChange?: (isActive: boolean) => void
}

const ICON_MAP: Record<string, any> = {
  Code2,
  Database,
  Monitor,
  Server,
  Brain,
  TrendingUp,
  Cpu,
  Zap,
  Shield,
  Cloud,
}

// Industry & Tech-Specific Competency Verification Tracks
const COMPANY_OAS = [
  {
    id: 'oa-aryan-final-draft',
    company: 'HireArchy Directorate',
    title: 'ARYAN final draft',
    role: 'Lead Architect & Systems Engineer',
    category: 'Distributed Systems & Advanced Algorithms',
    duration_mins: 60,
    questions_count: 2,
    difficulty: 'Advanced',
    format: 'Live Coding, Multi-Tier Consensus & Complexity Evaluation',
    status: 'ACTIVE_NOW',
    tags: ['Distributed Systems', 'Dynamic Programming', 'Algorithm Design'],
    badgeColor: '#2563eb',
  },
  {
    id: 'oa-google-2026',
    company: 'Google India',
    title: 'Distributed Systems & Data Structures OA',
    role: 'Software Development Engineer I',
    category: 'Cloud & Systems',
    duration_mins: 60,
    questions_count: 2,
    difficulty: 'Advanced',
    format: 'Live Coding & Complexity Evaluation',
    status: 'ACTIVE_NOW',
    tags: ['DSA & Algorithms', 'Dynamic Programming', 'System Design'],
    badgeColor: '#0284c7',
  },
  {
    id: 'oa-amazon-2026',
    company: 'Amazon AWS',
    title: 'Machine Learning & Scalable Data Pipelines OA',
    role: 'Applied AI & ML Scientist',
    category: 'AI & Machine Learning',
    duration_mins: 60,
    questions_count: 2,
    difficulty: 'Advanced',
    format: 'Python ML Models & Transformer Pipelines',
    status: 'ACTIVE_NOW',
    tags: ['Machine Learning', 'PyTorch', 'Data Engineering'],
    badgeColor: '#8b5cf6',
  },
  {
    id: 'oa-msft-2026',
    company: 'Microsoft IDC',
    title: 'Cloud Infrastructure & API Services OA',
    role: 'Software Engineering Intern',
    category: 'Cloud & Systems',
    duration_mins: 45,
    questions_count: 20,
    difficulty: 'Intermediate',
    format: 'Cloud Architecture & Multi-choice Diagnostics',
    status: 'ACTIVE_NOW',
    tags: ['Cloud Computing', 'FastAPI', 'Microservices'],
    badgeColor: '#06b6d4',
  },
  {
    id: 'oa-goldman-2026',
    company: 'Goldman Sachs',
    title: 'Quantitative Algorithms & Low-Latency OA',
    role: 'Quantitative Systems Associate',
    category: 'High-Performance Computing',
    duration_mins: 50,
    questions_count: 25,
    difficulty: 'Advanced',
    format: 'Algorithmic Problem Solving & System Tuning',
    status: 'ACTIVE_NOW',
    tags: ['C++ & Concurrency', 'Algorithms', 'Statistical Modeling'],
    badgeColor: '#f59e0b',
  },
  {
    id: 'oa-tcs-2026',
    company: 'TCS Research',
    title: 'Embedded IoT & Systems Architecture Track',
    role: 'Systems Architecture Lead',
    category: 'Core Engineering & IoT',
    duration_mins: 45,
    questions_count: 15,
    difficulty: 'Intermediate',
    format: 'Embedded Systems & Protocol Diagnostics',
    status: 'ACTIVE_NOW',
    tags: ['Embedded Systems', 'IoT Protocols', 'C++'],
    badgeColor: '#10b981',
  },
]

// Institutional Scheduled Qualifiers & Benchmarks
const TPO_SCHEDULED_DRIVES = [
  {
    id: 'tpo-aryan-final-draft',
    title: 'ARYAN final draft',
    scheduledBy: 'TPO Directorate & Core Examination Cell',
    targetBatch: 'B.Tech / B.E / M.Tech / MCA 2026',
    minCgpa: 7.5,
    duration_mins: 60,
    cutoffScore: '80% Minimum for National Placement Merit Seal',
    scheduleTime: 'Live Assessment • Verified Exam Room',
    status: 'LIVE_MANDATORY',
    credential: 'ARYAN Final Draft Certified Master Badge',
    tags: ['Distributed Systems', 'Advanced Algorithms', 'System Architecture', 'Zero-Conflict Routing'],
    color: '#2563eb',
  },
  {
    id: 'tpo-qualifier-2026',
    title: 'All India Campus Placement Qualifier 2026',
    scheduledBy: 'TPO Directorate (Central Placement Cell)',
    targetBatch: 'B.Tech / B.E / M.Tech / MCA 2026',
    minCgpa: 7.0,
    duration_mins: 60,
    cutoffScore: '70% Minimum to unlock Tier-1 Product & Cloud drives',
    scheduleTime: 'Live Today • Open Window',
    status: 'LIVE_MANDATORY',
    credential: 'Central Placement Qualifier Badge',
    tags: ['DSA & Algorithms', 'Full-Stack Web', 'Machine Learning', 'Aptitude'],
    color: '#0284c7',
  },
  {
    id: 'tpo-mock-tier1',
    title: 'Product Engineering & Systems Competency Benchmark',
    scheduledBy: 'Dr. Vikram Malhotra (TPO Head)',
    targetBatch: 'CSE, IT, AI-ML & ECE Scholars',
    minCgpa: 7.5,
    duration_mins: 45,
    cutoffScore: '75% Pre-Placement Exemption',
    scheduleTime: 'Active Continuous Evaluation',
    status: 'SCHEDULED',
    credential: 'Core Tech Verified Badge',
    tags: ['Data Structures', 'Database Systems', 'System Design'],
    color: '#8b5cf6',
  },
]

export const AssessmentPage: React.FC<AssessmentPageProps> = ({ initialSkillId, onExamActiveChange }) => {
  const { refreshStudentAttributes } = useAuthStore()

  // Navigation Tabs: 'company_oa' | 'tpo_drives' | 'skill_benchmarks'
  const [activeTab, setActiveTab] = useState<'company_oa' | 'tpo_drives' | 'skill_benchmarks'>('company_oa')
  const [skillsList, setSkillsList] = useState<SkillTest[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  // Active Exam Session State
  const [activeExamSession, setActiveExamSession] = useState<any | null>(null)

  const loadSkills = async () => {
    try {
      const data = await assessmentApi.listSkills()
      setSkillsList(data)

      if (initialSkillId) {
        const match = data.find(
          (s: SkillTest) =>
            s.id === initialSkillId ||
            s.skill_tag.toLowerCase() === initialSkillId.toLowerCase()
        )
        if (match) {
          handleInitiateTest({
            id: match.id,
            title: `${match.title} Skill Verification`,
            type: 'SKILL_BENCHMARK',
            duration_mins: match.duration_mins,
            skillTest: match,
          })
        }
      }
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadSkills()
  }, [])

  const handleInitiateTest = (testConfig: any) => {
    setActiveExamSession(testConfig)
    onExamActiveChange?.(true)
  }

  const handleSessionFinish = () => {
    setActiveExamSession(null)
    onExamActiveChange?.(false)
    refreshStudentAttributes?.()
    loadSkills()
  }

  // If in active assessment session, render full-screen interactive view
  if (activeExamSession) {
    return (
      <ExamSessionView
        testId={activeExamSession.id}
        testTitle={activeExamSession.title}
        testType={activeExamSession.type || 'COMPANY_OA'}
        companyName={activeExamSession.company || activeExamSession.scheduledBy}
        durationMins={activeExamSession.duration_mins || 45}
        skillTest={activeExamSession.skillTest || null}
        challengeData={activeExamSession.challengeData || null}
        onFinish={handleSessionFinish}
      />
    )
  }

  const categories = ['All', 'Full-Stack & Cloud', 'AI & Machine Learning', 'DSA & Problem Solving', 'DevOps & Systems']

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Top Banner: Skill Verification Header */}
      <div className="rounded-3xl border border-sky-500/20 bg-gradient-to-br from-white via-sky-50/50 to-indigo-50/40 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-500/20">
                <ShieldCheck className="h-3.5 w-3.5" />
                Standardized Skill Benchmarking Matrix
              </span>
              <span className="text-xs text-slate-500 font-medium">SIH 26044 Assessment Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Skill Verification &amp; Proctored Online Assessments
            </h1>
            <p className="text-slate-600 text-sm max-w-2xl leading-relaxed">
              Standardized domain competency benchmarking with proctored anti-cheat monitoring, dynamic question banks, and auto-evaluated coding challenges. Earn verified badges to automatically boost recruiter matching scores.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm text-center">
              <p className="text-2xl font-black text-blue-600">4 Verified</p>
              <p className="text-xs text-slate-500 font-medium">Earned Badges</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm text-center">
              <p className="text-2xl font-black text-emerald-600">94% Match</p>
              <p className="text-xs text-slate-500 font-medium">Avg Drive Fit</p>
            </div>
          </div>
        </div>

        {/* 3 Main Tab Selectors */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('company_oa')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'company_oa'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Building className="h-4 w-4" />
            Industry Competency Tracks ({COMPANY_OAS.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tpo_drives')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'tpo_drives'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Institutional Qualifiers ({TPO_SCHEDULED_DRIVES.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('skill_benchmarks')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'skill_benchmarks'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Award className="h-4 w-4" />
            Foundational Skill Badges ({skillsList.length || 6})
          </button>
        </div>
      </div>

      {/* Tab 1: Industry Competency Tracks */}
      {activeTab === 'company_oa' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-sky-600" />
              Enterprise Engineering &amp; Tech OA Evaluations
            </h2>
            <span className="text-xs font-medium text-slate-500">Autonomous evaluation with instant badge issuance</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {COMPANY_OAS.map((oa) => (
              <div
                key={oa.id}
                className="group relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md hover:border-sky-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white mb-2"
                        style={{ backgroundColor: oa.badgeColor }}
                      >
                        {oa.company}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-sky-600 transition-colors">
                        {oa.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{oa.role}</p>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 shrink-0">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      {oa.duration_mins}m
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <strong className="text-slate-800">Format:</strong> {oa.format}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {oa.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4" />
                    Verified Badge Reward
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      handleInitiateTest({
                        id: oa.id,
                        title: oa.title,
                        type: 'COMPANY_OA',
                        company: oa.company,
                        duration_mins: oa.duration_mins,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-95 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Take Assessment
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Institutional Placement Qualifiers */}
      {activeTab === 'tpo_drives' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-emerald-600" />
              Central Institutional Benchmark Tests
            </h2>
            <span className="text-xs font-medium text-slate-500">Authorized by AIIA Placement Cell</span>
          </div>

          <div className="space-y-4">
            {TPO_SCHEDULED_DRIVES.map((drive) => (
              <div
                key={drive.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-500/20">
                      {drive.status}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">{drive.scheduledBy}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{drive.title}</h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span><strong className="text-slate-800">Target Batch:</strong> {drive.targetBatch}</span>
                    <span>&bull;</span>
                    <span><strong className="text-slate-800">Min CGPA:</strong> {drive.minCgpa}</span>
                    <span>&bull;</span>
                    <span className="text-sky-600 font-semibold">{drive.scheduleTime}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {drive.tags.map((t, idx) => (
                      <span key={idx} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3 shrink-0">
                  <div className="rounded-xl bg-slate-50 p-3 text-right border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Duration</p>
                    <p className="text-sm font-bold text-slate-900">{drive.duration_mins} mins</p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleInitiateTest({
                        id: drive.id,
                        title: drive.title,
                        type: 'TPO_DRIVE',
                        company: drive.scheduledBy,
                        duration_mins: drive.duration_mins,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Enter Qualifier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Foundational Skill Badges */}
      {activeTab === 'skill_benchmarks' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-600" />
              Foundational Domain Skill Badges
            </h2>
            <span className="text-xs font-medium text-slate-500">Quick 15-minute verification quizzes</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {skillsList.map((skill) => {
              const Icon = ICON_MAP[skill.icon] || Award
              return (
                <div
                  key={skill.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md hover:border-purple-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        {skill.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{skill.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{skill.description}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>{skill.questions_count} Questions</span>
                      <span>{skill.duration_mins} mins</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleInitiateTest({
                        id: skill.id,
                        title: `${skill.title} Verification`,
                        type: 'SKILL_BENCHMARK',
                        duration_mins: skill.duration_mins,
                        skillTest: skill,
                      })
                    }
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-95 py-2 text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Verify Skill
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default AssessmentPage
