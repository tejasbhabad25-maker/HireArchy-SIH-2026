import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react'
import { useAuthStore } from '../stores/authStore'
import { SkillLevel } from '../types'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText, Sparkles, Download, ChevronDown, ChevronRight,
  User, GraduationCap, Code, Briefcase, Award, Target,
  Lightbulb, RefreshCw, Palette, CheckCircle2, AlertTriangle,
  TrendingUp, Zap, Star, ExternalLink, Globe, Linkedin,
  Plus, Trash2, Edit3, Eye, Layers, BookOpen, Shield,
} from 'lucide-react'

// ─── Types ──────────────────────────────────────────────────────
interface ResumeProject {
  id: string
  name: string
  description: string
  techStack: string[]
  link?: string
}

interface ResumeExperience {
  id: string
  role: string
  company: string
  duration: string
  bullets: string[]
}

interface ResumeAchievement {
  id: string
  text: string
}

interface ResumeData {
  fullName: string
  email: string
  phone: string
  location: string
  linkedinUrl: string
  githubUrl: string
  portfolioUrl: string
  summary: string
  branch: string
  college: string
  passingYear: number
  cgpa: number
  skills: Record<string, SkillLevel>
  additionalSkills: string[]
  cpLeetcode: number
  cpCodeforces: string
  cpBadges: string[]
  projects: ResumeProject[]
  experiences: ResumeExperience[]
  achievements: ResumeAchievement[]
  certifications: string[]
}

type TemplateName = 'modern' | 'classic' | 'minimal'
type AccentColor = '#2563eb' | '#0f766e' | '#7c3aed' | '#dc2626' | '#ea580c' | '#0284c7'

const ACCENT_COLORS: { value: AccentColor; label: string }[] = [
  { value: '#2563eb', label: 'Royal Blue' },
  { value: '#0f766e', label: 'Teal' },
  { value: '#7c3aed', label: 'Purple' },
  { value: '#dc2626', label: 'Red' },
  { value: '#ea580c', label: 'Orange' },
  { value: '#0284c7', label: 'Sky' },
]

const TIER_LABELS: Record<SkillLevel, string> = {
  EXPERT: '★ Expert',
  INTERMEDIATE: '✓ Intermediate',
  BEGINNER: '● Beginner',
}

// ─── AI Suggestion Engine (client-side) ─────────────────────────
function generateSmartSummary(data: ResumeData): string {
  const skillNames = Object.keys(data.skills)
  const expertSkills = Object.entries(data.skills).filter(([, v]) => v === 'EXPERT').map(([k]) => k)
  const branch = data.branch || 'Computer Science'
  const cgpa = data.cgpa

  const summaryParts: string[] = []
  summaryParts.push(`Results-driven ${branch} undergraduate (CGPA: ${cgpa}/10)`)

  if (expertSkills.length > 0) {
    summaryParts.push(`with expert-level proficiency in ${expertSkills.slice(0, 3).join(', ')}`)
  } else if (skillNames.length > 0) {
    summaryParts.push(`with verified competencies in ${skillNames.slice(0, 3).join(', ')}`)
  }

  if (data.cpLeetcode > 0) {
    summaryParts.push(`Competitive programmer rated ${data.cpLeetcode} on LeetCode`)
    if (data.cpCodeforces) summaryParts[summaryParts.length - 1] += ` and ${data.cpCodeforces} on Codeforces`
    summaryParts[summaryParts.length - 1] += '.'
  }

  if (data.projects.length > 0) {
    summaryParts.push(`Demonstrated practical expertise through ${data.projects.length} hands-on project${data.projects.length > 1 ? 's' : ''}.`)
  }

  summaryParts.push('Passionate about building scalable solutions and eager to contribute to innovative engineering teams.')

  return summaryParts.join('. ').replace(/\.\./g, '.').replace(/\. \./g, '.')
}

function suggestSkillKeywords(skills: Record<string, SkillLevel>): string[] {
  const keywordMap: Record<string, string[]> = {
    'Full-Stack Web Development': ['React', 'Node.js', 'TypeScript', 'REST APIs', 'PostgreSQL', 'MongoDB', 'Express.js', 'Next.js'],
    'Data Structures & Algorithms': ['Problem Solving', 'Dynamic Programming', 'Graph Algorithms', 'System Design', 'Time Complexity Analysis'],
    'Machine Learning & AI': ['Python', 'TensorFlow', 'PyTorch', 'Scikit-Learn', 'NLP', 'Deep Learning', 'Data Analysis', 'Computer Vision'],
    'Cloud Computing & DevOps': ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'Linux', 'Jenkins', 'Microservices'],
    'Backend Engineering': ['Java', 'Spring Boot', 'Go', 'gRPC', 'Redis', 'Kafka', 'PostgreSQL', 'System Design'],
    'Frontend Development': ['React', 'Vue.js', 'Angular', 'CSS3', 'Tailwind CSS', 'Responsive Design', 'Accessibility', 'Performance'],
    'Cybersecurity': ['Network Security', 'Penetration Testing', 'OWASP', 'Cryptography', 'Firewalls', 'Incident Response'],
    'Mobile Development': ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Firebase', 'App Store Deployment'],
    'Database Management': ['SQL', 'NoSQL', 'MongoDB', 'PostgreSQL', 'Redis', 'Query Optimization', 'Data Modeling'],
    'Embedded Systems': ['C/C++', 'FreeRTOS', 'ARM Cortex', 'IoT', 'UART/SPI/I2C', 'PCB Design'],
  }

  const keywords: string[] = []
  for (const skill of Object.keys(skills)) {
    const mapped = keywordMap[skill]
    if (mapped) {
      keywords.push(...mapped)
    } else {
      keywords.push(skill)
    }
  }
  return [...new Set(keywords)]
}

function generateProjectBullets(project: ResumeProject): string[] {
  const bullets: string[] = []
  if (project.techStack.length > 0) {
    bullets.push(`Engineered using ${project.techStack.join(', ')} to deliver a production-ready solution.`)
  }
  if (project.description) {
    const desc = project.description.trim()
    if (!desc.startsWith('Developed') && !desc.startsWith('Built') && !desc.startsWith('Designed')) {
      bullets.push(`Developed ${desc.charAt(0).toLowerCase()}${desc.slice(1)}`)
    } else {
      bullets.push(desc)
    }
  }
  bullets.push('Implemented comprehensive testing and documentation for maintainability.')
  return bullets
}

function calculateResumeScore(data: ResumeData): { score: number; tips: string[] } {
  let score = 0
  const tips: string[] = []

  // Personal Info — 15 pts
  if (data.fullName) score += 3
  if (data.email) score += 3
  if (data.phone) { score += 3 } else { tips.push('Add a phone number for recruiter contact') }
  if (data.linkedinUrl) { score += 3 } else { tips.push('Add your LinkedIn profile URL') }
  if (data.githubUrl) { score += 3 } else { tips.push('Add your GitHub profile URL') }

  // Summary — 15 pts
  if (data.summary && data.summary.length > 50) { score += 15 } else if (data.summary) { score += 8; tips.push('Expand your professional summary to 2-3 sentences') } else { tips.push('Add a professional summary using AI Suggest') }

  // Education — 10 pts
  if (data.branch) score += 5
  if (data.cgpa > 0) score += 5

  // Skills — 20 pts
  const skillCount = Object.keys(data.skills).length + data.additionalSkills.length
  if (skillCount >= 5) { score += 20 } else if (skillCount >= 3) { score += 14; tips.push('Add more verified skills to strengthen your profile') } else if (skillCount >= 1) { score += 8; tips.push('Verify more skills through assessments') } else { tips.push('Complete skill assessments to add verified skills') }

  // Projects — 20 pts
  if (data.projects.length >= 3) { score += 20 } else if (data.projects.length >= 2) { score += 14; tips.push('Add one more project to showcase breadth') } else if (data.projects.length >= 1) { score += 8; tips.push('Add at least 2 more projects') } else { tips.push('Add projects to demonstrate practical experience') }

  // Experience — 10 pts
  if (data.experiences.length >= 1) { score += 10 } else { tips.push('Add internship or work experience (if any)') }

  // Achievements — 10 pts
  if (data.achievements.length >= 2) { score += 10 } else if (data.achievements.length >= 1) { score += 5; tips.push('Add more achievements and awards') } else { tips.push('Add achievements, awards, or competition results') }

  return { score: Math.min(100, score), tips: tips.slice(0, 4) }
}

// ─── Accordion Section Component ────────────────────────────────
const EditorSection: React.FC<{
  title: string
  icon: React.ElementType
  isOpen: boolean
  onToggle: () => void
  children: React.ReactNode
  badge?: string
}> = ({ title, icon: Icon, isOpen, onToggle, children, badge }) => (
  <div style={{ borderRadius: '14px', border: '1px solid var(--border-surface)', background: 'var(--bg-surface)', overflow: 'hidden', marginBottom: '0.75rem' }}>
    <button
      type="button"
      onClick={onToggle}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.85rem 1rem',
        background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 650, fontSize: '0.88rem',
        color: 'var(--text-primary)', textAlign: 'left',
      }}
    >
      <Icon style={{ width: '16px', height: '16px', color: 'var(--accent-primary)' }} />
      <span style={{ flex: 1 }}>{title}</span>
      {badge && (
        <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '6px', background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb' }}>{badge}</span>
      )}
      {isOpen ? <ChevronDown style={{ width: '14px', height: '14px', color: 'var(--text-muted)' }} /> : <ChevronRight style={{ width: '14px', height: '14px', color: 'var(--text-muted)' }} />}
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          style={{ overflow: 'hidden' }}
        >
          <div style={{ padding: '0 1rem 1rem 1rem' }}>{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
)

// ─── Field Helper ───────────────────────────────────────────────
const Field: React.FC<{
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  multiline?: boolean
  rows?: number
}> = ({ label, value, onChange, placeholder, multiline, rows }) => (
  <div style={{ marginBottom: '0.65rem' }}>
    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>{label}</label>
    {multiline ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows || 3}
        style={{
          width: '100%', padding: '0.55rem 0.7rem', borderRadius: '8px', border: '1px solid var(--border-surface)',
          background: 'var(--bg-base)', fontSize: '0.85rem', color: 'var(--text-primary)', resize: 'vertical',
          lineHeight: 1.5, fontFamily: 'inherit',
        }}
      />
    ) : (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%', padding: '0.55rem 0.7rem', borderRadius: '8px', border: '1px solid var(--border-surface)',
          background: 'var(--bg-base)', fontSize: '0.85rem', color: 'var(--text-primary)', fontFamily: 'inherit',
        }}
      />
    )}
  </div>
)

// ─── AI Suggest Button ──────────────────────────────────────────
const AISuggestButton: React.FC<{ onClick: () => void; label?: string }> = ({ onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.7rem',
      borderRadius: '8px', border: '1px solid rgba(139, 92, 246, 0.3)', background: 'rgba(139, 92, 246, 0.08)',
      color: '#7c3aed', fontSize: '0.76rem', fontWeight: 650, cursor: 'pointer', transition: 'all 0.2s',
    }}
    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)' }}
    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(139, 92, 246, 0.08)' }}
  >
    <Sparkles style={{ width: '13px', height: '13px' }} />
    {label || 'AI Suggest'}
  </button>
)

// ─── Score Ring ──────────────────────────────────────────────────
const ScoreRing: React.FC<{ score: number }> = ({ score }) => {
  const r = 38
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : score >= 40 ? '#EA580C' : '#EF4444'

  return (
    <div style={{ position: 'relative', width: '96px', height: '96px' }}>
      <svg viewBox="0 0 96 96" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="48" cy="48" r={r} fill="none" stroke="var(--bg-muted)" strokeWidth="6" />
        <circle
          cx="48" cy="48" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: '1.5rem', fontWeight: 800, color }}>{score}</span>
        <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)' }}>/ 100</span>
      </div>
    </div>
  )
}

// ─── RESUME TEMPLATES ───────────────────────────────────────────

// Modern Template (Two-column, accent sidebar)
const ModernTemplate: React.FC<{ data: ResumeData; accent: string }> = ({ data, accent }) => (
  <div className="resume-print-area" style={{ fontFamily: "'Inter', sans-serif", fontSize: '10px', lineHeight: 1.55, color: '#1e293b', background: '#fff', padding: 0, maxWidth: '100%' }}>
    <div style={{ display: 'flex', minHeight: '100%' }}>
      {/* Left Sidebar */}
      <div style={{ width: '34%', background: accent, color: '#fff', padding: '28px 18px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Name */}
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 800, margin: 0, lineHeight: 1.2 }}>{data.fullName || 'Your Name'}</h1>
          <p style={{ fontSize: '10px', marginTop: '4px', opacity: 0.85, fontWeight: 500 }}>{data.branch} · Class of {data.passingYear}</p>
        </div>

        {/* Contact */}
        <div>
          <h3 style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px', opacity: 0.7 }}>Contact</h3>
          {data.email && <p style={{ fontSize: '9px', marginBottom: '3px', wordBreak: 'break-all' }}>{data.email}</p>}
          {data.phone && <p style={{ fontSize: '9px', marginBottom: '3px' }}>{data.phone}</p>}
          {data.location && <p style={{ fontSize: '9px', marginBottom: '3px' }}>{data.location}</p>}
          {data.linkedinUrl && <p style={{ fontSize: '9px', marginBottom: '3px', wordBreak: 'break-all' }}>{data.linkedinUrl.replace('https://', '')}</p>}
          {data.githubUrl && <p style={{ fontSize: '9px', marginBottom: '3px', wordBreak: 'break-all' }}>{data.githubUrl.replace('https://', '')}</p>}
        </div>

        {/* Skills */}
        <div>
          <h3 style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px', opacity: 0.7 }}>Verified Skills</h3>
          {Object.entries(data.skills).map(([skill, level]) => (
            <div key={skill} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                <span style={{ fontSize: '9px', fontWeight: 600 }}>{skill}</span>
                <span style={{ fontSize: '8px', opacity: 0.8 }}>{TIER_LABELS[level]}</span>
              </div>
              <div style={{ height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.25)' }}>
                <div style={{ height: '100%', borderRadius: '2px', background: '#fff', width: level === 'EXPERT' ? '100%' : level === 'INTERMEDIATE' ? '70%' : '40%', transition: 'width 0.4s' }} />
              </div>
            </div>
          ))}
          {data.additionalSkills.length > 0 && (
            <div style={{ marginTop: '8px' }}>
              <p style={{ fontSize: '8px', opacity: 0.7, fontWeight: 600, marginBottom: '4px' }}>Additional</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                {data.additionalSkills.map((s, i) => (
                  <span key={i} style={{ fontSize: '8px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.2)', fontWeight: 500 }}>{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CP Stats */}
        {(data.cpLeetcode > 0 || data.cpCodeforces) && (
          <div>
            <h3 style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px', opacity: 0.7 }}>Competitive Programming</h3>
            {data.cpLeetcode > 0 && <p style={{ fontSize: '9px', marginBottom: '3px' }}>LeetCode: {data.cpLeetcode}</p>}
            {data.cpCodeforces && <p style={{ fontSize: '9px', marginBottom: '3px' }}>Codeforces: {data.cpCodeforces}</p>}
            {data.cpBadges.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', marginTop: '4px' }}>
                {data.cpBadges.map((b, i) => (
                  <span key={i} style={{ fontSize: '7.5px', padding: '2px 5px', borderRadius: '3px', background: 'rgba(255,255,255,0.2)' }}>{b}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <div>
            <h3 style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px', opacity: 0.7 }}>Certifications</h3>
            {data.certifications.map((c, i) => <p key={i} style={{ fontSize: '9px', marginBottom: '3px' }}>• {c}</p>)}
          </div>
        )}
      </div>

      {/* Right Main Content */}
      <div style={{ flex: 1, padding: '28px 22px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Summary */}
        {data.summary && (
          <div>
            <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: accent, marginBottom: '6px', borderBottom: `2px solid ${accent}`, paddingBottom: '4px' }}>Professional Summary</h2>
            <p style={{ fontSize: '9.5px', color: '#475569', lineHeight: 1.6 }}>{data.summary}</p>
          </div>
        )}

        {/* Education */}
        <div>
          <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: accent, marginBottom: '6px', borderBottom: `2px solid ${accent}`, paddingBottom: '4px' }}>Education</h2>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <p style={{ fontSize: '10px', fontWeight: 700 }}>B.Tech in {data.branch}</p>
              <span style={{ fontSize: '9px', color: '#64748b' }}>Expected {data.passingYear}</span>
            </div>
            <p style={{ fontSize: '9px', color: '#64748b' }}>{data.college || 'University Name'}</p>
            {data.cgpa > 0 && <p style={{ fontSize: '9px', color: '#475569', fontWeight: 600, marginTop: '2px' }}>CGPA: {data.cgpa} / 10.0</p>}
          </div>
        </div>

        {/* Projects */}
        {data.projects.length > 0 && (
          <div>
            <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: accent, marginBottom: '6px', borderBottom: `2px solid ${accent}`, paddingBottom: '4px' }}>Projects</h2>
            {data.projects.map((p) => (
              <div key={p.id} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <p style={{ fontSize: '10px', fontWeight: 700 }}>{p.name}</p>
                  {p.link && <span style={{ fontSize: '8px', color: accent }}>{p.link.replace('https://', '')}</span>}
                </div>
                {p.techStack.length > 0 && (
                  <p style={{ fontSize: '8.5px', color: '#64748b', fontStyle: 'italic', marginTop: '2px' }}>{p.techStack.join(' · ')}</p>
                )}
                <p style={{ fontSize: '9px', color: '#475569', marginTop: '3px', lineHeight: 1.5 }}>{p.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* Experience */}
        {data.experiences.length > 0 && (
          <div>
            <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: accent, marginBottom: '6px', borderBottom: `2px solid ${accent}`, paddingBottom: '4px' }}>Experience</h2>
            {data.experiences.map((exp) => (
              <div key={exp.id} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <p style={{ fontSize: '10px', fontWeight: 700 }}>{exp.role}</p>
                  <span style={{ fontSize: '9px', color: '#64748b' }}>{exp.duration}</span>
                </div>
                <p style={{ fontSize: '9px', color: '#64748b', fontStyle: 'italic' }}>{exp.company}</p>
                <ul style={{ margin: '4px 0 0 12px', padding: 0 }}>
                  {exp.bullets.map((b, i) => (
                    <li key={i} style={{ fontSize: '9px', color: '#475569', marginBottom: '2px', lineHeight: 1.5 }}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Achievements */}
        {data.achievements.length > 0 && (
          <div>
            <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: accent, marginBottom: '6px', borderBottom: `2px solid ${accent}`, paddingBottom: '4px' }}>Achievements & Awards</h2>
            <ul style={{ margin: 0, paddingLeft: '12px' }}>
              {data.achievements.map((a) => (
                <li key={a.id} style={{ fontSize: '9px', color: '#475569', marginBottom: '3px', lineHeight: 1.5 }}>{a.text}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  </div>
)

// Classic Template (Single-column, traditional)
const ClassicTemplate: React.FC<{ data: ResumeData; accent: string }> = ({ data, accent }) => (
  <div className="resume-print-area" style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: '10px', lineHeight: 1.55, color: '#1e293b', background: '#fff', padding: '28px 26px', maxWidth: '100%' }}>
    {/* Header */}
    <div style={{ textAlign: 'center', marginBottom: '14px', borderBottom: `3px double ${accent}`, paddingBottom: '12px' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 700, margin: 0, letterSpacing: '0.04em', color: accent }}>{data.fullName || 'Your Name'}</h1>
      <p style={{ fontSize: '10px', color: '#475569', marginTop: '4px' }}>
        {[data.email, data.phone, data.location].filter(Boolean).join(' · ')}
      </p>
      <p style={{ fontSize: '9px', color: '#64748b', marginTop: '2px' }}>
        {[data.linkedinUrl, data.githubUrl, data.portfolioUrl].filter(Boolean).map(u => u.replace('https://', '')).join(' · ')}
      </p>
    </div>

    {/* Summary */}
    {data.summary && (
      <div style={{ marginBottom: '14px' }}>
        <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: accent, borderBottom: `1px solid ${accent}`, paddingBottom: '3px', marginBottom: '6px' }}>Professional Summary</h2>
        <p style={{ fontSize: '9.5px', color: '#475569', lineHeight: 1.6 }}>{data.summary}</p>
      </div>
    )}

    {/* Education */}
    <div style={{ marginBottom: '14px' }}>
      <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: accent, borderBottom: `1px solid ${accent}`, paddingBottom: '3px', marginBottom: '6px' }}>Education</h2>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: '10px' }}>B.Tech in {data.branch}</p>
          <p style={{ fontSize: '9px', color: '#64748b' }}>{data.college || 'University Name'} {data.cgpa > 0 ? `— CGPA: ${data.cgpa}/10` : ''}</p>
        </div>
        <span style={{ fontSize: '9px', color: '#64748b' }}>Expected {data.passingYear}</span>
      </div>
    </div>

    {/* Skills */}
    <div style={{ marginBottom: '14px' }}>
      <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: accent, borderBottom: `1px solid ${accent}`, paddingBottom: '3px', marginBottom: '6px' }}>Technical Skills</h2>
      {Object.entries(data.skills).map(([skill, level]) => (
        <span key={skill} style={{ display: 'inline-block', fontSize: '9px', padding: '2px 8px', marginRight: '5px', marginBottom: '4px', borderRadius: '4px', background: `${accent}12`, color: accent, fontWeight: 600, border: `1px solid ${accent}30` }}>
          {skill} ({level.charAt(0) + level.slice(1).toLowerCase()})
        </span>
      ))}
      {data.additionalSkills.map((s, i) => (
        <span key={i} style={{ display: 'inline-block', fontSize: '9px', padding: '2px 8px', marginRight: '5px', marginBottom: '4px', borderRadius: '4px', background: '#f1f5f9', color: '#475569', fontWeight: 500 }}>{s}</span>
      ))}
    </div>

    {/* Projects */}
    {data.projects.length > 0 && (
      <div style={{ marginBottom: '14px' }}>
        <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: accent, borderBottom: `1px solid ${accent}`, paddingBottom: '3px', marginBottom: '6px' }}>Projects</h2>
        {data.projects.map((p) => (
          <div key={p.id} style={{ marginBottom: '10px' }}>
            <p style={{ fontWeight: 700, fontSize: '10px' }}>{p.name} {p.techStack.length > 0 && <span style={{ fontWeight: 400, fontStyle: 'italic', fontSize: '9px', color: '#64748b' }}>({p.techStack.join(', ')})</span>}</p>
            <p style={{ fontSize: '9px', color: '#475569', lineHeight: 1.5, marginTop: '2px' }}>{p.description}</p>
          </div>
        ))}
      </div>
    )}

    {/* Experience */}
    {data.experiences.length > 0 && (
      <div style={{ marginBottom: '14px' }}>
        <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: accent, borderBottom: `1px solid ${accent}`, paddingBottom: '3px', marginBottom: '6px' }}>Experience</h2>
        {data.experiences.map((exp) => (
          <div key={exp.id} style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <p style={{ fontWeight: 700, fontSize: '10px' }}>{exp.role}, <span style={{ fontWeight: 400, fontStyle: 'italic' }}>{exp.company}</span></p>
              <span style={{ fontSize: '9px', color: '#64748b' }}>{exp.duration}</span>
            </div>
            <ul style={{ margin: '3px 0 0 14px', padding: 0 }}>
              {exp.bullets.map((b, i) => <li key={i} style={{ fontSize: '9px', color: '#475569', marginBottom: '2px', lineHeight: 1.5 }}>{b}</li>)}
            </ul>
          </div>
        ))}
      </div>
    )}

    {/* Achievements */}
    {data.achievements.length > 0 && (
      <div style={{ marginBottom: '14px' }}>
        <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: accent, borderBottom: `1px solid ${accent}`, paddingBottom: '3px', marginBottom: '6px' }}>Achievements</h2>
        <ul style={{ margin: 0, paddingLeft: '14px' }}>
          {data.achievements.map((a) => <li key={a.id} style={{ fontSize: '9px', color: '#475569', marginBottom: '3px', lineHeight: 1.5 }}>{a.text}</li>)}
        </ul>
      </div>
    )}

    {/* CP Stats */}
    {(data.cpLeetcode > 0 || data.cpCodeforces) && (
      <div>
        <h2 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: accent, borderBottom: `1px solid ${accent}`, paddingBottom: '3px', marginBottom: '6px' }}>Competitive Programming</h2>
        <p style={{ fontSize: '9px', color: '#475569' }}>
          {data.cpLeetcode > 0 && `LeetCode Rating: ${data.cpLeetcode}`}
          {data.cpLeetcode > 0 && data.cpCodeforces && ' · '}
          {data.cpCodeforces && `Codeforces: ${data.cpCodeforces}`}
          {data.cpBadges.length > 0 && ` · Badges: ${data.cpBadges.join(', ')}`}
        </p>
      </div>
    )}
  </div>
)

// Minimal Template
const MinimalTemplate: React.FC<{ data: ResumeData; accent: string }> = ({ data, accent }) => (
  <div className="resume-print-area" style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: '10px', lineHeight: 1.6, color: '#334155', background: '#fff', padding: '32px 28px', maxWidth: '100%' }}>
    {/* Header */}
    <div style={{ marginBottom: '20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 300, margin: 0, color: '#0f172a', letterSpacing: '-0.01em' }}>{data.fullName || 'Your Name'}</h1>
      <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '6px', fontWeight: 400 }}>
        {[data.email, data.phone, data.location].filter(Boolean).join('  ·  ')}
      </p>
      {(data.linkedinUrl || data.githubUrl) && (
        <p style={{ fontSize: '9px', color: '#94a3b8', marginTop: '2px' }}>
          {[data.linkedinUrl, data.githubUrl, data.portfolioUrl].filter(Boolean).map(u => u.replace('https://', '')).join('  ·  ')}
        </p>
      )}
      <div style={{ height: '1px', background: `linear-gradient(to right, ${accent}, transparent)`, marginTop: '14px' }} />
    </div>

    {/* Summary */}
    {data.summary && (
      <div style={{ marginBottom: '18px' }}>
        <p style={{ fontSize: '9.5px', color: '#64748b', lineHeight: 1.7, fontWeight: 400 }}>{data.summary}</p>
      </div>
    )}

    {/* Education */}
    <div style={{ marginBottom: '18px' }}>
      <h2 style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: accent, marginBottom: '8px' }}>Education</h2>
      <p style={{ fontSize: '10px', fontWeight: 600, color: '#0f172a' }}>B.Tech in {data.branch}</p>
      <p style={{ fontSize: '9px', color: '#94a3b8' }}>{data.college || 'University Name'} · {data.passingYear} {data.cgpa > 0 ? `· ${data.cgpa} CGPA` : ''}</p>
    </div>

    {/* Skills */}
    <div style={{ marginBottom: '18px' }}>
      <h2 style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: accent, marginBottom: '8px' }}>Skills</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {Object.entries(data.skills).map(([skill, level]) => (
          <span key={skill} style={{ fontSize: '8.5px', padding: '3px 8px', borderRadius: '3px', border: '1px solid #e2e8f0', color: '#334155', fontWeight: 500 }}>
            {skill}
          </span>
        ))}
        {data.additionalSkills.map((s, i) => (
          <span key={i} style={{ fontSize: '8.5px', padding: '3px 8px', borderRadius: '3px', border: '1px solid #e2e8f0', color: '#94a3b8', fontWeight: 400 }}>{s}</span>
        ))}
      </div>
    </div>

    {/* Projects */}
    {data.projects.length > 0 && (
      <div style={{ marginBottom: '18px' }}>
        <h2 style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: accent, marginBottom: '8px' }}>Projects</h2>
        {data.projects.map((p) => (
          <div key={p.id} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <p style={{ fontSize: '10px', fontWeight: 600, color: '#0f172a' }}>{p.name}</p>
            </div>
            {p.techStack.length > 0 && <p style={{ fontSize: '8.5px', color: '#94a3b8', marginTop: '2px' }}>{p.techStack.join(' · ')}</p>}
            <p style={{ fontSize: '9px', color: '#64748b', marginTop: '3px' }}>{p.description}</p>
          </div>
        ))}
      </div>
    )}

    {/* Experience */}
    {data.experiences.length > 0 && (
      <div style={{ marginBottom: '18px' }}>
        <h2 style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: accent, marginBottom: '8px' }}>Experience</h2>
        {data.experiences.map((exp) => (
          <div key={exp.id} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <p style={{ fontSize: '10px', fontWeight: 600, color: '#0f172a' }}>{exp.role}</p>
              <span style={{ fontSize: '8.5px', color: '#94a3b8' }}>{exp.duration}</span>
            </div>
            <p style={{ fontSize: '9px', color: '#94a3b8' }}>{exp.company}</p>
            <ul style={{ margin: '3px 0 0 12px', padding: 0 }}>
              {exp.bullets.map((b, i) => <li key={i} style={{ fontSize: '9px', color: '#64748b', marginBottom: '2px' }}>{b}</li>)}
            </ul>
          </div>
        ))}
      </div>
    )}

    {/* Achievements */}
    {data.achievements.length > 0 && (
      <div style={{ marginBottom: '18px' }}>
        <h2 style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: accent, marginBottom: '8px' }}>Achievements</h2>
        {data.achievements.map((a) => <p key={a.id} style={{ fontSize: '9px', color: '#64748b', marginBottom: '3px' }}>— {a.text}</p>)}
      </div>
    )}

    {/* CP */}
    {(data.cpLeetcode > 0 || data.cpCodeforces) && (
      <div>
        <h2 style={{ fontSize: '9px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: accent, marginBottom: '8px' }}>Competitive Programming</h2>
        <p style={{ fontSize: '9px', color: '#64748b' }}>
          {data.cpLeetcode > 0 && `LeetCode ${data.cpLeetcode}`}
          {data.cpLeetcode > 0 && data.cpCodeforces && '  ·  '}
          {data.cpCodeforces && `Codeforces ${data.cpCodeforces}`}
        </p>
      </div>
    )}
  </div>
)

// ─── MAIN PAGE COMPONENT ────────────────────────────────────────
const ResumeBuilderPage: React.FC = () => {
  const { user, studentAttributes } = useAuthStore()
  const previewRef = useRef<HTMLDivElement>(null)

  // Template & accent state
  const [template, setTemplate] = useState<TemplateName>('modern')
  const [accent, setAccent] = useState<AccentColor>('#2563eb')
  const [previewMode, setPreviewMode] = useState(false)

  // Accordion section open states
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    personal: true, summary: true, education: false, skills: false,
    projects: false, experience: false, achievements: false, certifications: false,
  })

  const toggleSection = (key: string) => setOpenSections(s => ({ ...s, [key]: !s[key] }))

  // Resume data — auto-populated from store
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    const sa = studentAttributes
    return {
      fullName: user?.full_name || '',
      email: user?.email || '',
      phone: '',
      location: '',
      linkedinUrl: sa?.linkedin_url || '',
      githubUrl: sa?.github_url || '',
      portfolioUrl: sa?.portfolio_url || '',
      summary: '',
      branch: sa?.branch || user?.department || 'Computer Science & Engineering',
      college: 'National Institute of Technology',
      passingYear: sa?.passing_year || 2026,
      cgpa: sa?.cgpa || 0,
      skills: sa?.verified_skill_matrix || {},
      additionalSkills: [],
      cpLeetcode: sa?.cp_leetcode_rating || 0,
      cpCodeforces: sa?.cp_codeforces_rank || '',
      cpBadges: sa?.cp_hackerrank_badges || [],
      projects: [
        {
          id: 'p1',
          name: 'HireArchy — National Placement Platform',
          description: 'Built a full-stack skill verification and placement ecosystem with proctored assessments, verified skill badges, AI-driven career matching, and digital NOC clearance for 10,000+ students.',
          techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
          link: 'https://github.com/hirearchy',
        },
        {
          id: 'p2',
          name: 'Real-Time Collaborative Code Editor',
          description: 'Developed a browser-based collaborative IDE with WebSocket sync, syntax highlighting, and multi-cursor support for pair programming sessions.',
          techStack: ['React', 'Socket.io', 'Monaco Editor', 'Express.js'],
        },
      ],
      experiences: [],
      achievements: [
        { id: 'a1', text: 'Smart India Hackathon 2026 Finalist — Built national-scale placement intelligence platform' },
        { id: 'a2', text: 'LeetCode Contest Rating 1860+ with 350+ problems solved' },
      ],
      certifications: ['AWS Cloud Practitioner', 'Google Professional Data Engineer'],
    }
  })

  // Update helper
  const updateField = useCallback(<K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    setResumeData(prev => ({ ...prev, [key]: value }))
  }, [])

  // AI Suggestions
  const handleAISummary = () => {
    const summary = generateSmartSummary(resumeData)
    updateField('summary', summary)
  }

  const handleAIKeywords = () => {
    const keywords = suggestSkillKeywords(resumeData.skills)
    updateField('additionalSkills', keywords.slice(0, 12))
  }

  // Projects CRUD
  const addProject = () => {
    updateField('projects', [...resumeData.projects, { id: `p${Date.now()}`, name: '', description: '', techStack: [], link: '' }])
  }
  const removeProject = (id: string) => {
    updateField('projects', resumeData.projects.filter(p => p.id !== id))
  }
  const updateProject = (id: string, field: keyof ResumeProject, value: any) => {
    updateField('projects', resumeData.projects.map(p => p.id === id ? { ...p, [field]: value } : p))
  }

  // Experience CRUD
  const addExperience = () => {
    updateField('experiences', [...resumeData.experiences, { id: `e${Date.now()}`, role: '', company: '', duration: '', bullets: [''] }])
  }
  const removeExperience = (id: string) => {
    updateField('experiences', resumeData.experiences.filter(e => e.id !== id))
  }
  const updateExperience = (id: string, field: keyof ResumeExperience, value: any) => {
    updateField('experiences', resumeData.experiences.map(e => e.id === id ? { ...e, [field]: value } : e))
  }

  // Achievements CRUD
  const addAchievement = () => {
    updateField('achievements', [...resumeData.achievements, { id: `ach${Date.now()}`, text: '' }])
  }
  const removeAchievement = (id: string) => {
    updateField('achievements', resumeData.achievements.filter(a => a.id !== id))
  }

  // Score
  const { score, tips } = useMemo(() => calculateResumeScore(resumeData), [resumeData])

  // PDF Download
  const handleDownload = () => {
    const printContent = previewRef.current?.querySelector('.resume-print-area')
    if (!printContent) return

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${resumeData.fullName || 'Resume'} — Resume</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
        <style>
          @page { size: A4; margin: 0; }
          body { margin: 0; padding: 0; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        </style>
      </head>
      <body>${printContent.outerHTML}</body>
      </html>
    `)
    printWindow.document.close()
    setTimeout(() => { printWindow.print(); printWindow.close() }, 500)
  }

  // Render current template
  const renderTemplate = () => {
    switch (template) {
      case 'modern': return <ModernTemplate data={resumeData} accent={accent} />
      case 'classic': return <ClassicTemplate data={resumeData} accent={accent} />
      case 'minimal': return <MinimalTemplate data={resumeData} accent={accent} />
    }
  }

  return (
    <div style={{ padding: previewMode ? 0 : '1.5rem', minHeight: '100vh' }}>
      {/* Page Header */}
      {!previewMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '1.5rem' }}
        >
          <div style={{
            padding: '1.5rem 2rem', borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(59, 130, 246, 0.08) 100%)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem',
          }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', background: 'rgba(139, 92, 246, 0.12)', color: '#7c3aed', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '0.05em' }}>
                <Sparkles style={{ width: '14px', height: '14px' }} /> AI RESUME BUILDER
              </div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Build Your Professional Resume
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.3rem' }}>
                Auto-populated from your verified skills & academic profile. Customize, preview & download.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                className="btn-secondary"
                onClick={() => setPreviewMode(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Eye style={{ width: '16px', height: '16px' }} /> Full Preview
              </button>
              <button
                className="btn-primary"
                onClick={handleDownload}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Download style={{ width: '16px', height: '16px' }} /> Download PDF
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Preview Mode Overlay */}
      {previewMode && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#f1f5f9', overflow: 'auto' }}>
          <div style={{ position: 'sticky', top: 0, zIndex: 10, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border-surface)', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <FileText style={{ width: '18px', height: '18px', color: 'var(--accent-primary)' }} />
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Resume Preview</span>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button className="btn-primary" onClick={handleDownload} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                <Download style={{ width: '15px', height: '15px' }} /> Download PDF
              </button>
              <button className="btn-secondary" onClick={() => setPreviewMode(false)} style={{ fontSize: '0.85rem' }}>
                ← Back to Editor
              </button>
            </div>
          </div>
          <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center' }}>
            <div ref={previewRef} style={{ width: '210mm', minHeight: '297mm', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', borderRadius: '4px', overflow: 'hidden' }}>
              {renderTemplate()}
            </div>
          </div>
        </div>
      )}

      {/* Main Split Layout */}
      {!previewMode && (
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
          {/* LEFT: Editor Panel */}
          <div style={{ width: '42%', minWidth: '340px', flexShrink: 0 }}>
            {/* Resume Score Card */}
            <div style={{
              borderRadius: '16px', border: '1px solid var(--border-surface)', background: 'var(--bg-surface)',
              padding: '1.25rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem',
            }}>
              <ScoreRing score={score} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '0.3rem' }}>Resume Score</p>
                {tips.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: '1rem' }}>
                    {tips.map((t, i) => (
                      <li key={i} style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>
                        {t}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>
                    <CheckCircle2 style={{ width: '13px', height: '13px', display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} />
                    Your resume looks great!
                  </p>
                )}
              </div>
            </div>

            {/* Personal Info */}
            <EditorSection title="Personal Information" icon={User} isOpen={openSections.personal} onToggle={() => toggleSection('personal')}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 0.75rem' }}>
                <Field label="Full Name" value={resumeData.fullName} onChange={v => updateField('fullName', v)} placeholder="Your full name" />
                <Field label="Email" value={resumeData.email} onChange={v => updateField('email', v)} placeholder="email@example.com" />
                <Field label="Phone" value={resumeData.phone} onChange={v => updateField('phone', v)} placeholder="+91 98765 43210" />
                <Field label="Location" value={resumeData.location} onChange={v => updateField('location', v)} placeholder="Mumbai, India" />
              </div>
              <Field label="LinkedIn URL" value={resumeData.linkedinUrl} onChange={v => updateField('linkedinUrl', v)} placeholder="https://linkedin.com/in/..." />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 0.75rem' }}>
                <Field label="GitHub URL" value={resumeData.githubUrl} onChange={v => updateField('githubUrl', v)} placeholder="https://github.com/..." />
                <Field label="Portfolio URL" value={resumeData.portfolioUrl} onChange={v => updateField('portfolioUrl', v)} placeholder="https://yoursite.com" />
              </div>
            </EditorSection>

            {/* Professional Summary */}
            <EditorSection title="Professional Summary" icon={FileText} isOpen={openSections.summary} onToggle={() => toggleSection('summary')} badge="AI">
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.4rem' }}>
                <AISuggestButton onClick={handleAISummary} label="Generate Summary" />
              </div>
              <Field label="" value={resumeData.summary} onChange={v => updateField('summary', v)} placeholder="Write a professional summary or click AI Suggest..." multiline rows={4} />
            </EditorSection>

            {/* Education */}
            <EditorSection title="Education" icon={GraduationCap} isOpen={openSections.education} onToggle={() => toggleSection('education')}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 0.75rem' }}>
                <Field label="Branch / Major" value={resumeData.branch} onChange={v => updateField('branch', v)} />
                <Field label="College / University" value={resumeData.college} onChange={v => updateField('college', v)} />
                <Field label="Passing Year" value={String(resumeData.passingYear)} onChange={v => updateField('passingYear', parseInt(v) || 2026)} />
                <Field label="CGPA" value={String(resumeData.cgpa)} onChange={v => updateField('cgpa', parseFloat(v) || 0)} />
              </div>
            </EditorSection>

            {/* Skills */}
            <EditorSection title="Skills & Certifications" icon={Award} isOpen={openSections.skills} onToggle={() => toggleSection('skills')} badge={`${Object.keys(resumeData.skills).length} Verified`}>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Verified skills are pulled from your HireArchy Skill Matrix. Use AI to add industry keywords.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem' }}>
                {Object.entries(resumeData.skills).map(([skill, level]) => (
                  <span key={skill} style={{
                    fontSize: '0.78rem', padding: '0.3rem 0.65rem', borderRadius: '8px', fontWeight: 600,
                    background: level === 'EXPERT' ? 'rgba(245, 158, 11, 0.12)' : level === 'INTERMEDIATE' ? 'rgba(139, 92, 246, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                    color: level === 'EXPERT' ? '#D97706' : level === 'INTERMEDIATE' ? '#7C3AED' : '#059669',
                    border: `1px solid ${level === 'EXPERT' ? 'rgba(245, 158, 11, 0.3)' : level === 'INTERMEDIATE' ? 'rgba(139, 92, 246, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
                  }}>
                    {TIER_LABELS[level]} {skill}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Additional Keywords</p>
                <AISuggestButton onClick={handleAIKeywords} label="Auto-fill Keywords" />
              </div>
              <Field
                label=""
                value={resumeData.additionalSkills.join(', ')}
                onChange={v => updateField('additionalSkills', v.split(',').map(s => s.trim()).filter(Boolean))}
                placeholder="React, Node.js, Docker, AWS..."
              />
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: '0.3rem' }}>Certifications</p>
              <Field
                label=""
                value={resumeData.certifications.join(', ')}
                onChange={v => updateField('certifications', v.split(',').map(s => s.trim()).filter(Boolean))}
                placeholder="AWS Cloud Practitioner, Google Data Engineer..."
              />
            </EditorSection>

            {/* Projects */}
            <EditorSection title="Projects" icon={Code} isOpen={openSections.projects} onToggle={() => toggleSection('projects')} badge={`${resumeData.projects.length}`}>
              {resumeData.projects.map((proj, idx) => (
                <div key={proj.id} style={{ padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-surface)', background: 'var(--bg-base)', marginBottom: '0.6rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Project {idx + 1}</span>
                    <button type="button" onClick={() => removeProject(proj.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '2px' }}>
                      <Trash2 style={{ width: '14px', height: '14px' }} />
                    </button>
                  </div>
                  <Field label="Name" value={proj.name} onChange={v => updateProject(proj.id, 'name', v)} placeholder="Project name" />
                  <Field label="Description" value={proj.description} onChange={v => updateProject(proj.id, 'description', v)} placeholder="What it does, impact, scale..." multiline rows={2} />
                  <Field label="Tech Stack (comma-separated)" value={proj.techStack.join(', ')} onChange={v => updateProject(proj.id, 'techStack', v.split(',').map(s => s.trim()).filter(Boolean))} placeholder="React, Node.js, MongoDB" />
                  <Field label="Link (optional)" value={proj.link || ''} onChange={v => updateProject(proj.id, 'link', v)} placeholder="https://github.com/..." />
                </div>
              ))}
              <button type="button" onClick={addProject} style={{
                width: '100%', padding: '0.55rem', borderRadius: '10px', border: '1px dashed var(--border-surface)',
                background: 'transparent', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
              }}>
                <Plus style={{ width: '14px', height: '14px' }} /> Add Project
              </button>
            </EditorSection>

            {/* Experience */}
            <EditorSection title="Experience" icon={Briefcase} isOpen={openSections.experience} onToggle={() => toggleSection('experience')} badge={`${resumeData.experiences.length}`}>
              {resumeData.experiences.map((exp, idx) => (
                <div key={exp.id} style={{ padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-surface)', background: 'var(--bg-base)', marginBottom: '0.6rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Experience {idx + 1}</span>
                    <button type="button" onClick={() => removeExperience(exp.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '2px' }}>
                      <Trash2 style={{ width: '14px', height: '14px' }} />
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 0.75rem' }}>
                    <Field label="Role / Title" value={exp.role} onChange={v => updateExperience(exp.id, 'role', v)} placeholder="Software Engineer Intern" />
                    <Field label="Company" value={exp.company} onChange={v => updateExperience(exp.id, 'company', v)} placeholder="Company name" />
                  </div>
                  <Field label="Duration" value={exp.duration} onChange={v => updateExperience(exp.id, 'duration', v)} placeholder="Jun 2025 — Aug 2025" />
                  <Field
                    label="Bullet Points (one per line)"
                    value={exp.bullets.join('\n')}
                    onChange={v => updateExperience(exp.id, 'bullets', v.split('\n').filter(Boolean))}
                    placeholder="Developed REST APIs serving 10K+ requests/day..."
                    multiline rows={3}
                  />
                </div>
              ))}
              <button type="button" onClick={addExperience} style={{
                width: '100%', padding: '0.55rem', borderRadius: '10px', border: '1px dashed var(--border-surface)',
                background: 'transparent', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
              }}>
                <Plus style={{ width: '14px', height: '14px' }} /> Add Experience
              </button>
            </EditorSection>

            {/* Achievements */}
            <EditorSection title="Achievements & Awards" icon={Star} isOpen={openSections.achievements} onToggle={() => toggleSection('achievements')} badge={`${resumeData.achievements.length}`}>
              {resumeData.achievements.map((ach, idx) => (
                <div key={ach.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ flex: 1 }}>
                    <Field label={`Achievement ${idx + 1}`} value={ach.text} onChange={v => updateField('achievements', resumeData.achievements.map(a => a.id === ach.id ? { ...a, text: v } : a))} placeholder="Describe your achievement..." />
                  </div>
                  <button type="button" onClick={() => removeAchievement(ach.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '4px', marginTop: '1.3rem' }}>
                    <Trash2 style={{ width: '14px', height: '14px' }} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={addAchievement} style={{
                width: '100%', padding: '0.55rem', borderRadius: '10px', border: '1px dashed var(--border-surface)',
                background: 'transparent', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
              }}>
                <Plus style={{ width: '14px', height: '14px' }} /> Add Achievement
              </button>
            </EditorSection>
          </div>

          {/* RIGHT: Live Preview Panel */}
          <div style={{ flex: 1, position: 'sticky', top: '1rem' }}>
            {/* Template & Color Controls */}
            <div style={{
              borderRadius: '14px', border: '1px solid var(--border-surface)', background: 'var(--bg-surface)',
              padding: '0.85rem 1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem',
            }}>
              {/* Template Switcher */}
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {(['modern', 'classic', 'minimal'] as TemplateName[]).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTemplate(t)}
                    style={{
                      padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600,
                      cursor: 'pointer', transition: 'all 0.2s', border: 'none',
                      background: template === t ? 'var(--accent-primary)' : 'var(--bg-base)',
                      color: template === t ? '#fff' : 'var(--text-secondary)',
                    }}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              {/* Accent Color Picker */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Palette style={{ width: '14px', height: '14px', color: 'var(--text-muted)' }} />
                {ACCENT_COLORS.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setAccent(c.value)}
                    title={c.label}
                    style={{
                      width: '20px', height: '20px', borderRadius: '50%', background: c.value, border: accent === c.value ? '2px solid var(--text-primary)' : '2px solid transparent',
                      cursor: 'pointer', transition: 'all 0.2s', padding: 0,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Resume Preview */}
            <div
              ref={previewRef}
              style={{
                borderRadius: '14px', border: '1px solid var(--border-surface)', overflow: 'hidden',
                boxShadow: '0 8px 30px rgba(0,0,0,0.08)', background: '#fff',
                transform: 'scale(0.75)', transformOrigin: 'top left',
                width: '133.33%',
              }}
            >
              {renderTemplate()}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ResumeBuilderPage
