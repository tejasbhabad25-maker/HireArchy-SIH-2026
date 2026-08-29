"""
Anti-cheating Integrity Index / Cheating Probability engine.

Implements, verbatim, the formulas from the HireArchy spec:

    P_cheat = min(100, 0.25*R_env + 0.30*R_vis + 0.20*R_key + 0.25*R_code + S_auto)
    I       = 100 - P_cheat

    R_env = min(100, N_tab*15 + T_offscreen*1.5 + P_paste*25)
    R_vis = min(100, T_gaze*0.8 + N_noface*5 + N_multiface*30 + N_speech*20)
    R_key = 80 if (WPM > 180 or cadence_std < 5ms) else 0
    R_code = 0.6*S_MOSS + 0.4*S_LLM
    S_auto = 100 if impersonation or unauthorized tool injection is detected else 0
"""
from app.models.schemas import IntegrityResult, ProctoringTelemetry


def _risk_band(cheating_probability: float) -> str:
    if cheating_probability >= 75:
        return "HIGH_DISCREPANCY_MALPRACTICE_SUSPECT"
    if cheating_probability >= 40:
        return "ELEVATED_RISK"
    if cheating_probability >= 15:
        return "LOW_RISK"
    return "CLEAN"


def compute_integrity(telemetry: ProctoringTelemetry) -> IntegrityResult:
    flags = []

    # R_env — environment tampering (tab switches, time offscreen, paste events)
    r_env = min(
        100.0,
        telemetry.tab_switch_count * 15
        + telemetry.offscreen_seconds * 1.5
        + telemetry.paste_events * 25,
    )
    if telemetry.tab_switch_count >= 3:
        flags.append("TAB_SWITCH_STRIKE_LIMIT_REACHED")
    if telemetry.fullscreen_exit_count > 0:
        flags.append("FULLSCREEN_EXIT_DETECTED")

    # R_vis — webcam / gaze / face-presence signals
    r_vis = min(
        100.0,
        telemetry.gaze_offscreen_seconds * 0.8
        + telemetry.no_face_events * 5
        + telemetry.multi_face_events * 30
        + telemetry.extra_speech_events * 20,
    )
    if telemetry.multi_face_events > 0:
        flags.append("MULTIPLE_FACES_DETECTED")
    if telemetry.extra_speech_events > 0:
        flags.append("UNEXPECTED_SPEECH_DETECTED")

    # R_key — keystroke biometrics (superhuman WPM or robotic/no cadence variance)
    r_key = 80.0 if (telemetry.words_per_minute > 180 or telemetry.keystroke_cadence_std_ms < 5) else 0.0
    if r_key:
        flags.append("ABNORMAL_KEYSTROKE_BIOMETRICS")

    # R_code — plagiarism (MOSS-style similarity) + LLM-generation likelihood
    r_code = 0.6 * telemetry.moss_similarity_score + 0.4 * telemetry.llm_generated_probability
    if telemetry.moss_similarity_score >= 70:
        flags.append("HIGH_CODE_SIMILARITY")
    if telemetry.llm_generated_probability >= 70:
        flags.append("LIKELY_AI_GENERATED_CODE")

    # S_auto — automatic 100 on impersonation / unauthorized tool injection
    s_auto = 100.0 if (telemetry.impersonation_detected or telemetry.unauthorized_tool_detected) else 0.0
    if telemetry.impersonation_detected:
        flags.append("IMPERSONATION_DETECTED")
    if telemetry.unauthorized_tool_detected:
        flags.append("UNAUTHORIZED_TOOL_INJECTION_DETECTED")

    p_cheat = min(
        100.0,
        0.25 * r_env + 0.30 * r_vis + 0.20 * r_key + 0.25 * r_code + s_auto,
    )
    integrity_index = 100.0 - p_cheat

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
    )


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
    tier_rank = {"BEGINNER": 1, "UNVERIFIED": 0, "INTERMEDIATE": 2, "ADVANCED": 3}
    difficulty_rank = {"EASY": 1, "MEDIUM": 2, "HARD": 3}

    is_low_baseline = tier_rank.get(historical_skill_tier.upper(), 0) <= 1
    is_hard_question = difficulty_rank.get(question_difficulty.upper(), 0) >= 3
    zero_errors = errors_count == 0
    abnormal_speed = solve_time_seconds < expected_min_solve_time_seconds

    return is_low_baseline and is_hard_question and zero_errors and abnormal_speed
