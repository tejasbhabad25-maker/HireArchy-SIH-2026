import React, { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { analyticsApi, jobsApi, nocApi } from '../lib/api'
import { JobPosting, NOCRequest, PlacementStats, SkillLevel } from '../types'
import {
  GraduationCap, Briefcase, Award, TrendingUp, ShieldCheck, CheckCircle2,
  Clock, Sparkles, Code2, Users, Building2, FileCheck, BarChart3, Target,
  BookOpen, Search, PlusCircle, Eye, AlertTriangle, Star, Layers, UserCheck,
  Globe, UserPlus, Mic2, CalendarDays,
  FileText, Send, Lightbulb,
  ExternalLink, Zap,
  ScrollText, Microscope, Newspaper, BookOpenCheck, Check, FlaskConical,
} from 'lucide-react'

interface DashboardPageProps {
  onNavigate: (page: string, param?: string) => void
}

const TIER_BADGES: Record<SkillLevel, { color: string; bg: string; label: string }> = {
  EXPERT: { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', label: '⭐ Expert' },
  INTERMEDIATE: { color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)', label: '🔹 Intermediate' },
  BEGINNER: { color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', label: '🌱 Beginner' },
}

// ─────────────────────────────────────────────────────────────
// 1. STUDENT DASHBOARD
// ─────────────────────────────────────────────────────────────
const StudentDashboard: React.FC<{ onNavigate: (p: string, param?: string) => void }> = ({ onNavigate }) => {
  const { user, studentAttributes, refreshStudentAttributes } = useAuthStore()
  const [myJobs, setMyJobs] = useState<JobPosting[]>([])
  const [myNOCs, setMyNOCs] = useState<NOCRequest[]>([])
  const [flags, setFlags] = useState({
    openToWork: true,
    openToIntern: true,
    openToMentorship: false,
  })

  useEffect(() => {
    refreshStudentAttributes()
    jobsApi.listJobs().then((j) => setMyJobs(j.slice(0, 3))).catch(console.error)
    nocApi.listNOCs().then(setMyNOCs).catch(console.error)
  }, [])

  const verifiedSkills = studentAttributes?.verified_skill_matrix || {}
  const verifiedCount = Object.keys(verifiedSkills).length
  const nocStatus = myNOCs.length > 0 ? myNOCs[0].status : null

  const TogglePill: React.FC<{ label: string; active: boolean; onToggle: () => void; color: string }> = ({
    label, active, onToggle, color
  }) => (
    <button
      type="button"
      onClick={onToggle}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.35rem 0.75rem',
        borderRadius: '9999px',
        backgroundColor: active ? `color-mix(in srgb, ${color} 15%, transparent)` : 'var(--bg)',
        border: `1px solid ${active ? color : 'var(--border)'}`,
        color: active ? color : 'var(--text-secondary)',
        fontSize: '0.78rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
      }}
    >
      <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: active ? color : 'var(--text-secondary)' }} />
      {label}
    </button>
  )

  return (
    <div>
      {/* Welcome Banner */}
      <div className="card-surface" style={{
        padding: '2rem', borderRadius: 'var(--radius-xl)', marginBottom: '2rem',
        backgroundColor: 'var(--surface-elevated)',
        border: '1px solid var(--border)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem',
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            <Sparkles style={{ width: '14px', height: '14px' }} />
            STUDENT TALENT PORTAL
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>
            Welcome, {user?.full_name?.split(' ')[0]}! 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1rem' }}>
            Precision Skill Verification, Role Landing Probability & Automated NOC Digital Signatures.
          </p>

          {/* Status Flags */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <TogglePill
              label="Open to Work"
              active={flags.openToWork}
              onToggle={() => setFlags(f => ({ ...f, openToWork: !f.openToWork }))}
              color="#10B981"
            />
            <TogglePill
              label="Open to Intern"
              active={flags.openToIntern}
              onToggle={() => setFlags(f => ({ ...f, openToIntern: !f.openToIntern }))}
              color="#06B6D4"
            />
            <TogglePill
              label="Open to Mentorship"
              active={flags.openToMentorship}
              onToggle={() => setFlags(f => ({ ...f, openToMentorship: !f.openToMentorship }))}
              color="#8B5CF6"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => onNavigate('assessments')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Award style={{ width: '16px', height: '16px' }} /> Verify New Skill
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('jobs')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Briefcase style={{ width: '16px', height: '16px' }} /> Career Board
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        {[
          { label: 'Verified Skills', value: `${verifiedCount}`, sub: 'Software & Hardware tiers', icon: Award, color: 'var(--primary)' },
          { label: 'Academic CGPA', value: `${studentAttributes?.cgpa ?? '–'} / 10`, sub: studentAttributes?.branch || 'Engineering', icon: GraduationCap, color: '#06B6D4' },
          { label: 'LeetCode Rating', value: `${studentAttributes?.cp_leetcode_rating || '1840'}`, sub: `CF: ${studentAttributes?.cp_codeforces_rank || 'Expert'}`, icon: Code2, color: '#F59E0B' },
          { label: 'NOC Status', value: nocStatus || 'Not Applied', sub: 'SHA-256 Digital Certificate', icon: ShieldCheck, color: nocStatus === 'APPROVED' ? '#10B981' : nocStatus === 'REJECTED' ? '#EF4444' : '#F59E0B' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{kpi.label}</span>
              <kpi.icon style={{ width: '20px', height: '20px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800 }}>{kpi.value}</p>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Role Landing Probability Engine & Skill Matrix */}
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: 'var(--radius-xl)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target style={{ width: '18px', height: '18px', color: '#10B981' }} /> Role Landing Probability Engine
            </h2>
            <span style={{ fontSize: '0.78rem', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: '#10B981', fontWeight: 700 }}>
              Tier-1 Target: 84% Match
            </span>
          </div>

          <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg)', marginBottom: '1.25rem', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Backend Systems Engineer @ Tier-1 Product Co.</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#10B981' }}>84%</span>
            </div>
            <div style={{ height: '7px', borderRadius: '9999px', backgroundColor: 'var(--border)', overflow: 'hidden', marginBottom: '0.6rem' }}>
              <div style={{ height: '100%', width: '84%', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)' }} />
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Missing Gap Areas: <strong style={{ color: '#F59E0B' }}>System Design (Distributed Caching)</strong>, <strong style={{ color: '#8B5CF6' }}>Redis Sharding</strong>
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Verified Skill Matrix</h3>
            <button className="btn-secondary" onClick={() => onNavigate('profile')} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}>
              Full Matrix →
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.65rem' }}>
            {Object.keys(verifiedSkills).length > 0 ? (
              Object.entries(verifiedSkills).map(([skill, tier]) => {
                const cfg = TIER_BADGES[tier] || TIER_BADGES.BEGINNER
                return (
                  <div key={skill} style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg)', border: `1px solid ${cfg.color}30` }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.25rem' }}>{skill}</h4>
                    <span style={{ display: 'inline-block', fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: cfg.bg, color: cfg.color }}>
                      {cfg.label}
                    </span>
                  </div>
                )
              })
            ) : (
              [
                { skill: 'DSA & Algorithms', tier: 'EXPERT' as SkillLevel },
                { skill: 'Python Core', tier: 'EXPERT' as SkillLevel },
                { skill: 'Backend (FastAPI)', tier: 'INTERMEDIATE' as SkillLevel },
                { skill: 'DBMS & SQL', tier: 'INTERMEDIATE' as SkillLevel },
              ].map(s => {
                const cfg = TIER_BADGES[s.tier]
                return (
                  <div key={s.skill} style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg)', border: `1px solid ${cfg.color}30` }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.25rem' }}>{s.skill}</h4>
                    <span style={{ display: 'inline-block', fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: cfg.bg, color: cfg.color }}>
                      {cfg.label}
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Smart Course Engine & Gap Recommendations */}
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: 'var(--radius-xl)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BookOpenCheck style={{ width: '18px', height: '18px', color: '#8B5CF6' }} /> Smart Course Recommendations
              </h2>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Based on skill gaps</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { title: 'Designing High-Throughput Distributed Microservices', provider: 'MIT OpenCourseWare / Free', type: 'Open-Source', tag: 'System Design', color: '#10B981' },
                { title: 'Advanced Redis Caching & In-Memory Clustering', provider: 'Official Redis University', type: 'Free Certification', tag: 'Databases', color: '#06B6D4' },
                { title: 'Hardware Description: SystemVerilog & FPGA Primer', provider: 'NPTEL / AICTE', type: 'Govt. Verified', tag: 'VLSI', color: '#F59E0B' },
              ].map((course) => (
                <div key={course.title} style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: `${course.color}15`, color: course.color, fontWeight: 700 }}>
                      {course.type}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{course.tag}</span>
                  </div>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.2rem' }}>{course.title}</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{course.provider}</p>
                </div>
              ))}
            </div>
          </div>

          <button className="btn-primary" onClick={() => onNavigate('assessments')} style={{ width: '100%', marginTop: '1.25rem', fontSize: '0.85rem' }}>
            Take Monthly Benchmark Test →
          </button>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Take Monthly Benchmark Test', icon: Award, page: 'assessments', color: 'var(--primary)' },
          { label: 'Submit NOC for Off-Campus Offer', icon: FileCheck, page: 'noc', color: '#10B981' },
          { label: 'View Verified Credentials', icon: UserCheck, page: 'profile', color: '#06B6D4' },
          { label: 'Browse Targeted Opportunities', icon: Briefcase, page: 'jobs', color: '#F59E0B' },
        ].map((action) => (
          <button key={action.label} className="card-surface" onClick={() => onNavigate(action.page)}
            style={{ padding: '1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', background: 'none', color: 'var(--text-primary)', transition: 'all 0.15s' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.backgroundColor = 'var(--surface)' }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.backgroundColor = '' }}>
            <action.icon style={{ width: '20px', height: '20px', color: action.color, flexShrink: 0 }} />
            <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// 2. TPO DASHBOARD
// ─────────────────────────────────────────────────────────────
const TPODashboard: React.FC<{ onNavigate: (p: string, param?: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<PlacementStats | null>(null)
  const [nocs, setNocs] = useState<NOCRequest[]>([])
  const [jobs, setJobs] = useState<JobPosting[]>([])

  useEffect(() => {
    analyticsApi.getPlacementStats().then(setStats).catch(console.error)
    nocApi.listNOCs().then(setNocs).catch(console.error)
    jobsApi.listJobs().then((j) => setJobs(j.slice(0, 4))).catch(console.error)
  }, [])

  const pendingNOCs = nocs.filter((n) => n.status === 'PENDING')
  const approvedNOCs = nocs.filter((n) => n.status === 'APPROVED').length

  return (
    <div>
      {/* Welcome Banner */}
      <div className="card-surface" style={{
        padding: '2rem', borderRadius: 'var(--radius-xl)', marginBottom: '2rem',
        backgroundColor: 'var(--surface-elevated)',
        border: '1px solid var(--border)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem',
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: '#06B6D4', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            <ShieldCheck style={{ width: '14px', height: '14px' }} />
            TPO COMMAND CENTER
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>
            Dr. {user?.full_name?.split(' ').slice(1).join(' ') || user?.full_name}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            {pendingNOCs.length} NOC{pendingNOCs.length !== 1 ? 's' : ''} awaiting digital signature · Real-time placement analytics & drives
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => onNavigate('noc')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileCheck style={{ width: '16px', height: '16px' }} />
            Review NOCs {pendingNOCs.length > 0 && `(${pendingNOCs.length})`}
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('jobs')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Briefcase style={{ width: '16px', height: '16px' }} /> Manage Drives
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        {[
          { label: 'Placement Rate', value: `${stats?.placement_rate ?? '82'}%`, sub: `${stats?.placed_students ?? 384} students placed`, icon: TrendingUp, color: '#10B981' },
          { label: 'Pending NOC Sign-offs', value: `${pendingNOCs.length}`, sub: 'Requires dean digital sign', icon: Clock, color: '#F59E0B' },
          { label: 'Active Job Drives', value: `${stats?.active_jobs ?? jobs.length}`, sub: `${stats?.total_companies ?? 14} recruiting partners`, icon: Briefcase, color: '#06B6D4' },
          { label: 'NOCs Approved', value: `${approvedNOCs}`, sub: 'SHA-256 signed & archived', icon: CheckCircle2, color: '#8B5CF6' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{kpi.label}</span>
              <kpi.icon style={{ width: '20px', height: '20px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800 }}>{kpi.value}</p>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: '1.5rem' }}>
        {/* Pending NOC Table */}
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: 'var(--radius-xl)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle style={{ width: '18px', height: '18px', color: '#F59E0B' }} /> Pending NOC Approvals
            </h2>
            <button className="btn-secondary" onClick={() => onNavigate('noc')} style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
              All NOCs →
            </button>
          </div>
          {pendingNOCs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 style={{ width: '32px', height: '32px', color: '#10B981', margin: '0 auto 0.75rem' }} />
              <p style={{ fontSize: '0.9rem' }}>All NOCs processed — inbox clear!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {pendingNOCs.slice(0, 4).map((noc) => (
                <div key={noc.id} style={{ padding: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontWeight: 700, fontSize: '0.9rem' }}>{noc.student_name || 'Student'}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{noc.company_name} · {noc.role_title || 'Role'}</p>
                    {noc.ctc && <p style={{ fontSize: '0.78rem', color: '#10B981' }}>₹{noc.ctc} LPA</p>}
                  </div>
                  <button className="btn-primary" onClick={() => onNavigate('noc')} style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Eye style={{ width: '13px', height: '13px' }} /> Review
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Placement Stats + Branch Performance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Tier Distribution */}
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-xl)' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers style={{ width: '17px', height: '17px', color: '#8B5CF6' }} /> Multi-Year Skill Tier Distribution
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem' }}>
              {[
                { label: 'Expert (Tier 1)', count: stats?.tier_distribution?.EXPERT ?? 42, color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
                { label: 'Intermediate', count: stats?.tier_distribution?.INTERMEDIATE ?? 156, color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
                { label: 'Beginner', count: stats?.tier_distribution?.BEGINNER ?? 84, color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
              ].map(({ label, count, color, bg }) => (
                <div key={label} style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', backgroundColor: bg, border: `1px solid ${color}30`, textAlign: 'center' }}>
                  <p style={{ fontSize: '0.7rem', color, fontWeight: 700, marginBottom: '0.3rem' }}>{label}</p>
                  <p style={{ fontSize: '1.3rem', fontWeight: 800, color }}>{count}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Branch Placement */}
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-xl)', flex: 1 }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <GraduationCap style={{ width: '17px', height: '17px', color: '#06B6D4' }} /> Branch-wise Placement Rate
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {(stats?.branch_wise_placements || [
                { branch: 'Computer Science', placed: 142, total: 150, percentage: 94.6 },
                { branch: 'Information Technology', placed: 88, total: 100, percentage: 88.0 },
                { branch: 'Electronics & Comm.', placed: 64, total: 85, percentage: 75.2 },
                { branch: 'Mechanical Eng.', placed: 40, total: 60, percentage: 66.7 },
              ]).map((b) => (
                <div key={b.branch}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{b.branch}</span>
                    <span style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 700 }}>{b.percentage.toFixed(0)}%</span>
                  </div>
                  <div style={{ height: '5px', borderRadius: '9999px', backgroundColor: 'var(--bg)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${b.percentage}%`, borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// 3. COMPANY DASHBOARD
// ─────────────────────────────────────────────────────────────
type StatusFlags = { openToRecruit: boolean; openToMentor: boolean }
type KanbanStage = 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'REJECTED'

interface Candidate {
  id: string; name: string; branch: string; cgpa: number;
  skills: string[]; integrity: number; match: number;
  stage: KanbanStage; year: number; avatar: string;
}

const KANBAN_STAGES: { id: KanbanStage; label: string; color: string }[] = [
  { id: 'APPLIED', label: 'Applied', color: '#8B5CF6' },
  { id: 'SHORTLISTED', label: 'Shortlisted', color: '#06B6D4' },
  { id: 'INTERVIEW', label: 'Interview', color: '#F59E0B' },
  { id: 'OFFERED', label: 'Offered', color: '#10B981' },
  { id: 'REJECTED', label: 'Rejected', color: '#EF4444' },
]

const MOCK_CANDIDATES: Candidate[] = [
  { id: 'c1', name: 'Aarav Sharma', branch: 'CSE', cgpa: 9.1, skills: ['DSA: EXPERT', 'Python: INTER'], integrity: 97, match: 94, stage: 'INTERVIEW', year: 3, avatar: 'AS' },
  { id: 'c2', name: 'Sneha Patel', branch: 'CSE', cgpa: 9.4, skills: ['ML: EXPERT', 'Python: EXPERT'], integrity: 99, match: 91, stage: 'SHORTLISTED', year: 3, avatar: 'SP' },
  { id: 'c3', name: 'Rohan Verma', branch: 'ECE', cgpa: 8.2, skills: ['DSA: INTER', 'Backend: INTER'], integrity: 88, match: 76, stage: 'APPLIED', year: 4, avatar: 'RV' },
  { id: 'c4', name: 'Pooja Reddy', branch: 'CSE', cgpa: 8.9, skills: ['Frontend: EXPERT', 'Backend: INTER'], integrity: 95, match: 89, stage: 'OFFERED', year: 3, avatar: 'PR' },
  { id: 'c5', name: 'Karan Mehta', branch: 'ME', cgpa: 7.8, skills: ['DSA: BEGINNER'], integrity: 72, match: 55, stage: 'REJECTED', year: 4, avatar: 'KM' },
  { id: 'c6', name: 'Ananya Iyer', branch: 'IT', cgpa: 8.7, skills: ['Cloud: INTER', 'DevOps: BEGINNER'], integrity: 92, match: 82, stage: 'APPLIED', year: 2, avatar: 'AI' },
  { id: 'c7', name: 'Divya Nair', branch: 'CSE', cgpa: 9.0, skills: ['DSA: EXPERT', 'ML: INTER'], integrity: 98, match: 93, stage: 'SHORTLISTED', year: 2, avatar: 'DN' },
  { id: 'c8', name: 'Nikhil Gupta', branch: 'CSE', cgpa: 8.5, skills: ['Backend: EXPERT', 'DBMS: INTER'], integrity: 91, match: 87, stage: 'INTERVIEW', year: 3, avatar: 'NG' },
]

const CompanyDashboard: React.FC<{ onNavigate: (p: string, param?: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<PlacementStats | null>(null)
  const [jobs, setJobs] = useState<JobPosting[]>([])
  const [flags, setFlags] = useState<StatusFlags>({ openToRecruit: true, openToMentor: false })
  const [activeTab, setActiveTab] = useState<'ats' | 'mentorship' | 'analytics'>('ats')
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_CANDIDATES)
  const [dragOver, setDragOver] = useState<KanbanStage | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)

  useEffect(() => {
    jobsApi.listJobs().then(setJobs).catch(console.error)
    analyticsApi.getPlacementStats().then(setStats).catch(console.error)
  }, [])

  const moveCandidate = (id: string, stage: KanbanStage) => {
    setCandidates(cs => cs.map(c => c.id === id ? { ...c, stage } : c))
  }

  const earlyYearStudents = candidates.filter(c => c.year <= 2)
  const integrityColor = (i: number) => i >= 90 ? '#10B981' : i >= 75 ? '#F59E0B' : '#EF4444'

  const ToggleFlag: React.FC<{ label: string; value: boolean; onToggle: () => void; color: string }> = ({ label, value, onToggle, color }) => (
    <button onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 0.9rem', borderRadius: 'var(--radius-md)', border: `1px solid ${value ? color : 'var(--border)'}`, backgroundColor: value ? `color-mix(in srgb, ${color} 12%, transparent)` : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
      <div style={{ width: '32px', height: '18px', borderRadius: '9999px', backgroundColor: value ? color : 'var(--bg)', border: `1px solid ${value ? color : 'var(--border)'}`, position: 'relative', transition: 'all 0.2s' }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: value ? '#fff' : 'var(--text-secondary)', position: 'absolute', top: '2px', left: value ? '16px' : '2px', transition: 'left 0.2s' }} />
      </div>
      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: value ? color : 'var(--text-secondary)' }}>{label}</span>
    </button>
  )

  return (
    <div>
      {/* Welcome Banner */}
      <div className="card-surface" style={{ padding: '2rem', borderRadius: 'var(--radius-xl)', marginBottom: '2rem', backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: '#10B981', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            <Building2 style={{ width: '14px', height: '14px' }} /> COMPANY RECRUITER PORTAL
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>{user?.company_name || user?.full_name}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>Skill-verified ATS pipeline · Early-year mentorship · Proctored integrity scores</p>
          {/* Status Flags */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <ToggleFlag label="Open to Recruit" value={flags.openToRecruit} onToggle={() => setFlags(f => ({ ...f, openToRecruit: !f.openToRecruit }))} color="#10B981" />
            <ToggleFlag label="Open to Mentor" value={flags.openToMentor} onToggle={() => setFlags(f => ({ ...f, openToMentor: !f.openToMentor }))} color="#8B5CF6" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flexShrink: 0 }}>
          <button className="btn-primary" onClick={() => onNavigate('jobs')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <PlusCircle style={{ width: '16px', height: '16px' }} /> Post Drive
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('jobs')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
            <Eye style={{ width: '15px', height: '15px' }} /> View Drives
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        <div className="card-elevated" style={{ gridColumn: '1 / -1', padding: '1.75rem', borderRadius: 'var(--radius-xl)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--primary)', backgroundColor: 'color-mix(in srgb, var(--primary) 4%, var(--surface))' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Talent Pool & Active Applicants</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.4rem' }}>
              <p style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>{stats?.total_students ?? 320}+</p>
              <span style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', fontWeight: 500 }}>/ {candidates.length} active</span>
            </div>
          </div>
          <Users style={{ width: '56px', height: '56px', color: 'var(--primary)', opacity: 0.8 }} />
        </div>
        {[
          { label: 'Active Drives', value: `${jobs.length}`, icon: Briefcase, color: 'var(--info)' },
          { label: 'Shortlisted', value: `${candidates.filter(c => c.stage === 'SHORTLISTED' || c.stage === 'INTERVIEW').length}`, icon: Star, color: 'var(--warning)' },
          { label: 'Offers Extended', value: `${candidates.filter(c => c.stage === 'OFFERED').length}`, icon: CheckCircle2, color: 'var(--success)' },
        ].map(kpi => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{kpi.label}</span>
              <kpi.icon style={{ width: '20px', height: '20px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
        {[{ id: 'ats', label: '🎯 ATS Pipeline (Kanban)', icon: Briefcase }, { id: 'mentorship', label: '🌟 Early-Year Mentorship', icon: UserPlus }, { id: 'analytics', label: '📊 Candidate Analytics', icon: BarChart3 }].map(tab => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id as any)}
            style={{ padding: '0.7rem 1.15rem', borderRadius: '8px 8px 0 0', border: 'none', cursor: 'pointer', fontWeight: activeTab === tab.id ? 700 : 500, fontSize: '0.85rem', color: activeTab === tab.id ? '#10B981' : 'var(--text-secondary)', backgroundColor: activeTab === tab.id ? 'rgba(16,185,129,0.1)' : 'transparent', borderBottom: activeTab === tab.id ? '2px solid #10B981' : '2px solid transparent', transition: 'all 0.15s' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── ATS KANBAN ── */}
      {activeTab === 'ats' && (
        <div style={{ overflowX: 'auto', paddingBottom: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${KANBAN_STAGES.length}, minmax(220px, 1fr))`, gap: '1rem', minWidth: '1100px' }}>
            {KANBAN_STAGES.map(stage => {
              const stageCandidates = candidates.filter(c => c.stage === stage.id).sort((a, b) => b.match - a.match)
              return (
                <div key={stage.id}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(stage.id) }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => { e.preventDefault(); if (dragging) { moveCandidate(dragging, stage.id); setDragging(null); setDragOver(null) } }}
                  style={{ borderRadius: 'var(--radius-lg)', backgroundColor: dragOver === stage.id ? `${stage.color}12` : 'var(--bg)', border: `1px solid ${dragOver === stage.id ? stage.color : 'var(--border)'}`, padding: '1rem', transition: 'all 0.15s', minHeight: '200px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: stage.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stage.label}</span>
                    <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem', borderRadius: '9999px', backgroundColor: `${stage.color}20`, color: stage.color, fontWeight: 700 }}>{stageCandidates.length}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {stageCandidates.map(c => (
                      <div key={c.id} draggable
                        onDragStart={() => setDragging(c.id)}
                        onDragEnd={() => setDragging(null)}
                        style={{ padding: '0.9rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', cursor: 'grab', boxShadow: dragging === c.id ? '0 8px 25px rgba(0,0,0,0.3)' : 'none', opacity: dragging === c.id ? 0.5 : 1, transition: 'all 0.15s' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                          <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: stage.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.68rem', fontWeight: 800, color: '#fff', flexShrink: 0 }}>{c.avatar}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontWeight: 700, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</p>
                            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{c.branch} · CGPA {c.cgpa}</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10B981' }}>{c.match}% match</span>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: integrityColor(c.integrity) }}>🛡️ {c.integrity}% integrity</span>
                        </div>
                        <div style={{ height: '4px', borderRadius: '9999px', backgroundColor: 'var(--bg)', overflow: 'hidden', marginBottom: '0.5rem' }}>
                          <div style={{ height: '100%', width: `${c.integrity}%`, borderRadius: '9999px', backgroundColor: integrityColor(c.integrity) }} />
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                          {c.skills.slice(0, 2).map(s => (
                            <span key={s} style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', borderRadius: '4px', backgroundColor: 'var(--surface-elevated)', color: '#8B5CF6', fontWeight: 600 }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                    {stageCandidates.length === 0 && (
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1.5rem 0', opacity: 0.5 }}>Drop candidates here</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.75rem', textAlign: 'center' }}>💡 Drag & drop candidates between pipeline stages</p>
        </div>
      )}

      {/* ── EARLY-YEAR MENTORSHIP ── */}
      {activeTab === 'mentorship' && (
        <div>
          <div style={{ padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--surface-elevated)', border: '1px solid rgba(139,92,246,0.25)', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <Zap style={{ width: '20px', height: '20px', color: '#8B5CF6', flexShrink: 0, marginTop: '0.1rem' }} />
            <div>
              <p style={{ fontWeight: 700, marginBottom: '0.25rem', fontSize: '0.95rem' }}>Early-Year Mentorship & Micro-gig Track</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Identify high-aptitude 1st & 2nd year students early. Offer mentorships, research micro-gigs, or pre-placement programs before they enter the final placement cycle.</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.1rem' }}>
            {earlyYearStudents.map(c => (
              <div key={c.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'var(--surface-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 800, color: '#fff', flexShrink: 0 }}>{c.avatar}</div>
                  <div>
                    <p style={{ fontWeight: 700 }}>{c.name}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{c.branch} · Year {c.year} · CGPA {c.cgpa}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                  {c.skills.map(s => <span key={s} style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '6px', backgroundColor: 'var(--surface-elevated)', color: '#8B5CF6', fontWeight: 600 }}>{s}</span>)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.78rem', color: integrityColor(c.integrity), fontWeight: 700 }}>🛡️ Integrity {c.integrity}%</span>
                  <span style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 700 }}>⚡ {c.match}% potential fit</span>
                </div>
                <button className="btn-primary" style={{ width: '100%', fontSize: '0.82rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                  <Send style={{ width: '13px', height: '13px' }} /> Invite to Mentorship
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CANDIDATE ANALYTICS ── */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-xl)' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp style={{ width: '17px', height: '17px', color: '#10B981' }} /> Recruitment Funnel
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {KANBAN_STAGES.filter(s => s.id !== 'REJECTED').map(s => {
                const cnt = candidates.filter(c => c.stage === s.id).length
                const pct = Math.round((cnt / candidates.length) * 100)
                return (
                  <div key={s.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{s.label}</span>
                      <span style={{ fontSize: '0.78rem', color: s.color, fontWeight: 700 }}>{cnt} ({pct}%)</span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '9999px', backgroundColor: 'var(--bg)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, borderRadius: '9999px', backgroundColor: s.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-xl)' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck style={{ width: '17px', height: '17px', color: '#06B6D4' }} /> Proctoring Integrity Breakdown
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'High Integrity (≥90%)', count: candidates.filter(c => c.integrity >= 90).length, color: '#10B981' },
                { label: 'Medium (75–89%)', count: candidates.filter(c => c.integrity >= 75 && c.integrity < 90).length, color: '#F59E0B' },
                { label: 'Low (<75%) — Flag', count: candidates.filter(c => c.integrity < 75).length, color: '#EF4444' }
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg)' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{row.label}</span>
                  <span style={{ fontSize: '1rem', fontWeight: 800, color: row.color }}>{row.count}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--surface-elevated)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <p style={{ fontSize: '0.78rem', color: '#EF4444', fontWeight: 600 }}>⚠️ Low integrity candidates are flagged by the telemetry engine for manual code review.</p>
            </div>
          </div>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: 'var(--radius-xl)' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck style={{ width: '17px', height: '17px', color: '#10B981' }} /> Verified Candidate Guarantee
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {[
                { icon: '✅', text: 'All skills proctored & benchmark-verified' },
                { icon: '🔐', text: 'SHA-256 digital NOC clearance chain' },
                { icon: '📊', text: 'CGPA + LeetCode + Codeforces ratings' },
                { icon: '🎯', text: 'AI-powered skill-to-role match score' },
                { icon: '🛡️', text: 'Cheating probability & integrity index' }
              ].map(item => (
                <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.55rem 0.7rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg)' }}>
                  <span>{item.icon}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// 4. ACADEMICIAN DASHBOARD
// ─────────────────────────────────────────────────────────────
interface AcadFlags { research: boolean; guestLecture: boolean; consultancy: boolean }
interface ResearchPeer { id: string; name: string; institution: string; domain: string; papers: number; seeking: string }
interface LectureRequest { id: string; from: string; topic: string; date: string; status: 'PENDING' | 'ACCEPTED' | 'DECLINED' }
interface FDPProgram { id: string; title: string; host: string; duration: string; type: string; deadline: string }
interface Publication { id: string; title: string; journal: string; impact: string; guidelines: string }

const PEERS: ResearchPeer[] = [
  { id: 'p1', name: 'Dr. Rahul Singh', institution: 'IIT Bombay', domain: 'NLP & LLMs', papers: 24, seeking: 'Joint paper on code generation' },
  { id: 'p2', name: 'Prof. Meena Iyer', institution: 'BITS Pilani', domain: 'Computer Vision', papers: 18, seeking: 'PhD supervision co-PI' },
  { id: 'p3', name: 'Dr. Arjun Nair', institution: 'IISc Bangalore', domain: 'Quantum Computing', papers: 31, seeking: 'Patent collaboration' },
  { id: 'p4', name: 'Prof. Sunita Rao', institution: 'NIT Trichy', domain: 'Distributed Systems', papers: 15, seeking: 'FDP co-facilitator' },
]

const LECTURE_REQUESTS: LectureRequest[] = [
  { id: 'l1', from: 'HireArchy — TPO', topic: 'Industry Readiness for Final-Year Students', date: '2026-09-10', status: 'PENDING' },
  { id: 'l2', from: 'VIT Chennai', topic: 'Advances in Transformer Architecture', date: '2026-09-22', status: 'PENDING' },
  { id: 'l3', from: 'Amazon DevRel', topic: 'Cloud-Native System Design Workshop', date: '2026-10-05', status: 'ACCEPTED' },
]

const FDP_LIST: FDPProgram[] = [
  { id: 'f1', title: 'AI for Educators — Pedagogy & Tools', host: 'AICTE-NITTT', duration: '2 weeks', type: 'Online', deadline: 'Sep 15, 2026' },
  { id: 'f2', title: 'Advanced VLSI Design Bootcamp', host: 'IIT Kharagpur', duration: '5 days', type: 'Onsite', deadline: 'Sep 30, 2026' },
  { id: 'f3', title: 'Industry Sabbatical — Microsoft Research', host: 'Microsoft India', duration: '3 months', type: 'Hybrid', deadline: 'Oct 10, 2026' },
]

const PUBLICATIONS: Publication[] = [
  { id: 'pub1', title: 'IEEE Transactions on Neural Networks (TNNLS)', journal: 'IEEE', impact: 'IF: 10.4', guidelines: 'LaTeX template, 8 pages max, double-blind review' },
  { id: 'pub2', title: 'Scopus Q1 — Expert Systems with Applications', journal: 'Elsevier', impact: 'IF: 8.7', guidelines: 'Word/LaTeX, up to 20 pages, single-blind' },
  { id: 'pub3', title: 'Nature Scientific Reports', journal: 'Springer', impact: 'IF: 4.6', guidelines: 'Open-access, LaTeX preferred, no page limit' },
]

const AcademicianDashboard: React.FC<{ onNavigate: (p: string, param?: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<PlacementStats | null>(null)
  const [flags, setFlags] = useState<AcadFlags>({ research: true, guestLecture: false, consultancy: true })
  const [activeTab, setActiveTab] = useState<'research' | 'lectures' | 'fdp' | 'publish'>('research')
  const [lectureReqs, setLectureReqs] = useState<LectureRequest[]>(LECTURE_REQUESTS)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const decideLecture = (id: string, status: 'ACCEPTED' | 'DECLINED') => {
    setLectureReqs(rs => rs.map(r => r.id === id ? { ...r, status } : r))
    showToast(status === 'ACCEPTED' ? '✅ Lecture request accepted!' : '❌ Request declined.')
  }

  useEffect(() => {
    analyticsApi.getPlacementStats().then(setStats).catch(console.error)
  }, [])

  const AcadToggle: React.FC<{ label: string; value: boolean; onToggle: () => void; color: string }> = ({ label, value, onToggle, color }) => (
    <button onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.55rem 0.9rem', borderRadius: '9px', border: `1px solid ${value ? color : 'var(--border)'}`, backgroundColor: value ? `${color}12` : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
      <div style={{ width: '34px', height: '18px', borderRadius: '9999px', backgroundColor: value ? color : 'var(--bg)', border: `1px solid ${value ? color : 'var(--border)'}`, position: 'relative', flexShrink: 0 }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: value ? '#fff' : 'var(--text-secondary)', position: 'absolute', top: '2px', left: value ? '18px' : '2px', transition: 'left 0.2s' }} />
      </div>
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: value ? color : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{label}</span>
    </button>
  )

  return (
    <div>
      {toast && <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 200, padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', fontWeight: 600, fontSize: '0.9rem' }}>{toast}</div>}

      {/* Welcome Banner */}
      <div className="card-surface" style={{ padding: '2rem', borderRadius: 'var(--radius-xl)', marginBottom: '2rem', backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: '#F59E0B', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            <BookOpen style={{ width: '14px', height: '14px' }} /> FACULTY RESEARCH & INNOVATION PORTAL
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.4rem' }}>Prof. {user?.full_name?.split(' ').slice(1).join(' ') || user?.full_name}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>Research matchmaking · Guest lecture exchange · FDP directory · Publishing repository</p>
          {/* Status Flags */}
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <AcadToggle label="Open to Research Collaboration" value={flags.research} onToggle={() => setFlags(f => ({ ...f, research: !f.research }))} color="#8B5CF6" />
            <AcadToggle label="Open for Guest Lectures" value={flags.guestLecture} onToggle={() => setFlags(f => ({ ...f, guestLecture: !f.guestLecture }))} color="#F59E0B" />
            <AcadToggle label="Consultancy" value={flags.consultancy} onToggle={() => setFlags(f => ({ ...f, consultancy: !f.consultancy }))} color="#10B981" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flexShrink: 0 }}>
          <button className="btn-primary" onClick={() => onNavigate('collaborations')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FlaskConical style={{ width: '16px', height: '16px' }} /> Post Collaboration Opening
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('testimonials')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
            <FileText style={{ width: '15px', height: '15px' }} /> Issue LOR / Testimonial
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1.1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Active Collaborations', value: 4, icon: FlaskConical, color: '#F59E0B' },
          { label: 'Student LORs Issued', value: 3, icon: CheckCircle2, color: '#10B981' },
          { label: 'Research Peers Available', value: PEERS.length, icon: Microscope, color: '#8B5CF6' },
          { label: 'Lecture Requests', value: lectureReqs.filter(r => r.status === 'PENDING').length, icon: Mic2, color: '#06B6D4' },
          { label: 'FDP Programs Open', value: FDP_LIST.length, icon: CalendarDays, color: '#EF4444' },
        ].map(kpi => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.25rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{kpi.label}</span>
              <kpi.icon style={{ width: '16px', height: '16px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Direct Action Hub */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem', marginBottom: '2rem' }}>
        <div className="card-surface" style={{ padding: '1.35rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#F59E0B' }}>
              <FlaskConical style={{ width: '18px', height: '18px' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Research & Project Openings</h3>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
              Publish open positions for co-authoring Scopus/IEEE papers, sponsored lab grants, and in-house student internships.
            </p>
          </div>
          <button className="btn-primary" onClick={() => onNavigate('collaborations')} style={{ fontSize: '0.82rem', width: '100%' }}>
            Manage Openings & Applicants →
          </button>
        </div>

        <div className="card-surface" style={{ padding: '1.35rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#8B5CF6' }}>
              <FileText style={{ width: '18px', height: '18px' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Faculty Endorsements & LORs</h3>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
              Issue SHA-256 digitally verified letters of recommendation, project commendations, and verified course testimonials.
            </p>
          </div>
          <button className="btn-secondary" onClick={() => onNavigate('testimonials')} style={{ fontSize: '0.82rem', width: '100%' }}>
            Issue & Verify Testimonials →
          </button>
        </div>

        <div className="card-surface" style={{ padding: '1.35rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#10B981' }}>
              <BarChart3 style={{ width: '18px', height: '18px' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Curriculum-Industry Gap Radar</h3>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
              Map cohort skill matrices against real-time corporate recruiter criteria to identify institutional syllabus gaps.
            </p>
          </div>
          <button className="btn-secondary" onClick={() => onNavigate('analytics')} style={{ fontSize: '0.82rem', width: '100%' }}>
            View Curriculum Radar →
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', overflowX: 'auto' }}>
        {[{ id: 'research', label: '🔬 Research Matchmaker' }, { id: 'lectures', label: '🎤 Guest Lectures' }, { id: 'fdp', label: '📅 FDP & Sabbaticals' }, { id: 'publish', label: '📰 Publishing Repository' }].map(tab => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id as any)}
            style={{ padding: '0.7rem 1.1rem', borderRadius: '8px 8px 0 0', border: 'none', cursor: 'pointer', fontWeight: activeTab === tab.id ? 700 : 500, fontSize: '0.85rem', color: activeTab === tab.id ? '#F59E0B' : 'var(--text-secondary)', backgroundColor: activeTab === tab.id ? 'rgba(245,158,11,0.1)' : 'transparent', borderBottom: activeTab === tab.id ? '2px solid #F59E0B' : '2px solid transparent', transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── RESEARCH MATCHMAKER ── */}
      {activeTab === 'research' && (
        <div>
          <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--surface-elevated)', border: '1px solid rgba(139,92,246,0.2)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Lightbulb style={{ width: '18px', height: '18px', color: '#8B5CF6', flexShrink: 0 }} />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Connect with peers for joint papers, PhD supervision, and patent collaborations. Your profile is {flags.research ? <strong style={{ color: '#8B5CF6' }}>visible to collaborators</strong> : <strong style={{ color: '#EF4444' }}>hidden — toggle ON to appear</strong>}.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.1rem' }}>
            {PEERS.map(peer => (
              <div key={peer.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '13px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'var(--surface-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800, color: '#fff', flexShrink: 0 }}>{peer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                  <div>
                    <p style={{ fontWeight: 700, marginBottom: '0.15rem' }}>{peer.name}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{peer.institution}</p>
                    <p style={{ fontSize: '0.75rem', color: '#8B5CF6', fontWeight: 600 }}>{peer.domain}</p>
                  </div>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--surface-elevated)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: '0.85rem' }}>
                  <p style={{ fontSize: '0.78rem', color: '#F59E0B', fontWeight: 700, marginBottom: '0.15rem' }}>Seeking:</p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{peer.seeking}</p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>📄 {peer.papers} publications</span>
                  <button className="btn-primary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => showToast(`✅ Collaboration request sent to ${peer.name}!`)}>
                    <Send style={{ width: '13px', height: '13px' }} /> Connect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── GUEST LECTURES ── */}
      {activeTab === 'lectures' && (
        <div>
          <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--surface-elevated)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Mic2 style={{ width: '18px', height: '18px', color: '#F59E0B', flexShrink: 0 }} />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Incoming lecture and workshop invitations. Status: Guest Lectures {flags.guestLecture ? <strong style={{ color: '#F59E0B' }}>ON — you're discoverable</strong> : <strong style={{ color: '#EF4444' }}>OFF — toggle to receive requests</strong>}.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {lectureReqs.map(req => {
              const sc = req.status === 'ACCEPTED' ? '#10B981' : req.status === 'DECLINED' ? '#EF4444' : '#F59E0B'
              return (
                <div key={req.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '13px', border: `1px solid ${sc}25`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: `${sc}15`, color: sc, fontWeight: 700 }}>{req.status}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{req.date}</span>
                    </div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem' }}>{req.topic}</h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>From: {req.from}</p>
                  </div>
                  {req.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-primary" onClick={() => decideLecture(req.id, 'ACCEPTED')} style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <CheckCircle2 style={{ width: '13px', height: '13px' }} /> Accept
                      </button>
                      <button onClick={() => decideLecture(req.id, 'DECLINED')} style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', backgroundColor: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <AlertTriangle style={{ width: '13px', height: '13px' }} /> Decline
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── FDP & SABBATICALS ── */}
      {activeTab === 'fdp' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.1rem' }}>
          {FDP_LIST.map(fdp => (
            <div key={fdp.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '13px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: '#06B6D4', fontWeight: 700 }}>{fdp.type}</span>
                <span style={{ fontSize: '0.75rem', color: '#EF4444', fontWeight: 600 }}>⏰ {fdp.deadline}</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.3rem' }}>{fdp.title}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Hosted by: <strong>{fdp.host}</strong></p>
              <p style={{ fontSize: '0.8rem', color: '#06B6D4', fontWeight: 600, marginBottom: '0.85rem' }}>⏱️ {fdp.duration}</p>
              <button className="btn-secondary" style={{ width: '100%', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }} onClick={() => showToast(`📩 Application submitted for: ${fdp.title}`)}>
                <Send style={{ width: '13px', height: '13px' }} /> Apply / Register
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── PUBLISHING REPOSITORY ── */}
      {activeTab === 'publish' && (
        <div>
          <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--surface-elevated)', border: '1px solid rgba(16,185,129,0.2)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ScrollText style={{ width: '18px', height: '18px', color: '#10B981', flexShrink: 0 }} />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Submission guidelines, LaTeX templates, and Scopus/IEEE publishing rules for top-tier journals and conferences.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {PUBLICATIONS.map(pub => (
              <div key={pub.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '13px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: 'var(--surface-elevated)', color: '#10B981', fontWeight: 700 }}>{pub.journal}</span>
                    <span style={{ fontSize: '0.78rem', color: '#F59E0B', fontWeight: 600 }}>{pub.impact}</span>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.3rem' }}>{pub.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{pub.guidelines}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <button className="btn-secondary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => showToast('📥 LaTeX template downloaded!')}>
                    <FileText style={{ width: '13px', height: '13px' }} /> Template
                  </button>
                  <button className="btn-primary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => showToast('🔗 Opening submission portal…')}>
                    <ExternalLink style={{ width: '13px', height: '13px' }} /> Submit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MAIN DASHBOARD ROUTER
// ─────────────────────────────────────────────────────────────
const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuthStore()
  const role = user?.role

  if (role === 'STUDENT') return <StudentDashboard onNavigate={onNavigate} />
  if (role === 'TPO') return <TPODashboard onNavigate={onNavigate} />
  if (role === 'COMPANY') return <CompanyDashboard onNavigate={onNavigate} />
  if (role === 'ACADEMICIAN') return <AcademicianDashboard onNavigate={onNavigate} />

  return (
    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
      <p>Unknown role. Please log in again.</p>
    </div>
  )
}

export default DashboardPage
