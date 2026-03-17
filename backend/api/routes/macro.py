from fastapi import APIRouter, Depends
from backend.api.middleware.auth import verify_firebase_token
from backend.pipeline.ingestion.fred_macro import fetch_macro_data
from datetime import datetime
import asyncio

router = APIRouter(prefix="/api/v1/macro", tags=["macro"])

SECTOR_MAP = {
    "expansion": {"favored": ["Technology", "Consumer Discretionary", "Financials"], "avoid": ["Utilities", "Consumer Staples"]},
    "peak":      {"favored": ["Energy", "Materials", "Industrials"],                 "avoid": ["Technology", "Real Estate"]},
    "recession": {"favored": ["Health Care", "Consumer Staples", "Utilities"],       "avoid": ["Financials", "Industrials"]},
    "recovery":  {"favored": ["Industrials", "Financials", "Small Caps"],            "avoid": ["Utilities", "Consumer Staples"]},
}

def detect_regime(macro: dict) -> tuple[str, float]:
    gdp = macro.get("gdp_growth") or 0
    cpi = macro.get("cpi") or 0
    fed = macro.get("fed_rate") or 0
    unemp = macro.get("unemployment") or 0

    if gdp < 0:
        return "recession", 0.85
    if gdp > 0 and cpi > 320 and fed > 4.0:
        return "peak", 0.75
    if gdp > 0 and fed < 3.0 and unemp < 4.5:
        return "recovery", 0.70
    return "expansion", 0.82

@router.get("/regime")
async def get_macro_regime(user: dict = Depends(verify_firebase_token)):
    try:
        macro = await asyncio.wait_for(fetch_macro_data(), timeout=15.0)
    except:
        macro = {}

    if macro and any(v is not None for v in macro.values()):
        regime, confidence = detect_regime(macro)
        source = "FRED live"
    else:
        regime, confidence = "expansion", 0.60
        source = "fallback"

    mapping = SECTOR_MAP[regime]

    regime_labels = {
        "expansion": "Expansion économique",
        "peak":      "Pic du cycle",
        "recession": "Récession",
        "recovery":  "Reprise économique",
    }

    return {
        "regime":          regime,
        "regime_label":    regime_labels[regime],
        "confidence":      confidence,
        "favored_sectors": mapping["favored"],
        "sectors_to_avoid":mapping["avoid"],
        "macro_data":      macro,
        "data_source":     source,
        "last_updated":    datetime.utcnow(),
    }
