# Boldinvest — Contexte projet IA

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
