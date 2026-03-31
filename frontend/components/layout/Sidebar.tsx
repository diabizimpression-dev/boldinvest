
'use client';
import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  badge?: number;
}

function Icon({ path }: { path: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { icon: <Icon path="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />, label:'Dashboard', href:'/dashboard' },
  { icon: <Icon path="M9 19V6l12-3v13M9 19c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm12-3c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2z" />, label:'Playlists', href:'/playlists/ai-boom' },
  { icon: <Icon path="M22 12h-4l-3 9L9 3l-3 9H2" />, label:'Alertes', href:'/dashboard', badge: 3 },
];

const QUICK_STOCKS = ['NVDA','LLY','AMD','AVGO','MSFT'];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const path = usePathname() || '';

  const W = collapsed ? 64 : 224;

  return (
    <aside style={{
      width: W, flexShrink:0, height:'100vh', position:'sticky', top:0,
      background:'var(--bg-card)', borderRight:'1px solid var(--border)',
      display:'flex', flexDirection:'column',
      transition:'width .25s cubic-bezier(.4,0,.2,1)', overflow:'hidden', zIndex:40,
    }}>
      {/* Logo */}
      <div style={{ height:56, display:'flex', alignItems:'center',
        padding: collapsed ? '0 20px' : '0 20px',
        borderBottom:'1px solid var(--border)', gap:10, flexShrink:0 }}>
        <div style={{ width:28, height:28, borderRadius:'var(--r-sm)', flexShrink:0,
          background:'linear-gradient(135deg,var(--purple),#9B8AF5)',
          display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:'0 0 16px var(--purple-glow)' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
            <polyline points="16 7 22 7 22 13"/>
          </svg>
        </div>
        {!collapsed && (
          <span style={{ fontFamily:'var(--font-display)', fontSize:15, fontWeight:700,
            color:'var(--text-primary)', whiteSpace:'nowrap', letterSpacing:'-.02em' }}>
            Boldinvest
          </span>
        )}
      </div>

      {/* Main nav */}
      <nav style={{ padding:'8px 8px', display:'flex', flexDirection:'column', gap:1, flexShrink:0 }}>
        {NAV_ITEMS.map(item => {
          const active = path === item.href;
          return (
            <button key={item.href} onClick={() => router.push(item.href)}
              title={collapsed ? item.label : undefined}
              style={{
                display:'flex', alignItems:'center', gap:10,
                padding: collapsed ? '10px 12px' : '9px 12px',
                borderRadius:'var(--r-sm)', border:'none', cursor:'pointer',
                background: active ? 'var(--purple-dim)' : 'transparent',
                color: active ? 'var(--purple)' : 'var(--text-muted)',
                width:'100%', textAlign:'left',
                transition:'all .15s',
                position:'relative',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              onMouseEnter={e => { if(!active)(e.currentTarget as HTMLButtonElement).style.background='rgba(255,255,255,0.04)'; if(!active)(e.currentTarget as HTMLButtonElement).style.color='var(--text-secondary)'; }}
              onMouseLeave={e => { if(!active)(e.currentTarget as HTMLButtonElement).style.background='transparent'; if(!active)(e.currentTarget as HTMLButtonElement).style.color='var(--text-muted)'; }}>
              {item.icon}
              {!collapsed && (
                <span style={{ fontSize:13, fontWeight: active ? 500 : 400, whiteSpace:'nowrap' }}>
                  {item.label}
                </span>
              )}
              {item.badge && !collapsed && (
                <span style={{ marginLeft:'auto', minWidth:18, height:18, borderRadius:99,
                  background:'var(--purple)', color:'white', fontSize:10, fontWeight:600,
                  display:'flex', alignItems:'center', justifyContent:'center', padding:'0 5px' }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      {!collapsed && (
        <div style={{ margin:'4px 12px 8px', height:1, background:'var(--border)' }} />
      )}

      {/* Quick access stocks */}
      {!collapsed && (
        <div style={{ padding:'0 12px 8px', flexShrink:0 }}>
          <div style={{ fontSize:10, color:'var(--text-muted)', fontFamily:'var(--font-mono)',
            textTransform:'uppercase', letterSpacing:'.08em', marginBottom:6, padding:'0 0' }}>
            Actions rapides
          </div>
          {QUICK_STOCKS.map(t => {
            const active = path.includes(`/stocks/${t}`);
            return (
              <button key={t} onClick={() => router.push(`/stocks/${t}`)}
                style={{
                  width:'100%', display:'flex', alignItems:'center', gap:8,
                  padding:'7px 8px', borderRadius:'var(--r-sm)', border:'none', cursor:'pointer',
                  background: active ? 'var(--purple-dim)' : 'transparent',
                  color: active ? 'var(--purple)' : 'var(--text-secondary)',
                  textAlign:'left', transition:'all .15s',
                }}
                onMouseEnter={e => { if(!active)(e.currentTarget as HTMLButtonElement).style.background='rgba(255,255,255,0.04)'; }}
                onMouseLeave={e => { if(!active)(e.currentTarget as HTMLButtonElement).style.background='transparent'; }}>
                <span style={{ width:4, height:4, borderRadius:'50%',
                  background: active ? 'var(--purple)' : 'rgba(255,255,255,0.15)', flexShrink:0 }} />
                <span style={{ fontSize:12, fontFamily:'var(--font-mono)', fontWeight: active ? 500 : 400 }}>{t}</span>
              </button>
            );
          })}
        </div>
      )}

      <div style={{ flex:1 }} />

      {/* Collapse toggle */}
      <button onClick={() => setCollapsed(!collapsed)}
        style={{ height:48, display:'flex', alignItems:'center', justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? '0' : '0 16px', gap:8,
          borderTop:'1px solid var(--border)', background:'none', border:'none',
          cursor:'pointer', color:'var(--text-muted)', width:'100%', transition:'color .15s' }}
        onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'}
        onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
          style={{ transform: collapsed ? 'rotate(0)' : 'rotate(180deg)', transition:'transform .25s', flexShrink:0 }}>
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        {!collapsed && <span style={{ fontSize:11, fontFamily:'var(--font-mono)', letterSpacing:'.04em', textTransform:'uppercase' }}>Réduire</span>}
      </button>
    </aside>
  );
}
