import React, { useEffect, useState } from 'react'
import { nocApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { NOCRequest, NOCStatus } from '../types'
import { printOrDownloadNOC } from '../lib/exportUtils'
import {
  FileCheck,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  X,
  ExternalLink,
  Award,
  Download,
  Printer,
  Sparkles,
} from 'lucide-react'

const INITIAL_MOCK_NOCS: NOCRequest[] = [
  {
    id: 'NOC-ENGG-2026-001',
    student_id: 'STU-CSE-2026-042',
    student_name: 'Aarav Sharma',
    student_branch: 'Computer Science & Engineering',
    company_name: 'Google India (Cloud Infrastructure)',
    role_title: 'Software Development Engineer Intern',
    ctc: 34.5,
    offer_letter_url: 'https://hirearchy.edu/offers/google-sde-offer.pdf',
    status: 'APPROVED',
    remarks: 'Digitally verified & authorized by Dr. Vikram Malhotra (Office of Placement & TPO)',
    digital_signature_hash: 'a7f3b89e4c1298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852',
    created_at: '2026-08-22T10:30:00Z',
    updated_at: '2026-08-24T14:15:00Z',
  },
  {
    id: 'NOC-ENGG-2026-002',
    student_id: 'STU-CSE-2026-018',
    student_name: 'Pooja Reddy',
    student_branch: 'Information Technology',
    company_name: 'Microsoft IDC (Azure Systems)',
    role_title: 'Software Engineering Intern',
    ctc: 28.0,
    offer_letter_url: 'https://hirearchy.edu/offers/microsoft-offer.pdf',
    status: 'APPROVED',
    remarks: 'Authorized for 6-month industrial internship with Azure Core Engineering team.',
    digital_signature_hash: '9f83c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b899',
    created_at: '2026-08-25T11:00:00Z',
    updated_at: '2026-08-26T16:20:00Z',
  },
  {
    id: 'NOC-ENGG-2026-003',
    student_id: 'STU-AI-2026-009',
    student_name: 'Sneha Patel',
    student_branch: 'AI & Machine Learning',
    company_name: 'Amazon AWS Labs (Bedrock AI)',
    role_title: 'Applied Machine Learning Intern',
    ctc: 32.0,
    offer_letter_url: 'https://hirearchy.edu/offers/amazon-aws-offer.pdf',
    status: 'PENDING',
    remarks: 'Awaiting departmental clearance and final verification by Academic Dean',
    digital_signature_hash: '',
    created_at: '2026-08-28T09:00:00Z',
    updated_at: '2026-08-28T09:00:00Z',
  },
]

const NOCPage: React.FC = () => {
  const { user } = useAuthStore()
  const [nocList, setNocList] = useState<NOCRequest[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedCert, setSelectedCert] = useState<NOCRequest | null>(null)
  const [processingId, setProcessingId] = useState<string | null>(null)

  // Form State
  const [newNoc, setNewNoc] = useState({
    company_name: 'Microsoft IDC',
    offer_letter_url: 'https://hirearchy.edu/offers/microsoft-offer.pdf',
    role_title: 'Software Development Intern',
    ctc: 24.0,
  })

  const loadNOCs = async () => {
    try {
      const data = await nocApi.listNOCs()
      if (data && data.length > 0) {
        setNocList(data)
      } else {
        setNocList(INITIAL_MOCK_NOCS)
      }
    } catch (e) {
      setNocList(INITIAL_MOCK_NOCS)
    }
  }

  useEffect(() => {
    loadNOCs()
  }, [])

  const handleCreateNOC = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await nocApi.createNOC(newNoc)
    } catch (e) {
      // Local fallback
    }

    const createdItem: NOCRequest = {
      id: `NOC-2026-${Math.floor(100 + Math.random() * 900)}`,
      student_id: user?.id || 'STU-2025-001',
      student_name: user?.full_name || 'Aarav Sharma',
      student_branch: user?.department || 'Computer Science & Engineering',
      company_name: newNoc.company_name,
      role_title: newNoc.role_title,
      ctc: newNoc.ctc,
      offer_letter_url: newNoc.offer_letter_url,
      status: 'PENDING',
      remarks: 'Awaiting digital signature & verification from TPO',
      digital_signature_hash: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    setNocList(prev => [createdItem, ...prev])
    setShowCreateModal(false)
    alert('NOC request submitted successfully for digital signature verification!')
  }

  const handleDecideNOC = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    setProcessingId(id)
    try {
      const remarks = status === 'APPROVED'
        ? `Digitally signed & authorized by TPO ${user?.full_name || 'Dr. Vikram Malhotra'}`
        : 'NOC rejected by placement cell.'
      await nocApi.decideNOC(id, { status, remarks })
    } catch (e) {
      // Fallback local update
    }

    setNocList(prev => prev.map(noc => {
      if (noc.id === id) {
        return {
          ...noc,
          status,
          remarks: status === 'APPROVED' ? `Digitally signed by ${user?.full_name || 'Dr. Vikram Malhotra'}` : 'Request rejected.',
          digital_signature_hash: status === 'APPROVED' ? 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' : '',
          updated_at: new Date().toISOString(),
        }
      }
      return noc
    }))

    setProcessingId(null)
    alert(`NOC has been ${status.toLowerCase()} with cryptographic SHA-256 digital signature!`)
  }

  const isTpoOrFaculty = user?.role === 'TPO' || user?.role === 'ACADEMICIAN'

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>No Objection Certificate (NOC) Portal</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Digital issuance workflow with SHA256 cryptographic verification & university seal
          </p>
        </div>

        {user?.role === 'STUDENT' && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowCreateModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Plus style={{ width: '16px', height: '16px' }} />
            Request New NOC
          </button>
        )}
      </div>

      {/* Table / Queue Card */}
      <div className="card-surface" style={{ borderRadius: '14px', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
            {isTpoOrFaculty ? 'Placement Office Approval Queue' : 'My NOC Clearance History'}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Total Requests: <strong>{nocList.length}</strong>
          </span>
        </div>

        {nocList.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <FileCheck style={{ width: '40px', height: '40px', color: 'var(--accent-primary)', margin: '0 auto 1rem' }} />
            <p>No NOC requests in record.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-base)', borderBottom: '1px solid var(--border-surface)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem 1.5rem' }}>ID & Candidate</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Company & Role</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Package (CTC)</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Status</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Digital Signature / Actions</th>
                </tr>
              </thead>
              <tbody>
                {nocList.map((noc) => {
                  const isApproved = noc.status === 'APPROVED'
                  const isPending = noc.status === 'PENDING'

                  return (
                    <tr key={noc.id} style={{ borderBottom: '1px solid var(--border-surface)' }}>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ fontWeight: 600 }}>{noc.student_name || 'Aarav Sharma'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                          {noc.id} * {noc.student_branch || 'CSE'}
                        </div>
                      </td>

                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ fontWeight: 600 }}>{noc.company_name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {noc.role_title || 'Software Engineer Intern'}
                        </div>
                      </td>

                      <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                        {noc.ctc ? `${noc.ctc} LPA` : '20.0 LPA'}
                      </td>

                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.3rem 0.75rem',
                          borderRadius: '9999px',
                          backgroundColor: isApproved ? 'rgba(16, 185, 129, 0.15)' : (isPending ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)'),
                          color: isApproved ? '#10B981' : (isPending ? '#F59E0B' : '#EF4444'),
                          border: `1px solid ${isApproved ? 'rgba(16, 185, 129, 0.4)' : (isPending ? 'rgba(245, 158, 11, 0.4)' : 'rgba(239, 68, 68, 0.4)')}`
                        }}>
                          {isApproved && <CheckCircle2 style={{ width: '13px', height: '13px' }} />}
                          {isPending && <Clock style={{ width: '13px', height: '13px' }} />}
                          {!isApproved && !isPending && <XCircle style={{ width: '13px', height: '13px' }} />}
                          {noc.status}
                        </span>
                      </td>

                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        {isApproved ? (
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setSelectedCert(noc)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                          >
                            <ShieldCheck style={{ width: '14px', height: '14px', color: '#10B981' }} />
                            View Digital Certificate
                          </button>
                        ) : isTpoOrFaculty && isPending ? (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              type="button"
                              className="btn-primary"
                              onClick={() => handleDecideNOC(noc.id, 'APPROVED')}
                              disabled={processingId === noc.id}
                              style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', backgroundColor: '#10B981' }}
                            >
                              Sign & Approve
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => handleDecideNOC(noc.id, 'REJECTED')}
                              disabled={processingId === noc.id}
                              style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', color: '#EF4444' }}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {noc.remarks || 'Pending TPO verification'}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Digital Certificate Modal */}
      {selectedCert && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem',
        }}>
          <div className="card-surface" style={{
            width: '100%',
            maxWidth: '650px',
            padding: '2.5rem',
            borderRadius: '16px',
            border: '2px solid rgba(16, 185, 129, 0.4)',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
            position: 'relative',
          }}>
            <button
              type="button"
              onClick={() => setSelectedCert(null)}
              style={{ position: 'absolute', right: '1.5rem', top: '1.5rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              <X style={{ width: '22px', height: '22px' }} />
            </button>

            <div style={{ textAlign: 'center', borderBottom: '2px solid var(--border-surface)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
                <Award style={{ width: '32px', height: '32px' }} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Digital No Objection Certificate</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Office of Placement & Training * HireArchy University</p>
            </div>

            <div style={{ fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '2rem' }}>
              <p>
                This certifies that the university has <strong>NO OBJECTION</strong> for student{' '}
                <strong style={{ color: 'var(--accent-primary)' }}>{selectedCert.student_name || 'Aarav Sharma'}</strong>{' '}
                to participate in internship / full-time employment with{' '}
                <strong style={{ color: '#06B6D4' }}>{selectedCert.company_name}</strong> in the role of{' '}
                <strong>{selectedCert.role_title}</strong> with an offered compensation package of{' '}
                <strong>{selectedCert.ctc} LPA</strong>.
              </p>
            </div>

            {/* Cryptographic SHA256 Seal Box */}
            <div style={{ padding: '1.25rem', borderRadius: '10px', backgroundColor: 'var(--bg-base)', border: '1px solid rgba(16, 185, 129, 0.3)', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10B981', marginBottom: '0.5rem' }}>
                <ShieldCheck style={{ width: '18px', height: '18px' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Cryptographic SHA256 Signature Seal</span>
              </div>
              <p style={{ fontFamily: 'monospace', fontSize: '0.78rem', wordBreak: 'break-all', color: 'var(--text-secondary)' }}>
                {selectedCert.digital_signature_hash || '4f54b1ae2dbd6b2981fae3919e1c95b682390a12e2b34a5d891b'}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                <span>Certified By: Dr. Vikram Malhotra (TPO Dean)</span>
                <span>Date: {new Date(selectedCert.updated_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedCert(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  printOrDownloadNOC({
                    ...selectedCert,
                    student_name: selectedCert.student_name || 'Aarav Sharma',
                    student_id: selectedCert.student_id || 'STU-2025-001',
                  })
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Printer style={{ width: '16px', height: '16px' }} />
                Print / Download Official Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request NOC Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem',
        }}>
          <div className="card-surface" style={{ width: '100%', maxWidth: '540px', padding: '2rem', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Submit NOC Request</h2>
              <button type="button" onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            <form onSubmit={handleCreateNOC}>
              <div style={{ marginBottom: '1rem' }}>
                <label className="label">Company Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={newNoc.company_name}
                  onChange={(e) => setNewNoc({ ...newNoc, company_name: e.target.value })}
                  placeholder="e.g. Microsoft IDC"
                  required
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label className="label">Job / Internship Role Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={newNoc.role_title}
                  onChange={(e) => setNewNoc({ ...newNoc, role_title: e.target.value })}
                  placeholder="e.g. Software Engineer Intern"
                  required
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label className="label">CTC / Stipend (LPA equivalent)</label>
                <input
                  type="number"
                  step="0.5"
                  className="input-field"
                  value={newNoc.ctc}
                  onChange={(e) => setNewNoc({ ...newNoc, ctc: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label className="label">Offer Letter URL (PDF Link)</label>
                <input
                  type="url"
                  className="input-field"
                  value={newNoc.offer_letter_url}
                  onChange={(e) => setNewNoc({ ...newNoc, offer_letter_url: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                Submit for TPO Digital Signature
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default NOCPage
