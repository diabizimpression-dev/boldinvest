"use client";
import { useRouter } from "next/navigation";
const P=[
  {id:"ai-boom",name:"AI Explosion",desc:"Leaders de la révolution IA",tag:"Haute croissance",e:"🤖",g:"linear-gradient(135deg,#4338ca,#7c3aed)"},
  {id:"dividend-machines",name:"Silent Compounders",desc:"Performance stable long terme",tag:"Faible risque",e:"💰",g:"linear-gradient(135deg,#065f46,#0f766e)"},
  {id:"recession-safe",name:"Crisis Winners",desc:"Résistants aux récessions",tag:"Défensif",e:"🛡️",g:"linear-gradient(135deg,#1e3a8a,#0e7490)"},
  {id:"smart-money",name:"Smart Money",desc:"Flux institutionnels détectés",tag:"Institutionnels",e:"🏦",g:"linear-gradient(135deg,#78350f,#b45309)"},
  {id:"high-conviction",name:"High Conviction",desc:"Signaux les plus forts",tag:"Premium",e:"🎯",g:"linear-gradient(135deg,#881337,#be123c)"},
];
export default function PlaylistsPage(){
  const router=useRouter();
  return(
    <main style={{padding:"36px 32px",fontFamily:"DM Sans,sans-serif",color:"#E8E8F0"}}>
      <div style={{marginBottom:36}}>
        <div style={{fontSize:10,fontFamily:"DM Mono,monospace",color:"#404055",letterSpacing:".1em",textTransform:"uppercase",marginBottom:10}}>5 stratégies · Curées par IA · Données temps réel</div>
        <h1 style={{fontFamily:"Syne,sans-serif",fontSize:30,fontWeight:800,color:"#FAFAFA",letterSpacing:"-.03em",marginBottom:6}}>Stratégies d investissement</h1>
        <p style={{fontSize:13,color:"#404055"}}>Chaque playlist = 10 actions scorées · Mise à jour quotidienne</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14}}>
        {P.map((p,i)=>(
          <div key={p.id} onClick={()=>router.push("/playlists/"+p.id)}
            style={{background:p.g,borderRadius:20,padding:"28px 24px",cursor:"pointer",position:"relative",overflow:"hidden",animation:"fadeUp .4s ease "+(i*.07)+"s both",opacity:0,transition:"transform .2s,box-shadow .2s"}}
            onMouseEnter={e=>{const d=e.currentTarget;d.style.transform="translateY(-4px) scale(1.02)";d.style.boxShadow="0 20px 60px #0008";}}
            onMouseLeave={e=>{const d=e.currentTarget;d.style.transform="translateY(0) scale(1)";d.style.boxShadow="none";}}>
            <div style={{position:"absolute",inset:0,background:"linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.08) 50%,transparent 60%)",backgroundSize:"200% 100%",animation:"shimmer 3s infinite",pointerEvents:"none"}}/>
            <div style={{position:"absolute",inset:"-1px",borderRadius:20,border:"1px solid rgba(255,255,255,0.15)",pointerEvents:"none"}}/>
            <div style={{position:"relative"}}>
              <div style={{fontSize:36,marginBottom:16}}>{p.e}</div>
              <div style={{display:"inline-block",fontSize:10,fontFamily:"DM Mono,monospace",color:"rgba(255,255,255,0.75)",background:"rgba(255,255,255,0.15)",padding:"3px 10px",borderRadius:20,marginBottom:12,letterSpacing:".04em",border:"1px solid rgba(255,255,255,0.25)"}}>{p.tag}</div>
              <div style={{fontFamily:"Syne,sans-serif",fontSize:20,fontWeight:800,color:"#fff",marginBottom:8,letterSpacing:"-.02em"}}>{p.name}</div>
              <div style={{fontSize:13,color:"rgba(255,255,255,0.6)",marginBottom:20,lineHeight:1.6}}>{p.desc}</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",fontFamily:"DM Mono,monospace"}}>10 actions scorées → voir le classement</div>
            </div>
          </div>
        ))}
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </main>
  );
}
