from fastapi import APIRouter, Depends, HTTPException
from backend.api.middleware.auth import verify_firebase_token
from backend.pipeline.ingestion.alpha_vantage import fetch_fundamentals
from backend.services.feature_engine import build_stock_features
from backend.services.scoring_engine import compute_invest_score
from datetime import datetime
import asyncio

router = APIRouter(prefix="/api/v1/stocks", tags=["stocks"])
MOCK_UNIVERSE = [{"revenue_growth": 0.15, "eps_growth": 0.12, "roe": 0.18, "debt_inv": 0.6, "analyst_revision": 0.5, "earnings_surprise": 0.5, "narrative": 0.4}]

@router.get("/{ticker}/score")
async def get_stock_score(ticker: str, user: dict = Depends(verify_firebase_token)):
    ticker = ticker.upper()
    try:
        av_data = await asyncio.wait_for(fetch_fundamentals(ticker), timeout=20.0)
    except:
        av_data = {}
    if not av_data:
        raise HTTPException(status_code=503, detail=f"Données indisponibles pour {ticker}")
    raw = {"revenue_growth": av_data.get("revenue_growth"), "eps_growth": av_data.get("eps_growth"), "fcf": None, "roe": av_data.get("roe"), "debt_inv": 1 - min(av_data.get("debt_to_equity", 0), 2) / 2, "liquidity": None, "gross_margin": None, "operating_margin": None, "net_margin": None, "momentum_6m": None, "relative_strength": None, "analyst_revision": av_data.get("eps_growth"), "volatility_inv": None, "institutional_change": None, "insider_buy": None, "short_interest": None, "earnings_surprise": av_data.get("eps_growth"), "supply_chain": None, "narrative": av_data.get("revenue_growth"), "options_signal": None}
    features = build_stock_features(raw, MOCK_UNIVERSE)
    result = compute_invest_score(features, macro_regime="expansion")
    eps = av_data.get("eps_growth", 0) or 0
    rev = av_data.get("revenue_growth", 0) or 0
    roe = av_data.get("roe", 0) or 0
    signals = []
    if eps > 0.3: signals.append(f"EPS growth fort : +{eps*100:.0f}%")
    if rev > 0.2: signals.append(f"Revenue growth : +{rev*100:.0f}%")
    if roe > 0.5: signals.append(f"ROE exceptionnel : {roe*100:.0f}%")
    if not signals: signals.append("Données récupérées via Alpha Vantage")
    return {"ticker": ticker, "company_name": f"{ticker} Corporation", "sector": "Technology", "invest_score": result["invest_score"], "score_label": result["score_label"], "pillars": result["pillar_scores"], "key_signals": signals[:3], "alerts_active": [], "raw_av_data": av_data, "last_updated": datetime.utcnow()}
