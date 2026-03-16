"""Nettoyage des données financières."""
from typing import Optional
import numpy as np

def clean_value(value: Optional[float], sector_mean: float, sector_std: float) -> Optional[float]:
    """
    Règle 1 : Outliers > 4 SD → plafonner.
    Règle 2 : NULL récent (< 90j) → garder. Sinon → None.
    """
    if value is None:
        return None
    lower = sector_mean - 4 * sector_std
    upper = sector_mean + 4 * sector_std
    return max(lower, min(upper, value))

def remove_duplicates(records: list[dict], key: str) -> list[dict]:
    """Garde le record le plus récent pour chaque clé."""
    seen = {}
    for record in records:
        k = record.get(key)
        if k not in seen or record.get("ingested_at", "") > seen[k].get("ingested_at", ""):
            seen[k] = record
    return list(seen.values())
