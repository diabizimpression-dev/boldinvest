"""
Feature Engine — calcul des variables normalisées pour le scoring.
"""
from backend.pipeline.normalization import min_max_normalize, percentile_rank
from backend.services.scoring_engine import StockFeatures

def build_stock_features(raw_data: dict, universe_data: list[dict]) -> StockFeatures:
    """
    Transforme les données brutes en features normalisées (0-1).
    universe_data : liste des métriques de toutes les actions pour le percentile rank.
    """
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
