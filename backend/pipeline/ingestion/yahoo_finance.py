"""Ingestion Yahoo Finance — prix, volume, beta."""
import yfinance as yf

def fetch_price_data(ticker: str) -> dict:
    """Récupère prix et métriques de marché via yfinance."""
    try:
        stock = yf.Ticker(ticker)
        info = stock.info
        hist = stock.history(period="6mo")
        
        price_6m_ago = float(hist["Close"].iloc[0]) if len(hist) > 0 else None
        price_now = float(hist["Close"].iloc[-1]) if len(hist) > 0 else None
        momentum_6m = ((price_now - price_6m_ago) / price_6m_ago) if price_6m_ago else None
        
        return {
            "ticker":        ticker,
            "current_price": price_now,
            "market_cap":    info.get("marketCap"),
            "beta":          info.get("beta"),
            "volume_avg":    info.get("averageVolume"),
            "momentum_6m":   momentum_6m,
        }
    except Exception as e:
        print(f"Yahoo Finance erreur pour {ticker}: {e}")
        return {}
