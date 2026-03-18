
from fastapi import APIRouter, Depends, HTTPException
from backend.api.middleware.auth import verify_firebase_token
from backend.services.playlist_service import build_playlist
from backend.data.universe import STOCK_UNIVERSE

router = APIRouter(prefix="/api/v1/playlists", tags=["playlists"])

PLAYLISTS_META = [
    {"id": "ai-boom",           "name": "AI Boom",           "theme": "Intelligence artificielle",  "required_plan": "free"},
    {"id": "dividend-machines", "name": "Dividend Machines", "theme": "Dividendes stables",          "required_plan": "free"},
    {"id": "recession-safe",    "name": "Recession Safe",    "theme": "Valeurs défensives",          "required_plan": "premium"},
    {"id": "smart-money",       "name": "Smart Money Moves", "theme": "Flux institutionnels",        "required_plan": "premium"},
    {"id": "high-conviction",   "name": "High Conviction",   "theme": "Signaux les plus forts",     "required_plan": "premium"},
]

@router.get("")
async def list_playlists(user: dict = Depends(verify_firebase_token)):
    return {"playlists": PLAYLISTS_META, "total": len(PLAYLISTS_META)}

@router.get("/{playlist_id}")
async def get_playlist(playlist_id: str, user: dict = Depends(verify_firebase_token)):
    meta = next((p for p in PLAYLISTS_META if p["id"] == playlist_id), None)
    if not meta:
        raise HTTPException(status_code=404, detail="Playlist non trouvée")

    stocks = await build_playlist(playlist_id, max_stocks=10)
    avg_score = round(sum(s["invest_score"] for s in stocks) / len(stocks), 1) if stocks else 0

    return {
        **meta,
        "stocks":    stocks,
        "avg_score": avg_score,
        "count":     len(stocks),
    }
