import React, { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'
import { analyticsApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { PlacementStats } from '../types'
import {
  TrendingUp,
  Award,
  Building2,
  GraduationCap,
  Users,
  ShieldCheck,
  Zap,
  Clock,
  Target,
  CheckCircle2,
  AlertTriangle,
  Layers,
  BookOpen,
} from 'lucide-react'

const COLORS = ['#10B981', '#8B5CF6', '#F59E0B', '#06B6D4', '#EC4899', '#3B82F6']

// Comprehensive Skill Demand Data aligned with Multi-Disciplinary Tech & Industry Benchmarks (SIH 26044)
const SKILL_DEMAND_DATA = [
  // --- Artificial Intelligence & Machine Learning ---
  { skill: 'Large Language Models & GenAI', demand: 98, supply: 32, category: 'AI & Machine Learning' },
  { skill: 'PyTorch & Deep Learning', demand: 94, supply: 44, category: 'AI & Machine Learning' },
  { skill: 'Computer Vision & SLAM', demand: 88, supply: 36, category: 'AI & Machine Learning' },
  { skill: 'Vector Databases & RAG', demand: 92, supply: 28, category: 'AI & Machine Learning' },

  // --- Full-Stack & Cloud Architecture ---
  { skill: 'React, Next.js & TypeScript', demand: 96, supply: 74, category: 'Full-Stack & Cloud' },
  { skill: 'FastAPI & Microservices Architecture', demand: 90, supply: 52, category: 'Full-Stack & Cloud' },
  { skill: 'Kubernetes & Container Orchestration', demand: 89, supply: 38, category: 'Full-Stack & Cloud' },
  { skill: 'AWS Cloud Solutions & Serverless', demand: 93, supply: 58, category: 'Full-Stack & Cloud' },

  // --- Data Structures & High-Performance Computing ---
  { skill: 'Data Structures & Algorithms (DSA)', demand: 99, supply: 70, category: 'DSA & Algorithms' },
  { skill: 'Low-Latency C++ & Concurrency', demand: 86, supply: 25, category: 'DSA & Algorithms' },
  { skill: 'Distributed Consensus & Storage', demand: 84, supply: 30, category: 'DSA & Algorithms' },

  // --- Embedded Systems, IoT & Core Engineering ---
  { skill: 'Embedded C++ & Firmware Systems', demand: 82, supply: 42, category: 'Core Engg & IoT' },
  { skill: 'ROS2 & Autonomous Robotics', demand: 80, supply: 26, category: 'Core Engg & IoT' },
  { skill: 'IoT Protocols (MQTT / Edge Computing)', demand: 78, supply: 46, category: 'Core Engg & IoT' },

  // --- Cybersecurity & Infrastructure ---
  { skill: 'Zero Trust & Cloud Security', demand: 88, supply: 34, category: 'Cybersecurity' },
  { skill: 'Applied Cryptography & PKI', demand: 76, supply: 22, category: 'Cybersecurity' },
  { skill: 'Penetration Testing & CI/CD Security', demand: 82, supply: 40, category: 'Cybersecurity' },
]

const CATEGORY_COLORS: Record<string, string> = {
  'AI & Machine Learning': '#8B5CF6',
  'Full-Stack & Cloud': '#0284C7',
  'DSA & Algorithms': '#10B981',
  'Core Engg & IoT': '#F59E0B',
  'Cybersecurity': '#EF4444',
}

const SkillWordCloud: React.FC = () => {
  const [hovered, setHovered] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = activeCategory
    ? SKILL_DEMAND_DATA.filter(s => s.category === activeCategory)
    : SKILL_DEMAND_DATA

  return (
    <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '16px', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.2rem 0.65rem', borderRadius: '9999px', backgroundColor: 'rgba(139,92,246,0.15)', color: '#8B5CF6', fontSize: '0.72rem', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '0.06em' }}>
            <Layers style={{ width: '12px', height: '12px' }} /> LIVE INDUSTRY SKILL DEMAND INTELLIGENCE
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.3rem' }}>Skill Demand Word Cloud &amp; Topic Map</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Real-time skill demand extracted from {SKILL_DEMAND_DATA.length} recruiter job postings — bubble size = demand frequency, color = category, border intensity = supply gap
          </p>
        </div>
        {/* Category Filter Legend */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveCategory(null)}
            style={{ padding: '0.3rem 0.7rem', borderRadius: '9999px', fontSize: '0.72rem', fontWeight: 700, border: '1px solid var(--border-surface)', background: activeCategory === null ? 'rgba(139,92,246,0.15)' : 'transparent', color: activeCategory === null ? '#8B5CF6' : 'var(--text-secondary)', cursor: 'pointer' }}
          >
            All
          </button>
          {Object.keys(CATEGORY_COLORS).map(cat => (
            <button key={cat}
              onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
              style={{ padding: '0.3rem 0.7rem', borderRadius: '9999px', fontSize: '0.72rem', fontWeight: 700, border: `1px solid ${CATEGORY_COLORS[cat]}40`, background: activeCategory === cat ? `${CATEGORY_COLORS[cat]}20` : 'transparent', color: activeCategory === cat ? CATEGORY_COLORS[cat] : 'var(--text-secondary)', cursor: 'pointer' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Bubble Word Cloud */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', padding: '1rem', borderRadius: '12px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)', minHeight: '180px', justifyContent: 'center', overflow: 'visible' }}>
        {filtered.map(item => {
          const size = 32 + (item.demand / 100) * 64  // 32px to 96px based on demand
          const gap = item.demand - item.supply  // positive = shortage
          const color = CATEGORY_COLORS[item.category] || '#8B5CF6'
          const isHovered = hovered === item.skill
          return (
            <div
              key={item.skill}
              onMouseEnter={() => setHovered(item.skill)}
              onMouseLeave={() => setHovered(null)}
              style={{
                position: 'relative',
                padding: `${size * 0.18}px ${size * 0.3}px`,
                borderRadius: '9999px',
                backgroundColor: `${color}${isHovered ? '30' : '15'}`,
                border: `${gap > 30 ? 2 : 1}px solid ${color}${gap > 30 ? '80' : '40'}`,
                color: color,
                fontSize: `${0.68 + (item.demand / 100) * 0.38}rem`,
                fontWeight: item.demand > 75 ? 800 : 700,
                cursor: 'default',
                transition: 'all 0.2s ease',
                transform: isHovered ? 'scale(1.08)' : 'scale(1)',
                boxShadow: isHovered ? `0 4px 16px ${color}30` : 'none',
                whiteSpace: 'nowrap',
                zIndex: isHovered ? 100 : 1,
              }}
            >
              {item.skill}
              {/* Tooltip on hover */}
              {isHovered && (
                <div style={{ position: 'absolute', bottom: 'calc(100% + 10px)', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#ffffff', border: `1px solid ${color}50`, borderRadius: '10px', padding: '0.75rem 1rem', fontSize: '0.78rem', whiteSpace: 'nowrap', zIndex: 9999, boxShadow: '0 8px 32px rgba(0,0,0,0.18)', minWidth: '200px', color: '#1f2933', pointerEvents: 'none' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.45rem', color: color, fontSize: '0.82rem' }}>{item.skill}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', color: '#64748b' }}>
                    <span>📈 Industry Demand: <strong style={{ color }}>{item.demand}%</strong></span>
                    <span>🎓 Institutional Supply: <strong style={{ color: item.supply < item.demand ? '#F59E0B' : '#10B981' }}>{item.supply}%</strong></span>
                    <span>⚡ Skill Gap: <strong style={{ color: gap > 30 ? '#EF4444' : gap > 0 ? '#F59E0B' : '#10B981' }}>{gap > 0 ? `+${gap}% shortage` : 'Surplus'}</strong></span>
                    <span>🏷️ Category: {item.category}</span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Gap Matrix Summary */}
      <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
        {SKILL_DEMAND_DATA.filter(s => s.demand - s.supply > 25).slice(0, 4).map(item => {
          const gap = item.demand - item.supply
          const color = CATEGORY_COLORS[item.category] || '#8B5CF6'
          return (
            <div key={item.skill} style={{ padding: '0.85rem 1rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: `1px solid rgba(239,68,68,0.2)` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color }}>{item.skill}</span>
                <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: 'rgba(239,68,68,0.12)', color: '#EF4444', fontWeight: 700 }}>−{gap}% GAP</span>
              </div>
              <div style={{ height: '4px', borderRadius: '9999px', backgroundColor: 'rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: '0.35rem' }}>
                <div style={{ height: '100%', width: `${item.supply}%`, backgroundColor: color, borderRadius: '9999px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                <span>Supply: {item.supply}%</span>
                <span>Demand: {item.demand}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}


const CompanyAnalyticsView: React.FC = () => {
  const pipelineData = [
    { stage: 'Applied', count: 148, conversion: '100%' },
    { stage: 'Skill Verified', count: 122, conversion: '82.4%' },
    { stage: 'Shortlisted', count: 54, conversion: '36.5%' },
    { stage: 'Tech Interview', count: 28, conversion: '18.9%' },
    { stage: 'Offers Extended', count: 12, conversion: '8.1%' },
    { stage: 'Offers Accepted', count: 11, conversion: '91.7%' },
  ]

  const applicantSkillData = [
    { skill: 'DSA / Algorithms', Expert: 48, Intermediate: 62, Beginner: 38 },
    { skill: 'Backend & APIs', Expert: 36, Intermediate: 70, Beginner: 42 },
    { skill: 'System Design', Expert: 22, Intermediate: 45, Beginner: 81 },
    { skill: 'Machine Learning', Expert: 18, Intermediate: 39, Beginner: 91 },
    { skill: 'Frontend & UI', Expert: 42, Intermediate: 68, Beginner: 38 },
  ]

  const integrityPie = [
    { name: 'High Integrity (90%)', value: 118, color: '#10B981' },
    { name: 'Moderate (75-89%)', value: 24, color: '#F59E0B' },
    { name: 'Flagged (<75%)', value: 6, color: '#EF4444' },
  ]

  const sourcingQuality = [
    { branch: 'Computer Science', applicants: 64, shortlisted: 28, avgIntegrity: 94 },
    { branch: 'Information Tech', applicants: 42, shortlisted: 16, avgIntegrity: 92 },
    { branch: 'Electronics', applicants: 28, shortlisted: 8, avgIntegrity: 89 },
    { branch: 'Other Disciplines', applicants: 14, shortlisted: 2, avgIntegrity: 82 },
  ]

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10B981', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          <Building2 style={{ width: '14px', height: '14px' }} /> RECRUITER TALENT ACQUISITION INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Hiring Pipeline & Talent Analytics</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Candidate conversion velocity, verified skill distributions, and verified skill distributions.
        </p>
      </div>

      {/* Recruiter KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Average Time-to-Hire</span>
            <Clock style={{ width: '18px', height: '18px', color: '#10B981' }} />
          </div>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#10B981' }}>12.4 Days</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>58% faster than traditional ATS</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Candidates Screened</span>
            <Users style={{ width: '18px', height: '18px', color: 'var(--accent-primary)' }} />
          </div>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-primary)' }}>148</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>100% Skill Verified</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Offer Acceptance Rate</span>
            <CheckCircle2 style={{ width: '18px', height: '18px', color: '#06B6D4' }} />
          </div>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#06B6D4' }}>91.7%</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>11 accepted / 12 offered</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Average Integrity Score</span>
            <ShieldCheck style={{ width: '18px', height: '18px', color: '#F59E0B' }} />
          </div>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#F59E0B' }}>94.2%</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Zero-malpractice threshold</p>
        </div>
      </div>

      {/* Main Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Pipeline Progression */}
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp style={{ width: '18px', height: '18px', color: '#10B981' }} /> Candidate Pipeline Velocity
          </h2>
          <div style={{ height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="stage" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-surface)', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Proctoring Integrity */}
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck style={{ width: '18px', height: '18px', color: '#06B6D4' }} /> Proctoring Telemetry Breakdown
          </h2>
          <div style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={integrityPie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                  {integrityPie.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-surface)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            {integrityPie.map((item) => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }} />
                <span>{item.name}: <strong>{item.value}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Applicant Skill Breakdown & Sourcing Table */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: '1.5rem' }}>
        {/* Applicant Skill Stack */}
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award style={{ width: '18px', height: '18px', color: '#8B5CF6' }} /> Verified Skill Levels in Applicant Pool
          </h2>
          <div style={{ height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicantSkillData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="skill" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-surface)', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="Expert" fill="#F59E0B" stackId="a" />
                <Bar dataKey="Intermediate" fill="#8B5CF6" stackId="a" />
                <Bar dataKey="Beginner" fill="#10B981" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sourcing Channel Performance */}
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <GraduationCap style={{ width: '18px', height: '18px', color: '#F59E0B' }} /> Branch Sourcing Conversion Index
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {sourcingQuality.map((s) => (
              <div key={s.branch} style={{ padding: '0.85rem 1rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.branch}</span>
                  <span style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 700 }}>
                    {s.shortlisted} Shortlisted ({Math.round((s.shortlisted / s.applicants) * 100)}%)
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  <span>{s.applicants} Total Applicants</span>
                  <span>Avg. Integrity: <strong style={{ color: '#06B6D4' }}>{s.avgIntegrity}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// 
// 2. ACADEMICIAN CURRICULUM & COHORT GAP ANALYTICS
// 
const AcademicianAnalyticsView: React.FC<{ stats: PlacementStats | null }> = ({ stats }) => {
  const radarData = [
    { subject: 'DSA & Algorithms', institutionalScore: 88, industryBenchmark: 82 },
    { subject: 'Cloud & DevOps', institutionalScore: 42, industryBenchmark: 78 },
    { subject: 'System Design', institutionalScore: 38, industryBenchmark: 75 },
    { subject: 'Machine Learning', institutionalScore: 68, industryBenchmark: 72 },
    { subject: 'DBMS & SQL', institutionalScore: 84, industryBenchmark: 80 },
    { subject: 'Operating Systems', institutionalScore: 76, industryBenchmark: 70 },
  ]

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          <BookOpen style={{ width: '14px', height: '14px' }} /> CURRICULUM-INDUSTRY GAP INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Cohort Skill & Curriculum Radar</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Institutional skill proficiencies mapped dynamically against real-time industry recruiter demand.
        </p>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Curriculum Alignment Index</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#10B981', marginTop: '0.25rem' }}>76.4%</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Across 6 core technical domains</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Largest Curriculum Gap</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#EF4444', marginTop: '0.25rem' }}>Cloud & DevOps</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>36% deficit vs industry demand</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Top Competency Area</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#8B5CF6', marginTop: '0.25rem' }}>DSA & Logic</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>+6% over national benchmark</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Assessed Students</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#06B6D4', marginTop: '0.25rem' }}>{stats?.total_students ?? 340}</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Monthly benchmark tested</p>
        </div>
      </div>

      {/* Radar Chart & Gap Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: '1.5rem' }}>
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target style={{ width: '18px', height: '18px', color: '#F59E0B' }} /> Curriculum-Industry Skill Gap Radar
          </h2>
          <div style={{ height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="var(--border-surface)" />
                <PolarAngleAxis dataKey="subject" stroke="var(--text-secondary)" fontSize={11} />
                <PolarRadiusAxis stroke="var(--border-surface)" />
                <Radar name="Institutional Score" dataKey="institutionalScore" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.4} />
                <Radar name="Industry Benchmark" dataKey="industryBenchmark" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                <Legend />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-surface)', borderRadius: '8px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle style={{ width: '18px', height: '18px', color: '#EF4444' }} /> Actionable Curriculum Upgrades
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {[
              { skill: 'Cloud (AWS/GCP) & Docker/K8s', rec: 'Introduce 4-credit Lab module in 5th Semester for containerization & cloud architecture.', urgency: 'HIGH' },
              { skill: 'System Design & Distributed Caching', rec: 'Incorporate Redis/Kafka capstone projects into Distributed Systems syllabus.', urgency: 'HIGH' },
              { skill: 'Practical Deep Learning Deployments', rec: 'Update ML course from theoretical regression to PyTorch Transformer inference.', urgency: 'MEDIUM' },
            ].map((item) => (
              <div key={item.skill} style={{ padding: '1rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <h4 style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.skill}</h4>
                  <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: item.urgency === 'HIGH' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)', color: item.urgency === 'HIGH' ? '#EF4444' : '#F59E0B', fontWeight: 700 }}>
                    {item.urgency} PRIORITY
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {item.rec}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// 
// 3. TPO & INSTITUTIONAL MACRO PLACEMENT ANALYTICS
// 
const TPOAnalyticsView: React.FC<{ stats: PlacementStats | null }> = ({ stats }) => {
  const tierPieData = stats?.tier_distribution
    ? Object.entries(stats.tier_distribution).map(([tier, count]) => ({
        name: tier,
        value: count,
      }))
    : [
        { name: 'EXPERT', value: 42 },
        { name: 'INTERMEDIATE', value: 156 },
        { name: 'BEGINNER', value: 84 },
      ]

  const branchData = stats?.branch_wise_placements || [
    { branch: 'Computer Science', placed: 142, total: 150, percentage: 94.6 },
    { branch: 'Information Tech', placed: 88, total: 100, percentage: 88.0 },
    { branch: 'Electronics', placed: 64, total: 85, percentage: 75.2 },
    { branch: 'Mechanical Eng', placed: 40, total: 60, percentage: 66.7 },
  ]

  const companyData = stats?.company_placements || [
    { company: 'Google', students: 18 },
    { company: 'Amazon', students: 24 },
    { company: 'Microsoft', students: 16 },
    { company: 'Goldman Sachs', students: 12 },
    { company: 'Infosys', students: 65 },
    { company: 'TCS Digital', students: 48 },
  ]

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(6,182,212,0.15)', color: '#06B6D4', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          <GraduationCap style={{ width: '14px', height: '14px' }} /> INSTITUTIONAL PLACEMENT INTELLIGENCE
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Institutional Placement & Drive Analytics</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Real-time macro intelligence on campus drives, branch conversion rates, and skill tier distributions.
        </p>
      </div>

      {/* Top Stat Ribbon */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Placement Conversion</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#10B981', marginTop: '0.25rem' }}>
            {stats?.placement_rate ?? 84.5}%
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Batch 2025 Placements</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Students Registered</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-primary)', marginTop: '0.25rem' }}>
            {stats?.total_students ?? 455}
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Across 4 Departments</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Recruiting Partners</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#06B6D4', marginTop: '0.25rem' }}>
            {stats?.total_companies ?? 34}
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Active campus drives</p>
        </div>

        <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Average CTC / Package</span>
          <p style={{ fontSize: '1.85rem', fontWeight: 800, color: '#F59E0B', marginTop: '0.25rem' }}>
            14.2 LPA
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Highest: 44.0 LPA (Google)</p>
        </div>
      </div>

      {/* Main Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp style={{ width: '18px', height: '18px', color: '#10B981' }} /> Branch-wise Placement Numbers
          </h2>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="branch" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-surface)', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="placed" fill="#10B981" name="Placed Students" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" fill="rgba(139,92,246,0.3)" name="Total Students" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award style={{ width: '18px', height: '18px', color: '#F59E0B' }} /> Skill Tier Breakdown
          </h2>
          <div style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={tierPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value">
                  {tierPieData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-surface)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {tierPieData.map((item, index) => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: COLORS[index % COLORS.length] }} />
                <span>{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// 
// MAIN ANALYTICS ROUTER
// 
const AnalyticsPage: React.FC = () => {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<PlacementStats | null>(null)

  useEffect(() => {
    analyticsApi.getPlacementStats().then(setStats).catch(console.error)
  }, [])

  if (user?.role === 'COMPANY') return (
    <>
      <SkillWordCloud />
      <CompanyAnalyticsView />
    </>
  )
  if (user?.role === 'ACADEMICIAN') return (
    <>
      <SkillWordCloud />
      <AcademicianAnalyticsView stats={stats} />
    </>
  )
  return (
    <>
      <SkillWordCloud />
      <TPOAnalyticsView stats={stats} />
    </>
  )
}

export default AnalyticsPage
