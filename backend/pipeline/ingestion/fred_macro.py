"""Ingestion FRED — données macro-économiques."""
import httpx
from backend.config.settings import get_settings

settings = get_settings()
BASE_URL = "https://api.stlouisfed.org/fred/series/observations"

SERIES = {
    "cpi":          "CPIAUCSL",
    "fed_rate":     "FEDFUNDS",
    "gdp_growth":   "A191RL1Q225SBEA",
    "unemployment": "UNRATE",
}

async def fetch_macro_data() -> dict:
    """Récupère les indicateurs macro depuis FRED API."""
    results = {}
    async with httpx.AsyncClient(timeout=30) as client:
        for name, series_id in SERIES.items():
            try:
                resp = await client.get(BASE_URL, params={
                    "series_id": series_id,
                    "api_key": settings.fred_key,
                    "file_type": "json",
                    "limit": 2,
                    "sort_order": "desc",
                })
                obs = resp.json().get("observations", [])
                results[name] = float(obs[0]["value"]) if obs else None
            except Exception as e:
                print(f"FRED erreur {series_id}: {e}")
                results[name] = None
    return results
