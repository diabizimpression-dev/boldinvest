'use client';
import { useEffect, useState, useRef } from 'react';

interface Props {
  durationSeconds?: number;
  storageKey: string;
  onExpire?: () => void;
}

export default function PersistentCountdown({ durationSeconds = 299, storageKey, onExpire }: Props) {
  const [seconds, setSeconds] = useState<number>(durationSeconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    const now = Date.now();
    const stored = localStorage.getItem(storageKey);
    let expiry: number;

    if (stored) {
      const parsed = parseInt(stored, 10);
      expiry = isNaN(parsed) || parsed <= now ? now : parsed;
    } else {
      expiry = now + durationSeconds * 1000;
      localStorage.setItem(storageKey, String(expiry));
    }

    const update = () => {
      const remaining = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) onExpireRef.current?.();
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [storageKey, durationSeconds]);

  const mm = Math.floor(seconds / 60).toString().padStart(2, '0');
  const ss = (seconds % 60).toString().padStart(2, '0');
  const isRed = seconds < 60;

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      background: 'rgba(239,68,68,.08)',
      border: `1px solid ${isRed ? 'rgba(239,68,68,.5)' : 'rgba(239,68,68,.25)'}`,
      borderRadius: 12, padding: '7px 16px',
    }}>
      <span style={{ fontSize: 11, color: '#f87171', fontFamily: 'DM Mono,monospace', letterSpacing: '.06em' }}>
        ⏱ FENÊTRE SE FERME DANS
      </span>
      <span style={{
        fontSize: 18, fontWeight: 700,
        color: isRed ? '#ef4444' : '#f87171',
        fontFamily: 'DM Mono,monospace', letterSpacing: '.04em',
      }}>
        {mm}:{ss}
      </span>
    </div>
  );
}
