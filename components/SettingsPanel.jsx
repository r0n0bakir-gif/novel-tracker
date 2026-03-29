import { useState } from "react";

/* ══ Settings modal ══ */
export function SettingsModal({ streak, onStreakChange, onClose, proxyUrl }) {
  const [goal, setGoal] = useState(streak.dailyGoal);
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,16,10,0.55)",zIndex:4000,
      display:"flex",alignItems:"center",justifyContent:"center",padding:16}}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{background:"#ffffff",borderRadius:16,padding:28,width:420,
        border:"1px solid #e8e2d8",animation:"popIn 0.2s ease",
        boxShadow:"0 24px 60px rgba(0,0,0,0.18)"}}>
        <h3 style={{fontFamily:"'Libre Baskerville',serif",color:"#1a1a12",fontSize:17,marginBottom:16,fontWeight:700}}>
          Settings ⚙️
        </h3>

        {/* AI Auto-fill status */}
        <div style={{marginBottom:16,padding:"12px 14px",borderRadius:10,
          background:proxyUrl?"#f0fae8":"#fff8f0",
          border:`1px solid ${proxyUrl?"#b8e0a0":"#f0c898"}`}}>
          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:700,
            color:proxyUrl?"#1a4008":"#7a3808",marginBottom:proxyUrl?0:4}}>
            {proxyUrl ? "✓ AI Auto-fill is active" : "⚠️ AI Auto-fill is not configured"}
          </p>
          {!proxyUrl && (
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"#7a5030",lineHeight:1.5,margin:0}}>
              Deploy the Cloudflare Worker in <code>cloudflare-worker/worker.js</code> and set{" "}
              <code>VITE_GEMINI_PROXY_URL</code> in your <code>.env</code> file to enable auto-fill.
            </p>
          )}
        </div>

        {/* Daily reading goal */}
        <label style={{display:"block",fontSize:11,fontWeight:600,color:"#6a6058",
          fontFamily:"'DM Sans',sans-serif",marginBottom:6,textTransform:"uppercase",letterSpacing:0.6}}>
          Daily Reading Goal (chapters)
        </label>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
          <input type="range" min={1} max={20} value={goal}
            onChange={e => setGoal(Number(e.target.value))}
            aria-label="Daily reading goal in chapters"
            style={{flex:1,accentColor:"#4a7a30"}}/>
          <span style={{fontFamily:"'Libre Baskerville',serif",fontSize:20,fontWeight:700,
            color:"#1a1a12",minWidth:28,textAlign:"center"}}>{goal}</span>
        </div>

        {/* Streak summary */}
        <div style={{marginBottom:20,padding:"12px 14px",borderRadius:10,
          background:"#f8f5f0",border:"1px solid #e8e2d8",
          display:"flex",justifyContent:"space-around"}}>
          {[
            {label:"Current Streak", val:`🔥 ${streak.currentStreak}d`},
            {label:"Longest Streak", val:`🏆 ${streak.longestStreak}d`},
            {label:"Today",          val:`📖 ${streak.todayChapters}/${goal}`},
          ].map(s => (
            <div key={s.label} style={{textAlign:"center"}}>
              <div style={{fontFamily:"'Libre Baskerville',serif",fontSize:16,fontWeight:700,color:"#1a1a12"}}>{s.val}</div>
              <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:9,color:"#9a8878",textTransform:"uppercase",letterSpacing:0.5,marginTop:2}}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button onClick={onClose}
            aria-label="Cancel and close settings"
            style={{padding:"9px 18px",borderRadius:10,border:"1.5px solid #e0d8d0",
              background:"#f8f5f0",color:"#4a4038",cursor:"pointer",
              fontFamily:"'DM Sans',sans-serif",fontWeight:500,fontSize:13}}>
            cancel
          </button>
          <button onClick={() => { onStreakChange(g => ({...g, dailyGoal:goal})); onClose(); }}
            aria-label="Save settings"
            style={{padding:"9px 22px",borderRadius:10,border:"none",
              background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",cursor:"pointer",
              fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,
              boxShadow:"0 2px 10px rgba(58,107,48,0.35)"}}>
            save ✓
          </button>
        </div>
      </div>
    </div>
  );
}
