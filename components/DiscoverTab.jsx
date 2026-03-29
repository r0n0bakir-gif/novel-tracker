import { useState, useEffect } from "react";
import { uid } from "../utils/constants.js";
import { searchAniList, enrichCovers } from "../services/anilistApi.js";
import { NU_TAGS, NOVEL_DB } from "../data/novelDatabase.js";
import { SuggestionCover } from "./Atoms.jsx";
import { STATUS_CFG } from "../utils/constants.js";

/* ══ FIX 3: Add-to-Library modal ══ */
export function AddToLibraryModal({ suggestion, onConfirm, onClose }) {
  const [status,  setStatus]  = useState("Plan to Read");
  const [chapter, setChapter] = useState(0);

  const iS = {width:"100%",padding:"9px 12px",borderRadius:10,border:"1.5px solid #e0d8d0",
    background:"#faf7f4",color:"#1a1a12",fontSize:13,fontFamily:"'DM Sans',sans-serif"};
  const lS = {display:"block",fontSize:11,fontWeight:600,color:"#6a6058",
    fontFamily:"'DM Sans',sans-serif",marginBottom:5,textTransform:"uppercase",letterSpacing:0.6};

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,16,10,0.55)",zIndex:3000,
      display:"flex",alignItems:"center",justifyContent:"center",padding:16}}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{background:"#ffffff",borderRadius:16,padding:24,width:340,
        border:"1px solid #e8e2d8",animation:"popIn 0.2s ease",
        boxShadow:"0 24px 60px rgba(0,0,0,0.18)"}}>

        <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:20}}>
          <SuggestionCover coverUrl={suggestion.coverUrl} title={suggestion.title} w={50} h={70}/>
          <div style={{flex:1,minWidth:0}}>
            <h3 style={{fontFamily:"'Libre Baskerville',serif",color:"#1a1a12",
              fontSize:15,marginBottom:5,lineHeight:1.3,fontWeight:700}}>
              Add to Library
            </h3>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,color:"#3a5a28",fontWeight:600,lineHeight:1.4}}>
              {suggestion.title}
            </p>
            {suggestion.author && (
              <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"#9a9080",fontStyle:"italic"}}>
                by {suggestion.author}
              </p>
            )}
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:20}}>
          <div>
            <label style={lS}>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}
              style={{...iS, cursor:"pointer"}}>
              {Object.keys(STATUS_CFG).map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={lS}>Current Chapter</label>
            <input type="number" min={0} value={chapter}
              onChange={e => setChapter(Number(e.target.value))} style={iS}/>
          </div>
        </div>

        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button onClick={onClose}
            style={{padding:"9px 18px",borderRadius:10,border:"1.5px solid #e0d8d0",
              background:"#f8f5f0",color:"#4a4038",cursor:"pointer",
              fontFamily:"'DM Sans',sans-serif",fontWeight:500,fontSize:13}}>
            cancel
          </button>
          <button onClick={() => onConfirm(status, chapter)}
            style={{padding:"9px 22px",borderRadius:10,border:"none",
              background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",cursor:"pointer",
              fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,
              boxShadow:"0 2px 10px rgba(58,107,48,0.35)"}}>
            + add to library
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ FIX 3 & 4: Suggestions page ══ */
export function SuggestionsBody({ novels, onAddToLibrary, showToast, proxyUrl, onNeedKey }) {
  const [selTags,   setSelTags]   = useState([]);
  const [custom,    setCustom]    = useState("");
  const [results,   setRes]       = useState([]);
  const [err,       setErr]       = useState("");
  const [searching, setSearching] = useState(false);
  const [coverLoad, setCoverLoad] = useState(false);
  const [addModal,  setAddModal]  = useState(null);

  const toggleTag = (val) => setSelTags(p =>
    p.includes(val) ? p.filter(x => x !== val) : [...p, val]
  );

  const alreadyIn = (title) => novels.some(n => n.title.toLowerCase() === title.toLowerCase());

  const enrichWithCovers = async (list) => {
    if (!list.length) return list;
    setCoverLoad(true);
    try {
      return await enrichCovers(list);
    } finally {
      setCoverLoad(false);
    }
  };

  const go = async () => {
    setErr("");
    setSearching(true);
    const notInLibrary = NOVEL_DB.filter(n => !alreadyIn(n.title));

    let liveResults = [];
    if (custom.trim()) {
      try {
        const raw = await searchAniList(custom.trim(), 10);
        liveResults = raw.filter(r => !alreadyIn(r.title));
      } catch { /* silent fallback */ }
    }

    if (selTags.length === 0 && !custom.trim()) {
      const picks = notInLibrary.slice(0, 8).map(n => ({...n, why:"popular pick from Novel Updates"}));
      setRes(picks);
      setSearching(false);
      enrichWithCovers(picks).then(setRes);
      return;
    }

    const selectedLabels = NU_TAGS
      .filter(t => selTags.includes(t.val))
      .map(t => t.label.toLowerCase());

    const customKws = custom.trim().toLowerCase().split(/\s+/).filter(w => w.length > 2);

    const scored = notInLibrary.map(n => {
      const novelTagsLow = n.tags.map(t => t.toLowerCase());
      const textHay = [n.title, n.author, n.synopsis].join(" ").toLowerCase();
      const tagScore = selectedLabels.reduce((sum, lbl) =>
        sum + (novelTagsLow.includes(lbl) ? 3 : 0), 0);
      const fullHay = textHay + " " + novelTagsLow.join(" ");
      const kwScore = customKws.reduce((sum, kw) => sum + (fullHay.includes(kw) ? 1 : 0), 0);
      const score = tagScore + kwScore;
      const matchedLabels = selectedLabels.filter(lbl => novelTagsLow.includes(lbl));
      const why = matchedLabels.length > 0
        ? `tagged: ${matchedLabels.map(l => l.replace(/\b\w/g, c => c.toUpperCase())).join(", ")}`
        : customKws.length > 0 ? "matches your search" : "popular pick";
      return {...n, score, why};
    })
    .filter(n => n.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

    const merged = [
      ...liveResults.filter(l => !scored.some(s => s.title === l.title)),
      ...scored,
    ].slice(0, 8);

    if (merged.length === 0) {
      setErr("No exact matches — showing popular picks instead.");
      const picks = notInLibrary.slice(0, 8).map(n => ({...n, why:"popular pick from Novel Updates"}));
      setRes(picks);
      setSearching(false);
      enrichWithCovers(picks).then(setRes);
    } else {
      setRes(merged);
      setSearching(false);
      enrichWithCovers(merged).then(setRes);
    }
  };

  /* auto-load popular picks on first mount */
  useEffect(() => { go(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* FIX 3: Handle confirmed add from modal */
  const handleAddConfirm = (suggestion, chosenStatus, chapter) => {
    setAddModal(null);
    const today = new Date().toISOString().split("T")[0];
    const novelData = {
      id: uid(),
      title:          suggestion.title,
      author:         suggestion.author || "",
      genres:         suggestion.tags   || [],
      status:         chosenStatus,
      currentChapter: chapter,
      totalChapters:  0,
      coverUrl:       suggestion.coverUrl || "",
      synopsis:       suggestion.synopsis || suggestion.why || "",
      review:         suggestion.synopsis || suggestion.why || "",
      rating:         0,
      startDate:      chosenStatus === "Reading" ? today : "",
      finishDate:     "",
      history:        chapter > 0 ? [{date:today, ch:chapter}] : [],
    };
    onAddToLibrary(novelData);
    showToast(`"${suggestion.title}" added to your library!`);
  };

  return (
    <div style={{maxWidth:820}}>
      <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:17,color:"#1a1a12",
        marginBottom:4,fontWeight:700}}>Find novels on Novel Updates 🐸</h2>
      <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:"#9a9080",marginBottom:14,lineHeight:1.6}}>
        browse curated NU series — pick tags or describe what you want, results appear instantly
      </p>

      {/* Tag grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:7,marginBottom:16}}>
        {NU_TAGS.map(t => {
          const on = selTags.includes(t.val);
          return (
            <button key={t.val} className="pill-tag" onClick={() => toggleTag(t.val)}
              style={{padding:"9px 6px",borderRadius:10,border:`1.5px solid ${on?"#4a7a30":"#e0d8d0"}`,
                cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:11,
                textAlign:"center",lineHeight:1.4,transition:"all 0.15s",
                background:on?"linear-gradient(135deg,#3a6b30,#5a9448)":"#ffffff",
                color:on?"#ffffff":"#4a4038",
                boxShadow:on?"0 2px 10px rgba(58,107,48,0.3)":"0 1px 4px rgba(0,0,0,0.06)"}}>
              <div style={{fontSize:16,marginBottom:3}}>{t.icon}</div>
              {t.label}
            </button>
          );
        })}
      </div>

      {/* custom input + search */}
      <div style={{display:"flex",gap:10,marginBottom:16}}>
        <input value={custom} onChange={e => setCustom(e.target.value)}
          onKeyDown={e => e.key === "Enter" && go()}
          placeholder="describe what you want... (e.g. 'CEO romance modern day', 'wuxia strong FL')"
          style={{flex:1,padding:"10px 14px",borderRadius:10,border:"1.5px solid #e0d8d0",
            background:"#ffffff",color:"#1a1a12",fontSize:12,fontFamily:"'DM Sans',sans-serif"}}/>
        <button onClick={go} disabled={searching}
          style={{padding:"10px 24px",borderRadius:10,border:"none",
            background:searching?"#9ab890":"linear-gradient(135deg,#3a6b30,#5a9448)",
            color:"#fff",cursor:searching?"default":"pointer",
            fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,
            boxShadow:"0 2px 10px rgba(58,107,48,0.35)",whiteSpace:"nowrap"}}>
          {searching ? "searching…" : "✦ search NU"}
        </button>
      </div>

      {/* proxy status */}
      <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,marginBottom:12,
        display:"flex",alignItems:"center",gap:5,
        color:proxyUrl?"#3a7020":"#7a6a58"}}>
        {proxyUrl
          ? <><span>✅</span> AI auto-fill active — add a novel from your library to auto-fill its details.</>
          : <><span>💡</span> Search Novel Updates directly. <button onClick={onNeedKey}
              style={{background:"none",border:"none",color:"#3a6b30",cursor:"pointer",
                fontFamily:"'DM Sans',sans-serif",fontSize:11,fontWeight:600,padding:0,
                textDecoration:"underline"}}>Configure auto-fill</button> in settings.</>
        }
      </p>

      {/* selected tags preview */}
      {selTags.length > 0 && (
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14,alignItems:"center"}}>
          <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"#9a9080",fontWeight:600}}>SEARCHING FOR:</span>
          {selTags.map(t => (
            <span key={t} onClick={() => toggleTag(t)}
              style={{fontSize:11,padding:"3px 10px",borderRadius:20,cursor:"pointer",
                background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",
                fontFamily:"'DM Sans',sans-serif",fontWeight:500}}>
              {t} ×
            </span>
          ))}
        </div>
      )}

      {err && <p style={{color:"#a03020",fontFamily:"'Space Mono',monospace",fontSize:11,marginBottom:14}}>{err}</p>}

      {results.length > 0 && (
        <div>
          <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:8}}>
            <h3 style={{fontFamily:"'Libre Baskerville',serif",fontSize:15,color:"#1a2a10"}}>
              📚 From Novel Updates
            </h3>
            <span style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"#6a7a58"}}>
              {results.length} picks matched to your tags
            </span>
            {coverLoad && (
              <span style={{fontFamily:"'Space Mono',monospace",fontSize:9,color:"#5a8040",
                marginLeft:"auto",display:"flex",alignItems:"center",gap:4}}>
                <span style={{animation:"hop 0.8s ease-in-out infinite",display:"inline-block"}}>🐸</span>
                loading covers...
              </span>
            )}
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:12}}>
            {results.map((s, i) => {
              const isIn = alreadyIn(s.title);
              return (
                <div key={i} style={{background:"#ffffff",
                  border:`1.5px solid ${isIn?"#4a7a30":"#e8e2d8"}`,
                  borderRadius:14,padding:14,display:"flex",gap:12,alignItems:"flex-start",
                  animation:`fadeIn 0.3s ${i*0.07}s both ease`,
                  boxShadow:"0 2px 10px rgba(0,0,0,0.06)"}}>

                  <div style={{flexShrink:0}}>
                    <SuggestionCover coverUrl={s.coverUrl} title={s.title} w={56} h={78}/>
                  </div>

                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:6,marginBottom:4}}>
                      <div style={{minWidth:0}}>
                        <h4 style={{fontFamily:"'Libre Baskerville',serif",color:"#1a1a12",
                          fontSize:13,margin:"0 0 2px",lineHeight:1.25,fontWeight:700}}>{s.title}</h4>
                        {s.author && <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,
                          color:"#9a9080",fontStyle:"italic",margin:0}}>by {s.author}</p>}
                      </div>
                      <button
                        onClick={() => !isIn && setAddModal(s)}
                        disabled={isIn}
                        style={{flexShrink:0,padding:"5px 12px",borderRadius:8,border:"none",
                          cursor:isIn?"default":"pointer",
                          fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:11,
                          whiteSpace:"nowrap",transition:"all 0.2s",
                          background:isIn?"#f0fae8":"linear-gradient(135deg,#3a6b30,#5a9448)",
                          color:isIn?"#2a5010":"#fff",
                          boxShadow:isIn?"none":"0 2px 8px rgba(58,107,48,0.3)"}}>
                        {isIn ? "✓ In Library" : "+ Add"}
                      </button>
                    </div>

                    {s.synopsis && (
                      <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"#5a5048",
                        lineHeight:1.5,margin:"5px 0 7px",
                        display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",overflow:"hidden"}}>
                        {s.synopsis}
                      </p>
                    )}

                    <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:6}}>
                      {(s.tags || []).slice(0, 5).map(t => (
                        <span key={t} style={{fontSize:10,padding:"2px 8px",borderRadius:10,
                          background:"#f5f0e8",color:"#5a4a38",fontFamily:"'DM Sans',sans-serif",
                          fontWeight:500,border:"1px solid #e8e0d4"}}>
                          {t}
                        </span>
                      ))}
                    </div>

                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>
                      <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:"#7a9068",
                        fontStyle:"italic",margin:0,flex:1,
                        overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                        ✦ {s.why}
                      </p>
                      {s.nuUrl && (
                        <a href={s.nuUrl} target="_blank" rel="noopener noreferrer"
                          style={{fontSize:10,padding:"3px 10px",borderRadius:7,
                            background:"#f0fae8",color:"#2a5010",fontFamily:"'DM Sans',sans-serif",
                            fontWeight:600,textDecoration:"none",whiteSpace:"nowrap",flexShrink:0,
                            border:"1px solid #b8e0a0"}}>
                          NU ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {addModal && (
        <AddToLibraryModal
          suggestion={addModal}
          onConfirm={(status, chapter) => handleAddConfirm(addModal, status, chapter)}
          onClose={() => setAddModal(null)}
        />
      )}
    </div>
  );
}
