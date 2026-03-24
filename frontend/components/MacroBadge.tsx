'use client';
interface Props { regime: string; confidence: number; favored: string[]; macroData?: any }
const CFG: Record<string,any> = {
  expansion: {color:'#22c55e',bg:'#052e16',border:'#22c55e',emoji:'📈',label:'Expansion économique'},
  peak:      {color:'#f59e0b',bg:'#2d1a00',border:'#f59e0b',emoji:'⚠️', label:'Pic du cycle'},
  recession: {color:'#ef4444',bg:'#2d0a0a',border:'#ef4444',emoji:'📉',label:'Récession'},
  recovery:  {color:'#3b82f6',bg:'#0c1a3a',border:'#3b82f6',emoji:'🔄',label:'Reprise'},
};
export default function MacroBadge({ regime, confidence, favored, macroData }: Props) {
  const c = CFG[regime]||CFG.expansion;
  return (
    <div style={{ background:c.bg, border:'1px solid '+c.border+'44', borderRadius:16, padding:'20px 24px', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:-40, right:-40, width:120, height:120, borderRadius:'50%', background:c.color, opacity:.06, filter:'blur(40px)', pointerEvents:'none' }} />
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <span style={{ fontSize:32 }}>{c.emoji}</span>
          <div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700, color:c.color }}>{c.label}</div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:4 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:c.color, display:'inline-block', animation:'lp 2s infinite' }} />
              <span style={{ fontSize:12, color:'#8888aa' }}>FRED live · Confiance {Math.round(confidence*100)}%</span>
            </div>
          </div>
        </div>
        {macroData && (
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {[['CPI',macroData.cpi],['Fed',macroData.fed_rate+'%'],['GDP','+'+macroData.gdp_growth+'%'],['Chôm.',macroData.unemployment+'%']].map(([l,v]) => v && (
              <span key={l as string} style={{ background:'#16161f', color:'#8888aa', fontSize:11, padding:'4px 10px', borderRadius:20, border:'1px solid #2a2a3e' }}>{l} {v}</span>
            ))}
          </div>
        )}
      </div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:14 }}>
        {favored.map(s => <span key={s} style={{ background:c.color+'15', color:c.color, fontSize:11, padding:'3px 12px', borderRadius:20, border:'1px solid '+c.border+'33' }}>{s}</span>)}
      </div>
      <style>{`@keyframes lp{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
