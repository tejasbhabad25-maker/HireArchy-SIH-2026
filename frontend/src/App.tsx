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
    <div className="flex min-h-screen bg-zinc-950 text-white font-sans selection:bg-sky-500/30 selection:text-sky-200">
      {/* 2-Column Structure: Fixed-width Left Sidebar */}
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />

      {/* Main Fluid Scrollable Content Area */}
      <div className="ml-[260px] flex min-h-screen flex-1 flex-col bg-zinc-950">
        <Header
          onSearch={(query) => console.log('Search:', query)}
          onCreateNew={() => handleNavigate('jobs')}
          onFilter={() => handleNavigate('analytics')}
          onExport={() => alert('Exporting placement ecosystem report...')}
        />

        <main className="w-full max-w-7xl flex-1 px-6 py-6 sm:px-8 sm:py-8 mx-auto">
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