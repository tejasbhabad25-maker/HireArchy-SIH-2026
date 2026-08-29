from typing import Dict, List, Any

class SkillMatcher:
    def __init__(self):
        self.tier_weights = {"BEGINNER": 1, "INTERMEDIATE": 2, "ADVANCED": 3}

    def match_skills(self, student_skills: Dict[str, str], job_requirements: Dict[str, str]) -> Dict[str, Any]:
        if not job_requirements:
            return {"match_percentage": 100, "matching_skills": [], "missing_skills": [], "recommendations": []}
        matching_skills = []
        missing_skills = []
        for skill, required_tier in job_requirements.items():
            if skill in student_skills:
                if self.tier_weights[student_skills[skill]] >= self.tier_weights[required_tier]:
                    matching_skills.append(skill)
            else:
                missing_skills.append(skill)
        score = sum(self.tier_weights[job_requirements[s]] for s in matching_skills)
        max_score = sum(self.tier_weights[t] for t in job_requirements.values())
        match_percentage = (score / max_score * 100) if max_score > 0 else 0
        recommendations = []
        if missing_skills:
            recommendations.append(f"Learn: {', '.join(missing_skills[:3])}")
        return {"match_percentage": round(match_percentage, 2), "matching_skills": matching_skills, "missing_skills": missing_skills, "recommendations": recommendations}
