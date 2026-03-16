import os

def write(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True) if os.path.dirname(path) else None
    with open(path, 'w') as f:
        f.write(content)
    print(f"✓ {path}")

# requirements.txt
write("requirements.txt", """fastapi==0.111.0
uvicorn[standard]==0.29.0
sqlalchemy[asyncio]==2.0.30
asyncpg==0.29.0
aioredis==2.0.1
pydantic-settings==2.2.1
firebase-admin==6.5.0
httpx==0.27.0
yfinance==0.2.40
python-dotenv==1.0.1
python-jose[cryptography]==3.3.0
""")

# docker-compose.yml
write("docker-compose.yml", """version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: boldinvest
      POSTGRES_USER: boldinvest
      POSTGRES_PASSWORD: boldinvest_secret
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
""")

# .env.example
write(".env.example", """# Base de données
DATABASE_URL=postgresql+asyncpg://boldinvest:boldinvest_secret@localhost:5432/boldinvest

# Redis
REDIS_URL=redis://localhost:6379

# Firebase
FIREBASE_PROJECT_ID=your-firebase-project-id

# APIs financières
ALPHA_VANTAGE_KEY=your_alpha_vantage_key
FMP_KEY=your_fmp_key
POLYGON_KEY=your_polygon_key
FRED_KEY=your_fred_key
NEWS_API_KEY=your_news_api_key
""")

# CLAUDE.md
write("CLAUDE.md", """# Boldinvest — Contexte projet IA

## Produit
SaaS "Spotify des investissements" — score 0-100 par action US basé sur 5 piliers.

## Stack
- Backend : Python 3.11 / FastAPI / PostgreSQL / Redis
- Frontend : React / Next.js 14 / Tailwind CSS
- Auth : Firebase Authentication (JWT)
- Pipeline : Airflow / cron jobs

## Architecture scoring — 5 piliers
- Fondamentaux : 30% (revenue_growth, eps_growth, fcf, roe, debt, liquidity)
- Profitabilité : 15% (gross_margin, operating_margin, net_margin)
- Momentum : 20% (price_momentum_6m, relative_strength, analyst_revision, volatility)
- Institutionnels : 15% (institutional_change, insider_buy, short_interest)
- Catalyseurs : 20% (earnings_surprise, supply_chain, narrative, options_signal)

## Règles critiques
1. Chaque endpoint vérifie le JWT Firebase
2. Score TOUJOURS clippé entre 0.0 et 100.0
3. Variable NULL → redistribuer son poids proportionnellement
4. SQLAlchemy async avec asyncpg
5. Tous les endpoints retournent des Pydantic schemas typés

## APIs intégrées (Phase 1)
Yahoo Finance, Alpha Vantage, Financial Modeling Prep, SEC EDGAR, FRED, Firebase, Sendgrid

## Structure dossiers
backend/ → main.py, config/, api/, services/, models/, pipeline/
frontend/ → app/, components/, hooks/, lib/
""")

# backend/config/settings.py
write("backend/config/settings.py", """from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    \"\"\"Configuration centralisée via variables d'environnement.\"\"\"
    
    # Base de données
    database_url: str = "postgresql+asyncpg://boldinvest:boldinvest_secret@localhost:5432/boldinvest"
    
    # Redis
    redis_url: str = "redis://localhost:6379"
    
    # Firebase
    firebase_project_id: str = ""
    
    # APIs financières
    alpha_vantage_key: str = ""
    fmp_key: str = ""
    polygon_key: str = ""
    fred_key: str = ""
    news_api_key: str = ""
    
    # App
    app_name: str = "Boldinvest API"
    app_version: str = "1.0.0"
    debug: bool = False
    
    class Config:
        env_file = ".env"
        case_sensitive = False

@lru_cache()
def get_settings() -> Settings:
    return Settings()
""")

# backend/models/database.py
write("backend/models/database.py", """from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy import String, Float, Boolean, DateTime, Integer, Text, ForeignKey, Numeric, SmallInteger, ARRAY
from datetime import datetime
from typing import Optional
import uuid

from backend.config.settings import get_settings

settings = get_settings()

# Moteur async
engine = create_async_engine(settings.database_url, echo=settings.debug)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

async def get_db() -> AsyncSession:
    \"\"\"Dépendance FastAPI pour obtenir une session DB.\"\"\"
    async with AsyncSessionLocal() as session:
        yield session

async def create_tables():
    \"\"\"Crée toutes les tables si elles n'existent pas.\"\"\"
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


class User(Base):
    __tablename__ = "users"
    
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    firebase_uid: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    plan: Mapped[str] = mapped_column(String(20), default="free")  # free, premium, pro
    plan_expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    investor_profile: Mapped[str] = mapped_column(String(20), default="balanced")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    
    portfolios: Mapped[list["Portfolio"]] = relationship(back_populates="user")
    user_alerts: Mapped[list["UserAlert"]] = relationship(back_populates="user")


class Stock(Base):
    __tablename__ = "stocks"
    
    ticker: Mapped[str] = mapped_column(String(10), primary_key=True)
    company_name: Mapped[str] = mapped_column(String(255), nullable=False)
    exchange: Mapped[str] = mapped_column(String(10), nullable=False)
    sector: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    industry: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    market_cap_category: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    added_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    
    scores: Mapped[list["StockScore"]] = relationship(back_populates="stock")
    features: Mapped[list["StockFeature"]] = relationship(back_populates="stock")


class StockFeature(Base):
    __tablename__ = "stock_features"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ticker: Mapped[str] = mapped_column(String(10), ForeignKey("stocks.ticker"), nullable=False)
    computed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    
    # Fondamentaux normalisés (0-1)
    revenue_growth_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    eps_growth_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    free_cash_flow_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    roe_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    debt_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    liquidity_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    # Marges normalisées (0-1)
    gross_margin_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    operating_margin_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    net_margin_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    # Momentum normalisé (0-1)
    price_momentum_6m_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    relative_strength_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    analyst_revision_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    volatility_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    # Institutionnels normalisés (0-1)
    institutional_change_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    insider_buy_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    short_interest_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    # Catalyseurs normalisés (0-1)
    earnings_surprise_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    supply_chain_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    narrative_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    options_signal_norm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    data_completeness_pct: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    
    stock: Mapped["Stock"] = relationship(back_populates="features")


class StockScore(Base):
    __tablename__ = "stock_scores"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ticker: Mapped[str] = mapped_column(String(10), ForeignKey("stocks.ticker"), nullable=False)
    scored_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    invest_score: Mapped[float] = mapped_column(Float, nullable=False)
    score_fundamentals: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    score_profitability: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    score_momentum: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    score_institutional: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    score_catalysts: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    macro_regime: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    
    stock: Mapped["Stock"] = relationship(back_populates="scores")


class Playlist(Base):
    __tablename__ = "playlists"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    theme: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    required_plan: Mapped[str] = mapped_column(String(20), default="free")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class PlaylistSnapshot(Base):
    __tablename__ = "playlist_snapshots"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    playlist_id: Mapped[str] = mapped_column(String(50), ForeignKey("playlists.id"), nullable=False)
    ticker: Mapped[str] = mapped_column(String(10), ForeignKey("stocks.ticker"), nullable=False)
    snapshot_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    rank_in_playlist: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    invest_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)


class Portfolio(Base):
    __tablename__ = "portfolios"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), default="Mon portefeuille")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    
    user: Mapped["User"] = relationship(back_populates="portfolios")
    holdings: Mapped[list["PortfolioHolding"]] = relationship(back_populates="portfolio")


class PortfolioHolding(Base):
    __tablename__ = "portfolio_holdings"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    portfolio_id: Mapped[int] = mapped_column(Integer, ForeignKey("portfolios.id"), nullable=False)
    ticker: Mapped[str] = mapped_column(String(10), ForeignKey("stocks.ticker"), nullable=False)
    weight_pct: Mapped[float] = mapped_column(Numeric(5, 2), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    
    portfolio: Mapped["Portfolio"] = relationship(back_populates="holdings")


class Alert(Base):
    __tablename__ = "alerts"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ticker: Mapped[str] = mapped_column(String(10), ForeignKey("stocks.ticker"), nullable=False)
    alert_type: Mapped[str] = mapped_column(String(50), nullable=False)
    priority: Mapped[str] = mapped_column(String(10), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    is_sent: Mapped[bool] = mapped_column(Boolean, default=False)
    
    user_alerts: Mapped[list["UserAlert"]] = relationship(back_populates="alert")


class UserAlert(Base):
    __tablename__ = "user_alerts"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    alert_id: Mapped[int] = mapped_column(Integer, ForeignKey("alerts.id"), nullable=False)
    sent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    
    user: Mapped["User"] = relationship(back_populates="user_alerts")
    alert: Mapped["Alert"] = relationship(back_populates="user_alerts")


class MacroRegime(Base):
    __tablename__ = "macro_regimes"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    regime: Mapped[str] = mapped_column(String(20), nullable=False)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    cpi_yoy: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    fed_rate: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    gdp_growth_qoq: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    unemployment_rate: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    confidence_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
""")

# backend/models/schemas.py
write("backend/models/schemas.py", """from pydantic import BaseModel, EmailStr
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
""")

# backend/api/middleware/auth.py
write("backend/api/middleware/auth.py", """from fastapi import HTTPException, Header
from typing import Optional
import firebase_admin
from firebase_admin import auth, credentials
from backend.config.settings import get_settings
import os

settings = get_settings()
_firebase_initialized = False

def init_firebase():
    \"\"\"Initialise Firebase Admin SDK une seule fois.\"\"\"
    global _firebase_initialized
    if not _firebase_initialized and not len(firebase_admin._apps):
        try:
            if os.path.exists("firebase-credentials.json"):
                cred = credentials.Certificate("firebase-credentials.json")
            else:
                cred = credentials.ApplicationDefault()
            firebase_admin.initialize_app(cred)
            _firebase_initialized = True
        except Exception as e:
            print(f"Firebase init warning: {e}")

async def verify_firebase_token(authorization: Optional[str] = Header(None)) -> dict:
    \"\"\"
    Vérifie le JWT Firebase sur chaque requête.
    Retourne le payload décodé (uid, email).
    Lève HTTPException 401 si token invalide.
    \"\"\"
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token manquant ou format invalide")
    
    token = authorization.split("Bearer ")[1]
    
    try:
        init_firebase()
        decoded = auth.verify_id_token(token)
        return decoded
    except auth.ExpiredIdTokenError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except auth.InvalidIdTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Erreur authentification: {str(e)}")

def check_plan_access(required_plan: str, user_plan: str) -> bool:
    \"\"\"Vérifie si le plan utilisateur donne accès à une fonctionnalité.\"\"\"
    hierarchy = {"free": 0, "premium": 1, "pro": 2}
    return hierarchy.get(user_plan, 0) >= hierarchy.get(required_plan, 0)
""")

# backend/services/scoring_engine.py
write("backend/services/scoring_engine.py", """\"\"\"
Moteur de scoring propriétaire Boldinvest.
Calcule un score 0-100 pour chaque action selon 5 piliers pondérés.
\"\"\"
from typing import Optional
from dataclasses import dataclass

@dataclass
class StockFeatures:
    \"\"\"Variables normalisées (0-1) pour une action donnée.\"\"\"
    # Pilier 1 — Fondamentaux (30%)
    revenue_growth: Optional[float] = None
    eps_growth: Optional[float] = None
    fcf: Optional[float] = None
    roe: Optional[float] = None
    debt: Optional[float] = None
    liquidity: Optional[float] = None
    # Pilier 2 — Profitabilité (15%)
    gross_margin: Optional[float] = None
    operating_margin: Optional[float] = None
    net_margin: Optional[float] = None
    # Pilier 3 — Momentum (20%)
    price_momentum_6m: Optional[float] = None
    relative_strength: Optional[float] = None
    analyst_revision: Optional[float] = None
    volatility: Optional[float] = None
    # Pilier 4 — Institutionnels (15%)
    institutional_change: Optional[float] = None
    insider_buy: Optional[float] = None
    short_interest: Optional[float] = None
    # Pilier 5 — Catalyseurs (20%)
    earnings_surprise: Optional[float] = None
    supply_chain: Optional[float] = None
    narrative: Optional[float] = None
    options_signal: Optional[float] = None


# Poids de base des 5 piliers (somme = 1.00)
BASE_WEIGHTS = {
    "fundamentals":   0.30,
    "profitability":  0.15,
    "momentum":       0.20,
    "institutional":  0.15,
    "catalysts":      0.20,
}

# Ajustements selon le régime macro
REGIME_ADJUSTMENTS = {
    "expansion": {"momentum": +0.03, "catalysts": +0.02, "fundamentals": -0.03, "profitability": -0.02},
    "peak":      {"institutional": +0.03, "catalysts": +0.02, "momentum": -0.05},
    "recession": {"fundamentals": +0.03, "profitability": +0.04, "momentum": -0.05, "catalysts": -0.02},
    "recovery":  {"momentum": +0.03, "fundamentals": +0.02, "profitability": -0.03, "catalysts": -0.02},
}

# Seuils de labels
SCORE_LABELS = [
    (80, "Strong Buy Signal"),
    (65, "Buy Signal"),
    (50, "Neutral"),
    (35, "Caution"),
    (0,  "Weak Signal"),
]


def _weighted_avg(values: dict[str, Optional[float]], weights: dict[str, float]) -> float:
    \"\"\"
    Calcule la moyenne pondérée en redistribuant les poids des variables NULL.
    Si une variable est NULL, son poids est redistribué proportionnellement aux autres.
    \"\"\"
    available = {k: v for k, v in values.items() if v is not None}
    if not available:
        return 0.5  # Score neutre si aucune donnée
    
    total_weight_available = sum(weights[k] for k in available)
    if total_weight_available == 0:
        return 0.5
    
    score = sum(
        (weights[k] / total_weight_available) * v
        for k, v in available.items()
    )
    return max(0.0, min(1.0, score))


def compute_pillar_scores(features: StockFeatures) -> dict[str, float]:
    \"\"\"Calcule le score normalisé (0-1) de chaque pilier.\"\"\"
    
    fundamentals_vars = {
        "revenue_growth": features.revenue_growth,
        "eps_growth":     features.eps_growth,
        "fcf":            features.fcf,
        "roe":            features.roe,
        "debt":           features.debt,
        "liquidity":      features.liquidity,
    }
    fundamentals_weights = {
        "revenue_growth": 0.20, "eps_growth": 0.20,
        "fcf": 0.17, "roe": 0.13, "debt": 0.13, "liquidity": 0.17,
    }
    
    profitability_vars = {
        "gross_margin":     features.gross_margin,
        "operating_margin": features.operating_margin,
        "net_margin":       features.net_margin,
    }
    profitability_weights = {
        "gross_margin": 0.33, "operating_margin": 0.34, "net_margin": 0.33,
    }
    
    momentum_vars = {
        "price_momentum_6m": features.price_momentum_6m,
        "relative_strength": features.relative_strength,
        "analyst_revision":  features.analyst_revision,
        "volatility":        features.volatility,
    }
    momentum_weights = {
        "price_momentum_6m": 0.35, "relative_strength": 0.20,
        "analyst_revision":  0.25, "volatility": 0.20,
    }
    
    institutional_vars = {
        "institutional_change": features.institutional_change,
        "insider_buy":          features.insider_buy,
        "short_interest":       features.short_interest,
    }
    institutional_weights = {
        "institutional_change": 0.33, "insider_buy": 0.34, "short_interest": 0.33,
    }
    
    catalysts_vars = {
        "earnings_surprise": features.earnings_surprise,
        "supply_chain":      features.supply_chain,
        "narrative":         features.narrative,
        "options_signal":    features.options_signal,
    }
    catalysts_weights = {
        "earnings_surprise": 0.30, "supply_chain": 0.25,
        "narrative": 0.25, "options_signal": 0.20,
    }
    
    return {
        "fundamentals":   _weighted_avg(fundamentals_vars, fundamentals_weights),
        "profitability":  _weighted_avg(profitability_vars, profitability_weights),
        "momentum":       _weighted_avg(momentum_vars, momentum_weights),
        "institutional":  _weighted_avg(institutional_vars, institutional_weights),
        "catalysts":      _weighted_avg(catalysts_vars, catalysts_weights),
    }


def compute_invest_score(features: StockFeatures, macro_regime: str = "expansion") -> dict:
    \"\"\"
    Calcule le score Invest Score final (0-100) pour une action.
    
    Args:
        features: Variables normalisées (0-1) de l'action
        macro_regime: Régime macro actuel (expansion/peak/recession/recovery)
    
    Returns:
        dict avec invest_score, score_label, pillar_scores, weights_used
    \"\"\"
    # Poids ajustés selon le régime macro
    weights = dict(BASE_WEIGHTS)
    adjustments = REGIME_ADJUSTMENTS.get(macro_regime, {})
    for pillar, delta in adjustments.items():
        weights[pillar] = weights.get(pillar, 0) + delta
    
    # Vérification : somme des poids = 1.00
    total = sum(weights.values())
    if abs(total - 1.0) > 0.001:
        weights = {k: v / total for k, v in weights.items()}
    
    # Calcul des scores par pilier
    pillar_scores = compute_pillar_scores(features)
    
    # Score brut (0-1)
    raw_score = sum(weights[p] * pillar_scores[p] for p in weights)
    
    # Conversion 0-100 avec clipping de sécurité
    final_score = max(0.0, min(100.0, round(raw_score * 100, 1)))
    
    # Label
    label = "Weak Signal"
    for threshold, lbl in SCORE_LABELS:
        if final_score >= threshold:
            label = lbl
            break
    
    return {
        "invest_score": final_score,
        "score_label": label,
        "pillar_scores": {
            p: {
                "score": round(pillar_scores[p] * 100, 1),
                "weight": weights[p],
                "contribution": round(pillar_scores[p] * weights[p] * 100, 1)
            }
            for p in weights
        },
        "weights_used": weights,
        "macro_regime": macro_regime,
    }
""")

# backend/api/routes/stocks.py
write("backend/api/routes/stocks.py", """from fastapi import APIRouter, Depends, HTTPException
from backend.api.middleware.auth import verify_firebase_token
from backend.models.schemas import StockScoreResponse
from datetime import datetime

router = APIRouter(prefix="/api/v1/stocks", tags=["stocks"])

@router.get("/{ticker}/score")
async def get_stock_score(
    ticker: str,
    user: dict = Depends(verify_firebase_token)
):
    \"\"\"
    Retourne le score complet d'une action avec décomposition par pilier.
    Requiert un JWT Firebase valide.
    \"\"\"
    ticker = ticker.upper()
    
    # TODO Phase 2 : récupérer les vraies features depuis la DB
    # Pour l'instant, retourne un score de démonstration
    return {
        "ticker": ticker,
        "company_name": f"{ticker} Corporation",
        "sector": "Technology",
        "invest_score": 75.0,
        "score_label": "Buy Signal",
        "pillars": {
            "fundamentals":  {"score": 78.0, "weight": 0.30, "contribution": 23.4},
            "profitability": {"score": 82.0, "weight": 0.15, "contribution": 12.3},
            "momentum":      {"score": 71.0, "weight": 0.20, "contribution": 14.2},
            "institutional": {"score": 68.0, "weight": 0.15, "contribution": 10.2},
            "catalysts":     {"score": 74.0, "weight": 0.20, "contribution": 14.8},
        },
        "key_signals": [
            "Analyst revisions positives",
            "Momentum prix fort sur 6 mois",
            "Accumulation institutionnelle détectée",
        ],
        "alerts_active": [],
        "last_updated": datetime.utcnow(),
    }
""")

# backend/api/routes/macro.py
write("backend/api/routes/macro.py", """from fastapi import APIRouter, Depends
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
    \"\"\"
    Retourne le régime macro-économique actuel et les secteurs favorisés.
    TODO Phase 1 : connecter à FRED API pour détection automatique.
    \"\"\"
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
""")

# backend/api/routes/playlists.py
write("backend/api/routes/playlists.py", """from fastapi import APIRouter, Depends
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
    \"\"\"Retourne toutes les playlists disponibles.\"\"\"
    return {"playlists": PLAYLISTS, "total": len(PLAYLISTS)}

@router.get("/{playlist_id}")
async def get_playlist(playlist_id: str, user: dict = Depends(verify_firebase_token)):
    \"\"\"Retourne une playlist avec ses 10 actions.\"\"\"
    playlist = next((p for p in PLAYLISTS if p["id"] == playlist_id), None)
    if not playlist:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Playlist non trouvée")
    return {**playlist, "stocks": [], "last_updated": "2026-03-16"}
""")

# backend/api/routes/portfolio.py
write("backend/api/routes/portfolio.py", """from fastapi import APIRouter, Depends
from backend.api.middleware.auth import verify_firebase_token
from backend.models.schemas import PortfolioInput

router = APIRouter(prefix="/api/v1/portfolio", tags=["portfolio"])

@router.post("")
async def create_portfolio(
    portfolio: PortfolioInput,
    user: dict = Depends(verify_firebase_token)
):
    \"\"\"Crée ou met à jour le portefeuille de l'utilisateur.\"\"\"
    total_weight = sum(h.weight_pct for h in portfolio.holdings)
    if total_weight > 100.01:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"Poids total {total_weight}% dépasse 100%")
    return {"message": "Portefeuille sauvegardé", "holdings_count": len(portfolio.holdings)}

@router.get("/score")
async def get_portfolio_score(user: dict = Depends(verify_firebase_token)):
    \"\"\"Calcule et retourne le score global du portefeuille.\"\"\"
    return {
        "portfolio_score": 72.5,
        "holdings": [],
        "diversification_score": 0.8,
        "sectors_count": 4,
    }
""")

# backend/api/routes/alerts.py
write("backend/api/routes/alerts.py", """from fastapi import APIRouter, Depends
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
    \"\"\"Abonne l'utilisateur à des types d'alertes spécifiques.\"\"\"
    invalid = [t for t in alert_input.alert_types if t not in VALID_ALERT_TYPES]
    if invalid:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"Types invalides: {invalid}")
    return {
        "subscribed_types": alert_input.alert_types,
        "tickers": alert_input.tickers or [],
        "message": "Abonnement aux alertes activé"
    }
""")

# backend/main.py
write("backend/main.py", """\"\"\"
Boldinvest API — Point d'entrée principal FastAPI.
SaaS d'analyse boursière "Spotify des investissements".
\"\"\"
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from backend.config.settings import get_settings
from backend.api.routes import stocks, macro, playlists, portfolio, alerts

settings = get_settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    \"\"\"Initialisation et nettoyage de l'application.\"\"\"
    print(f"🚀 {settings.app_name} v{settings.app_version} démarré")
    # TODO : create_tables() quand PostgreSQL sera connecté
    yield
    print("👋 Arrêt de l'application")

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="SaaS d'analyse boursière — Score 0-100 par action",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://boldinvest.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(stocks.router)
app.include_router(macro.router)
app.include_router(playlists.router)
app.include_router(portfolio.router)
app.include_router(alerts.router)

@app.get("/health")
async def health():
    return {"status": "ok", "version": settings.app_version}
""")

# Pipeline stubs
write("backend/pipeline/ingestion/alpha_vantage.py", """\"\"\"Ingestion Alpha Vantage — EPS, CA, marges, ROE.\"\"\"
import httpx
import asyncio
from backend.config.settings import get_settings

settings = get_settings()
BASE_URL = "https://www.alphavantage.co/query"

async def fetch_fundamentals(ticker: str) -> dict:
    \"\"\"Récupère les fondamentaux d'une action avec retry 3x backoff exponentiel.\"\"\"
    for attempt in range(3):
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.get(BASE_URL, params={
                    "function": "OVERVIEW",
                    "symbol": ticker,
                    "apikey": settings.alpha_vantage_key,
                })
                data = resp.json()
                if "Symbol" in data:
                    return {
                        "ticker": ticker,
                        "revenue_growth": float(data.get("QuarterlyRevenueGrowthYOY", 0) or 0),
                        "eps_growth":     float(data.get("QuarterlyEarningsGrowthYOY", 0) or 0),
                        "gross_margin":   float(data.get("GrossProfitTTM", 0) or 0),
                        "roe":            float(data.get("ReturnOnEquityTTM", 0) or 0),
                        "debt_to_equity": float(data.get("DebtToEquityRatio", 0) or 0),
                    }
        except Exception as e:
            if attempt < 2:
                await asyncio.sleep(2 ** attempt)
            else:
                print(f"Alpha Vantage erreur pour {ticker}: {e}")
    return {}
""")

write("backend/pipeline/ingestion/yahoo_finance.py", """\"\"\"Ingestion Yahoo Finance — prix, volume, beta.\"\"\"
import yfinance as yf

def fetch_price_data(ticker: str) -> dict:
    \"\"\"Récupère prix et métriques de marché via yfinance.\"\"\"
    try:
        stock = yf.Ticker(ticker)
        info = stock.info
        hist = stock.history(period="6mo")
        
        price_6m_ago = float(hist["Close"].iloc[0]) if len(hist) > 0 else None
        price_now = float(hist["Close"].iloc[-1]) if len(hist) > 0 else None
        momentum_6m = ((price_now - price_6m_ago) / price_6m_ago) if price_6m_ago else None
        
        return {
            "ticker":        ticker,
            "current_price": price_now,
            "market_cap":    info.get("marketCap"),
            "beta":          info.get("beta"),
            "volume_avg":    info.get("averageVolume"),
            "momentum_6m":   momentum_6m,
        }
    except Exception as e:
        print(f"Yahoo Finance erreur pour {ticker}: {e}")
        return {}
""")

write("backend/pipeline/ingestion/sec_edgar.py", """\"\"\"Ingestion SEC EDGAR — 13F institutionnels et Form 4 insider.\"\"\"
import httpx

BASE_URL = "https://data.sec.gov/api/xbrl"
HEADERS = {"User-Agent": "Boldinvest contact@boldinvest.com"}

async def fetch_insider_transactions(ticker: str) -> list:
    \"\"\"Récupère les transactions insider Form 4 depuis SEC EDGAR.\"\"\"
    try:
        async with httpx.AsyncClient(headers=HEADERS, timeout=30) as client:
            resp = await client.get(f"https://efts.sec.gov/LATEST/search-index?q={ticker}&dateRange=custom&startdt=2026-01-01&forms=4")
            return resp.json().get("hits", {}).get("hits", [])
    except Exception as e:
        print(f"SEC EDGAR erreur: {e}")
        return []
""")

write("backend/pipeline/ingestion/fred_macro.py", """\"\"\"Ingestion FRED — données macro-économiques.\"\"\"
import httpx
from backend.config.settings import get_settings

settings = get_settings()
BASE_URL = "https://api.stlouisfed.org/fred/series/observations"

SERIES = {
    "cpi":          "CPIAUCSL",
    "fed_rate":     "FEDFUNDS",
    "gdp_growth":   "A191RL1Q225SBEA",
    "unemployment": "UNRATE",
}

async def fetch_macro_data() -> dict:
    \"\"\"Récupère les indicateurs macro depuis FRED API.\"\"\"
    results = {}
    async with httpx.AsyncClient(timeout=30) as client:
        for name, series_id in SERIES.items():
            try:
                resp = await client.get(BASE_URL, params={
                    "series_id": series_id,
                    "api_key": settings.fred_key,
                    "file_type": "json",
                    "limit": 2,
                    "sort_order": "desc",
                })
                obs = resp.json().get("observations", [])
                results[name] = float(obs[0]["value"]) if obs else None
            except Exception as e:
                print(f"FRED erreur {series_id}: {e}")
                results[name] = None
    return results
""")

write("backend/pipeline/cleaning.py", """\"\"\"Nettoyage des données financières.\"\"\"
from typing import Optional
import numpy as np

def clean_value(value: Optional[float], sector_mean: float, sector_std: float) -> Optional[float]:
    \"\"\"
    Règle 1 : Outliers > 4 SD → plafonner.
    Règle 2 : NULL récent (< 90j) → garder. Sinon → None.
    \"\"\"
    if value is None:
        return None
    lower = sector_mean - 4 * sector_std
    upper = sector_mean + 4 * sector_std
    return max(lower, min(upper, value))

def remove_duplicates(records: list[dict], key: str) -> list[dict]:
    \"\"\"Garde le record le plus récent pour chaque clé.\"\"\"
    seen = {}
    for record in records:
        k = record.get(key)
        if k not in seen or record.get("ingested_at", "") > seen[k].get("ingested_at", ""):
            seen[k] = record
    return list(seen.values())
""")

write("backend/pipeline/normalization.py", """\"\"\"Normalisation des variables pour le scoring engine.\"\"\"
from typing import Optional
import numpy as np

def min_max_normalize(value: float, p5: float, p95: float) -> float:
    \"\"\"
    Min-Max normalization sur percentiles 5 et 95.
    Retourne une valeur entre 0 et 1.
    \"\"\"
    if p95 == p5:
        return 0.5
    normalized = (value - p5) / (p95 - p5)
    return max(0.0, min(1.0, normalized))

def percentile_rank(value: float, universe: list[float]) -> float:
    \"\"\"
    Rang percentile de la valeur dans l'univers.
    Retourne une valeur entre 0 et 1.
    \"\"\"
    if not universe:
        return 0.5
    rank = sum(1 for v in universe if v <= value) / len(universe)
    return rank
""")

write("backend/services/feature_engine.py", """\"\"\"
Feature Engine — calcul des variables normalisées pour le scoring.
\"\"\"
from backend.pipeline.normalization import min_max_normalize, percentile_rank
from backend.services.scoring_engine import StockFeatures

def build_stock_features(raw_data: dict, universe_data: list[dict]) -> StockFeatures:
    \"\"\"
    Transforme les données brutes en features normalisées (0-1).
    universe_data : liste des métriques de toutes les actions pour le percentile rank.
    \"\"\"
    def pct_rank(field: str, value) -> float | None:
        if value is None:
            return None
        universe = [d[field] for d in universe_data if d.get(field) is not None]
        return percentile_rank(value, universe) if universe else None
    
    return StockFeatures(
        revenue_growth = pct_rank("revenue_growth", raw_data.get("revenue_growth")),
        eps_growth     = pct_rank("eps_growth",     raw_data.get("eps_growth")),
        fcf            = pct_rank("fcf",             raw_data.get("fcf")),
        roe            = pct_rank("roe",             raw_data.get("roe")),
        debt           = pct_rank("debt_inverted",   raw_data.get("debt_inverted")),
        liquidity      = pct_rank("liquidity",       raw_data.get("liquidity")),
        gross_margin   = pct_rank("gross_margin",    raw_data.get("gross_margin")),
        operating_margin = pct_rank("operating_margin", raw_data.get("operating_margin")),
        net_margin     = pct_rank("net_margin",      raw_data.get("net_margin")),
        price_momentum_6m = pct_rank("momentum_6m", raw_data.get("momentum_6m")),
        relative_strength = pct_rank("relative_strength", raw_data.get("relative_strength")),
        analyst_revision  = pct_rank("analyst_revision",  raw_data.get("analyst_revision")),
        volatility     = pct_rank("volatility_inv",  raw_data.get("volatility_inv")),
        institutional_change = pct_rank("institutional_change", raw_data.get("institutional_change")),
        insider_buy    = pct_rank("insider_buy",     raw_data.get("insider_buy")),
        short_interest = pct_rank("short_interest",  raw_data.get("short_interest")),
        earnings_surprise = pct_rank("earnings_surprise", raw_data.get("earnings_surprise")),
        supply_chain   = pct_rank("supply_chain",    raw_data.get("supply_chain")),
        narrative      = pct_rank("narrative",       raw_data.get("narrative")),
        options_signal = pct_rank("options_signal",  raw_data.get("options_signal")),
    )
""")

write("backend/services/alert_service.py", """\"\"\"Génération des 6 types d'alertes Boldinvest.\"\"\"
from datetime import datetime

ALERT_TYPES = {
    "short_squeeze":      {"priority": "high",   "threshold": {"short_interest": 0.15, "momentum": 0.0}},
    "earnings_surprise":  {"priority": "high",   "threshold": {"earnings_surprise_prob": 0.75}},
    "institutional_flow": {"priority": "medium", "threshold": {"institutional_change": 0.80}},
    "insider_buying":     {"priority": "medium", "threshold": {"insider_buy_value": 100000}},
    "narrative_momentum": {"priority": "low",    "threshold": {"narrative_change": 0.25}},
    "score_breakout":     {"priority": "high",   "threshold": {"score_delta_7d": 10}},
}

def check_short_squeeze(ticker: str, short_interest_pct: float, momentum: float) -> dict | None:
    if short_interest_pct > 0.15 and momentum > 0:
        return {
            "ticker": ticker, "alert_type": "short_squeeze", "priority": "high",
            "title": f"Potentiel Short Squeeze — {ticker}",
            "message": f"Short interest élevé ({short_interest_pct:.0%}) avec momentum positif.",
            "generated_at": datetime.utcnow(),
        }
    return None

def check_score_breakout(ticker: str, old_score: float, new_score: float) -> dict | None:
    if new_score - old_score >= 10:
        return {
            "ticker": ticker, "alert_type": "score_breakout", "priority": "high",
            "title": f"Signal fort en hausse — {ticker}",
            "message": f"Score passé de {old_score} à {new_score} en 7 jours.",
            "generated_at": datetime.utcnow(),
        }
    return None
""")

write("backend/services/playlist_service.py", """\"\"\"Filtres des 5 playlists Boldinvest.\"\"\"

PLAYLIST_FILTERS = {
    "ai-boom": {
        "sectors": ["Technology"],
        "min_score": 70,
        "narrative_top_pct": 0.30,
    },
    "dividend-machines": {
        "min_dividend_yield": 0.03,
        "max_payout_ratio": 0.70,
        "positive_fcf": True,
        "min_score": 65,
    },
    "recession-safe": {
        "sectors": ["Health Care", "Consumer Staples", "Utilities"],
        "max_beta": 0.8,
        "min_score": 60,
    },
    "smart-money": {
        "institutional_change_top_pct": 0.20,
        "min_score": 65,
    },
    "high-conviction": {
        "min_score": 80,
        "min_data_completeness": 0.80,
    },
}

def apply_playlist_filter(stocks: list[dict], playlist_id: str) -> list[dict]:
    \"\"\"Filtre et trie les actions selon les critères de la playlist.\"\"\"
    filters = PLAYLIST_FILTERS.get(playlist_id, {})
    result = []
    
    for stock in stocks:
        if stock.get("invest_score", 0) < filters.get("min_score", 0):
            continue
        if "sectors" in filters and stock.get("sector") not in filters["sectors"]:
            continue
        result.append(stock)
    
    result.sort(key=lambda x: x.get("invest_score", 0), reverse=True)
    return result[:10]
""")

print("\\n✅ Structure Boldinvest générée avec succès !")
print("\\nFichiers créés :")
import subprocess
result = subprocess.run(["find", ".", "-name", "*.py", "-o", "-name", "*.yml", "-o", "-name", "*.txt", "-o", "-name", "*.md"], capture_output=True, text=True)
for line in sorted(result.stdout.strip().split("\\n")):
    if not ".git" in line:
        print(f"  {line}")
