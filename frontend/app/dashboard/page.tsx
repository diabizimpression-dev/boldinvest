"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import MacroBadge from "@/components/MacroBadge";
import StockCard from "@/components/StockCard";
import PlaylistCard from "@/components/PlaylistCard";

const TOP_TICKERS = ["NVDA", "MSFT", "AAPL", "AMD", "ASML", "GOOGL", "META", "JPM", "V", "LLY"];

export default function Dashboard() {
  const [macro, setMacro]       = useState<any>(null);
  const [scores, setScores]     = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [m, p] = await Promise.all([api.getMacroRegime(), api.getPlaylists()]);
        setMacro(m);
        setPlaylists(p.playlists);

        // Charger les scores par batch de 3 pour éviter rate limit
        const results: any[] = [];
        for (let i = 0; i < TOP_TICKERS.length; i += 3) {
          const batch = TOP_TICKERS.slice(i, i + 3);
          const batchResults = await Promise.allSettled(batch.map(t => api.getStockScore(t)));
          batchResults.forEach(r => {
            if (r.status === "fulfilled") results.push(r.value);
          });
          if (i + 3 < TOP_TICKERS.length) await new Promise(r => setTimeout(r, 500));
        }
        setScores(results);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const sorted = [...scores].sort((a, b) => b.invest_score - a.invest_score);

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-white text-xl animate-pulse">Chargement Boldinvest...</div>
    </div>
  );

  return (
    <main className="min-h-screen bg-black text-white p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Boldinvest</h1>
        <p className="text-gray-400">Le Spotify des investissements</p>
      </div>

      {macro && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3 text-gray-300">Régime macro actuel</h2>
          <MacroBadge regime={macro.regime} confidence={macro.confidence} favored={macro.favored_sectors} />
        </section>
      )}

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-1 text-gray-300">Top opportunités</h2>
        <p className="text-xs text-gray-500 mb-4">{sorted.length} actions analysées · triées par score</p>
        <div className="flex flex-col gap-4">
          {sorted.map(s => <StockCard key={s.ticker} {...s} />)}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3 text-gray-300">Playlists</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {playlists.map((p: any) => <PlaylistCard key={p.id} {...p} />)}
        </div>
      </section>
    </main>
  );
}
