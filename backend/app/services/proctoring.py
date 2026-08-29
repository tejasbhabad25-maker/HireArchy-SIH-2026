from typing import Dict, Any
from datetime import datetime

class ProctoringService:
    def __init__(self):
        self.suspicious_patterns = {"rapid_tab_switches": 5, "frequent_copy_paste": 3}

    def analyze_proctoring_data(self, proctoring_data: Dict[str, Any]) -> Dict[str, Any]:
        cheating_indicators = []
        integrity_score = 100
        tab_switches = proctoring_data.get("tab_switches", [])
        if len(tab_switches) > self.suspicious_patterns["rapid_tab_switches"]:
            cheating_indicators.append("Rapid tab switching detected")
            integrity_score -= 20
        copy_paste = proctoring_data.get("copy_paste_events", [])
        if len(copy_paste) > self.suspicious_patterns["frequent_copy_paste"]:
            cheating_indicators.append("Frequent copy-paste detected")
            integrity_score -= 25
        integrity_score = max(0, min(100, integrity_score))
        return {"cheating_probability": round(100 - integrity_score, 2), "integrity_index": round(integrity_score, 2), "indicators": cheating_indicators}
