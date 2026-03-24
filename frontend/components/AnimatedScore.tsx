'use client';
import { useEffect, useRef, useState } from 'react';
interface Props { score: number; label: string; size?: 'sm' | 'lg' | 'xl' }
export default function AnimatedScore({ score, label, size = 'lg' }: Props) {
  const [displayed, setDisplayed] = useState(0);
  const animRef = useRef<number>();
  useEffect(() => {
    const duration = 900;
    const startTime = performance.now();
    const animate = (now: number) => {
      const p = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const val = Math.round(ease * score); setDisplayed(isNaN(val) ? 0 : val);
      if (p < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [score]);
  const cfg = { sm:{r:28,cx:36,sz:72,fsz:16,sw:7}, lg:{r:54,cx:64,sz:128,fsz:28,sw:10}, xl:{r:72,cx:84,sz:168,fsz:42,sw:12} }[size];
  const circ = 2 * Math.PI * cfg.r;
  const filled = (displayed / 100) * circ * 0.75;
  const color = score>=80?'#22c55e':score>=65?'#3b82f6':score>=50?'#f59e0b':'#ef4444';
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0 }}>
      <svg width={cfg.sz} height={cfg.sz} style={{ transform:'rotate(135deg)' }}>
        <circle cx={cfg.cx} cy={cfg.cx} r={cfg.r} fill="none" stroke="#1e1e2e" strokeWidth={cfg.sw}
          strokeDasharray={circ*0.75 + ' ' + circ*0.25} strokeLinecap="round" />
        <circle cx={cfg.cx} cy={cfg.cx} r={cfg.r} fill="none" stroke={color} strokeWidth={cfg.sw}
          strokeDasharray={filled + ' ' + (circ - filled)} strokeLinecap="round"
          style={{ filter:'drop-shadow(0 0 12px ' + color + '66)' }} />
        <text x={cfg.cx} y={cfg.cx+1} textAnchor="middle" dominantBaseline="central"
          style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:cfg.fsz, fontWeight:700, fill:color,
            transform:'rotate(-135deg)', transformOrigin:cfg.cx+'px '+cfg.cx+'px' }}>
          {displayed}
        </text>
      </svg>
      <span style={{ fontSize:11, color:'#8888aa', textAlign:'center' }}>{label}</span>
    </div>
  );
}
