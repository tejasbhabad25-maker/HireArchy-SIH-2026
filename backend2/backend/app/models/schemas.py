from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------
class UserRole(str, Enum):
    STUDENT = "STUDENT"
    COMPANY = "COMPANY"
    TPO = "TPO"
    ACADEMICIAN = "ACADEMICIAN"


class SkillTier(str, Enum):
    BEGINNER = "BEGINNER"
    INTERMEDIATE = "INTERMEDIATE"
    ADVANCED = "ADVANCED"


class NOCStatus(str, Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class AssessmentAttemptStatus(str, Enum):
    PHASE1_IN_PROGRESS = "PHASE1_IN_PROGRESS"
    PHASE1_SUBMITTED = "PHASE1_SUBMITTED"
    PHASE2_IN_PROGRESS = "PHASE2_IN_PROGRESS"
    SUBMITTED = "SUBMITTED"
    AUTO_SUBMITTED = "AUTO_SUBMITTED"
    FLAGGED = "FLAGGED"


# ---------------------------------------------------------------------------
# Profiles
# ---------------------------------------------------------------------------
class ProfileBase(BaseModel):
    full_name: str
    role: UserRole
    status_flags: Dict[str, bool] = Field(default_factory=dict)
    avatar_url: Optional[str] = None


class ProfileCreate(ProfileBase):
    id: str  # Supabase auth.users.id
    email: EmailStr


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    status_flags: Optional[Dict[str, bool]] = None
    avatar_url: Optional[str] = None


class ProfileResponse(ProfileBase):
    id: str
    email: EmailStr
    created_at: datetime


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------
class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str
    role: UserRole


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    user: ProfileResponse


# ---------------------------------------------------------------------------
# Student
# ---------------------------------------------------------------------------
class CPMetrics(BaseModel):
    leetcode_rating: int = 0
    leetcode_solved: int = 0
    codeforces_rank: str = "Unrated"
    codeforces_rating: int = 0
    hackerrank_badges: List[str] = Field(default_factory=list)


class StudentAttributesBase(BaseModel):
    branch: str
    passing_year: int
    cgpa: float = Field(ge=0, le=10)
    active_backlogs: int = 0
    cp_metrics: CPMetrics = Field(default_factory=CPMetrics)
    verified_skill_matrix: Dict[str, SkillTier] = Field(default_factory=dict)
    resume_url: Optional[str] = None


class StudentAttributesUpsert(StudentAttributesBase):
    pass


class StudentAttributesResponse(StudentAttributesBase):
    student_id: str
    updated_at: Optional[datetime] = None


# ---------------------------------------------------------------------------
# Jobs
# ---------------------------------------------------------------------------
class JobPostingCreate(BaseModel):
    title: str
    description: str
    min_cgpa: float = 0.0
    max_backlogs: int = 0
    eligible_branches: List[str] = Field(default_factory=list)
    passing_years: List[int] = Field(default_factory=list)
    required_skill_matrix: Dict[str, SkillTier] = Field(default_factory=dict)
    is_mentorship_program: bool = False


class JobPostingResponse(JobPostingCreate):
    id: str
    company_id: str
    is_active: bool = True
    created_at: datetime
    updated_at: Optional[datetime] = None


class JobMatchResponse(BaseModel):
    """Output of the Role Landing Probability Engine for one job."""
    job_id: str
    job_title: str
    company_id: str
    match_percentage: float
    eligible: bool
    eligibility_reasons: List[str] = Field(default_factory=list)
    gap_areas: List[Dict[str, str]] = Field(default_factory=list)
    recommended_courses: List[Dict[str, str]] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Assessments
# ---------------------------------------------------------------------------
class AssessmentCreate(BaseModel):
    title: str
    skill_tag: str
    phase1_duration_mins: int = 7
    phase2_duration_mins: int = 45
    questions: List[Dict[str, Any]] = Field(default_factory=list)
    test_cases: List[Dict[str, Any]] = Field(default_factory=list)


class AssessmentResponse(AssessmentCreate):
    id: str
    created_at: datetime


class Phase1Submission(BaseModel):
    approach: str
    time_complexity: str
    space_complexity: str
    pseudocode: str
    time_taken_seconds: Optional[int] = None
    submitted_late: bool = False


class Phase2Submission(BaseModel):
    code: str
    language: str = "python"
    execution_time_ms: Optional[float] = None
    memory_kb: Optional[float] = None
    test_cases_passed: int = 0
    test_cases_total: int = 0


class ProctoringTelemetry(BaseModel):
    """Raw signals captured client-side and shipped to the Integrity Engine."""
    tab_switch_count: int = 0
    offscreen_seconds: float = 0.0
    paste_events: int = 0
    gaze_offscreen_seconds: float = 0.0
    no_face_events: int = 0
    multi_face_events: int = 0
    extra_speech_events: int = 0
    words_per_minute: float = 0.0
    keystroke_cadence_std_ms: float = 100.0
    moss_similarity_score: float = 0.0  # 0-100
    llm_generated_probability: float = 0.0  # 0-100
    impersonation_detected: bool = False
    unauthorized_tool_detected: bool = False
    fullscreen_exit_count: int = 0


class IntegrityResult(BaseModel):
    r_env: float
    r_vis: float
    r_key: float
    r_code: float
    s_auto: float
    cheating_probability: float
    integrity_index: float
    risk_band: str
    flags: List[str] = Field(default_factory=list)


class AssessmentAttemptResponse(BaseModel):
    id: str
    student_id: str
    assessment_id: str
    status: AssessmentAttemptStatus
    phase1_pseudocode: Optional[str] = None
    phase1_submitted_at: Optional[datetime] = None
    phase2_code: Optional[str] = None
    execution_telemetry: Dict[str, Any] = Field(default_factory=dict)
    proctoring_logs: Dict[str, Any] = Field(default_factory=dict)
    cheating_probability: float = 0.0
    integrity_index: float = 100.0
    created_at: datetime


# ---------------------------------------------------------------------------
# NOC
# ---------------------------------------------------------------------------
class NOCRequestCreate(BaseModel):
    company_name: str
    offer_letter_url: str
    role_title: Optional[str] = None
    ctc: Optional[float] = None


class NOCRequestResponse(NOCRequestCreate):
    id: str
    student_id: str
    status: NOCStatus
    approved_by: Optional[str] = None
    digital_signature_hash: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None


class NOCDecision(BaseModel):
    status: NOCStatus
    remarks: Optional[str] = None


# ---------------------------------------------------------------------------
# Analytics (TPO)
# ---------------------------------------------------------------------------
class PlacementStats(BaseModel):
    total_students: int
    placed_students: int
    placement_rate: float
    average_cgpa: float
    company_placements: Dict[str, int] = Field(default_factory=dict)
    branch_wise: List[Dict[str, Any]] = Field(default_factory=list)
    year: int


class SkillGapRadar(BaseModel):
    skill_distribution: Dict[str, Dict[str, int]]
    weakest_skills: List[Dict[str, Any]]
