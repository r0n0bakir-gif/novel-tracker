import { Cover, StatusDot, StarRow, GenreChip, ProgBar } from "./Atoms.jsx";

/* ══ Reading strip card ══ */
export function ReadingCard({ novel, onSelect, selected, onUpdateChapter }) {
  return (
    <div className="card" onClick={() => onSelect(novel)}
      style={{background:"#ffffff",
        border:`1.5px solid ${selected?"#4a7a30":"#e8e2d8"}`,
        borderRadius:12,padding:"12px 14px",cursor:"pointer",
        display:"flex",gap:12,alignItems:"center",
        boxShadow:selected?"0 0 0 3px rgba(74,122,48,0.15),0 2px 8px rgba(0,0,0,0.06)":"0 2px 8px rgba(0,0,0,0.06)",
        animation:"fadeIn 0.3s ease"}}>
      <Cover novel={novel} w={46} h={64} radius={8}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:3}}>
          <h3 style={{fontFamily:"'Libre Baskerville',serif",fontSize:13,fontWeight:700,
            color:"#1a1a12",lineHeight:1.2,flex:1}}>{novel.title}</h3>
        </div>
        <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"#9a9080",marginBottom:8,fontStyle:"italic"}}>{novel.author}</p>
        <ProgBar cur={novel.currentChapter} tot={novel.totalChapters} orange/>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:5,flexShrink:0}} onClick={e => e.stopPropagation()}>
        <button
          onClick={() => onUpdateChapter && onUpdateChapter(novel.id, 1)}
          aria-label={`Mark one chapter read for ${novel.title}`}
          title="Mark one chapter read"
          style={{padding:"5px 12px",borderRadius:7,cursor:"pointer",
            border:"1.5px solid #5a9448",background:"#f0fae8",color:"#2a5a18",
            fontFamily:"'DM Sans',sans-serif",fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>
          +1 ch
        </button>
        <button
          onClick={() => novel.nuUrl ? window.open(novel.nuUrl, "_blank") : onSelect(novel)}
          aria-label={novel.nuUrl ? `Continue reading ${novel.title} on Novel Updates` : `View details for ${novel.title}`}
          style={{padding:"5px 12px",borderRadius:7,border:"none",cursor:"pointer",
            background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",
            fontFamily:"'DM Sans',sans-serif",fontSize:11,
            fontWeight:600,whiteSpace:"nowrap",
            boxShadow:"0 2px 8px rgba(58,107,48,0.3)"}}>
          continue →
        </button>
      </div>
    </div>
  );
}

/* ══ Book card (grid) ══ */
export function BookCard({ novel, selected, onSelect, onEdit, onDelete }) {
  return (
    <div className="card" onClick={onSelect}
      style={{background:"#ffffff",
        border:`1.5px solid ${selected?"#4a7a30":"#e8e2d8"}`,
        borderRadius:14,padding:14,cursor:"pointer",
        display:"flex",flexDirection:"column",gap:10,
        boxShadow:selected?"0 0 0 3px rgba(74,122,48,0.15),0 4px 16px rgba(0,0,0,0.08)":"0 2px 8px rgba(0,0,0,0.06)",
        animation:"fadeIn 0.3s ease"}}>
      <div style={{display:"flex",gap:10}}>
        <Cover novel={novel} w={52} h={72} radius={8}/>
        <div style={{flex:1,minWidth:0}}>
          <h3 style={{fontFamily:"'Libre Baskerville',serif",fontSize:12,fontWeight:700,
            color:"#1a1a12",lineHeight:1.25,marginBottom:3}}>{novel.title}</h3>
          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"#9a9080",
            marginBottom:7,fontStyle:"italic"}}>{novel.author}</p>
          <StatusDot status={novel.status}/>
          {novel.rating > 0 && <div style={{marginTop:6}}><StarRow val={novel.rating}/></div>}
        </div>
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
        {novel.genres.slice(0, 3).map(g => <GenreChip key={g} g={g} small/>)}
      </div>
      {novel.status === "Reading" && novel.totalChapters > 0 && (
        <ProgBar cur={novel.currentChapter} tot={novel.totalChapters}/>
      )}
      <div style={{display:"flex",gap:6}} onClick={e => e.stopPropagation()}>
        <button onClick={() => onEdit(novel)}
          aria-label={`Edit ${novel.title}`}
          style={{flex:1,padding:"6px 0",borderRadius:8,border:"1px solid #e0d8d0",
            background:"#f8f5f0",color:"#4a4038",cursor:"pointer",fontSize:11,
            fontFamily:"'DM Sans',sans-serif",fontWeight:500}}>
          edit
        </button>
        <button onClick={() => onDelete(novel.id)}
          aria-label={`Remove ${novel.title} from library`}
          style={{flex:1,padding:"6px 0",borderRadius:8,border:"1px solid #fad8d0",
            background:"#fff5f3",color:"#c84828",cursor:"pointer",fontSize:11,
            fontFamily:"'DM Sans',sans-serif",fontWeight:500}}>
          remove
        </button>
      </div>
    </div>
  );
}
