'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

const META: Record<string,{name:string,desc:string,tag:string,g:string,e:string}> = {
  'ai-boom':           {name:'AI Explosion',       desc:'Leaders de la révolution IA · Accumulation institutionnelle détectée',       tag:'Haute croissance', g:'linear-gradient(135deg,#4338ca,#7c3aed)', e:'🤖'},
  'dividend-machines': {name:'Silent Compounders', desc:'Performance stable · Dividendes croissants · Faible volatilité',             tag:'Faible risque',    g:'linear-gradient(135deg,#065f46,#0f766e)', e:'💰'},
  'recession-safe':    {name:'Crisis Winners',     desc:'Résistance prouvée aux récessions · Flux défensifs détectés',                tag:'Défensif',         g:'linear-gradient(135deg,#1e3a8a,#0e7490)', e:'🛡️'},
  'smart-money':       {name:'Smart Money',        desc:'Suivre les flux hedge funds · Insiders en accumulation',                     tag:'Institutionnels',  g:'linear-gradient(135deg,#78350f,#b45309)', e:'🏦'},
  'high-conviction':   {name:'High Conviction',    desc:'Signaux les plus forts du moment · Convergence multi-sources',              tag:'Premium',          g:'linear-gradient(135deg,#881337,#be123c)', e:'🎯'},
};

const scoreColor = (s:number) => s>=80?'#00D26A':s>=65?'#4F8EF7':s>=50?'#F59E0B':'#EF4444';

export default function PlaylistDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const m = META[id]||{name:'Playlist',desc:'',tag:'',g:'linear-gradient(135deg,#374151,#1f2937)',e:'📊'};

  useEffect(()=>{
    if(!id)return;
    fetch('http://127.0.0.1:8001/api/v1/playlists/'+id,{headers:{Authorization:'Bearer dev'}})
      .then(r=>r.json()).then(setData).finally(()=>setLoading(false));
  },[id]);

  return (
    <main style={{minHeight:'100vh',background:'#050508',fontFamily:"DM Sans,sans-serif",color:'#E8E8F0',padding:'28px 32px',maxWidth:900}}>
      <button onClick={()=>router.push('/playlists')} style={{background:'none',border:'none',color:'#404055',fontSize:13,cursor:'pointer',marginBottom:24,transition:'color .15s'}}
        onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.color='#E8E8F0'}
        onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.color='#404055'}>
        ← Stratégies
      </button>

      {/* Hero playlist */}
      <div style={{background:m.g,borderRadius:20,padding:'32px 36px',marginBottom:24,position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',inset:0,background:'linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.08) 50%,transparent 60%)',backgroundSize:'200% 100%',animation:'shimmer 4s infinite',pointerEvents:'none'}}/>
        <div style={{position:'absolute',inset:'-1px',borderRadius:20,border:'1px solid rgba(255,255,255,0.15)',pointerEvents:'none'}}/>
        <div style={{position:'relative'}}>
          <span style={{fontSize:40,display:'block',marginBottom:14}}>{m.e}</span>
          <div style={{display:'inline-block',fontSize:10,fontFamily:"DM Mono,monospace",color:'rgba(255,255,255,.75)',background:'rgba(255,255,255,.15)',padding:'3px 10px',borderRadius:20,marginBottom:10,border:'1px solid rgba(255,255,255,.25)'}}>{m.tag}</div>
          <h1 style={{fontFamily:"Syne,sans-serif",fontSize:32,fontWeight:800,color:'#fff',marginBottom:10,letterSpacing:'-.03em'}}>{m.name}</h1>
          <p style={{fontSize:14,color:'rgba(255,255,255,.7)',marginBottom:18,lineHeight:1.6}}>{m.desc}</p>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            <span style={{background:'rgba(255,255,255,.15)',color:'rgba(255,255,255,.9)',fontSize:12,padding:'4px 12px',borderRadius:20,border:'1px solid rgba(255,255,255,.25)',fontFamily:"DM Mono,monospace"}}>
              {loading?'...':`${data?.count||0} actions`}
            </span>
            <span style={{background:'rgba(255,255,255,.15)',color:'rgba(255,255,255,.9)',fontSize:12,padding:'4px 12px',borderRadius:20,border:'1px solid rgba(255,255,255,.25)',fontFamily:"DM Mono,monospace"}}>
              Score moyen : {loading?'...':(data?.avg_score||'—')}
            </span>
          </div>
        </div>
      </div>

      {/* Liste actions */}
      {loading ? (
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {[1,2,3].map(i=><div key={i} style={{height:80,borderRadius:14,background:'linear-gradient(90deg,#0A0A14 25%,#141428 50%,#0A0A14 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.5s infinite'}}/>)}
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {(data?.stocks||[]).map((s:any,i:number)=>{
            const c=scoreColor(s.invest_score); const r=22; const cx=28; const sz=56; const circ=2*Math.PI*r; const fill=(s.invest_score/100)*circ*.75;
            return(
              <div key={s.ticker} onClick={()=>router.push('/stocks/'+s.ticker)}
                style={{background:'#080810',border:'1px solid #1A1A2E',borderRadius:14,padding:'16px 20px',display:'flex',alignItems:'center',gap:16,cursor:'pointer',animation:`fadeUp .4s ease ${i*.05}s both`,opacity:0,transition:'all .15s'}}
                onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor=c+'44';d.style.transform='translateX(4px)';}}
                onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor='#1A1A2E';d.style.transform='translateX(0)';}}>
                <span style={{fontFamily:"DM Mono,monospace",fontSize:11,color:'#303045',width:20,textAlign:'right',flexShrink:0}}>{String(i+1).padStart(2,'0')}</span>
                <svg width={sz} height={sz} style={{transform:'rotate(135deg)',flexShrink:0}}>
                  <circle cx={cx} cy={cx} r={r} fill="none" stroke="#1A1A2E" strokeWidth={4} strokeDasharray={`${circ*.75} ${circ*.25}`} strokeLinecap="round"/>
                  <circle cx={cx} cy={cx} r={r} fill="none" stroke={c} strokeWidth={4} strokeDasharray={`${fill} ${circ-fill}`} strokeLinecap="round" style={{filter:`drop-shadow(0 0 6px ${c}66)`}}/>
                  <text x={cx} y={cx+1} textAnchor="middle" dominantBaseline="central" style={{fontFamily:"DM Mono,monospace",fontSize:13,fontWeight:700,fill:c,transform:'rotate(-135deg)',transformOrigin:`${cx}px ${cx}px`}}>{s.invest_score}</text>
                </svg>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4,flexWrap:'wrap'}}>
                    <span style={{fontFamily:"Syne,sans-serif",fontSize:17,fontWeight:700,color:'#FAFAFA'}}>{s.ticker}</span>
                    <span style={{fontSize:12,color:'#404055',flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{s.company_name}</span>
                    <span style={{fontSize:10,fontWeight:700,color:c,background:`${c}15`,border:`1px solid ${c}33`,padding:'2px 8px',borderRadius:12,fontFamily:"DM Mono,monospace",flexShrink:0}}>{s.score_label}</span>
                  </div>
                  <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                    {s.key_signals?.slice(0,2).map((sig:string,j:number)=>(
                      <span key={j} style={{fontSize:10,color:'#505060',background:'rgba(255,255,255,.04)',border:'1px solid #1A1A2E',padding:'2px 8px',borderRadius:20,fontFamily:"DM Mono,monospace"}}>{sig}</span>
                    ))}
                  </div>
                </div>
                <span style={{fontSize:12,color:'#303045',flexShrink:0}}>→</span>
              </div>
            );
          })}
        </div>
      )}
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </main>
  );
}
