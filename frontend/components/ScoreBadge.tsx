'use client';
interface Props { label: string; score: number }
export default function ScoreBadge({ label, score }: Props) {
  const color = score>=80?'#22c55e':score>=65?'#3b82f6':score>=50?'#f59e0b':'#ef4444';
  const bg    = score>=80?'#052e16':score>=65?'#0c1a3a':score>=50?'#2d1a00':'#2d0a0a';
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, background:bg, color,
      fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, border:'1px solid '+color+'44' }}>
      {score >= 80 && <span style={{ width:6, height:6, borderRadius:'50%', background:color, flexShrink:0,
        animation:'spulse 1.5s infinite', boxShadow:'0 0 8px '+color }} />}
      {label}
      <style>{`@keyframes spulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.4)}}`}</style>
    </span>
  );
}
