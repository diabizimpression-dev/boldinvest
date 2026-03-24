'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import MacroBadge from '@/components/MacroBadge';
import StockCard from '@/components/StockCard';
import PlaylistCard from '@/components/PlaylistCard';
import HeroBanner from '@/components/HeroBanner';
import ToastSystem, { showToast } from '@/components/ToastSystem';
import Loader from '@/components/Loader';
const TICKERS = ['NVDA','LLY','AMD','AVGO','MSFT','AAPL','GOOGL','META','ASML','JPM'];
export default function Dashboard() {
  const [macro,setMacro]         = useState<any>(null);
  const [scores,setScores]       = useState<any[]>([]);
  const [playlists,setPlaylists] = useState<any[]>([]);
  const [loading,setLoading]     = useState(true);
  const [shown,setShown]         = useState(false);
  useEffect(() => {
    async function load() {
      try {
        const [m,p] = await Promise.all([api.getMacroRegime(), api.getPlaylists()]);
        setMacro(m); setPlaylists(p.playlists);
        const results: any[] = [];
        for (let i=0; i<TICKERS.length; i+=3) {
          const res = await Promise.allSettled(TICKERS.slice(i,i+3).map(t => api.getStockScore(t)));
          res.forEach(r => { if (r.status==='fulfilled') results.push(r.value); });
          setScores([...results].sort((a,b) => b.invest_score-a.invest_score));
          if (i+3<TICKERS.length) await new Promise(r => setTimeout(r,600));
        }
      } catch(e){ console.error(e); } finally { setLoading(false); }
    }
    load();
  }, []);
  useEffect(() => {
    if (!shown && scores.length > 0) {
      const nvda = scores.find(s => s.ticker==='NVDA');
      if (nvda?.alerts?.length > 0) {
        setTimeout(() => {
          nvda.alerts.slice(0,2).forEach((a:any,i:number) => setTimeout(() => showToast(a), i*1200));
          setShown(true);
        }, 1800);
      }
    }
  }, [scores, shown]);
  const S: any = {
    page:  { minHeight:'100vh', background:'#0a0a0f', color:'#f0f0ff', padding:'40px 24px', maxWidth:900, margin:'0 auto', fontFamily:"'Inter',sans-serif" },
    label: { fontSize:11, fontWeight:600, color:'#55556a', textTransform:'uppercase', letterSpacing:2, marginBottom:14 },
    sec:   { marginBottom:52 },
    badge: { display:'inline-block', background:'#16161f', color:'#55556a', fontSize:11, padding:'3px 10px', borderRadius:20, border:'1px solid #2a2a3e' },
  };
  return (
    <main style={S.page}>
      <ToastSystem />
      <HeroBanner />
      {macro && <section style={S.sec}><div style={S.label}>Régime macro actuel</div>
        <MacroBadge regime={macro.regime} confidence={macro.confidence} favored={macro.favored_sectors} macroData={macro.macro_data} /></section>}
      <section style={S.sec}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <div style={S.label}>Top opportunités</div>
          <span style={S.badge}>{scores.length} / {TICKERS.length}</span>
        </div>
        {loading && scores.length===0 ? <Loader text="Calcul des scores en cours..." /> :
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {scores.map((s,i) => <StockCard key={s.ticker} {...s} index={i} />)}
          </div>}
      </section>
      <section style={S.sec}>
        <div style={S.label}>Playlists</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(175px,1fr))', gap:12 }}>
          {playlists.map((p:any) => <PlaylistCard key={p.id} {...p} />)}
        </div>
      </section>
    </main>
  );
}
