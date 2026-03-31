"use client";
import Sidebar from "@/components/Sidebar";
export default function L({children}:{children:React.ReactNode}){
  return <div style={{display:"flex",minHeight:"100vh",background:"#050508"}}><Sidebar/><div style={{flex:1,minWidth:0,overflow:"auto"}}>{children}</div></div>;
}
