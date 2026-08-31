import React, { useState } from 'react'
import { useAuthStore } from './stores/authStore'
import { ROLE_THEME_MAP, UserRole } from './stores/themeStore'
import { downloadCSV } from './lib/exportUtils'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import StudentProfilePage from './pages/StudentProfilePage'
import JobsPage from './pages/JobsPage'
import AssessmentPage from './pages/AssessmentPage'
import NOCPage from './pages/NOCPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ResumeBuilderPage from './pages/ResumeBuilderPage'
import CollaborationsPage from './pages/CollaborationsPage'
import TestimonialsPage from './pages/TestimonialsPage'
import AICopilot from './components/ai/AICopilot'

function App() {
  const { isAuthenticated, user } = useAuthStore()
  const activeRole = (user?.role || 'STUDENT') as UserRole
  const themeClass = ROLE_THEME_MAP[activeRole] || 'theme-student'
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [navParam, setNavParam] = useState<string | null>(null)
  const [isExamActive, setIsExamActive] = useState(false)

  const handleNavigate = (page: string, param?: string) => {
    setCurrentPage(page)
    setNavParam(param || null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleExportEcosystemReport = () => {
    const headers = ['Category', 'Metric', 'Current Value', 'Target / Benchmark', 'Verification Status']
    const rows = [
      ['Placements', 'Overall Placement Rate', '88.6%', '85.0%', 'Audited & Verified'],
      ['Placements', 'Average Offered CTC', '₹16.8 LPA', '₹14.0 LPA', 'Verified via NOCs'],
      ['Placements', 'Highest Offered CTC', '₹48.0 LPA', '₹45.0 LPA', 'Verified via Offer Letters'],
      ['Skills Matrix', 'DSA & Algorithms Verified', '92% of Tech Pool', '80%', 'National Proctored Coding Benchmark'],
      ['Skills Matrix', 'Backend & Cloud Verified', '78% of Tech Pool', '70%', 'Standardized Cloud & API Track'],
      ['Competency', 'Verified Skill Pass Rate', '94.2%', '90%', 'Tier-1 Certified Badges'],
      ['Clearance', 'Digital NOCs Issued & Sealed', '142 Certificates', '100% compliant', 'SHA-256 Digital Signatures'],
    ]
    downloadCSV('HireArchy_SIH2026_Placement_Ecosystem_Report', rows, headers)
  }

  const handleCreateAction = () => {
    if (activeRole === 'STUDENT') {
      handleNavigate('noc')
    } else if (activeRole === 'ACADEMICIAN') {
      handleNavigate('collaborations')
    } else {
      handleNavigate('jobs')
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="theme-student">
        <LoginPage onLoginSuccess={() => setCurrentPage('dashboard')} />
      </div>
    )
  }

  // If taking a proctored assessment, isolate into a full-screen standalone environment without Sidebar, Header, or AI Copilot
  if (isExamActive) {
    return (
      <div className="min-h-screen w-full bg-slate-950 text-white font-sans">
        <AssessmentPage
          initialSkillId={navParam}
          onExamActiveChange={setIsExamActive}
        />
      </div>
    )
  }

  return (
    <div className={`${themeClass} app-shell flex min-h-screen font-sans`}>
      {/* Background Glassmorphism Mesh Orbs */}
      <div className="glass-bg-container" aria-hidden="true">
        <div className="glass-orb glass-orb-1" />
        <div className="glass-orb glass-orb-2" />
        <div className="glass-orb glass-orb-3" />
        <div className="glass-orb glass-orb-4" />
      </div>

      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
      <div className="app-main ml-[260px] flex min-h-screen flex-1 flex-col">
        <Header
          onSearch={(query) => {
            if (query && currentPage !== 'jobs') handleNavigate('jobs')
          }}
          onCreateNew={handleCreateAction}
          onFilter={() => handleNavigate('analytics')}
          onExport={handleExportEcosystemReport}
        />
        <main className="page-content flex-1">
          {currentPage === 'dashboard'      && <DashboardPage onNavigate={handleNavigate} />}
          {currentPage === 'profile'        && <StudentProfilePage onNavigate={handleNavigate} onNavigateToTest={(skillId) => handleNavigate('assessments', skillId)} />}
          {currentPage === 'jobs'           && <JobsPage />}
          {currentPage === 'assessments'    && <AssessmentPage initialSkillId={navParam} onExamActiveChange={setIsExamActive} />}
          {currentPage === 'noc'            && <NOCPage />}
          {currentPage === 'analytics'      && <AnalyticsPage />}
          {currentPage === 'collaborations' && <CollaborationsPage />}
          {currentPage === 'testimonials'   && <TestimonialsPage />}
          {currentPage === 'resume'         && <ResumeBuilderPage />}
        </main>
      </div>
      {/* Floating AI Copilot — visible on normal pages, completely removed during proctored exams */}
      <AICopilot />
    </div>
  )
}

export default App
