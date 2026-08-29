

@echo off
echo ========================================
echo Creating Complete HireArchy Project
echo ========================================
echo.

:: ============================================
:: CREATE DATABASE SCHEMA
:: ============================================
echo Creating database schema...

(
echo CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
echo.
echo CREATE TYPE user_role AS ENUM ('STUDENT', 'COMPANY', 'TPO', 'ACADEMICIAN'^);
echo CREATE TYPE skill_tier AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED'^);
echo CREATE TYPE noc_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED'^);
echo CREATE TYPE assessment_status AS ENUM ('NOT_STARTED', 'PHASE1_COMPLETED', 'PHASE2_COMPLETED', 'EVALUATED'^);
echo.
echo CREATE TABLE profiles (
echo     id UUID PRIMARY KEY REFERENCES auth.users(id^) ON DELETE CASCADE,
echo     email TEXT UNIQUE NOT NULL,
echo     full_name TEXT NOT NULL,
echo     role user_role NOT NULL,
echo     status_flag TEXT DEFAULT 'Open to Opportunities',
echo     avatar_url TEXT,
echo     department TEXT,
echo     designation TEXT,
echo     company_name TEXT,
echo     created_at TIMESTAMPTZ DEFAULT NOW(^),
echo     updated_at TIMESTAMPTZ DEFAULT NOW(^)
echo ^);
echo.
echo CREATE TABLE student_attributes (
echo     student_id UUID PRIMARY KEY REFERENCES profiles(id^) ON DELETE CASCADE,
echo     cgpa NUMERIC(3,2^) CHECK (cgpa ^>= 0 AND cgpa ^<= 10^),
echo     active_backlogs INT DEFAULT 0 CHECK (active_backlogs ^>= 0^),
echo     branch TEXT NOT NULL,
echo     passing_year INT NOT NULL,
echo     cp_leetcode_rating INT DEFAULT 0,
echo     cp_codeforces_rank TEXT DEFAULT 'Unrated',
echo     cp_hackerrank_badges JSONB DEFAULT '[]'::jsonb,
echo     verified_skill_matrix JSONB DEFAULT '{}'::jsonb,
echo     resume_url TEXT,
echo     linkedin_url TEXT,
echo     github_url TEXT,
echo     portfolio_url TEXT,
echo     created_at TIMESTAMPTZ DEFAULT NOW(^),
echo     updated_at TIMESTAMPTZ DEFAULT NOW(^)
echo ^);
echo.
echo CREATE TABLE job_postings (
echo     id UUID DEFAULT uuid_generate_v4(^) PRIMARY KEY,
echo     company_id UUID REFERENCES profiles(id^) ON DELETE CASCADE,
echo     title TEXT NOT NULL,
echo     description TEXT NOT NULL,
echo     min_cgpa NUMERIC(3,2^) DEFAULT 0.0,
echo     max_backlogs INT DEFAULT 0,
echo     eligible_branches TEXT[] DEFAULT '{}',
echo     passing_years INT[] DEFAULT '{}',
echo     required_skill_matrix JSONB NOT NULL DEFAULT '{}'::jsonb,
echo     is_mentorship_program BOOLEAN DEFAULT FALSE,
echo     location TEXT,
echo     salary_range TEXT,
echo     application_deadline TIMESTAMPTZ,
echo     is_active BOOLEAN DEFAULT TRUE,
echo     created_at TIMESTAMPTZ DEFAULT NOW(^),
echo     updated_at TIMESTAMPTZ DEFAULT NOW(^)
echo ^);
echo.
echo CREATE TABLE assessment_submissions (
echo     id UUID DEFAULT uuid_generate_v4(^) PRIMARY KEY,
echo     student_id UUID REFERENCES profiles(id^) ON DELETE CASCADE,
echo     job_id UUID REFERENCES job_postings(id^) ON DELETE CASCADE,
echo     status assessment_status DEFAULT 'NOT_STARTED',
echo     phase1_pseudocode TEXT,
echo     phase1_submitted_at TIMESTAMPTZ,
echo     phase1_score NUMERIC(5,2^),
echo     phase2_code TEXT,
echo     phase2_submitted_at TIMESTAMPTZ,
echo     phase2_score NUMERIC(5,2^),
echo     execution_telemetry JSONB DEFAULT '{}'::jsonb,
echo     proctoring_logs JSONB DEFAULT '{}'::jsonb,
echo     cheating_probability NUMERIC(5,2^) DEFAULT 0.0,
echo     integrity_index NUMERIC(5,2^) DEFAULT 100.0,
echo     feedback TEXT,
echo     created_at TIMESTAMPTZ DEFAULT NOW(^),
echo     updated_at TIMESTAMPTZ DEFAULT NOW(^),
echo     UNIQUE(student_id, job_id^)
echo ^);
echo.
echo CREATE TABLE noc_requests (
echo     id UUID DEFAULT uuid_generate_v4(^) PRIMARY KEY,
echo     student_id UUID REFERENCES profiles(id^) ON DELETE CASCADE,
echo     company_name TEXT NOT NULL,
echo     offer_letter_url TEXT NOT NULL,
echo     status noc_status DEFAULT 'PENDING',
echo     approved_by UUID REFERENCES profiles(id^),
echo     digital_signature_hash TEXT,
echo     rejection_reason TEXT,
echo     created_at TIMESTAMPTZ DEFAULT NOW(^),
echo     updated_at TIMESTAMPTZ DEFAULT NOW(^)
echo ^);
echo.
echo CREATE TABLE skill_endorsements (
echo     id UUID DEFAULT uuid_generate_v4(^) PRIMARY KEY,
echo     student_id UUID REFERENCES profiles(id^) ON DELETE CASCADE,
echo     endorser_id UUID REFERENCES profiles(id^) ON DELETE CASCADE,
echo     skill_name TEXT NOT NULL,
echo     skill_level skill_tier NOT NULL,
echo     endorsement_note TEXT,
echo     created_at TIMESTAMPTZ DEFAULT NOW(^),
echo     UNIQUE(student_id, endorser_id, skill_name^)
echo ^);
echo.
echo CREATE TABLE notifications (
echo     id UUID DEFAULT uuid_generate_v4(^) PRIMARY KEY,
echo     user_id UUID REFERENCES profiles(id^) ON DELETE CASCADE,
echo     title TEXT NOT NULL,
echo     message TEXT NOT NULL,
echo     type TEXT NOT NULL,
echo     is_read BOOLEAN DEFAULT FALSE,
echo     metadata JSONB DEFAULT '{}'::jsonb,
echo     created_at TIMESTAMPTZ DEFAULT NOW(^)
echo ^);
) > dbms\schema.sql

echo ✅ schema.sql created

:: ============================================
:: CREATE RLS POLICIES
:: ============================================
echo Creating RLS policies...

(
echo ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
echo ALTER TABLE student_attributes ENABLE ROW LEVEL SECURITY;
echo ALTER TABLE job_postings ENABLE ROW LEVEL SECURITY;
echo ALTER TABLE assessment_submissions ENABLE ROW LEVEL SECURITY;
echo ALTER TABLE noc_requests ENABLE ROW LEVEL SECURITY;
echo ALTER TABLE skill_endorsements ENABLE ROW LEVEL SECURITY;
echo ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
echo.
echo CREATE POLICY "Profiles are viewable by authenticated users" 
echo ON profiles FOR SELECT USING (auth.role(^) = 'authenticated'^);
echo.
echo CREATE POLICY "Users can update their own profile" 
echo ON profiles FOR UPDATE USING (auth.uid(^) = id^);
echo.
echo CREATE POLICY "Users can insert their own profile" 
echo ON profiles FOR INSERT WITH CHECK (auth.uid(^) = id^);
echo.
echo CREATE POLICY "Student attributes are viewable by authenticated users" 
echo ON student_attributes FOR SELECT USING (auth.role(^) = 'authenticated'^);
echo.
echo CREATE POLICY "Students can update their own attributes" 
echo ON student_attributes FOR UPDATE USING (auth.uid(^) = student_id^);
echo.
echo CREATE POLICY "Students can insert their own attributes" 
echo ON student_attributes FOR INSERT WITH CHECK (auth.uid(^) = student_id^);
echo.
echo CREATE POLICY "TPO can update any student attributes" 
echo ON student_attributes FOR UPDATE USING (
echo     EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid(^) AND role = 'TPO'^)
echo ^);
echo.
echo CREATE POLICY "Job postings are viewable by authenticated users" 
echo ON job_postings FOR SELECT USING (auth.role(^) = 'authenticated' AND is_active = TRUE^);
echo.
echo CREATE POLICY "Companies can manage their jobs" 
echo ON job_postings FOR ALL USING (auth.uid(^) = company_id^);
echo.
echo CREATE POLICY "TPO can manage all jobs" 
echo ON job_postings FOR ALL USING (
echo     EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid(^) AND role = 'TPO'^)
echo ^);
echo.
echo CREATE POLICY "Students can view their own submissions" 
echo ON assessment_submissions FOR SELECT USING (auth.uid(^) = student_id^);
echo.
echo CREATE POLICY "Students can create their own submissions" 
echo ON assessment_submissions FOR INSERT WITH CHECK (auth.uid(^) = student_id^);
echo.
echo CREATE POLICY "Students can update their own submissions" 
echo ON assessment_submissions FOR UPDATE USING (auth.uid(^) = student_id^);
echo.
echo CREATE POLICY "Companies can view submissions for their jobs" 
echo ON assessment_submissions FOR SELECT USING (
echo     EXISTS (SELECT 1 FROM job_postings WHERE id = job_id AND company_id = auth.uid(^)^)
echo ^);
echo.
echo CREATE POLICY "TPO can view all submissions" 
echo ON assessment_submissions FOR SELECT USING (
echo     EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid(^) AND role = 'TPO'^)
echo ^);
echo.
echo CREATE POLICY "Students can view their own NOC requests" 
echo ON noc_requests FOR SELECT USING (auth.uid(^) = student_id^);
echo.
echo CREATE POLICY "Students can create NOC requests" 
echo ON noc_requests FOR INSERT WITH CHECK (auth.uid(^) = student_id^);
echo.
echo CREATE POLICY "TPO can manage NOC requests" 
echo ON noc_requests FOR ALL USING (
echo     EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid(^) AND role = 'TPO'^)
echo ^);
) > dbms\rls_policies.sql

echo ✅ rls_policies.sql created

:: ============================================
:: CREATE BACKEND FILES
:: ============================================
echo Creating backend files...

:: config.py
(
echo from pydantic_settings import BaseSettings
echo from typing import Optional
echo import os
echo from dotenv import load_dotenv
echo.
echo load_dotenv(^)
echo.
echo class Settings(BaseSettings^):
echo     SUPABASE_URL: str = os.getenv("SUPABASE_URL", ""^)
echo     SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", ""^)
echo     SUPABASE_JWT_SECRET: str = os.getenv("SUPABASE_JWT_SECRET", ""^)
echo     BACKEND_URL: str = os.getenv("BACKEND_URL", "http://localhost:8000"^)
echo     FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173"^)
echo     ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development"^)
echo     REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379"^)
echo.
echo     class Config:
echo         case_sensitive = True
echo         env_file = ".env"
echo.
echo settings = Settings(^)
) > backend\app\config.py

echo ✅ config.py created

:: database.py
(
echo from supabase import create_client, Client
echo from typing import Optional
echo import redis
echo from .config import settings
echo.
echo class DatabaseManager:
echo     _instance: Optional['DatabaseManager'] = None
echo     _supabase_client: Optional[Client] = None
echo     _redis_client: Optional[redis.Redis] = None
echo.
echo     def __new__(cls^):
echo         if cls._instance is None:
echo             cls._instance = super(^).__new__(cls^)
echo             cls._instance._initialize_clients(^)
echo         return cls._instance
echo.
echo     def _initialize_clients(self^):
echo         if settings.SUPABASE_URL and settings.SUPABASE_KEY:
echo             self._supabase_client = create_client(
echo                 settings.SUPABASE_URL,
echo                 settings.SUPABASE_KEY
echo             ^)
echo.
echo         if settings.REDIS_URL:
echo             self._redis_client = redis.from_url(
echo                 settings.REDIS_URL,
echo                 decode_responses=True
echo             ^)
echo.
echo     @property
echo     def supabase(self^) -^> Client:
echo         if not self._supabase_client:
echo             raise Exception("Supabase client not initialized"^)
echo         return self._supabase_client
echo.
echo     @property
echo     def redis(self^) -^> redis.Redis:
echo         if not self._redis_client:
echo             raise Exception("Redis client not initialized"^)
echo         return self._redis_client
echo.
echo db_manager = DatabaseManager(^)
) > backend\app\database.py

echo ✅ database.py created

:: models/schemas.py
(
echo from pydantic import BaseModel, Field, EmailStr, validator
echo from typing import Optional, List, Dict, Any
echo from datetime import datetime
echo from enum import Enum
echo.
echo class UserRole(str, Enum^):
echo     STUDENT = "STUDENT"
echo     COMPANY = "COMPANY"
echo     TPO = "TPO"
echo     ACADEMICIAN = "ACADEMICIAN"
echo.
echo class SkillTier(str, Enum^):
echo     BEGINNER = "BEGINNER"
echo     INTERMEDIATE = "INTERMEDIATE"
echo     ADVANCED = "ADVANCED"
echo.
echo class NOCStatus(str, Enum^):
echo     PENDING = "PENDING"
echo     APPROVED = "APPROVED"
echo     REJECTED = "REJECTED"
echo.
echo class ProfileBase(BaseModel^):
echo     email: EmailStr
echo     full_name: str
echo     role: UserRole
echo     status_flag: str = "Open to Opportunities"
echo     avatar_url: Optional[str] = None
echo.
echo class ProfileCreate(ProfileBase^):
echo     id: str
echo.
echo class ProfileResponse(ProfileBase^):
echo     id: str
echo     created_at: datetime
echo     updated_at: datetime
echo.
echo     class Config:
echo         from_attributes = True
echo.
echo class StudentAttributesBase(BaseModel^):
echo     cgpa: Optional[float] = Field(None, ge=0, le=10^)
echo     active_backlogs: int = Field(0, ge=0^)
echo     branch: str
echo     passing_year: int
echo     cp_leetcode_rating: int = 0
echo     cp_codeforces_rank: str = "Unrated"
echo     cp_hackerrank_badges: List[str] = []
echo     verified_skill_matrix: Dict[str, SkillTier] = {}
echo     resume_url: Optional[str] = None
echo.
echo class StudentAttributesCreate(StudentAttributesBase^):
echo     student_id: str
echo.
echo class StudentAttributesResponse(StudentAttributesBase^):
echo     student_id: str
echo     created_at: datetime
echo     updated_at: datetime
echo.
echo     class Config:
echo         from_attributes = True
echo.
echo class JobPostingBase(BaseModel^):
echo     title: str
echo     description: str
echo     min_cgpa: float = Field(0.0, ge=0, le=10^)
echo     max_backlogs: int = Field(0, ge=0^)
echo     eligible_branches: List[str] = []
echo     passing_years: List[int] = []
echo     required_skill_matrix: Dict[str, SkillTier] = {}
echo     is_mentorship_program: bool = False
echo     location: Optional[str] = None
echo     salary_range: Optional[str] = None
echo.
echo class JobPostingCreate(JobPostingBase^):
echo     company_id: str
echo.
echo class JobPostingResponse(JobPostingBase^):
echo     id: str
echo     company_id: str
echo     is_active: bool
echo     created_at: datetime
echo     updated_at: datetime
echo.
echo     class Config:
echo         from_attributes = True
echo.
echo class NOCRequestBase(BaseModel^):
echo     student_id: str
echo     company_name: str
echo     offer_letter_url: str
echo.
echo class NOCRequestCreate(NOCRequestBase^):
echo     pass
echo.
echo class NOCRequestResponse(NOCRequestBase^):
echo     id: str
echo     status: NOCStatus
echo     approved_by: Optional[str] = None
echo     digital_signature_hash: Optional[str] = None
echo     created_at: datetime
echo     updated_at: datetime
echo.
echo     class Config:
echo         from_attributes = True
) > backend\app\models\schemas.py

echo ✅ schemas.py created

:: routers/auth.py
(
echo from fastapi import APIRouter, Depends, HTTPException, status
echo from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
echo from typing import Optional
echo from datetime import datetime, timedelta
echo import jwt
echo from ..config import settings
echo from ..database import db_manager
echo from ..models.schemas import ProfileCreate, ProfileResponse, UserRole
echo.
echo router = APIRouter(^)
echo security = HTTPBearer(^)
echo.
echo @router.post("/signup", response_model=ProfileResponse^)
echo async def signup(profile_data: ProfileCreate, credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     try:
echo         existing_profile = await db_manager.execute_query(
echo             "profiles", "select", filters={"id": profile_data.id}
echo         ^)
echo.
echo         if existing_profile:
echo             raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Profile already exists"^)
echo.
echo         profile = await db_manager.execute_query("profiles", "insert", data=profile_data.dict(^)^)
echo.
echo         if profile_data.role == UserRole.STUDENT:
echo             await db_manager.execute_query(
echo                 "student_attributes", "insert",
echo                 data={"student_id": profile_data.id, "branch": "", "passing_year": datetime.now(^).year + 4}
echo             ^)
echo.
echo         return profile[0] if profile else None
echo     except Exception as e:
echo         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"Authentication failed: {str(e^)}"^)
echo.
echo @router.post("/login"^)
echo async def login(credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     return {"message": "Login endpoint", "token": credentials.credentials[:10]}
echo.
echo @router.get("/me", response_model=ProfileResponse^)
echo async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     return {"id": "test", "email": "test@example.com", "full_name": "Test User", "role": "STUDENT"}
) > backend\app\routers\auth.py

echo ✅ auth.py created

:: routers/jobs.py
(
echo from fastapi import APIRouter, Depends, HTTPException, status
echo from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
echo from typing import Optional, List
echo from ..database import db_manager
echo from ..models.schemas import JobPostingCreate, JobPostingResponse
echo.
echo router = APIRouter(^)
echo security = HTTPBearer(^)
echo.
echo @router.get("/", response_model=List[JobPostingResponse]^)
echo async def get_all_jobs(credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     try:
echo         jobs = await db_manager.execute_query("job_postings", "select"^)
echo         return jobs or []
echo     except Exception as e:
echo         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to fetch jobs: {str(e^)}"^)
echo.
echo @router.post("/", response_model=JobPostingResponse^)
echo async def create_job(job_data: JobPostingCreate, credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     try:
echo         job = await db_manager.execute_query("job_postings", "insert", data=job_data.dict(^)^)
echo         return job[0] if job else None
echo     except Exception as e:
echo         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to create job: {str(e^)}"^)
) > backend\app\routers\jobs.py

echo ✅ jobs.py created

:: routers/students.py
(
echo from fastapi import APIRouter, Depends, HTTPException, status
echo from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
echo from typing import Optional, List
echo from ..database import db_manager
echo from ..models.schemas import StudentAttributesResponse
echo.
echo router = APIRouter(^)
echo security = HTTPBearer(^)
echo.
echo @router.get("/", response_model=List[StudentAttributesResponse]^)
echo async def get_all_students(credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     try:
echo         students = await db_manager.execute_query("student_attributes", "select"^)
echo         return students or []
echo     except Exception as e:
echo         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to fetch students: {str(e^)}"^)
) > backend\app\routers\students.py

echo ✅ students.py created

:: routers/assessments.py
(
echo from fastapi import APIRouter, Depends, HTTPException, status
echo from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
echo from typing import Optional, List
echo from ..database import db_manager
echo.
echo router = APIRouter(^)
echo security = HTTPBearer(^)
echo.
echo @router.get("/"^)
echo async def get_assessments(credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     try:
echo         assessments = await db_manager.execute_query("assessment_submissions", "select"^)
echo         return assessments or []
echo     except Exception as e:
echo         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to fetch assessments: {str(e^)}"^)
) > backend\app\routers\assessments.py

echo ✅ assessments.py created

:: routers/noc.py
(
echo from fastapi import APIRouter, Depends, HTTPException, status
echo from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
echo from typing import Optional, List
echo from ..database import db_manager
echo.
echo router = APIRouter(^)
echo security = HTTPBearer(^)
echo.
echo @router.get("/"^)
echo async def get_noc_requests(credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     try:
echo         requests = await db_manager.execute_query("noc_requests", "select"^)
echo         return requests or []
echo     except Exception as e:
echo         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to fetch NOC requests: {str(e^)}"^)
) > backend\app\routers\noc.py

echo ✅ noc.py created

:: routers/analytics.py
(
echo from fastapi import APIRouter, Depends, HTTPException, status
echo from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
echo from ..database import db_manager
echo.
echo router = APIRouter(^)
echo security = HTTPBearer(^)
echo.
echo @router.get("/placement-stats"^)
echo async def get_placement_stats(credentials: HTTPAuthorizationCredentials = Depends(security^)^):
echo     return {
echo         "total_students": 100,
echo         "total_placed": 75,
echo         "placement_rate": 75.0,
echo         "average_cgpa": 8.5
echo     }
) > backend\app\routers\analytics.py

echo ✅ analytics.py created

:: main.py with routers
(
echo from fastapi import FastAPI
echo from fastapi.middleware.cors import CORSMiddleware
echo import uvicorn
echo from .routers import auth, jobs, students, assessments, noc, analytics
echo.
echo app = FastAPI(
echo     title="HireArchy API",
echo     description="Unified Academia-Industry Intelligence ^& Placement Ecosystem",
echo     version="1.0.0"
echo ^)
echo.
echo app.add_middleware(
echo     CORSMiddleware,
echo     allow_origins=["*"],
echo     allow_credentials=True,
echo     allow_methods=["*"],
echo     allow_headers=["*"],
echo ^)
echo.
echo app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
echo app.include_router(jobs.router, prefix="/api/v1/jobs", tags=["Jobs"])
echo app.include_router(students.router, prefix="/api/v1/students", tags=["Students"])
echo app.include_router(assessments.router, prefix="/api/v1/assessments", tags=["Assessments"])
echo app.include_router(noc.router, prefix="/api/v1/noc", tags=["NOC Requests"])
echo app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])
echo.
echo @app.get("/"^)
echo async def root(^):
echo     return {"name": "HireArchy API", "status": "operational"}
echo.
echo @app.get("/health"^)
echo async def health_check(^):
echo     return {"status": "healthy"}
echo.
echo if __name__ == "__main__":
echo     uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True^)
) > backend\app\main.py

echo ✅ main.py updated with routers

echo.
echo ========================================
echo ✅ ALL FILES CREATED SUCCESSFULLY!
echo ========================================
echo.
echo Files created:
dir /s /b *.py *.sql *.json
echo.
pause