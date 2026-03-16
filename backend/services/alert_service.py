"""Génération des 6 types d'alertes Boldinvest."""
from datetime import datetime

ALERT_TYPES = {
    "short_squeeze":      {"priority": "high",   "threshold": {"short_interest": 0.15, "momentum": 0.0}},
    "earnings_surprise":  {"priority": "high",   "threshold": {"earnings_surprise_prob": 0.75}},
    "institutional_flow": {"priority": "medium", "threshold": {"institutional_change": 0.80}},
    "insider_buying":     {"priority": "medium", "threshold": {"insider_buy_value": 100000}},
    "narrative_momentum": {"priority": "low",    "threshold": {"narrative_change": 0.25}},
    "score_breakout":     {"priority": "high",   "threshold": {"score_delta_7d": 10}},
}

def check_short_squeeze(ticker: str, short_interest_pct: float, momentum: float) -> dict | None:
    if short_interest_pct > 0.15 and momentum > 0:
        return {
            "ticker": ticker, "alert_type": "short_squeeze", "priority": "high",
            "title": f"Potentiel Short Squeeze — {ticker}",
            "message": f"Short interest élevé ({short_interest_pct:.0%}) avec momentum positif.",
            "generated_at": datetime.utcnow(),
        }
    return None

def check_score_breakout(ticker: str, old_score: float, new_score: float) -> dict | None:
    if new_score - old_score >= 10:
        return {
            "ticker": ticker, "alert_type": "score_breakout", "priority": "high",
            "title": f"Signal fort en hausse — {ticker}",
            "message": f"Score passé de {old_score} à {new_score} en 7 jours.",
            "generated_at": datetime.utcnow(),
        }
    return None
