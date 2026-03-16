"""Filtres des 5 playlists Boldinvest."""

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
    """Filtre et trie les actions selon les critères de la playlist."""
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
