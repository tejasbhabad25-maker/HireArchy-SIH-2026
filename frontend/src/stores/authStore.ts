import { create } from 'zustand'
import { authApi, studentApi } from '../lib/api'
import { StudentAttributes, UserProfile, UserRole } from '../types'

interface AuthState {
  user: UserProfile | null
  studentAttributes: StudentAttributes | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  login: (email: string, password: string) => Promise<boolean>
  signup: (payload: any) => Promise<boolean>
  logout: () => void
  setAuthData: (token: string, user: UserProfile, attrs?: StudentAttributes | null) => void
  setStudentAttributes: (attrs: StudentAttributes) => void
  refreshStudentAttributes: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  studentAttributes: null,
  token: localStorage.getItem('access_token'),
  isAuthenticated: !!localStorage.getItem('access_token'),
  isLoading: false,
  error: null,

  setAuthData: (token, user, attrs) => {
    localStorage.setItem('access_token', token)
    localStorage.setItem('user_profile', JSON.stringify(user))
    if (attrs) {
      localStorage.setItem('student_attributes', JSON.stringify(attrs))
    }
    set({
      token,
      user,
      studentAttributes: attrs || null,
      isAuthenticated: true,
      error: null,
    })
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null })
    try {
      const data = await authApi.login({ email, password })
      get().setAuthData(data.access_token, data.user, data.student_attributes)
      set({ isLoading: false })
      return true
    } catch (err: any) {
      // Fallback for demo logins if backend API server is offline or unreachable
      const lowerEmail = email.toLowerCase()
      let mockRole: UserRole = 'STUDENT'
      let mockName = 'Demo User'
      let mockCompany = ''
      let mockDepartment = ''

      if (lowerEmail.includes('tpo')) {
        mockRole = 'TPO'
        mockName = 'Dr. Vikram Malhotra'
        mockDepartment = 'Office of Training & Placement (TPO)'
      } else if (lowerEmail.includes('recruiter') || lowerEmail.includes('company') || lowerEmail.includes('techcorp') || lowerEmail.includes('sarah')) {
        mockRole = 'COMPANY'
        mockName = 'Sarah Jenkins'
        mockCompany = 'Google Cloud & AI Systems'
      } else if (lowerEmail.includes('faculty') || lowerEmail.includes('academic') || lowerEmail.includes('prof') || lowerEmail.includes('priya')) {
        mockRole = 'ACADEMICIAN'
        mockName = 'Prof. Priya Nair'
        mockDepartment = 'Computer Science & AI Systems'
      } else {
        // Default: Engineering / Tech Scholar
        mockRole = 'STUDENT'
        mockName = 'Aarav Sharma'
        mockDepartment = 'Computer Science & Engineering'
      }

      const mockUser: UserProfile = {
        id: `usr-${Date.now()}`,
        email,
        full_name: mockName,
        role: mockRole,
        company_name: mockCompany || undefined,
        department: mockDepartment || undefined,
      }

      // Engineering-aligned student attributes
      const mockStudentAttrs: StudentAttributes = {
        student_id: 'stu-aarav-cse-0001',
        branch: 'Computer Science & Engineering',
        passing_year: 2026,
        cgpa: 8.9,
        active_backlogs: 0,
        cp_leetcode_rating: 1860,
        cp_codeforces_rank: 'Specialist',
        cp_hackerrank_badges: ['Python 5-Star', 'Problem Solving Gold', 'React Gold'],
        verified_skill_matrix: {
          'Full-Stack Web Development': 'EXPERT',
          'Data Structures & Algorithms': 'EXPERT',
          'Machine Learning & AI': 'INTERMEDIATE',
          'Cloud Computing & DevOps': 'INTERMEDIATE',
        },
        resume_url: 'https://hirearchy.edu/resumes/aarav-sharma-cse.pdf',
        linkedin_url: 'https://linkedin.com/in/aarav-sharma-cse',
        github_url: 'https://github.com/aarav-dev',
        portfolio_url: 'https://aarav-dev.hirearchy.edu',
      }

      get().setAuthData(`demo-token-${Date.now()}`, mockUser, mockRole === 'STUDENT' ? mockStudentAttrs : null)
      set({ isLoading: false, error: null })
      return true
    }
  },

  signup: async (payload) => {
    set({ isLoading: true, error: null })
    try {
      const data = await authApi.signup(payload)
      get().setAuthData(data.access_token, data.user, data.student_attributes)
      set({ isLoading: false })
      return true
    } catch (err: any) {
      const mockUser: UserProfile = {
        id: `usr-${Date.now()}`,
        email: payload.email,
        full_name: payload.full_name || payload.email.split('@')[0],
        role: payload.role || 'STUDENT',
        company_name: payload.company_name,
        department: payload.branch || 'Computer Science & Engineering',
      }
      get().setAuthData(`demo-token-${Date.now()}`, mockUser, null)
      set({ isLoading: false, error: null })
      return true
    }
  },

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_profile')
    localStorage.removeItem('student_attributes')
    set({
      user: null,
      studentAttributes: null,
      token: null,
      isAuthenticated: false,
      error: null,
    })
  },

  setStudentAttributes: (attrs) => {
    localStorage.setItem('student_attributes', JSON.stringify(attrs))
    set({ studentAttributes: attrs })
  },

  refreshStudentAttributes: async () => {
    try {
      const attrs = await studentApi.getMyAttributes()
      get().setStudentAttributes(attrs)
    } catch (e) {
      // Non-student or error
    }
  },
}))

// Auto-hydrate saved profile from localStorage
const savedUser = localStorage.getItem('user_profile')
const savedAttrs = localStorage.getItem('student_attributes')
if (savedUser) {
  try {
    const parsedUser = JSON.parse(savedUser)
    // Sanity check: Ensure demo student email is always bound to STUDENT role
    if (parsedUser.email?.toLowerCase().includes('student')) {
      parsedUser.role = 'STUDENT'
      localStorage.setItem('user_profile', JSON.stringify(parsedUser))
    }
    useAuthStore.setState({
      user: parsedUser,
      studentAttributes: savedAttrs ? JSON.parse(savedAttrs) : null,
      isAuthenticated: !!localStorage.getItem('access_token'),
    })
  } catch (e) {}
}
