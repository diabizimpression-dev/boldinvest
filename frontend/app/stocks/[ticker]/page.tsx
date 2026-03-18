"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import InvestScore from "@/components/InvestScore";

export default function StockDetail() {
  const params = useParams();
  const ticker = (params?.ticker as string || "").toUpperCase();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ticker) return;
    api.getStockScore(ticker)
      .then(setData)
      .catch(() => setError("Données indisponibles pour " + ticker))
      .finally(() => setLoading(false));
  }, [ticker]);

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-white animate-pulse text-xl">Analyse {ticker}...</div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-red-400 text-lg">{error}</div>
    </div>
  );

  const PILLAR_LABELS: Record<string, string> = {
    fundamentals:  "Fondamentaux",
    profitability: "Profitabilité",
    momentum:      "Momentum",
    institutional: "Institutionnels",
    catalysts:     "Catalyseurs",
  };

  const ALERT_COLORS: Record<string, string> = {
    high:   "border-red-500 bg-red-950 text-red-300",
    medium: "border-yellow-500 bg-yellow-950 text-yellow-300",
    low:    "border-blue-500 bg-blue-950 text-blue-300",
  };

  return (
    <main className="min-h-screen bg-black text-white p-6 max-w-3xl mx-auto">
      <a href="/dashboard" className="text-gray-500 text-sm hover:text-white mb-6 block">← Dashboard</a>

      <div className="flex items-center gap-6 mb-8">
        <InvestScore score={data.invest_score} label={data.score_label} size="lg" />
        <div>
          <h1 className="text-4xl font-bold">{data.ticker}</h1>
          <p className="text-gray-400">{data.company_name}</p>
          <p className="text-sm text-gray-500 mt-1">{data.sector}</p>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-300 mb-3">Signaux clés</h2>
        <div className="flex flex-wrap gap-2">
          {(data.key_signals || []).map((s: string, i: number) => (
            <span key={i} className="bg-gray-800 text-gray-200 px-3 py-1.5 rounded-full text-sm">{s}</span>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-300 mb-3">Décomposition du score</h2>
        <div className="flex flex-col gap-3">
          {Object.entries(data.pillars || {}).map(([key, p]: [string, any]) => (
            <div key={key} className="bg-gray-900 rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-300">{PILLAR_LABELS[key] || key}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">poids {Math.round(p.weight * 100)}%</span>
                  <span className="text-lg font-bold text-white">{p.score}</span>
                </div>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${p.score >= 70 ? "bg-green-500" : p.score >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                  style={{ width: `${p.score}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 mt-1">Contribution : {p.contribution}%</div>
            </div>
          ))}
        </div>
      </section>

      {data.alerts && data.alerts.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-gray-300 mb-3">Alertes actives</h2>
          <div className="flex flex-col gap-3">
            {data.alerts.map((a: any, i: number) => (
              <div key={i} className={`border rounded-xl p-4 ${ALERT_COLORS[a.priority] || ALERT_COLORS.low}`}>
                <div className="font-semibold text-sm mb-1">{a.title}</div>
                <div className="text-xs opacity-80">{a.message}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-300 mb-3">
          Transactions insider — SEC EDGAR
          <span className="ml-2 text-xs text-gray-500 font-normal">90 derniers jours</span>
        </h2>
        {data.insider_data && data.insider_data.length > 0 ? (
          <div className="flex flex-col gap-2">
            {data.insider_data.map((t: any, i: number) => (
              <div key={i} className="bg-gray-900 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <div className="text-sm text-white">{t.filer}</div>
                  <div className="text-xs text-gray-500">{t.form} · {t.filed_at}</div>
                </div>
                <a href={t.url} target="_blank" rel="noopener noreferrer"
                   className="text-xs text-blue-400 hover:text-blue-300">SEC →</a>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-sm bg-gray-900 rounded-xl p-4">
            Aucune transaction Form 4 trouvée
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-300 mb-3">Short interest</h2>
        <div className="bg-gray-900 rounded-xl p-4 grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-gray-500">Shares short</div>
            <div className="text-lg font-bold text-white">{data.short_interest?.short_interest_shares || "N/A"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">% du float</div>
            <div className="text-lg font-bold text-white">{data.short_interest?.short_interest_pct || "N/A"}</div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-300 mb-3">Données Alpha Vantage</h2>
        <div className="bg-gray-900 rounded-xl p-4 grid grid-cols-2 gap-4">
          {Object.entries(data.raw_av_data || {}).filter(([k]) => k !== "ticker").map(([k, v]: [string, any]) => (
            <div key={k}>
              <div className="text-xs text-gray-500">{k}</div>
              <div className="text-sm font-semibold text-white">
                {typeof v === "number" ? (v > 1000 ? v.toLocaleString() : v.toFixed(3)) : String(v)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
