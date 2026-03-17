"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import MacroBadge from "@/components/MacroBadge";
import StockCard from "@/components/StockCard";
import PlaylistCard from "@/components/PlaylistCard";

const TOP_TICKERS = ["NVDA", "MSFT", "ASML"];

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

        const results = await Promise.allSettled(TOP_TICKERS.map(t => api.getStockScore(t)));
        setScores(results.filter(r => r.status === 'fulfilled').map((r: any) => r.value));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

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
        <h2 className="text-lg font-semibold mb-3 text-gray-300">Top opportunités</h2>
        <div className="flex flex-col gap-4">
          {scores.map(s => <StockCard key={s.ticker} {...s} />)}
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
