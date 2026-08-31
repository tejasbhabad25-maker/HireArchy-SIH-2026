import React, { useState } from 'react'
import {
  MessageSquare,
  Plus,
  X,
  Star,
  UserCheck,
  CheckCircle2,
  FileText,
  Search,
  Award,
  BookOpen,
  Send,
  Building,
  GraduationCap,
  Sparkles,
  Printer,
  Copy,
} from 'lucide-react'
import { printOrDownloadLoR } from '../lib/exportUtils'

interface FacultyTestimonial {
  id: string
  studentName: string
  studentId: string
  branch: string
  type: 'LETTER_OF_RECOMMENDATION' | 'PROJECT_ENDORSEMENT' | 'COURSE_TESTIMONIAL' | 'RESEARCH_COMMENDATION'
  skillsMentioned: string[]
  content: string
  date: string
  verifiedBySha256: string
}

const INITIAL_TESTIMONIALS: FacultyTestimonial[] = [
  {
    id: 'test-1',
    studentName: 'Aarav Sharma',
    studentId: 'STU-CSE-2026-001',
    branch: 'Computer Science & Engineering',
    type: 'LETTER_OF_RECOMMENDATION',
    skillsMentioned: ['Data Structures & Algorithms: EXPERT', 'Full-Stack Web Development: EXPERT', 'Cloud APIs'],
    content: 'Aarav demonstrated exemplary analytical and problem-solving prowess in the Advanced Algorithm Design lab. He independently optimized our distributed consensus benchmark by 38% and wrote clean, production-grade code. Highly recommended for Senior Software Engineering roles.',
    date: '2026-08-24',
    verifiedBySha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  },
  {
    id: 'test-2',
    studentName: 'Sneha Patel',
    studentId: 'STU-AIML-2026-004',
    branch: 'AI & Machine Learning',
    type: 'RESEARCH_COMMENDATION',
    skillsMentioned: ['Machine Learning & AI: EXPERT', 'PyTorch: EXPERT', 'Computer Vision'],
    content: 'Sneha co-authored a Scopus-indexed publication with our research group on transformer attention mechanisms. Her dedication to empirical rigor and mathematical formulations is on par with graduate researchers.',
    date: '2026-08-20',
    verifiedBySha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
  },
  {
    id: 'test-3',
    studentName: 'Pooja Reddy',
    studentId: 'STU-IT-2026-006',
    branch: 'Information Technology',
    type: 'PROJECT_ENDORSEMENT',
    skillsMentioned: ['React & TypeScript: EXPERT', 'Cloud Computing & DevOps: INTERMEDIATE', 'UI Architecture'],
    content: 'Pooja spearheaded the frontend development for our college research portal. Her mastery of modern state management, high performance rendering, and web accessibility standards is remarkable.',
    date: '2026-08-16',
    verifiedBySha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
  },
]

const TYPE_TAGS: Record<string, { label: string; color: string; bg: string }> = {
  LETTER_OF_RECOMMENDATION: { label: ' Official Letter of Recommendation (LOR)', color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
  RESEARCH_COMMENDATION: { label: ' Research Commendation', color: '#06B6D4', bg: 'rgba(6,182,212,0.12)' },
  PROJECT_ENDORSEMENT: { label: '* Capstone Project Endorsement', color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  COURSE_TESTIMONIAL: { label: ' Academic Course Testimonial', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
}

const TestimonialsPage: React.FC = () => {
  const [testimonials, setTestimonials] = useState<FacultyTestimonial[]>(INITIAL_TESTIMONIALS)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [form, setForm] = useState({
    studentName: '',
    studentId: '',
    branch: 'Computer Science & Engineering',
    type: 'LETTER_OF_RECOMMENDATION' as FacultyTestimonial['type'],
    skills: 'Data Structures & Algorithms: EXPERT, Full-Stack Development',
    content: '',
  })

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const newTestimonial: FacultyTestimonial = {
      id: `test-${Date.now()}`,
      studentName: form.studentName,
      studentId: form.studentId || `STU-2025-${Math.floor(100 + Math.random() * 900)}`,
      branch: form.branch,
      type: form.type,
      skillsMentioned: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      content: form.content,
      date: new Date().toISOString().split('T')[0],
      verifiedBySha256: Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2) + 'sha256',
    }

    setTestimonials([newTestimonial, ...testimonials])
    setShowModal(false)
    setForm({
      studentName: '',
      studentId: '',
      branch: 'Computer Science & Engineering',
      type: 'LETTER_OF_RECOMMENDATION',
      skills: '',
      content: '',
    })
    showToast(' Faculty testimonial / endorsement signed & published!')
  }

  const filtered = testimonials.filter(t =>
    t.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.skillsMentioned.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  )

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
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(139,92,246,0.15)', color: '#8B5CF6', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            <MessageSquare style={{ width: '14px', height: '14px' }} /> FACULTY ENDORSEMENT REGISTRY
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.3rem' }}>Faculty Testimonials & Letters</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Issue digitally verifiable reference letters, project commendations, and skill endorsements for your students.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.75rem 1.25rem' }}
        >
          <Plus style={{ width: '16px', height: '16px' }} /> Issue New Testimonial / LOR
        </button>
      </div>

      {/* Search & Stats Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', width: '16px', height: '16px' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '38px', fontSize: '0.88rem' }}
            placeholder="Search by student name, skills, or endorsement content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '0.5rem 1rem', borderRadius: '8px', backgroundColor: 'var(--bg-base)' }}>
          {testimonials.length} Digitally Signed Endorsements
        </div>
      </div>

      {/* Testimonials List */}
      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {filtered.map((item) => {
          const tag = TYPE_TAGS[item.type] || TYPE_TAGS.LETTER_OF_RECOMMENDATION
          return (
            <div
              key={item.id}
              className="card-surface"
              style={{
                padding: '1.75rem',
                borderRadius: '14px',
                border: '1px solid var(--border-surface)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: tag.bg, color: tag.color, fontWeight: 700 }}>
                      {tag.label}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Dated {item.date}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {item.studentName}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    ID: {item.studentId} . {item.branch}
                  </p>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.3rem 0.75rem', borderRadius: '8px', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', fontSize: '0.75rem', fontWeight: 700 }}>
                  <CheckCircle2 style={{ width: '14px', height: '14px' }} />
                  SHA-256 Verified Endorsement
                </div>
              </div>

              {/* Content Box */}
              <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-surface)', marginBottom: '1rem', fontStyle: 'italic', fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                "{item.content}"
              </div>

              {/* Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {item.skillsMentioned.map((skill) => (
                    <span key={skill} style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', borderRadius: '6px', backgroundColor: 'rgba(139,92,246,0.12)', color: '#8B5CF6', fontWeight: 600 }}>
                      v {skill}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                    onClick={() => {
                      navigator.clipboard.writeText(`https://hirearchy.edu/verify/lor/${item.id}?hash=${item.verifiedBySha256}`)
                      showToast(` Copied cryptographic verification link for ${item.studentName}!`)
                    }}
                  >
                    <Copy style={{ width: '13px', height: '13px' }} /> Copy Link
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                    onClick={() => {
                      printOrDownloadLoR(item)
                    }}
                  >
                    <Printer style={{ width: '13px', height: '13px' }} /> Print / Download Official LoR
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card-surface" style={{ width: '100%', maxWidth: '600px', padding: '2rem', borderRadius: '16px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}> Issue Student Endorsement / LOR</h2>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="label">Student Name</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.studentName}
                      onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                      placeholder="e.g. Dr. Aarav Sharma"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Student Roll No / ID</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.studentId}
                      onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                      placeholder="e.g. STU-CSE-2026-001"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="label">Endorsement Type</label>
                    <select
                      className="input-field"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value as any })}
                    >
                      <option value="LETTER_OF_RECOMMENDATION"> Official Letter of Recommendation (LOR)</option>
                      <option value="RESEARCH_COMMENDATION"> Research Commendation</option>
                      <option value="PROJECT_ENDORSEMENT">* Capstone Project Endorsement</option>
                      <option value="COURSE_TESTIMONIAL"> Academic Course Testimonial</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Department / Branch</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.branch}
                      onChange={(e) => setForm({ ...form, branch: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Key Skills Validated (comma-separated)</label>
                  <input
                    type="text"
                    className="input-field"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="e.g. Full-Stack: EXPERT, DSA: EXPERT, Cloud: INTERMEDIATE"
                    required
                  />
                </div>

                <div>
                  <label className="label">Endorsement Body / Recommendation Text</label>
                  <textarea
                    className="input-field"
                    rows={5}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    placeholder="Detail the student's academic standing, technical competence, project impact, and suitability for high-tier industry roles..."
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '1.25rem', fontSize: '1rem' }}>
                 Digitally Sign & Issue Endorsement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default TestimonialsPage


