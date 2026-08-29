-- =====================================================================
-- HireArchy — Supabase / PostgreSQL schema
-- Run this in Supabase Studio -> SQL Editor (or `supabase db push`).
-- Safe to re-run: guarded with IF NOT EXISTS / DROP POLICY IF EXISTS.
-- =====================================================================

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
do $$ begin
  create type user_role as enum ('STUDENT', 'COMPANY', 'TPO', 'ACADEMICIAN');
exception when duplicate_object then null; end $$;

do $$ begin
  create type skill_tier as enum ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
exception when duplicate_object then null; end $$;

do $$ begin
  create type noc_status as enum ('PENDING', 'APPROVED', 'REJECTED');
exception when duplicate_object then null; end $$;

do $$ begin
  create type attempt_status as enum (
    'PHASE1_IN_PROGRESS', 'PHASE1_SUBMITTED', 'PHASE2_IN_PROGRESS',
    'SUBMITTED', 'AUTO_SUBMITTED', 'FLAGGED'
  );
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- profiles  (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    email text unique not null,
    full_name text not null,
    role user_role not null,
    status_flags jsonb not null default '{}'::jsonb,
    avatar_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- student_attributes  (1:1 with profiles where role = STUDENT)
-- ---------------------------------------------------------------------
create table if not exists public.student_attributes (
    student_id uuid primary key references public.profiles(id) on delete cascade,
    branch text not null default '',
    passing_year int not null default 0,
    cgpa numeric(4,2) not null default 0 check (cgpa >= 0 and cgpa <= 10),
    active_backlogs int not null default 0,
    cp_metrics jsonb not null default '{
        "leetcode_rating": 0, "leetcode_solved": 0,
        "codeforces_rank": "Unrated", "codeforces_rating": 0,
        "hackerrank_badges": []
    }'::jsonb,
    verified_skill_matrix jsonb not null default '{}'::jsonb,  -- {"DSA": "ADVANCED", ...}
    resume_url text,
    updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- jobs
-- ---------------------------------------------------------------------
create table if not exists public.jobs (
    id uuid primary key default uuid_generate_v4(),
    company_id uuid not null references public.profiles(id) on delete cascade,
    title text not null,
    description text not null,
    min_cgpa numeric(4,2) not null default 0,
    max_backlogs int not null default 0,
    eligible_branches text[] not null default '{}',
    passing_years int[] not null default '{}',
    required_skill_matrix jsonb not null default '{}'::jsonb,
    is_mentorship_program boolean not null default false,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- assessments  (skill tests / OA templates)
-- ---------------------------------------------------------------------
create table if not exists public.assessments (
    id uuid primary key default uuid_generate_v4(),
    title text not null,
    skill_tag text not null,
    phase1_duration_mins int not null default 7,
    phase2_duration_mins int not null default 45,
    questions jsonb not null default '[]'::jsonb,
    test_cases jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- assessment_attempts  (two-phase OA + proctoring telemetry)
-- ---------------------------------------------------------------------
create table if not exists public.assessment_attempts (
    id uuid primary key default uuid_generate_v4(),
    student_id uuid not null references public.profiles(id) on delete cascade,
    assessment_id uuid not null references public.assessments(id) on delete cascade,
    status attempt_status not null default 'PHASE1_IN_PROGRESS',
    phase1_pseudocode text,
    phase1_submitted_at timestamptz,
    phase2_code text,
    execution_telemetry jsonb not null default '{}'::jsonb,
    proctoring_logs jsonb not null default '{}'::jsonb,
    cheating_probability numeric(5,2) not null default 0.0,
    integrity_index numeric(5,2) not null default 100.0,
    created_at timestamptz not null default now(),
    unique (student_id, assessment_id)
);

-- ---------------------------------------------------------------------
-- noc_requests
-- ---------------------------------------------------------------------
create table if not exists public.noc_requests (
    id uuid primary key default uuid_generate_v4(),
    student_id uuid not null references public.profiles(id) on delete cascade,
    company_name text not null,
    offer_letter_url text not null,
    role_title text,
    ctc numeric(12,2),
    status noc_status not null default 'PENDING',
    approved_by uuid references public.profiles(id),
    digital_signature_hash text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_jobs_updated_at on public.jobs;
create trigger trg_jobs_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

drop trigger if exists trg_noc_updated_at on public.noc_requests;
create trigger trg_noc_updated_at before update on public.noc_requests
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Helper: current user's role, used inside RLS policies.
-- SECURITY DEFINER so it can read profiles regardless of the caller's
-- own row-level access, avoiding recursive-policy issues.
-- ---------------------------------------------------------------------
create or replace function public.current_user_role()
returns user_role
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.student_attributes enable row level security;
alter table public.jobs enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.noc_requests enable row level security;

-- ---- profiles ----
drop policy if exists "profiles_select_own_or_staff" on public.profiles;
create policy "profiles_select_own_or_staff" on public.profiles
  for select using (
    id = auth.uid() or public.current_user_role() in ('TPO', 'COMPANY', 'ACADEMICIAN')
  );

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());

-- ---- student_attributes ----
drop policy if exists "student_attrs_select" on public.student_attributes;
create policy "student_attrs_select" on public.student_attributes
  for select using (
    student_id = auth.uid() or public.current_user_role() in ('TPO', 'COMPANY')
  );

drop policy if exists "student_attrs_upsert_own" on public.student_attributes;
create policy "student_attrs_upsert_own" on public.student_attributes
  for insert with check (student_id = auth.uid());

drop policy if exists "student_attrs_update_own" on public.student_attributes;
create policy "student_attrs_update_own" on public.student_attributes
  for update using (student_id = auth.uid());

-- ---- jobs ----
drop policy if exists "jobs_select_all_authenticated" on public.jobs;
create policy "jobs_select_all_authenticated" on public.jobs
  for select using (auth.role() = 'authenticated');

drop policy if exists "jobs_insert_own_company" on public.jobs;
create policy "jobs_insert_own_company" on public.jobs
  for insert with check (company_id = auth.uid() and public.current_user_role() = 'COMPANY');

drop policy if exists "jobs_update_own_company" on public.jobs;
create policy "jobs_update_own_company" on public.jobs
  for update using (company_id = auth.uid());

-- ---- assessments ----
drop policy if exists "assessments_select_all_authenticated" on public.assessments;
create policy "assessments_select_all_authenticated" on public.assessments
  for select using (auth.role() = 'authenticated');

drop policy if exists "assessments_insert_staff" on public.assessments;
create policy "assessments_insert_staff" on public.assessments
  for insert with check (public.current_user_role() in ('TPO', 'ACADEMICIAN'));

-- ---- assessment_attempts ----
drop policy if exists "attempts_select_own_or_staff" on public.assessment_attempts;
create policy "attempts_select_own_or_staff" on public.assessment_attempts
  for select using (
    student_id = auth.uid() or public.current_user_role() in ('TPO', 'ACADEMICIAN', 'COMPANY')
  );

drop policy if exists "attempts_insert_own" on public.assessment_attempts;
create policy "attempts_insert_own" on public.assessment_attempts
  for insert with check (student_id = auth.uid());

drop policy if exists "attempts_update_own" on public.assessment_attempts;
create policy "attempts_update_own" on public.assessment_attempts
  for update using (student_id = auth.uid());

-- ---- noc_requests ----
drop policy if exists "noc_select_own_or_tpo" on public.noc_requests;
create policy "noc_select_own_or_tpo" on public.noc_requests
  for select using (student_id = auth.uid() or public.current_user_role() = 'TPO');

drop policy if exists "noc_insert_own" on public.noc_requests;
create policy "noc_insert_own" on public.noc_requests
  for insert with check (student_id = auth.uid());

drop policy if exists "noc_update_tpo_only" on public.noc_requests;
create policy "noc_update_tpo_only" on public.noc_requests
  for update using (public.current_user_role() = 'TPO');

-- =====================================================================
-- Helpful indexes
-- =====================================================================
create index if not exists idx_jobs_active on public.jobs (is_active);
create index if not exists idx_jobs_company on public.jobs (company_id);
create index if not exists idx_attempts_student on public.assessment_attempts (student_id);
create index if not exists idx_attempts_assessment on public.assessment_attempts (assessment_id);
create index if not exists idx_noc_student on public.noc_requests (student_id);
create index if not exists idx_noc_status on public.noc_requests (status);
create index if not exists idx_student_attrs_branch on public.student_attributes (branch);
