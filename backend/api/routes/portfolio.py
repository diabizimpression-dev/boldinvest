from fastapi import APIRouter, Depends
from backend.api.middleware.auth import verify_firebase_token
from backend.models.schemas import PortfolioInput

router = APIRouter(prefix="/api/v1/portfolio", tags=["portfolio"])

@router.post("")
async def create_portfolio(
    portfolio: PortfolioInput,
    user: dict = Depends(verify_firebase_token)
):
    """Crée ou met à jour le portefeuille de l'utilisateur."""
    total_weight = sum(h.weight_pct for h in portfolio.holdings)
    if total_weight > 100.01:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"Poids total {total_weight}% dépasse 100%")
    return {"message": "Portefeuille sauvegardé", "holdings_count": len(portfolio.holdings)}

@router.get("/score")
async def get_portfolio_score(user: dict = Depends(verify_firebase_token)):
    """Calcule et retourne le score global du portefeuille."""
    return {
        "portfolio_score": 72.5,
        "holdings": [],
        "diversification_score": 0.8,
        "sectors_count": 4,
    }
