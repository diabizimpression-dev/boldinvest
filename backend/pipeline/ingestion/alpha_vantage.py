import httpx
import asyncio
from datetime import datetime, timedelta

HEADERS = {"User-Agent": "Boldinvest contact@boldinvest.com"}
_cache: dict = {}

FALLBACK_DATA = {
    "AVGO":  {"ticker":"AVGO","revenue_growth":0.47,"eps_growth":1.88,"fcf_yield":0.031,"roe":0.62,"debt_ratio":0.58,"current_ratio":1.1,"gross_margin":0.64,"operating_margin":0.38,"net_margin":0.25,"price_momentum_6m":0.34,"relative_strength":0.72,"analyst_revision":0.65,"volatility":0.28,"institutional_change":0.08,"insider_buy":10,"short_interest":0.018,"earnings_surprise":0.12,"supply_chain":0.7,"narrative":0.8,"options_signal":0.6},
    "GOOGL": {"ticker":"GOOGL","revenue_growth":0.15,"eps_growth":0.52,"fcf_yield":0.048,"roe":0.29,"debt_ratio":0.08,"current_ratio":2.1,"gross_margin":0.57,"operating_margin":0.27,"net_margin":0.22,"price_momentum_6m":0.12,"relative_strength":0.58,"analyst_revision":0.52,"volatility":0.22,"institutional_change":0.04,"insider_buy":5,"short_interest":0.012,"earnings_surprise":0.08,"supply_chain":0.65,"narrative":0.7,"options_signal":0.55},
    "META":  {"ticker":"META","revenue_growth":0.22,"eps_growth":1.17,"fcf_yield":0.038,"roe":0.34,"debt_ratio":0.07,"current_ratio":2.7,"gross_margin":0.81,"operating_margin":0.41,"net_margin":0.33,"price_momentum_6m":0.28,"relative_strength":0.65,"analyst_revision":0.68,"volatility":0.25,"institutional_change":0.07,"insider_buy":3,"short_interest":0.014,"earnings_surprise":0.18,"supply_chain":0.72,"narrative":0.75,"options_signal":0.62},
    "JPM":   {"ticker":"JPM","revenue_growth":0.12,"eps_growth":0.18,"fcf_yield":0.028,"roe":0.16,"debt_ratio":0.89,"current_ratio":1.05,"gross_margin":0.62,"operating_margin":0.34,"net_margin":0.28,"price_momentum_6m":0.08,"relative_strength":0.52,"analyst_revision":0.48,"volatility":0.18,"institutional_change":0.03,"insider_buy":2,"short_interest":0.011,"earnings_surprise":0.05,"supply_chain":0.5,"narrative":0.55,"options_signal":0.48},
    "LLY":   {"ticker":"LLY","revenue_growth":0.43,"eps_growth":0.51,"fcf_yield":0.021,"roe":1.01,"debt_ratio":0.71,"current_ratio":1.2,"gross_margin":0.73,"operating_margin":0.31,"net_margin":0.23,"price_momentum_6m":0.22,"relative_strength":0.68,"analyst_revision":0.74,"volatility":0.26,"institutional_change":0.11,"insider_buy":10,"short_interest":0.016,"earnings_surprise":0.15,"supply_chain":0.68,"narrative":0.82,"options_signal":0.71},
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
