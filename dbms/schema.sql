CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM ('STUDENT', 'COMPANY', 'TPO', 'ACADEMICIAN');
CREATE TYPE skill_tier AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
CREATE TYPE noc_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE assessment_status AS ENUM ('NOT_STARTED', 'PHASE1_COMPLETED', 'PHASE2_COMPLETED', 'EVALUATED');

CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role user_role NOT NULL,
    status_flag TEXT DEFAULT 'Open to Opportunities',
    avatar_url TEXT,
    department TEXT,
    designation TEXT,
    company_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE student_attributes (
    student_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    cgpa NUMERIC(3,2) CHECK (cgpa >= 0 AND cgpa <= 10),
    active_backlogs INT DEFAULT 0 CHECK (active_backlogs >= 0),
    branch TEXT NOT NULL,
    passing_year INT NOT NULL,
    cp_leetcode_rating INT DEFAULT 0,
    cp_codeforces_rank TEXT DEFAULT 'Unrated',
    cp_hackerrank_badges JSONB DEFAULT '[]'::jsonb,
    verified_skill_matrix JSONB DEFAULT '{}'::jsonb,
    resume_url TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE job_postings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    company_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    min_cgpa NUMERIC(3,2) DEFAULT 0.0,
    max_backlogs INT DEFAULT 0,
    eligible_branches TEXT[] DEFAULT '{}',
    passing_years INT[] DEFAULT '{}',
    required_skill_matrix JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_mentorship_program BOOLEAN DEFAULT FALSE,
    location TEXT,
    salary_range TEXT,
    application_deadline TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE assessment_submissions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    job_id UUID REFERENCES job_postings(id) ON DELETE CASCADE,
    status assessment_status DEFAULT 'NOT_STARTED',
    phase1_pseudocode TEXT,
    phase1_submitted_at TIMESTAMPTZ,
    phase1_score NUMERIC(5,2),
    phase2_code TEXT,
    phase2_submitted_at TIMESTAMPTZ,
    phase2_score NUMERIC(5,2),
    execution_telemetry JSONB DEFAULT '{}'::jsonb,
    proctoring_logs JSONB DEFAULT '{}'::jsonb,
    cheating_probability NUMERIC(5,2) DEFAULT 0.0,
    integrity_index NUMERIC(5,2) DEFAULT 100.0,
    feedback TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, job_id)
);

CREATE TABLE noc_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    offer_letter_url TEXT NOT NULL,
    status noc_status DEFAULT 'PENDING',
    approved_by UUID REFERENCES profiles(id),
    digital_signature_hash TEXT,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE skill_endorsements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    endorser_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    skill_level skill_tier NOT NULL,
    endorsement_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, endorser_id, skill_name)
);

CREATE TABLE notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
