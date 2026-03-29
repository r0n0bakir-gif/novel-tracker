import { getPal } from "../utils/constants.js";
import { Cover, StatusDot, StarRow, GenreChip, ProgBar } from "./Atoms.jsx";
import { Frog } from "./Atoms.jsx";

/* ══ RIGHT DETAIL PANEL ══ */
export function DetailPanel({ novel, onClose, onEdit, onDelete }) {
  const pal = getPal(novel.title);
  return (
    <div className="detail-panel" style={{width:280,background:"#ffffff",borderLeft:"1px solid #e8e2d8",
      display:"flex",flexDirection:"column",flexShrink:0,overflow:"auto",
      animation:"popIn 0.2s ease"}}>
      {/* Drag handle — visible only on mobile as visual indicator for bottom sheet */}
      <div aria-hidden="true" style={{display:"flex",justifyContent:"center",padding:"10px 0 0",flexShrink:0}}>
        <div style={{width:36,height:4,borderRadius:4,background:"#d0cbc0"}}/>
      </div>
      {/* header banner */}
      <div style={{background:`linear-gradient(140deg,${pal[0]},${pal[1]})`,
        padding:"24px 20px 20px",position:"relative",flexShrink:0}}>
        <button onClick={onClose}
          aria-label="Close detail panel"
          style={{position:"absolute",top:10,right:10,background:"rgba(0,0,0,0.18)",
            border:"none",color:"#fff",borderRadius:"50%",width:28,height:28,
            cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center"}}>
          ×
        </button>
        <div style={{display:"flex",justifyContent:"center",marginBottom:12}}>
          <Cover novel={novel} w={88} h={120} radius={10}/>
        </div>
        <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:15,fontWeight:700,
          color:"#fff",textAlign:"center",lineHeight:1.25,marginBottom:4,
          textShadow:"0 1px 6px rgba(0,0,0,0.3)"}}>
          {novel.title}
        </h2>
        <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"rgba(255,255,255,0.88)",
          textAlign:"center",fontStyle:"italic"}}>by {novel.author}</p>
      </div>

      {/* body */}
      <div style={{padding:"16px",flex:1,display:"flex",flexDirection:"column",gap:14}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <StatusDot status={novel.status}/>
          {novel.rating > 0 && <StarRow val={novel.rating}/>}
        </div>

        <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
          {novel.genres.map(g => <GenreChip key={g} g={g}/>)}
        </div>

        {novel.totalChapters > 0 && (
          <div style={{background:"#f8f5f0",borderRadius:10,padding:"10px 12px",
            border:"1px solid #e8e2d8"}}>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:600,
              color:"#7a6a58",marginBottom:7,textTransform:"uppercase",letterSpacing:0.8}}>
              progress
            </p>
            <ProgBar cur={novel.currentChapter} tot={novel.totalChapters} orange/>
          </div>
        )}

        {novel.synopsis && (
          <div style={{background:"#f8f5f0",borderRadius:10,padding:"10px 12px",
            borderLeft:"3px solid #4a7a30",border:"1px solid #e8e2d8",borderLeftWidth:3}}>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:600,
              color:"#7a6a58",marginBottom:6,textTransform:"uppercase",letterSpacing:0.8}}>
              synopsis
            </p>
            <p style={{fontFamily:"'Libre Baskerville',serif",fontSize:12,color:"#2a2018",
              lineHeight:1.6,fontStyle:"italic"}}>"{novel.synopsis}"</p>
          </div>
        )}

        {novel.review && novel.review !== novel.synopsis && (
          <div style={{background:"#f0fae8",borderRadius:10,padding:"10px 12px",
            border:"1px solid #c0e0a8"}}>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:600,
              color:"#3a5a28",marginBottom:6,textTransform:"uppercase",letterSpacing:0.8}}>
              my notes
            </p>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,color:"#2a3a18",
              lineHeight:1.6}}>{novel.review}</p>
          </div>
        )}

        {(novel.startDate || novel.finishDate) && (
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            {novel.startDate && (
              <div style={{display:"flex",justifyContent:"space-between",
                fontFamily:"'DM Sans',sans-serif",fontSize:11}}>
                <span style={{color:"#9a9080"}}>Started</span>
                <span style={{color:"#1a1a12",fontWeight:600}}>{novel.startDate}</span>
              </div>
            )}
            {novel.finishDate && (
              <div style={{display:"flex",justifyContent:"space-between",
                fontFamily:"'DM Sans',sans-serif",fontSize:11}}>
                <span style={{color:"#9a9080"}}>Finished</span>
                <span style={{color:"#1a1a12",fontWeight:600}}>{novel.finishDate}</span>
              </div>
            )}
          </div>
        )}

        {novel.history?.length > 0 && (
          <div>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:600,
              color:"#7a6a58",marginBottom:7,textTransform:"uppercase",letterSpacing:0.8}}>
              reading log
            </p>
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {novel.history.map((h, i) => (
                <div key={i} style={{display:"flex",justifyContent:"space-between",
                  padding:"5px 9px",background:"#f8f5f0",borderRadius:7,
                  fontSize:11,fontFamily:"'DM Sans',sans-serif",color:"#4a4038",
                  border:"1px solid #e8e2d8"}}>
                  <span>{h.date}</span><span style={{fontWeight:600}}>ch.{h.ch}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:"auto",paddingTop:8}}>
          <button onClick={() => onEdit(novel)}
            aria-label={`Edit ${novel.title}`}
            style={{padding:"10px",borderRadius:10,border:"none",cursor:"pointer",
              background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",
              fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,
              boxShadow:"0 2px 10px rgba(58,107,48,0.35)"}}>
            ✏️ Edit Series
          </button>
          <button onClick={() => onDelete(novel.id)}
            aria-label={`Remove ${novel.title} from library`}
            style={{padding:"9px",borderRadius:10,border:"1.5px solid #fad8d0",cursor:"pointer",
              background:"#fff5f3",color:"#c84828",fontFamily:"'DM Sans',sans-serif",
              fontWeight:500,fontSize:13}}>
            Remove Series
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ Empty right panel ══ */
export function EmptyPanel({ novels, onAdd }) {
  const reading   = novels.filter(n => n.status === "Reading");
  const completed = novels.filter(n => n.status === "Completed").length;
  const planned   = novels.filter(n => n.status === "Plan to Read").length;
  const totalCh   = novels.reduce((a, n) => a + Number(n.currentChapter || 0), 0);

  return (
    <div className="detail-panel" style={{width:280,background:"#ffffff",borderLeft:"1px solid #e8e2d8",
      display:"flex",flexDirection:"column",flexShrink:0,overflow:"auto"}}>

      <div style={{background:"linear-gradient(140deg,#1a2a18,#2a4020)",
        padding:"28px 20px 22px",display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
        <div style={{animation:"hop 3s ease-in-out infinite"}}><Frog sz={44}/></div>
        <div style={{textAlign:"center"}}>
          <h2 style={{fontFamily:"'Libre Baskerville',serif",color:"#d0f0b0",
            fontSize:16,fontWeight:700,marginBottom:3}}>My Library</h2>
          <p style={{fontFamily:"'DM Sans',sans-serif",color:"rgba(176,220,140,0.65)",
            fontSize:11,fontStyle:"italic",margin:0}}>select a series for details</p>
        </div>
      </div>

      <div style={{padding:"16px 16px 0",display:"flex",flexDirection:"column",gap:8}}>
        {[
          {label:"Reading",      val:reading.length,          color:"#3a8020",bg:"#f0fae8",dot:"#4a9030"},
          {label:"Completed",    val:completed,               color:"#1a5aa0",bg:"#e8f0fc",dot:"#2870c0"},
          {label:"Plan to Read", val:planned,                 color:"#8a6800",bg:"#faf4e0",dot:"#c09010"},
          {label:"Chapters",     val:totalCh.toLocaleString(),color:"#5a5048",bg:"#f8f5f0",dot:"#9a8878"},
        ].map(s => (
          <div key={s.label} style={{display:"flex",justifyContent:"space-between",
            alignItems:"center",padding:"10px 14px",borderRadius:10,
            background:s.bg,border:`1px solid ${s.dot}30`}}>
            <div style={{display:"flex",alignItems:"center",gap:7}}>
              <span style={{width:7,height:7,borderRadius:"50%",background:s.dot,flexShrink:0}}/>
              <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:500,
                color:"#4a4038"}}>{s.label}</span>
            </div>
            <span style={{fontFamily:"'Libre Baskerville',serif",fontSize:19,
              fontWeight:700,color:s.color}}>{s.val}</span>
          </div>
        ))}
      </div>

      {reading.length > 0 && (
        <div style={{padding:"16px 16px 0"}}>
          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:600,
            color:"#7a6a58",textTransform:"uppercase",letterSpacing:0.8,marginBottom:8}}>
            currently reading
          </p>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {reading.slice(0, 3).map(n => {
              const pct = n.totalChapters > 0
                ? Math.round((n.currentChapter / n.totalChapters) * 100) : null;
              const pal = getPal(n.title);
              return (
                <div key={n.id} style={{display:"flex",gap:9,alignItems:"center",
                  padding:"9px 11px",borderRadius:10,background:"#f8f5f0",
                  border:"1px solid #e8e2d8"}}>
                  <div style={{width:4,height:34,borderRadius:3,flexShrink:0,
                    background:`linear-gradient(180deg,${pal[0]},${pal[1]})`}}/>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{fontFamily:"'Libre Baskerville',serif",fontSize:11,fontWeight:700,
                      color:"#1a1a12",lineHeight:1.2,marginBottom:2,
                      overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                      {n.title}
                    </p>
                    <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,color:"#9a9080",margin:0}}>
                      {pct !== null ? `${pct}% complete` : `ch. ${n.currentChapter}`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{padding:16,marginTop:"auto"}}>
        <button onClick={onAdd}
          style={{width:"100%",padding:"11px",borderRadius:10,border:"none",cursor:"pointer",
            background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",
            fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,
            boxShadow:"0 2px 10px rgba(58,107,48,0.3)"}}>
          + add new series
        </button>
      </div>
    </div>
  );
}
