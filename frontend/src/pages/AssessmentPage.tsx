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
} from 'lucide-react'
import { assessmentApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { SkillTest } from '../types'
import PreExamProctoringModal from '../components/assessment/PreExamProctoringModal'
import ExamSessionView from '../components/assessment/ExamSessionView'

interface AssessmentPageProps {
  initialSkillId?: string | null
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

// 🏢 Company-Specific OA Rounds
const COMPANY_OAS = [
  {
    id: 'oa-google-2026',
    company: 'Google',
    title: 'Google Online Assessment 2026',
    role: 'Software Engineer (SWE Intern & FTE)',
    category: 'Tier-1 Elite',
    duration_mins: 90,
    questions_count: 2,
    difficulty: 'Hard',
    format: 'Two-Phase Coding (Approach + Code)',
    status: 'ACTIVE_NOW',
    tags: ['Graph Algorithms', 'Dynamic Programming', 'System Optimization'],
    badgeColor: '#0284c7',
  },
  {
    id: 'oa-msft-2026',
    company: 'Microsoft',
    title: 'Microsoft Systems & Algorithms OA',
    role: 'SWE Core Engineering',
    category: 'Tier-1 Elite',
    duration_mins: 75,
    questions_count: 2,
    difficulty: 'Medium-Hard',
    format: 'Two-Phase Coding (Approach + Code)',
    status: 'ACTIVE_NOW',
    tags: ['Distributed Data Structures', 'Trees & Tries'],
    badgeColor: '#8b5cf6',
  },
  {
    id: 'oa-amzn-2026',
    company: 'Amazon',
    title: 'Amazon SDE Assessment Batch #1',
    role: 'SDE-1 Graduate 2026',
    category: 'Product Co',
    duration_mins: 90,
    questions_count: 2,
    difficulty: 'Medium-Hard',
    format: 'HackerRank Proctored Live OA',
    status: 'UPCOMING',
    tags: ['Arrays & Hash Tables', 'Space Complexity Constraints'],
    badgeColor: '#f59e0b',
  },
  {
    id: 'oa-uber-2026',
    company: 'Uber',
    title: 'Uber FastTrack Algorithmic Challenge',
    role: 'Software Engineer II',
    category: 'Tier-1 Elite',
    duration_mins: 60,
    questions_count: 2,
    difficulty: 'Hard',
    format: 'Automated Test Suite + Proctoring',
    status: 'UPCOMING',
    tags: ['Shortest Paths', 'Concurrency'],
    badgeColor: '#10b981',
  },
]

// 🏛️ TPO Scheduled Placement OA Drives
const TPO_SCHEDULED_DRIVES = [
  {
    id: 'tpo-qualifier-2026',
    title: 'TNP Mandatory Campus Placement Qualifier 2026',
    scheduledBy: 'TPO Directorate (Central Placement Cell)',
    targetBatch: 'B.Tech / Dual Degree 2026',
    minCgpa: 7.5,
    duration_mins: 90,
    cutoffScore: '75% Minimum to unlock Tier-1 applications',
    scheduleTime: 'Live Today • Open Window',
    status: 'LIVE_MANDATORY',
    proctoring: 'Strict Dual-Phase with Live Webcam AI',
    tags: ['Core DSA', 'OS & Networks', 'FastAPI/Backend'],
    color: '#06b6d4',
  },
  {
    id: 'tpo-mock-tier1',
    title: 'Tier-1 Product Companies Mock Placement Drive',
    scheduledBy: 'Prof. Vikram Malhotra (TPO)',
    targetBatch: 'Computer Science & IT',
    minCgpa: 8.0,
    duration_mins: 120,
    cutoffScore: '80% Tier-1 Exemption',
    scheduleTime: 'Tomorrow, 10:00 AM IST',
    status: 'SCHEDULED',
    proctoring: 'Full Screen Lock + Tab Monitoring',
    tags: ['System Design', 'Algorithms', 'SQL'],
    color: '#8b5cf6',
  },
  {
    id: 'tpo-mass-hiring-pre',
    title: 'Campus Mass-Hiring Preliminary Diagnostic Test',
    scheduledBy: 'Training & Placement Office',
    targetBatch: 'All Engineering Branches',
    minCgpa: 6.5,
    duration_mins: 60,
    cutoffScore: '60% Cutoff',
    scheduleTime: 'Sept 5, 2026 • 2:00 PM IST',
    status: 'REGISTRATION_OPEN',
    proctoring: 'Standard Proctoring',
    tags: ['Aptitude', 'Logical Reasoning', 'Basics of C++/Python'],
    color: '#10b981',
  },
]

export const AssessmentPage: React.FC<AssessmentPageProps> = ({ initialSkillId }) => {
  const { refreshStudentAttributes } = useAuthStore()

  // Navigation Tabs: 'company_oa' | 'tpo_drives' | 'skill_benchmarks'
  const [activeTab, setActiveTab] = useState<'company_oa' | 'tpo_drives' | 'skill_benchmarks'>('company_oa')
  const [skillsList, setSkillsList] = useState<SkillTest[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  // Proctoring Modal & Active Exam Session State
  const [pendingTest, setPendingTest] = useState<any | null>(null)
  const [isPreExamModalOpen, setIsPreExamModalOpen] = useState(false)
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
    setPendingTest(testConfig)
    setIsPreExamModalOpen(true)
  }

  const handleLaunchExamConfirmed = () => {
    setIsPreExamModalOpen(false)
    setActiveExamSession(pendingTest)
  }

  const handleExamCompleted = () => {
    setActiveExamSession(null)
    setPendingTest(null)
    refreshStudentAttributes()
  }

  // --- IF FULLSCREEN EXAM IS ACTIVE: RENDER ISOLATED EXAM SESSION VIEW ---
  if (activeExamSession) {
    return (
      <ExamSessionView
        testId={activeExamSession.id}
        testTitle={activeExamSession.title}
        testType={activeExamSession.type}
        companyName={activeExamSession.company}
        durationMins={activeExamSession.duration_mins}
        skillTest={activeExamSession.skillTest}
        challengeData={activeExamSession.challengeData}
        onFinish={handleExamCompleted}
      />
    )
  }

  const categories = ['All', 'Languages', 'Frameworks', 'Core Systems', 'Data & AI']
  const filteredSkills = skillsList.filter((s) => {
    if (selectedCategory === 'All') return true
    return s.category.toLowerCase().includes(selectedCategory.toLowerCase())
  })

  return (
    <div className="space-y-6">
      {/* Pre-Exam Proctoring Verification Modal */}
      {isPreExamModalOpen && pendingTest && (
        <PreExamProctoringModal
          testTitle={pendingTest.title}
          testType={
            pendingTest.type === 'COMPANY_OA'
              ? 'Company Online Assessment'
              : pendingTest.type === 'TPO_DRIVE'
              ? 'TPO Placement Drive'
              : 'Skill Benchmark Verification'
          }
          durationMins={pendingTest.duration_mins}
          onStartExam={handleLaunchExamConfirmed}
          onCancel={() => setIsPreExamModalOpen(false)}
        />
      )}

      {/* Page Title & Context Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-bold text-purple-400 mb-2">
            <ShieldAlert className="h-3.5 w-3.5" />
            SECURE PROCTORED OA & VERIFICATION HUB
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Online Assessments & Skill Benchmarks
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Take company-specific hiring rounds, TPO-scheduled campus placement tests, and precision skill verification assessments.
          </p>
        </div>

        {/* Tab Navigation Pill Group */}
        <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/90 p-1 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('company_oa')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'company_oa'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Building className="h-3.5 w-3.5" />
            Company OA Rounds ({COMPANY_OAS.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tpo_drives')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'tpo_drives'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            TPO Scheduled Drives ({TPO_SCHEDULED_DRIVES.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('skill_benchmarks')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'skill_benchmarks'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Skill Verification ({skillsList.length})
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. COMPANY-SPECIFIC OA ROUNDS                             */}
      {/* ========================================================= */}
      {activeTab === 'company_oa' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building className="h-4 w-4 text-sky-400" />
              Live & Scheduled Company Online Assessments
            </h2>
            <span className="text-xs text-zinc-400">Strict Dual-Phase Anti-Cheat Enabled</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {COMPANY_OAS.map((oa) => (
              <div
                key={oa.id}
                className="group relative flex flex-col justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/80 p-5 shadow-lg transition-all duration-300 hover:border-sky-500/40 hover:bg-zinc-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                        style={{ backgroundColor: oa.badgeColor }}
                      >
                        {oa.company}
                      </span>
                      <h3 className="mt-2 text-base font-bold text-white group-hover:text-sky-400 transition-colors">
                        {oa.title}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5">{oa.role}</p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        oa.status === 'ACTIVE_NOW'
                          ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                          : 'border border-zinc-700 bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {oa.status === 'ACTIVE_NOW' && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                      )}
                      {oa.status === 'ACTIVE_NOW' ? 'LIVE NOW' : 'UPCOMING'}
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {oa.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-sky-400" />
                      Duration: <strong className="text-white">{oa.duration_mins} mins</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Code2 className="h-3.5 w-3.5 text-purple-400" />
                      {oa.questions_count} Coding Problems
                    </span>
                  </div>
                </div>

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
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-sky-500 active:scale-95 shadow-sky-600/20"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Enter Proctored Exam Lobby
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TPO SCHEDULED PLACEMENT DRIVES                         */}
      {/* ========================================================= */}
      {activeTab === 'tpo_drives' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-cyan-400" />
              TPO Directorate Scheduled Placement Qualifiers
            </h2>
            <span className="text-xs text-cyan-400 font-semibold">Official University Exams</span>
          </div>

          <div className="space-y-4">
            {TPO_SCHEDULED_DRIVES.map((drive) => (
              <div
                key={drive.id}
                className="rounded-xl border border-zinc-800/90 bg-zinc-900/80 p-5 shadow-lg flex flex-col justify-between md:flex-row md:items-center gap-5 transition-all hover:border-cyan-500/40"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-bold text-cyan-400">
                      {drive.scheduleTime}
                    </span>
                    <span className="text-xs text-zinc-400 font-medium">
                      Min CGPA: <strong className="text-white">{drive.minCgpa}</strong>
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{drive.title}</h3>
                  <p className="text-xs text-zinc-400">{drive.scheduledBy} • Eligible Batch: <strong className="text-zinc-200">{drive.targetBatch}</strong></p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {drive.tags.map((t) => (
                      <span key={t} className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-start md:items-end gap-3 min-w-[200px]">
                  <div className="text-left md:text-right text-xs">
                    <p className="text-zinc-400 font-semibold">{drive.cutoffScore}</p>
                    <p className="text-[11px] text-cyan-400 font-medium">{drive.proctoring}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleInitiateTest({
                        id: drive.id,
                        title: drive.title,
                        type: 'TPO_DRIVE',
                        duration_mins: drive.duration_mins,
                      })
                    }
                    className="flex w-full md:w-auto items-center justify-center gap-2 rounded-xl bg-cyan-600 px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-cyan-500 active:scale-95 shadow-cyan-600/20"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Start Campus Qualifier OA
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. SKILL VERIFICATION BENCHMARKS                          */}
      {/* ========================================================= */}
      {activeTab === 'skill_benchmarks' && (
        <div className="space-y-4">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-purple-600 text-white font-bold shadow-sm'
                    : 'border border-zinc-800 bg-zinc-900/80 text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSkills.map((test) => {
              const Icon = ICON_MAP[test.icon] || Code2
              return (
                <div
                  key={test.id}
                  className="group flex flex-col justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/80 p-5 shadow-lg transition-all duration-300 hover:border-purple-500/40 hover:bg-zinc-900"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl font-bold"
                        style={{
                          backgroundColor: `${test.color}15`,
                          color: test.color,
                          border: `1px solid ${test.color}30`,
                        }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {test.user_verified_level ? (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                          Verified: {test.user_verified_level}
                        </span>
                      ) : (
                        <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-[10px] font-bold text-zinc-400">
                          Unverified
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-white group-hover:text-purple-400 transition-colors">
                      {test.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                      {test.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-zinc-800/80 pt-3">
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-3">
                      <span>{test.duration_mins} mins</span>
                      <span>{test.questions_count} Questions</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleInitiateTest({
                          id: test.id,
                          title: `${test.title} Benchmark Test`,
                          type: 'SKILL_BENCHMARK',
                          duration_mins: test.duration_mins,
                          skillTest: test,
                        })
                      }
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-purple-600 py-2 text-xs font-bold text-white shadow-md transition-all hover:bg-purple-500 active:scale-95"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Take Proctored Verification
                    </button>
                  </div>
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
