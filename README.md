# HireArchy (SIH 26044)
> **Unified Academia-Industry Intelligence & AI-Proctored Placement Ecosystem**

---

## 🌟 Key Features
- **Stateless JWT Authentication & RBAC**: Role-based access control across **Students**, **Academicians/Faculty**, **TPOs**, and **Recruiters**.
- **AI-Proctored Assessment Sandbox**:
  - Live in-browser single-person biometric tracking via HTML5 **FaceDetector** and computer vision contrast analysis.
  - Multi-tier anti-cheat telemetry (tab-switch tracking, window-blur detection, clipboard paste interceptors).
  - Integrated **Monaco Code Editor** with live sandbox code execution.
- **Institutional Collaboration & Verified NOC**: Seamless paperless student NOC approvals with cryptographic digital signatures.
- **AI Resume Builder & Copilot**: Automated resume scoring and placement matching algorithm.
- **Glassmorphic Responsive UI**: Built with modern Tailwind CSS glassmorphic tokens and dynamic role-based color theming.

---

## 🏗️ Architecture & Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Zustand, Monaco Editor, Lucide Icons, Recharts |
| **Backend** | FastAPI (Python), Uvicorn, Pydantic v2, SQLAlchemy ORM, PyJWT |
| **Database** | PostgreSQL / Supabase with Row Level Security (RLS) policies |
| **Auth & Security** | Stateless Bearer JWT tokens with PBKDF2 password hashing & Supabase RLS verification |

---

## 🚀 Quickstart & Demo Setup

### 1. Start the Backend
```bash
cd finalbackend
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000 --reload
```
- Interactive Swagger API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 👥 Demo Accounts Available
- **Student**: `student@hirearchy.edu`
- **Academician / Faculty**: `faculty@hirearchy.edu`
- **TPO Head**: `tpo@hirearchy.edu`
- **Recruiter**: `recruiter@google.com` 
