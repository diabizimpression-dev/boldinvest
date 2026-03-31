# Boldinvest — Instructions pour Claude Code

## Contexte produit
SaaS d'analyse boursière "machine à décision financière".
Flow : Homepage → Dashboard → Signal → Paywall modal → Checkout.
Ce n'est PAS un dashboard classique. C'est un moteur de conversion.

## Stack technique
- Backend : Python 3.11 / FastAPI / PostgreSQL 15 / Redis 7 / Docker
- Frontend : Next.js 14 / React / styles inline (pas Tailwind)
- Auth : Firebase JWT (bypass dev : `Bearer dev`)
- API data : Alpha Vantage + FRED + SEC EDGAR
- Ports : Backend 8001, Frontend 3000, Postgres 5432, Redis 6379

## Structure des dossiers
```
boldinvest/
├── backend/
│   ├── main.py                    # FastAPI entry point
│   ├── api/routes/                # stocks.py, macro.py, playlists.py
│   ├── services/scoring_engine.py # Score 0-100, 5 piliers
│   ├── pipeline/ingestion/        # alpha_vantage.py, fred_macro.py
│   └── data/universe.py           # 30 tickers US
└── frontend/
    ├── app/
    │   ├── page.tsx               # Homepage (pas de sidebar)
    │   ├── dashboard/page.tsx     # Cockpit décision
    │   ├── stocks/[ticker]/page.tsx
    │   ├── playlists/             # index + [id]
    │   ├── alertes/page.tsx
    │   ├── pricing/page.tsx
    │   └── onboarding/page.tsx
    ├── components/
    │   ├── Sidebar.tsx
    │   ├── PersistentCountdown.tsx
    │   └── LiveCounterSignal.tsx
    └── lib/api.ts                 # http://127.0.0.1:8001
```

## Design system — RÈGLES STRICTES
- Background : #050508, Cards : #080810, Borders : #1A1A2E
- Styles inline uniquement (pas de Tailwind, pas de CSS modules)
- Fonts : Syne (titres), DM Sans (body), DM Mono (monospace)
- Score colors : vert #00D26A (≥80), bleu #4F8EF7 (≥65), amber #F59E0B (≥50), rouge #EF4444 (<50)
- UN seul CTA dominant par écran
- Aucune sidebar sur homepage, onboarding, pricing

## Règles de code
- Toujours écrire les fichiers Next.js avec `cat >` (jamais heredoc Python avec f-strings)
- Layouts séparés pour chaque section app/ (avec ou sans Sidebar)
- Pas de dépendances NPM supplémentaires sans demande explicite
- Backend : toujours tester avec `curl -H "Authorization: Bearer dev" http://127.0.0.1:8001/...`

## Commandes utiles
```bash
# Démarrer tout
cd ~/boldinvest && sudo docker compose up -d
uvicorn backend.main:app --reload --port 8001 &
cd frontend && npm run dev

# Test API
curl -H "Authorization: Bearer dev" http://127.0.0.1:8001/api/v1/stocks/NVDA/score

# Reset frontend
pkill -f "next dev"; cd ~/boldinvest/frontend && rm -rf .next && npm run dev

# Git save
cd ~/boldinvest && git add -A && git commit -m "message"
```

## Ce qui est fait ✅
- Homepage avec ticker tape, floating cards, proof section
- Dashboard : top opportunity dominant + secondaires + alertes + playlists
- Page /stocks/[ticker] avec paywall modal + countdown + social proof
- Page /playlists + /playlists/[id]
- Page /alertes groupées par priorité
- Page /pricing avec toggle mensuel/annuel + FAQ
- Page /onboarding tunnel 4 étapes
- Backend scoring 5 piliers, fallback data NVDA/MSFT/AAPL/AMD/ASML + LLY/AVGO/GOOGL/META/JPM

## Prochaines priorités
1. Firebase Auth réelle (remplacer Bearer dev)
2. Stripe checkout (connecter au paywall modal)
3. Déploiement Vercel (frontend) + Railway (backend)
