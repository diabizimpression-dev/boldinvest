from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# --- User ---
class UserBase(BaseModel):
    email: str
    plan: str = "free"
    investor_profile: str = "balanced"

class UserCreate(UserBase):
    firebase_uid: str

class UserResponse(UserBase):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True

# --- Stock Score ---
class PillarScore(BaseModel):
    score: float
    weight: float
    contribution: float

class StockScoreResponse(BaseModel):
    ticker: str
    company_name: str
    sector: Optional[str]
    invest_score: float
    score_label: str
    pillars: dict[str, PillarScore]
    key_signals: list[str]
    alerts_active: list[str]
    last_updated: datetime
    class Config:
        from_attributes = True

# --- Macro ---
class MacroRegimeResponse(BaseModel):
    regime: str
    regime_label: str
    confidence: float
    favored_sectors: list[str]
    sectors_to_avoid: list[str]
    last_updated: datetime

# --- Playlist ---
class PlaylistBase(BaseModel):
    id: str
    name: str
    description: Optional[str]
    theme: Optional[str]

class PlaylistDetailResponse(PlaylistBase):
    stocks: list[StockScoreResponse]
    class Config:
        from_attributes = True

# --- Portfolio ---
class HoldingInput(BaseModel):
    ticker: str
    weight_pct: float

class PortfolioInput(BaseModel):
    holdings: list[HoldingInput]
    name: str = "Mon portefeuille"

class PortfolioScoreResponse(BaseModel):
    portfolio_score: float
    holdings: list[dict]
    diversification_score: float
    sectors_count: int

# --- Alert ---
class AlertSubscribeInput(BaseModel):
    alert_types: list[str]
    tickers: Optional[list[str]] = None

# --- Health ---
class HealthResponse(BaseModel):
    status: str
    version: str
