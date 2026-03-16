"""Ingestion Alpha Vantage — EPS, CA, marges, ROE."""
import httpx
import asyncio
from backend.config.settings import get_settings

settings = get_settings()
BASE_URL = "https://www.alphavantage.co/query"

async def fetch_fundamentals(ticker: str) -> dict:
    """Récupère les fondamentaux d'une action avec retry 3x backoff exponentiel."""
    for attempt in range(3):
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.get(BASE_URL, params={
                    "function": "OVERVIEW",
                    "symbol": ticker,
                    "apikey": settings.alpha_vantage_key,
                })
                data = resp.json()
                if "Symbol" in data:
                    return {
                        "ticker": ticker,
                        "revenue_growth": float(data.get("QuarterlyRevenueGrowthYOY", 0) or 0),
                        "eps_growth":     float(data.get("QuarterlyEarningsGrowthYOY", 0) or 0),
                        "gross_margin":   float(data.get("GrossProfitTTM", 0) or 0),
                        "roe":            float(data.get("ReturnOnEquityTTM", 0) or 0),
                        "debt_to_equity": float(data.get("DebtToEquityRatio", 0) or 0),
                    }
        except Exception as e:
            if attempt < 2:
                await asyncio.sleep(2 ** attempt)
            else:
                print(f"Alpha Vantage erreur pour {ticker}: {e}")
    return {}
