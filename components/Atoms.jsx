import { useState, useEffect } from "react";
import { STATUS_CFG, GENRE_COLORS, getPal, getInits } from "../utils/constants.js";
import { proxyImg } from "../utils/imageProxy.js";

/* ── pixel frog ── */
export const Frog = ({ sz = 36 }) => (
  <svg width={sz} height={sz} viewBox="0 0 24 24" style={{imageRendering:"pixelated",animation:"hop 2s ease-in-out infinite",display:"block"}}>
    <rect x="8" y="5" width="8" height="7" fill="#4a8a28"/>
    <rect x="5" y="8" width="14" height="6" fill="#4a8a28"/>
    <rect x="5" y="14" width="14" height="5" fill="#4a8a28"/>
    <rect x="6" y="5" width="4" height="4" fill="#6aaa40"/>
    <rect x="14" y="5" width="4" height="4" fill="#6aaa40"/>
    <rect x="7" y="6" width="2" height="2" fill="#1a1a1a"/>
    <rect x="15" y="6" width="2" height="2" fill="#1a1a1a"/>
    <rect x="9" y="13" width="6" height="2" fill="#3a7020"/>
    <rect x="4" y="18" width="5" height="4" fill="#3a7a20"/>
    <rect x="15" y="18" width="5" height="4" fill="#3a7a20"/>
    <rect x="2" y="20" width="6" height="2" fill="#4a8a28"/>
    <rect x="16" y="20" width="6" height="2" fill="#4a8a28"/>
  </svg>
);

export const StarRow = ({ val, onSet }) => (
  <div style={{display:"flex",gap:2}}>
    {[1,2,3,4,5].map(n => (
      <span key={n} onClick={() => onSet && onSet(n)}
        style={{fontSize:14,cursor:onSet?"pointer":"default",
          color:n<=val?"#c07820":"#ddd8d0",lineHeight:1,transition:"color 0.1s"}}>★</span>
    ))}
  </div>
);

export const StatusDot = ({ status }) => {
  const c = STATUS_CFG[status] || STATUS_CFG["Plan to Read"];
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:9,fontFamily:"'Space Mono',monospace",
      fontWeight:700,letterSpacing:0.8,padding:"3px 9px",borderRadius:20,textTransform:"uppercase",
      background:c.bg,color:c.text,border:`1.5px solid ${c.dot}44`}}>
      <span style={{width:5,height:5,borderRadius:"50%",background:c.dot,flexShrink:0}}/>
      {status}
    </span>
  );
};

export const GenreChip = ({ g, small = false }) => (
  <span style={{fontSize:small?9:10,fontFamily:"'DM Sans',sans-serif",fontWeight:600,
    padding:small?"2px 8px":"3px 10px",borderRadius:20,
    background:(GENRE_COLORS[g]||"#a0b890")+"28",
    color:(GENRE_COLORS[g]?"#2a2a1a":"#3a3a2a"),
    border:`1.5px solid ${GENRE_COLORS[g]||"#a0b890"}55`,
    letterSpacing:0.1,whiteSpace:"nowrap"}}>
    {g}
  </span>
);

export const ProgBar = ({ cur, tot, orange = false }) => {
  const p = tot > 0 ? Math.min(100, Math.round((cur / tot) * 100)) : 0;
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,
        fontFamily:"'DM Sans',sans-serif",fontWeight:500,color:"#7a7a6a",marginBottom:4}}>
        <span>ch.{cur} / {tot||"?"}</span>
        <span style={{fontWeight:600,color:orange?"#b06820":"#3a6b30"}}>{p}%</span>
      </div>
      <div style={{height:6,background:"#ece8e0",borderRadius:10,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${p}%`,borderRadius:10,transition:"width 0.6s ease",
          background:orange?"linear-gradient(90deg,#c47235,#e09050)":"linear-gradient(90deg,#3a6b30,#5a9448)"}}/>
      </div>
    </div>
  );
};

/* ── Cover — never shows broken image; always falls back to colored placeholder ── */
export const Cover = ({ novel, w = 56, h = 78, radius = 8 }) => {
  const [err, setErr] = useState(false);
  const [pal] = useState(() => getPal(novel.title));
  const src = proxyImg(novel.coverUrl);
  if (src && !err) return (
    <img src={src} alt={novel.title} onError={() => setErr(true)}
      style={{width:w,height:h,objectFit:"cover",borderRadius:radius,flexShrink:0,display:"block",border:"1px solid rgba(0,0,0,0.08)"}}/>
  );
  return (
    <div style={{width:w,height:h,borderRadius:radius,flexShrink:0,
      background:`linear-gradient(140deg,${pal[0]},${pal[1]})`,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      gap:4,border:"1px solid rgba(0,0,0,0.1)"}}>
      <span style={{fontSize:w>60?22:14,fontWeight:700,color:"#fff",
        fontFamily:"'Libre Baskerville',serif",textShadow:"0 1px 4px rgba(0,0,0,0.3)",
        textAlign:"center",padding:"0 4px",lineHeight:1.1}}>
        {getInits(novel.title)}
      </span>
    </div>
  );
};

/* ── SuggestionCover — same fallback logic for suggestion cards ── */
export function SuggestionCover({ coverUrl, title, w = 56, h = 78 }) {
  const [err, setErr] = useState(false);
  const pal = getPal(title);
  const src = coverUrl ? proxyImg(coverUrl) : "";
  if (src && !err) return (
    <img src={src} alt={title} onError={() => setErr(true)}
      style={{width:w,height:h,objectFit:"cover",borderRadius:8,flexShrink:0,
        border:"1px solid rgba(0,0,0,0.12)",display:"block"}}/>
  );
  return (
    <div style={{width:w,height:h,borderRadius:8,flexShrink:0,
      background:`linear-gradient(140deg,${pal[0]},${pal[1]})`,
      display:"flex",alignItems:"center",justifyContent:"center",
      border:"1px solid rgba(0,0,0,0.1)"}}>
      <span style={{color:"#fff",fontSize:w>60?16:12,fontWeight:700,
        fontFamily:"'Libre Baskerville',serif",textAlign:"center",padding:"0 4px",lineHeight:1.1}}>
        {getInits(title)}
      </span>
    </div>
  );
}

/* ── Toast notification ── */
export function Toast({ msg, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div style={{position:"fixed",bottom:28,right:28,zIndex:5000,
      background:"#1e2f1c",color:"#d8f0c0",padding:"14px 24px",borderRadius:14,
      fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,
      boxShadow:"0 8px 32px rgba(0,0,0,0.28)",letterSpacing:0.1,
      animation:"toastIn 0.3s cubic-bezier(.2,.8,.2,1)",display:"flex",alignItems:"center",gap:10}}>
      <span style={{fontSize:16,lineHeight:1}}>✓</span>
      {msg}
    </div>
  );
}

/* ── ActionToast: toast with an optional action button (used for backup reminder) ── */
export function ActionToast({ msg, actionLabel, onAction, onDone }) {
  useEffect(() => {
    // WHY: 10s timeout (vs 3s) gives user time to read and act on backup prompt
    const t = setTimeout(onDone, 10000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div style={{position:"fixed",bottom:28,right:28,zIndex:5001,
      background:"#1e2f1c",color:"#d8f0c0",padding:"14px 18px",borderRadius:14,
      fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,
      boxShadow:"0 8px 32px rgba(0,0,0,0.28)",letterSpacing:0.1,
      animation:"toastIn 0.3s cubic-bezier(.2,.8,.2,1)",
      display:"flex",alignItems:"center",gap:12,maxWidth:400}}>
      <span style={{fontSize:18,lineHeight:1,flexShrink:0}}>💾</span>
      <span style={{flex:1,lineHeight:1.4}}>{msg}</span>
      {actionLabel && (
        <button onClick={() => { onAction(); onDone(); }}
          aria-label={actionLabel}
          style={{padding:"6px 14px",borderRadius:8,border:"none",cursor:"pointer",
            background:"#6aaa40",color:"#fff",fontFamily:"'DM Sans',sans-serif",
            fontWeight:700,fontSize:12,whiteSpace:"nowrap",flexShrink:0}}>
          {actionLabel}
        </button>
      )}
      <button onClick={onDone} aria-label="Dismiss notification"
        style={{padding:"4px 8px",borderRadius:6,border:"none",cursor:"pointer",
          background:"rgba(255,255,255,0.12)",color:"#d8f0c0",fontSize:14,flexShrink:0}}>
        ✕
      </button>
    </div>
  );
}

/* ══ Confetti burst — shown when daily goal is met ══ */
export function ConfettiEffect() {
  const pieces = Array.from({length:12}, (_,i) => ({
    id: i,
    left: `${8 + i * 7}%`,
    color: ["#6aaa40","#c07820","#4a8ad4","#d47a40","#a04ad0"][i % 5],
    delay: `${(i * 0.08).toFixed(2)}s`,
    size: 6 + (i % 3) * 3,
  }));
  return (
    <div style={{position:"fixed",top:0,left:0,width:"100%",pointerEvents:"none",zIndex:9999,overflow:"hidden",height:120}}>
      {pieces.map(p => (
        <div key={p.id} style={{
          position:"absolute",left:p.left,top:0,
          width:p.size,height:p.size,borderRadius:"50%",
          background:p.color,
          animation:`confettiDrop 1.2s ${p.delay} ease-in forwards`,
        }}/>
      ))}
      <div style={{position:"absolute",bottom:10,left:"50%",transform:"translateX(-50%)",
        background:"#1e2f1c",color:"#d8f0c0",padding:"10px 20px",borderRadius:20,
        fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:700,whiteSpace:"nowrap",
        boxShadow:"0 4px 20px rgba(0,0,0,0.3)"}}>
        🎉 Daily goal reached!
      </div>
    </div>
  );
}

/* ══ Offline banner ══ */
export function OfflineBanner() {
  return (
    <div role="status" aria-live="polite"
      style={{position:"fixed",top:0,left:0,right:0,zIndex:8000,
        background:"#8a4820",color:"#fff0e0",
        padding:"8px 20px",textAlign:"center",
        fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,
        animation:"offlineBannerIn 0.3s ease",letterSpacing:0.2}}>
      📡 You're offline — library is available, new searches won't work.
    </div>
  );
}
