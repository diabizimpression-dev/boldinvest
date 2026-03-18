
'use client';
import { useRouter } from 'next/navigation';

interface Props { id: string; name: string; theme: string }

const GRADIENTS: Record<string,string> = {
  'ai-boom':           'linear-gradient(135deg, #4f46e5, #7c3aed)',
  'dividend-machines': 'linear-gradient(135deg, #059669, #0d9488)',
  'recession-safe':    'linear-gradient(135deg, #1d4ed8, #0e7490)',
  'smart-money':       'linear-gradient(135deg, #b45309, #d97706)',
  'high-conviction':   'linear-gradient(135deg, #be123c, #dc2626)',
};

const EMOJIS: Record<string,string> = {
  'ai-boom':'🤖','dividend-machines':'💰','recession-safe':'🛡️','smart-money':'🏦','high-conviction':'🎯'
};

export default function PlaylistCard({ id, name, theme }: Props) {
  const router = useRouter();
  return (
    <div onClick={() => router.push(`/playlists/${id}`)}
      style={{ background: GRADIENTS[id] || 'linear-gradient(135deg,#374151,#1f2937)',
        borderRadius:16, padding:20, cursor:'pointer',
        transition:'transform .15s, box-shadow .15s' }}
      onMouseEnter={e=>{(e.currentTarget as HTMLDivElement).style.transform='scale(1.03)';(e.currentTarget as HTMLDivElement).style.boxShadow='0 8px 32px #0008'}}
      onMouseLeave={e=>{(e.currentTarget as HTMLDivElement).style.transform='scale(1)';(e.currentTarget as HTMLDivElement).style.boxShadow='none'}}>
      <div style={{ fontSize:28, marginBottom:10 }}>{EMOJIS[id]||'📊'}</div>
      <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:17, fontWeight:700, color:'#fff', marginBottom:4 }}>{name}</div>
      <div style={{ fontSize:12, color:'rgba(255,255,255,0.7)', marginBottom:12 }}>{theme}</div>
      <div style={{ fontSize:11, color:'rgba(255,255,255,0.5)' }}>Voir les 10 actions →</div>
    </div>
  );
}
