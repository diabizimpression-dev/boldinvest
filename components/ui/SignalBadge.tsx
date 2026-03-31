
import { getSignal, SIGNAL_CONFIG } from '@/lib/signal';

export function SignalBadge({ score, size = 'sm' }: { score: number; size?: 'sm'|'md' }) {
  const signal = getSignal(score);
  const { label, color, dim } = SIGNAL_CONFIG[signal];
  const pulse = signal === 'strong_buy';
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:5,
      background: dim, color, fontSize: size === 'sm' ? 11 : 12,
      fontWeight:600, padding: size === 'sm' ? '2px 8px' : '4px 12px',
      borderRadius:99, border:`1px solid ${color}33`,
      fontFamily:'var(--font-mono)', letterSpacing:'.02em',
      whiteSpace:'nowrap',
    }}>
      {pulse && (
        <span style={{ width:5, height:5, borderRadius:'50%', background:color, flexShrink:0,
          animation:'pulse 1.5s ease infinite', boxShadow:`0 0 6px ${color}` }} />
      )}
      {label}
    </span>
  );
}
