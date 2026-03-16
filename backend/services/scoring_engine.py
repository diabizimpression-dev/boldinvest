"""
Moteur de scoring propriétaire Boldinvest.
Calcule un score 0-100 pour chaque action selon 5 piliers pondérés.
"""
from typing import Optional
from dataclasses import dataclass

@dataclass
class StockFeatures:
    """Variables normalisées (0-1) pour une action donnée."""
    # Pilier 1 — Fondamentaux (30%)
    revenue_growth: Optional[float] = None
    eps_growth: Optional[float] = None
    fcf: Optional[float] = None
    roe: Optional[float] = None
    debt: Optional[float] = None
    liquidity: Optional[float] = None
    # Pilier 2 — Profitabilité (15%)
    gross_margin: Optional[float] = None
    operating_margin: Optional[float] = None
    net_margin: Optional[float] = None
    # Pilier 3 — Momentum (20%)
    price_momentum_6m: Optional[float] = None
    relative_strength: Optional[float] = None
    analyst_revision: Optional[float] = None
    volatility: Optional[float] = None
    # Pilier 4 — Institutionnels (15%)
    institutional_change: Optional[float] = None
    insider_buy: Optional[float] = None
    short_interest: Optional[float] = None
    # Pilier 5 — Catalyseurs (20%)
    earnings_surprise: Optional[float] = None
    supply_chain: Optional[float] = None
    narrative: Optional[float] = None
    options_signal: Optional[float] = None


# Poids de base des 5 piliers (somme = 1.00)
BASE_WEIGHTS = {
    "fundamentals":   0.30,
    "profitability":  0.15,
    "momentum":       0.20,
    "institutional":  0.15,
    "catalysts":      0.20,
}

# Ajustements selon le régime macro
REGIME_ADJUSTMENTS = {
    "expansion": {"momentum": +0.03, "catalysts": +0.02, "fundamentals": -0.03, "profitability": -0.02},
    "peak":      {"institutional": +0.03, "catalysts": +0.02, "momentum": -0.05},
    "recession": {"fundamentals": +0.03, "profitability": +0.04, "momentum": -0.05, "catalysts": -0.02},
    "recovery":  {"momentum": +0.03, "fundamentals": +0.02, "profitability": -0.03, "catalysts": -0.02},
}

# Seuils de labels
SCORE_LABELS = [
    (80, "Strong Buy Signal"),
    (65, "Buy Signal"),
    (50, "Neutral"),
    (35, "Caution"),
    (0,  "Weak Signal"),
]


def _weighted_avg(values: dict[str, Optional[float]], weights: dict[str, float]) -> float:
    """
    Calcule la moyenne pondérée en redistribuant les poids des variables NULL.
    Si une variable est NULL, son poids est redistribué proportionnellement aux autres.
    """
    available = {k: v for k, v in values.items() if v is not None}
    if not available:
        return 0.5  # Score neutre si aucune donnée
    
    total_weight_available = sum(weights[k] for k in available)
    if total_weight_available == 0:
        return 0.5
    
    score = sum(
        (weights[k] / total_weight_available) * v
        for k, v in available.items()
    )
    return max(0.0, min(1.0, score))


def compute_pillar_scores(features: StockFeatures) -> dict[str, float]:
    """Calcule le score normalisé (0-1) de chaque pilier."""
    
    fundamentals_vars = {
        "revenue_growth": features.revenue_growth,
        "eps_growth":     features.eps_growth,
        "fcf":            features.fcf,
        "roe":            features.roe,
        "debt":           features.debt,
        "liquidity":      features.liquidity,
    }
    fundamentals_weights = {
        "revenue_growth": 0.20, "eps_growth": 0.20,
        "fcf": 0.17, "roe": 0.13, "debt": 0.13, "liquidity": 0.17,
    }
    
    profitability_vars = {
        "gross_margin":     features.gross_margin,
        "operating_margin": features.operating_margin,
        "net_margin":       features.net_margin,
    }
    profitability_weights = {
        "gross_margin": 0.33, "operating_margin": 0.34, "net_margin": 0.33,
    }
    
    momentum_vars = {
        "price_momentum_6m": features.price_momentum_6m,
        "relative_strength": features.relative_strength,
        "analyst_revision":  features.analyst_revision,
        "volatility":        features.volatility,
    }
    momentum_weights = {
        "price_momentum_6m": 0.35, "relative_strength": 0.20,
        "analyst_revision":  0.25, "volatility": 0.20,
    }
    
    institutional_vars = {
        "institutional_change": features.institutional_change,
        "insider_buy":          features.insider_buy,
        "short_interest":       features.short_interest,
    }
    institutional_weights = {
        "institutional_change": 0.33, "insider_buy": 0.34, "short_interest": 0.33,
    }
    
    catalysts_vars = {
        "earnings_surprise": features.earnings_surprise,
        "supply_chain":      features.supply_chain,
        "narrative":         features.narrative,
        "options_signal":    features.options_signal,
    }
    catalysts_weights = {
        "earnings_surprise": 0.30, "supply_chain": 0.25,
        "narrative": 0.25, "options_signal": 0.20,
    }
    
    return {
        "fundamentals":   _weighted_avg(fundamentals_vars, fundamentals_weights),
        "profitability":  _weighted_avg(profitability_vars, profitability_weights),
        "momentum":       _weighted_avg(momentum_vars, momentum_weights),
        "institutional":  _weighted_avg(institutional_vars, institutional_weights),
        "catalysts":      _weighted_avg(catalysts_vars, catalysts_weights),
    }


def compute_invest_score(features: StockFeatures, macro_regime: str = "expansion") -> dict:
    """
    Calcule le score Invest Score final (0-100) pour une action.
    
    Args:
        features: Variables normalisées (0-1) de l'action
        macro_regime: Régime macro actuel (expansion/peak/recession/recovery)
    
    Returns:
        dict avec invest_score, score_label, pillar_scores, weights_used
    """
    # Poids ajustés selon le régime macro
    weights = dict(BASE_WEIGHTS)
    adjustments = REGIME_ADJUSTMENTS.get(macro_regime, {})
    for pillar, delta in adjustments.items():
        weights[pillar] = weights.get(pillar, 0) + delta
    
    # Vérification : somme des poids = 1.00
    total = sum(weights.values())
    if abs(total - 1.0) > 0.001:
        weights = {k: v / total for k, v in weights.items()}
    
    # Calcul des scores par pilier
    pillar_scores = compute_pillar_scores(features)
    
    # Score brut (0-1)
    raw_score = sum(weights[p] * pillar_scores[p] for p in weights)
    
    # Conversion 0-100 avec clipping de sécurité
    final_score = max(0.0, min(100.0, round(raw_score * 100, 1)))
    
    # Label
    label = "Weak Signal"
    for threshold, lbl in SCORE_LABELS:
        if final_score >= threshold:
            label = lbl
            break
    
    return {
        "invest_score": final_score,
        "score_label": label,
        "pillar_scores": {
            p: {
                "score": round(pillar_scores[p] * 100, 1),
                "weight": weights[p],
                "contribution": round(pillar_scores[p] * weights[p] * 100, 1)
            }
            for p in weights
        },
        "weights_used": weights,
        "macro_regime": macro_regime,
    }
