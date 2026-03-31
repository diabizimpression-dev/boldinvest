
'use client';
import { Sidebar } from '@/components/layout/Sidebar';
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg)' }}>
      <Sidebar />
      <div style={{ flex:1, minWidth:0, overflowY:'auto' }}>{children}</div>
    </div>
  );
}
