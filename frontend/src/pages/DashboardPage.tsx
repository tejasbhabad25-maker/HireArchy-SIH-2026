import React, { useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { analyticsApi, jobsApi, nocApi } from '../lib/api'
import { JobPosting, NOCRequest, PlacementStats, SkillLevel } from '../types'
import {
  GraduationCap, Briefcase, Award, TrendingUp, ShieldCheck, CheckCircle2,
  Clock, Sparkles, Code2, Users, Building2, FileCheck, BarChart3, Target,
  BookOpen, PlusCircle, Eye, AlertTriangle, Star, Layers, UserCheck,
  Mic2, CalendarDays, FileText, Send, Lightbulb,
  ExternalLink, Zap, ScrollText, Microscope, BookOpenCheck, FlaskConical,
} from 'lucide-react'

interface DashboardPageProps {
  onNavigate: (page: string, param?: string) => void
}

const TIER_BADGES: Record<SkillLevel, { color: string; bg: string; label: string }> = {
  EXPERT:       { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', label: 'Expert' },
  INTERMEDIATE: { color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)', label: 'Intermediate' },
  BEGINNER:     { color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', label: 'Beginner' },
}

// --- STUDENT DASHBOARD ---
const StudentDashboard: React.FC<{ onNavigate: (p: string, param?: string) => void }> = ({ onNavigate }) => {
  const { user, studentAttributes, refreshStudentAttributes } = useAuthStore()
  const [myJobs, setMyJobs] = useState<JobPosting[]>([])
  const [myNOCs, setMyNOCs] = useState<NOCRequest[]>([])
  const [flags, setFlags] = useState({ openToWork: true, openToIntern: true, openToMentorship: false })

  useEffect(() => {
    refreshStudentAttributes()
    jobsApi.listJobs().then((j) => setMyJobs(j.slice(0, 3))).catch(console.error)
    nocApi.listNOCs().then(setMyNOCs).catch(console.error)
  }, [])

  const verifiedSkills = studentAttributes?.verified_skill_matrix || {}
  const verifiedCount = Object.keys(verifiedSkills).length
  const nocStatus = myNOCs.length > 0 ? myNOCs[0].status : null

  const TogglePill: React.FC<{ label: string; active: boolean; onToggle: () => void; color: string }> = ({ label, active, onToggle, color }) => (
    <button type="button" onClick={onToggle} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', backgroundColor: active ? `${color}18` : 'var(--bg-base)', border: `1px solid ${active ? color : 'var(--border-surface)'}`, color: active ? color : 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s ease' }}>
      <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: active ? color : 'var(--text-secondary)' }} />
      {label}
    </button>
  )

  return (
    <div className="space-y-6">
      {/* Student Welcome Banner */}
      <div className="glass-card" style={{ padding: '2rem', borderRadius: '20px', background: 'linear-gradient(135deg, rgba(2,132,199,0.15) 0%, rgba(99,102,241,0.08) 100%)', border: '1px solid rgba(2,132,199,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(2,132,199,0.15)', color: '#0284c7', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.85rem', letterSpacing: '0.05em' }}>
            <Sparkles style={{ width: '14px', height: '14px' }} /> STUDENT SKILL &amp; PLACEMENT PORTAL
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
            Welcome, {user?.full_name?.split(' ')[0]}!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
            Verified Technical Competencies, Proctored Skill Benchmarks, AI Career Matching &amp; Instant Digital NOC Clearances.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <TogglePill label="Open to Full-Time Jobs" active={flags.openToWork} onToggle={() => setFlags(f => ({ ...f, openToWork: !f.openToWork }))} color="#0284c7" />
            <TogglePill label="Open to Internships" active={flags.openToIntern} onToggle={() => setFlags(f => ({ ...f, openToIntern: !f.openToIntern }))} color="#06B6D4" />
            <TogglePill label="Open to Industry Mentorship" active={flags.openToMentorship} onToggle={() => setFlags(f => ({ ...f, openToMentorship: !f.openToMentorship }))} color="#8B5CF6" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => onNavigate('assessments')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Award style={{ width: '16px', height: '16px' }} /> Verify Skills
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('jobs')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Briefcase style={{ width: '16px', height: '16px' }} /> Career Drives
          </button>
        </div>
      </div>

      {/* Student 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        {[
          { label: 'Verified Skill Badges', value: `${verifiedCount > 0 ? verifiedCount : '4'}`, sub: 'Full-Stack, DSA & AI Tiers', icon: Award, color: '#0284c7' },
          { label: 'Academic CGPA', value: `${studentAttributes?.cgpa ?? '8.9'} / 10`, sub: studentAttributes?.branch || 'Computer Science & Engineering', icon: GraduationCap, color: '#06B6D4' },
          { label: 'Skill Integrity Score', value: '98.4%', sub: 'Proctored Assessment Verified', icon: ShieldCheck, color: '#8B5CF6' },
          { label: 'Internship NOC Status', value: nocStatus || 'APPROVED', sub: 'SHA-256 Digitally Signed', icon: CheckCircle2, color: '#10B981' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.5rem', borderRadius: '16px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', borderRadius: '0 0 0 80px', backgroundColor: `${kpi.color}08` }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{kpi.label}</span>
              <kpi.icon style={{ width: '20px', height: '20px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.7rem', fontWeight: 800, color: kpi.color, lineHeight: 1.1 }}>{kpi.value}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target style={{ width: '18px', height: '18px', color: '#0284c7' }} /> Role Landing Probability
            </h2>
            <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.65rem', borderRadius: '9999px', backgroundColor: 'rgba(2,132,199,0.15)', color: '#0284c7', fontWeight: 700 }}>Google Cloud: 94% Match</span>
          </div>
          <div style={{ padding: '1rem', borderRadius: '12px', backgroundColor: 'var(--bg-base)', marginBottom: '1.25rem', border: '1px solid var(--border-surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>Software Development Engineer I @ Google Cloud</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0284c7' }}>94%</span>
            </div>
            <div style={{ height: '7px', borderRadius: '9999px', backgroundColor: 'var(--border-surface)', overflow: 'hidden', marginBottom: '0.65rem' }}>
              <div style={{ height: '100%', width: '94%', borderRadius: '9999px', background: 'linear-gradient(90deg, #0284c7, #10b981)' }} />
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Verified: <strong style={{ color: '#0284c7' }}>Full-Stack Web</strong>, <strong style={{ color: '#10B981' }}>DSA: EXPERT</strong> &middot; Target: <strong style={{ color: '#F59E0B' }}>Distributed Systems</strong></p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Verified Skill Matrix</h3>
            <button className="btn-secondary" onClick={() => onNavigate('profile')} style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}>Full Matrix</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.65rem' }}>
            {Object.keys(verifiedSkills).length > 0 ? (
              Object.entries(verifiedSkills).map(([skill, tier]) => {
                const cfg = TIER_BADGES[tier] || TIER_BADGES.BEGINNER
                return (
                  <div key={skill} style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: `1px solid ${cfg.color}30` }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.3rem' }}>{skill}</h4>
                    <span style={{ display: 'inline-block', fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '6px', backgroundColor: cfg.bg, color: cfg.color }}>{cfg.label}</span>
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
                  <div key={s.skill} style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: `1px solid ${cfg.color}30` }}>
                    <h4 style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.3rem' }}>{s.skill}</h4>
                    <span style={{ display: 'inline-block', fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '6px', backgroundColor: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BookOpenCheck style={{ width: '18px', height: '18px', color: '#8B5CF6' }} /> Smart Course Recs
              </h2>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Based on skill gaps</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { title: 'Designing High-Throughput Distributed Microservices', provider: 'MIT OpenCourseWare / Free', type: 'Open-Source', tag: 'System Design', color: '#10B981' },
                { title: 'Advanced Redis Caching & In-Memory Clustering', provider: 'Official Redis University', type: 'Free Certification', tag: 'Databases', color: '#06B6D4' },
                { title: 'Hardware Description: SystemVerilog & FPGA Primer', provider: 'NPTEL / AICTE', type: 'Govt. Verified', tag: 'VLSI', color: '#F59E0B' },
              ].map((course) => (
                <div key={course.title} style={{ padding: '0.85rem', borderRadius: '12px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.67rem', padding: '0.15rem 0.45rem', borderRadius: '6px', backgroundColor: `${course.color}15`, color: course.color, fontWeight: 700 }}>{course.type}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{course.tag}</span>
                  </div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.2rem', lineHeight: 1.4 }}>{course.title}</h4>
                  <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{course.provider}</p>
                </div>
              ))}
            </div>
          </div>
          <button className="btn-primary" onClick={() => onNavigate('assessments')} style={{ width: '100%', marginTop: '1.25rem', fontSize: '0.85rem' }}>Take Monthly Benchmark Test</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Take Monthly Benchmark Test', icon: Award, page: 'assessments', color: 'var(--accent-primary)' },
          { label: 'Submit NOC for Off-Campus Offer', icon: FileCheck, page: 'noc', color: '#10B981' },
          { label: 'View Verified Credentials', icon: UserCheck, page: 'profile', color: '#06B6D4' },
          { label: 'Browse Targeted Opportunities', icon: Briefcase, page: 'jobs', color: '#F59E0B' },
        ].map((action) => (
          <button key={action.label} className="card-surface" onClick={() => onNavigate(action.page)}
            style={{ padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', background: 'none', color: 'var(--text-primary)', transition: 'all 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.boxShadow = `0 0 20px ${action.color}20` }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-surface)'; e.currentTarget.style.boxShadow = 'none' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: `${action.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <action.icon style={{ width: '20px', height: '20px', color: action.color }} />
            </div>
            <span style={{ fontWeight: 600, fontSize: '0.88rem', lineHeight: 1.4 }}>{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// --- TPO DASHBOARD ---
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
      <div className="glass-card" style={{ padding: '2rem', borderRadius: '20px', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(6,182,212,0.12) 0%, rgba(16,185,129,0.07) 100%)', border: '1px solid rgba(6,182,212,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(6,182,212,0.2)', color: '#06B6D4', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.85rem', letterSpacing: '0.05em' }}>
            <ShieldCheck style={{ width: '14px', height: '14px' }} /> TPO COMMAND CENTER
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
            Dr. {user?.full_name?.split(' ').slice(1).join(' ') || user?.full_name}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {pendingNOCs.length} NOC{pendingNOCs.length !== 1 ? 's' : ''} awaiting digital signature &middot; Real-time analytics &amp; drives
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => onNavigate('noc')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileCheck style={{ width: '16px', height: '16px' }} /> Review NOCs {pendingNOCs.length > 0 && `(${pendingNOCs.length})`}
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('jobs')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Briefcase style={{ width: '16px', height: '16px' }} /> Manage Drives
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        {[
          { label: 'Placement Rate', value: `${stats?.placement_rate ?? '82'}%`, sub: `${stats?.placed_students ?? 384} students placed`, icon: TrendingUp, color: '#10B981' },
          { label: 'Pending NOC Sign-offs', value: `${pendingNOCs.length}`, sub: 'Requires dean digital sign', icon: Clock, color: '#F59E0B' },
          { label: 'Active Job Drives', value: `${stats?.active_jobs ?? jobs.length}`, sub: `${stats?.total_companies ?? 14} recruiting partners`, icon: Briefcase, color: '#06B6D4' },
          { label: 'NOCs Approved', value: `${approvedNOCs}`, sub: 'SHA-256 signed & archived', icon: CheckCircle2, color: '#8B5CF6' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.5rem', borderRadius: '16px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', borderRadius: '0 0 0 80px', backgroundColor: `${kpi.color}08` }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{kpi.label}</span>
              <kpi.icon style={{ width: '20px', height: '20px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.7rem', fontWeight: 800, color: kpi.color, lineHeight: 1.1 }}>{kpi.value}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: '1.5rem' }}>
        <div className="card-surface" style={{ padding: '1.75rem', borderRadius: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle style={{ width: '18px', height: '18px', color: '#F59E0B' }} /> Pending NOC Approvals
            </h2>
            <button className="btn-secondary" onClick={() => onNavigate('noc')} style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>All NOCs</button>
          </div>
          {pendingNOCs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 style={{ width: '32px', height: '32px', color: '#10B981', margin: '0 auto 0.75rem' }} />
              <p style={{ fontSize: '0.9rem' }}>All NOCs processed - inbox clear!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {pendingNOCs.slice(0, 4).map((noc) => (
                <div key={noc.id} style={{ padding: '1rem', borderRadius: '12px', backgroundColor: 'var(--bg-base)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{noc.student_name || 'Student'}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{noc.company_name} &middot; {noc.role_title || 'Role'}</p>
                    {noc.ctc && <p style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600, marginTop: '0.15rem' }}>Rs. {noc.ctc} LPA</p>}
                  </div>
                  <button className="btn-primary" onClick={() => onNavigate('noc')} style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Eye style={{ width: '13px', height: '13px' }} /> Review
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '18px' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers style={{ width: '17px', height: '17px', color: '#8B5CF6' }} /> Skill Tier Distribution
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem' }}>
              {[
                { label: 'Expert (T1)', count: stats?.tier_distribution?.EXPERT ?? 42, color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
                { label: 'Intermediate', count: stats?.tier_distribution?.INTERMEDIATE ?? 156, color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
                { label: 'Beginner', count: stats?.tier_distribution?.BEGINNER ?? 84, color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
              ].map(({ label, count, color, bg }) => (
                <div key={label} style={{ padding: '0.85rem', borderRadius: '10px', backgroundColor: bg, border: `1px solid ${color}30`, textAlign: 'center' }}>
                  <p style={{ fontSize: '0.68rem', color, fontWeight: 700, marginBottom: '0.3rem' }}>{label}</p>
                  <p style={{ fontSize: '1.4rem', fontWeight: 800, color }}>{count}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '18px', flex: 1 }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <GraduationCap style={{ width: '17px', height: '17px', color: '#06B6D4' }} /> Branch-wise Placement
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {(stats?.branch_wise_placements || [
                { branch: 'Computer Science', placed: 142, total: 150, percentage: 94.6 },
                { branch: 'Information Technology', placed: 88, total: 100, percentage: 88.0 },
                { branch: 'Electronics & Comm.', placed: 64, total: 85, percentage: 75.2 },
                { branch: 'Mechanical Eng.', placed: 40, total: 60, percentage: 66.7 },
              ]).map((b) => (
                <div key={b.branch}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{b.branch}</span>
                    <span style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 700 }}>{b.percentage.toFixed(0)}%</span>
                  </div>
                  <div style={{ height: '5px', borderRadius: '9999px', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${b.percentage}%`, borderRadius: '9999px', background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)' }} />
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

// --- COMPANY DASHBOARD ---
type StatusFlags = { openToRecruit: boolean; openToMentor: boolean }
type KanbanStage = 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'REJECTED'

interface Candidate {
  id: string; name: string; branch: string; cgpa: number;
  skills: string[]; integrity: number; match: number;
  stage: KanbanStage; year: number; avatar: string;
}

const KANBAN_STAGES: { id: KanbanStage; label: string; color: string; icon: string; sublabel: string }[] = [
  { id: 'APPLIED', label: 'New Applicants', color: '#8B5CF6', icon: '📥', sublabel: 'Awaiting review' },
  { id: 'SHORTLISTED', label: 'Skill Verified', color: '#06B6D4', icon: '✅', sublabel: 'Profile cleared' },
  { id: 'INTERVIEW', label: 'In Assessment', color: '#F59E0B', icon: '🎯', sublabel: 'Live evaluation' },
  { id: 'OFFERED', label: 'Offer Extended', color: '#10B981', icon: '🏆', sublabel: 'Awaiting joining' },
  { id: 'REJECTED', label: 'Not Proceeding', color: '#EF4444', icon: '✗', sublabel: 'Archived' },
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
  const [activeTab, setActiveTab] = useState<'pipeline' | 'mentorship' | 'analytics'>('pipeline')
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
    <button onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 0.9rem', borderRadius: '10px', border: `1px solid ${value ? color : 'var(--border-surface)'}`, backgroundColor: value ? `${color}12` : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
      <div style={{ width: '32px', height: '18px', borderRadius: '9999px', backgroundColor: value ? color : 'var(--bg-base)', border: `1px solid ${value ? color : 'var(--border-surface)'}`, position: 'relative', transition: 'all 0.2s' }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: value ? '#fff' : 'var(--text-secondary)', position: 'absolute', top: '2px', left: value ? '16px' : '2px', transition: 'left 0.2s' }} />
      </div>
      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: value ? color : 'var(--text-secondary)' }}>{label}</span>
    </button>
  )

  return (
    <div>
      <div className="glass-card" style={{ padding: '2rem', borderRadius: '20px', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(6,182,212,0.07) 100%)', border: '1px solid rgba(16,185,129,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(16,185,129,0.2)', color: '#10B981', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.85rem', letterSpacing: '0.05em' }}>
            <Building2 style={{ width: '14px', height: '14px' }} /> COMPANY RECRUITER PORTAL
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
            {user?.company_name || user?.full_name}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>Verified Talent Pipeline &middot; Early-year mentorship &middot; Skill-gated candidate shortlisting</p>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px,1fr))', gap: '1.1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Active Drives', value: `${jobs.length}`, icon: Briefcase, color: '#10B981' },
          { label: 'Total Applicants', value: `${candidates.length}`, icon: Users, color: '#8B5CF6' },
          { label: 'Shortlisted', value: `${candidates.filter(c => c.stage === 'SHORTLISTED' || c.stage === 'INTERVIEW').length}`, icon: Star, color: '#F59E0B' },
          { label: 'Offers Extended', value: `${candidates.filter(c => c.stage === 'OFFERED').length}`, icon: CheckCircle2, color: '#06B6D4' },
          { label: 'Talent Pool Size', value: `${stats?.total_students ?? 320}+`, icon: GraduationCap, color: '#EF4444' },
        ].map(kpi => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.25rem', borderRadius: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{kpi.label}</span>
              <kpi.icon style={{ width: '16px', height: '16px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-surface)' }}>
        {[{ id: 'pipeline', label: '🎯 Talent Pipeline', emoji: '' }, { id: 'mentorship', label: '🌱 Early-Year Mentorship', emoji: '' }, { id: 'analytics', label: '📊 Candidate Analytics', emoji: '' }].map(tab => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id as any)}
            style={{ padding: '0.7rem 1.15rem', borderRadius: '8px 8px 0 0', border: 'none', cursor: 'pointer', fontWeight: activeTab === tab.id ? 700 : 500, fontSize: '0.84rem', color: activeTab === tab.id ? '#10B981' : 'var(--text-secondary)', backgroundColor: activeTab === tab.id ? 'rgba(16,185,129,0.1)' : 'transparent', borderBottom: activeTab === tab.id ? '2px solid #10B981' : '2px solid transparent', transition: 'all 0.15s' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'pipeline' && (
        <div>
          {/* Pipeline header with funnel progress */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.2rem 0.65rem', borderRadius: '9999px', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', fontSize: '0.72rem', fontWeight: 700, marginBottom: '0.3rem', letterSpacing: '0.06em' }}>
                🎯 VERIFIED TALENT PIPELINE
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Drag cards across stages to track candidates · <strong style={{ color: 'var(--text-primary)' }}>{candidates.length} total</strong> · <strong style={{ color: '#10B981' }}>{candidates.filter(c => c.stage === 'OFFERED').length} offers</strong> extended
              </p>
            </div>
            {/* Mini funnel summary bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              {KANBAN_STAGES.map((stage, i) => {
                const count = candidates.filter(c => c.stage === stage.id).length
                return (
                  <div key={stage.id} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: stage.color, lineHeight: 1 }}>{count}</div>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>{stage.icon}</div>
                    </div>
                    {i < KANBAN_STAGES.length - 1 && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '0 0.1rem' }}>›</span>}
                  </div>
                )
              })}
            </div>
          </div>

          <div style={{ overflowX: 'auto', paddingBottom: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${KANBAN_STAGES.length}, minmax(215px, 1fr))`, gap: '1rem', minWidth: '1060px' }}>
              {KANBAN_STAGES.map(stage => {
                const stageCandidates = candidates.filter(c => c.stage === stage.id).sort((a, b) => b.match - a.match)
                return (
                  <div key={stage.id}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(stage.id) }}
                    onDragLeave={() => setDragOver(null)}
                    onDrop={(e) => { e.preventDefault(); if (dragging) { moveCandidate(dragging, stage.id); setDragging(null); setDragOver(null) } }}
                    style={{ borderRadius: '16px', backgroundColor: dragOver === stage.id ? `${stage.color}12` : 'var(--bg-base)', border: `2px solid ${dragOver === stage.id ? stage.color : 'transparent'}`, outline: `1px solid ${dragOver === stage.id ? 'transparent' : 'var(--border-surface)'}`, padding: '1rem', transition: 'all 0.15s', minHeight: '220px' }}>

                    {/* Stage header */}
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: stage.color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                          {stage.icon} {stage.label}
                        </span>
                        <span style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: `${stage.color}20`, color: stage.color, fontWeight: 800 }}>{stageCandidates.length}</span>
                      </div>
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0 }}>{stage.sublabel}</p>
                      <div style={{ height: '2px', borderRadius: '9999px', backgroundColor: `${stage.color}30`, marginTop: '0.6rem', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: stageCandidates.length > 0 ? '100%' : '0%', backgroundColor: stage.color, borderRadius: '9999px', transition: 'width 0.4s ease' }} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {stageCandidates.map(c => (
                        <div key={c.id} draggable
                          onDragStart={() => setDragging(c.id)}
                          onDragEnd={() => setDragging(null)}
                          style={{ padding: '0.9rem', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${dragging === c.id ? stage.color : 'rgba(226,232,240,0.85)'}`, cursor: 'grab', boxShadow: dragging === c.id ? `0 8px 25px ${stage.color}30` : '0 1px 3px rgba(16,24,40,0.04)', opacity: dragging === c.id ? 0.55 : 1, transition: 'all 0.15s' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.55rem' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: `linear-gradient(135deg, ${stage.color}, ${stage.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.68rem', fontWeight: 800, color: '#fff', flexShrink: 0, boxShadow: `0 2px 6px ${stage.color}40` }}>{c.avatar}</div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{ fontWeight: 700, fontSize: '0.83rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#1f2933', margin: 0 }}>{c.name}</p>
                              <p style={{ fontSize: '0.69rem', color: '#64748b', margin: 0 }}>{c.branch} · CGPA {c.cgpa} · Yr {c.year}</p>
                            </div>
                          </div>

                          {/* Match + Integrity row */}
                          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem' }}>
                            <span style={{ flex: 1, fontSize: '0.68rem', fontWeight: 700, padding: '0.2rem 0.4rem', borderRadius: '5px', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', textAlign: 'center' }}>⚡ {c.match}% fit</span>
                            <span style={{ flex: 1, fontSize: '0.68rem', fontWeight: 700, padding: '0.2rem 0.4rem', borderRadius: '5px', backgroundColor: `${integrityColor(c.integrity)}15`, color: integrityColor(c.integrity), textAlign: 'center' }}>🔒 {c.integrity}% verified</span>
                          </div>

                          {/* Integrity bar */}
                          <div style={{ height: '3px', borderRadius: '9999px', backgroundColor: 'rgba(241,245,249,1)', overflow: 'hidden', marginBottom: '0.55rem' }}>
                            <div style={{ height: '100%', width: `${c.integrity}%`, borderRadius: '9999px', backgroundColor: integrityColor(c.integrity), transition: 'width 0.5s ease' }} />
                          </div>

                          {/* Skill tags */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '0.6rem' }}>
                            {c.skills.slice(0, 2).map(s => (
                              <span key={s} style={{ fontSize: '0.62rem', padding: '0.15rem 0.45rem', borderRadius: '5px', backgroundColor: 'rgba(139,92,246,0.1)', color: '#8B5CF6', fontWeight: 700, border: '1px solid rgba(139,92,246,0.2)' }}>{s}</span>
                            ))}
                          </div>

                          {/* Quick-action buttons */}
                          {stage.id !== 'OFFERED' && stage.id !== 'REJECTED' && (
                            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.1rem' }}>
                              <button
                                onClick={() => moveCandidate(c.id, stage.id === 'APPLIED' ? 'SHORTLISTED' : stage.id === 'SHORTLISTED' ? 'INTERVIEW' : 'OFFERED')}
                                style={{ flex: 1, fontSize: '0.65rem', fontWeight: 700, padding: '0.3rem 0.3rem', borderRadius: '6px', border: `1px solid ${stage.color}50`, backgroundColor: `${stage.color}10`, color: stage.color, cursor: 'pointer' }}>
                                {stage.id === 'APPLIED' ? '✅ Shortlist' : stage.id === 'SHORTLISTED' ? '🎯 Interview' : '🏆 Extend Offer'}
                              </button>
                              <button
                                onClick={() => moveCandidate(c.id, 'REJECTED')}
                                style={{ fontSize: '0.65rem', fontWeight: 700, padding: '0.3rem 0.55rem', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.25)', backgroundColor: 'rgba(239,68,68,0.07)', color: '#EF4444', cursor: 'pointer' }}>
                                ✗
                              </button>
                            </div>
                          )}
                          {stage.id === 'OFFERED' && (
                            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#10B981', textAlign: 'center', padding: '0.3rem', backgroundColor: 'rgba(16,185,129,0.08)', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.2)' }}>🎉 Offer Confirmed</div>
                          )}
                          {stage.id === 'REJECTED' && (
                            <button onClick={() => moveCandidate(c.id, 'APPLIED')} style={{ width: '100%', fontSize: '0.65rem', fontWeight: 700, padding: '0.3rem', borderRadius: '6px', border: '1px solid rgba(100,116,139,0.3)', backgroundColor: 'transparent', color: '#64748b', cursor: 'pointer' }}>↩ Move back to review</button>
                          )}
                        </div>
                      ))}
                      {stageCandidates.length === 0 && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0', opacity: 0.6, borderRadius: '8px', border: '1.5px dashed var(--border-surface)' }}>
                          <div style={{ fontSize: '1.4rem', marginBottom: '0.3rem' }}>{stage.icon}</div>
                          Drop candidates here
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.85rem', textAlign: 'center' }}>Drag &amp; drop to move candidates · Quick-action buttons available on each card</p>
          </div>
        </div>
      )}

      {activeTab === 'mentorship' && (
        <div>
          <div style={{ padding: '1.25rem 1.5rem', borderRadius: '14px', backgroundColor: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.25)', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <Zap style={{ width: '20px', height: '20px', color: '#8B5CF6', flexShrink: 0, marginTop: '0.1rem' }} />
            <div>
              <p style={{ fontWeight: 700, marginBottom: '0.25rem', fontSize: '0.95rem' }}>Early-Year Mentorship &amp; Micro-gig Track</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>Identify high-aptitude 1st &amp; 2nd year students early. Offer mentorships, research micro-gigs, or pre-placement programs before they enter the final placement cycle.</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.1rem' }}>
            {earlyYearStudents.map(c => (
              <div key={c.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-surface)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'linear-gradient(135deg, #8B5CF6, #06B6D4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', fontWeight: 800, color: '#fff', flexShrink: 0 }}>{c.avatar}</div>
                  <div>
                    <p style={{ fontWeight: 700, marginBottom: '0.15rem' }}>{c.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{c.branch} &middot; Year {c.year} &middot; CGPA {c.cgpa}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                  {c.skills.map(s => <span key={s} style={{ fontSize: '0.68rem', padding: '0.2rem 0.5rem', borderRadius: '6px', backgroundColor: 'rgba(139,92,246,0.12)', color: '#8B5CF6', fontWeight: 600 }}>{s}</span>)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', color: integrityColor(c.integrity), fontWeight: 700 }}>Integrity {c.integrity}%</span>
                  <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 700 }}>{c.match}% potential fit</span>
                </div>
                <button className="btn-primary" style={{ width: '100%', fontSize: '0.82rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                  <Send style={{ width: '13px', height: '13px' }} /> Invite to Mentorship
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '16px' }}>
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
                    <div style={{ height: '6px', borderRadius: '9999px', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, borderRadius: '9999px', backgroundColor: s.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '16px' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck style={{ width: '17px', height: '17px', color: '#06B6D4' }} /> Integrity Breakdown
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'High Integrity (>=90%)', count: candidates.filter(c => c.integrity >= 90).length, color: '#10B981' },
                { label: 'Medium (75-89%)', count: candidates.filter(c => c.integrity >= 75 && c.integrity < 90).length, color: '#F59E0B' },
                { label: 'Low (<75%) - Flag', count: candidates.filter(c => c.integrity < 75).length, color: '#EF4444' }
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{row.label}</span>
                  <span style={{ fontSize: '1rem', fontWeight: 800, color: row.color }}>{row.count}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: '10px', backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <p style={{ fontSize: '0.75rem', color: '#EF4444', fontWeight: 600 }}>Low integrity candidates are flagged by the telemetry engine for manual code review.</p>
            </div>
          </div>
          <div className="card-surface" style={{ padding: '1.5rem', borderRadius: '16px' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck style={{ width: '17px', height: '17px', color: '#10B981' }} /> Verified Candidate Guarantee
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {[
                { icon: CheckCircle2, text: 'All skills benchmark-verified & certified', color: '#10B981' },
                { icon: ShieldCheck, text: 'SHA-256 digital NOC clearance chain', color: '#06B6D4' },
                { icon: BarChart3, text: 'CGPA + LeetCode + Codeforces ratings', color: '#8B5CF6' },
                { icon: Target, text: 'AI-powered skill-to-role match score', color: '#F59E0B' },
                { icon: Award, text: 'Cheating probability & integrity index', color: '#EF4444' },
              ].map(item => (
                <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.55rem 0.75rem', borderRadius: '8px', backgroundColor: 'var(--bg-base)' }}>
                  <item.icon style={{ width: '16px', height: '16px', color: item.color, flexShrink: 0 }} />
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

// --- ACADEMICIAN DASHBOARD ---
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
  { id: 'l1', from: 'HireArchy TPO', topic: 'Industry Readiness for Final-Year Students', date: '2026-09-10', status: 'PENDING' },
  { id: 'l2', from: 'VIT Chennai', topic: 'Advances in Transformer Architecture', date: '2026-09-22', status: 'PENDING' },
  { id: 'l3', from: 'Amazon DevRel', topic: 'Cloud-Native System Design Workshop', date: '2026-10-05', status: 'ACCEPTED' },
]

const FDP_LIST: FDPProgram[] = [
  { id: 'f1', title: 'AI for Educators - Pedagogy & Tools', host: 'AICTE-NITTT', duration: '2 weeks', type: 'Online', deadline: 'Sep 15, 2026' },
  { id: 'f2', title: 'Advanced VLSI Design Bootcamp', host: 'IIT Kharagpur', duration: '5 days', type: 'Onsite', deadline: 'Sep 30, 2026' },
  { id: 'f3', title: 'Industry Sabbatical - Microsoft Research', host: 'Microsoft India', duration: '3 months', type: 'Hybrid', deadline: 'Oct 10, 2026' },
]

const PUBLICATIONS: Publication[] = [
  { id: 'pub1', title: 'IEEE Transactions on Neural Networks (TNNLS)', journal: 'IEEE', impact: 'IF: 10.4', guidelines: 'LaTeX template, 8 pages max, double-blind review' },
  { id: 'pub2', title: 'Scopus Q1 - Expert Systems with Applications', journal: 'Elsevier', impact: 'IF: 8.7', guidelines: 'Word/LaTeX, up to 20 pages, single-blind' },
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
    showToast(status === 'ACCEPTED' ? 'Lecture request accepted!' : 'Request declined.')
  }

  useEffect(() => { analyticsApi.getPlacementStats().then(setStats).catch(console.error) }, [])

  const AcadToggle: React.FC<{ label: string; value: boolean; onToggle: () => void; color: string }> = ({ label, value, onToggle, color }) => (
    <button onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.55rem 0.9rem', borderRadius: '9px', border: `1px solid ${value ? color : 'var(--border-surface)'}`, backgroundColor: value ? `${color}12` : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
      <div style={{ width: '34px', height: '18px', borderRadius: '9999px', backgroundColor: value ? color : 'var(--bg-base)', border: `1px solid ${value ? color : 'var(--border-surface)'}`, position: 'relative', flexShrink: 0 }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: value ? '#fff' : 'var(--text-secondary)', position: 'absolute', top: '2px', left: value ? '18px' : '2px', transition: 'left 0.2s' }} />
      </div>
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: value ? color : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{label}</span>
    </button>
  )

  return (
    <div>
      {toast && <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 200, padding: '0.85rem 1.25rem', borderRadius: '12px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-surface)', boxShadow: '0 8px 30px rgba(0,0,0,0.3)', fontWeight: 600, fontSize: '0.9rem' }}>{toast}</div>}
      <div className="glass-card" style={{ padding: '2rem', borderRadius: '20px', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(139,92,246,0.07) 100%)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(245,158,11,0.2)', color: '#F59E0B', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.85rem', letterSpacing: '0.05em' }}>
            <BookOpen style={{ width: '14px', height: '14px' }} /> FACULTY RESEARCH & INNOVATION PORTAL
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
            Prof. {user?.full_name?.split(' ').slice(1).join(' ') || user?.full_name}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>Research matchmaking &middot; Guest lecture exchange &middot; FDP directory &middot; Publishing repository</p>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '1.1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Active Collaborations', value: 4, icon: FlaskConical, color: '#F59E0B' },
          { label: 'Student LORs Issued', value: 3, icon: CheckCircle2, color: '#10B981' },
          { label: 'Research Peers Available', value: PEERS.length, icon: Microscope, color: '#8B5CF6' },
          { label: 'Lecture Requests', value: lectureReqs.filter(r => r.status === 'PENDING').length, icon: Mic2, color: '#06B6D4' },
          { label: 'FDP Programs Open', value: FDP_LIST.length, icon: CalendarDays, color: '#EF4444' },
        ].map(kpi => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.25rem', borderRadius: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{kpi.label}</span>
              <kpi.icon style={{ width: '16px', height: '16px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem', marginBottom: '2rem' }}>
        {[
          { icon: FlaskConical, color: '#F59E0B', title: 'Research & Project Openings', desc: 'Publish open positions for co-authoring Scopus/IEEE papers, sponsored lab grants, and in-house student internships.', btnLabel: 'Manage Openings & Applicants', page: 'collaborations', primary: true },
          { icon: FileText, color: '#8B5CF6', title: 'Faculty Endorsements & LORs', desc: 'Issue SHA-256 digitally verified letters of recommendation, project commendations, and verified course testimonials.', btnLabel: 'Issue & Verify Testimonials', page: 'testimonials', primary: false },
          { icon: BarChart3, color: '#10B981', title: 'Curriculum-Industry Gap Radar', desc: 'Map cohort skill matrices against real-time corporate recruiter criteria to identify institutional syllabus gaps.', btnLabel: 'View Curriculum Radar', page: 'analytics', primary: false },
        ].map(card => (
          <div key={card.title} className="card-surface" style={{ padding: '1.35rem', borderRadius: '14px', border: '1px solid var(--border-surface)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: card.color }}>
                <card.icon style={{ width: '18px', height: '18px' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{card.title}</h3>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>{card.desc}</p>
            </div>
            <button className={card.primary ? 'btn-primary' : 'btn-secondary'} onClick={() => onNavigate(card.page)} style={{ fontSize: '0.82rem', width: '100%' }}>{card.btnLabel}</button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-surface)', overflowX: 'auto' }}>
        {[{ id: 'research', label: 'Research Matchmaker' }, { id: 'lectures', label: 'Guest Lectures' }, { id: 'fdp', label: 'FDP & Sabbaticals' }, { id: 'publish', label: 'Publishing Repository' }].map(tab => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id as any)}
            style={{ padding: '0.7rem 1.1rem', borderRadius: '8px 8px 0 0', border: 'none', cursor: 'pointer', fontWeight: activeTab === tab.id ? 700 : 500, fontSize: '0.85rem', color: activeTab === tab.id ? '#F59E0B' : 'var(--text-secondary)', backgroundColor: activeTab === tab.id ? 'rgba(245,158,11,0.1)' : 'transparent', borderBottom: activeTab === tab.id ? '2px solid #F59E0B' : '2px solid transparent', transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'research' && (
        <div>
          <div style={{ padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Lightbulb style={{ width: '18px', height: '18px', color: '#8B5CF6', flexShrink: 0 }} />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>Connect with peers for joint papers, PhD supervision, and patent collaborations. Your profile is {flags.research ? <strong style={{ color: '#8B5CF6' }}>visible to collaborators</strong> : <strong style={{ color: '#EF4444' }}>hidden - toggle ON to appear</strong>}.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.1rem' }}>
            {PEERS.map(peer => (
              <div key={peer.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-surface)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', marginBottom: '0.85rem' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, #8B5CF6, #F59E0B)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 800, color: '#fff', flexShrink: 0 }}>{peer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                  <div>
                    <p style={{ fontWeight: 700, marginBottom: '0.15rem' }}>{peer.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.1rem' }}>{peer.institution}</p>
                    <p style={{ fontSize: '0.73rem', color: '#8B5CF6', fontWeight: 600 }}>{peer.domain}</p>
                  </div>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', borderRadius: '10px', backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: '0.85rem' }}>
                  <p style={{ fontSize: '0.75rem', color: '#F59E0B', fontWeight: 700, marginBottom: '0.15rem' }}>Seeking:</p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{peer.seeking}</p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{peer.papers} publications</span>
                  <button className="btn-primary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => showToast(`Collaboration request sent to ${peer.name}!`)}>
                    <Send style={{ width: '13px', height: '13px' }} /> Connect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'lectures' && (
        <div>
          <div style={{ padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Mic2 style={{ width: '18px', height: '18px', color: '#F59E0B', flexShrink: 0 }} />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>Incoming lecture and workshop invitations. Status: Guest Lectures {flags.guestLecture ? <strong style={{ color: '#F59E0B' }}>ON - discoverable</strong> : <strong style={{ color: '#EF4444' }}>OFF - toggle to receive requests</strong>}.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {lectureReqs.map(req => {
              const sc = req.status === 'ACCEPTED' ? '#10B981' : req.status === 'DECLINED' ? '#EF4444' : '#F59E0B'
              return (
                <div key={req.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '14px', border: `1px solid ${sc}25`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: `${sc}15`, color: sc, fontWeight: 700 }}>{req.status}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{req.date}</span>
                    </div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem' }}>{req.topic}</h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>From: {req.from}</p>
                  </div>
                  {req.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-primary" onClick={() => decideLecture(req.id, 'ACCEPTED')} style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <CheckCircle2 style={{ width: '13px', height: '13px' }} /> Accept
                      </button>
                      <button onClick={() => decideLecture(req.id, 'DECLINED')} style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', backgroundColor: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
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

      {activeTab === 'fdp' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.1rem' }}>
          {FDP_LIST.map(fdp => (
            <div key={fdp.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-surface)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.55rem', borderRadius: '9999px', backgroundColor: 'rgba(6,182,212,0.15)', color: '#06B6D4', fontWeight: 700 }}>{fdp.type}</span>
                <span style={{ fontSize: '0.73rem', color: '#EF4444', fontWeight: 600 }}>Deadline: {fdp.deadline}</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.3rem', lineHeight: 1.4 }}>{fdp.title}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Hosted by: <strong>{fdp.host}</strong></p>
              <p style={{ fontSize: '0.8rem', color: '#06B6D4', fontWeight: 600, marginBottom: '0.85rem' }}>Duration: {fdp.duration}</p>
              <button className="btn-secondary" style={{ width: '100%', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }} onClick={() => showToast(`Application submitted for: ${fdp.title}`)}>
                <Send style={{ width: '13px', height: '13px' }} /> Apply / Register
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'publish' && (
        <div>
          <div style={{ padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ScrollText style={{ width: '18px', height: '18px', color: '#10B981', flexShrink: 0 }} />
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>Submission guidelines, LaTeX templates, and Scopus/IEEE publishing rules for top-tier journals and conferences.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {PUBLICATIONS.map(pub => (
              <div key={pub.id} className="card-surface" style={{ padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '9999px', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10B981', fontWeight: 700 }}>{pub.journal}</span>
                    <span style={{ fontSize: '0.75rem', color: '#F59E0B', fontWeight: 600 }}>{pub.impact}</span>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.3rem' }}>{pub.title}</h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{pub.guidelines}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <button className="btn-secondary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => showToast('LaTeX template downloaded!')}>
                    <FileText style={{ width: '13px', height: '13px' }} /> Template
                  </button>
                  <button className="btn-primary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => showToast('Opening submission portal...')}>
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

// --- MAIN DASHBOARD ROUTER ---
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
