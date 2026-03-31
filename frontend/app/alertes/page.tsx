'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const TL: Record<string,string> = {
  earnings_surprise:'Earnings Surprise', short_squeeze:'Short Squeeze',
  insider_buying:'Achat Insider', institutional_flow:'Flux Institutionnel',
  narrative_momentum:'Narrative Momentum', score_breakout:'Score Breakout',
};

const CFG: Record<string,any> = {
  high:   { bg:'rgba(239,68,68,.06)',  border:'rgba(239,68,68,.35)',  color:'#f87171', icon:'🔴', label:'Urgentes' },
  medium: { bg:'rgba(245,158,11,.06)', border:'rgba(245,158,11,.35)', color:'#fbbf24', icon:'🟡', label:'Importantes' },
  low:    { bg:'rgba(79,142,247,.06)', border:'rgba(79,142,247,.35)', color:'#60a5fa', icon:'🔵', label:'Informatives' },
};

export default function AlertesPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled(['NVDA','LLY','AMD','AVGO','MSFT','AAPL'].map(t => api.getStockScore(t))).then(results => {
      const all: any[] = [];
      results.forEach(r => {
        if (r.status === 'fulfilled' && r.value?.alerts?.length > 0) {
          r.value.alerts.forEach((a: any) => all.push({ ...a, ticker: r.value.ticker }));
        }
      });
      const order: Record<string,number> = { high: 0, medium: 1, low: 2 };
      all.sort((a, b) => (order[a.priority] ?? 2) - (order[b.priority] ?? 2));
      setAlerts(all);
      setLoading(false);
    });
  }, []);

  const alertsHigh   = alerts.filter(a => a.priority === 'high');
  const alertsMedium = alerts.filter(a => a.priority === 'medium');
  const alertsLow    = alerts.filter(a => a.priority === 'low');

  const sections = [
    { priority: 'high',   items: alertsHigh },
    { priority: 'medium', items: alertsMedium },
    { priority: 'low',    items: alertsLow },
  ];

  return (
    <main style={{ padding:'36px 32px', maxWidth:860, fontFamily:"'DM Sans',sans-serif", color:'#E8E8F0' }}>
      <div style={{ marginBottom:36 }}>
        <div style={{ fontSize:10, fontFamily:"'DM Mono',monospace", color:'#404055', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:10 }}>
          Détection automatique · Temps réel
        </div>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:30, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.03em', marginBottom:6 }}>
          Alertes
        </h1>
        <p style={{ fontSize:13, color:'#404055' }}>
          {loading ? 'Analyse en cours...' : `${alerts.length} signaux détectés · ${alertsHigh.length} urgents`}
        </p>
      </div>

      {loading ? (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {[1,2,3].map(i => (
            <div key={i} style={{ height:88, borderRadius:14,
              background:'linear-gradient(90deg,#0A0A14 25%,#141428 50%,#0A0A14 75%)',
              backgroundSize:'200% 100%', animation:'shimmer 1.5s infinite' }}/>
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div style={{ background:'#0A0A14', border:'1px solid #1A1A2E', borderRadius:16, padding:'56px 32px', textAlign:'center' }}>
          <div style={{ fontSize:40, marginBottom:14 }}>✅</div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:700, color:'#FAFAFA', marginBottom:8 }}>
            Aucune alerte active
          </div>
          <div style={{ fontSize:13, color:'#404055' }}>Les signaux apparaîtront ici en temps réel.</div>
        </div>
      ) : (
        sections.map(({ priority, items }) => {
          if (items.length === 0) return null;
          const c = CFG[priority];
          return (
            <div key={priority} style={{ marginBottom:32 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12,
                paddingBottom:10, borderBottom:'1px solid #1A1A2E' }}>
                <span>{c.icon}</span>
                <span style={{ fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:700, color:c.color }}>
                  {c.label}
                </span>
                <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'#404055',
                  background:'#0A0A14', border:'1px solid #1A1A2E', padding:'1px 8px', borderRadius:20 }}>
                  {items.length}
                </span>
              </div>

              {items.map((a: any, i: number) => (
                <div key={i}
                  style={{ background:c.bg, border:`1px solid ${c.border}`, borderRadius:14,
                    padding:'18px 20px', marginBottom:8, transition:'transform .15s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)'}
                  onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'}>
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8, flexWrap:'wrap' }}>
                        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:12, fontWeight:700,
                          color:c.color, background:`${c.color}15`, border:`1px solid ${c.color}44`,
                          padding:'2px 10px', borderRadius:12 }}>
                          {a.ticker}
                        </span>
                        <span style={{ fontSize:10, fontFamily:"'DM Mono',monospace", color:'#404055',
                          textTransform:'uppercase', letterSpacing:'.06em' }}>
                          {TL[a.type] || a.type}
                        </span>
                      </div>
                      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700,
                        color:c.color, marginBottom:6 }}>
                        {a.title}
                      </div>
                      <div style={{ fontSize:12, color:c.color, opacity:.7, lineHeight:1.7 }}>
                        {a.message}
                      </div>
                    </div>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#303045',
                      whiteSpace:'nowrap', flexShrink:0 }}>
                      {new Date(a.generated_at).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          );
        })
      )}

      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </main>
  );
}
