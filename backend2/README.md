# HireArchy — Unified Academia-Industry Intelligence & Placement Ecosystem

## Project structure
```
hirearchy/
├── dbms/
│   ├── schema.sql   # Supabase/Postgres schema + Row Level Security policies
│   └── seed.sql      # optional demo data (assessments)
└── backend/
    ├── app/
    │   ├── core/       # settings, JWT auth + RBAC
    │   ├── db/         # Supabase client factory
    │   ├── engine/      # Integrity Index engine + Role Landing Probability engine
    │   ├── models/      # Pydantic schemas
    │   └── routers/     # auth, profiles, students, jobs, assessments, noc, analytics
    ├── requirements.txt
    ├── .env.example
    └── README.md       # full setup + API walkthrough
```
Frontend (`frontend/`) is intentionally not included yet — this pass is
backend + database only, per request.

## Quick start
See `backend/README.md` for the full walkthrough. Short version:

1. Run `dbms/schema.sql` in your Supabase project's SQL editor.
2. `cd backend && cp .env.example .env` and fill in your Supabase keys.
3. `pip install -r requirements.txt --break-system-packages`
4. `uvicorn app.main:app --reload --port 8000` → docs at `/docs`.

## What changed from the previous version of this project

The old `setup.bat`, `create_backend_complete.bat`, `create_full_backend.py`
etc. were Windows batch/Python scripts that *generated* a backend consisting
entirely of hardcoded mock JSON responses — no real database, no real auth,
and the integrity-index / role-landing-probability formulas from the spec
were never actually implemented. This backend replaces that with:

- Real Supabase Postgres tables + Row Level Security (not mocked)
- Real Supabase Auth-based JWT verification and RBAC
- The exact Integrity Index / Cheating Probability formulas from the spec
- A working Role Landing Probability Engine + Smart Course Engine
- An enforced two-phase assessment state machine (Phase 2 literally cannot
  be submitted before Phase 1, checked server-side against the DB row)
- A real automated NOC approval workflow with a verifiable digital-signature
  hash

You can safely delete the old `.bat` / generator `.py` files.
