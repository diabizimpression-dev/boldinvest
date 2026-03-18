
import { useRouter } from 'next/navigation';
import InvestScore from './InvestScore';

interface Pillar { score: number; weight: number; contribution: number }
interface Props {
  ticker: string; company_name: string;
  invest_score: number; score_label: string;
  key_signals?: string[]; pillars?: Record<string, Pillar>;
}

const PILLAR_NAMES: Record<string,string> = {
  fundamentals:'Fond.', profitability:'Profit.', momentum:'Momentum', institutional:'Inst.', catalysts:'Catal.'
};

export default function StockCard({ ticker, company_name, invest_score, score_label, key_signals=[], pillars={} }: Props) {
  const router = useRouter();
  const color = invest_score>=80?'#22c55e':invest_score>=65?'#3b82f6':invest_score>=50?'#f59e0b':'#ef4444';
  const bgDim = invest_score>=80?'#052e16':invest_score>=65?'#0c1a3a':invest_score>=50?'#2d1a00':'#2d0a0a';

  return (
    <div onClick={() => router.push(`/stocks/${ticker}`)}
      style={{ background:'#111118', border:'1px solid #1e1e2e', borderRadius:16, padding:'20px 24px',
        display:'flex', gap:20, cursor:'pointer', transition:'border-color .2s, transform .1s',
        animation:'fadeInUp .3s ease forwards' }}
      onMouseEnter={e=>{(e.currentTarget as HTMLDivElement).style.borderColor='#2a2a3e';(e.currentTarget as HTMLDivElement).style.transform='translateY(-1px)'}}
      onMouseLeave={e=>{(e.currentTarget as HTMLDivElement).style.borderColor='#1e1e2e';(e.currentTarget as HTMLDivElement).style.transform='translateY(0)'}}>

      <InvestScore score={invest_score} label={score_label} size="lg" />

      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'baseline', gap:10, marginBottom:6 }}>
          <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700, color:'#f0f0ff' }}>{ticker}</span>
          <span style={{ fontSize:13, color:'#8888aa', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{company_name}</span>
        </div>

        <div style={{ display:'inline-block', background:bgDim, color, fontSize:11, fontWeight:600,
          padding:'2px 10px', borderRadius:20, marginBottom:10, border:`1px solid ${color}44` }}>
          {score_label}
        </div>

        <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:12 }}>
          {key_signals.map((s,i) => (
            <span key={i} style={{ background:'#16161f', color:'#aaaacc', fontSize:11,
              padding:'3px 10px', borderRadius:20, border:'1px solid #2a2a3e' }}>{s}</span>
          ))}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:6 }}>
          {Object.entries(pillars).map(([k, p]) => {
            const c = p.score>=70?'#22c55e':p.score>=50?'#f59e0b':'#ef4444';
            return (
              <div key={k} style={{ background:'#16161f', borderRadius:8, padding:'6px 4px', textAlign:'center' }}>
                <div style={{ fontSize:10, color:'#55556a', marginBottom:2 }}>{PILLAR_NAMES[k]||k}</div>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:500, color:c }}>{p.score}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
