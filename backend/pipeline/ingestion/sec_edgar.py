import httpx
import asyncio
from datetime import datetime, timedelta

HEADERS = {"User-Agent": "Boldinvest contact@boldinvest.com"}

async def fetch_insider_transactions(ticker: str) -> list:
    try:
        start = (datetime.now() - timedelta(days=90)).strftime("%Y-%m-%d")
        async with httpx.AsyncClient(headers=HEADERS, timeout=20) as c:
            r = await c.get(
                "https://efts.sec.gov/LATEST/search-index",
                params={"q": ticker, "forms": "4", "dateRange": "custom",
                        "startdt": start, "enddt": datetime.now().strftime("%Y-%m-%d")}
            )
            hits = r.json().get("hits", {}).get("hits", [])
            transactions = []
            for h in hits[:10]:
                src = h.get("_source", {})
                transactions.append({
                    "ticker":    ticker,
                    "form":      "Form 4",
                    "filed_at":  src.get("file_date", ""),
                    "filer":     src.get("display_names", ["Unknown"])[0] if src.get("display_names") else "Unknown",
                    "url": f"https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK={src.get('entity_id','')}&type=4&dateb=&owner=include&count=10"
                })
            return transactions
    except Exception as e:
        print(f"SEC EDGAR error {ticker}: {e}")
        return []

async def fetch_short_interest(ticker: str) -> dict:
    """Données short interest publiques NASDAQ."""
    try:
        async with httpx.AsyncClient(headers=HEADERS, timeout=15) as c:
            r = await c.get(
                f"https://api.nasdaq.com/api/quote/{ticker}/short-interest",
                headers={**HEADERS, "Accept": "application/json"}
            )
            data = r.json().get("data", {})
            rows = data.get("shortInterestTable", {}).get("rows", [])
            if rows:
                latest = rows[0]
                return {
                    "ticker": ticker,
                    "short_interest_shares": latest.get("shortInterest", "N/A"),
                    "short_interest_pct":    latest.get("percentFloat", "N/A"),
                    "settlement_date":       latest.get("settleDate", "N/A"),
                }
    except Exception as e:
        print(f"Short interest error {ticker}: {e}")
    return {"ticker": ticker, "short_interest_shares": "N/A", "short_interest_pct": "N/A"}
