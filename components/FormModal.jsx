import { useState } from "react";
import { GENRES, GENRE_COLORS, STATUS_CFG, uid } from "../utils/constants.js";
import { proxyImg } from "../utils/imageProxy.js";
import { StarRow } from "./Atoms.jsx";
import { fetchNUCoverDirect, fetchNovelInfo } from "../services/autoFill.js";

/* ══ Form modal ══ */
export function FormModal({ initial, onSave, onClose, proxyUrl }) {
  const blank = {
    id:uid(), title:"", author:"", genres:[], status:"Plan to Read",
    currentChapter:0, totalChapters:0, coverUrl:"", synopsis:"", rating:0,
    review:"", startDate:"", finishDate:"", history:[],
  };
  const [f, setF]            = useState(initial ? {...blank, ...initial} : blank);
  const [fetching, setFetch] = useState(false);
  const [fetchErr, setFErr]  = useState("");
  const [fetchOk,  setFOk]  = useState(false);

  const set    = (k, v) => setF(p => ({...p, [k]:v}));
  const toggleG = g => set("genres", f.genres.includes(g) ? f.genres.filter(x=>x!==g) : [...f.genres, g]);
  const save = () => {
    if (!f.title.trim()) { alert("Title required!"); return; }
    onSave({...f, currentChapter:Number(f.currentChapter), totalChapters:Number(f.totalChapters)});
  };

  /* FIX 1 & 2: auto-fill — corsproxy scrape first, then Cloudflare Worker proxy */
  const autoFill = async () => {
    if (!f.title.trim()) { alert("Enter a title first!"); return; }
    setFetch(true); setFErr(""); setFOk(false);
    try {
      const scrapedCover = await fetchNUCoverDirect(f.title);
      const info = await fetchNovelInfo(f.title, proxyUrl);
      setF(p => ({
        ...p,
        author:        info.author        || p.author,
        coverUrl:      info.coverUrl      || scrapedCover || p.coverUrl,
        synopsis:      info.synopsis      || p.synopsis,
        review:        info.synopsis      || p.review,
        genres:        info.genres?.length ? info.genres : p.genres,
        totalChapters: info.totalChapters || p.totalChapters,
      }));
      setFOk(true);
    } catch(e) {
      if (e.message === "no-proxy") {
        setFErr("AI auto-fill is not configured. Deploy the Cloudflare Worker and set VITE_GEMINI_PROXY_URL to enable this feature.");
      } else if (e.message.includes("quota") || e.message.includes("429")) {
        setFErr(e.message);
      } else {
        setFErr("Couldn't fetch info — check the title spelling or try the cover URL manually.");
      }
    }
    setFetch(false);
  };

  const iS = {width:"100%",padding:"9px 13px",borderRadius:10,border:"1.5px solid #e0d8d0",
    background:"#faf7f4",color:"#1a1a12",fontSize:13,fontFamily:"'DM Sans',sans-serif",
    boxSizing:"border-box"};
  const lS = {display:"block",fontSize:11,fontWeight:600,color:"#6a6058",
    fontFamily:"'DM Sans',sans-serif",marginBottom:5,textTransform:"uppercase",letterSpacing:0.6};

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,16,10,0.55)",zIndex:2000,
      display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div className="form-modal-inner" style={{animation:"popIn 0.2s ease",background:"#ffffff",
        border:"1px solid #e8e2d8",borderRadius:16,
        boxShadow:"0 24px 60px rgba(0,0,0,0.18)",
        width:"100%",maxWidth:560,maxHeight:"92vh",overflow:"auto"}}>

        {/* header */}
        <div style={{background:"linear-gradient(135deg,#2a4a20,#3a6b30)",padding:"14px 20px",
          display:"flex",alignItems:"center",justifyContent:"space-between",
          borderRadius:"14px 14px 0 0",position:"sticky",top:0,zIndex:10}}>
          <span style={{fontFamily:"'Libre Baskerville',serif",fontSize:15,
            color:"#d8f0b8",fontWeight:700,fontStyle:"italic"}}>
            {initial ? "edit series" : "add new series"}
          </span>
          <button onClick={onClose} aria-label="Close form"
            style={{background:"rgba(255,255,255,0.15)",border:"none",
              color:"#d8f0b8",fontSize:18,cursor:"pointer",borderRadius:8,
              width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
        </div>

        <div style={{padding:22,display:"flex",flexDirection:"column",gap:14}}>

          {/* Title + Auto-fill button */}
          <div>
            <label style={lS}>Title</label>
            <div style={{display:"flex",gap:8}}>
              <input value={f.title} onChange={e => set("title", e.target.value)}
                onKeyDown={e => e.key === "Enter" && autoFill()}
                placeholder="e.g. Solo Leveling, Mushoku Tensei..."
                style={{...iS, flex:1}}/>
              <button onClick={autoFill} disabled={fetching}
                title="Auto-fill cover, synopsis and genres from Novel Updates"
                style={{padding:"8px 14px",borderRadius:8,border:"none",cursor:fetching?"not-allowed":"pointer",
                  flexShrink:0,fontFamily:"'Space Mono',monospace",fontWeight:700,fontSize:10,
                  letterSpacing:0.3,whiteSpace:"nowrap",transition:"all 0.15s",
                  background:fetching?"#9aaa80":fetchOk?"#4a7a28":"#6a9a48",
                  color:"#e8f8d0",
                  boxShadow:fetching?"none":"0 2px 8px rgba(74,122,40,0.35)"}}>
                {fetching ? "🔍 searching..." : fetchOk ? "✓ filled!" : "✦ auto-fill"}
              </button>
            </div>
            {fetching && (
              <div style={{marginTop:8,padding:"10px 14px",borderRadius:10,
                background:"#f0fae8",border:"1px solid #b8e0a0",
                fontFamily:"'DM Sans',sans-serif",fontSize:12,color:"#1a4008",
                display:"flex",alignItems:"center",gap:8}}>
                <span style={{animation:"hop 0.8s ease-in-out infinite",display:"inline-block"}}>🐸</span>
                Searching Novel Updates for cover, synopsis &amp; genres...
              </div>
            )}
            {fetchOk && (
              <div style={{marginTop:8,padding:"10px 14px",borderRadius:10,
                background:"#f0fae8",border:"1px solid #6aaa40",
                fontFamily:"'DM Sans',sans-serif",fontSize:12,color:"#1a4008"}}>
                ✓ Successfully filled from Novel Updates! Review and edit below.
              </div>
            )}
            {fetchErr && (
              <div style={{marginTop:8,padding:"10px 14px",borderRadius:10,
                background:"#fff5f3",border:"1px solid #fad8d0",
                fontFamily:"'DM Sans',sans-serif",fontSize:12,color:"#c84828"}}>
                {fetchErr}
              </div>
            )}
          </div>

          {/* cover preview + URL */}
          <div>
            <label style={lS}>Cover Image</label>
            <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
              <div style={{width:64,height:90,borderRadius:10,flexShrink:0,overflow:"hidden",
                border:"1.5px solid #e0d8d0",background:"#f5f0e8",
                display:"flex",alignItems:"center",justifyContent:"center"}}>
                {f.coverUrl ? (
                  <img src={proxyImg(f.coverUrl)} alt="cover"
                    style={{width:"100%",height:"100%",objectFit:"cover"}}
                    onError={e => e.target.style.display = "none"}/>
                ) : (
                  <span style={{fontSize:24}}>📖</span>
                )}
              </div>
              <input value={f.coverUrl} onChange={e => set("coverUrl", e.target.value)}
                placeholder="Auto-filled by ✦ auto-fill, or paste URL manually"
                style={{...iS, flex:1, fontSize:11}}/>
            </div>
          </div>

          {/* author */}
          <div><label style={lS}>Author</label>
            <input value={f.author} onChange={e => set("author", e.target.value)} style={iS}/>
          </div>

          {/* synopsis */}
          <div>
            <label style={lS}>Synopsis / Description
              <span style={{fontWeight:400,opacity:0.7,marginLeft:6,textTransform:"none",letterSpacing:0}}>(auto-filled from Novel Updates)</span>
            </label>
            <textarea value={f.synopsis || f.review}
              onChange={e => { set("synopsis", e.target.value); set("review", e.target.value); }}
              rows={4} placeholder="Auto-filled by ✦ auto-fill button above..."
              style={{...iS, resize:"vertical", fontFamily:"'Libre Baskerville',serif", fontSize:12, lineHeight:1.6}}/>
          </div>

          {/* status */}
          <div><label style={lS}>Status</label>
            <select value={f.status} onChange={e => set("status", e.target.value)}
              style={{...iS, cursor:"pointer"}}>
              {Object.keys(STATUS_CFG).map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          {/* chapters */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[["Current Chapter","currentChapter"],["Total Chapters","totalChapters"]].map(([l,k]) => (
              <div key={k}><label style={lS}>{l}</label>
                <input type="number" min={0} value={f[k]} onChange={e => set(k, e.target.value)} style={iS}/>
              </div>
            ))}
          </div>

          {/* genres */}
          <div><label style={lS}>Genres
            <span style={{fontWeight:400,opacity:0.7,marginLeft:6,textTransform:"none",letterSpacing:0}}>(auto-filled)</span>
          </label>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {GENRES.map(g => (
                <button key={g} onClick={() => toggleG(g)}
                  style={{fontSize:11,padding:"5px 12px",borderRadius:20,cursor:"pointer",
                    fontFamily:"'DM Sans',sans-serif",fontWeight:500,transition:"all 0.1s",
                    background:f.genres.includes(g)?(GENRE_COLORS[g]||"#88b870"):"#f8f5f0",
                    color:f.genres.includes(g)?"#1a1a12":"#6a6058",
                    border:f.genres.includes(g)?`1.5px solid ${GENRE_COLORS[g]||"#4a7a30"}`:"1px solid #e0d8d0"}}>
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* rating */}
          <div><label style={lS}>My Rating</label>
            <StarRow val={f.rating} onSet={r => set("rating", r)}/>
          </div>

          {/* personal notes */}
          <div><label style={lS}>Personal Notes / Review</label>
            <textarea value={f.review === f.synopsis ? "" : (f.review || "")}
              onChange={e => set("review", e.target.value || f.synopsis)} rows={2}
              placeholder="Your personal thoughts (optional — synopsis used if empty)"
              style={{...iS, resize:"vertical", fontFamily:"'Libre Baskerville',serif", fontSize:12}}/>
          </div>

          {/* dates */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[["Start Date","startDate"],["Finish Date","finishDate"]].map(([l,k]) => (
              <div key={k}><label style={lS}>{l}</label>
                <input type="date" value={f[k]} onChange={e => set(k, e.target.value)} style={iS}/>
              </div>
            ))}
          </div>

          {/* actions */}
          <div style={{display:"flex",gap:10,justifyContent:"flex-end",paddingTop:4}}>
            <button onClick={onClose}
              style={{padding:"10px 20px",borderRadius:10,border:"1.5px solid #e0d8d0",
                background:"#f8f5f0",color:"#4a4038",cursor:"pointer",
                fontFamily:"'DM Sans',sans-serif",fontWeight:500,fontSize:13}}>
              cancel
            </button>
            <button onClick={save}
              style={{padding:"10px 26px",borderRadius:10,border:"none",
                background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",cursor:"pointer",
                fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,
                boxShadow:"0 2px 10px rgba(58,107,48,0.35)"}}>
              save series ✓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
