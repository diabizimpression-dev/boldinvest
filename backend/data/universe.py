
STOCK_UNIVERSE = [
    # Technology
    {"ticker": "NVDA",  "name": "NVIDIA Corporation",       "sector": "Technology",            "industry": "Semiconductors"},
    {"ticker": "MSFT",  "name": "Microsoft Corporation",     "sector": "Technology",            "industry": "Software"},
    {"ticker": "AAPL",  "name": "Apple Inc.",                "sector": "Technology",            "industry": "Consumer Electronics"},
    {"ticker": "AMD",   "name": "Advanced Micro Devices",    "sector": "Technology",            "industry": "Semiconductors"},
    {"ticker": "ASML",  "name": "ASML Holding",              "sector": "Technology",            "industry": "Semiconductors"},
    {"ticker": "TSM",   "name": "Taiwan Semiconductor",      "sector": "Technology",            "industry": "Semiconductors"},
    {"ticker": "AVGO",  "name": "Broadcom Inc.",             "sector": "Technology",            "industry": "Semiconductors"},
    {"ticker": "QCOM",  "name": "Qualcomm Inc.",             "sector": "Technology",            "industry": "Semiconductors"},
    # AI / Cloud
    {"ticker": "GOOGL", "name": "Alphabet Inc.",             "sector": "Technology",            "industry": "Internet"},
    {"ticker": "META",  "name": "Meta Platforms",            "sector": "Technology",            "industry": "Social Media"},
    {"ticker": "AMZN",  "name": "Amazon.com Inc.",           "sector": "Consumer Discretionary","industry": "E-Commerce"},
    {"ticker": "CRM",   "name": "Salesforce Inc.",           "sector": "Technology",            "industry": "Software"},
    {"ticker": "NOW",   "name": "ServiceNow Inc.",           "sector": "Technology",            "industry": "Software"},
    # Financials
    {"ticker": "JPM",   "name": "JPMorgan Chase",            "sector": "Financials",            "industry": "Banking"},
    {"ticker": "V",     "name": "Visa Inc.",                 "sector": "Financials",            "industry": "Payments"},
    {"ticker": "MA",    "name": "Mastercard Inc.",           "sector": "Financials",            "industry": "Payments"},
    {"ticker": "BAC",   "name": "Bank of America",          "sector": "Financials",            "industry": "Banking"},
    # Healthcare
    {"ticker": "JNJ",   "name": "Johnson & Johnson",         "sector": "Health Care",           "industry": "Pharma"},
    {"ticker": "UNH",   "name": "UnitedHealth Group",        "sector": "Health Care",           "industry": "Insurance"},
    {"ticker": "LLY",   "name": "Eli Lilly",                 "sector": "Health Care",           "industry": "Pharma"},
    {"ticker": "ABBV",  "name": "AbbVie Inc.",               "sector": "Health Care",           "industry": "Pharma"},
    # Consumer Staples (Recession Safe)
    {"ticker": "PG",    "name": "Procter & Gamble",          "sector": "Consumer Staples",      "industry": "Household"},
    {"ticker": "KO",    "name": "Coca-Cola Company",         "sector": "Consumer Staples",      "industry": "Beverages"},
    {"ticker": "PEP",   "name": "PepsiCo Inc.",              "sector": "Consumer Staples",      "industry": "Beverages"},
    {"ticker": "WMT",   "name": "Walmart Inc.",              "sector": "Consumer Staples",      "industry": "Retail"},
    # Dividend machines
    {"ticker": "MSCI",  "name": "MSCI Inc.",                 "sector": "Financials",            "industry": "Financial Data"},
    {"ticker": "BRK-B", "name": "Berkshire Hathaway",        "sector": "Financials",            "industry": "Conglomerate"},
    {"ticker": "COST",  "name": "Costco Wholesale",          "sector": "Consumer Staples",      "industry": "Retail"},
    # Energy / Materials
    {"ticker": "XOM",   "name": "Exxon Mobil",               "sector": "Energy",                "industry": "Oil & Gas"},
    {"ticker": "CVX",   "name": "Chevron Corporation",       "sector": "Energy",                "industry": "Oil & Gas"},
]

# Mapping playlists -> filtres secteurs
PLAYLIST_SECTORS = {
    "ai-boom":           ["Technology"],
    "dividend-machines": ["Financials", "Consumer Staples"],
    "recession-safe":    ["Health Care", "Consumer Staples"],
    "smart-money":       ["Technology", "Financials"],
    "high-conviction":   [],  # top scores tous secteurs
}
