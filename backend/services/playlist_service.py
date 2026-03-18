
import asyncio
from backend.data.universe import STOCK_UNIVERSE, PLAYLIST_SECTORS
from backend.pipeline.ingestion.alpha_vantage import fetch_fundamentals
from backend.services.feature_engine import build_stock_features
from backend.services.scoring_engine import compute_invest_score

MOCK_UNIVERSE = [
    {"revenue_growth": 0.15, "eps_growth": 0.12, "roe": 0.18,
     "debt_inv": 0.6, "analyst_revision": 0.5, "earnings_surprise": 0.5, "narrative": 0.4}
]

async def score_ticker(ticker: str, sector: str) -> dict | None:
    """Score un ticker avec les données Alpha Vantage."""
    try:
        av = await asyncio.wait_for(fetch_fundamentals(ticker), timeout=20.0)
        if not av:
            return None
        raw = {
            "revenue_growth":    av.get("revenue_growth"),
            "eps_growth":        av.get("eps_growth"),
            "fcf":               None,
            "roe":               av.get("roe"),
            "debt_inv":          1 - min(av.get("debt_to_equity", 0), 2) / 2,
            "liquidity":         None,
            "gross_margin":      None,
            "operating_margin":  None,
            "net_margin":        None,
            "momentum_6m":       None,
            "relative_strength": None,
            "analyst_revision":  av.get("eps_growth"),
            "volatility_inv":    None,
            "institutional_change": None,
            "insider_buy":       None,
            "short_interest":    None,
            "earnings_surprise": av.get("eps_growth"),
            "supply_chain":      None,
            "narrative":         av.get("revenue_growth"),
            "options_signal":    None,
        }
        features = build_stock_features(raw, MOCK_UNIVERSE)
        result   = compute_invest_score(features, macro_regime="expansion")

        signals = []
        eps = av.get("eps_growth", 0) or 0
        rev = av.get("revenue_growth", 0) or 0
        roe = av.get("roe", 0) or 0
        if eps > 0.3:  signals.append(f"EPS +{eps*100:.0f}%")
        if rev > 0.2:  signals.append(f"Revenue +{rev*100:.0f}%")
        if roe > 0.5:  signals.append(f"ROE {roe*100:.0f}%")
        if not signals: signals.append("Signal détecté")

        stock_info = next((s for s in STOCK_UNIVERSE if s["ticker"] == ticker), {})
        return {
            "ticker":       ticker,
            "company_name": stock_info.get("name", f"{ticker} Corp"),
            "sector":       sector,
            "invest_score": result["invest_score"],
            "score_label":  result["score_label"],
            "pillars":      result["pillar_scores"],
            "key_signals":  signals[:3],
            "alerts_active": [],
        }
    except Exception as e:
        print(f"Score error {ticker}: {e}")
        return None

async def build_playlist(playlist_id: str, max_stocks: int = 10) -> list:
    """Construit une playlist avec les vrais scores des actions filtrées."""
    sectors = PLAYLIST_SECTORS.get(playlist_id, [])

    # Filtrer les tickers par secteur
    if sectors:
        candidates = [s for s in STOCK_UNIVERSE if s["sector"] in sectors]
    else:
        candidates = STOCK_UNIVERSE  # high-conviction = tous secteurs

    # Limiter à 12 candidats max pour éviter le rate limit AV
    candidates = candidates[:12]

    # Scorer en parallèle (groupes de 3 pour éviter rate limit)
    scored = []
    for i in range(0, len(candidates), 3):
        batch = candidates[i:i+3]
        tasks = [score_ticker(s["ticker"], s["sector"]) for s in batch]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for r in results:
            if r and not isinstance(r, Exception):
                scored.append(r)
        if i + 3 < len(candidates):
            await asyncio.sleep(1)  # Pause entre les batches

    # Trier par score décroissant et prendre le top max_stocks
    scored.sort(key=lambda x: x["invest_score"], reverse=True)
    return scored[:max_stocks]
