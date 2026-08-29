@echo off
echo Creating HireArchy Project Structure...
echo.

:: Create folders
mkdir dbms 2>nul
mkdir backend 2>nul
mkdir backend\app 2>nul
mkdir backend\app\models 2>nul
mkdir backend\app\routers 2>nul
mkdir backend\app\services 2>nul
mkdir backend\app\utils 2>nul
mkdir backend\app\middleware 2>nul
mkdir frontend 2>nul
mkdir frontend\src 2>nul
mkdir frontend\src\components 2>nul
mkdir frontend\src\pages 2>nul
mkdir frontend\src\stores 2>nul
mkdir frontend\src\types 2>nul
mkdir frontend\src\hooks 2>nul
mkdir frontend\src\lib 2>nul

:: Create database schema
echo CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; > dbms\schema.sql
echo. >> dbms\schema.sql
echo CREATE TYPE user_role AS ENUM ('STUDENT', 'COMPANY', 'TPO', 'ACADEMICIAN'); >> dbms\schema.sql
echo CREATE TYPE skill_tier AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED'); >> dbms\schema.sql
echo CREATE TYPE noc_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED'); >> dbms\schema.sql
echo. >> dbms\schema.sql
echo CREATE TABLE profiles ( >> dbms\schema.sql
echo     id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, >> dbms\schema.sql
echo     email TEXT UNIQUE NOT NULL, >> dbms\schema.sql
echo     full_name TEXT NOT NULL, >> dbms\schema.sql
echo     role user_role NOT NULL, >> dbms\schema.sql
echo     status_flag TEXT DEFAULT 'Open to Opportunities', >> dbms\schema.sql
echo     avatar_url TEXT, >> dbms\schema.sql
echo     created_at TIMESTAMPTZ DEFAULT NOW() >> dbms\schema.sql
echo ); >> dbms\schema.sql
echo. >> dbms\schema.sql
echo CREATE TABLE student_attributes ( >> dbms\schema.sql
echo     student_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE, >> dbms\schema.sql
echo     cgpa NUMERIC(3,2), >> dbms\schema.sql
echo     active_backlogs INT DEFAULT 0, >> dbms\schema.sql
echo     branch TEXT NOT NULL, >> dbms\schema.sql
echo     passing_year INT NOT NULL, >> dbms\schema.sql
echo     cp_leetcode_rating INT DEFAULT 0, >> dbms\schema.sql
echo     cp_codeforces_rank TEXT DEFAULT 'Unrated', >> dbms\schema.sql
echo     cp_hackerrank_badges JSONB DEFAULT '[]'::jsonb, >> dbms\schema.sql
echo     verified_skill_matrix JSONB DEFAULT '{}'::jsonb, >> dbms\schema.sql
echo     resume_url TEXT >> dbms\schema.sql
echo ); >> dbms\schema.sql
echo. >> dbms\schema.sql
echo CREATE TABLE job_postings ( >> dbms\schema.sql
echo     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY, >> dbms\schema.sql
echo     company_id UUID REFERENCES profiles(id) ON DELETE CASCADE, >> dbms\schema.sql
echo     title TEXT NOT NULL, >> dbms\schema.sql
echo     description TEXT NOT NULL, >> dbms\schema.sql
echo     min_cgpa NUMERIC(3,2) DEFAULT 0.0, >> dbms\schema.sql
echo     max_backlogs INT DEFAULT 0, >> dbms\schema.sql
echo     eligible_branches TEXT[], >> dbms\schema.sql
echo     passing_years INT[], >> dbms\schema.sql
echo     required_skill_matrix JSONB NOT NULL, >> dbms\schema.sql
echo     is_mentorship_program BOOLEAN DEFAULT FALSE, >> dbms\schema.sql
echo     created_at TIMESTAMPTZ DEFAULT NOW() >> dbms\schema.sql
echo ); >> dbms\schema.sql
echo. >> dbms\schema.sql
echo CREATE TABLE assessment_submissions ( >> dbms\schema.sql
echo     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY, >> dbms\schema.sql
echo     student_id UUID REFERENCES profiles(id) ON DELETE CASCADE, >> dbms\schema.sql
echo     job_id UUID REFERENCES job_postings(id) ON DELETE CASCADE, >> dbms\schema.sql
echo     phase1_pseudocode TEXT, >> dbms\schema.sql
echo     phase1_submitted_at TIMESTAMPTZ, >> dbms\schema.sql
echo     phase2_code TEXT, >> dbms\schema.sql
echo     execution_telemetry JSONB DEFAULT '{}'::jsonb, >> dbms\schema.sql
echo     proctoring_logs JSONB DEFAULT '{}'::jsonb, >> dbms\schema.sql
echo     cheating_probability NUMERIC(5,2) DEFAULT 0.0, >> dbms\schema.sql
echo     integrity_index NUMERIC(5,2) DEFAULT 100.0, >> dbms\schema.sql
echo     created_at TIMESTAMPTZ DEFAULT NOW() >> dbms\schema.sql
echo ); >> dbms\schema.sql
echo. >> dbms\schema.sql
echo CREATE TABLE noc_requests ( >> dbms\schema.sql
echo     id UUID DEFAULT uuid_generate_v4() PRIMARY KEY, >> dbms\schema.sql
echo     student_id UUID REFERENCES profiles(id) ON DELETE CASCADE, >> dbms\schema.sql
echo     company_name TEXT NOT NULL, >> dbms\schema.sql
echo     offer_letter_url TEXT NOT NULL, >> dbms\schema.sql
echo     status noc_status DEFAULT 'PENDING', >> dbms\schema.sql
echo     approved_by UUID REFERENCES profiles(id), >> dbms\schema.sql
echo     digital_signature_hash TEXT, >> dbms\schema.sql
echo     created_at TIMESTAMPTZ DEFAULT NOW() >> dbms\schema.sql
echo ); >> dbms\schema.sql

:: Create backend files
echo fastapi==0.104.1 > backend\requirements.txt
echo uvicorn[standard]==0.24.0 >> backend\requirements.txt
echo python-dotenv==1.0.0 >> backend\requirements.txt
echo supabase==2.3.1 >> backend\requirements.txt
echo pydantic==2.5.0 >> backend\requirements.txt
echo pydantic-settings==2.1.0 >> backend\requirements.txt
echo httpx==0.25.1 >> backend\requirements.txt
echo python-multipart==0.0.6 >> backend\requirements.txt
echo python-jose[cryptography]==3.3.0 >> backend\requirements.txt
echo passlib[bcrypt]==1.7.4 >> backend\requirements.txt
echo redis==5.0.1 >> backend\requirements.txt
echo celery==5.3.4 >> backend\requirements.txt

:: Create main.py
echo from fastapi import FastAPI > backend\app\main.py
echo from fastapi.middleware.cors import CORSMiddleware >> backend\app\main.py
echo import uvicorn >> backend\app\main.py
echo. >> backend\app\main.py
echo app = FastAPI( >> backend\app\main.py
echo     title="HireArchy API", >> backend\app\main.py
echo     description="Unified Academia-Industry Intelligence & Placement Ecosystem", >> backend\app\main.py
echo     version="1.0.0" >> backend\app\main.py
echo ) >> backend\app\main.py
echo. >> backend\app\main.py
echo app.add_middleware( >> backend\app\main.py
echo     CORSMiddleware, >> backend\app\main.py
echo     allow_origins=["*"], >> backend\app\main.py
echo     allow_credentials=True, >> backend\app\main.py
echo     allow_methods=["*"], >> backend\app\main.py
echo     allow_headers=["*"], >> backend\app\main.py
echo ) >> backend\app\main.py
echo. >> backend\app\main.py
echo @app.get("/") >> backend\app\main.py
echo async def root(): >> backend\app\main.py
echo     return {"name": "HireArchy API", "status": "operational"} >> backend\app\main.py
echo. >> backend\app\main.py
echo @app.get("/health") >> backend\app\main.py
echo async def health_check(): >> backend\app\main.py
echo     return {"status": "healthy"} >> backend\app\main.py
echo. >> backend\app\main.py
echo if __name__ == "__main__": >> backend\app\main.py
echo     uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True) >> backend\app\main.py

:: Create empty __init__.py files
echo. > backend\app\__init__.py
echo. > backend\app\models\__init__.py
echo. > backend\app\routers\__init__.py
echo. > backend\app\services\__init__.py
echo. > backend\app\utils\__init__.py
echo. > backend\app\middleware\__init__.py

:: Create frontend package.json
echo { > frontend\package.json
echo   "name": "hirearchy-frontend", >> frontend\package.json
echo   "version": "1.0.0", >> frontend\package.json
echo   "private": true, >> frontend\package.json
echo   "type": "module", >> frontend\package.json
echo   "scripts": { >> frontend\package.json
echo     "dev": "vite", >> frontend\package.json
echo     "build": "tsc && vite build", >> frontend\package.json
echo     "preview": "vite preview" >> frontend\package.json
echo   }, >> frontend\package.json
echo   "dependencies": { >> frontend\package.json
echo     "@monaco-editor/react": "^4.6.0", >> frontend\package.json
echo     "@supabase/supabase-js": "^2.39.0", >> frontend\package.json
echo     "axios": "^1.6.2", >> frontend\package.json
echo     "framer-motion": "^10.16.16", >> frontend\package.json
echo     "lucide-react": "^0.294.0", >> frontend\package.json
echo     "react": "^18.2.0", >> frontend\package.json
echo     "react-dom": "^18.2.0", >> frontend\package.json
echo     "react-router-dom": "^6.20.1", >> frontend\package.json
echo     "recharts": "^2.10.3", >> frontend\package.json
echo     "zustand": "^4.4.7" >> frontend\package.json
echo   }, >> frontend\package.json
echo   "devDependencies": { >> frontend\package.json
echo     "@types/react": "^18.2.43", >> frontend\package.json
echo     "@types/react-dom": "^18.2.17", >> frontend\package.json
echo     "@vitejs/plugin-react": "^4.2.1", >> frontend\package.json
echo     "typescript": "^5.3.2", >> frontend\package.json
echo     "vite": "^5.0.8" >> frontend\package.json
echo   } >> frontend\package.json
echo } >> frontend\package.json

:: Create README
echo # HireArchy - Unified Academia-Industry Intelligence ^& Placement Ecosystem > README.md
echo. >> README.md
echo ## Project Structure >> README.md
echo - dbms/ - Database schemas >> README.md
echo - backend/ - FastAPI backend >> README.md
echo - frontend/ - React frontend >> README.md
echo. >> README.md
echo ## Setup Instructions >> README.md
echo 1. Run SQL files in dbms/ on Supabase >> README.md
echo 2. cd backend ^&^& pip install -r requirements.txt >> README.md
echo 3. cd frontend ^&^& npm install >> README.md

echo.
echo ========================================
echo Project created successfully!
echo ========================================
echo.
echo Files created:
dir /s /b

pause