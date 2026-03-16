from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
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
    """Dépendance FastAPI pour obtenir une session DB."""
    async with AsyncSessionLocal() as session:
        yield session

async def create_tables():
    """Crée toutes les tables si elles n'existent pas."""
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
