
interface Props { regime: string; confidence: number; favored: string[] }

const CFG: Record<string,{color:string;bg:string;border:string;emoji:string}> = {
  expansion: {color:'#22c55e', bg:'#052e16', border:'#22c55e44', emoji:'📈'},
  peak:      {color:'#f59e0b', bg:'#2d1a00', border:'#f59e0b44', emoji:'⚠️'},
  recession: {color:'#ef4444', bg:'#2d0a0a', border:'#ef444444', emoji:'📉'},
  recovery:  {color:'#3b82f6', bg:'#0c1a3a', border:'#3b82f644', emoji:'🔄'},
};

export default function MacroBadge({ regime, confidence, favored }: Props) {
  const c = CFG[regime] || CFG.expansion;
  return (
    <div style={{ background:c.bg, border:`1px solid ${c.border}`, borderRadius:16, padding:'16px 20px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
        <span style={{ fontSize:28 }}>{c.emoji}</span>
        <div>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, color:c.color, textTransform:'capitalize' }}>{regime}</div>
          <div style={{ fontSize:12, color:'#8888aa', marginTop:1 }}>Confiance {Math.round(confidence*100)}% · Source FRED live</div>
        </div>
      </div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
        {favored.map(s => (
          <span key={s} style={{ background:'#ffffff10', color:c.color, fontSize:11, padding:'3px 10px', borderRadius:20, border:`1px solid ${c.border}` }}>{s}</span>
        ))}
      </div>
    </div>
  );
}
