import sqlite3
import os
import sys

# Configure UTF-8 output if supported, or handle encoding safely
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

db_path = os.path.join(os.path.dirname(__file__), "hirearchy.db")
if not os.path.exists(db_path):
    db_path = os.path.join(os.path.dirname(__file__), "finalbackend", "hirearchy.db")

if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    sys.exit(1)

print("=" * 60)
print(f"  HIREARCHY DATABASE INSPECTOR: {db_path}")
print("=" * 60)

conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# 1. List all tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
tables = [r[0] for r in cursor.fetchall()]

print("\n[TABLES & ROW COUNTS]")
print("-" * 60)
for t in tables:
    count = conn.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
    print(f"  * {t:<28} : {count:>4} rows")

# 2. Preview Users
print("\n[USERS PREVIEW]")
print("-" * 60)
cursor.execute("SELECT id, email, role, full_name FROM users LIMIT 10")
for r in cursor.fetchall():
    print(f"  [{r['role']:<11}] {r['full_name']:<22} ({r['email']})")

# 3. Preview Jobs
print("\n[JOBS PREVIEW]")
print("-" * 60)
cursor.execute("SELECT id, title, company, salary, location FROM jobs LIMIT 10")
for r in cursor.fetchall():
    print(f"  * {r['title']} @ {r['company']} ({r['salary']}) - {r['location']}")

# 4. Preview NOC Requests
print("\n[NOC REQUESTS PREVIEW]")
print("-" * 60)
cursor.execute("SELECT id, student_id, company_name, role_title, status FROM noc_requests LIMIT 10")
for r in cursor.fetchall():
    print(f"  * [{r['status']:<8}] {r['company_name']} - {r['role_title']} (Student: {r['student_id']})")

conn.close()
print("\n" + "=" * 60)
print("  Database check complete!")
print("=" * 60 + "\n")

