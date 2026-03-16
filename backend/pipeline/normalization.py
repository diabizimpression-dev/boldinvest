"""Normalisation des variables pour le scoring engine."""
from typing import Optional
import numpy as np

def min_max_normalize(value: float, p5: float, p95: float) -> float:
    """
    Min-Max normalization sur percentiles 5 et 95.
    Retourne une valeur entre 0 et 1.
    """
    if p95 == p5:
        return 0.5
    normalized = (value - p5) / (p95 - p5)
    return max(0.0, min(1.0, normalized))

def percentile_rank(value: float, universe: list[float]) -> float:
    """
    Rang percentile de la valeur dans l'univers.
    Retourne une valeur entre 0 et 1.
    """
    if not universe:
        return 0.5
    rank = sum(1 for v in universe if v <= value) / len(universe)
    return rank
