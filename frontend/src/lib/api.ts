import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach Bearer token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// API Service definitions
export const authApi = {
  getDemoUsers: () => api.get('/auth/demo-users').then((r) => r.data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data).then((r) => r.data),
  signup: (data: any) => api.post('/auth/signup', data).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
}

export const profileApi = {
  getMe: () => api.get('/profiles/me').then((r) => r.data),
  updateMe: (data: any) => api.put('/profiles/me', data).then((r) => r.data),
  listProfiles: (role?: string) => api.get('/profiles', { params: { role } }).then((r) => r.data),
}

export const studentApi = {
  getMyAttributes: () => api.get('/students/me').then((r) => r.data),
  updateMyAttributes: (data: any) => api.put('/students/me/attributes', data).then((r) => r.data),
  syncCP: () => api.post('/students/me/sync-cp').then((r) => r.data),
  listStudents: (params?: { branch?: string; min_cgpa?: number }) => api.get('/students', { params }).then((r) => r.data),
}

export const assessmentApi = {
  listSkills: () => api.get('/assessments/skills').then((r) => r.data),
  getQuestions: (skillId: string) => api.get(`/assessments/${skillId}/questions`).then((r) => r.data),
  submitQuiz: (skillId: string, data: { answers: Record<number, number>; time_taken_seconds?: number }) =>
    api.post(`/assessments/${skillId}/submit`, data).then((r) => r.data),
  listChallenges: () => api.get('/assessments/challenges/list').then((r) => r.data),
  getChallenge: (id: string) => api.get(`/assessments/challenges/${id}`).then((r) => r.data),
  runCode: (challengeId: string, data: { code: string; language?: string }) =>
    api.post(`/assessments/challenges/${challengeId}/run`, data).then((r) => r.data),
  submitTwoPhase: (challengeId: string, data: any) =>
    api.post(`/assessments/challenges/${challengeId}/submit`, data).then((r) => r.data),
}

export const jobsApi = {
  listJobs: () => api.get('/jobs').then((r) => r.data),
  createJob: (data: any) => api.post('/jobs', data).then((r) => r.data),
  applyJob: (jobId: string, data?: { cover_note?: string }) => api.post(`/jobs/${jobId}/apply`, data || {}).then((r) => r.data),
  getMyApplications: () => api.get('/jobs/my-applications').then((r) => r.data),
  getJobApplicants: (jobId: string) => api.get(`/jobs/${jobId}/applicants`).then((r) => r.data),
  updateApplicantStatus: (appId: string, status: string) =>
    api.patch(`/jobs/applications/${appId}/status`, { status }).then((r) => r.data),
}

export const nocApi = {
  listNOCs: () => api.get('/noc').then((r) => r.data),
  createNOC: (data: { company_name: string; offer_letter_url: string; role_title?: string; ctc?: number }) =>
    api.post('/noc', data).then((r) => r.data),
  decideNOC: (id: string, data: { status: 'APPROVED' | 'REJECTED'; remarks?: string }) =>
    api.put(`/noc/${id}/decide`, data).then((r) => r.data),
}

export const analyticsApi = {
  getPlacementStats: () => api.get('/analytics/placement-stats').then((r) => r.data),
}
