from fastapi import APIRouter, Depends
from backend.api.middleware.auth import verify_firebase_token

router = APIRouter(prefix="/api/v1/playlists", tags=["playlists"])

PLAYLISTS = [
    {"id": "ai-boom",          "name": "AI Boom",          "theme": "Intelligence artificielle"},
    {"id": "dividend-machines","name": "Dividend Machines","theme": "Dividendes stables"},
    {"id": "recession-safe",   "name": "Recession Safe",   "theme": "Valeurs défensives"},
    {"id": "smart-money",      "name": "Smart Money Moves","theme": "Flux institutionnels"},
    {"id": "high-conviction",  "name": "High Conviction",  "theme": "Signaux les plus forts"},
]

@router.get("")
async def get_playlists(user: dict = Depends(verify_firebase_token)):
    """Retourne toutes les playlists disponibles."""
    return {"playlists": PLAYLISTS, "total": len(PLAYLISTS)}

@router.get("/{playlist_id}")
async def get_playlist(playlist_id: str, user: dict = Depends(verify_firebase_token)):
    """Retourne une playlist avec ses 10 actions."""
    playlist = next((p for p in PLAYLISTS if p["id"] == playlist_id), None)
    if not playlist:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Playlist non trouvée")
    return {**playlist, "stocks": [], "last_updated": "2026-03-16"}
