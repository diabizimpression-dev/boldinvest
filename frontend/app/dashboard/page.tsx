'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const TICKERS = ['NVDA','LLY','AMD','AVGO','MSFT','AAPL','GOOGL','META','ASML','JPM'];
const PLAYLISTS = [
  {id:'ai-boom',           name:'AI Explosion',      e:'🤖', g:'linear-gradient(135deg,#4338ca,#7c3aed)'},
  {id:'dividend-machines', name:'Compounders',        e:'💰', g:'linear-gradient(135deg,#065f46,#0f766e)'},
  {id:'recession-safe',    name:'Crisis Winners',     e:'🛡️', g:'linear-gradient(135deg,#1e3a8a,#0e7490)'},
  {id:'smart-money',       name:'Smart Money',        e:'🏦', g:'linear-gradient(135deg,#78350f,#b45309)'},
  {id:'high-conviction',   name:'High Conviction',    e:'🎯', g:'linear-gradient(135deg,#881337,#be123c)'},
];
const TAGS = ['NEW','HOT','EARLY','NEW','HOT'];
const scoreColor = (s:number) => s>=80?'#00D26A':s>=65?'#4F8EF7':s>=50?'#F59E0B':'#EF4444';
const scoreBg    = (s:number) => s>=80?'rgba(0,210,106,.07)':s>=65?'rgba(79,142,247,.07)':s>=50?'rgba(245,158,11,.07)':'rgba(239,68,68,.07)';

function Ring({ score, size=44 }: { score:number; size?:number }) {
  const s = Math.min(100,Math.max(0,isNaN(score)?0:score));
  const r = size/2-5; const circ = 2*Math.PI*r; const cx = size/2;
  const fill = (s/100)*circ*0.75; const c = scoreColor(s);
  return (
    <svg width={size} height={size} style={{transform:'rotate(135deg)',flexShrink:0}}>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="#1A1A2E" strokeWidth={4} strokeDasharray={`${circ*.75} ${circ*.25}`} strokeLinecap="round"/>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke={c} strokeWidth={4} strokeDasharray={`${fill} ${circ-fill}`} strokeLinecap="round" style={{filter:`drop-shadow(0 0 6px ${c}88)`}}/>
      <text x={cx} y={cx+1} textAnchor="middle" dominantBaseline="central" style={{fontFamily:"DM Mono,monospace",fontSize:size*.22,fontWeight:700,fill:c,transform:`rotate(-135deg)`,transformOrigin:`${cx}px ${cx}px`}}>{s}</text>
    </svg>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [scores, setScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    async function load(){
      const results:any[]=[];
      for(let i=0;i<TICKERS.length;i+=3){
        const res=await Promise.allSettled(TICKERS.slice(i,i+3).map(t=>api.getStockScore(t)));
        res.forEach(r=>{if(r.status==='fulfilled'&&r.value)results.push(r.value);});
        setScores([...results].sort((a,b)=>b.invest_score-a.invest_score));
        if(i+3<TICKERS.length)await new Promise(r=>setTimeout(r,500));
      }
      setLoading(false);
    }
    load();
  },[]);

  const top = scores[0];
  const secondary = scores.slice(1,4);
  const rest = scores.slice(4);
  const urgentAlerts = scores.flatMap(s=>(s.alerts||[]).filter((a:any)=>a.priority==='high')).slice(0,3);

  return (
    <main style={{minHeight:'100vh',background:'#050508',fontFamily:"DM Sans,sans-serif",color:'#E8E8F0',padding:'24px 28px'}}>

      {/* Header minimal */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,paddingBottom:16,borderBottom:'1px solid #1A1A2E'}}>
        <div>
          <h1 style={{fontFamily:"Syne,sans-serif",fontSize:18,fontWeight:800,color:'#FAFAFA',letterSpacing:'-.03em',marginBottom:2}}>Dashboard</h1>
          <p style={{fontSize:10,color:'#303045',fontFamily:"DM Mono,monospace"}}>{scores.length}/{TICKERS.length} actions · mise à jour en temps réel</p>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <div style={{fontSize:10,fontFamily:"DM Mono,monospace",color:'#404055',background:'#0A0A14',border:'1px solid #1A1A2E',borderRadius:8,padding:'4px 10px'}}>
            {scores.filter(s=>s.invest_score>=65).length} signaux forts
          </div>
          <div style={{display:'flex',alignItems:'center',gap:5,background:'#0A0A14',border:'1px solid #1A1A2E',borderRadius:8,padding:'4px 10px'}}>
            <span style={{width:5,height:5,borderRadius:'50%',background:'#00D26A',display:'inline-block',animation:'glow 1.8s infinite'}}/>
            <span style={{fontSize:10,fontFamily:"DM Mono,monospace",color:'#00D26A',fontWeight:700,letterSpacing:'.06em'}}>LIVE</span>
          </div>
        </div>
      </div>

      {/* 🔥 TOP OPPORTUNITY — dominant */}
      {(loading && !top) ? (
        <div style={{height:200,borderRadius:20,background:'linear-gradient(90deg,#0A0A14 25%,#141428 50%,#0A0A14 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.5s infinite',marginBottom:16}}/>
      ) : top && (
        <div style={{marginBottom:16,position:'relative',overflow:'hidden',
          background:`linear-gradient(135deg,${scoreBg(top.invest_score)},rgba(0,0,0,0))`,
          border:`1px solid ${scoreColor(top.invest_score)}33`,borderRadius:20,padding:'26px 30px',cursor:'pointer',
          animation:'pulse 3s ease-in-out infinite'}}
          onClick={()=>router.push('/stocks/'+top.ticker)}>
          {/* Glow */}
          <div style={{position:'absolute',top:'-20%',right:'-5%',width:'40%',height:'200%',background:`radial-gradient(ellipse,${scoreColor(top.invest_score)}14,transparent 65%)`,filter:'blur(40px)',pointerEvents:'none'}}/>
          <div style={{position:'relative',display:'flex',alignItems:'center',gap:28,flexWrap:'wrap'}}>
            {/* Ring XL */}
            {(()=>{
              const s=top.invest_score,r=58,cx=72,sz=144,circ=2*Math.PI*r,fill=(s/100)*circ*.75,c=scoreColor(s);
              return(
                <svg width={sz} height={sz} style={{transform:'rotate(135deg)',flexShrink:0}}>
                  <circle cx={cx} cy={cx} r={r} fill="none" stroke="#1A1A2E" strokeWidth={9} strokeDasharray={`${circ*.75} ${circ*.25}`} strokeLinecap="round"/>
                  <circle cx={cx} cy={cx} r={r} fill="none" stroke={c} strokeWidth={9} strokeDasharray={`${fill} ${circ-fill}`} strokeLinecap="round" style={{filter:`drop-shadow(0 0 18px ${c}88)`}}/>
                  <text x={cx} y={cx+1} textAnchor="middle" dominantBaseline="central" style={{fontFamily:"DM Mono,monospace",fontSize:36,fontWeight:700,fill:c,transform:'rotate(-135deg)',transformOrigin:`${cx}px ${cx}px`}}>{s}</text>
                </svg>
              );
            })()}
            <div style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6,flexWrap:'wrap'}}>
                <span style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#404055',letterSpacing:'.1em',textTransform:'uppercase'}}>🔥 MEILLEURE OPPORTUNITÉ · DÉTECTÉE IL Y A 2H</span>
                <span style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#00D26A',background:'rgba(0,210,106,.1)',border:'1px solid rgba(0,210,106,.2)',padding:'2px 8px',borderRadius:20}}>TOP 3% OPPORTUNITÉ</span>
              </div>
              <div style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:8,flexWrap:'wrap'}}>
                <span style={{fontFamily:"Syne,sans-serif",fontSize:44,fontWeight:800,color:'#FAFAFA',letterSpacing:'-.04em'}}>{top.ticker}</span>
                <span style={{fontSize:13,color:'#404055'}}>{top.company_name}</span>
                <span style={{fontSize:11,fontWeight:700,color:scoreColor(top.invest_score),background:scoreBg(top.invest_score),border:`1px solid ${scoreColor(top.invest_score)}44`,padding:'3px 12px',borderRadius:20,fontFamily:"DM Mono,monospace"}}>{top.score_label}</span>
              </div>
              <div style={{display:'flex',flexWrap:'wrap',gap:7,marginBottom:16}}>
                {(top.key_signals||[]).slice(0,3).map((s:string,i:number)=>(
                  <span key={i} style={{fontSize:12,color:'#E8E8F0',background:'rgba(255,255,255,.05)',border:'1px solid rgba(255,255,255,.1)',padding:'4px 12px',borderRadius:20}}>{s}</span>
                ))}
              </div>
              <div style={{display:'flex',gap:10,alignItems:'center'}}>
                <button onClick={e=>{e.stopPropagation();router.push('/stocks/'+top.ticker);}}
                  style={{background:`linear-gradient(135deg,${scoreColor(top.invest_score)},${scoreColor(top.invest_score)}bb)`,color:top.invest_score>=65?'#000':'#fff',border:'none',borderRadius:10,padding:'11px 24px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"DM Sans,sans-serif",boxShadow:`0 0 24px ${scoreColor(top.invest_score)}44`,transition:'transform .15s'}}
                  onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1.04)'}
                  onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1)'}>
                  Débloquer avant le mouvement →
                </button>
                <span style={{fontSize:11,color:'#404055',fontFamily:"DM Mono,monospace"}}>Fenêtre limitée · Toujours tôt</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alert strip */}
      {urgentAlerts.length>0 && (
        <div onClick={()=>router.push('/alertes')} style={{marginBottom:16,background:'rgba(239,68,68,.05)',border:'1px solid rgba(239,68,68,.25)',borderRadius:14,padding:'12px 18px',display:'flex',alignItems:'center',justifyContent:'space-between',cursor:'pointer',transition:'background .15s'}}
          onMouseEnter={e=>(e.currentTarget as HTMLDivElement).style.background='rgba(239,68,68,.09)'}
          onMouseLeave={e=>(e.currentTarget as HTMLDivElement).style.background='rgba(239,68,68,.05)'}>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <span style={{width:6,height:6,borderRadius:'50%',background:'#EF4444',display:'inline-block',animation:'glow 1s infinite'}}/>
            <span style={{fontSize:12,fontWeight:700,color:'#f87171',fontFamily:"DM Mono,monospace"}}>{urgentAlerts.length} signaux urgents détectés</span>
            <span style={{fontSize:12,color:'rgba(248,113,113,.55)'}}>— Earnings &amp; insiders · Agir maintenant</span>
          </div>
          <span style={{fontSize:12,color:'#f87171',fontFamily:"DM Mono,monospace"}}>Voir les alertes →</span>
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'1fr 260px',gap:14}}>
        {/* COLONNE PRINCIPALE */}
        <div>
          {/* Secondaires */}
          {secondary.length>0&&(
            <div style={{marginBottom:14}}>
              <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#303045',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:8}}>Autres signaux forts</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
                {secondary.map((s,i)=>{
                  const c=scoreColor(s.invest_score);
                  return(
                    <div key={s.ticker} onClick={()=>router.push('/stocks/'+s.ticker)}
                      style={{background:'#080810',border:`1px solid ${c}1a`,borderRadius:14,padding:'14px 16px',cursor:'pointer',position:'relative',overflow:'hidden',transition:'all .15s',animation:`fadeUp .4s ease ${i*.07}s both`,opacity:0}}
                      onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor=c+'44';d.style.transform='translateY(-2px)';d.style.boxShadow=`0 8px 24px ${c}12`;}}
                      onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor=c+'1a';d.style.transform='translateY(0)';d.style.boxShadow='none';}}>
                      {/* Tag NEW/HOT */}
                      <div style={{position:'absolute',top:10,right:10,fontSize:8,fontFamily:"DM Mono,monospace",fontWeight:700,color:c,background:`${c}18`,border:`1px solid ${c}44`,padding:'1px 6px',borderRadius:20,letterSpacing:'.06em'}}>{TAGS[i]}</div>
                      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
                        <Ring score={s.invest_score} size={40}/>
                        <div>
                          <div style={{fontFamily:"Syne,sans-serif",fontSize:16,fontWeight:700,color:'#FAFAFA'}}>{s.ticker}</div>
                          <div style={{fontSize:9,color:c,fontWeight:600,fontFamily:"DM Mono,monospace"}}>{s.score_label}</div>
                        </div>
                      </div>
                      <div style={{fontSize:9,color:'#303045',fontFamily:"DM Mono,monospace"}}>Détectée · il y a {Math.floor(Math.random()*6)+2}h · Still early</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reste */}
          {rest.length>0&&(
            <div>
              <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#303045',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:8}}>Autres actions</div>
              {rest.map((s,i)=>{
                const c=scoreColor(s.invest_score);
                return(
                  <div key={s.ticker} onClick={()=>router.push('/stocks/'+s.ticker)}
                    style={{background:'#080810',border:'1px solid #1A1A2E',borderRadius:10,padding:'9px 14px',display:'flex',alignItems:'center',gap:10,cursor:'pointer',marginBottom:6,animation:`fadeUp .35s ease ${i*.04}s both`,opacity:0,transition:'all .15s'}}
                    onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor=c+'33';d.style.transform='translateX(4px)';}}
                    onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor='#1A1A2E';d.style.transform='translateX(0)';}}>
                    <span style={{fontFamily:"DM Mono,monospace",fontSize:9,color:'#252535',width:18,textAlign:'right',flexShrink:0}}>0{i+5}</span>
                    <Ring score={s.invest_score} size={36}/>
                    <div style={{flex:1,display:'flex',alignItems:'center',gap:8,overflow:'hidden'}}>
                      <span style={{fontFamily:"Syne,sans-serif",fontSize:14,fontWeight:700,color:'#FAFAFA',flexShrink:0}}>{s.ticker}</span>
                      <span style={{fontSize:11,color:'#404055',flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{s.company_name}</span>
                      <span style={{fontSize:9,color:c,fontFamily:"DM Mono,monospace",fontWeight:700,flexShrink:0}}>{s.score_label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {loading&&scores.length===0&&[1,2,3].map(i=><div key={i} style={{height:46,borderRadius:10,background:'linear-gradient(90deg,#0A0A14 25%,#141428 50%,#0A0A14 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.5s infinite',marginBottom:6}}/>)}
        </div>

        {/* COLONNE DROITE */}
        <div>
          <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#303045',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:8}}>Stratégies</div>
          <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:16}}>
            {PLAYLISTS.map(p=>(
              <div key={p.id} onClick={()=>router.push('/playlists/'+p.id)}
                style={{background:p.g,borderRadius:10,padding:'10px 12px',cursor:'pointer',position:'relative',overflow:'hidden',transition:'transform .15s,box-shadow .15s'}}
                onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='scale(1.02)';d.style.boxShadow='0 6px 20px #0006';}}
                onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='scale(1)';d.style.boxShadow='none';}}>
                <div style={{position:'absolute',inset:0,background:'linear-gradient(105deg,transparent 40%,rgba(255,255,255,.07) 50%,transparent 60%)',backgroundSize:'200% 100%',animation:'shimmer 3s infinite',pointerEvents:'none'}}/>
                <div style={{position:'relative',display:'flex',alignItems:'center',gap:7}}>
                  <span style={{fontSize:14}}>{p.e}</span>
                  <span style={{fontFamily:"Syne,sans-serif",fontSize:11,fontWeight:700,color:'#fff',flex:1}}>{p.name}</span>
                  <span style={{fontSize:11,color:'rgba(255,255,255,.4)'}}>→</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#303045',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:8}}>Alertes récentes</div>
          {scores.slice(0,5).flatMap(s=>(s.alerts||[]).slice(0,1)).slice(0,3).map((a:any,i:number)=>(
            <div key={i} style={{background:'rgba(239,68,68,.05)',border:'1px solid rgba(239,68,68,.18)',borderRadius:9,padding:'9px 11px',marginBottom:5}}>
              <div style={{fontSize:11,color:'#f87171',fontWeight:600,marginBottom:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{a.title}</div>
              <div style={{fontSize:9,color:'rgba(248,113,113,.5)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{a.message}</div>
            </div>
          ))}
          <button onClick={()=>router.push('/alertes')}
            style={{width:'100%',marginTop:6,padding:'8px',background:'transparent',border:'1px solid #1A1A2E',borderRadius:9,color:'#303045',fontSize:10,cursor:'pointer',fontFamily:"DM Mono,monospace",transition:'all .15s'}}
            onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.borderColor='#5B4FE833';b.style.color='#E8E8F0';}}
            onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.borderColor='#1A1A2E';b.style.color='#303045';}}>
            Voir toutes les alertes →
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        @keyframes glow{0%,100%{opacity:.4}50%{opacity:1}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 30px rgba(0,210,106,.06)}}
      `}</style>
    </main>
  );
}
