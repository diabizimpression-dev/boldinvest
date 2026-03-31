'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

const TICKER_ITEMS = [
  { ticker:'NVDA', score:86, signal:'Strong Buy', change:'+4.2%', color:'#00D26A' },
  { ticker:'LLY',  score:88, signal:'Strong Buy', change:'+2.8%', color:'#00D26A' },
  { ticker:'AVGO', score:76, signal:'Buy Signal', change:'+1.9%', color:'#4F8EF7' },
  { ticker:'ASML', score:74, signal:'Buy Signal', change:'+2.1%', color:'#4F8EF7' },
  { ticker:'AMD',  score:69, signal:'Buy Signal', change:'+1.4%', color:'#4F8EF7' },
  { ticker:'MSFT', score:76, signal:'Buy Signal', change:'+0.9%', color:'#4F8EF7' },
  { ticker:'META', score:38, signal:'Weak Signal',change:'-1.2%', color:'#EF4444' },
  { ticker:'AAPL', score:41, signal:'Caution',    change:'-0.8%', color:'#F59E0B' },
];

const PROOF = [
  { ticker:'NVDA', event:'Accumulation institutionnelle', result:'+38%', days:'12j', color:'#00D26A', when:'Il y a 3 sem.' },
  { ticker:'LLY',  event:'Earnings surprise détecté',    result:'+27%', days:'8j',  color:'#4F8EF7', when:'Il y a 6 sem.' },
  { ticker:'AVGO', event:'Momentum breakout confirmé',   result:'+31%', days:'15j', color:'#A78BFA', when:'Il y a 2 mois' },
];

const SOCIAL = [
  { n:'12 847', l:'investisseurs actifs' },
  { n:'94%',    l:'signaux positifs confirmés' },
  { n:'3.2s',   l:'temps moyen de décision' },
  { n:'+18.4%', l:'retour moyen par signal' },
];

function Sparkline({ color, up=true }: { color:string; up?:boolean }) {
  const pts = up
    ? '0,40 10,35 20,38 30,28 40,22 50,18 60,12 70,8 80,5'
    : '0,8 10,12 20,10 30,18 40,22 50,28 60,32 70,38 80,40';
  return (
    <svg width={80} height={44} viewBox="0 0 80 44" fill="none">
      <defs>
        <linearGradient id={`g${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline points={pts+' 80,44 0,44'} fill={`url(#g${color.replace('#','')})`}/>
      <polyline points={pts} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <circle cx={up?80:0} cy={up?5:8} r="2.5" fill={color}/>
    </svg>
  );
}

function FloatingCard({ style, children }: { style:React.CSSProperties; children:React.ReactNode }) {
  return (
    <div style={{ position:'absolute', background:'rgba(255,255,255,.04)', backdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,.08)', borderRadius:16, padding:'12px 16px', boxShadow:'0 20px 60px rgba(0,0,0,.5)', ...style }}>
      {children}
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [liveCount, setLiveCount] = useState(237);
  const [unlockedCount, setUnlockedCount] = useState(18);
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const iv = setInterval(()=>{
      setLiveCount(c => c + Math.floor(Math.random()*3 - 1));
      setUnlockedCount(c => c + (Math.random()>.8?1:0));
    }, 3000);
    return ()=>clearInterval(iv);
  },[]);

  useEffect(()=>{
    const el = tickerRef.current;
    if (!el) return;
    let x = 0;
    const tick = () => {
      x -= 0.5;
      if (x < -el.scrollWidth/2) x = 0;
      el.style.transform = `translateX(${x}px)`;
      requestAnimationFrame(tick);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  },[]);

  return (
    <div style={{ minHeight:'100vh', background:'#050508', fontFamily:"DM Sans,sans-serif", color:'#E8E8F0', overflowX:'hidden' }}>

      {/* NAV */}
      <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 48px', borderBottom:'1px solid #1A1A2E', position:'sticky', top:0, background:'rgba(5,5,8,.94)', backdropFilter:'blur(14px)', zIndex:50 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }} onClick={()=>router.push('/')}>
          <div style={{ width:28, height:28, borderRadius:8, background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 14px #5B4FE844' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
          </div>
          <span style={{ fontFamily:"Syne,sans-serif", fontSize:15, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.02em' }}>Boldinvest</span>
        </div>
        <div style={{ display:'flex', gap:6, alignItems:'center' }}>
          {[['Playlists','/playlists'],['Alertes','/alertes'],['Tarifs','/pricing']].map(([l,h])=>(
            <button key={l} onClick={()=>router.push(h)} style={{ background:'none', border:'none', color:'#404055', fontSize:13, cursor:'pointer', padding:'6px 12px', borderRadius:8, transition:'all .15s' }}
              onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background='#ffffff08';b.style.color='#E8E8F0';}}
              onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background='transparent';b.style.color='#404055';}}>{l}</button>
          ))}
          <button onClick={()=>router.push('/dashboard')} style={{ background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)', border:'none', borderRadius:10, padding:'8px 18px', color:'#fff', fontSize:13, fontWeight:600, cursor:'pointer', boxShadow:'0 0 18px #5B4FE822', transition:'transform .15s' }}
            onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1.03)'}
            onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1)'}>
            Dashboard →
          </button>
        </div>
      </nav>

      {/* TICKER TAPE */}
      <div style={{ background:'#080810', borderBottom:'1px solid #1A1A2E', padding:'9px 0', overflow:'hidden', position:'relative' }}>
        <div style={{ position:'absolute', left:0, top:0, bottom:0, width:60, background:'linear-gradient(90deg,#080810,transparent)', zIndex:2 }}/>
        <div style={{ position:'absolute', right:0, top:0, bottom:0, width:60, background:'linear-gradient(-90deg,#080810,transparent)', zIndex:2 }}/>
        <div ref={tickerRef} style={{ display:'flex', gap:32, whiteSpace:'nowrap', willChange:'transform' }}>
          {[...TICKER_ITEMS,...TICKER_ITEMS,...TICKER_ITEMS].map((t,i)=>(
            <div key={i} style={{ display:'inline-flex', alignItems:'center', gap:8, cursor:'pointer' }} onClick={()=>router.push('/stocks/'+t.ticker)}>
              <span style={{ fontFamily:"DM Mono,monospace", fontSize:12, fontWeight:700, color:'#FAFAFA' }}>{t.ticker}</span>
              <span style={{ fontFamily:"DM Mono,monospace", fontSize:11, color:t.color, fontWeight:600 }}>{t.change}</span>
              <span style={{ fontSize:10, color:'#303045', fontFamily:"DM Mono,monospace" }}>Score {t.score}</span>
              <span style={{ fontSize:10, color:'#252535' }}>·</span>
            </div>
          ))}
        </div>
      </div>

      {/* HERO */}
      <section style={{ padding:'80px 48px 60px', maxWidth:1280, margin:'0 auto', display:'grid', gridTemplateColumns:'1fr 1fr', gap:80, alignItems:'center', minHeight:'85vh' }}>
        {/* LEFT */}
        <div>
          {/* Live badge */}
          <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(0,210,106,.06)', border:'1px solid rgba(0,210,106,.18)', borderRadius:20, padding:'5px 14px', marginBottom:28 }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:'#00D26A', display:'inline-block', animation:'glow 1.8s infinite', flexShrink:0 }}/>
            <span style={{ fontSize:11, fontFamily:"DM Mono,monospace", color:'#00D26A', fontWeight:600, letterSpacing:'.06em' }}>SIGNAL LIVE · {liveCount} UTILISATEURS ACTIFS</span>
          </div>

          <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:58, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.05em', lineHeight:1.05, marginBottom:20 }}>
            Trouvez les actions<br/>gagnantes
            <span style={{ display:'block', background:'linear-gradient(135deg,#5B4FE8 0%,#7C6FF0 50%,#4F8EF7 100%)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              avant le marché.
            </span>
          </h1>

          <p style={{ fontSize:16, color:'#404055', lineHeight:1.8, marginBottom:28, maxWidth:460 }}>
            Scoring IA en temps réel. Détection des mouvements institutionnels avant qu'ils ne se reflètent dans le prix. Zéro bruit. 100% signal.
          </p>

          {/* Social proof inline */}
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:28 }}>
            <div style={{ display:'flex' }}>
              {['#5B4FE8','#7C6FF0','#4F8EF7','#00D26A'].map((c,i)=>(
                <div key={i} style={{ width:28, height:28, borderRadius:'50%', background:c, border:'2px solid #050508', marginLeft:i>0?-8:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:'#fff', fontWeight:700 }}>
                  {['M','S','A','K'][i]}
                </div>
              ))}
            </div>
            <span style={{ fontSize:12, color:'#404055' }}>+12 847 investisseurs · <span style={{ color:'#00D26A' }}>+18.4% retour moyen</span></span>
          </div>

          <div style={{ display:'flex', gap:10, marginBottom:32 }}>
            <button onClick={()=>router.push('/dashboard')}
              style={{ background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)', border:'none', borderRadius:12, padding:'14px 28px', color:'#fff', fontSize:14, fontWeight:700, cursor:'pointer', boxShadow:'0 0 32px #5B4FE833', transition:'all .15s' }}
              onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.transform='scale(1.03)';b.style.boxShadow='0 0 48px #5B4FE855';}}
              onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.transform='scale(1)';b.style.boxShadow='0 0 32px #5B4FE833';}}>
              Voir la meilleure opportunité →
            </button>
            <button onClick={()=>router.push('/pricing')}
              style={{ background:'transparent', border:'1px solid #1A1A2E', borderRadius:12, padding:'14px 20px', color:'#404055', fontSize:13, cursor:'pointer', transition:'all .15s' }}
              onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.borderColor='#5B4FE844';b.style.color='#E8E8F0';}}
              onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.borderColor='#1A1A2E';b.style.color='#404055';}}>
              Voir les tarifs
            </button>
          </div>

          <div style={{ display:'flex', gap:24, paddingTop:8, borderTop:'1px solid #1A1A2E' }}>
            {[['30+','Actions US scorées'],['5','Piliers IA'],['Temps réel','Données live']].map(([v,l])=>(
              <div key={l}>
                <div style={{ fontFamily:"DM Mono,monospace", fontSize:18, fontWeight:700, color:'#FAFAFA' }}>{v}</div>
                <div style={{ fontSize:11, color:'#404055' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Dashboard preview flottant */}
        <div style={{ position:'relative', height:520 }}>
          {/* Glow ambiant */}
          <div style={{ position:'absolute', top:'10%', left:'10%', width:'80%', height:'80%', background:'radial-gradient(ellipse,#5B4FE822,transparent 65%)', filter:'blur(60px)', pointerEvents:'none' }}/>

          {/* Card principale */}
          <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:360, background:'rgba(255,255,255,.04)', backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,.1)', borderRadius:24, padding:24, boxShadow:'0 40px 80px rgba(0,0,0,.6)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16 }}>
              <div style={{ fontSize:9, fontFamily:"DM Mono,monospace", color:'#404055', letterSpacing:'.1em', textTransform:'uppercase' }}>🔥 TOP SIGNAL · IL Y A 2H</div>
              <span style={{ fontSize:9, fontFamily:"DM Mono,monospace", color:'#00D26A', background:'rgba(0,210,106,.1)', border:'1px solid rgba(0,210,106,.2)', padding:'2px 8px', borderRadius:20 }}>STRONG BUY</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16 }}>
              {/* Mini ring */}
              <svg width={80} height={80} style={{ transform:'rotate(135deg)', flexShrink:0 }}>
                <circle cx={40} cy={40} r={32} fill="none" stroke="#1A1A2E" strokeWidth={6} strokeDasharray={`${2*Math.PI*32*.75} ${2*Math.PI*32*.25}`} strokeLinecap="round"/>
                <circle cx={40} cy={40} r={32} fill="none" stroke="#00D26A" strokeWidth={6} strokeDasharray={`${.86*2*Math.PI*32*.75} ${2*Math.PI*32}`} strokeLinecap="round" style={{ filter:'drop-shadow(0 0 10px #00D26A88)' }}/>
                <text x={40} y={41} textAnchor="middle" dominantBaseline="central" style={{ fontFamily:"DM Mono,monospace", fontSize:20, fontWeight:700, fill:'#00D26A', transform:'rotate(-135deg)', transformOrigin:'40px 40px' }}>86</text>
              </svg>
              <div>
                <div style={{ fontFamily:"Syne,sans-serif", fontSize:32, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.04em' }}>NVDA</div>
                <div style={{ fontSize:12, color:'#404055', marginBottom:4 }}>NVIDIA Corporation</div>
                <Sparkline color="#00D26A" up={true}/>
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:5, marginBottom:16 }}>
              {['EPS growth : +96%','Accumulation institutionnelle','Momentum breakout'].map((s,i)=>(
                <div key={i} style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#E8E8F0' }}>
                  <span style={{ color:'#00D26A', fontSize:9 }}>+</span>{s}
                </div>
              ))}
            </div>
            {/* Social proof live */}
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14, padding:'8px 0', borderTop:'1px solid #1A1A2E' }}>
              <span style={{ fontSize:10, color:'#404055', fontFamily:"DM Mono,monospace" }}>👁 {liveCount} regardent</span>
              <span style={{ fontSize:10, color:'#5B4FE8', fontFamily:"DM Mono,monospace" }}>🔓 {unlockedCount} débloqué cette heure</span>
            </div>
            <button onClick={()=>router.push('/stocks/NVDA')}
              style={{ width:'100%', padding:'11px', background:'linear-gradient(135deg,#00D26A,#00b85c)', border:'none', borderRadius:10, color:'#000', fontSize:13, fontWeight:700, cursor:'pointer', boxShadow:'0 0 20px #00D26A33' }}>
              Débloquer avant le mouvement →
            </button>
          </div>

          {/* Floating cards */}
          <FloatingCard style={{ top:20, right:0, animation:'float1 4s ease-in-out infinite' }}>
            <div style={{ fontSize:9, color:'#404055', fontFamily:"DM Mono,monospace", marginBottom:4 }}>LLY · Score 88</div>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:14, fontWeight:700, color:'#00D26A', fontFamily:"DM Mono,monospace" }}>+27%</span>
              <Sparkline color="#00D26A" up={true}/>
            </div>
            <div style={{ fontSize:9, color:'#00D26A', marginTop:2, fontFamily:"DM Mono,monospace" }}>il y a 6 semaines</div>
          </FloatingCard>

          <FloatingCard style={{ bottom:60, left:0, animation:'float2 5s ease-in-out infinite' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#EF4444', animation:'glow 1.2s infinite', flexShrink:0 }}/>
              <span style={{ fontSize:9, color:'#f87171', fontFamily:"DM Mono,monospace", fontWeight:600 }}>3 ALERTES URGENTES</span>
            </div>
            <div style={{ fontSize:11, color:'#E8E8F0' }}>Earnings surprise détecté</div>
            <div style={{ fontSize:9, color:'#404055', marginTop:2, fontFamily:"DM Mono,monospace" }}>NVDA · LLY · AVGO</div>
          </FloatingCard>

          <FloatingCard style={{ top:'40%', right:-20, animation:'float3 3.5s ease-in-out infinite' }}>
            <div style={{ fontSize:9, color:'#5B4FE8', fontFamily:"DM Mono,monospace", marginBottom:4 }}>🏦 SMART MONEY</div>
            <div style={{ fontSize:12, fontWeight:700, color:'#FAFAFA' }}>Achat institutionnel</div>
            <div style={{ fontSize:9, color:'#404055', fontFamily:"DM Mono,monospace" }}>AVGO +188% EPS</div>
          </FloatingCard>
        </div>
      </section>

      {/* STATS STRIP */}
      <section style={{ background:'#080810', borderTop:'1px solid #1A1A2E', borderBottom:'1px solid #1A1A2E', padding:'32px 48px' }}>
        <div style={{ maxWidth:1000, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:24 }}>
          {SOCIAL.map((s,i)=>(
            <div key={i} style={{ textAlign:'center' }}>
              <div style={{ fontFamily:"Syne,sans-serif", fontSize:34, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.03em', marginBottom:4 }}>{s.n}</div>
              <div style={{ fontSize:12, color:'#404055' }}>{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PROOF SECTION */}
      <section style={{ padding:'80px 48px' }}>
        <div style={{ maxWidth:1000, margin:'0 auto' }}>
          <div style={{ fontSize:9, fontFamily:"DM Mono,monospace", color:'#404055', letterSpacing:'.1em', textTransform:'uppercase', textAlign:'center', marginBottom:10 }}>Backtest · Signaux passés</div>
          <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:36, fontWeight:800, color:'#FAFAFA', textAlign:'center', letterSpacing:'-.03em', marginBottom:10 }}>
            Des signaux qui ont prouvé leur valeur
          </h2>
          <p style={{ fontSize:14, color:'#404055', textAlign:'center', marginBottom:48 }}>Signal détecté → Momentum confirmé → Retour chiffré</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
            {PROOF.map((p,i)=>(
              <div key={i} style={{ background:'#080810', border:`1px solid ${p.color}18`, borderRadius:18, padding:'22px 22px', cursor:'pointer', transition:'all .2s', animation:`fadeUp .5s ease ${i*.1}s both`, opacity:0 }}
                onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor=p.color+'44';d.style.transform='translateY(-4px)';d.style.boxShadow=`0 16px 48px ${p.color}12`;}}
                onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.borderColor=p.color+'18';d.style.transform='translateY(0)';d.style.boxShadow='none';}}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                  <div style={{ fontFamily:"DM Mono,monospace", fontSize:12, fontWeight:700, color:p.color, background:`${p.color}12`, border:`1px solid ${p.color}33`, padding:'3px 10px', borderRadius:12 }}>{p.ticker}</div>
                  <div style={{ fontSize:10, color:'#303045', fontFamily:"DM Mono,monospace" }}>{p.when}</div>
                </div>
                <div style={{ fontSize:13, color:'#aaaacc', marginBottom:14, lineHeight:1.5 }}>{p.event}</div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
                  <div>
                    <div style={{ fontFamily:"Syne,sans-serif", fontSize:36, fontWeight:800, color:p.color }}>{p.result}</div>
                    <div style={{ fontSize:10, color:'#404055', fontFamily:"DM Mono,monospace" }}>en {p.days}</div>
                  </div>
                  <Sparkline color={p.color} up={true}/>
                </div>
              </div>
            ))}
          </div>
          <p style={{ fontSize:10, color:'#252535', textAlign:'center', marginTop:16, fontFamily:"DM Mono,monospace" }}>Performances simulées sur données historiques · Les résultats futurs peuvent différer</p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding:'64px 48px', background:'#080810', borderTop:'1px solid #1A1A2E', borderBottom:'1px solid #1A1A2E' }}>
        <div style={{ maxWidth:960, margin:'0 auto' }}>
          <div style={{ fontSize:9, fontFamily:"DM Mono,monospace", color:'#404055', letterSpacing:'.1em', textTransform:'uppercase', textAlign:'center', marginBottom:10 }}>Processus</div>
          <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:32, fontWeight:800, color:'#FAFAFA', textAlign:'center', letterSpacing:'-.03em', marginBottom:8 }}>Un score. Une décision.</h2>
          <p style={{ fontSize:14, color:'#404055', textAlign:'center', marginBottom:48, maxWidth:440, margin:'0 auto 48px' }}>On analyse. On détecte. Tu agis avant les autres.</p>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:32 }}>
            {[
              { n:'01', e:'🔍', t:'On scanne', d:'30 actions US analysées en continu. FRED, SEC EDGAR, Alpha Vantage. 5 piliers quantitatifs.' },
              { n:'02', e:'⚡', t:'On détecte', d:'Convergence momentum + institutionnels + fondamentaux = signal fort. Score 0–100.' },
              { n:'03', e:'🎯', t:'Tu agis tôt', d:'Signal clair, raison simple, point d\'entrée. Avant que le marché réagisse.' },
            ].map(s=>(
              <div key={s.n} style={{ background:'rgba(255,255,255,.02)', border:'1px solid #1A1A2E', borderRadius:16, padding:'24px', transition:'border-color .15s' }}
                onMouseEnter={e=>(e.currentTarget as HTMLDivElement).style.borderColor='#5B4FE833'}
                onMouseLeave={e=>(e.currentTarget as HTMLDivElement).style.borderColor='#1A1A2E'}>
                <div style={{ fontFamily:"DM Mono,monospace", fontSize:11, color:'#5B4FE844', marginBottom:10 }}>{s.n}</div>
                <div style={{ fontSize:28, marginBottom:10 }}>{s.e}</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontSize:16, fontWeight:700, color:'#FAFAFA', marginBottom:8 }}>{s.t}</div>
                <div style={{ fontSize:12, color:'#404055', lineHeight:1.7 }}>{s.d}</div>
              </div>
            ))}
          </div>

          {/* 5 piliers mini */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:8 }}>
            {[['📊','Fondamentaux'],['⚡','Momentum'],['🏦','Institutionnels'],['🎯','Catalyseurs'],['💎','Profitabilité']].map(([e,l])=>(
              <div key={l} style={{ background:'rgba(255,255,255,.02)', border:'1px solid #1A1A2E', borderRadius:12, padding:'14px 12px', textAlign:'center' }}>
                <div style={{ fontSize:20, marginBottom:6 }}>{e}</div>
                <div style={{ fontSize:11, color:'#aaaacc', fontWeight:500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLAYLISTS */}
      <section style={{ padding:'64px 48px' }}>
        <div style={{ maxWidth:1000, margin:'0 auto' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:28 }}>
            <div>
              <div style={{ fontSize:9, fontFamily:"DM Mono,monospace", color:'#404055', letterSpacing:'.1em', textTransform:'uppercase', marginBottom:8 }}>Stratégies curation IA</div>
              <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:26, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.03em' }}>Explorez par stratégie</h2>
            </div>
            <button onClick={()=>router.push('/playlists')} style={{ background:'none', border:'1px solid #1A1A2E', borderRadius:10, padding:'7px 14px', color:'#404055', fontSize:12, cursor:'pointer' }}>Voir tout →</button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10 }}>
            {[
              {id:'ai-boom',           n:'AI Explosion',      e:'🤖', g:'linear-gradient(135deg,#4338ca,#7c3aed)', t:'High Growth'},
              {id:'dividend-machines', n:'Compounders',        e:'💰', g:'linear-gradient(135deg,#065f46,#0f766e)', t:'Low Risk'},
              {id:'recession-safe',    n:'Crisis Winners',     e:'🛡️', g:'linear-gradient(135deg,#1e3a8a,#0e7490)', t:'Défensif'},
              {id:'smart-money',       n:'Smart Money',        e:'🏦', g:'linear-gradient(135deg,#78350f,#b45309)', t:'Instit.'},
              {id:'high-conviction',   n:'High Conviction',    e:'🎯', g:'linear-gradient(135deg,#881337,#be123c)', t:'Premium'},
            ].map(p=>(
              <div key={p.id} onClick={()=>router.push('/playlists/'+p.id)}
                style={{ background:p.g, borderRadius:16, padding:'18px 14px', cursor:'pointer', position:'relative', overflow:'hidden', transition:'all .2s' }}
                onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='translateY(-4px) scale(1.03)';d.style.boxShadow='0 20px 40px #0008';}}
                onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='translateY(0) scale(1)';d.style.boxShadow='none';}}>
                <div style={{ position:'absolute', inset:'-1px', borderRadius:16, border:'1px solid rgba(255,255,255,.15)', pointerEvents:'none' }}/>
                <div style={{ fontSize:26, marginBottom:10 }}>{p.e}</div>
                <div style={{ fontSize:9, fontFamily:"DM Mono,monospace", color:'rgba(255,255,255,.6)', background:'rgba(255,255,255,.12)', padding:'2px 7px', borderRadius:20, display:'inline-block', marginBottom:7 }}>{p.t}</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontSize:13, fontWeight:700, color:'#fff', marginBottom:4 }}>{p.n}</div>
                <div style={{ fontSize:9, color:'rgba(255,255,255,.35)', fontFamily:"DM Mono,monospace" }}>10 actions →</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section style={{ padding:'80px 48px', background:'#080810', borderTop:'1px solid #1A1A2E' }}>
        <div style={{ maxWidth:580, margin:'0 auto', textAlign:'center' }}>
          {/* Live indicator */}
          <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(239,68,68,.06)', border:'1px solid rgba(239,68,68,.2)', borderRadius:20, padding:'5px 14px', marginBottom:24 }}>
            <span style={{ width:5, height:5, borderRadius:'50%', background:'#EF4444', animation:'glow 1.2s infinite' }}/>
            <span style={{ fontSize:10, fontFamily:"DM Mono,monospace", color:'#f87171', fontWeight:600 }}>3 SIGNAUX URGENTS EN CE MOMENT</span>
          </div>
          <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:40, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.04em', lineHeight:1.1, marginBottom:14 }}>
            L'avantage que vous cherchez
            <span style={{ display:'block', background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              existe déjà.
            </span>
          </h2>
          <p style={{ fontSize:14, color:'#404055', lineHeight:1.8, marginBottom:28 }}>Chaque seconde, le marché intègre de nouvelles informations. Boldinvest vous les donne avant tout le monde.</p>
          <button onClick={()=>router.push('/dashboard')}
            style={{ padding:'15px 40px', background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)', border:'none', borderRadius:14, color:'#fff', fontSize:15, fontWeight:700, cursor:'pointer', boxShadow:'0 0 48px #5B4FE833', marginBottom:14, transition:'all .15s' }}
            onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.transform='scale(1.03)';b.style.boxShadow='0 0 64px #5B4FE855';}}
            onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.transform='scale(1)';b.style.boxShadow='0 0 48px #5B4FE833';}}>
            Commencer maintenant — c'est gratuit →
          </button>
          <div style={{ fontSize:10, color:'#303045', fontFamily:"DM Mono,monospace" }}>Essai 7 jours Pro inclus · Sans carte · Annulation libre</div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop:'1px solid #1A1A2E', padding:'24px 48px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ fontFamily:"Syne,sans-serif", fontSize:12, fontWeight:700, color:'#252535' }}>Boldinvest</div>
        <div style={{ display:'flex', gap:20 }}>
          {[['Tarifs','/pricing'],['Playlists','/playlists'],['Alertes','/alertes']].map(([l,h])=>(
            <button key={l} onClick={()=>router.push(h)} style={{ background:'none', border:'none', color:'#252535', fontSize:11, cursor:'pointer', fontFamily:"DM Sans,sans-serif" }}>{l}</button>
          ))}
        </div>
        <div style={{ fontSize:10, color:'#1A1A2E', fontFamily:"DM Mono,monospace" }}>Données informatives uniquement</div>
      </footer>

      <style>{`
        @keyframes glow { 0%,100%{opacity:.4} 50%{opacity:1} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes float1 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes float2 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes float3 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
      `}</style>
    </div>
  );
}
