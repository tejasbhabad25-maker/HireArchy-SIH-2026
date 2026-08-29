import React, { useState } from 'react'
import { useAuthStore } from './stores/authStore'
import { ROLE_THEME_MAP, UserRole } from './stores/themeStore'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import StudentProfilePage from './pages/StudentProfilePage'
import JobsPage from './pages/JobsPage'
import AssessmentPage from './pages/AssessmentPage'
import NOCPage from './pages/NOCPage'
import AnalyticsPage from './pages/AnalyticsPage'
import CollaborationsPage from './pages/CollaborationsPage'
import TestimonialsPage from './pages/TestimonialsPage'

function App() {
  const { isAuthenticated, user } = useAuthStore()

  // Automatically lock the theme to the role palette
  const activeRole = (user?.role || 'STUDENT') as UserRole
  const themeClass = ROLE_THEME_MAP[activeRole] || 'theme-student'

  const [currentPage, setCurrentPage] = useState('dashboard')
  const [navParam, setNavParam] = useState<string | null>(null)

  const handleNavigate = (page: string, param?: string) => {
    setCurrentPage(page)
    setNavParam(param || null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // If not logged in, render the login & demo portal
  if (!isAuthenticated) {
    return (
      <div className="theme-student">
        <LoginPage onLoginSuccess={() => setCurrentPage('dashboard')} />
      </div>
    )
  }

  return (
    <div className={themeClass} style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* Sidebar Navigation */}
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />

      {/* Main Content Area */}
      <div style={{ marginLeft: '250px', flex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Header />

        <main style={{ flex: 1, padding: '2rem 2.5rem', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
          {currentPage === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
          {currentPage === 'profile' && <StudentProfilePage onNavigateToTest={(skillId) => handleNavigate('assessments', skillId)} />}
          {currentPage === 'jobs' && <JobsPage />}
          {currentPage === 'assessments' && <AssessmentPage initialSkillId={navParam} />}
          {currentPage === 'noc' && <NOCPage />}
          {currentPage === 'analytics' && <AnalyticsPage />}
          {currentPage === 'collaborations' && <CollaborationsPage />}
          {currentPage === 'testimonials' && <TestimonialsPage />}
        </main>
      </div>
    </div>
  )
}

export default App