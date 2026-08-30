import json
import sqlite3
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.db.database import get_db_connection
from app.engine.question_bank import QUESTIONS_DB, SKILL_TESTS_METADATA


def evaluate_quiz_submission(
    student_id: str,
    skill_tag: str,
    answers: Dict[int, int],
) -> Dict[str, Any]:
    tag_key = skill_tag.lower()
    questions = QUESTIONS_DB.get(tag_key, [])
    if not questions:
        for meta in SKILL_TESTS_METADATA:
            if meta["skill_tag"].upper() == skill_tag.upper() or meta["id"] == tag_key:
                tag_key = meta["id"]
                questions = QUESTIONS_DB.get(tag_key, [])
                break

    if not questions:
        raise ValueError(f"No questions found for skill: {skill_tag}")

    total_questions = len(questions)
    correct_count = 0
    explanations = []

    for q in questions:
        q_id = q["id"]
        correct_ans = q["answer"]
        user_ans = answers.get(q_id, answers.get(str(q_id), -1))
        is_correct = (user_ans == correct_ans)
        if is_correct:
            correct_count += 1

        explanations.append({
            "question_id": q_id,
            "question": q["question"],
            "selected_answer": user_ans,
            "correct_answer": correct_ans,
            "is_correct": is_correct,
            "explanation": q.get("explanation", f"Correct answer is option {correct_ans + 1}")
        })

    percentage = round((correct_count / total_questions) * 100.0, 1)

    # Determine Verified Level
    verified_level: Optional[str] = None
    feedback: str = ""
    if percentage >= 85.0:
        verified_level = "EXPERT"
        feedback = f"Outstanding mastery! You achieved {percentage}% and have been verified as an EXPERT in {skill_tag}."
    elif percentage >= 70.0:
        verified_level = "INTERMEDIATE"
        feedback = f"Great competency! You scored {percentage}% and earned INTERMEDIATE verification in {skill_tag}."
    elif percentage >= 50.0:
        verified_level = "BEGINNER"
        feedback = f"Good foundational knowledge! You scored {percentage}% and unlocked BEGINNER verification in {skill_tag}."
    else:
        verified_level = None
        feedback = f"You scored {percentage}%. A minimum of 50% is required to verify this skill. Review explanations and reattempt to earn your badge!"

    # Persist attempt and update student_attributes in DB
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.now(timezone.utc).isoformat()
    submission_id = f"sub-{uuid.uuid4().hex[:12]}"

    cursor.execute(
        """INSERT INTO assessment_submissions 
        (id, student_id, skill_tag, score, total_questions, percentage, verified_level, answers_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            submission_id,
            student_id,
            skill_tag.upper(),
            correct_count,
            total_questions,
            percentage,
            verified_level or "NOT_VERIFIED",
            json.dumps(answers),
            now,
        )
    )

    level_upgraded = False
    if verified_level:
        cursor.execute("SELECT verified_skill_matrix FROM student_attributes WHERE student_id = ?", (student_id,))
        row = cursor.fetchone()
        matrix = {}
        if row and row["verified_skill_matrix"]:
            try:
                matrix = json.loads(row["verified_skill_matrix"])
            except Exception:
                matrix = {}

        tier_ranks = {"BEGINNER": 1, "INTERMEDIATE": 2, "EXPERT": 3}
        current_tier = matrix.get(skill_tag.upper(), None)
        current_rank = tier_ranks.get(current_tier, 0)
        new_rank = tier_ranks.get(verified_level, 0)

        if new_rank >= current_rank:
            matrix[skill_tag.upper()] = verified_level
            level_upgraded = True
            cursor.execute(
                "UPDATE student_attributes SET verified_skill_matrix = ? WHERE student_id = ?",
                (json.dumps(matrix), student_id)
            )

    conn.commit()
    conn.close()

    return {
        "skill_tag": skill_tag.upper(),
        "score": correct_count,
        "total_questions": total_questions,
        "percentage": percentage,
        "verified_level": verified_level,
        "level_upgraded": level_upgraded,
        "feedback": feedback,
        "explanations": explanations
    }
