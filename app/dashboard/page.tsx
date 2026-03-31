
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { ScoreArc } from '@/components/ui/ScoreArc';
import { SignalBadge } from '@/components/ui/SignalBadge';
import { getSignal, SIGNAL_CONFIG } from '@/lib/signal';

const TICKERS = ['NVDA','LLY','AMD','AVGO','MSFT','AAPL','GOOGL','META','ASML','JPM'];

const PLAYLIST_CONFIG: Record<string,{ gradient:string; emoji:string; color:string }> = {
  'ai-boom':           { gradient:'135deg,#2D1B69,#4C1D95', emoji:'🤖', color:'#A78BFA' },
  'dividend-machines': { gradient:'135deg,#064E3B,#065F46', emoji:'💰', color:'#34D399' },
  'recession-safe':    { gradient:'135deg,#1E3A5F,#1E40AF', emoji:'🛡️', color:'#60A5FA' },
  'smart-money':       { gradient:'135deg,#78350F,#92400E', emoji:'🏦', color:'#FCD34D' },
  'high-conviction':   { gradient:'135deg,#7F1D1D,#991B1B', emoji:'🎯', color:'#FCA5A5' },
};

const PILLAR_KEYS = ['fundamentals','profitability','momentum','institutional','catalysts'];
const PILLAR_LABELS: Record<string,string> = {
  fundamentals:'Fond.', profitability:'Prof.', momentum:'Mome.', institutional:'Inst.', catalysts:'Catal.'
};

function PillarBar({ label, score }: { label: string; score: number }) {
  const hasData = score !== 0 && score !== 50;
  const color = !hasData ? 'var(--text-muted)' : score >= 70 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)';
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:4, alignItems:'center' }}>
      <span style={{ fontSize:9, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
        textTransform:'uppercase', letterSpacing:'.06em' }}>{label}</span>
      <span style={{ fontSize:12, fontWeight:500, color, fontFamily:'var(--font-mono)' }}>
        {hasData ? score : '—'}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [macro, setMacro]         = useState<any>(null);
  const [scores, setScores]       = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [m, p] = await Promise.all([api.getMacroRegime(), api.getPlaylists()]);
        setMacro(m);
        setPlaylists(p.playlists);
        const results: any[] = [];
        for (let i = 0; i < TICKERS.length; i += 3) {
          const res = await Promise.allSettled(TICKERS.slice(i, i+3).map(t => api.getStockScore(t)));
          res.forEach(r => { if (r.status==='fulfilled') results.push(r.value); });
          setScores([...results].sort((a,b) => b.invest_score - a.invest_score));
          if (i+3 < TICKERS.length) await new Promise(r => setTimeout(r, 700));
        }
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  const topScore = scores[0];

  return (
    <div style={{ padding:'28px 32px', minHeight:'100vh', background:'var(--bg)' }}>

      {/* Page header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:28 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:24, fontWeight:800,
            color:'var(--text-primary)', letterSpacing:'-.04em', marginBottom:4 }}>
            Dashboard
          </h1>
          <p style={{ fontSize:12, color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}>
            {scores.length}/{TICKERS.length} actions analysées
            {macro ? ` · ${macro.regime}` : ''}
          </p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6,
          background:'var(--bg-card)', border:'1px solid var(--border)',
          borderRadius:'var(--r-sm)', padding:'6px 12px' }}>
          <span style={{ width:5, height:5, borderRadius:'50%', background:'var(--green)',
            display:'inline-block', animation:'pulse 1.8s ease infinite' }} />
          <span style={{ fontSize:11, color:'var(--green)', fontFamily:'var(--font-mono)',
            fontWeight:600, letterSpacing:'.06em' }}>LIVE</span>
        </div>
      </div>

      {/* Top row: Macro + Top score hero */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:12, marginBottom:12 }}>

        {/* Macro badge */}
        {macro && (() => {
          const regimeColor = macro.regime === 'expansion' ? 'var(--green)' : macro.regime === 'recession' ? 'var(--red)' : 'var(--amber)';
          const regimeBg = macro.regime === 'expansion' ? 'var(--green-dim)' : macro.regime === 'recession' ? 'var(--red-dim)' : 'var(--amber-dim)';
          return (
            <div style={{ background:'var(--bg-card)', border:`1px solid ${regimeColor}22`,
              borderRadius:'var(--r-lg)', padding:'20px 24px' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12, flexWrap:'wrap', gap:12 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:40, height:40, borderRadius:'var(--r-sm)',
                    background:regimeBg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>
                    {macro.regime === 'expansion' ? '📈' : macro.regime === 'recession' ? '📉' : '⚠️'}
                  </div>
                  <div>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:16, fontWeight:700,
                      color:regimeColor, textTransform:'capitalize', letterSpacing:'-.02em' }}>
                      {macro.regime} économique
                    </div>
                    <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2, fontFamily:'var(--font-mono)' }}>
                      FRED live · Confiance {Math.round(macro.confidence * 100)}%
                    </div>
                  </div>
                </div>
                {macro.macro_data && (
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {[
                      ['CPI', macro.macro_data.cpi],
                      ['Fed', macro.macro_data.fed_rate + '%'],
                      ['GDP', '+' + macro.macro_data.gdp_growth + '%'],
                      ['U.', macro.macro_data.unemployment + '%'],
                    ].map(([l,v]) => v && (
                      <div key={l as string} style={{ background:'rgba(255,255,255,0.04)',
                        border:'1px solid var(--border)', borderRadius:'var(--r-sm)',
                        padding:'4px 10px', textAlign:'center' }}>
                        <div style={{ fontSize:9, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
                          textTransform:'uppercase', letterSpacing:'.06em' }}>{l as string}</div>
                        <div style={{ fontSize:12, fontWeight:500, color:'var(--text-secondary)',
                          fontFamily:'var(--font-mono)', marginTop:1 }}>{v as string}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                {macro.favored_sectors?.map((s:string) => (
                  <span key={s} style={{ fontSize:11, color:regimeColor, background:regimeBg,
                    border:`1px solid ${regimeColor}33`, borderRadius:99,
                    padding:'3px 10px', fontWeight:500 }}>{s}</span>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Top score hero card */}
        {topScore && (
          <div onClick={() => router.push(`/stocks/${topScore.ticker}`)}
            style={{ background:'var(--bg-card)', border:'1px solid var(--border)',
              borderRadius:'var(--r-lg)', padding:'20px', cursor:'pointer',
              transition:'border-color .2s, transform .15s',
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8 }}
            onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor='var(--purple)44';d.style.transform='translateY(-2px)';}}
            onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor='var(--border)';d.style.transform='translateY(0)';}}>
            <div style={{ fontSize:10, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
              textTransform:'uppercase', letterSpacing:'.08em', marginBottom:4 }}>
              Top signal
            </div>
            <ScoreArc score={topScore.invest_score} size="lg" />
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:800,
                color:'var(--text-primary)', letterSpacing:'-.03em' }}>{topScore.ticker}</div>
              <SignalBadge score={topScore.invest_score} />
            </div>
          </div>
        )}
      </div>

      {/* Main grid */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:12 }}>

        {/* Stock list */}
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          <div style={{ fontSize:10, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
            textTransform:'uppercase', letterSpacing:'.08em', marginBottom:4, paddingLeft:4 }}>
            Top opportunités
          </div>

          {loading && scores.length === 0 ? (
            Array.from({length:5}).map((_,i) => (
              <div key={i} style={{ background:'var(--bg-card)', border:'1px solid var(--border)',
                borderRadius:'var(--r-md)', padding:'16px 20px', height:80,
                animation:`pulse 1.5s ease ${i*0.1}s infinite` }} />
            ))
          ) : (
            scores.map((s, i) => {
              const signal = getSignal(s.invest_score);
              const { color } = SIGNAL_CONFIG[signal];
              return (
                <div key={s.ticker} onClick={() => router.push(`/stocks/${s.ticker}`)}
                  style={{
                    background:'var(--bg-card)', border:'1px solid var(--border)',
                    borderRadius:'var(--r-md)', padding:'14px 18px',
                    display:'flex', alignItems:'center', gap:16, cursor:'pointer',
                    animation:`fadeUp .4s ease ${i*0.04}s both`, opacity:0,
                    transition:'border-color .15s, transform .12s',
                  }}
                  onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor=color+'44';d.style.transform='translateX(2px)';}}
                  onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor='var(--border)';d.style.transform='translateX(0)';}}>

                  {/* Rank */}
                  <span style={{ fontSize:12, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
                    width:20, textAlign:'right', flexShrink:0 }}>
                    {String(i+1).padStart(2,'0')}
                  </span>

                  <ScoreArc score={s.invest_score} size="sm" />

                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                      <span style={{ fontFamily:'var(--font-display)', fontSize:16, fontWeight:700,
                        color:'var(--text-primary)', letterSpacing:'-.02em' }}>{s.ticker}</span>
                      <span style={{ fontSize:12, color:'var(--text-muted)',
                        overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {s.company_name}
                      </span>
                      <SignalBadge score={s.invest_score} />
                    </div>

                    {/* Signals */}
                    {s.key_signals?.length > 0 && (
                      <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                        {s.key_signals.slice(0,3).map((sig:string, j:number) => (
                          <span key={j} style={{ fontSize:10, color:'var(--text-muted)',
                            background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)',
                            borderRadius:99, padding:'1px 8px', fontFamily:'var(--font-mono)' }}>
                            {sig}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Pillars */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:4, flexShrink:0 }}>
                    {PILLAR_KEYS.map(k => (
                      <PillarBar key={k} label={PILLAR_LABELS[k]} score={s.pillars?.[k]?.score ?? 0} />
                    ))}
                  </div>

                  {/* Arrow */}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round"
                    style={{ flexShrink:0, opacity:0.5 }}>
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </div>
              );
            })
          )}
        </div>

        {/* Playlists sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          <div style={{ fontSize:10, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
            textTransform:'uppercase', letterSpacing:'.08em', marginBottom:4, paddingLeft:4 }}>
            Playlists
          </div>
          {playlists.map((p:any) => {
            const cfg = PLAYLIST_CONFIG[p.id] || { gradient:'135deg,#1a1a2e,#2a2a3e', emoji:'📊', color:'#fff' };
            return (
              <div key={p.id} onClick={() => router.push(`/playlists/${p.id}`)}
                style={{
                  background:`linear-gradient(${cfg.gradient})`,
                  borderRadius:'var(--r-md)', padding:'14px 16px', cursor:'pointer',
                  position:'relative', overflow:'hidden',
                  transition:'transform .15s, box-shadow .15s',
                  border:'1px solid rgba(255,255,255,0.06)',
                }}
                onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='translateY(-1px)';d.style.boxShadow='0 8px 24px rgba(0,0,0,0.4)';}}
                onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='translateY(0)';d.style.boxShadow='none';}}>
                {/* Shimmer */}
                <div style={{ position:'absolute', inset:0, pointerEvents:'none',
                  background:'linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.06) 50%,transparent 60%)',
                  backgroundSize:'200% 100%', animation:'shimmer 4s ease infinite' }} />
                <div style={{ position:'relative', display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ fontSize:20, flexShrink:0 }}>{cfg.emoji}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:13, fontWeight:700,
                      color:'rgba(255,255,255,0.95)', letterSpacing:'-.01em', marginBottom:2 }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize:11, color:'rgba(255,255,255,0.45)' }}>{p.theme}</div>
                  </div>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                    stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }
        @keyframes pulse   { 0%,100%{opacity:1}50%{opacity:.4} }
        @keyframes shimmer { 0%{background-position:200% 0}100%{background-position:-200% 0} }
      `}</style>
    </div>
  );
}
