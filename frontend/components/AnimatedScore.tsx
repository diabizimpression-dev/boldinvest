'use client';
import { useEffect, useRef, useState } from 'react';

interface Props { score: number; label?: string; size?: 'sm' | 'lg' | 'xl' }

export default function AnimatedScore({ score, label = '', size = 'lg' }: Props) {
  const [displayed, setDisplayed] = useState(0);
  const animRef = useRef<number>();

  useEffect(() => {
    const safeScore = isNaN(score) ? 0 : Math.min(100, Math.max(0, score));
    const duration = 900;
    const startTime = performance.now();
    const animate = (now: number) => {
      const p = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplayed(Math.round(ease * safeScore));
      if (p < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [score]);

  const cfg = {
    sm: { r:24, cx:32, sz:64,  fsz:14, sw:5 },
    lg: { r:48, cx:56, sz:112, fsz:24, sw:8 },
    xl: { r:64, cx:76, sz:152, fsz:36, sw:10 },
  }[size];

  const safeScore = isNaN(score) ? 0 : Math.min(100, Math.max(0, score));
  const circ = 2 * Math.PI * cfg.r;
  const filled = (displayed / 100) * circ * 0.75;
  
  const color = safeScore >= 80 ? '#00D26A'
    : safeScore >= 65 ? '#4F8EF7'
    : safeScore >= 50 ? '#F59E0B'
    : '#EF4444';

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5, flexShrink:0 }}>
      <svg width={cfg.sz} height={cfg.sz} style={{ transform:'rotate(135deg)' }}>
        <circle cx={cfg.cx} cy={cfg.cx} r={cfg.r} fill="none" stroke="#1A1A2E" strokeWidth={cfg.sw}
          strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeLinecap="round"/>
        <circle cx={cfg.cx} cy={cfg.cx} r={cfg.r} fill="none" stroke={color} strokeWidth={cfg.sw}
          strokeDasharray={`${filled} ${circ - filled}`} strokeLinecap="round"
          style={{ filter:`drop-shadow(0 0 10px ${color}77)`, transition:'stroke-dasharray .1s' }}/>
        <text x={cfg.cx} y={cfg.cx + 1} textAnchor="middle" dominantBaseline="central"
          style={{ fontFamily:"'DM Mono',monospace", fontSize:cfg.fsz, fontWeight:700, fill:color,
            transform:`rotate(-135deg)`, transformOrigin:`${cfg.cx}px ${cfg.cx}px` }}>
          {displayed}
        </text>
      </svg>
      {label && <span style={{ fontSize:11, color:'#404055', textAlign:'center' }}>{label}</span>}
    </div>
  );
}
