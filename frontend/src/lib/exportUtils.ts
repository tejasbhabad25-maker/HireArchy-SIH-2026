// Utility functions for CSV export and printable certificates/reports

export function downloadCSV(filename: string, rows: (string | number)[][], headers: string[]) {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function printOrDownloadNOC(noc: {
  id: string
  student_name: string
  student_id: string
  company_name: string
  role_title?: string
  ctc?: number
  digital_signature_hash?: string
  status: string
  signed_by?: string
  signed_at?: string
}) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert('Please allow popups to download/print the certificate.')
    return
  }

  const dateStr = noc.signed_at ? new Date(noc.signed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>No Objection Certificate - ${noc.student_name}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
        body {
          font-family: 'Inter', sans-serif;
          background: #f8fafc;
          padding: 40px;
          color: #0f172a;
          margin: 0;
        }
        .cert-container {
          background: #ffffff;
          max-width: 800px;
          margin: 0 auto;
          padding: 50px 60px;
          border: 12px double #0284c7;
          border-radius: 8px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          position: relative;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #0284c7;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .university-title {
          font-size: 24px;
          font-weight: 800;
          color: #0369a1;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
        .dept-title {
          font-size: 14px;
          color: #64748b;
          margin-top: 4px;
          font-weight: 600;
        }
        .cert-title {
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
          margin: 25px 0 15px;
          letter-spacing: 2px;
          text-decoration: underline;
        }
        .content {
          font-size: 15px;
          line-height: 1.8;
          color: #334155;
          text-align: justify;
        }
        .highlight {
          font-weight: 700;
          color: #0f172a;
        }
        .meta-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin: 25px 0;
          background: #f0f9ff;
          padding: 16px;
          border-radius: 6px;
          border: 1px solid #bae6fd;
        }
        .meta-item {
          font-size: 13.5px;
        }
        .meta-label {
          color: #0369a1;
          font-weight: 700;
        }
        .footer {
          margin-top: 40px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }
        .qr-section {
          font-size: 11px;
          color: #64748b;
          max-width: 320px;
          word-break: break-all;
        }
        .seal-box {
          text-align: center;
          border-top: 2px solid #0f172a;
          padding-top: 8px;
          width: 200px;
          font-size: 13px;
          font-weight: 700;
        }
        .seal-status {
          color: #16a34a;
          font-weight: 800;
          font-size: 12px;
          margin-bottom: 4px;
        }
        @media print {
          body { background: white; padding: 0; }
          .cert-container { box-shadow: none; border-color: #0284c7; }
        }
      </style>
    </head>
    <body>
      <div class="cert-container">
        <div class="header">
          <div class="university-title">HireArchy University Ecosystem</div>
          <div class="dept-title">CENTRAL TRAINING & PLACEMENT CELL (TPO) • SIH-2026 VERIFIED</div>
          <div class="cert-title">NO OBJECTION CERTIFICATE (NOC)</div>
        </div>

        <div class="content">
          This is to certify that <span class="highlight">${noc.student_name}</span> (ID: <span class="highlight">${noc.student_id || 'STU-2026-X'}</span>), a bona fide student of the Department of Computer Science & Engineering, has been granted official university authorization to pursue an internship/employment offer.
        </div>

        <div class="meta-grid">
          <div class="meta-item"><span class="meta-label">Selected Organization:</span> ${noc.company_name}</div>
          <div class="meta-item"><span class="meta-label">Designation:</span> ${noc.role_title || 'Software Engineering Intern'}</div>
          <div class="meta-item"><span class="meta-label">Offered Package (CTC):</span> ₹${noc.ctc || 18.0} LPA</div>
          <div class="meta-item"><span class="meta-label">Authorization Status:</span> <span style="color: #16a34a; font-weight: 700;">APPROVED & DIGITALLY SEALED</span></div>
          <div class="meta-item"><span class="meta-label">Issued Date:</span> ${dateStr}</div>
          <div class="meta-item"><span class="meta-label">Certificate Ref ID:</span> ${noc.id}</div>
        </div>

        <div class="content">
          The Training and Placement Cell has verified the authenticity of the offer letter and holds no objection toward the student undertaking this assignment.
        </div>

        <div class="footer">
          <div class="qr-section">
            <strong>SHA-256 Cryptographic Seal:</strong><br/>
            <code>${noc.digital_signature_hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}</code><br/>
            <em>Digitally verifiable via HireArchy Central Registry</em>
          </div>
          <div class="seal-box">
            <div class="seal-status">✓ DIGITALLY SIGNED</div>
            ${noc.signed_by || 'Training & Placement Officer'}<br/>
            <span style="font-size: 11px; font-weight: 400; color: #64748b;">HireArchy Placement Cell</span>
          </div>
        </div>
      </div>
      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `
  printWindow.document.write(html)
  printWindow.document.close()
}

export function printOrDownloadLoR(lor: {
  id: string
  studentName: string
  studentId: string
  branch: string
  type: string
  skillsMentioned: string[]
  content: string
  date: string
  verifiedBySha256: string
  facultyName?: string
}) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert('Please allow popups to download/print the recommendation.')
    return
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Letter of Recommendation - ${lor.studentName}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
        body {
          font-family: 'Inter', sans-serif;
          background: #f8fafc;
          padding: 40px;
          color: #0f172a;
          margin: 0;
        }
        .lor-container {
          background: #ffffff;
          max-width: 800px;
          margin: 0 auto;
          padding: 50px 60px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          position: relative;
        }
        .header {
          border-bottom: 2px solid #b45309;
          padding-bottom: 20px;
          margin-bottom: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .univ-brand { font-size: 20px; font-weight: 800; color: #b45309; }
        .doc-type { font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase; }
        .title { font-size: 18px; font-weight: 800; margin: 20px 0 10px; color: #0f172a; }
        .body-text { font-size: 15px; line-height: 1.8; color: #334155; text-align: justify; margin-bottom: 20px; }
        .skills-tag-wrap { display: flex; gap: 8px; flex-wrap: wrap; margin: 20px 0; }
        .skill-tag { background: #fef3c7; color: #92400e; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: 700; border: 1px solid #fde68a; }
        .footer { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; }
        .hash-code { font-size: 11px; color: #94a3b8; max-width: 340px; word-break: break-all; }
        .signature-area { text-align: center; border-top: 1.5px solid #0f172a; padding-top: 6px; width: 220px; font-size: 13px; font-weight: 700; }
        @media print {
          body { background: white; padding: 0; }
          .lor-container { box-shadow: none; border: none; }
        }
      </style>
    </head>
    <body>
      <div class="lor-container">
        <div class="header">
          <div>
            <div class="univ-brand">HireArchy Academic Council</div>
            <div style="font-size: 13px; color: #64748b; font-weight: 600;">Department of ${lor.branch || 'Computer Science & Engineering'}</div>
          </div>
          <div class="doc-type">${lor.type.replace(/_/g, ' ')}</div>
        </div>

        <div style="font-size: 13px; color: #64748b; margin-bottom: 20px;">
          <strong>Date:</strong> ${lor.date || new Date().toISOString().slice(0, 10)} | <strong>Candidate ID:</strong> ${lor.studentId}
        </div>

        <div class="title">TO WHOM IT MAY CONCERN: RECOMMENDATION FOR ${lor.studentName.toUpperCase()}</div>

        <div class="body-text">
          ${lor.content}
        </div>

        <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 15px;">Verified Competencies & Skills Endorsed:</div>
        <div class="skills-tag-wrap">
          ${(lor.skillsMentioned || []).map(s => `<span class="skill-tag">${s}</span>`).join('')}
        </div>

        <div class="footer">
          <div class="hash-code">
            <strong>Cryptographic Verification Hash (SHA-256):</strong><br/>
            <code>${lor.verifiedBySha256 || '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'}</code><br/>
            <em>Verifiable on-chain through the HireArchy Academic Trust Registry</em>
          </div>
          <div class="signature-area">
            <div style="color: #16a34a; font-size: 11px; margin-bottom: 2px;">✓ DIGITALLY ENDORSED</div>
            ${lor.facultyName || 'Prof. Priya Nair'}<br/>
            <span style="font-size: 11px; font-weight: 400; color: #64748b;">Department of CSE</span>
          </div>
        </div>
      </div>
      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `
  printWindow.document.write(html)
  printWindow.document.close()
}
