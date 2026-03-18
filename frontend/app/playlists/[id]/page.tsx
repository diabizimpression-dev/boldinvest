"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import StockCard from "@/components/StockCard";

export default function PlaylistDetail() {
  const params = useParams();
  const id = params?.id as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`http://127.0.0.1:8001/api/v1/playlists/${id}`, {
      headers: { Authorization: "Bearer dev" }
    })
      .then(r => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-white animate-pulse text-xl">Calcul des scores en cours...</div>
    </div>
  );

  return (
    <main className="min-h-screen bg-black text-white p-6 max-w-3xl mx-auto">
      <a href="/dashboard" className="text-gray-500 text-sm hover:text-white mb-6 block">← Dashboard</a>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{data?.name}</h1>
        <p className="text-gray-400 mt-1">{data?.theme}</p>
        <div className="flex gap-4 mt-3">
          <span className="text-sm bg-gray-800 px-3 py-1 rounded-full text-gray-300">
            {data?.count} actions
          </span>
          <span className="text-sm bg-gray-800 px-3 py-1 rounded-full text-gray-300">
            Score moyen : {data?.avg_score}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        {(data?.stocks || []).map((s: any) => (
          <StockCard key={s.ticker} {...s} />
        ))}
      </div>
    </main>
  );
}
