"""
Boldinvest API — Point d'entrée principal FastAPI.
SaaS d'analyse boursière "Spotify des investissements".
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from backend.config.settings import get_settings
from backend.api.routes import stocks, macro, playlists, portfolio, alerts

settings = get_settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialisation et nettoyage de l'application."""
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
