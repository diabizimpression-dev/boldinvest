from fastapi import APIRouter, Depends
from backend.api.middleware.auth import verify_firebase_token
from datetime import datetime

router = APIRouter(prefix="/api/v1/macro", tags=["macro"])

SECTOR_MAPPING = {
    "expansion": {
        "favored": ["Technology", "Consumer Discretionary", "Financials"],
        "avoid":   ["Utilities", "Consumer Staples"],
    },
    "peak": {
        "favored": ["Energy", "Materials", "Industrials"],
        "avoid":   ["Technology", "Real Estate"],
    },
    "recession": {
        "favored": ["Health Care", "Consumer Staples", "Utilities"],
        "avoid":   ["Financials", "Industrials"],
    },
    "recovery": {
        "favored": ["Industrials", "Financials", "Small Caps"],
        "avoid":   ["Utilities", "Consumer Staples"],
    },
}

@router.get("/regime")
async def get_macro_regime(user: dict = Depends(verify_firebase_token)):
    """
    Retourne le régime macro-économique actuel et les secteurs favorisés.
    TODO Phase 1 : connecter à FRED API pour détection automatique.
    """
    current_regime = "expansion"
    mapping = SECTOR_MAPPING[current_regime]
    
    return {
        "regime": current_regime,
        "regime_label": "Expansion économique",
        "confidence": 0.82,
        "favored_sectors": mapping["favored"],
        "sectors_to_avoid": mapping["avoid"],
        "last_updated": datetime.utcnow(),
    }
