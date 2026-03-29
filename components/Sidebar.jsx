import { Frog } from "./Atoms.jsx";

/* ══ Streak display widget (shown in sidebar) ══ */
export function StreakDisplay({ streak }) {
  const { currentStreak, todayChapters, dailyGoal } = streak;
  const pct = dailyGoal > 0 ? Math.min(100, Math.round((todayChapters / dailyGoal) * 100)) : 0;
  return (
    <div style={{width:44,display:"flex",flexDirection:"column",alignItems:"center",gap:3,
      padding:"8px 0",borderTop:"1px solid rgba(255,255,255,0.10)"}}>
      <span style={{fontSize:13}} title={`${currentStreak}-day streak`}>🔥</span>
      <span style={{fontSize:9,color:"#b8e098",fontFamily:"'Space Mono',monospace",fontWeight:700,
        lineHeight:1,textAlign:"center"}}>{currentStreak}d</span>
      <div style={{width:28,height:3,background:"rgba(255,255,255,0.15)",borderRadius:4,overflow:"hidden"}}
        title={`Today: ${todayChapters}/${dailyGoal} chapters`}>
        <div style={{height:"100%",width:`${pct}%`,background:pct>=100?"#6aaa40":"#c0a840",
          borderRadius:4,transition:"width 0.4s ease"}}/>
      </div>
    </div>
  );
}

/* ══ Desktop sidebar ══ */
export function Sidebar({ page, onSetPage, onExport, onImport, onSettings, streak, importRef }) {
  return (
    <nav className="sidebar-desktop" role="navigation" aria-label="Main navigation"
      style={{width:64,background:"#1e2f1c",display:"flex",flexDirection:"column",
        alignItems:"center",padding:"18px 0",gap:4,flexShrink:0,
        boxShadow:"3px 0 20px rgba(0,0,0,0.18)"}}>
      {/* Logo */}
      <div style={{width:40,height:40,borderRadius:12,
        background:"linear-gradient(135deg,#4a9030,#6aaa40)",
        display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10,
        boxShadow:"0 4px 12px rgba(74,144,48,0.5)"}}>
        <span style={{fontSize:22}} aria-hidden="true">🐸</span>
      </div>
      {[
        {id:"library",    icon:"⊞", label:"Library"},
        {id:"suggestions",icon:"✦", label:"Discover"},
      ].map(item => (
        <button key={item.id} className="nav-icon"
          onClick={() => onSetPage(item.id)}
          aria-label={`Go to ${item.label}`}
          aria-current={page === item.id ? "page" : undefined}
          style={{width:44,height:44,borderRadius:12,border:"none",cursor:"pointer",
            display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,
            background:page===item.id?"rgba(255,255,255,0.16)":"transparent",
            transition:"all 0.18s"}}>
          <span style={{fontSize:17,color:page===item.id?"#b8e098":"#6a8a58",lineHeight:1}} aria-hidden="true">{item.icon}</span>
          <span style={{fontSize:8,color:page===item.id?"#b8e098":"#5a7848",fontFamily:"'DM Sans',sans-serif",fontWeight:600,letterSpacing:0.2}} aria-hidden="true">{item.label}</span>
        </button>
      ))}
      <div style={{flex:1}}/>

      <input ref={importRef} type="file" accept=".json" style={{display:"none"}} onChange={onImport}
        aria-label="Import library from JSON file"/>
      <button className="nav-icon" onClick={onExport}
        aria-label="Export library to JSON file"
        title="Export library to JSON file"
        style={{width:44,height:44,borderRadius:12,border:"none",cursor:"pointer",
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,
          background:"rgba(255,255,255,0.06)",transition:"all 0.18s"}}>
        <span style={{fontSize:16,lineHeight:1}} aria-hidden="true">📤</span>
        <span style={{fontSize:8,color:"#6a8a58",fontFamily:"'DM Sans',sans-serif",fontWeight:600}} aria-hidden="true">Export</span>
      </button>
      <button className="nav-icon" onClick={() => importRef.current?.click()}
        aria-label="Import library from JSON file"
        title="Import library from JSON file"
        style={{width:44,height:44,borderRadius:12,border:"none",cursor:"pointer",marginBottom:4,
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,
          background:"rgba(255,255,255,0.06)",transition:"all 0.18s"}}>
        <span style={{fontSize:16,lineHeight:1}} aria-hidden="true">📥</span>
        <span style={{fontSize:8,color:"#6a8a58",fontFamily:"'DM Sans',sans-serif",fontWeight:600}} aria-hidden="true">Import</span>
      </button>
      <button className="nav-icon" onClick={onSettings}
        aria-label="Settings"
        title="Settings"
        style={{width:44,height:44,borderRadius:12,border:"none",cursor:"pointer",marginBottom:4,
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,
          background:"rgba(255,255,255,0.06)",transition:"all 0.18s"}}>
        <span style={{fontSize:16,lineHeight:1}} aria-hidden="true">⚙️</span>
        <span style={{fontSize:8,color:"#6a8a58",fontFamily:"'DM Sans',sans-serif",fontWeight:600}} aria-hidden="true">Settings</span>
      </button>
      <StreakDisplay streak={streak}/>
      <div style={{animation:"hop 3s ease-in-out infinite",marginBottom:8}} aria-hidden="true"><Frog sz={28}/></div>
    </nav>
  );
}

/* ══ Mobile bottom tab bar ══ */
export function MobileTabBar({ page, onSetPage, onExport, onImport, onSettings, importRef }) {
  return (
    <nav className="bottom-tab-bar" role="navigation" aria-label="Main navigation">
      {[
        {id:"library",    icon:"⊞", label:"Library"},
        {id:"suggestions",icon:"✦", label:"Discover"},
      ].map(item => (
        <button key={item.id}
          onClick={() => onSetPage(item.id)}
          aria-label={`Go to ${item.label}`}
          aria-current={page === item.id ? "page" : undefined}
          style={{flex:1,border:"none",background:"transparent",cursor:"pointer",
            display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,
            color:page===item.id?"#b8e098":"#6a8a58",
            borderTop:page===item.id?"2px solid #6aaa40":"2px solid transparent",
            transition:"color 0.15s"}}>
          <span style={{fontSize:20}} aria-hidden="true">{item.icon}</span>
          <span style={{fontSize:10,fontFamily:"'DM Sans',sans-serif",fontWeight:600}} aria-hidden="true">{item.label}</span>
        </button>
      ))}
      <button onClick={onExport}
        aria-label="Export library to JSON file"
        style={{flex:1,border:"none",background:"transparent",cursor:"pointer",
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,
          color:"#6a8a58",borderTop:"2px solid transparent"}}>
        <span style={{fontSize:20}} aria-hidden="true">📤</span>
        <span style={{fontSize:10,fontFamily:"'DM Sans',sans-serif",fontWeight:600}} aria-hidden="true">Export</span>
      </button>
      <button onClick={() => importRef.current?.click()}
        aria-label="Import library from JSON file"
        style={{flex:1,border:"none",background:"transparent",cursor:"pointer",
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,
          color:"#6a8a58",borderTop:"2px solid transparent"}}>
        <span style={{fontSize:20}} aria-hidden="true">📥</span>
        <span style={{fontSize:10,fontFamily:"'DM Sans',sans-serif",fontWeight:600}} aria-hidden="true">Import</span>
      </button>
      <button onClick={onSettings}
        aria-label="Settings"
        style={{flex:1,border:"none",background:"transparent",cursor:"pointer",
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,
          color:"#6a8a58",borderTop:"2px solid transparent"}}>
        <span style={{fontSize:20}} aria-hidden="true">⚙️</span>
        <span style={{fontSize:10,fontFamily:"'DM Sans',sans-serif",fontWeight:600}} aria-hidden="true">Settings</span>
      </button>
    </nav>
  );
}
