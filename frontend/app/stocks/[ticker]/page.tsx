
'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import InvestScore from '@/components/InvestScore';

export default function StockDetail() {
  const params  = useParams();
  const ticker  = (params?.ticker as string || '').toUpperCase();
  const [data, setData]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    if (!ticker) return;
    api.getStockScore(ticker)
      .then(setData)
      .catch(() => setError('Données indisponibles pour ' + ticker))
      .finally(() => setLoading(false));
  }, [ticker]);

  const S = {
    page: { minHeight:'100vh', background:'#0a0a0f', color:'#f0f0ff', padding:'32px 24px', maxWidth:800, margin:'0 auto', fontFamily:"'Inter',sans-serif" },
    back: { color:'#55556a', fontSize:13, textDecoration:'none', display:'inline-block', marginBottom:28, cursor:'pointer' },
    header: { display:'flex', alignItems:'center', gap:24, marginBottom:40 },
    ticker: { fontFamily:"'Space Grotesk',sans-serif", fontSize:48, fontWeight:700, color:'#f0f0ff', lineHeight:1 },
    company: { fontSize:16, color:'#8888aa', marginTop:4 },
    sector: { fontSize:12, color:'#55556a', marginTop:2 },
    sectionTitle: { fontFamily:"'Space Grotesk',sans-serif", fontSize:11, fontWeight:600, color:'#55556a', textTransform:'uppercase' as const, letterSpacing:2, marginBottom:12 },
    section: { marginBottom:36 },
    signalTag: { background:'#16161f', color:'#aaaacc', fontSize:12, padding:'4px 12px', borderRadius:20, border:'1px solid #2a2a3e', display:'inline-block' },
    pillarCard: { background:'#111118', border:'1px solid #1e1e2e', borderRadius:12, padding:'14px 16px', marginBottom:8 },
    pillarRow: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 },
    bar: { width:'100%', height:4, background:'#1e1e2e', borderRadius:2, overflow:'hidden' as const },
    alertCard: { borderRadius:12, padding:'12px 16px', marginBottom:8, border:'1px solid' },
    insiderRow: { display:'flex', justifyContent:'space-between', alignItems:'center', background:'#111118', border:'1px solid #1e1e2e', borderRadius:10, padding:'10px 14px', marginBottom:6 },
    dataGrid: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 },
    dataItem: { background:'#111118', border:'1px solid #1e1e2e', borderRadius:10, padding:'12px 14px' },
  };

  const PILLAR_LABELS: Record<string,string> = {
    fundamentals:'Fondamentaux', profitability:'Profitabilité',
    momentum:'Momentum', institutional:'Institutionnels', catalysts:'Catalyseurs'
  };

  const ALERT_STYLES: Record<string,{bg:string;border:string;color:string}> = {
    high:   {bg:'#2d0a0a', border:'#ef444466', color:'#f87171'},
    medium: {bg:'#2d1a00', border:'#f59e0b66', color:'#fbbf24'},
    low:    {bg:'#0c1a3a', border:'#3b82f666', color:'#60a5fa'},
  };

  if (loading) return (
    <div style={{...S.page, display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div style={{color:'#55556a', fontSize:16, animation:'pulse 1.5s infinite'}}>Analyse {ticker} en cours...</div>
    </div>
  );

  if (error) return (
    <div style={{...S.page, display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div style={{color:'#ef4444'}}>{error}</div>
    </div>
  );

  const scoreColor = data.invest_score>=80?'#22c55e':data.invest_score>=65?'#3b82f6':data.invest_score>=50?'#f59e0b':'#ef4444';
  const scoreBg    = data.invest_score>=80?'#052e16':data.invest_score>=65?'#0c1a3a':data.invest_score>=50?'#2d1a00':'#2d0a0a';

  return (
    <main style={S.page}>
      <a href="/dashboard" style={S.back}>← Dashboard</a>

      {/* Header */}
      <div style={S.header}>
        <InvestScore score={data.invest_score} label={data.score_label} size="lg" />
        <div>
          <div style={S.ticker}>{data.ticker}</div>
          <div style={S.company}>{data.company_name}</div>
          <div style={S.sector}>{data.sector}</div>
          <div style={{marginTop:8, display:'inline-block', background:scoreBg, color:scoreColor,
            fontSize:11, fontWeight:600, padding:'3px 12px', borderRadius:20, border:`1px solid ${scoreColor}44`}}>
            {data.score_label}
          </div>
        </div>
      </div>

      {/* Signaux */}
      <div style={S.section}>
        <div style={S.sectionTitle}>Signaux clés</div>
        <div style={{display:'flex', flexWrap:'wrap', gap:8}}>
          {(data.key_signals||[]).map((s:string,i:number) => <span key={i} style={S.signalTag}>{s}</span>)}
        </div>
      </div>

      {/* Décomposition */}
      <div style={S.section}>
        <div style={S.sectionTitle}>Décomposition du score</div>
        {Object.entries(data.pillars||{}).map(([k,p]:any) => {
          const c = p.score>=70?'#22c55e':p.score>=50?'#f59e0b':'#ef4444';
          return (
            <div key={k} style={S.pillarCard}>
              <div style={S.pillarRow}>
                <span style={{fontSize:13, color:'#aaaacc', fontWeight:500}}>{PILLAR_LABELS[k]||k}</span>
                <div style={{display:'flex', gap:16, alignItems:'center'}}>
                  <span style={{fontSize:11, color:'#55556a'}}>poids {Math.round(p.weight*100)}%</span>
                  <span style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, color:c}}>{p.score}</span>
                </div>
              </div>
              <div style={S.bar}><div style={{height:4, width:`${p.score}%`, background:c, borderRadius:2, transition:'width .6s ease'}}/></div>
              <div style={{fontSize:11, color:'#55556a', marginTop:6}}>Contribution : {p.contribution}%</div>
            </div>
          );
        })}
      </div>

      {/* Alertes */}
      {data.alerts && data.alerts.length>0 && (
        <div style={S.section}>
          <div style={S.sectionTitle}>Alertes actives</div>
          {data.alerts.map((a:any,i:number) => {
            const as = ALERT_STYLES[a.priority]||ALERT_STYLES.low;
            return (
              <div key={i} style={{...S.alertCard, background:as.bg, borderColor:as.border}}>
                <div style={{fontWeight:600, fontSize:13, color:as.color, marginBottom:4}}>{a.title}</div>
                <div style={{fontSize:12, color:as.color, opacity:.75}}>{a.message}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Insiders */}
      <div style={S.section}>
        <div style={S.sectionTitle}>Transactions insider — SEC EDGAR <span style={{fontWeight:400, textTransform:'none' as const, letterSpacing:0}}>· 90 derniers jours</span></div>
        {data.insider_data && data.insider_data.length>0 ? data.insider_data.map((t:any,i:number) => (
          <div key={i} style={S.insiderRow}>
            <div>
              <div style={{fontSize:13, color:'#f0f0ff'}}>{t.filer}</div>
              <div style={{fontSize:11, color:'#55556a', marginTop:2}}>{t.form} · {t.filed_at}</div>
            </div>
            <a href={t.url} target="_blank" rel="noopener noreferrer"
              style={{fontSize:11, color:'#6366f1', textDecoration:'none', fontWeight:500}}>SEC →</a>
          </div>
        )) : (
          <div style={{...S.insiderRow, justifyContent:'center', color:'#55556a', fontSize:13}}>Aucune transaction Form 4 trouvée</div>
        )}
      </div>

      {/* Short interest */}
      <div style={S.section}>
        <div style={S.sectionTitle}>Short interest</div>
        <div style={{...S.dataGrid}}>
          <div style={S.dataItem}>
            <div style={{fontSize:11, color:'#55556a', marginBottom:4}}>Shares short</div>
            <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:600, color:'#f0f0ff'}}>{data.short_interest?.short_interest_shares||'N/A'}</div>
          </div>
          <div style={S.dataItem}>
            <div style={{fontSize:11, color:'#55556a', marginBottom:4}}>% du float</div>
            <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:600, color:'#f0f0ff'}}>{data.short_interest?.short_interest_pct||'N/A'}</div>
          </div>
        </div>
      </div>

      {/* Données Alpha Vantage */}
      <div style={S.section}>
        <div style={S.sectionTitle}>Données Alpha Vantage</div>
        <div style={S.dataGrid}>
          {Object.entries(data.raw_av_data||{}).filter(([k])=>k!=='ticker').map(([k,v]:any) => (
            <div key={k} style={S.dataItem}>
              <div style={{fontSize:11, color:'#55556a', marginBottom:4}}>{k}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace", fontSize:14, color:'#f0f0ff'}}>
                {typeof v==='number'?(v>1000?v.toLocaleString():v.toFixed(3)):String(v)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
