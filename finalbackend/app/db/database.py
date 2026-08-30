import json
import os
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.core.config import settings
from app.core.security import hash_password

DB_PATH = Path(settings.DATABASE_PATH)


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_database():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        full_name TEXT NOT NULL,
        created_at TEXT NOT NULL
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS profiles (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL,
        status_flags TEXT DEFAULT '{}',
        avatar_url TEXT,
        department TEXT,
        designation TEXT,
        company_name TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (id) REFERENCES users (id) ON DELETE CASCADE
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS student_attributes (
        student_id TEXT PRIMARY KEY,
        branch TEXT NOT NULL DEFAULT 'Computer Science',
        passing_year INTEGER NOT NULL DEFAULT 2025,
        cgpa REAL NOT NULL DEFAULT 8.5,
        active_backlogs INTEGER NOT NULL DEFAULT 0,
        cp_leetcode_rating INTEGER NOT NULL DEFAULT 1650,
        cp_codeforces_rank TEXT NOT NULL DEFAULT 'Specialist',
        cp_hackerrank_badges TEXT NOT NULL DEFAULT '[]',
        verified_skill_matrix TEXT NOT NULL DEFAULT '{}',
        resume_url TEXT DEFAULT 'https://hirearchy.edu/resumes/sample.pdf',
        linkedin_url TEXT DEFAULT 'https://linkedin.com/in/aarav-sharma-cse',
        github_url TEXT DEFAULT 'https://github.com/aaravsharma-dev',
        portfolio_url TEXT DEFAULT 'https://aaravsharma.dev',
        FOREIGN KEY (student_id) REFERENCES profiles (id) ON DELETE CASCADE
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        company_id TEXT,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT NOT NULL DEFAULT 'Bangalore / Remote',
        salary TEXT NOT NULL DEFAULT '20-32 LPA',
        description TEXT NOT NULL,
        min_cgpa REAL NOT NULL DEFAULT 7.5,
        max_backlogs INTEGER NOT NULL DEFAULT 0,
        eligible_branches TEXT NOT NULL DEFAULT '[]',
        passing_years TEXT NOT NULL DEFAULT '[]',
        required_skill_matrix TEXT NOT NULL DEFAULT '{}',
        is_mentorship_program INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS assessment_attempts (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        assessment_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'PHASE1_IN_PROGRESS',
        phase1_pseudocode TEXT,
        phase1_submitted_at TEXT,
        phase2_code TEXT,
        execution_telemetry TEXT NOT NULL DEFAULT '{}',
        proctoring_logs TEXT NOT NULL DEFAULT '{}',
        cheating_probability REAL NOT NULL DEFAULT 0.0,
        integrity_index REAL NOT NULL DEFAULT 100.0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (student_id) REFERENCES profiles (id) ON DELETE CASCADE
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS assessments (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        skill_tag TEXT NOT NULL,
        phase1_duration_mins INTEGER NOT NULL DEFAULT 7,
        phase2_duration_mins INTEGER NOT NULL DEFAULT 45,
        questions TEXT NOT NULL DEFAULT '[]',
        test_cases TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS job_applications (
        id TEXT PRIMARY KEY,
        job_id TEXT NOT NULL,
        student_id TEXT NOT NULL,
        cover_note TEXT,
        status TEXT NOT NULL DEFAULT 'APPLIED',
        created_at TEXT NOT NULL,
        UNIQUE (job_id, student_id),
        FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES profiles (id) ON DELETE CASCADE
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS assessment_submissions (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        skill_tag TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        percentage REAL NOT NULL,
        verified_level TEXT,
        answers_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL,
        FOREIGN KEY (student_id) REFERENCES profiles (id) ON DELETE CASCADE
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS two_phase_attempts (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        challenge_id TEXT NOT NULL,
        phase1_pseudocode TEXT,
        phase2_code TEXT,
        proctoring_logs TEXT NOT NULL DEFAULT '{}',
        cheating_probability REAL NOT NULL DEFAULT 0.0,
        integrity_index REAL NOT NULL DEFAULT 100.0,
        status TEXT NOT NULL DEFAULT 'SUBMITTED',
        created_at TEXT NOT NULL,
        FOREIGN KEY (student_id) REFERENCES profiles (id) ON DELETE CASCADE
    )""")

    cursor.execute("""CREATE TABLE IF NOT EXISTS noc_requests (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        company_name TEXT NOT NULL,
        offer_letter_url TEXT NOT NULL,
        role_title TEXT DEFAULT 'Software Engineer Intern',
        ctc REAL DEFAULT 18.0,
        status TEXT NOT NULL DEFAULT 'PENDING',
        approved_by TEXT,
        digital_signature_hash TEXT,
        remarks TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (student_id) REFERENCES profiles (id) ON DELETE CASCADE
    )""")

    conn.commit()
    seed_initial_data(conn)
    conn.close()


def seed_initial_data(conn: sqlite3.Connection):
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] > 0:
        return

    now = datetime.now(timezone.utc).isoformat()
    default_pwd_hash = hash_password("password123")

    demo_users = [
        {
            "id": "stu-0001-aarav-sharma",
            "email": "student@hirearchy.edu",
            "full_name": "Aarav Sharma",
            "role": "STUDENT",
            "branch": "Computer Science",
            "cgpa": 8.9,
            "passing_year": 2025,
            "skills": {"DSA": "INTERMEDIATE", "Python": "BEGINNER", "DBMS": "INTERMEDIATE"},
        },
        {
            "id": "tpo-0001-vikram-malhotra",
            "email": "tpo@hirearchy.edu",
            "full_name": "Dr. Vikram Malhotra",
            "role": "TPO",
            "department": "Training & Placement Cell",
            "designation": "Head of Placements",
        },
        {
            "id": "com-0001-sarah-jenkins",
            "email": "recruiter@google.com",
            "full_name": "Sarah Jenkins",
            "role": "COMPANY",
            "company_name": "Google",
            "designation": "Senior Technical Recruiter",
        },
        {
            "id": "aca-0001-priya-nair",
            "email": "faculty@hirearchy.edu",
            "full_name": "Prof. Priya Nair",
            "role": "ACADEMICIAN",
            "department": "Computer Science & Engineering",
            "designation": "Associate Professor & Dean",
        },
    ]

    for u in demo_users:
        cursor.execute(
            "INSERT INTO users (id, email, password_hash, role, full_name, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (u["id"], u["email"], default_pwd_hash, u["role"], u["full_name"], now)
        )
        cursor.execute(
            "INSERT INTO profiles (id, email, full_name, role, status_flags, avatar_url, department, designation, company_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (u["id"], u["email"], u["full_name"], u["role"], "{}", None, u.get("department"), u.get("designation"), u.get("company_name"), now, now)
        )
        if u["role"] == "STUDENT":
            cursor.execute(
                "INSERT INTO student_attributes (student_id, branch, passing_year, cgpa, active_backlogs, cp_leetcode_rating, cp_codeforces_rank, cp_hackerrank_badges, verified_skill_matrix, resume_url, linkedin_url, github_url, portfolio_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    u["id"],
                    u.get("branch", "Computer Science"),
                    u.get("passing_year", 2025),
                    u.get("cgpa", 8.9),
                    0,
                    1780,
                    "Specialist",
                    json.dumps(["5? Problem Solving", "5? Python", "4? SQL"]),
                    json.dumps(u.get("skills", {})),
                    "https://hirearchy.edu/resumes/aarav.pdf",
                    "https://linkedin.com/in/aarav-sharma-cse",
                    "https://github.com/aaravsharma-dev",
                    "https://aaravsharma.dev"
                )
            )

    students_data = [
        ("Ananya Iyer", "ananya.iyer@hirearchy.edu", "Computer Science", 9.4, {"DSA": "EXPERT", "Python": "EXPERT", "Frontend": "INTERMEDIATE"}),
        ("Rohan Verma", "rohan.verma@hirearchy.edu", "Computer Science", 8.7, {"DSA": "INTERMEDIATE", "DBMS": "INTERMEDIATE", "Backend": "EXPERT"}),
        ("Sneha Patel", "sneha.patel@hirearchy.edu", "Information Technology", 8.2, {"Frontend": "EXPERT", "Python": "INTERMEDIATE"}),
        ("Karan Mehta", "karan.mehta@hirearchy.edu", "Electronics & Comm.", 8.6, {"VLSI": "EXPERT", "Embedded": "INTERMEDIATE", "DSA": "BEGINNER"}),
        ("Pooja Reddy", "pooja.reddy@hirearchy.edu", "Computer Science", 9.1, {"DSA": "EXPERT", "ML": "EXPERT", "Python": "EXPERT"}),
        ("Aditya Rao", "aditya.rao@hirearchy.edu", "Electrical Eng.", 7.9, {"Embedded": "EXPERT", "VLSI": "INTERMEDIATE"}),
        ("Divya Nair", "divya.nair@hirearchy.edu", "Information Technology", 8.5, {"Cloud": "EXPERT", "Backend": "INTERMEDIATE"}),
        ("Nikhil Gupta", "nikhil.gupta@hirearchy.edu", "Computer Science", 8.0, {"Networks": "EXPERT", "DSA": "INTERMEDIATE"}),
    ]

    for i, (name, email, branch, cgpa, skills) in enumerate(students_data, start=2):
        s_id = f"stu-000{i}-{name.lower().replace(' ', '-')}"
        cursor.execute(
            "INSERT INTO users (id, email, password_hash, role, full_name, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (s_id, email, default_pwd_hash, "STUDENT", name, now)
        )
        cursor.execute(
            "INSERT INTO profiles (id, email, full_name, role, status_flags, avatar_url, department, designation, company_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (s_id, email, name, "STUDENT", "{}", None, branch, "Student", None, now, now)
        )
        cursor.execute(
            "INSERT INTO student_attributes (student_id, branch, passing_year, cgpa, active_backlogs, cp_leetcode_rating, cp_codeforces_rank, cp_hackerrank_badges, verified_skill_matrix, resume_url, linkedin_url, github_url, portfolio_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (
                s_id,
                branch,
                2025,
                cgpa,
                0,
                1500 + i * 45,
                "Expert" if cgpa > 9.0 else "Specialist",
                json.dumps(["5? Problem Solving", "5? Python"]),
                json.dumps(skills),
                f"https://hirearchy.edu/resumes/{s_id}.pdf",
                f"https://linkedin.com/in/{s_id}",
                f"https://github.com/{s_id}",
                f"https://{s_id}.dev"
            )
        )

    jobs = [
        {
            "id": "job-001",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Software Development Engineer I",
            "company": "Google",
            "location": "Bangalore, India",
            "salary": "28 - 38 LPA",
            "description": "Join Google Cloud and Core Systems. Design resilient, high-throughput microservices, optimize low-latency algorithms, and collaborate across global engineering teams.",
            "min_cgpa": 8.0,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science", "Information Technology", "Electronics & Comm."]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"DSA": "EXPERT", "Python": "INTERMEDIATE", "Backend": "INTERMEDIATE"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-002",
            "company_id": "com-0001-sarah-jenkins",
            "title": "AI / Machine Learning Engineer",
            "company": "Microsoft",
            "location": "Hyderabad, India",
            "salary": "24 - 34 LPA",
            "description": "Develop LLM architectures, fine-tuning pipelines, and distributed deep learning models for Microsoft Azure AI services.",
            "min_cgpa": 8.2,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science", "Information Technology", "AI/DS"]),
            "passing_years": json.dumps([2024, 2025]),
            "required_skill_matrix": json.dumps({"ML": "EXPERT", "Python": "EXPERT", "DSA": "INTERMEDIATE"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-003",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Frontend Platform Engineer",
            "company": "Amazon",
            "location": "Mumbai / Remote",
            "salary": "20 - 30 LPA",
            "description": "Build accessible, ultra-fast web experiences for millions of prime customers utilizing React, TypeScript, and modern web vitals optimization.",
            "min_cgpa": 7.5,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science", "Information Technology"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Frontend": "EXPERT", "DSA": "BEGINNER"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-004",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Silicon / VLSI Design Engineer",
            "company": "Intel",
            "location": "Bangalore, India",
            "salary": "22 - 32 LPA",
            "description": "Work on next-generation processor architecture, RTL design, Verilog synthesis, and timing closure for high-performance computing.",
            "min_cgpa": 7.8,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Electronics & Comm.", "Electrical Eng."]),
            "passing_years": json.dumps([2024, 2025]),
            "required_skill_matrix": json.dumps({"VLSI": "EXPERT", "Embedded": "INTERMEDIATE"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-005",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Database & Distributed Systems Engineer",
            "company": "Oracle",
            "location": "Pune / Bangalore",
            "salary": "18 - 26 LPA",
            "description": "Scale autonomous relational database engines, query optimizers, and cloud persistence architectures.",
            "min_cgpa": 7.5,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science", "Information Technology"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"DBMS": "EXPERT", "DSA": "INTERMEDIATE"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-006",
            "company_id": "com-0001-sarah-jenkins",
            "title": "DevOps & Site Reliability Engineer",
            "company": "Adobe",
            "location": "Noida / Bangalore",
            "salary": "22 - 30 LPA",
            "description": "Automate multi-region Kubernetes clusters, CI/CD telemetry, and infrastructure-as-code deployments for Adobe Creative Cloud.",
            "min_cgpa": 7.5,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science", "Information Technology"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Cloud": "INTERMEDIATE", "Backend": "INTERMEDIATE"}),
            "is_mentorship_program": 0,
        },
    ]

    for j in jobs:
        cursor.execute(
            "INSERT INTO jobs (id, company_id, title, company, location, salary, description, min_cgpa, max_backlogs, eligible_branches, passing_years, required_skill_matrix, is_mentorship_program, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (
                j["id"], j["company_id"], j["title"], j["company"], j["location"], j["salary"],
                j["description"], j["min_cgpa"], j["max_backlogs"], j["eligible_branches"],
                j["passing_years"], j["required_skill_matrix"], j["is_mentorship_program"], now
            )
        )

    noc_samples = [
        {
            "id": "noc-001",
            "student_id": "stu-0001-aarav-sharma",
            "company_name": "Google India Pvt Ltd",
            "offer_letter_url": "https://hirearchy.edu/offers/aarav_google_internship.pdf",
            "role_title": "Software Engineering Intern",
            "ctc": 24.0,
            "status": "APPROVED",
            "approved_by": "tpo-0001-vikram-malhotra",
            "digital_signature_hash": "7a8f8b34c0e66d92128a113c49bc80e69882a98f121e7804ea8841a182046fa2",
            "remarks": "Approved by TPO for 6-month winter internship with full academic credit transfer.",
        },
        {
            "id": "noc-002",
            "student_id": "stu-0001-aarav-sharma",
            "company_name": "Microsoft R&D India",
            "offer_letter_url": "https://hirearchy.edu/offers/aarav_microsoft_intern.pdf",
            "role_title": "Cloud Engineering Intern",
            "ctc": 20.0,
            "status": "PENDING",
            "approved_by": None,
            "digital_signature_hash": None,
            "remarks": "Awaiting Department HOD NOC verification checklist.",
        },
        {
            "id": "noc-003",
            "student_id": "stu-0002-ananya-iyer",
            "company_name": "Amazon Development Centre",
            "offer_letter_url": "https://hirearchy.edu/offers/ananya_amazon.pdf",
            "role_title": "SDE Intern",
            "ctc": 22.0,
            "status": "APPROVED",
            "approved_by": "tpo-0001-vikram-malhotra",
            "digital_signature_hash": "4e58a2d3b4f6e7c8910213141516171819202122232425262728293031323334",
            "remarks": "Approved under On-Campus placement policy.",
        },
    ]

    for n in noc_samples:
        cursor.execute(
            "INSERT INTO noc_requests (id, student_id, company_name, offer_letter_url, role_title, ctc, status, approved_by, digital_signature_hash, remarks, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (
                n["id"], n["student_id"], n["company_name"], n["offer_letter_url"], n["role_title"],
                n["ctc"], n["status"], n["approved_by"], n["digital_signature_hash"], n["remarks"], now, now
            )
        )

    conn.commit()
    print("Database initialized and seeded!")
