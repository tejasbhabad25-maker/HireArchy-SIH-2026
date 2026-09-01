from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field


# ===========================================================================
# Enums
# ===========================================================================

class UserRole(str, Enum):
    STUDENT = 'STUDENT'
    COMPANY = 'COMPANY'
    TPO = 'TPO'
    ACADEMICIAN = 'ACADEMICIAN'


class SkillLevel(str, Enum):
    """Alias kept for backward compatibility."""
    BEGINNER = 'BEGINNER'
    INTERMEDIATE = 'INTERMEDIATE'
    EXPERT = 'EXPERT'


class SkillTier(str, Enum):
    """backend2-style tier enum (ADVANCED maps to EXPERT in engine logic)."""
    BEGINNER = 'BEGINNER'
    INTERMEDIATE = 'INTERMEDIATE'
    ADVANCED = 'ADVANCED'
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


# ===========================================================================
# Auth Schemas
# ===========================================================================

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
    status_flags: Optional[Dict[str, Any]] = None


# ===========================================================================
# Student Schemas
# ===========================================================================

class CPMetrics(BaseModel):
    """Structured CP metrics — from backend2."""
    leetcode_rating: int = 0
    leetcode_solved: int = 0
    codeforces_rank: str = 'Unrated'
    codeforces_rating: int = 0
    hackerrank_badges: List[str] = Field(default_factory=list)


class StudentAttributesUpsert(BaseModel):
    branch: Optional[str] = 'Computer Science'
    passing_year: Optional[int] = 2025
    cgpa: Optional[float] = 8.5
    active_backlogs: Optional[int] = 0
    # Flat CP fields (backend-style for SQLite)
    cp_leetcode_rating: Optional[int] = 1650
    cp_codeforces_rank: Optional[str] = 'Specialist'
    cp_hackerrank_badges: List[str] = Field(default_factory=lambda: ['5★ Problem Solving', '5★ Python', '4★ SQL'])
    # Verified skill matrix
    verified_skill_matrix: Dict[str, str] = Field(default_factory=dict)
    # Links
    resume_url: Optional[str] = 'https://hirearchy.edu/resumes/sample.pdf'
    linkedin_url: Optional[str] = 'https://linkedin.com/in/hirearchy-candidate'
    github_url: Optional[str] = 'https://github.com/hirearchy-candidate'
    portfolio_url: Optional[str] = 'https://hirearchy-candidate.dev'


class StudentAttributesResponse(StudentAttributesUpsert):
    student_id: str
    updated_at: Optional[str] = None


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = 'bearer'
    user: ProfileResponse
    student_attributes: Optional[StudentAttributesResponse] = None


# ===========================================================================
# Skill Tests & Assessments (backend-style quiz engine)
# ===========================================================================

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
    user_verified_level: Optional[str] = None
    user_score: Optional[int] = None


class AssessmentQuestion(BaseModel):
    id: int
    question: str
    options: List[str]
    code_snippet: Optional[str] = None
    difficulty: Optional[str] = 'medium'


class QuizSubmission(BaseModel):
    answers: Dict[int, int]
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
    verified_level: Optional[str]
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


# ===========================================================================
# Structured Assessment Lifecycle (backend2-style)
# ===========================================================================

class AssessmentCreate(BaseModel):
    title: str
    skill_tag: str
    phase1_duration_mins: int = 7
    phase2_duration_mins: int = 45
    questions: List[Dict[str, Any]] = Field(default_factory=list)
    test_cases: List[Dict[str, Any]] = Field(default_factory=list)


class AssessmentResponse(AssessmentCreate):
    id: str
    created_at: str


class Phase1Submission(BaseModel):
    approach: str
    time_complexity: str
    space_complexity: str
    pseudocode: str
    time_taken_seconds: Optional[int] = None
    submitted_late: bool = False


class Phase2Submission(BaseModel):
    code: str
    language: str = 'python'
    execution_time_ms: Optional[float] = None
    memory_kb: Optional[float] = None
    test_cases_passed: int = 0
    test_cases_total: int = 0


class ProctoringTelemetry(BaseModel):
    """Full 13-signal proctoring telemetry from HireArchy spec (backend2)."""
    tab_switch_count: int = 0
    offscreen_seconds: float = 0.0
    paste_events: int = 0
    gaze_offscreen_seconds: float = 0.0
    no_face_events: int = 0
    multi_face_events: int = 0
    extra_speech_events: int = 0
    words_per_minute: float = 0.0
    keystroke_cadence_std_ms: float = 100.0
    moss_similarity_score: float = 0.0
    llm_generated_probability: float = 0.0
    impersonation_detected: bool = False
    unauthorized_tool_detected: bool = False
    fullscreen_exit_count: int = 0
    # Backward compat fields from backend
    blur_count: int = 0
    keystroke_entropy: float = 0.8
    duration_seconds: int = 0


class IntegrityResult(BaseModel):
    """Full 7-signal integrity result (backend2 spec-compliant)."""
    r_env: float = 0.0
    r_vis: float = 0.0
    r_key: float = 0.0
    r_code: float = 0.0
    s_auto: float = 0.0
    cheating_probability: float
    integrity_index: float
    risk_band: str = 'CLEAN'
    flags: List[str] = Field(default_factory=list)
    # Backward compat
    tab_switch_count: Optional[int] = None
    verdict: Optional[str] = None


class AssessmentAttemptResponse(BaseModel):
    id: str
    student_id: str
    assessment_id: str
    status: AttemptStatus
    phase1_pseudocode: Optional[str] = None
    phase1_submitted_at: Optional[str] = None
    phase2_code: Optional[str] = None
    execution_telemetry: Dict[str, Any] = Field(default_factory=dict)
    proctoring_logs: Dict[str, Any] = Field(default_factory=dict)
    cheating_probability: float = 0.0
    integrity_index: float = 100.0
    created_at: str


# ===========================================================================
# Jobs
# ===========================================================================

class JobPostingCreate(BaseModel):
    title: str
    company: str = ''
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
    is_active: bool = True
    created_at: str
    # Match engine fields (populated for STUDENT role)
    match_percentage: Optional[int] = None
    is_eligible: Optional[bool] = True
    has_applied: Optional[bool] = False
    matching_skills: Optional[List[str]] = Field(default_factory=list)
    missing_skills: Optional[List[str]] = Field(default_factory=list)


class JobMatchResponse(BaseModel):
    """Output of the Role Landing Probability Engine (backend2)."""
    job_id: str
    job_title: str
    company_id: str
    match_percentage: float
    eligible: bool
    eligibility_reasons: List[str] = Field(default_factory=list)
    gap_areas: List[Dict[str, str]] = Field(default_factory=list)
    recommended_courses: List[Dict[str, str]] = Field(default_factory=list)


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


class JobApplicantDetailResponse(BaseModel):
    id: str
    student_id: str
    name: str
    email: str
    branch: str
    cgpa: float
    leetcode: int
    skillsVerified: List[str] = Field(default_factory=list)
    status: str
    cover_note: Optional[str] = None
    appliedDate: str


class JobApplicationStatusUpdate(BaseModel):
    status: str = Field(..., description="APPLIED, SHORTLISTED, INTERVIEW, OFFER, or REJECTED")
    notes: Optional[str] = None


# ===========================================================================
# NOC
# ===========================================================================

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


# ===========================================================================
# Analytics
# ===========================================================================

class PlacementStatsResponse(BaseModel):
    """Detailed stats response (backend-style with rich fields)."""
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


class PlacementStats(BaseModel):
    """Compact stats (backward compat for backend2 consumers)."""
    total_students: int
    placed_students: int
    placement_rate: float
    average_cgpa: float
    company_placements: Dict[str, int] = Field(default_factory=dict)
    branch_wise: List[Dict[str, Any]] = Field(default_factory=list)
    year: int


class SkillGapRadar(BaseModel):
    """Curriculum–Industry skill gap heatmap (backend2)."""
    skill_distribution: Dict[str, Dict[str, int]]
    weakest_skills: List[Dict[str, Any]]
