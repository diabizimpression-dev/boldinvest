'use client';
import { useEffect, useState } from 'react';
interface Toast { id: string; type: string; priority: string; title: string; message: string }
let listeners: ((t: Toast) => void)[] = [];
export function showToast(toast: Omit<Toast, 'id'>) {
  const t = { ...toast, id: Math.random().toString(36).slice(2) };
  listeners.forEach(fn => fn(t));
}
const C: Record<string,any> = {
  high:   { bg:'#2d0a0a', border:'#ef4444', color:'#f87171', icon:'🔴' },
  medium: { bg:'#2d1a00', border:'#f59e0b', color:'#fbbf24', icon:'🟡' },
  low:    { bg:'#0c1a3a', border:'#3b82f6', color:'#60a5fa', icon:'🔵' },
};
export default function ToastSystem() {
  const [toasts, setToasts] = useState<(Toast & { visible: boolean })[]>([]);
  useEffect(() => {
    const fn = (t: Toast) => {
      setToasts(prev => [...prev, { ...t, visible: true }]);
      setTimeout(() => {
        setToasts(prev => prev.map(p => p.id===t.id ? { ...p, visible:false } : p));
        setTimeout(() => setToasts(prev => prev.filter(p => p.id!==t.id)), 400);
      }, 5000);
    };
    listeners.push(fn);
    return () => { listeners = listeners.filter(f => f!==fn); };
  }, []);
  return (
    <div style={{ position:'fixed', top:20, right:20, zIndex:9999, display:'flex', flexDirection:'column', gap:8, maxWidth:380 }}>
      {toasts.map(t => {
        const c = C[t.priority]||C.low;
        return (
          <div key={t.id} style={{ background:c.bg, border:'1px solid '+c.border+'66', borderRadius:12,
            padding:'12px 16px', transform:t.visible?'translateX(0)':'translateX(110%)',
            opacity:t.visible?1:0, transition:'transform .35s cubic-bezier(.4,0,.2,1), opacity .35s ease',
            boxShadow:'0 8px 32px '+c.border+'22' }}>
            <div style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
              <span style={{ fontSize:16, flexShrink:0, marginTop:1 }}>{c.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, color:c.color, marginBottom:3 }}>{t.title}</div>
                <div style={{ fontSize:11, color:c.color, opacity:.75, lineHeight:1.5 }}>{t.message}</div>
              </div>
              <button onClick={() => setToasts(prev => prev.filter(p => p.id!==t.id))}
                style={{ background:'none', border:'none', color:c.color, cursor:'pointer', fontSize:16, opacity:.5, padding:0 }}>×</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
