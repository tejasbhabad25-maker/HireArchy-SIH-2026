# HireArchy Unified Final Backend (`finalbackend`)

Unified Academia-Industry Intelligence & Placement Ecosystem API. This folder combines all capabilities, algorithms, database seeds, and endpoints from both `backend` and `backend2`.

---

## 🌟 Key Features Included

1. **Authentication & Multi-Role Profiles (`/api/v1/auth`, `/api/v1/profiles`)**
   - Self-hosted JWT auth with PBKDF2 password hashing + Supabase JWT verification support.
   - 4 Roles: `STUDENT`, `TPO`, `COMPANY`, `ACADEMICIAN`.
   - `/demo-users` endpoint for 1-click test login.
   - Profile management with avatar, department, designation, and company fields.
   - Query profile by ID (`GET /profiles/{id}`).

2. **Student Pool & Competency Hub (`/api/v1/students`)**
   - Detailed student attributes (branch, CGPA, backlogs, passing year, verified skill matrix).
   - Competitive programming aggregator (`/sync-cp` / `/sync-cp-metrics`).
   - Student filtering by branch & CGPA for TPO/recruiter view.
   - Query student by ID (`GET /students/{id}`).

3. **Job Portal & Smart Matching Engine (`/api/v1/jobs`)**
   - Full job posting CRUD (`POST`, `PATCH`, `DELETE`).
   - Student inline match percentage, eligibility check, matching & missing skills.
   - **Role Landing Predictor** (`GET /jobs/{id}/match`) with **Smart Course Engine** recommendations.
   - **Targeted Opportunity Stream** (`GET /jobs/me/matches`) sorted by compatibility.
   - 1-click job applications and applicant tracking (`/apply`, `/my-applications`).

4. **Assessment & Anti-Cheating Integrity Engine (`/api/v1/assessments`)**
   - Comprehensive 40,000+ line question bank with MCQ skill evaluation and automatic badge upgrades.
   - Two-phase coding challenge sandbox with test case runner (`/challenges`).
   - Full spec **7-Signal Anti-Cheating Integrity Engine** (`compute_integrity`) tracking environment, webcam/gaze, keystrokes, MOSS similarity, and AI probability.
   - Structured assessment lifecycle (`start` ➔ `phase1` ➔ `phase2` ➔ `proctoring`).

5. **Automated NOC Workflow (`/api/v1/noc`)**
   - Internship NOC application with offer letter URL and stipend details.
   - Status filtering (`status_filter=PENDING|APPROVED|REJECTED`).
   - TPO / Academician 1-click digital approval with SHA-256 tamper-proof seal.

6. **Analytics & Institutional Radar (`/api/v1/analytics`)**
   - Live placement metrics: placement rate, average CGPA, active opportunities, pending NOCs.
   - Top hiring companies breakdown and branch-wise placement breakdown.
   - **Curriculum-Industry Skill Gap Radar** (`/skill-gap-radar`): institutional heatmap of skill deficits.
   - Job analytics (`/job-analytics`): active postings and mentorship programs.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Development Server
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. API Documentation
Open your browser at:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
