import os

# Create all directories
directories = [
    'backend/app/models',
    'backend/app/routers',
    'backend/app/services',
    'backend/app/utils',
    'backend/app/middleware',
]

for directory in directories:
    os.makedirs(directory, exist_ok=True)

# ============================================
# MAIN.PY
# ============================================
main_py = '''from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import uvicorn
import time

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting HireArchy API...")
    yield
    print("Shutting down HireArchy API...")

app = FastAPI(
    title="HireArchy API",
    description="Unified Academia-Industry Intelligence & Placement Ecosystem",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"name": "HireArchy API", "version": "1.0.0", "status": "operational"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": time.time()}

@app.get("/api/v1/students")
async def get_students():
    return [{"id": "1", "name": "John Doe", "branch": "CSE", "cgpa": 8.5}]

@app.get("/api/v1/jobs")
async def get_jobs():
    return [{"id": "1", "title": "Software Engineer", "company": "Google", "min_cgpa": 7.5}]

@app.get("/api/v1/analytics/placement-stats")
async def get_placement_stats():
    return {"total_students": 500, "placed": 350, "placement_rate": 70.0}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
'''

with open('backend/app/main.py', 'w') as f:
    f.write(main_py)

# ============================================
# CONFIG.PY
# ============================================
config_py = '''from pydantic_settings import BaseSettings
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    SUPABASE_JWT_SECRET: str = os.getenv("SUPABASE_JWT_SECRET", "")
    BACKEND_URL: str = os.getenv("BACKEND_URL", "http://localhost:8000")
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173")
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379")
    RESEND_API_KEY: Optional[str] = os.getenv("RESEND_API_KEY")
    TWILIO_ACCOUNT_SID: Optional[str] = os.getenv("TWILIO_ACCOUNT_SID")
    TWILIO_AUTH_TOKEN: Optional[str] = os.getenv("TWILIO_AUTH_TOKEN")
    TWILIO_PHONE_NUMBER: Optional[str] = os.getenv("TWILIO_PHONE_NUMBER")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
'''

with open('backend/app/config.py', 'w') as f:
    f.write(config_py)

# ============================================
# DATABASE.PY
# ============================================
database_py = '''from supabase import create_client, Client
from typing import Optional, Dict, Any, List
import redis
from .config import settings

class DatabaseManager:
    _instance: Optional['DatabaseManager'] = None
    _supabase_client: Optional[Client] = None
    _redis_client: Optional[redis.Redis] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize_clients()
        return cls._instance

    def _initialize_clients(self):
        if settings.SUPABASE_URL and settings.SUPABASE_KEY:
            try:
                self._supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
                print("Supabase client initialized")
            except Exception as e:
                print(f"Failed to initialize Supabase: {e}")

        if settings.REDIS_URL:
            try:
                self._redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
                print("Redis client initialized")
            except Exception as e:
                print(f"Failed to initialize Redis: {e}")

    @property
    def supabase(self) -> Client:
        if not self._supabase_client:
            raise Exception("Supabase client not initialized. Check your .env file.")
        return self._supabase_client

    @property
    def redis(self) -> redis.Redis:
        if not self._redis_client:
            raise Exception("Redis client not initialized")
        return self._redis_client

    async def execute_query(self, table: str, query_type: str, data: Dict = None, filters: Dict = None):
        try:
            if query_type == "select":
                query = self.supabase.table(table).select("*")
                if filters:
                    for key, value in filters.items():
                        query = query.eq(key, value)
                response = query.execute()
            elif query_type == "insert":
                response = self.supabase.table(table).insert(data).execute()
            elif query_type == "update":
                query = self.supabase.table(table).update(data)
                if filters:
                    for key, value in filters.items():
                        query = query.eq(key, value)
                response = query.execute()
            elif query_type == "delete":
                query = self.supabase.table(table).delete()
                if filters:
                    for key, value in filters.items():
                        query = query.eq(key, value)
                response = query.execute()
            else:
                raise ValueError(f"Invalid query type: {query_type}")

            return response.data
        except Exception as e:
            print(f"Database error: {str(e)}")
            return None

db_manager = DatabaseManager()
'''

with open('backend/app/database.py', 'w') as f:
    f.write(database_py)

# ============================================
# MODELS/SCHEMAS.PY
# ============================================
schemas_py = '''from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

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

class AssessmentStatus(str, Enum):
    NOT_STARTED = "NOT_STARTED"
    PHASE1_COMPLETED = "PHASE1_COMPLETED"
    PHASE2_COMPLETED = "PHASE2_COMPLETED"
    EVALUATED = "EVALUATED"

class ProfileBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole
    status_flag: str = "Open to Opportunities"
    avatar_url: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    company_name: Optional[str] = None

class ProfileCreate(ProfileBase):
    id: str

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    status_flag: Optional[str] = None
    avatar_url: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    company_name: Optional[str] = None

class ProfileResponse(ProfileBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class StudentAttributesBase(BaseModel):
    cgpa: Optional[float] = Field(None, ge=0, le=10)
    active_backlogs: int = Field(0, ge=0)
    branch: str
    passing_year: int
    cp_leetcode_rating: int = 0
    cp_codeforces_rank: str = "Unrated"
    cp_hackerrank_badges: List[str] = []
    verified_skill_matrix: Dict[str, SkillTier] = {}
    resume_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None

class StudentAttributesCreate(StudentAttributesBase):
    student_id: str

class StudentAttributesUpdate(BaseModel):
    cgpa: Optional[float] = None
    active_backlogs: Optional[int] = None
    branch: Optional[str] = None
    passing_year: Optional[int] = None
    cp_leetcode_rating: Optional[int] = None
    cp_codeforces_rank: Optional[str] = None
    verified_skill_matrix: Optional[Dict[str, SkillTier]] = None
    resume_url: Optional[str] = None

class StudentAttributesResponse(StudentAttributesBase):
    student_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class JobPostingBase(BaseModel):
    title: str
    description: str
    min_cgpa: float = Field(0.0, ge=0, le=10)
    max_backlogs: int = Field(0, ge=0)
    eligible_branches: List[str] = []
    passing_years: List[int] = []
    required_skill_matrix: Dict[str, SkillTier] = {}
    is_mentorship_program: bool = False
    location: Optional[str] = None
    salary_range: Optional[str] = None
    application_deadline: Optional[datetime] = None

class JobPostingCreate(JobPostingBase):
    company_id: str

class JobPostingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    min_cgpa: Optional[float] = None
    max_backlogs: Optional[int] = None
    eligible_branches: Optional[List[str]] = None
    passing_years: Optional[List[int]] = None
    required_skill_matrix: Optional[Dict[str, SkillTier]] = None
    is_mentorship_program: Optional[bool] = None
    is_active: Optional[bool] = None

class JobPostingResponse(JobPostingBase):
    id: str
    company_id: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AssessmentSubmissionBase(BaseModel):
    student_id: str
    job_id: str

class Phase1Submission(BaseModel):
    phase1_pseudocode: str

class Phase2Submission(BaseModel):
    phase2_code: str

class AssessmentSubmissionCreate(AssessmentSubmissionBase):
    pass

class AssessmentSubmissionResponse(AssessmentSubmissionBase):
    id: str
    status: AssessmentStatus
    phase1_pseudocode: Optional[str] = None
    phase1_submitted_at: Optional[datetime] = None
    phase1_score: Optional[float] = None
    phase2_code: Optional[str] = None
    phase2_submitted_at: Optional[datetime] = None
    phase2_score: Optional[float] = None
    execution_telemetry: Dict[str, Any] = {}
    proctoring_logs: Dict[str, Any] = {}
    cheating_probability: float = 0.0
    integrity_index: float = 100.0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class NOCRequestBase(BaseModel):
    student_id: str
    company_name: str
    offer_letter_url: str

class NOCRequestCreate(NOCRequestBase):
    pass

class NOCRequestUpdate(BaseModel):
    status: Optional[NOCStatus] = None
    approved_by: Optional[str] = None
    digital_signature_hash: Optional[str] = None
    rejection_reason: Optional[str] = None

class NOCRequestResponse(NOCRequestBase):
    id: str
    status: NOCStatus
    approved_by: Optional[str] = None
    digital_signature_hash: Optional[str] = None
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SkillMatchRequest(BaseModel):
    student_skills: Dict[str, SkillTier]
    job_requirements: Dict[str, SkillTier]

class SkillMatchResponse(BaseModel):
    match_percentage: float
    matching_skills: List[str]
    missing_skills: List[str]
    recommendations: List[str]
'''

with open('backend/app/models/schemas.py', 'w') as f:
    f.write(schemas_py)

# ============================================
# SERVICES
# ============================================
code_evaluator = '''import ast
from typing import Dict, Any
import subprocess
import tempfile
import os
import time

class CodeEvaluator:
    def __init__(self):
        self.pseudocode_keywords = {'if', 'else', 'while', 'for', 'function', 'return', 'print', 'input', 'output'}

    def evaluate_pseudocode(self, pseudocode: str) -> Dict[str, Any]:
        score = 0
        feedback = []
        if len(pseudocode.split()) < 20:
            feedback.append("Pseudocode is too brief")
        else:
            score += 20
        keywords_found = sum(1 for kw in self.pseudocode_keywords if kw in pseudocode.lower())
        score += min(keywords_found * 5, 30)
        if any(word in pseudocode.lower() for word in ['input', 'output', 'print']):
            score += 20
        if any(word in pseudocode.lower() for word in ['if', 'else', 'while', 'for']):
            score += 20
        return {"score": min(score, 100), "feedback": feedback if feedback else ["Good pseudocode"], "evaluation_time": time.time()}

    def evaluate_code(self, code: str, job_id: str = None) -> Dict[str, Any]:
        score = 0
        feedback = []
        telemetry = {}
        try:
            ast.parse(code)
            score += 30
            telemetry["syntax_check"] = "passed"
        except SyntaxError as e:
            feedback.append(f"Syntax error: {str(e)}")
            return {"score": 0, "feedback": feedback, "telemetry": telemetry}
        if len(code.split('\\n')) > 10:
            score += 10
        if 'def ' in code:
            score += 20
        if '#' in code:
            score += 10
        return {"score": min(score, 100), "feedback": feedback if feedback else ["Code looks good"], "telemetry": telemetry}
'''

with open('backend/app/services/code_evaluator.py', 'w') as f:
    f.write(code_evaluator)

skill_matcher = '''from typing import Dict, List, Any

class SkillMatcher:
    def __init__(self):
        self.tier_weights = {"BEGINNER": 1, "INTERMEDIATE": 2, "ADVANCED": 3}

    def match_skills(self, student_skills: Dict[str, str], job_requirements: Dict[str, str]) -> Dict[str, Any]:
        if not job_requirements:
            return {"match_percentage": 100, "matching_skills": [], "missing_skills": [], "recommendations": []}
        matching_skills = []
        missing_skills = []
        for skill, required_tier in job_requirements.items():
            if skill in student_skills:
                if self.tier_weights[student_skills[skill]] >= self.tier_weights[required_tier]:
                    matching_skills.append(skill)
            else:
                missing_skills.append(skill)
        score = sum(self.tier_weights[job_requirements[s]] for s in matching_skills)
        max_score = sum(self.tier_weights[t] for t in job_requirements.values())
        match_percentage = (score / max_score * 100) if max_score > 0 else 0
        recommendations = []
        if missing_skills:
            recommendations.append(f"Learn: {', '.join(missing_skills[:3])}")
        return {"match_percentage": round(match_percentage, 2), "matching_skills": matching_skills, "missing_skills": missing_skills, "recommendations": recommendations}
'''

with open('backend/app/services/skill_matcher.py', 'w') as f:
    f.write(skill_matcher)

proctoring = '''from typing import Dict, Any
from datetime import datetime

class ProctoringService:
    def __init__(self):
        self.suspicious_patterns = {"rapid_tab_switches": 5, "frequent_copy_paste": 3}

    def analyze_proctoring_data(self, proctoring_data: Dict[str, Any]) -> Dict[str, Any]:
        cheating_indicators = []
        integrity_score = 100
        tab_switches = proctoring_data.get("tab_switches", [])
        if len(tab_switches) > self.suspicious_patterns["rapid_tab_switches"]:
            cheating_indicators.append("Rapid tab switching detected")
            integrity_score -= 20
        copy_paste = proctoring_data.get("copy_paste_events", [])
        if len(copy_paste) > self.suspicious_patterns["frequent_copy_paste"]:
            cheating_indicators.append("Frequent copy-paste detected")
            integrity_score -= 25
        integrity_score = max(0, min(100, integrity_score))
        return {"cheating_probability": round(100 - integrity_score, 2), "integrity_index": round(integrity_score, 2), "indicators": cheating_indicators}
'''

with open('backend/app/services/proctoring.py', 'w') as f:
    f.write(proctoring)

# ============================================
# ROUTERS
# ============================================
routers = {
    'auth': '''from fastapi import APIRouter, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from ..models.schemas import ProfileCreate

router = APIRouter()
security = HTTPBearer()

@router.post("/signup")
async def signup(profile_data: ProfileCreate):
    return {"message": "Signup successful", "profile": profile_data.dict()}

@router.post("/login")
async def login(credentials: HTTPAuthorizationCredentials = Depends(security)):
    return {"message": "Login successful", "token": credentials.credentials[:20]}

@router.get("/me")
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    return {"id": "user123", "email": "user@example.com", "full_name": "Test User", "role": "STUDENT"}
''',
    'jobs': '''from fastapi import APIRouter
from typing import List

router = APIRouter()

@router.get("/")
async def get_all_jobs():
    return [
        {"id": "1", "title": "Software Engineer", "company": "Google", "min_cgpa": 7.5, "max_backlogs": 0, "eligible_branches": ["CSE", "IT"], "required_skill_matrix": {"Python": "INTERMEDIATE"}, "is_mentorship_program": False}
    ]

@router.post("/")
async def create_job(job_data: dict):
    return {"message": "Job created", "job": job_data}
''',
    'students': '''from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def get_all_students():
    return [
        {"student_id": "1", "branch": "CSE", "passing_year": 2024, "cgpa": 8.5, "active_backlogs": 0, "cp_leetcode_rating": 1500, "cp_codeforces_rank": "Specialist", "verified_skill_matrix": {"Python": "INTERMEDIATE", "DSA": "BEGINNER"}}
    ]
''',
    'assessments': '''from fastapi import APIRouter
from ..services.code_evaluator import CodeEvaluator
from ..services.proctoring import ProctoringService

router = APIRouter()
code_evaluator = CodeEvaluator()
proctoring_service = ProctoringService()

@router.post("/{assessment_id}/phase1")
async def submit_phase1(assessment_id: str, data: dict):
    evaluation = code_evaluator.evaluate_pseudocode(data.get("phase1_pseudocode", ""))
    return {"message": "Phase 1 submitted", "score": evaluation["score"], "feedback": evaluation["feedback"]}

@router.post("/{assessment_id}/phase2")
async def submit_phase2(assessment_id: str, data: dict):
    evaluation = code_evaluator.evaluate_code(data.get("phase2_code", ""))
    return {"message": "Phase 2 submitted", "score": evaluation["score"]}

@router.post("/{assessment_id}/proctoring")
async def submit_proctoring(assessment_id: str, data: dict):
    return proctoring_service.analyze_proctoring_data(data)
''',
    'noc': '''from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def get_noc_requests():
    return []

@router.post("/")
async def create_noc_request(noc_data: dict):
    return {"message": "NOC request created", "request": noc_data}
''',
    'analytics': '''from fastapi import APIRouter
from datetime import datetime

router = APIRouter()

@router.get("/placement-stats")
async def get_placement_stats():
    return {"total_students": 500, "total_placed": 350, "placement_rate": 70.0, "average_cgpa": 8.2, "company_placements": {"Google": 25, "Microsoft": 20, "Amazon": 30}, "year": datetime.now().year}

@router.get("/skill-analytics")
async def get_skill_analytics():
    return {"skill_distribution": {"Python": {"BEGINNER": 100, "INTERMEDIATE": 150, "ADVANCED": 50}}, "tier_distribution": {"BEGINNER": 200, "INTERMEDIATE": 300, "ADVANCED": 100}}
''',
    'profiles': '''from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def get_all_profiles():
    return []

@router.get("/{profile_id}")
async def get_profile(profile_id: str):
    return {"id": profile_id, "email": "user@example.com", "full_name": "Test User", "role": "STUDENT"}
'''
}

for name, content in routers.items():
    with open(f'backend/app/routers/{name}.py', 'w') as f:
        f.write(content)

print("✅ ALL BACKEND FILES CREATED SUCCESSFULLY!")
print("\nFiles created:")
for root, dirs, files in os.walk('backend'):
    for file in files:
        if file.endswith('.py'):
            print(f"  - {os.path.join(root, file)}")