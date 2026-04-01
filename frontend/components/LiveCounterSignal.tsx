'use client';
import { useEffect, useState, useRef } from 'react';

interface Props {
  initialCount: number;
  tickInterval?: number;
  label: string;
  color?: string;
}

export default function LiveCounterSignal({ initialCount, tickInterval = 3000, label, color = '#00D26A' }: Props) {
  const [count, setCount] = useState(initialCount);
  const [pulse, setPulse] = useState(false);
  const countRef = useRef(initialCount);

  useEffect(() => {
    const id = setInterval(() => {
      const delta = Math.random() < 0.5 ? 1 : -1;
      const next = Math.max(initialCount - 5, countRef.current + delta);
      countRef.current = next;
      setCount(next);
      setPulse(true);
      setTimeout(() => setPulse(false), 150);
    }, tickInterval);
    return () => clearInterval(id);
  }, [initialCount, tickInterval]);

  return (
    <span style={{
      fontFamily: 'DM Mono,monospace',
      fontSize: 10,
      color: pulse ? color : color + 'bb',
      opacity: pulse ? 1 : 0.75,
      transition: 'opacity .15s',
      letterSpacing: '.04em',
    }}>
      {count} {label}
    </span>
  );
}
