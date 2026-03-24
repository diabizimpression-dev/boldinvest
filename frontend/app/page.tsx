'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const LIVE_DATA = [
  { t: 'NVDA', s: 86, c: '#00D26A', d: '+96%' },
  { t: 'LLY',  s: 86, c: '#00D26A', d: '+51%' },
  { t: 'AVGO', s: 76, c: '#4F8EF7', d: '+188%' },
  { t: 'AMD',  s: 69, c: '#4F8EF7', d: '+217%' },
  { t: 'MSFT', s: 76, c: '#4F8EF7', d: '+60%' },
  { t: 'GOOGL',s: 41, c: '#F59E0B', d: '+31%' },
  { t: 'ASML', s: 21, c: '#EF4444', d: '+4.9%' },
  { t: 'JPM',  s: 14, c: '#EF4444', d: 'N/A' },
];

function ScoreRing({ score, color, size = 56, stroke = 5 }: { score: number; color: string; size?: number; stroke?: number }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ * 0.75;
  const cx = size / 2;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(135deg)', flexShrink: 0 }}>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="#ffffff08" strokeWidth={stroke}
        strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeLinecap="round" />
      <circle cx={cx} cy={cx} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${filled} ${circ - filled}`} strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 6px ${color}88)` }} />
      <text x={cx} y={cx + 0.5} textAnchor="middle" dominantBaseline="central"
        style={{ fontFamily: 'DM Mono, monospace', fontSize: size * 0.25, fontWeight: 700, fill: color, transform: 'rotate(-135deg)', transformOrigin: `${cx}px ${cx}px` }}>
        {score}
      </text>
    </svg>
  );
}

export default function Landing() {
  const router = useRouter();
  const [tick, setTick] = useState(0);
  const [nav, setNav] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setTimeout(() => setLoaded(true), 100); }, []);
  useEffect(() => {
    const i = setInterval(() => setTick(p => (p + 1) % LIVE_DATA.length), 2400);
    return () => clearInterval(i);
  }, []);
  useEffect(() => {
    const fn = () => setNav(window.scrollY > 40);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const current = LIVE_DATA[tick];

  return (
    <div style={{ background: '#050508', color: '#E8E8F0', fontFamily: 'DM Sans, sans-serif', minHeight: '100vh', overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #2a2a3e; border-radius: 2px; }
        
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes ticker { from { transform:translateX(0); } to { transform:translateX(-50%); } }
        @keyframes glow { 0%,100%{opacity:.6} 50%{opacity:1} }
        @keyframes scan { 0%{top:0} 100%{top:100%} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        
        .fade-up { animation: fadeUp 0.7s ease forwards; }
        .fade-in { animation: fadeIn 0.5s ease forwards; }
        .d1 { animation-delay: 0.1s; opacity:0; }
        .d2 { animation-delay: 0.25s; opacity:0; }
        .d3 { animation-delay: 0.4s; opacity:0; }
        .d4 { animation-delay: 0.55s; opacity:0; }
        .d5 { animation-delay: 0.7s; opacity:0; }
        
        .card-hover { transition: border-color .2s, transform .2s; }
        .card-hover:hover { border-color: rgba(95,79,232,.4) !important; transform: translateY(-3px); }
        
        .btn-primary { background: linear-gradient(135deg,#5B4FE8,#7C6FF0); color:#fff; border:none; cursor:pointer; 
          padding:13px 28px; border-radius:10px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:600;
          box-shadow:0 0 30px #5B4FE844; transition:all .2s; letter-spacing:.02em; }
        .btn-primary:hover { transform:translateY(-1px); box-shadow:0 0 50px #5B4FE866; }
        .btn-ghost { background:transparent; color:#9090AA; border:1px solid #1E1E2E; cursor:pointer;
          padding:12px 24px; border-radius:10px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:500;
          transition:all .2s; }
        .btn-ghost:hover { color:#E8E8F0; border-color:#5B4FE844; }
      `}</style>

      {/* Ambient background */}
      <div style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none' }}>
        <div style={{ position:'absolute', top:'-20%', right:'-10%', width:'60vw', height:'60vw', borderRadius:'50%',
          background:'radial-gradient(circle, #5B4FE812 0%, transparent 65%)', filter:'blur(40px)' }} />
        <div style={{ position:'absolute', top:'30%', left:'-15%', width:'50vw', height:'50vw', borderRadius:'50%',
          background:'radial-gradient(circle, #00D26A08 0%, transparent 65%)', filter:'blur(60px)' }} />
        <div style={{ position:'absolute', bottom:'10%', right:'20%', width:'30vw', height:'30vw', borderRadius:'50%',
          background:'radial-gradient(circle, #4F8EF710 0%, transparent 65%)', filter:'blur(50px)' }} />
        {/* Grid */}
        <div style={{ position:'absolute', inset:0,
          backgroundImage:'linear-gradient(#ffffff04 1px,transparent 1px),linear-gradient(90deg,#ffffff04 1px,transparent 1px)',
          backgroundSize:'60px 60px' }} />
      </div>

      {/* Ticker tape */}
      <div style={{ position:'relative', zIndex:10, background:'#0A0A12', borderBottom:'1px solid #1E1E2E',
        overflow:'hidden', height:36, display:'flex', alignItems:'center' }}>
        <div ref={tickerRef} style={{ display:'flex', gap:0, animation:'ticker 30s linear infinite', whiteSpace:'nowrap' }}>
          {[...LIVE_DATA, ...LIVE_DATA, ...LIVE_DATA].map((d, i) => (
            <span key={i} style={{ padding:'0 24px', fontSize:11, fontFamily:'DM Mono,monospace', color:'#55556a',
              borderRight:'1px solid #1E1E2E', display:'inline-flex', alignItems:'center', gap:8, height:36 }}>
              <span style={{ color: d.c, fontWeight:600 }}>{d.t}</span>
              <span>score {d.s}</span>
              <span style={{ color: d.c }}>{d.d}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Navbar */}
      <header style={{ position:'sticky', top:0, zIndex:50, transition:'all .3s',
        background: nav ? 'rgba(5,5,8,0.92)' : 'transparent',
        borderBottom: nav ? '1px solid #1E1E2E' : '1px solid transparent',
        backdropFilter: nav ? 'blur(20px)' : 'none' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 32px', display:'flex', alignItems:'center', justifyContent:'space-between', height:60 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:30, height:30, borderRadius:8,
              background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 0 16px #5B4FE844' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
            </div>
            <span style={{ fontFamily:'Syne,sans-serif', fontSize:17, fontWeight:700, letterSpacing:'-.02em', color:'#FAFAFA' }}>Boldinvest</span>
            <span style={{ fontSize:10, fontWeight:600, color:'#5B4FE8', background:'#5B4FE815',
              padding:'2px 8px', borderRadius:20, border:'1px solid #5B4FE833', letterSpacing:'.05em' }}>BETA</span>
          </div>
          <nav style={{ display:'flex', gap:32, alignItems:'center' }}>
            {['Dashboard','Playlists','Tarifs'].map(l => (
              <a key={l} href={l === 'Dashboard' ? '/dashboard' : '#'}
                style={{ fontSize:13, color:'#606070', textDecoration:'none', fontWeight:500, letterSpacing:'.01em', transition:'color .15s' }}
                onMouseEnter={e=>(e.currentTarget.style.color='#E8E8F0')}
                onMouseLeave={e=>(e.currentTarget.style.color='#606070')}>{l}</a>
            ))}
          </nav>
          <div style={{ display:'flex', gap:10 }}>
            <button className="btn-ghost" onClick={() => router.push('/dashboard')}>Connexion</button>
            <button className="btn-primary" onClick={() => router.push('/dashboard')}>Commencer →</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section style={{ position:'relative', zIndex:1, maxWidth:1200, margin:'0 auto', padding:'100px 32px 80px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:80, alignItems:'center' }}>
        <div>
          {/* Live signal badge */}
          <div className={`fade-up d1 ${loaded?'':'d1'}`} style={{ display:'inline-flex', alignItems:'center', gap:10,
            background:'#0A0A12', border:'1px solid #1E1E2E', borderRadius:40,
            padding:'6px 14px 6px 8px', marginBottom:36 }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, background:'#00D26A12',
              border:'1px solid #00D26A33', borderRadius:20, padding:'3px 10px' }}>
              <span style={{ width:5, height:5, borderRadius:'50%', background:'#00D26A', display:'inline-block',
                animation:'glow 1.5s infinite' }} />
              <span style={{ fontSize:10, fontFamily:'DM Mono,monospace', color:'#00D26A', fontWeight:600 }}>LIVE</span>
            </div>
            <span style={{ fontSize:12, color:'#606070' }}>Signal actif :</span>
            <span style={{ fontSize:12, fontFamily:'DM Mono,monospace', color: current.c, fontWeight:600, transition:'color .3s' }}>
              {current.t} {current.d}
            </span>
          </div>

          {/* Headline */}
          <h1 className={`fade-up d2`} style={{ fontFamily:'Syne,sans-serif', fontSize:'clamp(44px,4vw,64px)',
            fontWeight:800, lineHeight:1.04, letterSpacing:'-.04em', marginBottom:24,
            color:'#FAFAFA' }}>
            Le scoring<br />
            <span style={{ background:'linear-gradient(135deg,#5B4FE8 0%,#8B7FF8 50%,#00D26A 100%)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
              hedge fund
            </span><br />
            pour tous.
          </h1>

          <p className={`fade-up d3`} style={{ fontSize:16, color:'#606070', lineHeight:1.8, marginBottom:40, maxWidth:440, fontWeight:400 }}>
            5 piliers quantitatifs. Données SEC EDGAR, FRED, Alpha Vantage.
            Scores 0–100 en temps réel sur 30 actions US.
          </p>

          <div className={`fade-up d4`} style={{ display:'flex', gap:12, marginBottom:52 }}>
            <button className="btn-primary" onClick={() => router.push('/dashboard')} style={{ fontSize:15, padding:'14px 32px' }}>
              Voir les scores →
            </button>
            <button className="btn-ghost" onClick={() => router.push('/playlists/ai-boom')} style={{ fontSize:15, padding:'14px 24px' }}>
              Playlist AI Boom
            </button>
          </div>

          {/* Micro stats */}
          <div className={`fade-up d5`} style={{ display:'flex', gap:32 }}>
            {[['86/100','Score NVDA'],['30','Actions US'],['3','Sources data']].map(([v,l]) => (
              <div key={l}>
                <div style={{ fontFamily:'DM Mono,monospace', fontSize:22, fontWeight:500, color:'#FAFAFA', letterSpacing:'-.02em' }}>{v}</div>
                <div style={{ fontSize:11, color:'#404055', marginTop:3, letterSpacing:'.04em', textTransform:'uppercase', fontWeight:500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live score cards */}
        <div className="fade-in d3" style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {LIVE_DATA.slice(0, 5).map((d, i) => (
            <div key={d.t} className="card-hover" onClick={() => router.push(`/stocks/${d.t}`)}
              style={{ background:'#0A0A12', border:'1px solid #1E1E2E', borderRadius:14,
                padding:'14px 20px', display:'flex', alignItems:'center', gap:16, cursor:'pointer',
                animation:`fadeUp .5s ease ${0.1 + i * 0.08}s both`, opacity:0 }}>
              <ScoreRing score={d.s} color={d.c} size={52} stroke={4} />
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'baseline', gap:8 }}>
                  <span style={{ fontFamily:'Syne,sans-serif', fontSize:17, fontWeight:700, color:'#FAFAFA', letterSpacing:'-.02em' }}>{d.t}</span>
                  <span style={{ fontSize:11, fontFamily:'DM Mono,monospace', color: d.c, fontWeight:600 }}>{d.d}</span>
                </div>
                <div style={{ marginTop:6, height:3, background:'#1E1E2E', borderRadius:2, overflow:'hidden' }}>
                  <div style={{ height:3, width:`${d.s}%`, background:`linear-gradient(90deg,${d.c}44,${d.c})`, borderRadius:2, transition:'width .8s ease' }} />
                </div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:11, color:'#404055', fontFamily:'DM Mono,monospace' }}>score</div>
                <div style={{ fontSize:20, fontFamily:'DM Mono,monospace', fontWeight:500, color: d.c }}>{d.s}</div>
              </div>
            </div>
          ))}

          {/* Macro badge */}
          <div style={{ background:'#00D26A08', border:'1px solid #00D26A22', borderRadius:14, padding:'14px 20px',
            display:'flex', alignItems:'center', gap:14, marginTop:4 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:'#00D26A15',
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>📈</div>
            <div>
              <div style={{ fontSize:12, fontWeight:600, color:'#00D26A', fontFamily:'Syne,sans-serif' }}>Expansion économique</div>
              <div style={{ fontSize:11, color:'#404055', marginTop:2, fontFamily:'DM Mono,monospace' }}>
                FRED live · CPI 327.46 · Fed 3.64% · Confiance 82%
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Separator */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 32px' }}>
        <div style={{ height:1, background:'linear-gradient(90deg,transparent,#1E1E2E 20%,#1E1E2E 80%,transparent)' }} />
      </div>

      {/* Features grid */}
      <section style={{ position:'relative', zIndex:1, maxWidth:1200, margin:'0 auto', padding:'80px 32px' }}>
        <div style={{ textAlign:'center', marginBottom:56 }}>
          <div style={{ display:'inline-block', fontSize:11, fontFamily:'DM Mono,monospace', color:'#5B4FE8',
            background:'#5B4FE812', border:'1px solid #5B4FE833', borderRadius:20,
            padding:'4px 14px', marginBottom:20, letterSpacing:'.08em', textTransform:'uppercase' }}>Fonctionnalités</div>
          <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:'clamp(28px,3vw,42px)', fontWeight:800,
            letterSpacing:'-.04em', color:'#FAFAFA', lineHeight:1.1, marginBottom:14 }}>
            La puissance des hedge funds.<br />
            <span style={{ color:'#404055' }}>L'interface de Spotify.</span>
          </h2>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
          {[
            { icon:'◎', title:'Score 0–100', desc:'5 piliers pondérés : fondamentaux, profitabilité, momentum, institutionnels, catalyseurs. Redistribution automatique.', accent:'#5B4FE8' },
            { icon:'⬡', title:'Données temps réel', desc:'Alpha Vantage, FRED, SEC EDGAR. Régime macro détecté automatiquement. CPI, Fed rate, GDP, chômage.', accent:'#00D26A' },
            { icon:'◈', title:'Signaux hedge fund', desc:'Insiders Form 4 en temps réel, flux institutionnels, short interest, options signal.', accent:'#4F8EF7' },
            { icon:'♪', title:'5 Playlists', desc:'AI Boom, Dividend Machines, Recession Safe, Smart Money, High Conviction. 10 actions scorées chacune.', accent:'#F59E0B' },
            { icon:'◉', title:'6 types d\'alertes', desc:'Short squeeze, earnings surprise, insider buying, flux institutionnel, narrative momentum, score breakout.', accent:'#EF4444' },
            { icon:'◬', title:'Régime macro adaptatif', desc:'Les poids s\'adaptent au cycle économique. Expansion → Tech. Récession → Health Care, Staples.', accent:'#A78BFA' },
          ].map((f, i) => (
            <div key={f.title} className="card-hover"
              style={{ background:'#080810', border:'1px solid #1E1E2E', borderRadius:16, padding:'28px 24px',
                animation:`fadeUp .5s ease ${0.1 + i * 0.05}s both`, opacity:0 }}>
              <div style={{ fontSize:24, color: f.accent, marginBottom:16, filter:`drop-shadow(0 0 8px ${f.accent}66)` }}>{f.icon}</div>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:16, fontWeight:700, color:'#FAFAFA',
                letterSpacing:'-.02em', marginBottom:10 }}>{f.title}</div>
              <div style={{ fontSize:13, color:'#404055', lineHeight:1.75, fontWeight:400 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Separator */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 32px' }}>
        <div style={{ height:1, background:'linear-gradient(90deg,transparent,#1E1E2E 20%,#1E1E2E 80%,transparent)' }} />
      </div>

      {/* CTA */}
      <section style={{ position:'relative', zIndex:1, padding:'100px 32px', textAlign:'center' }}>
        <div style={{ maxWidth:560, margin:'0 auto' }}>
          <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:'clamp(32px,3vw,48px)', fontWeight:800,
            letterSpacing:'-.04em', color:'#FAFAFA', marginBottom:16, lineHeight:1.08 }}>
            Commencez<br />gratuitement.
          </h2>
          <p style={{ fontSize:15, color:'#404055', marginBottom:40, lineHeight:1.8 }}>
            Scores en temps réel. Alertes automatiques. Playlists thématiques.<br />
            Aucune carte bancaire requise.
          </p>
          <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
            <button className="btn-primary" onClick={() => router.push('/dashboard')}
              style={{ fontSize:15, padding:'14px 36px', borderRadius:12 }}>
              Voir le dashboard →
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ position:'relative', zIndex:1, borderTop:'1px solid #1E1E2E', padding:'28px 32px' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontFamily:'Syne,sans-serif', fontSize:14, fontWeight:700, color:'#FAFAFA' }}>Boldinvest</span>
            <span style={{ fontSize:11, color:'#2a2a3e' }}>·</span>
            <span style={{ fontSize:12, color:'#404055' }}>Données éducatives uniquement</span>
          </div>
          <div style={{ display:'flex', gap:24 }}>
            {['Dashboard','AI Boom','NVDA','LLY'].map(l => (
              <a key={l} href={l === 'Dashboard' ? '/dashboard' : l.length <= 4 ? `/stocks/${l}` : `/playlists/ai-boom`}
                style={{ fontSize:12, color:'#404055', textDecoration:'none', transition:'color .15s' }}
                onMouseEnter={e=>(e.currentTarget.style.color='#E8E8F0')}
                onMouseLeave={e=>(e.currentTarget.style.color='#404055')}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
