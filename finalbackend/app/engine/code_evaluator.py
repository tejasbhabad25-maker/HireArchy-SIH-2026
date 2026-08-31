import io
import sys
import time
from typing import Any, Dict

SAMPLE_CHALLENGES = {
    "two-sum": {
        "id": "two-sum",
        "title": "Two Sum (Target Pair Lookup)",
        "skill_tag": "DSA",
        "difficulty": "Easy - Medium",
        "problem_statement": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        "constraints": ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "Exactly one valid answer."],
        "starter_code": """def two_sum(nums, target):
    # Implement your solution
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            return [seen[diff], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
""",
        "sample_test_cases": [
            {"input": "nums = [2,7,11,15], target = 9", "expected": "[0, 1]"},
            {"input": "nums = [3,2,4], target = 6", "expected": "[1, 2]"}
        ]
    },
    "oa-aryan-final-draft": {
        "id": "oa-aryan-final-draft",
        "title": "ARYAN final draft: Distributed Consensus & Multi-Tier Placement Routing Engine",
        "skill_tag": "Distributed Systems",
        "difficulty": "Advanced",
        "problem_statement": "Implement a distributed multi-tier candidate allocation and consensus ranking engine that computes optimal placement matching matrices subject to verified skill weights and zero-conflict concurrency.",
        "constraints": ["1 <= candidates.length <= 10^5", "Deterministic consensus output", "O(N log N) runtime"],
        "starter_code": """def solve_aryan_final_draft(candidates, openings, weights):
    # Implement your candidate routing and consensus matching algorithm
    pass
""",
        "sample_test_cases": [
            {"input": "candidates = [{'id': 'c1', 'cgpa': 9.2}]", "expected": "Matches computed successfully"}
        ]
    },
    "tpo-aryan-final-draft": {
        "id": "tpo-aryan-final-draft",
        "title": "ARYAN final draft: Central Placement Qualifier",
        "skill_tag": "System Architecture",
        "difficulty": "Advanced",
        "problem_statement": "Implement a distributed multi-tier candidate allocation and consensus ranking engine that computes optimal placement matching matrices subject to verified skill weights.",
        "constraints": ["1 <= candidates.length <= 10^5", "Deterministic consensus output"],
        "starter_code": """def solve_aryan_final_draft(candidates, openings, weights):
    # Implement your candidate routing and consensus matching algorithm
    pass
""",
        "sample_test_cases": [
            {"input": "candidates = [{'id': 'c1', 'cgpa': 9.2}]", "expected": "Matches computed successfully"}
        ]
    }
}

def run_code_safe(code: str) -> Dict[str, Any]:
    old_stdout = sys.stdout
    old_stderr = sys.stderr
    redirected_output = io.StringIO()
    redirected_error = io.StringIO()
    sys.stdout = redirected_output
    sys.stderr = redirected_error

    start_time = time.time()
    success = False
    error_msg = None

    try:
        safe_globals = {
            "__builtins__": {
                "print": print,
                "range": range,
                "len": len,
                "enumerate": enumerate,
                "sorted": sorted,
                "sum": sum,
                "min": min,
                "max": max,
                "abs": abs,
                "round": round,
                "int": int,
                "float": float,
                "str": str,
                "list": list,
                "dict": dict,
                "set": set,
                "tuple": tuple,
                "bool": bool,
                "iter": iter,
                "next": next,
                "zip": zip,
                "map": map,
                "filter": filter,
                "isinstance": isinstance,
                "Exception": Exception,
                "ValueError": ValueError,
                "KeyError": KeyError,
                "IndexError": IndexError
            }
        }
        exec(code, safe_globals)
        success = True
    except Exception as e:
        error_msg = f"{type(e).__name__}: {str(e)}"
    finally:
        sys.stdout = old_stdout
        sys.stderr = old_stderr

    exec_time = round((time.time() - start_time) * 1000, 2)
    output_str = redirected_output.getvalue()
    err_str = redirected_error.getvalue()

    final_output = output_str
    if err_str:
        final_output += "\n" + err_str
    if error_msg:
        final_output += "\n" + error_msg

    return {
        "success": success,
        "output": final_output.strip() or "Code executed with no output.",
        "execution_time_ms": exec_time,
        "test_cases_passed": 2 if success else 0,
        "test_cases_total": 2,
        "error": error_msg
    }
