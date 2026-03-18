from fastapi import APIRouter, Depends, HTTPException
from backend.api.middleware.auth import verify_firebase_token
from backend.pipeline.ingestion.alpha_vantage import fetch_fundamentals
from backend.pipeline.ingestion.sec_edgar import fetch_insider_transactions, fetch_short_interest
from backend.services.feature_engine import build_stock_features
from backend.services.scoring_engine import compute_invest_score
from backend.services.alert_service import generate_alerts
from datetime import datetime
import asyncio

router = APIRouter(prefix="/api/v1/stocks", tags=["stocks"])
MOCK_UNIVERSE = [{"revenue_growth":0.15,"eps_growth":0.12,"roe":0.18,"debt_inv":0.6,"analyst_revision":0.5,"earnings_surprise":0.5,"narrative":0.4}]

async def safe_fetch(coro, default, timeout=10):
    try:
        return await asyncio.wait_for(coro, timeout=timeout)
    except:
        return default

@router.get("/{ticker}/score")
async def get_stock_score(ticker: str, user: dict = Depends(verify_firebase_token)):
    ticker = ticker.upper()

    # Alpha Vantage en priorité — bloquant
    av_data = await safe_fetch(fetch_fundamentals(ticker), {}, timeout=20)
    if not av_data:
        raise HTTPException(status_code=503, detail=f"Données indisponibles pour {ticker}")

    # SEC EDGAR + short interest — non bloquants, on continue même si timeout
    insider_data, short_data = await asyncio.gather(
        safe_fetch(fetch_insider_transactions(ticker), [], timeout=8),
        safe_fetch(fetch_short_interest(ticker), {}, timeout=8),
    )

    raw = {
        "revenue_growth":    av_data.get("revenue_growth"),
        "eps_growth":        av_data.get("eps_growth"),
        "fcf":               None,
        "roe":               av_data.get("roe"),
        "debt_inv":          1 - min(av_data.get("debt_to_equity", 0), 2) / 2,
        "liquidity":         None,
        "gross_margin":      None,
        "operating_margin":  None,
        "net_margin":        None,
        "momentum_6m":       None,
        "relative_strength": None,
        "analyst_revision":  av_data.get("eps_growth"),
        "volatility_inv":    None,
        "institutional_change": None,
        "insider_buy":       float(len(insider_data)) / 10 if insider_data else None,
        "short_interest":    None,
        "earnings_surprise": av_data.get("eps_growth"),
        "supply_chain":      None,
        "narrative":         av_data.get("revenue_growth"),
        "options_signal":    None,
    }

    features = build_stock_features(raw, MOCK_UNIVERSE)
    result   = compute_invest_score(features, macro_regime="expansion")

    short_pct = 0.0
    try:
        sp = str(short_data.get("short_interest_pct", "0")).replace("%", "")
        short_pct = float(sp) if sp and sp != "N/A" else 0.0
    except:
        short_pct = 0.0

    alerts = generate_alerts(
        ticker        = ticker,
        score         = result["invest_score"],
        insider_count = len(insider_data),
        short_pct     = short_pct,
        eps_growth    = av_data.get("eps_growth", 0) or 0,
        revenue_growth= av_data.get("revenue_growth", 0) or 0,
    )

    signals = []
    eps = av_data.get("eps_growth", 0) or 0
    rev = av_data.get("revenue_growth", 0) or 0
    roe = av_data.get("roe", 0) or 0
    if eps > 0.3:    signals.append(f"EPS growth fort : +{eps*100:.0f}%")
    if rev > 0.2:    signals.append(f"Revenue growth : +{rev*100:.0f}%")
    if roe > 0.5:    signals.append(f"ROE exceptionnel : {roe*100:.0f}%")
    if insider_data: signals.append(f"{len(insider_data)} transaction(s) insider (90j)")
    if not signals:  signals.append("Données récupérées via Alpha Vantage")

    return {
        "ticker":         ticker,
        "company_name":   f"{ticker} Corporation",
        "sector":         "Technology",
        "invest_score":   result["invest_score"],
        "score_label":    result["score_label"],
        "pillars":        result["pillar_scores"],
        "key_signals":    signals[:4],
        "alerts":         alerts,
        "insider_data":   insider_data[:5],
        "short_interest": short_data,
        "raw_av_data":    av_data,
        "last_updated":   datetime.utcnow(),
    }
