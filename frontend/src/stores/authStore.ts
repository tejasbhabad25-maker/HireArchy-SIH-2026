import { create } from 'zustand'
import { authApi, studentApi } from '../lib/api'
import { StudentAttributes, UserProfile } from '../types'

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
      const msg = err.response?.data?.detail || 'Login failed. Please check credentials.'
      set({ error: msg, isLoading: false })
      return false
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
      const msg = err.response?.data?.detail || 'Signup failed. Please try again.'
      set({ error: msg, isLoading: false })
      return false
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
    useAuthStore.setState({
      user: JSON.parse(savedUser),
      studentAttributes: savedAttrs ? JSON.parse(savedAttrs) : null,
      isAuthenticated: !!localStorage.getItem('access_token'),
    })
  } catch (e) {}
}
