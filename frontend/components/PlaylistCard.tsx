'use client';
import { useRouter } from 'next/navigation';
interface Props { id: string; name: string; theme: string }
const G: Record<string,string> = {
  'ai-boom':'linear-gradient(135deg,#4338ca,#6d28d9)',
  'dividend-machines':'linear-gradient(135deg,#065f46,#0f766e)',
  'recession-safe':'linear-gradient(135deg,#1e3a8a,#0e7490)',
  'smart-money':'linear-gradient(135deg,#92400e,#b45309)',
  'high-conviction':'linear-gradient(135deg,#991b1b,#be185d)',
};
const E: Record<string,string> = { 'ai-boom':'🤖','dividend-machines':'💰','recession-safe':'🛡️','smart-money':'🏦','high-conviction':'🎯' };
export default function PlaylistCard({ id, name, theme }: Props) {
  const router = useRouter();
  return (
    <div onClick={() => router.push('/playlists/'+id)}
      style={{ background:G[id]||'linear-gradient(135deg,#374151,#1f2937)', borderRadius:16, padding:20,
        cursor:'pointer', position:'relative', overflow:'hidden', transition:'transform .15s, box-shadow .15s' }}
      onMouseEnter={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='scale(1.04) translateY(-2px)';d.style.boxShadow='0 16px 48px #0009'}}
      onMouseLeave={e=>{const d=e.currentTarget as HTMLDivElement;d.style.transform='scale(1)';d.style.boxShadow='none'}}>
      <div style={{ position:'absolute', inset:0, background:'linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.08) 50%,transparent 60%)', backgroundSize:'200% 100%', animation:'sh 3s infinite', pointerEvents:'none' }} />
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ fontSize:28, marginBottom:10 }}>{E[id]||'📊'}</div>
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:17, fontWeight:700, color:'#fff', marginBottom:4 }}>{name}</div>
        <div style={{ fontSize:12, color:'rgba(255,255,255,0.65)', marginBottom:14 }}>{theme}</div>
        <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)' }}>Voir les 10 actions →</div>
      </div>
      <style>{`@keyframes sh{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}
