'use client';
interface Props { text?: string }
export default function Loader({ text='Chargement...' }: Props) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16, padding:'60px 0' }}>
      <svg width="48" height="48" viewBox="0 0 48 48" style={{ animation:'sp 1s linear infinite' }}>
        <circle cx="24" cy="24" r="20" fill="none" stroke="#1e1e2e" strokeWidth="3" />
        <circle cx="24" cy="24" r="20" fill="none" stroke="#6366f1" strokeWidth="3" strokeDasharray="30 96" strokeLinecap="round" />
      </svg>
      <span style={{ fontSize:13, color:'#55556a' }}>{text}</span>
      <style>{`@keyframes sp{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
