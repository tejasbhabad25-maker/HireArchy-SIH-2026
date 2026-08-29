# HireArchy Backend (FastAPI + Supabase)

A real, working FastAPI backend for HireArchy — Supabase is the database/auth
provider, Row Level Security enforces who can see/edit what, and the two
"engine" modules implement the spec's algorithms exactly (not mocked).

## What's actually implemented (vs. the old `.bat`/`.py` generator scripts)

| Feature from the spec | Where |
|---|---|
| Supabase Postgres schema + RLS for all 6 core tables | `dbms/schema.sql` |
| JWT auth (Supabase) + role-based access control | `app/core/security.py` |
| Signup / login / me | `app/routers/auth.py` |
| Student skill matrix, CP metrics, resume | `app/routers/students.py` |
| Job postings + eligibility filters | `app/routers/jobs.py` |
| **Role Landing Probability Engine** + Smart Course Engine | `app/engine/role_landing_predictor.py` |
| Two-phase OA workflow (locked Phase 1 → unlocked Phase 2) | `app/routers/assessments.py` |
| **Integrity Index / Cheating Probability formula (exact)** | `app/engine/integrity_calculator.py` |
| Baseline-discrepancy anomaly check | `app/engine/integrity_calculator.py::check_baseline_discrepancy` |
| Automated NOC workflow + digital signature hash | `app/routers/noc.py` |
| TPO macro analytics + skill-gap radar | `app/routers/analytics.py` |

The old files (`setup.bat`, `create_backend_complete.bat`, `create_full_backend.py`,
etc.) generated a backend made entirely of hardcoded mock responses with no
real database calls, no real auth, and no implementation of the integrity
formula — they're superseded by this backend and safe to delete.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor**, paste the contents of `dbms/schema.sql`, run it.
   (Optionally also run `dbms/seed.sql` for a few demo assessments.)
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret, server-only)
4. Go to **Project Settings → API → JWT Settings** and copy the `JWT Secret` →
   `SUPABASE_JWT_SECRET`.
5. (Recommended for local dev) In **Authentication → Providers → Email**,
   turn OFF "Confirm email" so signup returns a session immediately.

## 2. Configure the backend

```bash
cd backend
cp .env.example .env
# fill in the four SUPABASE_* values from step 1
pip install -r requirements.txt --break-system-packages
```

## 3. Run it

```bash
uvicorn app.main:app --reload --port 8000
```

- Swagger UI: http://localhost:8000/docs
- Health check: http://localhost:8000/health (shows `supabase_configured: true/false`)

## 4. Try the flow end-to-end

```bash
# 1. Sign up a student
curl -X POST localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"student1@test.com","password":"password123","full_name":"Asha Rao","role":"STUDENT"}'
# -> copy access_token from the response

# 2. Fill in the student's profile (skills, CGPA, branch)
curl -X PUT localhost:8000/api/v1/students/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>" -H "Content-Type: application/json" \
  -d '{"branch":"CSE","passing_year":2026,"cgpa":8.4,"active_backlogs":0,
       "verified_skill_matrix":{"DSA":"INTERMEDIATE","Python":"ADVANCED"}}'

# 3. Sign up a company, post a job (use that account's access_token)
curl -X POST localhost:8000/api/v1/jobs \
  -H "Authorization: Bearer <COMPANY_TOKEN>" -H "Content-Type: application/json" \
  -d '{"title":"Backend Engineer","description":"...", "min_cgpa":7.5,
       "eligible_branches":["CSE"],"passing_years":[2026],
       "required_skill_matrix":{"DSA":"ADVANCED","Python":"INTERMEDIATE"}}'

# 4. As the student, get the Role Landing Probability match + course recs
curl localhost:8000/api/v1/jobs/me/matches -H "Authorization: Bearer <ACCESS_TOKEN>"
```

## 5. How RLS + the backend fit together

Every request (except signup/login) carries the user's Supabase JWT. The
backend does **not** use one shared privileged connection for normal reads —
`get_user_client(access_token)` in `app/db/supabase_client.py` attaches the
caller's JWT to PostgREST requests, so Postgres' Row Level Security policies
(defined in `dbms/schema.sql`) are the real enforcement layer: a student
literally cannot `SELECT` another student's `assessment_attempts` row, no
matter what the API layer does. FastAPI's `require_roles(...)` dependency is
a fast-fail UX layer on top of that, not the only line of defense.

## 6. Still stubbed (intentionally, needs your API keys/credentials)

- `POST /api/v1/students/me/sync-cp-metrics` — wire real LeetCode/Codeforces/
  HackerRank API calls in `app/routers/students.py`.
- Twilio WhatsApp / Resend email notifications — add a `notifications.py`
  service using `settings.TWILIO_*` / `settings.RESEND_API_KEY` once you have
  those accounts; the config fields already exist in `app/core/config.py`.
- Live code execution/judging for Phase 2 (`test_cases_passed` etc. are
  currently supplied by the client) — plug in Judge0/Piston or a sandboxed
  runner in `assessments.py::submit_phase2`.
