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
            "branch": "Computer Science & Engineering",
            "cgpa": 8.9,
            "passing_year": 2026,
            "skills": {"Full-Stack Web Development": "EXPERT", "Data Structures & Algorithms": "EXPERT", "Machine Learning & AI": "INTERMEDIATE"},
        },
        {
            "id": "tpo-0001-vikram-malhotra",
            "email": "tpo@hirearchy.edu",
            "full_name": "Dr. Vikram Malhotra",
            "role": "TPO",
            "department": "Office of Training & Placement (TPO)",
            "designation": "Director & Head of Training and Placements",
        },
        {
            "id": "com-0001-sarah-jenkins",
            "email": "recruiter@google.com",
            "full_name": "Sarah Jenkins",
            "role": "COMPANY",
            "company_name": "Google Cloud & AI Systems",
            "designation": "University Talent & Engineering Recruiter",
        },
        {
            "id": "aca-0001-priya-nair",
            "email": "faculty@hirearchy.edu",
            "full_name": "Prof. Priya Nair",
            "role": "ACADEMICIAN",
            "department": "Computer Science & AI Systems",
            "designation": "Dean of Academic Research & Curriculum",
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
                    u.get("branch", "Computer Science & Engineering"),
                    u.get("passing_year", 2026),
                    u.get("cgpa", 8.9),
                    0,
                    1860,
                    "Specialist",
                    json.dumps(["5★ Problem Solving", "5★ Python", "4★ React"]),
                    json.dumps(u.get("skills", {})),
                    "https://hirearchy.edu/resumes/aarav_sharma_cse.pdf",
                    "https://linkedin.com/in/aarav-sharma-cse",
                    "https://github.com/aarav-dev",
                    "https://aarav-dev.hirearchy.edu"
                )
            )

    students_data = [
        ("Sneha Patel", "sneha.patel@hirearchy.edu", "AI & Machine Learning", 9.4, {"Machine Learning & AI": "EXPERT", "PyTorch": "EXPERT", "Computer Vision": "INTERMEDIATE"}),
        ("Pooja Reddy", "pooja.reddy@hirearchy.edu", "Information Technology", 8.9, {"Full-Stack Web Development": "EXPERT", "React & TypeScript": "EXPERT", "Cloud APIs": "EXPERT"}),
        ("Rohan Verma", "rohan.verma@hirearchy.edu", "Computer Science & Engineering", 8.7, {"Data Structures & Algorithms": "EXPERT", "Distributed Systems": "EXPERT", "FastAPI": "EXPERT"}),
        ("Karan Mehta", "karan.mehta@hirearchy.edu", "Electronics & Communication (ECE)", 8.6, {"Embedded Systems & C++": "EXPERT", "IoT Protocols": "INTERMEDIATE", "Robotics": "BEGINNER"}),
        ("Ananya Iyer", "ananya.iyer@hirearchy.edu", "Data Science & Analytics", 9.1, {"Python & Data Engineering": "EXPERT", "SQL & Analytics": "EXPERT", "Machine Learning": "EXPERT"}),
        ("Aditya Rao", "aditya.rao@hirearchy.edu", "Electrical & Electronics (EEE)", 7.9, {"Microcontrollers": "EXPERT", "Circuit Design": "INTERMEDIATE"}),
        ("Divya Nair", "divya.nair@hirearchy.edu", "Cybersecurity & Networks", 8.5, {"Zero Trust Security": "EXPERT", "Cloud Security": "INTERMEDIATE"}),
        ("Nikhil Gupta", "nikhil.gupta@hirearchy.edu", "Mechanical Engineering", 8.0, {"CAD / SolidWorks": "EXPERT", "Automation": "INTERMEDIATE"}),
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
                2026,
                cgpa,
                0,
                1600 + i * 45,
                "Expert" if cgpa > 9.0 else "Specialist",
                json.dumps(["5★ Coding Excellence", "5★ Verified Problem Solving"]),
                json.dumps(skills),
                f"https://hirearchy.edu/resumes/{s_id}.pdf",
                f"https://linkedin.com/in/{s_id}",
                f"https://github.com/{s_id}",
                f"https://{s_id}.hirearchy.edu"
            )
        )

    jobs = [
        {
            "id": "job-goog-2026",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Software Development Engineer I (Cloud & AI)",
            "company": "Google India",
            "location": "Bangalore / Hyderabad",
            "salary": "₹34.5 LPA",
            "description": "Build scalable distributed systems, cloud microservices, and AI-driven data processing pipelines serving millions of active users.",
            "min_cgpa": 8.0,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science & Engineering", "Information Technology", "AI & Machine Learning"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Data Structures & Algorithms": "EXPERT", "Full-Stack Web Development": "INTERMEDIATE"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-msft-2026",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Software Engineering Intern & Cloud Systems",
            "company": "Microsoft IDC",
            "location": "Hyderabad / Noida",
            "salary": "₹28.0 LPA",
            "description": "Develop next-generation Azure Cloud infrastructure, developer platforms, and enterprise AI tooling.",
            "min_cgpa": 7.5,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science & Engineering", "Information Technology", "Electronics & Communication (ECE)"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Data Structures & Algorithms": "EXPERT", "Cloud Computing & DevOps": "INTERMEDIATE"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-amzn-2026",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Applied AI & Machine Learning Scientist",
            "company": "Amazon AWS Labs",
            "location": "Bangalore / Remote",
            "salary": "₹32.0 LPA",
            "description": "Design and deploy deep learning models, LLM fine-tuning pipelines, and computer vision systems for large-scale multimodal applications.",
            "min_cgpa": 8.0,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science & Engineering", "AI & Machine Learning", "Data Science & Analytics"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Machine Learning & AI": "EXPERT", "Python & Data Engineering": "EXPERT"}),
            "is_mentorship_program": 0,
        },
        {
            "id": "job-tcs-rd-2026",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Systems Architecture & IoT Innovation Lead",
            "company": "TCS Research & Innovation",
            "location": "Pune / Chennai",
            "salary": "₹14.5 LPA",
            "description": "Lead embedded systems architecture, edge computing solutions, and smart industrial automation frameworks.",
            "min_cgpa": 7.0,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Electronics & Communication (ECE)", "Electrical & Electronics (EEE)", "Mechanical Engineering"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Embedded Systems & C++": "EXPERT", "Cloud Computing & DevOps": "INTERMEDIATE"}),
            "is_mentorship_program": 1,
        },
        {
            "id": "job-isro-2026",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Graduate Research Fellow (Satellite Data & Vision Systems)",
            "company": "ISRO / DRDO Tech Hub",
            "location": "Bengaluru / Ahmedabad",
            "salary": "₹16.0 LPA + Govt Grant",
            "description": "Process multispectral satellite imagery, geospatial telemetry, and orbital trajectory analytics using advanced neural vision networks.",
            "min_cgpa": 7.8,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science & Engineering", "Electronics & Communication (ECE)", "Data Science & Analytics"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Machine Learning & AI": "EXPERT", "Data Structures & Algorithms": "INTERMEDIATE"}),
            "is_mentorship_program": 1,
        },
        {
            "id": "job-goldman-2026",
            "company_id": "com-0001-sarah-jenkins",
            "title": "Quantitative Systems Developer (Low Latency)",
            "company": "Goldman Sachs",
            "location": "Bangalore / Mumbai",
            "salary": "₹38.0 LPA",
            "description": "Architect microsecond execution systems, statistical arbitrage modeling, and high-throughput financial pipelines.",
            "min_cgpa": 8.5,
            "max_backlogs": 0,
            "eligible_branches": json.dumps(["Computer Science & Engineering", "Information Technology", "AI & Machine Learning"]),
            "passing_years": json.dumps([2024, 2025, 2026]),
            "required_skill_matrix": json.dumps({"Data Structures & Algorithms": "EXPERT", "High-Performance Computing": "EXPERT"}),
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
            "id": "NOC-ENGG-2026-001",
            "student_id": "stu-0001-aarav-sharma",
            "company_name": "Google India (Cloud Infrastructure)",
            "offer_letter_url": "https://hirearchy.edu/offers/google-sde-offer.pdf",
            "role_title": "Software Development Engineer Intern",
            "ctc": 34.5,
            "status": "APPROVED",
            "approved_by": "tpo-0001-vikram-malhotra",
            "digital_signature_hash": "a7f3b89e4c1298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852",
            "remarks": "Approved by Directorate of Placement & TPO for 6-month industrial internship.",
        },
        {
            "id": "NOC-ENGG-2026-002",
            "student_id": "stu-0003-pooja-reddy",
            "company_name": "Microsoft IDC (Azure Systems)",
            "offer_letter_url": "https://hirearchy.edu/offers/microsoft-offer.pdf",
            "role_title": "Software Engineering Intern",
            "ctc": 28.0,
            "status": "APPROVED",
            "approved_by": "tpo-0001-vikram-malhotra",
            "digital_signature_hash": "9f83c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b899",
            "remarks": "Authorized for 6-month industrial internship with Azure Core Engineering team.",
        },
        {
            "id": "NOC-ENGG-2026-003",
            "student_id": "stu-0002-sneha-patel",
            "company_name": "Amazon AWS Labs (Bedrock AI)",
            "offer_letter_url": "https://hirearchy.edu/offers/amazon-aws-offer.pdf",
            "role_title": "Applied Machine Learning Intern",
            "ctc": 32.0,
            "status": "PENDING",
            "approved_by": None,
            "digital_signature_hash": None,
            "remarks": "Awaiting departmental clearance and final verification by Academic Dean.",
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

    conn.commit()
    print("Database initialized and seeded!")
