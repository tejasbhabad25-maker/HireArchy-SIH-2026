import ast
from typing import Dict, Any
import subprocess
import tempfile
import os
import time

class CodeEvaluator:
    def __init__(self):
        self.pseudocode_keywords = {'if', 'else', 'while', 'for', 'function', 'return', 'print', 'input', 'output'}

    def evaluate_pseudocode(self, pseudocode: str) -> Dict[str, Any]:
        score = 0
        feedback = []
        if len(pseudocode.split()) < 20:
            feedback.append("Pseudocode is too brief")
        else:
            score += 20
        keywords_found = sum(1 for kw in self.pseudocode_keywords if kw in pseudocode.lower())
        score += min(keywords_found * 5, 30)
        if any(word in pseudocode.lower() for word in ['input', 'output', 'print']):
            score += 20
        if any(word in pseudocode.lower() for word in ['if', 'else', 'while', 'for']):
            score += 20
        return {"score": min(score, 100), "feedback": feedback if feedback else ["Good pseudocode"], "evaluation_time": time.time()}

    def evaluate_code(self, code: str, job_id: str = None) -> Dict[str, Any]:
        score = 0
        feedback = []
        telemetry = {}
        try:
            ast.parse(code)
            score += 30
            telemetry["syntax_check"] = "passed"
        except SyntaxError as e:
            feedback.append(f"Syntax error: {str(e)}")
            return {"score": 0, "feedback": feedback, "telemetry": telemetry}
        if len(code.split('\n')) > 10:
            score += 10
        if 'def ' in code:
            score += 20
        if '#' in code:
            score += 10
        return {"score": min(score, 100), "feedback": feedback if feedback else ["Code looks good"], "telemetry": telemetry}
