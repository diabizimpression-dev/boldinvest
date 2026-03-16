"""Ingestion SEC EDGAR — 13F institutionnels et Form 4 insider."""
import httpx

BASE_URL = "https://data.sec.gov/api/xbrl"
HEADERS = {"User-Agent": "Boldinvest contact@boldinvest.com"}

async def fetch_insider_transactions(ticker: str) -> list:
    """Récupère les transactions insider Form 4 depuis SEC EDGAR."""
    try:
        async with httpx.AsyncClient(headers=HEADERS, timeout=30) as client:
            resp = await client.get(f"https://efts.sec.gov/LATEST/search-index?q={ticker}&dateRange=custom&startdt=2026-01-01&forms=4")
            return resp.json().get("hits", {}).get("hits", [])
    except Exception as e:
        print(f"SEC EDGAR erreur: {e}")
        return []
