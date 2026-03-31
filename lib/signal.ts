
export type Signal = 'strong_buy'|'buy'|'neutral'|'caution'|'weak';

export function getSignal(score: number): Signal {
  if (score >= 80) return 'strong_buy';
  if (score >= 65) return 'buy';
  if (score >= 50) return 'neutral';
  if (score >= 35) return 'caution';
  return 'weak';
}

export const SIGNAL_CONFIG = {
  strong_buy: { label: 'Strong Buy',  color: 'var(--green)', dim: 'var(--green-dim)',  dot: '#22D07A' },
  buy:        { label: 'Buy Signal',  color: 'var(--blue)',  dim: 'var(--blue-dim)',   dot: '#4D94FF' },
  neutral:    { label: 'Neutral',     color: 'var(--amber)', dim: 'var(--amber-dim)',  dot: '#F5A623' },
  caution:    { label: 'Caution',     color: 'var(--amber)', dim: 'var(--amber-dim)',  dot: '#F5A623' },
  weak:       { label: 'Weak Signal', color: 'var(--red)',   dim: 'var(--red-dim)',    dot: '#FF5A5A' },
} as const;
