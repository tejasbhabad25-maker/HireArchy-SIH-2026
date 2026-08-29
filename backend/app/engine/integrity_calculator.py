from typing import Any, Dict

def calculate_integrity(
    tab_switch_count: int = 0,
    blur_count: int = 0,
    paste_events: int = 0,
    keystroke_entropy: float = 0.8,
    time_spent_seconds: int = 60
) -> Dict[str, Any]:
    integrity_index = 100.0

    tab_penalty = min(tab_switch_count * 15.0, 60.0)
    blur_penalty = min(blur_count * 5.0, 20.0)
    paste_penalty = min(paste_events * 10.0, 30.0)

    total_deductions = tab_penalty + blur_penalty + paste_penalty
    integrity_index = max(0.0, round(100.0 - total_deductions, 1))
    cheating_prob = round(100.0 - integrity_index, 1)

    verdict = "HIGH_INTEGRITY"
    if integrity_index < 50.0 or tab_switch_count >= 3:
        verdict = "FLAGGED_FOR_REVIEW"
    elif integrity_index < 75.0:
        verdict = "MODERATE_ANOMALY"

    return {
        "integrity_index": integrity_index,
        "cheating_probability": cheating_prob,
        "tab_switch_count": tab_switch_count,
        "verdict": verdict
    }
