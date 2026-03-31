
'use client';
import { useEffect, useState } from 'react';
import { getSignal, SIGNAL_CONFIG } from '@/lib/signal';

interface Props {
  score: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
}

const SIZES = {
  sm: { sz:56,  r:22, cx:28, sw:4,  fs:14 },
  md: { sz:80,  r:32, cx:40, sw:5,  fs:18 },
  lg: { sz:120, r:50, cx:60, sw:6,  fs:28 },
  xl: { sz:160, r:66, cx:80, sw:8,  fs:40 },
};

export function ScoreArc({ score, size = 'md', showLabel = false }: Props) {
  const [display, setDisplay] = useState(0);
  const cfg = SIZES[size];
  const signal = getSignal(score);
  const { color } = SIGNAL_CONFIG[signal];

  useEffect(() => {
    let frame: number;
    const start = performance.now();
    const dur = 900;
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(ease * score));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const circ = 2 * Math.PI * cfg.r;
  const filled = (display / 100) * circ * 0.75;

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0 }}>
      <svg width={cfg.sz} height={cfg.sz} style={{ transform:'rotate(135deg)' }}>
        <circle cx={cfg.cx} cy={cfg.cx} r={cfg.r}
          fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={cfg.sw}
          strokeDasharray={`${circ*0.75} ${circ*0.25}`} strokeLinecap="round" />
        <circle cx={cfg.cx} cy={cfg.cx} r={cfg.r}
          fill="none" stroke={color} strokeWidth={cfg.sw}
          strokeDasharray={`${filled} ${circ - filled}`} strokeLinecap="round"
          style={{ filter:`drop-shadow(0 0 ${cfg.sw*2}px ${color}66)`, transition:'stroke-dasharray .05s linear' }} />
        <text x={cfg.cx} y={cfg.cx+1} textAnchor="middle" dominantBaseline="central"
          style={{ fontFamily:'var(--font-mono)', fontSize:cfg.fs, fontWeight:500, fill:color,
            transform:'rotate(-135deg)', transformOrigin:`${cfg.cx}px ${cfg.cx}px` }}>
          {display}
        </text>
      </svg>
      {showLabel && (
        <span style={{ fontSize:10, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
          textTransform:'uppercase', letterSpacing:'.06em' }}>
          {SIGNAL_CONFIG[signal].label}
        </span>
      )}
    </div>
  );
}
