'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const scoreColor = (s:number) => s>=80?'#00D26A':s>=65?'#4F8EF7':s>=50?'#F59E0B':'#EF4444';
const scoreBg    = (s:number) => s>=80?'rgba(0,210,106,.07)':s>=65?'rgba(79,142,247,.07)':s>=50?'rgba(245,158,11,.07)':'rgba(239,68,68,.07)';
const PILLAR_LABELS: Record<string,string> = {
  fundamentals:'Fondamentaux', profitability:'Profitabilité',
  momentum:'Momentum', institutional:'Institutionnels', catalysts:'Catalyseurs'
};

export default function StockPage() {
  const params = useParams();
  const router = useRouter();
  const ticker = (params?.ticker as string||'').toUpperCase();
  const [data, setData]       = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [showPaywall, setShowPaywall] = useState(false);
  const [countdown, setCountdown] = useState(299); // 4:59
  const [watchers]  = useState(Math.floor(Math.random()*180)+80);
  const [unlocked]  = useState(Math.floor(Math.random()*14)+6);
  const timerRef = useRef<any>(null);

  useEffect(()=>{
    if(!ticker)return;
    api.getStockScore(ticker).then(setData).catch(()=>setError('Données indisponibles pour '+ticker)).finally(()=>setLoading(false));
  },[ticker]);

  useEffect(()=>{
    if(showPaywall){
      timerRef.current = setInterval(()=>setCountdown(c=>c>0?c-1:0),1000);
    } else {
      clearInterval(timerRef.current);
      setCountdown(299);
    }
    return ()=>clearInterval(timerRef.current);
  },[showPaywall]);

  const fmt = (s:number) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  if(loading) return(
    <div style={{minHeight:'100vh',background:'#050508',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"DM Sans,sans-serif"}}>
      <div style={{color:'#404055',fontSize:13,fontFamily:"DM Mono,monospace"}}>Analyse {ticker} en cours...</div>
    </div>
  );
  if(error) return(
    <div style={{minHeight:'100vh',background:'#050508',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{color:'#EF4444'}}>{error}</div>
    </div>
  );

  const c  = scoreColor(data.invest_score);
  const bg = scoreBg(data.invest_score);

  return (
    <div style={{minHeight:'100vh',background:'#050508',fontFamily:"DM Sans,sans-serif",color:'#E8E8F0',padding:'24px 28px',maxWidth:860,position:'relative'}}>

      {/* ===== PAYWALL MODAL ===== */}
      {showPaywall&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.9)',backdropFilter:'blur(18px)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',padding:20,animation:'fadeIn .2s ease'}}>
          <div style={{background:'#0A0A14',border:'1px solid #5B4FE8',borderRadius:24,padding:32,maxWidth:500,width:'100%',position:'relative',animation:'scaleIn .2s ease'}}>
            <button onClick={()=>setShowPaywall(false)} style={{position:'absolute',top:14,right:16,background:'none',border:'none',color:'#303045',fontSize:22,cursor:'pointer',lineHeight:1}}>×</button>

            {/* Countdown */}
            <div style={{textAlign:'center',marginBottom:18}}>
              <div style={{display:'inline-flex',alignItems:'center',gap:8,background:'rgba(239,68,68,.08)',border:'1px solid rgba(239,68,68,.25)',borderRadius:12,padding:'7px 16px'}}>
                <span style={{fontSize:11,color:'#f87171',fontFamily:"DM Mono,monospace",letterSpacing:'.06em'}}>⏱ FENÊTRE SE FERME DANS</span>
                <span style={{fontSize:18,fontWeight:700,color:'#f87171',fontFamily:"DM Mono,monospace",letterSpacing:'.04em'}}>{fmt(countdown)}</span>
              </div>
            </div>

            <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#5B4FE8',letterSpacing:'.12em',textTransform:'uppercase',marginBottom:10,textAlign:'center'}}>
              Signal haute confiance
            </div>
            <h2 style={{fontFamily:"Syne,sans-serif",fontSize:24,fontWeight:800,color:'#FAFAFA',letterSpacing:'-.03em',marginBottom:6,textAlign:'center'}}>
              {ticker} se prépare à un breakout
            </h2>
            <p style={{fontSize:11,color:'#00D26A',marginBottom:18,fontFamily:"DM Mono,monospace",textAlign:'center'}}>
              Score {data.invest_score} · Détecté il y a 2h · Smart money en mouvement
            </p>

            {/* Pourquoi */}
            <div style={{display:'flex',flexDirection:'column',gap:7,marginBottom:16}}>
              {(data.key_signals||[]).slice(0,3).map((s:string,i:number)=>(
                <div key={i} style={{display:'flex',alignItems:'center',gap:10,fontSize:13,color:'#E8E8F0'}}>
                  <span style={{color:'#00D26A',fontWeight:700,flexShrink:0,fontSize:11}}>+</span>{s}
                </div>
              ))}
            </div>

            {/* Preuve */}
            <div style={{background:'rgba(0,210,106,.06)',border:'1px solid rgba(0,210,106,.2)',borderRadius:10,padding:'10px 14px',marginBottom:14}}>
              <p style={{fontSize:12,color:'#00D26A',fontFamily:"DM Mono,monospace",textAlign:'center'}}>
                Signaux similaires : retour moyen <strong>+18.4%</strong> en 7 jours
              </p>
            </div>

            {/* Données floutées */}
            <div style={{position:'relative',marginBottom:14}}>
              <div style={{filter:'blur(7px)',userSelect:'none',background:'#0d0d1a',border:'1px solid #1A1A2E',borderRadius:12,padding:'14px'}}>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,textAlign:'center'}}>
                  {[["Point d'entrée","$842.50"],["Objectif","$910.00"],["Confiance","92%"]].map(([l,v])=>(
                    <div key={l}><div style={{fontSize:9,color:'#404055',marginBottom:3,fontFamily:"DM Mono,monospace"}}>{l}</div><div style={{fontSize:18,fontWeight:700,color:'#FAFAFA'}}>{v}</div></div>
                  ))}
                </div>
              </div>
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <div style={{background:'#5B4FE8',borderRadius:10,padding:'7px 16px',fontSize:12,color:'#fff',fontWeight:700}}>🔒 Données Pro</div>
              </div>
            </div>

            {/* Social proof */}
            <div style={{display:'flex',justifyContent:'center',gap:16,marginBottom:16}}>
              <span style={{fontSize:10,color:'#404055',fontFamily:"DM Mono,monospace"}}>👁 {watchers} utilisateurs regardent</span>
              <span style={{fontSize:10,color:'#5B4FE8',fontFamily:"DM Mono,monospace"}}>🔓 {unlocked} ont débloqué cette heure</span>
            </div>

            <button style={{width:'100%',padding:'14px',background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)',color:'#fff',border:'none',borderRadius:12,fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:"DM Sans,sans-serif",boxShadow:'0 0 30px #5B4FE844',marginBottom:8,transition:'transform .15s'}}
              onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1.02)'}
              onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1)'}>
              Débloquer ce signal →
            </button>
            <p style={{fontSize:10,color:'#303045',textAlign:'center',fontFamily:"DM Mono,monospace"}}>
              Essai 7 jours · Annulation à tout moment · Sans engagement
            </p>
          </div>
        </div>
      )}

      {/* Back */}
      <button onClick={()=>router.push('/dashboard')}
        style={{background:'none',border:'none',color:'#404055',fontSize:12,cursor:'pointer',marginBottom:20,fontFamily:"DM Sans,sans-serif",transition:'color .15s'}}
        onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.color='#E8E8F0'}
        onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.color='#404055'}>
        ← Dashboard
      </button>

      {/* Hero décision */}
      <div style={{background:bg,border:`1px solid ${c}33`,borderRadius:20,padding:'24px 28px',marginBottom:14,position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:'-20%',right:'-5%',width:'35%',height:'200%',background:`radial-gradient(ellipse,${c}12,transparent 65%)`,filter:'blur(40px)',pointerEvents:'none'}}/>
        <div style={{position:'relative',display:'flex',alignItems:'center',gap:24,flexWrap:'wrap'}}>
          {/* Score XL */}
          {(()=>{
            const s=data.invest_score,r=54,cx=66,sz=132,circ=2*Math.PI*r,fill=(s/100)*circ*.75;
            return(
              <svg width={sz} height={sz} style={{transform:'rotate(135deg)',flexShrink:0}}>
                <circle cx={cx} cy={cx} r={r} fill="none" stroke="#1A1A2E" strokeWidth={8} strokeDasharray={`${circ*.75} ${circ*.25}`} strokeLinecap="round"/>
                <circle cx={cx} cy={cx} r={r} fill="none" stroke={c} strokeWidth={8} strokeDasharray={`${fill} ${circ-fill}`} strokeLinecap="round" style={{filter:`drop-shadow(0 0 14px ${c}88)`}}/>
                <text x={cx} y={cx+1} textAnchor="middle" dominantBaseline="central" style={{fontFamily:"DM Mono,monospace",fontSize:32,fontWeight:700,fill:c,transform:'rotate(-135deg)',transformOrigin:`${cx}px ${cx}px`}}>{s}</text>
              </svg>
            );
          })()}
          <div style={{flex:1}}>
            <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#404055',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:5}}>Détecté il y a 2h · Toujours tôt · Smart money en mouvement</div>
            <div style={{display:'flex',alignItems:'baseline',gap:10,marginBottom:6,flexWrap:'wrap'}}>
              <span style={{fontFamily:"Syne,sans-serif",fontSize:42,fontWeight:800,color:'#FAFAFA',letterSpacing:'-.04em'}}>{ticker}</span>
              <span style={{fontSize:13,color:'#404055'}}>{data.company_name}</span>
            </div>
            <span style={{fontSize:11,fontWeight:700,color:c,background:bg,border:`1px solid ${c}44`,padding:'3px 12px',borderRadius:20,fontFamily:"DM Mono,monospace",display:'inline-block',marginBottom:12}}>{data.score_label}</span>
            <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:14}}>
              {(data.key_signals||[]).slice(0,3).map((s:string,i:number)=>(
                <span key={i} style={{fontSize:11,color:'#E8E8F0',background:'rgba(255,255,255,.05)',border:'1px solid rgba(255,255,255,.09)',padding:'3px 10px',borderRadius:20}}>{s}</span>
              ))}
            </div>
            <div style={{display:'flex',gap:8}}>
              <button onClick={()=>setShowPaywall(true)}
                style={{background:`linear-gradient(135deg,${c},${c}bb)`,color:data.invest_score>=65?'#000':'#fff',border:'none',borderRadius:10,padding:'10px 22px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"DM Sans,sans-serif",boxShadow:`0 0 22px ${c}44`}}>
                Débloquer avant le mouvement →
              </button>
              <button onClick={()=>router.push('/playlists')} style={{background:'transparent',border:'1px solid #1A1A2E',borderRadius:10,padding:'10px 14px',fontSize:11,color:'#404055',cursor:'pointer',fontFamily:"DM Sans,sans-serif"}}>
                Stratégies
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pourquoi */}
      <div style={{marginBottom:12}}>
        <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#303045',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:10}}>Pourquoi cette opportunité</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
          {(data.key_signals||[]).slice(0,3).map((s:string,i:number)=>(
            <div key={i} style={{background:'#080810',border:'1px solid #1A1A2E',borderRadius:12,padding:'14px',transition:'border-color .15s'}}
              onMouseEnter={e=>(e.currentTarget as HTMLDivElement).style.borderColor='#5B4FE833'}
              onMouseLeave={e=>(e.currentTarget as HTMLDivElement).style.borderColor='#1A1A2E'}>
              <div style={{fontSize:16,color:'#5B4FE8',marginBottom:6}}>{'◎◈⬡'.split('')[i]||'◉'}</div>
              <div style={{fontSize:12,color:'#E8E8F0',lineHeight:1.6}}>{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 5 Piliers */}
      <div style={{marginBottom:12}}>
        <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#303045',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:10}}>Décomposition du score</div>
        {Object.entries(data.pillars||{}).map(([k,p]:any)=>{
          const real=p.score!==0&&p.score!==50;
          const pc=!real?'#252535':p.score>=70?'#00D26A':p.score>=50?'#F59E0B':'#EF4444';
          return(
            <div key={k} style={{background:'#080810',border:'1px solid #1A1A2E',borderRadius:10,padding:'12px 16px',marginBottom:6}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:real?6:0}}>
                <span style={{fontSize:12,color:'#aaaacc',fontWeight:500}}>{PILLAR_LABELS[k]||k}</span>
                <div style={{display:'flex',gap:12,alignItems:'center'}}>
                  <span style={{fontSize:9,color:'#303045',fontFamily:"DM Mono,monospace"}}>poids {Math.round(p.weight*100)}%</span>
                  <span style={{fontFamily:"DM Mono,monospace",fontSize:18,fontWeight:700,color:pc}}>{real?p.score:'—'}</span>
                </div>
              </div>
              {real&&<div style={{height:2,background:'#1A1A2E',borderRadius:2}}><div style={{height:2,width:`${p.score}%`,background:pc,borderRadius:2}}/></div>}
              {real&&<div style={{fontSize:9,color:'#303045',marginTop:4,fontFamily:"DM Mono,monospace"}}>Contribution {p.contribution}%</div>}
            </div>
          );
        })}
      </div>

      {/* Alertes */}
      {(data.alerts||[]).length>0&&(
        <div style={{marginBottom:12}}>
          <div style={{fontSize:9,fontFamily:"DM Mono,monospace",color:'#303045',letterSpacing:'.1em',textTransform:'uppercase',marginBottom:10}}>Alertes actives</div>
          {data.alerts.map((a:any,i:number)=>{
            const ac={'high':{bg:'rgba(239,68,68,.06)',border:'rgba(239,68,68,.3)',color:'#f87171'},'medium':{bg:'rgba(245,158,11,.06)',border:'rgba(245,158,11,.3)',color:'#fbbf24'},'low':{bg:'rgba(79,142,247,.06)',border:'rgba(79,142,247,.3)',color:'#60a5fa'}}[a.priority as string]||{bg:'rgba(79,142,247,.06)',border:'rgba(79,142,247,.3)',color:'#60a5fa'};
            return(
              <div key={i} style={{background:ac.bg,border:`1px solid ${ac.border}`,borderRadius:10,padding:'12px 16px',marginBottom:6}}>
                <div style={{fontFamily:"Syne,sans-serif",fontSize:12,fontWeight:700,color:ac.color,marginBottom:3}}>{a.title}</div>
                <div style={{fontSize:11,color:ac.color,opacity:.65}}>{a.message}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* CTA final */}
      <div style={{background:'linear-gradient(135deg,#5B4FE812,transparent)',border:'1px solid #5B4FE830',borderRadius:14,padding:'20px 24px',textAlign:'center'}}>
        <div style={{fontFamily:"Syne,sans-serif",fontSize:17,fontWeight:800,color:'#FAFAFA',marginBottom:5}}>Ne rate pas ce mouvement</div>
        <p style={{fontSize:12,color:'#404055',marginBottom:14}}>Les signaux évoluent vite. Fenêtre d'entrée limitée.</p>
        <button onClick={()=>setShowPaywall(true)}
          style={{background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)',color:'#fff',border:'none',borderRadius:10,padding:'11px 28px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"DM Sans,sans-serif",boxShadow:'0 0 24px #5B4FE833'}}>
          Agir avant le mouvement →
        </button>
      </div>

      <style>{`
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes scaleIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
      `}</style>
    </div>
  );
}
