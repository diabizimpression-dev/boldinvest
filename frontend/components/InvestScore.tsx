
interface Props { score: number; label: string; size?: 'sm' | 'lg' }

export default function InvestScore({ score, label, size = 'lg' }: Props) {
  const r = size === 'lg' ? 54 : 32;
  const cx = size === 'lg' ? 64 : 40;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference * 0.75;
  const gap = circumference * 0.25;
  const color = score >= 80 ? '#22c55e' : score >= 65 ? '#3b82f6' : score >= 50 ? '#f59e0b' : '#ef4444';
  const dim   = score >= 80 ? '#052e16' : score >= 65 ? '#0c1a3a' : score >= 50 ? '#2d1a00' : '#2d0a0a';
  const sz    = size === 'lg' ? 128 : 80;
  const fsz   = size === 'lg' ? 28 : 18;

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0 }}>
      <svg width={sz} height={sz} style={{ transform:'rotate(135deg)' }}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="#1e1e2e" strokeWidth={size==='lg'?10:7}
          strokeDasharray={`${circumference*0.75} ${circumference*0.25}`}
          strokeLinecap="round" />
        <circle cx={cx} cy={cx} r={r} fill="none" stroke={color} strokeWidth={size==='lg'?10:7}
          strokeDasharray={`${filled} ${circumference - filled}`}
          strokeLinecap="round"
          style={{ transition:'stroke-dasharray 0.8s cubic-bezier(.4,0,.2,1)', filter:`drop-shadow(0 0 8px ${color}66)` }} />
        <text x={cx} y={cx+1} textAnchor="middle" dominantBaseline="central"
          style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:fsz, fontWeight:700, fill:color, transform:'rotate(-135deg)', transformOrigin:`${cx}px ${cx}px` }}>
          {score}
        </text>
      </svg>
      <span style={{ fontSize:11, color:'#8888aa', textAlign:'center', maxWidth:sz }}>{label}</span>
    </div>
  );
}
