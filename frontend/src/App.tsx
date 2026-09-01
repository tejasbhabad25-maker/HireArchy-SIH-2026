import React, { useState } from 'react'
import { useAuthStore } from './stores/authStore'
import { useThemeStore } from './stores/themeStore'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import PublicLayout from './components/layout/PublicLayout'
import LandingPage from './pages/LandingPage'
import FeaturesPage from './pages/FeaturesPage'
import HowItWorksPage from './pages/HowItWorksPage'
import InstitutionsPage from './pages/InstitutionsPage'
import AboutUsPage from './pages/AboutUsPage'
import ContactPage from './pages/ContactPage'
import DashboardPage from './pages/DashboardPage'
import StudentProfilePage from './pages/StudentProfilePage'
import JobsPage from './pages/JobsPage'
import AssessmentPage from './pages/AssessmentPage'
import NOCPage from './pages/NOCPage'
import AnalyticsPage from './pages/AnalyticsPage'
import CollaborationsPage from './pages/CollaborationsPage'
import TestimonialsPage from './pages/TestimonialsPage'

function App() {
  const { isAuthenticated } = useAuthStore()
  const { mode } = useThemeStore()

  const wrapperClass = mode === 'dark' ? 'dark' : ''

  const [currentPage, setCurrentPage] = useState('dashboard')
  const [navParam, setNavParam] = useState<string | null>(null)
  
  // Public routing state
  const [publicPage, setPublicPage] = useState('home')

  const handleNavigate = (page: string, param?: string) => {
    setCurrentPage(page)
    setNavParam(param || null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // If not logged in, render the public layout and current public page
  if (!isAuthenticated) {
    return (
      <div className={wrapperClass}>
        <PublicLayout 
          currentPage={publicPage} 
          onNavigate={(page) => { setPublicPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
          onLoginSuccess={() => setCurrentPage('dashboard')}
        >
          {publicPage === 'home' && <LandingPage onSignUpClick={() => document.getElementById('login-btn')?.click()} />}
          {publicPage === 'features' && <FeaturesPage />}
          {publicPage === 'how-it-works' && <HowItWorksPage />}
          {publicPage === 'institutions' && <InstitutionsPage onSignUpClick={() => document.getElementById('login-btn')?.click()} />}
          {publicPage === 'about' && <AboutUsPage />}
          {publicPage === 'contact' && <ContactPage />}
        </PublicLayout>
      </div>
    )
  }

  return (
    <div className={wrapperClass} style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}>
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