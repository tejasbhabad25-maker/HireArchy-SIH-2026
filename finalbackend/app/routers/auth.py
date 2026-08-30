import json
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import (
    CurrentUser,
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.database import get_db_connection
from app.models.schemas import (
    AuthResponse,
    LoginRequest,
    ProfileResponse,
    SignupRequest,
    StudentAttributesResponse,
    UserRole,
)

router = APIRouter()


@router.get('/demo-users')
async def get_demo_users():
    return [
        {
            'role': 'STUDENT',
            'email': 'student@hirearchy.edu',
            'password': 'password123',
            'label': 'Student Demo (Aarav Sharma - CSE)',
            'description': 'View verified skills, take tests, apply for jobs, request NOC'
        },
        {
            'role': 'TPO',
            'email': 'tpo@hirearchy.edu',
            'password': 'password123',
            'label': 'TPO Demo (Dr. Vikram Malhotra)',
            'description': 'Review & digitally sign NOCs, monitor placement stats, track student pool'
        },
        {
            'role': 'COMPANY',
            'email': 'recruiter@google.com',
            'password': 'password123',
            'label': 'Company Demo (Google Recruiter)',
            'description': 'Post job opportunities, review matching skill profiles'
        },
        {
            'role': 'ACADEMICIAN',
            'email': 'faculty@hirearchy.edu',
            'password': 'password123',
            'label': 'Academician Demo (Prof. Priya Nair)',
            'description': 'View student skill matrix analytics and curriculum mapping'
        }
    ]


@router.post('/signup', response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def signup(payload: SignupRequest):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('SELECT id FROM users WHERE email = ?', (payload.email.lower(),))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail='An account with this email already exists.'
        )

    user_id = f'usr-{uuid.uuid4().hex[:12]}'
    now = datetime.now(timezone.utc).isoformat()
    pwd_hash = hash_password(payload.password)

    cursor.execute(
        'INSERT INTO users (id, email, password_hash, role, full_name, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        (user_id, payload.email.lower(), pwd_hash, payload.role.value, payload.full_name, now)
    )

    cursor.execute(
        """INSERT INTO profiles
        (id, email, full_name, role, status_flags, avatar_url, department, designation, company_name, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            user_id,
            payload.email.lower(),
            payload.full_name,
            payload.role.value,
            '{}',
            None,
            payload.branch or payload.department,
            'Student' if payload.role.value == 'STUDENT' else 'Staff',
            payload.company_name,
            now,
            now
        )
    )

    student_attrs = None
    if payload.role == UserRole.STUDENT:
        cursor.execute(
            """INSERT INTO student_attributes
            (student_id, branch, passing_year, cgpa, active_backlogs, cp_leetcode_rating, cp_codeforces_rank, cp_hackerrank_badges, verified_skill_matrix, resume_url, linkedin_url, github_url, portfolio_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                user_id,
                payload.branch or 'Computer Science',
                2025,
                8.0,
                0,
                1500,
                'Candidate',
                json.dumps(['Problem Solving', 'Python']),
                '{}',
                f'https://hirearchy.edu/resumes/{user_id}.pdf',
                '',
                '',
                ''
            )
        )
        student_attrs = StudentAttributesResponse(
            student_id=user_id,
            branch=payload.branch or 'Computer Science',
            passing_year=2025,
            cgpa=8.0,
            active_backlogs=0,
            cp_leetcode_rating=1500,
            cp_codeforces_rank='Candidate',
            cp_hackerrank_badges=['Problem Solving', 'Python'],
            verified_skill_matrix={}
        )

    conn.commit()
    conn.close()

    token = create_access_token({
        'sub': user_id,
        'email': payload.email.lower(),
        'role': payload.role.value,
        'full_name': payload.full_name
    })

    profile = ProfileResponse(
        id=user_id,
        email=payload.email.lower(),
        full_name=payload.full_name,
        role=payload.role,
        department=payload.branch or payload.department,
        company_name=payload.company_name,
        created_at=now,
        updated_at=now
    )

    return AuthResponse(
        access_token=token,
        user=profile,
        student_attributes=student_attrs
    )


@router.post('/login', response_model=AuthResponse)
async def login(payload: LoginRequest):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('SELECT * FROM users WHERE email = ?', (payload.email.lower(),))
    user_row = cursor.fetchone()
    if not user_row:
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid email or password.'
        )

    if not verify_password(payload.password, user_row['password_hash']):
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid email or password.'
        )

    cursor.execute('SELECT * FROM profiles WHERE id = ?', (user_row['id'],))
    prof_row = cursor.fetchone()

    student_attrs = None
    if user_row['role'] == 'STUDENT':
        cursor.execute('SELECT * FROM student_attributes WHERE student_id = ?', (user_row['id'],))
        attr_row = cursor.fetchone()
        if attr_row:
            skills = {}
            if attr_row['verified_skill_matrix']:
                try:
                    skills = json.loads(attr_row['verified_skill_matrix'])
                except Exception:
                    skills = {}
            badges = []
            if attr_row['cp_hackerrank_badges']:
                try:
                    badges = json.loads(attr_row['cp_hackerrank_badges'])
                except Exception:
                    badges = []

            student_attrs = StudentAttributesResponse(
                student_id=user_row['id'],
                branch=attr_row['branch'],
                passing_year=attr_row['passing_year'],
                cgpa=attr_row['cgpa'],
                active_backlogs=attr_row['active_backlogs'],
                cp_leetcode_rating=attr_row['cp_leetcode_rating'],
                cp_codeforces_rank=attr_row['cp_codeforces_rank'],
                cp_hackerrank_badges=badges,
                verified_skill_matrix=skills,
                resume_url=attr_row['resume_url'],
                linkedin_url=attr_row['linkedin_url'],
                github_url=attr_row['github_url'],
                portfolio_url=attr_row['portfolio_url'],
            )

    conn.close()

    token = create_access_token({
        'sub': user_row['id'],
        'email': user_row['email'],
        'role': user_row['role'],
        'full_name': user_row['full_name']
    })

    profile = ProfileResponse(
        id=user_row['id'],
        email=user_row['email'],
        full_name=user_row['full_name'],
        role=user_row['role'],
        avatar_url=prof_row['avatar_url'] if prof_row else None,
        department=prof_row['department'] if prof_row else None,
        designation=prof_row['designation'] if prof_row else None,
        company_name=prof_row['company_name'] if prof_row else None,
        created_at=user_row['created_at']
    )

    return AuthResponse(
        access_token=token,
        user=profile,
        student_attributes=student_attrs
    )


@router.get('/me', response_model=ProfileResponse)
async def get_me(current_user: CurrentUser = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM profiles WHERE id = ?', (current_user.id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail='Profile not found')
    return ProfileResponse(
        id=row['id'],
        email=row['email'],
        full_name=row['full_name'],
        role=row['role'],
        avatar_url=row['avatar_url'],
        department=row['department'],
        designation=row['designation'],
        company_name=row['company_name'],
        created_at=row['created_at'],
        updated_at=row['updated_at']
    )


@router.post('/logout')
async def logout(current_user: CurrentUser = Depends(get_current_user)):
    """Logout endpoint — JWT is stateless; client should discard the token."""
    return {'message': 'Logged out successfully.'}
