from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field


class UserRole(str, Enum):
    STUDENT = 'STUDENT'
    COMPANY = 'COMPANY'
    TPO = 'TPO'
    ACADEMICIAN = 'ACADEMICIAN'


class SkillLevel(str, Enum):
    BEGINNER = 'BEGINNER'
    INTERMEDIATE = 'INTERMEDIATE'
    EXPERT = 'EXPERT'


class NOCStatus(str, Enum):
    PENDING = 'PENDING'
    APPROVED = 'APPROVED'
    REJECTED = 'REJECTED'


class AttemptStatus(str, Enum):
    NOT_STARTED = 'NOT_STARTED'
    PHASE1_IN_PROGRESS = 'PHASE1_IN_PROGRESS'
    PHASE1_SUBMITTED = 'PHASE1_SUBMITTED'
    PHASE2_IN_PROGRESS = 'PHASE2_IN_PROGRESS'
    SUBMITTED = 'SUBMITTED'
    EVALUATED = 'EVALUATED'
    FLAGGED = 'FLAGGED'
    AUTO_SUBMITTED = 'AUTO_SUBMITTED'


# ============ AUTH SCHEMAS ============

class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    full_name: str
    role: UserRole = UserRole.STUDENT
    branch: Optional[str] = 'Computer Science'
    company_name: Optional[str] = None
    department: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Optional[UserRole] = None


class ProfileResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: UserRole
    status_flags: Dict[str, Any] = Field(default_factory=dict)
    avatar_url: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    company_name: Optional[str] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    company_name: Optional[str] = None


# ============ STUDENT ATTRIBUTES ============

class StudentAttributesUpsert(BaseModel):
    branch: Optional[str] = 'Computer Science'
    passing_year: Optional[int] = 2025
    cgpa: Optional[float] = 8.5
    active_backlogs: Optional[int] = 0
    cp_leetcode_rating: Optional[int] = 1650
    cp_codeforces_rank: Optional[str] = 'Specialist'
    cp_hackerrank_badges: List[str] = Field(default_factory=lambda: ['5★ Problem Solving', '5★ Python', '4★ SQL'])
    verified_skill_matrix: Dict[str, str] = Field(default_factory=dict)
    resume_url: Optional[str] = 'https://hirearchy.edu/resumes/sample.pdf'
    linkedin_url: Optional[str] = 'https://linkedin.com/in/hirearchy-candidate'
    github_url: Optional[str] = 'https://github.com/hirearchy-candidate'
    portfolio_url: Optional[str] = 'https://hirearchy-candidate.dev'


class StudentAttributesResponse(StudentAttributesUpsert):
    student_id: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = 'bearer'
    user: ProfileResponse
    student_attributes: Optional[StudentAttributesResponse] = None


# ============ SKILL TESTS & ASSESSMENTS ============

class SkillTestSummary(BaseModel):
    id: str
    title: str
    skill_tag: str
    category: str
    description: str
    icon: str
    color: str
    duration_mins: int
    questions_count: int
    user_verified_level: Optional[str] = None  # None, BEGINNER, INTERMEDIATE, EXPERT
    user_score: Optional[int] = None


class AssessmentQuestion(BaseModel):
    id: int
    question: str
    options: List[str]
    code_snippet: Optional[str] = None
    difficulty: Optional[str] = 'medium'


class QuizSubmission(BaseModel):
    answers: Dict[int, int]  # question_id -> selected_option_index (0-3)
    time_taken_seconds: Optional[int] = 0


class QuestionExplanation(BaseModel):
    question_id: int
    question: str
    selected_answer: int
    correct_answer: int
    is_correct: bool
    explanation: str


class QuizResultResponse(BaseModel):
    skill_tag: str
    score: int
    total_questions: int
    percentage: float
    verified_level: Optional[str]  # None, BEGINNER, INTERMEDIATE, EXPERT
    level_upgraded: bool
    feedback: str
    explanations: List[QuestionExplanation]


class CodeChallengeResponse(BaseModel):
    id: str
    title: str
    skill_tag: str
    difficulty: str
    problem_statement: str
    constraints: List[str]
    starter_code: str
    sample_test_cases: List[Dict[str, str]]


class CodeRunRequest(BaseModel):
    code: str
    language: str = 'python'
    custom_input: Optional[str] = None


class CodeRunResponse(BaseModel):
    success: bool
    output: str
    execution_time_ms: float
    test_cases_passed: int
    test_cases_total: int
    error: Optional[str] = None


class TwoPhaseSubmitRequest(BaseModel):
    phase1_pseudocode: Optional[str] = ''
    phase2_code: str
    language: str = 'python'
    tab_switch_count: int = 0
    blur_count: int = 0
    time_spent_seconds: int = 0


class ProctoringTelemetry(BaseModel):
    tab_switch_count: int = 0
    blur_count: int = 0
    paste_events: int = 0
    keystroke_entropy: float = 0.8
    duration_seconds: int = 0


class IntegrityResult(BaseModel):
    integrity_index: float
    cheating_probability: float
    tab_switch_count: int
    verdict: str


# ============ JOBS ============

class JobPostingCreate(BaseModel):
    title: str
    company: str
    location: str = 'Remote / Hybrid'
    salary: str = '18-28 LPA'
    description: str
    min_cgpa: float = 7.0
    max_backlogs: int = 0
    eligible_branches: List[str] = Field(default_factory=lambda: ['CSE', 'IT', 'ECE', 'EEE', 'AI/DS'])
    passing_years: List[int] = Field(default_factory=lambda: [2024, 2025, 2026])
    required_skill_matrix: Dict[str, str] = Field(default_factory=lambda: {'DSA': 'INTERMEDIATE', 'Python': 'BEGINNER'})
    is_mentorship_program: bool = False


class JobPostingResponse(BaseModel):
    id: str
    company_id: Optional[str] = None
    title: str
    company: str
    location: str
    salary: str
    description: str
    min_cgpa: float
    max_backlogs: int
    eligible_branches: List[str]
    passing_years: List[int]
    required_skill_matrix: Dict[str, str]
    is_mentorship_program: bool
    created_at: str
    match_percentage: Optional[int] = None
    is_eligible: Optional[bool] = True
    has_applied: Optional[bool] = False
    matching_skills: Optional[List[str]] = Field(default_factory=list)
    missing_skills: Optional[List[str]] = Field(default_factory=list)


class JobApplicationCreate(BaseModel):
    job_id: Optional[str] = None
    cover_note: Optional[str] = None


class JobApplicationResponse(BaseModel):
    id: str
    job_id: str
    student_id: str
    job_title: str
    company_name: str
    status: str
    applied_at: str


# ============ NOC ============

class NOCRequestCreate(BaseModel):
    company_name: str
    offer_letter_url: str
    role_title: Optional[str] = 'Software Engineer Intern'
    ctc: Optional[float] = 12.0


class NOCDecision(BaseModel):
    status: NOCStatus
    remarks: Optional[str] = None


class NOCRequestResponse(BaseModel):
    id: str
    student_id: str
    student_name: Optional[str] = 'Student Candidate'
    student_branch: Optional[str] = 'Computer Science'
    company_name: str
    offer_letter_url: str
    role_title: Optional[str] = 'Software Engineer'
    ctc: Optional[float] = 0.0
    status: NOCStatus
    approved_by: Optional[str] = None
    digital_signature_hash: Optional[str] = None
    remarks: Optional[str] = None
    created_at: str
    updated_at: str


# ============ ANALYTICS ============

class PlacementStatsResponse(BaseModel):
    total_students: int
    placed_students: int
    placement_rate: float
    average_cgpa: float
    active_jobs: int
    pending_noc: int
    total_companies: int
    company_placements: List[Dict[str, Any]]
    branch_wise_placements: List[Dict[str, Any]]
    skill_distribution: Dict[str, Dict[str, int]]
    tier_distribution: Dict[str, int]
