import os

# Create directories
directories = [
    'backend/app/routers',
    'backend/app/services',
    'backend/app/models',
    'backend/app/utils',
]

for directory in directories:
    os.makedirs(directory, exist_ok=True)

# ============================================
# COMPLETE MAIN.PY
# ============================================
main_py = '''from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import time
from typing import Dict, Any

app = FastAPI(
    title="HireArchy API",
    description="Unified Academia-Industry Intelligence & Placement Ecosystem",
    version="2.0.0"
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
    return {"name": "HireArchy API", "version": "2.0.0", "status": "operational"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": time.time()}

# ============ STUDENT ROUTES ============
@app.get("/api/v1/students")
async def get_students():
    students = [
        {"id": "1", "name": "John Doe", "branch": "CSE", "cgpa": 8.5, "skills": ["DSA", "Python", "DBMS"]},
        {"id": "2", "name": "Jane Smith", "branch": "ECE", "cgpa": 9.0, "skills": ["VLSI", "Embedded", "C++"]},
        {"id": "3", "name": "Bob Johnson", "branch": "IT", "cgpa": 7.8, "skills": ["Frontend", "React", "Node.js"]},
    ]
    return students

@app.get("/api/v1/students/{student_id}")
async def get_student(student_id: str):
    return {
        "id": student_id,
        "name": "John Doe",
        "branch": "CSE",
        "cgpa": 8.5,
        "backlogs": 0,
        "passing_year": 2024,
        "cp_leetcode_rating": 1800,
        "cp_codeforces_rank": "Expert",
        "skills": {"DSA": "ADVANCED", "Python": "INTERMEDIATE", "DBMS": "BEGINNER"}
    }

# ============ JOB ROUTES ============
@app.get("/api/v1/jobs")
async def get_jobs():
    jobs = [
        {"id": "1", "title": "Software Engineer", "company": "Google", "min_cgpa": 7.5, "skills_required": {"DSA": "ADVANCED", "Python": "INTERMEDIATE"}},
        {"id": "2", "title": "VLSI Design Engineer", "company": "Intel", "min_cgpa": 8.0, "skills_required": {"VLSI": "ADVANCED", "Embedded": "INTERMEDIATE"}},
        {"id": "3", "title": "Frontend Developer", "company": "Amazon", "min_cgpa": 7.0, "skills_required": {"Frontend": "ADVANCED", "React": "INTERMEDIATE"}},
        {"id": "4", "title": "Database Engineer", "company": "Oracle", "min_cgpa": 7.5, "skills_required": {"DBMS": "ADVANCED", "SQL": "INTERMEDIATE"}},
    ]
    return jobs

@app.get("/api/v1/jobs/{job_id}")
async def get_job(job_id: str):
    return {"id": job_id, "title": "Software Engineer", "company": "Google", "description": "Build scalable systems"}

# ============ ASSESSMENT ROUTES ============
@app.get("/api/v1/assessments/skills")
async def get_skill_tests():
    tests = [
        {"id": "dsa", "name": "Data Structures & Algorithms", "duration": 60, "questions": 20},
        {"id": "cp", "name": "Competitive Programming", "duration": 90, "questions": 15},
        {"id": "dbms", "name": "Database Management", "duration": 45, "questions": 25},
        {"id": "frontend", "name": "Frontend Development", "duration": 60, "questions": 20},
        {"id": "backend", "name": "Backend Development", "duration": 60, "questions": 20},
        {"id": "vlsi", "name": "VLSI Design", "duration": 45, "questions": 15},
        {"id": "embedded", "name": "Embedded Systems", "duration": 45, "questions": 15},
    ]
    return tests

@app.get("/api/v1/assessments/{skill_id}/questions")
async def get_questions(skill_id: str):
    questions = {
        "dsa": [
            {"id": 1, "question": "What is the time complexity of binary search?", "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"], "answer": 1},
            {"id": 2, "question": "Which data structure uses LIFO?", "options": ["Queue", "Stack", "Array", "Linked List"], "answer": 1},
            {"id": 3, "question": "What is the best case for quicksort?", "options": ["O(n)", "O(n log n)", "O(log n)", "O(n²)"], "answer": 1},
        ],
        "dbms": [
            {"id": 1, "question": "Which normal form eliminates transitive dependency?", "options": ["1NF", "2NF", "3NF", "BCNF"], "answer": 2},
            {"id": 2, "question": "What does ACID stand for?", "options": ["Atomicity, Consistency, Isolation, Durability", "Accuracy, Completeness, Integrity, Durability", "Atomicity, Completeness, Isolation, Durability", "None of these"], "answer": 0},
        ],
        "frontend": [
            {"id": 1, "question": "What does CSS stand for?", "options": ["Cascading Style Sheets", "Creative Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"], "answer": 0},
            {"id": 2, "question": "Which framework is used for React?", "options": ["Angular", "Vue", "React", "All of these"], "answer": 2},
        ],
        "vlsi": [
            {"id": 1, "question": "What does VLSI stand for?", "options": ["Very Large Scale Integration", "Very Large System Integration", "Very Large Scale Implementation", "None of these"], "answer": 0},
            {"id": 2, "question": "Which language is used for VLSI design?", "options": ["Python", "Verilog", "Java", "C++"], "answer": 1},
        ],
    }
    return questions.get(skill_id, [])

# ============ TPO DASHBOARD ROUTES ============
@app.get("/api/v1/tpo/dashboard")
async def get_tpo_dashboard():
    return {
        "total_students": 500,
        "placed_students": 350,
        "placement_rate": 70.0,
        "pending_noc": 25,
        "active_jobs": 35,
        "total_companies": 50,
        "skill_distribution": {
            "DSA": {"BEGINNER": 150, "INTERMEDIATE": 200, "ADVANCED": 150},
            "Python": {"BEGINNER": 100, "INTERMEDIATE": 250, "ADVANCED": 150},
            "DBMS": {"BEGINNER": 200, "INTERMEDIATE": 200, "ADVANCED": 100},
            "Frontend": {"BEGINNER": 180, "INTERMEDIATE": 170, "ADVANCED": 150},
            "VLSI": {"BEGINNER": 250, "INTERMEDIATE": 150, "ADVANCED": 100},
            "Embedded": {"BEGINNER": 220, "INTERMEDIATE": 180, "ADVANCED": 100},
        },
        "company_placements": [
            {"company": "Google", "students": 25},
            {"company": "Microsoft", "students": 20},
            {"company": "Amazon", "students": 30},
            {"company": "Intel", "students": 15},
            {"company": "Oracle", "students": 18},
        ],
        "branch_wise": [
            {"branch": "CSE", "placed": 150, "total": 200},
            {"branch": "IT", "placed": 80, "total": 120},
            {"branch": "ECE", "placed": 70, "total": 100},
            {"branch": "EEE", "placed": 50, "total": 80},
        ]
    }

@app.get("/api/v1/tpo/noc-requests")
async def get_pending_noc():
    requests = [
        {"id": "1", "student": "John Doe", "company": "Google", "status": "PENDING", "date": "2024-01-15"},
        {"id": "2", "student": "Jane Smith", "company": "Microsoft", "status": "PENDING", "date": "2024-01-16"},
        {"id": "3", "student": "Bob Johnson", "company": "Amazon", "status": "APPROVED", "date": "2024-01-14"},
    ]
    return requests

@app.post("/api/v1/tpo/noc/{request_id}/approve")
async def approve_noc(request_id: str):
    return {"message": f"NOC request {request_id} approved", "status": "APPROVED"}

@app.post("/api/v1/tpo/noc/{request_id}/reject")
async def reject_noc(request_id: str):
    return {"message": f"NOC request {request_id} rejected", "status": "REJECTED"}

# ============ ANALYTICS ROUTES ============
@app.get("/api/v1/analytics/placement-stats")
async def get_placement_stats():
    return {
        "total_students": 500,
        "placed_students": 350,
        "placement_rate": 70.0,
        "average_cgpa": 8.2,
        "year": 2024
    }

@app.post("/api/v1/assessments/submit")
async def submit_assessment(data: Dict[str, Any]):
    score = data.get("score", 0)
    total = data.get("total", 0)
    percentage = (score / total * 100) if total > 0 else 0
    return {
        "message": "Assessment submitted",
        "score": score,
        "total": total,
        "percentage": percentage,
        "passed": percentage >= 60
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
'''

with open('backend/app/main.py', 'w') as f:
    f.write(main_py)

print("✅ Complete backend created with all routes!")
print("✅ Skill tests added for: DSA, CP, DBMS, Frontend, Backend, VLSI, Embedded")
print("✅ TPO dashboard routes created")
print("✅ NOC approval/rejection routes added")
print("✅ Analytics routes created")