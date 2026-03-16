from fastapi import APIRouter, Depends
from backend.api.middleware.auth import verify_firebase_token
from backend.models.schemas import AlertSubscribeInput

router = APIRouter(prefix="/api/v1/alerts", tags=["alerts"])

VALID_ALERT_TYPES = [
    "short_squeeze", "earnings_surprise", "institutional_flow",
    "insider_buying", "narrative_momentum", "score_breakout"
]

@router.post("/subscribe")
async def subscribe_alerts(
    alert_input: AlertSubscribeInput,
    user: dict = Depends(verify_firebase_token)
):
    """Abonne l'utilisateur à des types d'alertes spécifiques."""
    invalid = [t for t in alert_input.alert_types if t not in VALID_ALERT_TYPES]
    if invalid:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"Types invalides: {invalid}")
    return {
        "subscribed_types": alert_input.alert_types,
        "tickers": alert_input.tickers or [],
        "message": "Abonnement aux alertes activé"
    }
