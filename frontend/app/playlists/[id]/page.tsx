
'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import StockCard from '@/components/StockCard';

export default function PlaylistDetail() {
  const params = useParams();
  const id = params?.id as string;
  const [data, setData]     = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`http://127.0.0.1:8001/api/v1/playlists/${id}`, {
      headers: { Authorization: 'Bearer dev' }
    }).then(r=>r.json()).then(setData).finally(()=>setLoading(false));
  }, [id]);

  const GRADIENTS: Record<string,string> = {
    'ai-boom':           'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    'dividend-machines': 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
    'recession-safe':    'linear-gradient(135deg, #1d4ed8 0%, #0e7490 100%)',
    'smart-money':       'linear-gradient(135deg, #b45309 0%, #d97706 100%)',
    'high-conviction':   'linear-gradient(135deg, #be123c 0%, #dc2626 100%)',
  };

  const S = {
    page: { minHeight:'100vh', background:'#0a0a0f', color:'#f0f0ff', padding:'32px 24px', maxWidth:800, margin:'0 auto', fontFamily:"'Inter',sans-serif" },
    back: { color:'#55556a', fontSize:13, textDecoration:'none', display:'inline-block', marginBottom:28 },
    hero: { borderRadius:20, padding:'28px 28px 24px', marginBottom:36,
      background: GRADIENTS[id] || 'linear-gradient(135deg,#374151,#1f2937)' },
    title: { fontFamily:"'Space Grotesk',sans-serif", fontSize:32, fontWeight:700, color:'#fff', marginBottom:6 },
    theme: { fontSize:15, color:'rgba(255,255,255,0.7)', marginBottom:16 },
    metaRow: { display:'flex', gap:10 },
    metaBadge: { background:'rgba(255,255,255,0.15)', color:'rgba(255,255,255,0.9)', fontSize:12, padding:'4px 12px', borderRadius:20 },
  };

  if (loading) return (
    <div style={{...S.page, display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div style={{color:'#55556a', fontSize:16}}>Calcul des scores en cours...</div>
    </div>
  );

  return (
    <main style={S.page}>
      <a href="/dashboard" style={S.back}>← Dashboard</a>

      <div style={S.hero}>
        <div style={S.title}>{data?.name}</div>
        <div style={S.theme}>{data?.theme}</div>
        <div style={S.metaRow}>
          <span style={S.metaBadge}>{data?.count} actions</span>
          <span style={S.metaBadge}>Score moyen : {data?.avg_score}</span>
        </div>
      </div>

      <div style={{display:'flex', flexDirection:'column', gap:12}}>
        {(data?.stocks||[]).map((s:any) => <StockCard key={s.ticker} {...s} />)}
      </div>
    </main>
  );
}
