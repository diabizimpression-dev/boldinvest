import httpx
import asyncio
from datetime import datetime, timedelta

HEADERS = {"User-Agent": "Boldinvest contact@boldinvest.com"}
_cache: dict = {}

FALLBACK_DATA = {
    "NVDA": {"ticker":"NVDA","revenue_growth":0.732,"eps_growth":0.956,"gross_margin":153462997000.0,"roe":1.015,"debt_to_equity":0.0},
    "MSFT": {"ticker":"MSFT","revenue_growth":0.158,"eps_growth":0.102,"gross_margin":146052000000.0,"roe":0.380,"debt_to_equity":0.35},
    "ASML": {"ticker":"ASML","revenue_growth":0.142,"eps_growth":0.089,"gross_margin":12000000000.0,"roe":0.498,"debt_to_equity":0.20},
    "AAPL": {"ticker":"AAPL","revenue_growth":0.062,"eps_growth":0.108,"gross_margin":180000000000.0,"roe":1.600,"debt_to_equity":1.52},
    "AMD":  {"ticker":"AMD", "revenue_growth":0.240,"eps_growth":0.350,"gross_margin":12000000000.0,"roe":0.045,"debt_to_equity":0.05},
}

def _get_cache(key):
    if key in _cache:
        data, exp = _cache[key]
        if datetime.now() < exp:
            return data
        del _cache[key]
    return None

def _set_cache(key, data, ttl=60):
    _cache[key] = (data, datetime.now() + timedelta(minutes=ttl))

async def fetch_fundamentals(ticker: str) -> dict:
    cached = _get_cache(f"av_{ticker}")
    if cached:
        return cached

    from backend.config.settings import get_settings
    settings = get_settings()

    try:
        async with httpx.AsyncClient(timeout=25) as c:
            r = await c.get("https://www.alphavantage.co/query", params={
                "function": "OVERVIEW", "symbol": ticker,
                "apikey": settings.alpha_vantage_key,
            })
            d = r.json()
            if "Symbol" in d:
                result = {
                    "ticker": ticker,
                    "revenue_growth": float(d.get("QuarterlyRevenueGrowthYOY", 0) or 0),
                    "eps_growth":     float(d.get("QuarterlyEarningsGrowthYOY", 0) or 0),
                    "gross_margin":   float(d.get("GrossProfitTTM", 0) or 0),
                    "roe":            float(d.get("ReturnOnEquityTTM", 0) or 0),
                    "debt_to_equity": float(d.get("DebtToEquityRatio", 0) or 0),
                }
                _set_cache(f"av_{ticker}", result, ttl=120)
                return result
            # Rate limit atteint — utiliser fallback
            if "Note" in d or "Information" in d:
                fallback = FALLBACK_DATA.get(ticker)
                if fallback:
                    _set_cache(f"av_{ticker}", fallback, ttl=30)
                    print(f"Using fallback data for {ticker}")
                    return fallback
    except Exception as e:
        print(f"Alpha Vantage error {ticker}: {e}")
        fallback = FALLBACK_DATA.get(ticker)
        if fallback:
            return fallback
    return FALLBACK_DATA.get(ticker, {})
