'use client';
import { useEffect, useState } from 'react';
const PHRASES = ['Le Spotify des investissements','Scores quantitatifs en temps réel','Données hedge fund pour le retail','NVDA · ASML · AMD · LLY'];
export default function HeroBanner() {
  const [phrase, setPhrase] = useState(0);
  const [op, setOp] = useState(1);
  useEffect(() => {
    const i = setInterval(() => {
      setOp(0);
      setTimeout(() => { setPhrase(p => (p+1)%PHRASES.length); setOp(1); }, 400);
    }, 3000);
    return () => clearInterval(i);
  }, []);
  return (
    <div style={{ marginBottom:52, position:'relative', padding:'36px 0 28px' }}>
      <div style={{ position:'absolute', inset:0, zIndex:0, backgroundImage:'radial-gradient(circle, #2a2a3e 1px, transparent 1px)',
        backgroundSize:'28px 28px', opacity:.25, borderRadius:20 }} />
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ marginBottom:16 }}>
          <span style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#6366f115', color:'#818cf8',
            fontSize:11, fontWeight:600, padding:'4px 12px', borderRadius:20, border:'1px solid #6366f133' }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:'#6366f1', display:'inline-block',
              boxShadow:'0 0 8px #6366f1', animation:'bdot 2s infinite' }} />
            BETA · Données temps réel
          </span>
        </div>
        <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'clamp(36px,6vw,64px)', fontWeight:700,
          margin:'0 0 12px', lineHeight:1.05, background:'linear-gradient(135deg,#f0f0ff 0%,#a5b4fc 50%,#6366f1 100%)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Boldinvest</h1>
        <p style={{ fontSize:18, color:'#8888aa', margin:'0 0 24px', height:28, opacity:op, transition:'opacity .35s ease' }}>{PHRASES[phrase]}</p>
        <div style={{ display:'flex', gap:24, flexWrap:'wrap' }}>
          {[['30','Actions US'],['5','Playlists'],['6','Types alertes'],['3','Sources data']].map(([n,l]) => (
            <div key={l} style={{ textAlign:'center' }}>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700,
                background:'linear-gradient(135deg,#6366f1,#a5b4fc)', WebkitBackgroundClip:'text',
                WebkitTextFillColor:'transparent', backgroundClip:'text' }}>{n}</div>
              <div style={{ fontSize:11, color:'#55556a' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes bdot{0%,100%{box-shadow:0 0 0 0 #6366f166}50%{box-shadow:0 0 0 6px transparent}}`}</style>
    </div>
  );
}
