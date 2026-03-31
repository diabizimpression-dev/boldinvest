'use client';
import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const NAV = [
  { icon:'⬡', label:'Dashboard', href:'/dashboard' },
  { icon:'♪', label:'Playlists',  href:'/playlists' },
  { icon:'◉', label:'Alertes',    href:'/alertes', badge:3 },
  { icon:'€', label:'Tarifs',     href:'/pricing' },
];
const QUICK = ['NVDA','LLY','AMD','AVGO','MSFT'];

export default function Sidebar() {
  const [open, setOpen] = useState(true);
  const router = useRouter();
  const path = usePathname() || '';
  return (
    <aside style={{ width:open?220:64, flexShrink:0, height:'100vh', position:'sticky', top:0,
      background:'#080810', borderRight:'1px solid #1A1A2E', display:'flex', flexDirection:'column',
      transition:'width .25s cubic-bezier(.4,0,.2,1)', overflow:'hidden', zIndex:40 }}>
      <div style={{ padding:'16px 14px', borderBottom:'1px solid #1A1A2E', display:'flex', alignItems:'center', gap:10, cursor:'pointer', minHeight:56 }}
        onClick={()=>router.push('/')}>
        <div style={{ width:26, height:26, borderRadius:7, flexShrink:0, background:'linear-gradient(135deg,#5B4FE8,#7C6FF0)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 10px #5B4FE844' }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
        </div>
        {open && <span style={{ fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:800, color:'#FAFAFA', whiteSpace:'nowrap', letterSpacing:'-.02em' }}>Boldinvest</span>}
      </div>
      <nav style={{ padding:'10px 8px', display:'flex', flexDirection:'column', gap:2 }}>
        {NAV.map(n => {
          const active = path === n.href || (n.href !== '/dashboard' && path.startsWith(n.href));
          return (
            <button key={n.label} onClick={()=>router.push(n.href)}
              style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:8, border:'none', cursor:'pointer', width:'100%', textAlign:'left',
                background:active?'#5B4FE816':'transparent', color:active?'#A78BFA':'#505068', transition:'all .15s',
                borderLeft:active?'2px solid #5B4FE8':'2px solid transparent' }}
              onMouseEnter={e=>{if(!active)(e.currentTarget as HTMLButtonElement).style.background='#ffffff06';}}
              onMouseLeave={e=>{if(!active)(e.currentTarget as HTMLButtonElement).style.background='transparent';}}>
              <span style={{ fontSize:13, flexShrink:0, width:18, textAlign:'center' }}>{n.icon}</span>
              {open && <span style={{ fontSize:12, fontWeight:active?600:400, whiteSpace:'nowrap', flex:1, fontFamily:"'DM Sans',sans-serif" }}>{n.label}</span>}
              {open && (n as any).badge && <span style={{ background:'#EF4444', color:'#fff', fontSize:9, fontWeight:700, padding:'1px 6px', borderRadius:20, flexShrink:0 }}>{(n as any).badge}</span>}
            </button>
          );
        })}
      </nav>
      {open && (
        <div style={{ padding:'4px 8px', borderTop:'1px solid #1A1A2E' }}>
          <div style={{ fontSize:9, color:'#252535', padding:'8px 10px 4px', fontFamily:"'DM Mono',monospace", textTransform:'uppercase', letterSpacing:'.08em' }}>Accès rapide</div>
          {QUICK.map(t => (
            <button key={t} onClick={()=>router.push('/stocks/'+t)}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 10px', borderRadius:7, border:'none', cursor:'pointer', width:'100%', textAlign:'left', background:'transparent', color:'#404055', transition:'all .15s', fontSize:11, fontFamily:"'DM Sans',sans-serif" }}
              onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background='#ffffff06';b.style.color='#E8E8F0';}}
              onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background='transparent';b.style.color='#404055';}}>
              <span style={{ fontSize:6, color:'#252535' }}>◎</span>{t}
            </button>
          ))}
        </div>
      )}
      <div style={{ flex:1 }}/>
      {/* Upsell banner */}
      {open && (
        <div onClick={()=>router.push('/pricing')} style={{ margin:'8px', background:'linear-gradient(135deg,#5B4FE812,transparent)', border:'1px solid #5B4FE822', borderRadius:10, padding:'10px 12px', cursor:'pointer', marginBottom:8 }}>
          <div style={{ fontSize:10, color:'#7C6FF0', fontWeight:600, marginBottom:2, fontFamily:"DM Sans,sans-serif" }}>⚡ Passer Pro</div>
          <div style={{ fontSize:9, color:'#404055', fontFamily:"DM Mono,monospace" }}>Signaux complets · 7j gratuit</div>
        </div>
      )}
      <button onClick={()=>setOpen(!open)}
        style={{ padding:'12px', borderTop:'1px solid #1A1A2E', background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:8, color:'#252535', transition:'color .15s', justifyContent:open?'flex-start':'center' }}
        onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.color='#E8E8F0'}
        onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.color='#252535'}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform:open?'rotate(180deg)':'rotate(0deg)', transition:'transform .25s', flexShrink:0 }}>
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        {open && <span style={{ fontSize:10, fontFamily:"'DM Mono',monospace", letterSpacing:'.04em', textTransform:'uppercase' }}>Réduire</span>}
      </button>
    </aside>
  );
}
