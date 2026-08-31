import React, { useState } from 'react'
import {
  FlaskConical,
  Plus,
  X,
  Users,
  Calendar,
  DollarSign,
  FileText,
  Search,
  CheckCircle2,
  Send,
  Building,
  GraduationCap,
  Sparkles,
  BookOpen,
  Briefcase,
  Layers,
} from 'lucide-react'

interface CollaborationOpening {
  id: string
  title: string
  category: 'RESEARCH_PAPER' | 'FUNDED_PROJECT' | 'INHOUSE_INTERNSHIP' | 'PHD_SUPERVISION'
  domain: string
  stipendOrFunding: string
  eligibility: string
  description: string
  deadline: string
  applicantCount: number
  postedDate: string
  status: 'ACTIVE' | 'CLOSED'
}

const INITIAL_OPENINGS: CollaborationOpening[] = [
  {
    id: 'collab-ai-1',
    title: 'Multimodal AI Knowledge Graphs & Semantic Code Search',
    category: 'FUNDED_PROJECT',
    domain: 'Artificial Intelligence / NLP',
    stipendOrFunding: '₹22,000 / month (Govt / Industry Research Grant)',
    eligibility: 'B.Tech / M.Tech students with Python, PyTorch & Vector DB proficiency',
    description: 'National Research Initiative building semantic knowledge representations and embedding graphs for developer code repositories and real-time AST analysis.',
    deadline: 'Oct 15, 2026',
    applicantCount: 18,
    postedDate: '2026-08-26',
    status: 'ACTIVE',
  },
  {
    id: 'collab-robotics-2',
    title: 'Autonomous Drone Perception & Embedded Edge Visual Odometry',
    category: 'RESEARCH_PAPER',
    domain: 'Robotics & Computer Vision',
    stipendOrFunding: 'IEEE / CVPR Publication Grant + Hardware Access',
    eligibility: 'CSE / ECE / Mechanical students with ROS2 & OpenCV experience',
    description: 'Multi-institutional study with IISc and DRDO evaluating real-time spatial SLAM and obstacle avoidance on resource-constrained embedded microcontrollers.',
    deadline: 'Sep 30, 2026',
    applicantCount: 11,
    postedDate: '2026-08-24',
    status: 'ACTIVE',
  },
  {
    id: 'collab-fdp-3',
    title: 'Faculty Development Program (FDP) & Industrial Sabbatical Fellowship',
    category: 'INHOUSE_INTERNSHIP',
    domain: 'Cloud Architecture & Microservices (FDP Track)',
    stipendOrFunding: '₹35,000 / month + AICTE Sabbatical Allowance',
    eligibility: 'Faculty Members & Senior Academicians across Engineering Colleges',
    description: 'Industry-immersion sabbatical for academicians to master cloud-native container orchestration, distributed microservices, and AI deployment pipelines.',
    deadline: 'Oct 10, 2026',
    applicantCount: 9,
    postedDate: '2026-08-25',
    status: 'ACTIVE',
  },
  {
    id: 'collab-1',
    title: 'Distributed Systems & Consensual Algorithms in Edge IoT',
    category: 'RESEARCH_PAPER',
    domain: 'Distributed Systems / Cloud',
    stipendOrFunding: 'IEEE Publication Fee Covered',
    eligibility: '3rd & 4th Year Students with OS & CN: EXPERT',
    description: 'Looking for 2 student researchers to co-author a Scopus Q1 paper on Raft-based consensus mechanisms in resource-constrained IoT clusters.',
    deadline: 'Sep 25, 2026',
    applicantCount: 7,
    postedDate: '2026-08-20',
    status: 'ACTIVE',
  },
  {
    id: 'collab-2',
    title: 'SERB-DST Funded In-House Research Assistantship',
    category: 'INHOUSE_INTERNSHIP',
    domain: 'Deep Learning & Multimodal LLMs',
    stipendOrFunding: 'Rs.18,000 / month',
    eligibility: 'CGPA  8.5, Python & ML: EXPERT, 2nd-4th Year',
    description: '6-month funded research internship in our AI lab working on Indian Language Speech-to-Text architectures. Certificate + Letter of Recommendation provided.',
    deadline: 'Oct 05, 2026',
    applicantCount: 14,
    postedDate: '2026-08-22',
    status: 'ACTIVE',
  },
  {
    id: 'collab-3',
    title: 'Smart Campus Micro-Grid Optimization using Reinforcement Learning',
    category: 'FUNDED_PROJECT',
    domain: 'IoT & CleanTech',
    stipendOrFunding: 'Rs.12,000 / month + Lab Equipment',
    eligibility: 'Electrical / CSE / ECE students with IoT/Robotics badge',
    description: 'Industry-sponsored capstone project with Schneider Electric. Selected students will deploy physical sensors across college campus buildings.',
    deadline: 'Sep 18, 2026',
    applicantCount: 9,
    postedDate: '2026-08-15',
    status: 'ACTIVE',
  },
  {
    id: 'collab-4',
    title: 'Joint PhD / Master Thesis Co-Supervision on Post-Quantum Cryptography',
    category: 'PHD_SUPERVISION',
    domain: 'Cybersecurity & Cryptography',
    stipendOrFunding: 'Institutional Fellowship Available',
    eligibility: 'Master / Direct PhD aspirants with strong Discrete Math background',
    description: 'Co-supervising research on Lattice-based cryptography with partner researchers from IISc Bangalore.',
    deadline: 'Oct 30, 2026',
    applicantCount: 3,
    postedDate: '2026-08-10',
    status: 'ACTIVE',
  },
]

const CATEGORY_TAGS: Record<string, { label: string; color: string; bg: string }> = {
  RESEARCH_PAPER: { label: ' Research Paper', color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
  FUNDED_PROJECT: { label: ' Funded Project', color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  INHOUSE_INTERNSHIP: { label: ' In-House Internship', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  PHD_SUPERVISION: { label: ' PhD / Thesis', color: '#06B6D4', bg: 'rgba(6,182,212,0.12)' },
}

const CollaborationsPage: React.FC = () => {
  const [openings, setOpenings] = useState<CollaborationOpening[]>(INITIAL_OPENINGS)
  const [filterCategory, setFilterCategory] = useState<string>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '',
    category: 'RESEARCH_PAPER' as CollaborationOpening['category'],
    domain: '',
    stipendOrFunding: '',
    eligibility: '',
    description: '',
    deadline: '',
  })

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const newOpening: CollaborationOpening = {
      id: `collab-${Date.now()}`,
      title: form.title,
      category: form.category,
      domain: form.domain || 'Computer Science',
      stipendOrFunding: form.stipendOrFunding || 'Certificate & LOR',
      eligibility: form.eligibility || 'All interested students',
      description: form.description,
      deadline: form.deadline || 'Rolling basis',
      applicantCount: 0,
      postedDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
    }

    setOpenings([newOpening, ...openings])
    setShowModal(false)
    setForm({
      title: '',
      category: 'RESEARCH_PAPER',
      domain: '',
      stipendOrFunding: '',
      eligibility: '',
      description: '',
      deadline: '',
    })
    showToast(' Collaboration opening published successfully!')
  }

  const filtered = openings.filter(o => {
    const matchesSearch = o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCat = filterCategory === 'ALL' || o.category === filterCategory
    return matchesSearch && matchesCat
  })

  return (
    <div>
      {/* Toast Notification */}
      {toast && (
        <div style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 200, padding: '0.85rem 1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-surface)', boxShadow: '0 8px 30px rgba(0,0,0,0.3)', fontWeight: 600, fontSize: '0.9rem' }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(245,158,11,0.15)', color: '#F59E0B', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            <FlaskConical style={{ width: '14px', height: '14px' }} /> ACADEMIC COLLABORATION HUB
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.3rem' }}>Research & In-House Internships</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Publish research paper co-authorships, sponsored lab projects, student RA positions, and thesis mentorships.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.75rem 1.25rem' }}
        >
          <Plus style={{ width: '16px', height: '16px' }} /> Post Collaboration Opening
        </button>
      </div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Active Openings', value: openings.length, icon: FlaskConical, color: '#F59E0B' },
          { label: 'Student Applicants', value: openings.reduce((acc, o) => acc + o.applicantCount, 0), icon: Users, color: '#8B5CF6' },
          { label: 'Funded Positions', value: openings.filter(o => o.category === 'FUNDED_PROJECT' || o.category === 'INHOUSE_INTERNSHIP').length, icon: DollarSign, color: '#10B981' },
          { label: 'Paper Collaborations', value: openings.filter(o => o.category === 'RESEARCH_PAPER').length, icon: BookOpen, color: '#06B6D4' },
        ].map(kpi => (
          <div key={kpi.label} className="card-surface" style={{ padding: '1.25rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{kpi.label}</span>
              <kpi.icon style={{ width: '16px', height: '16px', color: kpi.color }} />
            </div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', width: '16px', height: '16px' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '38px', fontSize: '0.88rem' }}
            placeholder="Search by topic, domain, or skills needed..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="input-field"
          style={{ width: '220px', fontSize: '0.88rem' }}
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="ALL">All Categories</option>
          <option value="RESEARCH_PAPER"> Research Papers</option>
          <option value="INHOUSE_INTERNSHIP"> In-House Internships</option>
          <option value="FUNDED_PROJECT"> Funded Projects</option>
          <option value="PHD_SUPERVISION"> PhD / Thesis Supervision</option>
        </select>
      </div>

      {/* Openings Grid */}
      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {filtered.map((opening) => {
          const cat = CATEGORY_TAGS[opening.category] || CATEGORY_TAGS.RESEARCH_PAPER
          return (
            <div
              key={opening.id}
              className="card-surface"
              style={{
                padding: '1.75rem',
                borderRadius: '14px',
                border: '1px solid var(--border-surface)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '1.5rem',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <div style={{ flex: 1, minWidth: '300px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: cat.bg, color: cat.color, fontWeight: 700 }}>
                    {cat.label}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#F59E0B', fontWeight: 600 }}>
                     {opening.domain}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Posted {opening.postedDate}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  {opening.title}
                </h3>

                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1rem' }}>
                  {opening.description}
                </p>

                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.82rem', flexWrap: 'wrap', color: 'var(--text-secondary)' }}>
                  <span> Grant/Stipend: <strong style={{ color: '#10B981' }}>{opening.stipendOrFunding}</strong></span>
                  <span> Eligibility: <strong style={{ color: 'var(--text-primary)' }}>{opening.eligibility}</strong></span>
                  <span> Deadline: <strong style={{ color: '#EF4444' }}>{opening.deadline}</strong></span>
                </div>
              </div>

              {/* Action Column */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem', minWidth: '160px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(139,92,246,0.12)', color: '#8B5CF6', fontWeight: 700, fontSize: '0.8rem' }}>
                    <Users style={{ width: '13px', height: '13px' }} />
                    {opening.applicantCount} Student Applicants
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="btn-primary"
                    style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
                    onClick={() => showToast(` Viewing ${opening.applicantCount} applicants for "${opening.title}"`)}
                  >
                    View Applicants
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ fontSize: '0.82rem', padding: '0.45rem 0.75rem' }}
                    onClick={() => {
                      setOpenings(openings.filter(o => o.id !== opening.id))
                      showToast(' Opening closed.')
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <FlaskConical style={{ width: '40px', height: '40px', margin: '0 auto 1rem', opacity: 0.4 }} />
            <p style={{ marginBottom: '1rem' }}>No collaboration openings found.</p>
            <button className="btn-primary" onClick={() => setShowModal(true)}>Post First Opening →</button>
          </div>
        )}
      </div>

      {/* Post Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card-surface" style={{ width: '100%', maxWidth: '600px', padding: '2rem', borderRadius: '16px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}> Post Collaboration Opening</h2>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <label className="label">Title / Project Topic</label>
                  <input
                    type="text"
                    className="input-field"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. LLM Reasoning Optimizations for Autonomous Agents"
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="label">Category</label>
                    <select
                      className="input-field"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                    >
                      <option value="RESEARCH_PAPER"> Research Paper Co-Authorship</option>
                      <option value="INHOUSE_INTERNSHIP"> In-House Student Internship</option>
                      <option value="FUNDED_PROJECT"> Funded Research Project</option>
                      <option value="PHD_SUPERVISION"> PhD / Thesis Mentorship</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Domain / Specialization</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.domain}
                      onChange={(e) => setForm({ ...form, domain: e.target.value })}
                      placeholder="e.g. Artificial Intelligence, VLSI, IoT"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="label">Grant / Stipend / Incentive</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.stipendOrFunding}
                      onChange={(e) => setForm({ ...form, stipendOrFunding: e.target.value })}
                      placeholder="e.g. Rs.15,000/mo or Paper Fee Paid"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Application Deadline</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.deadline}
                      onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                      placeholder="e.g. Oct 15, 2026"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Eligibility & Required Verified Skills</label>
                  <input
                    type="text"
                    className="input-field"
                    value={form.eligibility}
                    onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                    placeholder="e.g. 3rd/4th Year, CGPA  8.0, Python: EXPERT"
                    required
                  />
                </div>

                <div>
                  <label className="label">Project Scope & Expectations</label>
                  <textarea
                    className="input-field"
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe research goals, deliverables, and student roles..."
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '1.25rem', fontSize: '1rem' }}>
                 Publish Collaboration Opening
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CollaborationsPage
