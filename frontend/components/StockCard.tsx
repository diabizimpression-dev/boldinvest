'use client';
import { useRouter } from 'next/navigation';
import AnimatedScore from './AnimatedScore';
import ScoreBadge from './ScoreBadge';
interface Pillar { score: number; weight: number; contribution: number }
interface Props {
  ticker: string; company_name: string; invest_score: number; score_label: string;
  key_signals?: string[]; pillars?: Record<string, Pillar>; index?: number;
}
const PN: Record<string,string> = { fundamentals:'Fond.', profitability:'Profit.', momentum:'Mome.', institutional:'Inst.', catalysts:'Catal.' };
export default function StockCard({ ticker, company_name, invest_score, score_label, key_signals=[], pillars={}, index=0 }: Props) {
  const router = useRouter();
  const color = invest_score>=80?'#22c55e':invest_score>=65?'#3b82f6':invest_score>=50?'#f59e0b':'#ef4444';
  return (
    <div onClick={() => router.push('/stocks/'+ticker)}
      style={{ background:'#111118', border:'1px solid #1e1e2e', borderRadius:16,
        padding:'20px 24px', display:'flex', gap:20, cursor:'pointer',
        animation:'fiu .4s ease '+(index*0.06)+'s both',
        transition:'border-color .2s, box-shadow .2s, transform .15s' }}
      onMouseEnter={e => { const d=e.currentTarget as HTMLDivElement; d.style.borderColor=color+'66'; d.style.boxShadow='0 0 24px '+color+'18, inset 0 0 24px '+color+'08'; d.style.transform='translateY(-2px)'; }}
      onMouseLeave={e => { const d=e.currentTarget as HTMLDivElement; d.style.borderColor='#1e1e2e'; d.style.boxShadow='none'; d.style.transform='translateY(0)'; }}>
      <AnimatedScore score={invest_score} label="" size="lg" />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6, flexWrap:'wrap' }}>
          <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700, color:'#f0f0ff' }}>{ticker}</span>
          <span style={{ fontSize:13, color:'#55556a', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{company_name}</span>
          <ScoreBadge label={score_label} score={invest_score} />
        </div>
        {key_signals.length > 0 && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:12 }}>
            {key_signals.map((s,i) => <span key={i} style={{ background:'#16161f', color:'#8888aa', fontSize:11, padding:'3px 10px', borderRadius:20, border:'1px solid #2a2a3e' }}>{s}</span>)}
          </div>
        )}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:6 }}>
          {Object.entries(pillars).map(([k,p]) => {
            const real = p.score!==0 && p.score!==50;
            const c = !real?'#2a2a3e':p.score>=70?'#22c55e':p.score>=50?'#f59e0b':'#ef4444';
            return (
              <div key={k} style={{ background:'#0d0d14', borderRadius:8, padding:'6px 4px', textAlign:'center', border:'1px solid #1e1e2e' }}>
                <div style={{ fontSize:10, color:'#55556a', marginBottom:3 }}>{PN[k]||k}</div>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:13, fontWeight:500, color:c }}>{real?p.score:'—'}</div>
              </div>
            );
          })}
        </div>
      </div>
      <style>{`@keyframes fiu{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}
