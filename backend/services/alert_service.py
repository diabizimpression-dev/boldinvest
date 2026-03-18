from datetime import datetime
from typing import Optional

ALERT_TYPES = {
    "short_squeeze":      {"priority": "high",   "label": "Short Squeeze"},
    "earnings_surprise":  {"priority": "high",   "label": "Earnings Surprise"},
    "institutional_flow": {"priority": "medium", "label": "Flux Institutionnel"},
    "insider_buying":     {"priority": "medium", "label": "Achat Insider"},
    "narrative_momentum": {"priority": "low",    "label": "Narrative Momentum"},
    "score_breakout":     {"priority": "high",   "label": "Score Breakout"},
}

def generate_alerts(ticker: str, score: float, insider_count: int,
                    short_pct: float, eps_growth: float, revenue_growth: float) -> list:
    alerts = []

    if short_pct > 15 and score > 60:
        alerts.append({
            "type": "short_squeeze", "priority": "high",
            "title": f"Short Squeeze potentiel — {ticker}",
            "message": f"Short interest {short_pct:.1f}% + score fort ({score}/100)",
            "generated_at": datetime.utcnow().isoformat(),
        })

    if eps_growth > 0.5:
        alerts.append({
            "type": "earnings_surprise", "priority": "high",
            "title": f"Earnings surprise probable — {ticker}",
            "message": f"EPS growth +{eps_growth*100:.0f}% dépasse largement les attentes",
            "generated_at": datetime.utcnow().isoformat(),
        })

    if insider_count > 0:
        alerts.append({
            "type": "insider_buying", "priority": "medium",
            "title": f"Activité insider détectée — {ticker}",
            "message": f"{insider_count} transaction(s) Form 4 dans les 90 derniers jours",
            "generated_at": datetime.utcnow().isoformat(),
        })

    if revenue_growth > 0.3:
        alerts.append({
            "type": "narrative_momentum", "priority": "low",
            "title": f"Narrative momentum fort — {ticker}",
            "message": f"Revenue growth +{revenue_growth*100:.0f}% — secteur en expansion",
            "generated_at": datetime.utcnow().isoformat(),
        })

    return alerts
