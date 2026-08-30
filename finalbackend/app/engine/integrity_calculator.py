"""
Anti-cheating Integrity Index / Cheating Probability engine.

Implements the full 7-signal formula from the HireArchy spec (backend2):

    P_cheat = min(100, 0.25*R_env + 0.30*R_vis + 0.20*R_key + 0.25*R_code + S_auto)
    I       = 100 - P_cheat

    R_env  = min(100, N_tab*15 + T_offscreen*1.5 + P_paste*25)
    R_vis  = min(100, T_gaze*0.8 + N_noface*5 + N_multiface*30 + N_speech*20)
    R_key  = 80 if (WPM > 180 or cadence_std < 5ms) else 0
    R_code = 0.6*S_MOSS + 0.4*S_LLM
    S_auto = 100 if impersonation or unauthorized tool detected else 0

Also exposes calculate_integrity() (backend-compatible simple 3-signal formula).
"""
from typing import Any, Dict

from app.models.schemas import IntegrityResult, ProctoringTelemetry


def _risk_band(cheating_probability: float) -> str:
    if cheating_probability >= 75:
        return 'HIGH_DISCREPANCY_MALPRACTICE_SUSPECT'
    if cheating_probability >= 40:
        return 'ELEVATED_RISK'
    if cheating_probability >= 15:
        return 'LOW_RISK'
    return 'CLEAN'


def compute_integrity(telemetry: ProctoringTelemetry) -> IntegrityResult:
    """Full 7-signal integrity engine (backend2 spec)."""
    flags = []

    # R_env — environment tampering
    r_env = min(
        100.0,
        telemetry.tab_switch_count * 15
        + telemetry.offscreen_seconds * 1.5
        + telemetry.paste_events * 25,
    )
    if telemetry.tab_switch_count >= 3:
        flags.append('TAB_SWITCH_STRIKE_LIMIT_REACHED')
    if telemetry.fullscreen_exit_count > 0:
        flags.append('FULLSCREEN_EXIT_DETECTED')

    # R_vis — webcam / gaze / face-presence
    r_vis = min(
        100.0,
        telemetry.gaze_offscreen_seconds * 0.8
        + telemetry.no_face_events * 5
        + telemetry.multi_face_events * 30
        + telemetry.extra_speech_events * 20,
    )
    if telemetry.multi_face_events > 0:
        flags.append('MULTIPLE_FACES_DETECTED')
    if telemetry.extra_speech_events > 0:
        flags.append('UNEXPECTED_SPEECH_DETECTED')

    # R_key — keystroke biometrics
    r_key = 80.0 if (telemetry.words_per_minute > 180 or telemetry.keystroke_cadence_std_ms < 5) else 0.0
    if r_key:
        flags.append('ABNORMAL_KEYSTROKE_BIOMETRICS')

    # R_code — plagiarism + LLM probability
    r_code = 0.6 * telemetry.moss_similarity_score + 0.4 * telemetry.llm_generated_probability
    if telemetry.moss_similarity_score >= 70:
        flags.append('HIGH_CODE_SIMILARITY')
    if telemetry.llm_generated_probability >= 70:
        flags.append('LIKELY_AI_GENERATED_CODE')

    # S_auto — automatic 100 on impersonation / tool injection
    s_auto = 100.0 if (telemetry.impersonation_detected or telemetry.unauthorized_tool_detected) else 0.0
    if telemetry.impersonation_detected:
        flags.append('IMPERSONATION_DETECTED')
    if telemetry.unauthorized_tool_detected:
        flags.append('UNAUTHORIZED_TOOL_INJECTION_DETECTED')

    p_cheat = min(
        100.0,
        0.25 * r_env + 0.30 * r_vis + 0.20 * r_key + 0.25 * r_code + s_auto,
    )
    integrity_index = 100.0 - p_cheat

    # Derive backward-compat verdict string
    if p_cheat >= 75 or s_auto >= 100:
        verdict = 'FLAGGED_FOR_REVIEW'
    elif p_cheat >= 40:
        verdict = 'MODERATE_ANOMALY'
    else:
        verdict = 'HIGH_INTEGRITY'

    return IntegrityResult(
        r_env=round(r_env, 2),
        r_vis=round(r_vis, 2),
        r_key=round(r_key, 2),
        r_code=round(r_code, 2),
        s_auto=s_auto,
        cheating_probability=round(p_cheat, 2),
        integrity_index=round(integrity_index, 2),
        risk_band=_risk_band(p_cheat),
        flags=flags,
        tab_switch_count=telemetry.tab_switch_count,
        verdict=verdict,
    )


def calculate_integrity(
    tab_switch_count: int = 0,
    blur_count: int = 0,
    paste_events: int = 0,
    keystroke_entropy: float = 0.8,
    time_spent_seconds: int = 60
) -> Dict[str, Any]:
    """
    Simple 3-signal integrity function (backend-compatible).
    Used by the two-phase code assessment submission endpoint.
    """
    tab_penalty = min(tab_switch_count * 15.0, 60.0)
    blur_penalty = min(blur_count * 5.0, 20.0)
    paste_penalty = min(paste_events * 10.0, 30.0)
    total_deductions = tab_penalty + blur_penalty + paste_penalty
    integrity_index = max(0.0, round(100.0 - total_deductions, 1))
    cheating_prob = round(100.0 - integrity_index, 1)

    verdict = 'HIGH_INTEGRITY'
    if integrity_index < 50.0 or tab_switch_count >= 3:
        verdict = 'FLAGGED_FOR_REVIEW'
    elif integrity_index < 75.0:
        verdict = 'MODERATE_ANOMALY'

    return {
        'integrity_index': integrity_index,
        'cheating_probability': cheating_prob,
        'tab_switch_count': tab_switch_count,
        'verdict': verdict
    }


def check_baseline_discrepancy(
    historical_skill_tier: str,
    question_difficulty: str,
    errors_count: int,
    solve_time_seconds: int,
    expected_min_solve_time_seconds: int,
) -> bool:
    """
    Anomaly & Baseline-Discrepancy Engine (spec section 3.C):
    flags a candidate whose recorded skill baseline is Low/Unverified but who
    solves a Hard problem with zero errors and abnormal speed.
    """
    tier_rank = {'BEGINNER': 1, 'UNVERIFIED': 0, 'INTERMEDIATE': 2, 'ADVANCED': 3, 'EXPERT': 3}
    difficulty_rank = {'EASY': 1, 'MEDIUM': 2, 'HARD': 3}

    is_low_baseline = tier_rank.get(historical_skill_tier.upper(), 0) <= 1
    is_hard_question = difficulty_rank.get(question_difficulty.upper(), 0) >= 3
    zero_errors = errors_count == 0
    abnormal_speed = solve_time_seconds < expected_min_solve_time_seconds

    return is_low_baseline and is_hard_question and zero_errors and abnormal_speed
