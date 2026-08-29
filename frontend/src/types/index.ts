export type UserRole = 'STUDENT' | 'COMPANY' | 'TPO' | 'ACADEMICIAN'
export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT'
export type NOCStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface UserProfile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  department?: string
  designation?: string
  company_name?: string
  created_at?: string
  updated_at?: string
}

export interface StudentAttributes {
  student_id: string
  branch: string
  passing_year: number
  cgpa: number
  active_backlogs: number
  cp_leetcode_rating: number
  cp_codeforces_rank: string
  cp_hackerrank_badges: string[]
  verified_skill_matrix: Record<string, SkillLevel>
  resume_url?: string
  linkedin_url?: string
  github_url?: string
  portfolio_url?: string
}

export interface SkillTest {
  id: string
  title: string
  skill_tag: string
  category: string
  description: string
  icon: string
  color: string
  duration_mins: number
  questions_count: number
  user_verified_level?: SkillLevel | null
  user_score?: number | null
}

export interface AssessmentQuestion {
  id: number
  question: string
  options: string[]
  code_snippet?: string
  difficulty?: string
}

export interface QuestionExplanation {
  question_id: number
  question: string
  selected_answer: number
  correct_answer: number
  is_correct: boolean
  explanation: string
}

export interface QuizResult {
  skill_tag: string
  score: number
  total_questions: number
  percentage: number
  verified_level: SkillLevel | null
  level_upgraded: boolean
  feedback: string
  explanations: QuestionExplanation[]
}

export interface JobPosting {
  id: string
  company_id?: string
  title: string
  company: string
  location: string
  salary: string
  description: string
  min_cgpa: number
  max_backlogs: number
  eligible_branches: string[]
  passing_years: number[]
  required_skill_matrix: Record<string, SkillLevel>
  is_mentorship_program: boolean
  created_at: string
  match_percentage?: number
  is_eligible?: boolean
  has_applied?: boolean
  matching_skills?: string[]
  missing_skills?: string[]
}

export interface NOCRequest {
  id: string
  student_id: string
  student_name?: string
  student_branch?: string
  company_name: string
  offer_letter_url: string
  role_title?: string
  ctc?: number
  status: NOCStatus
  approved_by?: string
  digital_signature_hash?: string
  remarks?: string
  created_at: string
  updated_at: string
}

export interface PlacementStats {
  total_students: number
  placed_students: number
  placement_rate: number
  average_cgpa: number
  active_jobs: number
  pending_noc: number
  total_companies: number
  company_placements: Array<{ company: string; students: number; avg_package?: string }>
  branch_wise_placements: Array<{ branch: string; placed: number; total: number; percentage: number }>
  skill_distribution: Record<string, Record<SkillLevel, number>>
  tier_distribution: Record<SkillLevel, number>
}
