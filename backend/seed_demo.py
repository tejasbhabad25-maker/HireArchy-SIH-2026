import sqlite3, json, uuid
from datetime import datetime, timezone
from passlib.context import CryptContext

pwd_ctx = CryptContext(schemes=['bcrypt'], deprecated='auto')
conn = sqlite3.connect('hirearchy.db')
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

demo_users = [
    ('student@hirearchy.edu', 'password123', 'STUDENT', 'Aarav Sharma'),
    ('tpo@hirearchy.edu', 'password123', 'TPO', 'Dr. Vikram Malhotra'),
    ('recruiter@google.com', 'password123', 'COMPANY', 'Sarah Jenkins'),
    ('faculty@hirearchy.edu', 'password123', 'ACADEMICIAN', 'Prof. Priya Nair'),
]

for email, pwd, role, name in demo_users:
    cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
    if cursor.fetchone():
        print(f'Already exists: {email}')
        continue
    uid = f'usr-{uuid.uuid4().hex[:12]}'
    now = datetime.now(timezone.utc).isoformat()
    h = pwd_ctx.hash(pwd)
    cursor.execute(
        'INSERT INTO users (id, email, password_hash, role, full_name, created_at) VALUES (?,?,?,?,?,?)',
        (uid, email, h, role, name, now)
    )
    cursor.execute(
        'INSERT INTO profiles (id, email, full_name, role, status_flags, created_at, updated_at) VALUES (?,?,?,?,?,?,?)',
        (uid, email, name, role, '{}', now, now)
    )
    if role == 'STUDENT':
        cursor.execute(
            'INSERT INTO student_attributes (student_id, branch, passing_year, cgpa, active_backlogs, cp_leetcode_rating, cp_codeforces_rank, cp_hackerrank_badges, verified_skill_matrix) VALUES (?,?,?,?,?,?,?,?,?)',
            (uid, 'CSE', 2025, 8.5, 0, 1800, 'Expert', json.dumps(['Python','DSA']), json.dumps({'Python':90,'DSA':85}))
        )
    print(f'Created: {email} [{role}]')

conn.commit()
conn.close()
print('Done!')
