'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const STEPS = [
  {
    id: 'hook',
    title: 'Signal haute confiance détecté',
    sub: 'Une opportunité en phase précoce vient d\'apparaître',
    cta: 'Voir le signal →',
    type: 'hook'
  },
  {
    id: 'profile',
    title: 'Quel type d\'investisseur êtes-vous ?',
    sub: 'Personnalisation en 2 secondes',
    cta: 'Continuer →',
    type: 'profile'
  },
  {
    id: 'signal',
    title: null,
    sub: null,
    cta: 'Débloquer ce signal →',
    type: 'signal'
  },
  {
    id: 'paywall',
    title: 'Ce signal est déjà en mouvement',
    sub: 'Fenêtre d\'entrée peut se fermer bientôt',
    cta: 'Débloquer maintenant →',
    type: 'paywall'
  },
];

const PROFILES = ['Investisseur long terme','Trader actif','Débutant curieux','Professionnel'];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState('');
  const current = STEPS[step];
  const progress = ((step+1)/STEPS.length)*100;

  const next = () => {
    if (step < STEPS.length - 1) setStep(s=>s+1);
    else router.push('/dashboard');
  };

  return (
    <div style={{ minHeight:'100vh', background:'#050508', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontFamily:"DM Sans,sans-serif", color:'#E8E8F0', padding:24 }}>

      {/* Progress */}
      <div style={{ width:'100%', maxWidth:480, marginBottom:32 }}>
        <div style={{ height:2, background:'#1A1A2E', borderRadius:2, overflow:'hidden' }}>
          <div style={{ height:2, width:`${progress}%`, background:'linear-gradient(90deg,#5B4FE8,#7C6FF0)', borderRadius:2, transition:'width .4s ease' }}/>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:8 }}>
          <span style={{ fontSize:10, color:'#303045', fontFamily:"DM Mono,monospace" }}>Étape {step+1}/{STEPS.length}</span>
          <button onClick={()=>router.push('/dashboard')} style={{ background:'none', border:'none', fontSize:10, color:'#303045', cursor:'pointer', fontFamily:"DM Mono,monospace" }}>Passer →</button>
        </div>
      </div>

      <div style={{ width:'100%', maxWidth:480, animation:'fadeUp .3s ease' }}>

        {/* HOOK */}
        {current.type==='hook' && (
          <div style={{ textAlign:'center' }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(0,210,106,.06)', border:'1px solid rgba(0,210,106,.18)', borderRadius:20, padding:'6px 16px', marginBottom:24 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#00D26A', animation:'glow 1.5s infinite' }}/>
              <span style={{ fontSize:11, fontFamily:"DM Mono,monospace", color:'#00D26A', fontWeight:600, letterSpacing:'.06em' }}>SIGNAL LIVE DÉTECTÉ</span>
            </div>
            <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:36, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.04em', marginBottom:12, lineHeight:1.1 }}>
              {current.title}
            </h1>
            <p style={{ fontSize:15, color:'#404055', marginBottom:32 }}>{current.sub}</p>
            <div style={{ background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.07)', borderRadius:16, padding:20, marginBottom:28 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
                <span style={{ fontFamily:"Syne,sans-serif", fontSize:28, fontWeight:800, color:'#FAFAFA' }}>NVDA</span>
                <span style={{ fontSize:11, fontFamily:"DM Mono,monospace", color:'#00D26A', background:'rgba(0,210,106,.1)', padding:'3px 10px', borderRadius:20 }}>STRONG BUY</span>
              </div>
              <div style={{ fontSize:13, color:'#aaaacc', marginBottom:8 }}>Score 86 · Détecté il y a 2h · Toujours tôt</div>
              <div style={{ fontSize:12, color:'#00D26A' }}>+ Accumulation institutionnelle détectée</div>
            </div>
          </div>
        )}

        {/* PROFILE */}
        {current.type==='profile' && (
          <div style={{ textAlign:'center' }}>
            <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:30, fontWeight:800, color:'#FAFAFA', letterSpacing:'-.04em', marginBottom:8 }}>{current.title}</h1>
            <p style={{ fontSize:14, color:'#404055', marginBottom:28 }}>{current.sub}</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:28 }}>
              {PROFILES.map(p=>(
                <button key={p} onClick={()=>setProfile(p)}
                  style={{ padding:'14px', background:profile===p?'rgba(91,79,232,.15)':'rgba(255,255,255,.03)', border:`1px solid ${profile===p?'#5B4FE8':'rgba(255,255,255,.07)'}`, borderRadius:12, color:profile===p?'#A78BFA':'#aaaacc', fontSize:13, fontWeight:profile===p?600:400, cursor:'pointer', transition:'all .15s' }}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SIGNAL MODAL */}
        {current.type==='signal' && (
          <div>
            <div style={{ fontSize:9, fontFamily:"DM Mono,monospace", color:'#5B4FE8', letterSpacing:'.12em', textTransform:'uppercase', marginBottom:10, textAlign:'center' }}>Signal haute confiance</div>
            <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:26, fontWeight:800, color:'#FAFAFA', textAlign:'center', marginBottom:6 }}>NVDA se prépare à un breakout</h2>
            <p style={{ fontSize:11, color:'#00D26A', textAlign:'center', marginBottom:20, fontFamily:"DM Mono,monospace" }}>Score 86 · il y a 2h · Smart money en mouvement</p>
            <div style={{ display:'flex', flexDirection:'column', gap:7, marginBottom:16 }}>
              {['EPS growth fort : +96%','Accumulation institutionnelle spike','Momentum breakout confirmé'].map((s,i)=>(
                <div key={i} style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.07)', borderRadius:10, padding:'10px 14px' }}>
                  <span style={{ color:'#00D26A', fontSize:11 }}>+</span>
                  <span style={{ fontSize:13, color:'#E8E8F0' }}>{s}</span>
                </div>
              ))}
            </div>
            <div style={{ background:'rgba(0,210,106,.06)', border:'1px solid rgba(0,210,106,.2)', borderRadius:10, padding:'10px 14px', marginBottom:14, textAlign:'center' }}>
              <span style={{ fontSize:12, color:'#00D26A', fontFamily:"DM Mono,monospace" }}>Signaux similaires : retour moyen <strong>+18.4%</strong> en 7 jours</span>
            </div>
            {/* Données floutées */}
            <div style={{ position:'relative', marginBottom:14 }}>
              <div style={{ filter:'blur(7px)', userSelect:'none', background:'#0d0d1a', border:'1px solid #1A1A2E', borderRadius:12, padding:'14px' }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, textAlign:'center' }}>
                  {[["Entrée","$842.50"],["Objectif","$910"],["Confiance","92%"]].map(([l,v])=>(
                    <div key={l}><div style={{ fontSize:9, color:'#404055', marginBottom:3 }}>{l}</div><div style={{ fontSize:16, fontWeight:700, color:'#FAFAFA' }}>{v}</div></div>
                  ))}
                </div>
              </div>
              <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <div style={{ background:'#5B4FE8', borderRadius:10, padding:'7px 16px', fontSize:12, color:'#fff', fontWeight:700 }}>🔒 Accès Pro requis</div>
              </div>
            </div>
          </div>
        )}

        {/* PAYWALL */}
        {current.type==='paywall' && (
          <div style={{ textAlign:'center' }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(239,68,68,.06)', border:'1px solid rgba(239,68,68,.2)', borderRadius:12, padding:'6px 14px', marginBottom:20 }}>
              <span style={{ fontSize:11, color:'#f87171', fontFamily:"DM Mono,monospace", fontWeight:600 }}>⏱ FENÊTRE LIMITÉE</span>
            </div>
            <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:30, fontWeight:800, color:'#FAFAFA', marginBottom:10, letterSpacing:'-.03em' }}>{current.title}</h2>
            <p style={{ fontSize:14, color:'#404055', marginBottom:24 }}>{current.sub}</p>
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:24 }}>
              {['Signaux temps réel entry/exit','Alertes institutionnelles','Accès 5 playlists stratégiques','Score complet 5 piliers'].map((f,i)=>(
                <div key={i} style={{ display:'flex', alignItems:'center', gap:10, background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.06)', borderRadius:10, padding:'10px 14px' }}>
                  <span style={{ color:'#5B4FE8', fontSize:11 }}>✓</span>
                  <span style={{ fontSize:13, color:'#E8E8F0' }}>{f}</span>
                </div>
              ))}
            </div>
            <div style={{ background:'rgba(0,210,106,.05)', border:'1px solid rgba(0,210,106,.15)', borderRadius:10, padding:'8px', marginBottom:20 }}>
              <span style={{ fontSize:11, color:'#00D26A', fontFamily:"DM Mono,monospace" }}>237 utilisateurs regardent ce signal en ce moment</span>
            </div>
          </div>
        )}

        {/* CTA */}
        <button onClick={next}
          style={{ width:'100%', padding:'14px', background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)', border:'none', borderRadius:12, color:'#fff', fontSize:14, fontWeight:700, cursor:'pointer', boxShadow:'0 0 28px #5B4FE844', marginBottom:8, transition:'transform .15s' }}
          onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1.02)'}
          onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1)'}>
          {current.cta}
        </button>
        {step===STEPS.length-1 && (
          <p style={{ fontSize:10, color:'#303045', textAlign:'center', fontFamily:"DM Mono,monospace" }}>Essai 7 jours · Annulation à tout moment · Sans engagement</p>
        )}
      </div>

      <style>{`
        @keyframes glow{0%,100%{opacity:.4}50%{opacity:1}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );
}
