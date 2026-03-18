
'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import MacroBadge from '@/components/MacroBadge';
import StockCard from '@/components/StockCard';
import PlaylistCard from '@/components/PlaylistCard';

const TOP_TICKERS = ['NVDA','MSFT','AAPL','AMD','ASML','GOOGL','META','JPM','V','LLY'];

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
        const results: any[] = [];
        for (let i = 0; i < TOP_TICKERS.length; i += 3) {
          const batch = TOP_TICKERS.slice(i, i+3);
          const res = await Promise.allSettled(batch.map(t => api.getStockScore(t)));
          res.forEach(r => { if (r.status==='fulfilled') results.push(r.value); });
          setScores([...results]);
          if (i+3 < TOP_TICKERS.length) await new Promise(r => setTimeout(r, 600));
        }
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  const sorted = [...scores].sort((a,b) => b.invest_score - a.invest_score);

  return (
    <main style={{ minHeight:'100vh', background:'#0a0a0f', color:'#f0f0ff', padding:'32px 24px', maxWidth:900, margin:'0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom:40 }}>
        <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:36, fontWeight:700, color:'#f0f0ff', marginBottom:4 }}>Boldinvest</h1>
        <p style={{ fontSize:14, color:'#8888aa' }}>Le Spotify des investissements · Données temps réel</p>
      </div>

      {/* Macro */}
      {macro && (
        <section style={{ marginBottom:40 }}>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, color:'#55556a', textTransform:'uppercase', letterSpacing:2, marginBottom:12 }}>Régime macro actuel</h2>
          <MacroBadge regime={macro.regime} confidence={macro.confidence} favored={macro.favored_sectors} />
        </section>
      )}

      {/* Top opportunités */}
      <section style={{ marginBottom:40 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:16 }}>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, color:'#55556a', textTransform:'uppercase', letterSpacing:2 }}>Top opportunités</h2>
          <span style={{ fontSize:12, color:'#55556a' }}>{sorted.length} actions analysées · triées par score</span>
        </div>
        {loading && sorted.length===0 ? (
          <div style={{ color:'#55556a', fontSize:14, padding:'40px 0', textAlign:'center' }}>Chargement des scores en cours...</div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {sorted.map(s => <StockCard key={s.ticker} {...s} />)}
          </div>
        )}
      </section>

      {/* Playlists */}
      <section>
        <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, color:'#55556a', textTransform:'uppercase', letterSpacing:2, marginBottom:16 }}>Playlists</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:12 }}>
          {playlists.map((p:any) => <PlaylistCard key={p.id} {...p} />)}
        </div>
      </section>
    </main>
  );
}
