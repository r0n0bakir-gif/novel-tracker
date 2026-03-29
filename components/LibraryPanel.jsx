import { useState } from "react";
import { STATUS_CFG, GENRE_COLORS } from "../utils/constants.js";
import { Frog } from "./Atoms.jsx";
import { BookCard, ReadingCard } from "./NovelCard.jsx";

/* ══ Library search bar ══ */
export function LibrarySearch({ novels, onAdd, searchQ = "", onSearch }) {
  return (
    <>
      <div style={{flex:1,display:"flex",alignItems:"center",gap:8,
        background:"#f5f0e8",borderRadius:10,padding:"8px 14px",border:"1.5px solid #e4ddd0"}}>
        <span style={{color:"#9a9080",fontSize:14}} aria-hidden="true">🔍</span>
        <input value={searchQ} onChange={e => onSearch(e.target.value)}
          placeholder="Search titles, authors..."
          aria-label="Search your library by title or author"
          style={{flex:1,background:"transparent",border:"none",fontSize:13,
            fontFamily:"'DM Sans',sans-serif",color:"#1a1a12",fontWeight:400}}/>
      </div>
      <button onClick={onAdd}
        aria-label="Add a new series to your library"
        style={{padding:"9px 20px",borderRadius:10,border:"none",cursor:"pointer",
          background:"linear-gradient(135deg,#3a6b30,#5a9448)",color:"#fff",
          fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,
          boxShadow:"0 2px 12px rgba(58,107,48,0.35)",whiteSpace:"nowrap",letterSpacing:0.1}}>
        + Add Series
      </button>
    </>
  );
}

export function SuggestionsBar() {
  return (
    <span style={{fontFamily:"'Libre Baskerville',serif",fontSize:15,color:"#3a4a30",fontStyle:"italic",letterSpacing:0.2}}>
      Discover novels from Novel Updates ✦
    </span>
  );
}

/* ══ Library body ══ */
export function LibraryBody({ novels, onSelectNovel, selectedId, onEdit, onDelete, searchQ = "", onUpdateChapter }) {
  const [fStatus, setFStatus] = useState("All");
  const [fGenre,  setFGenre]  = useState("All");
  const [sort,    setSort]    = useState("title");
  const allGenres = [...new Set(novels.flatMap(n => n.genres))].sort();

  const list = novels.filter(n => {
    if (fStatus !== "All" && n.status !== fStatus) return false;
    if (fGenre  !== "All" && !n.genres.includes(fGenre)) return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      if (!n.title.toLowerCase().includes(q) && !n.author.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sort === "title")    return a.title.localeCompare(b.title);
    if (sort === "rating")   return b.rating - a.rating;
    return (b.currentChapter / (b.totalChapters || 1)) - (a.currentChapter / (a.totalChapters || 1));
  });

  const stats = [
    {label:"Total",    val:novels.length,                                                          icon:"📚"},
    {label:"Reading",  val:novels.filter(n => n.status === "Reading").length,                      icon:"📖"},
    {label:"Done",     val:novels.filter(n => n.status === "Completed").length,                    icon:"✅"},
    {label:"Queue",    val:novels.filter(n => n.status === "Plan to Read").length,                 icon:"🔖"},
    {label:"Chapters", val:novels.reduce((a, n) => a + Number(n.currentChapter||0), 0).toLocaleString(), icon:"📄"},
  ];

  return (
    <div>
      {/* Stats strip */}
      <div style={{display:"flex",gap:10,marginBottom:20,flexWrap:"wrap"}}>
        {stats.map(s => (
          <div key={s.label} style={{flex:"1 1 90px",background:"#ffffff",
            borderRadius:14,padding:"12px 16px",border:"1px solid #e8e2d8",
            display:"flex",alignItems:"center",gap:10,
            boxShadow:"0 2px 8px rgba(0,0,0,0.05)"}}>
            <span style={{fontSize:20}}>{s.icon}</span>
            <div>
              <div style={{fontFamily:"'Libre Baskerville',serif",fontWeight:700,
                color:"#1a1a12",fontSize:22,lineHeight:1}}>{s.val}</div>
              <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:500,
                color:"#7a7a6a",textTransform:"uppercase",letterSpacing:0.8,marginTop:1}}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter pills */}
      <div style={{display:"flex",gap:7,marginBottom:12,flexWrap:"wrap",alignItems:"center"}}>
        <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:600,color:"#7a7a6a",letterSpacing:0.5}}>STATUS:</span>
        {["All", ...Object.keys(STATUS_CFG)].map(s => (
          <button key={s} className="pill-tag"
            onClick={() => setFStatus(s)}
            style={{padding:"5px 14px",borderRadius:20,border:"1.5px solid",cursor:"pointer",
              fontSize:11,fontFamily:"'DM Sans',sans-serif",fontWeight:600,
              background:fStatus===s?"#3a6b30":"#ffffff",
              color:fStatus===s?"#ffffff":"#4a4a3a",
              borderColor:fStatus===s?"#3a6b30":"#e0dbd2"}}>
            {s}
          </button>
        ))}
        <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:10,fontWeight:600,color:"#7a7a6a",letterSpacing:0.5,marginLeft:6}}>SORT:</span>
        <select value={sort} onChange={e => setSort(e.target.value)}
          style={{padding:"5px 12px",borderRadius:20,border:"1.5px solid #e0dbd2",
            background:"#ffffff",color:"#3a3a2a",fontSize:11,
            fontFamily:"'DM Sans',sans-serif",fontWeight:500,cursor:"pointer"}}>
          <option value="title">Title A–Z</option>
          <option value="rating">Rating ★</option>
          <option value="progress">Progress %</option>
        </select>
      </div>

      {/* Genre pills */}
      <div style={{display:"flex",gap:6,marginBottom:22,flexWrap:"wrap"}}>
        {["All", ...allGenres].map(g => (
          <button key={g} className="pill-tag"
            onClick={() => setFGenre(g)}
            style={{padding:"4px 12px",borderRadius:20,border:"1.5px solid",cursor:"pointer",
              fontSize:11,fontFamily:"'DM Sans',sans-serif",fontWeight:500,
              background:fGenre===g?(GENRE_COLORS[g]||"#7a9a60"):"#ffffff",
              color:fGenre===g?"#ffffff":"#4a4a3a",
              borderColor:fGenre===g?(GENRE_COLORS[g]||"#7a9a60"):"#e0dbd2"}}>
            {g}
          </button>
        ))}
      </div>

      {/* Currently reading section */}
      {novels.some(n => n.status === "Reading") && (
        <div style={{marginBottom:26}}>
          <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:15,fontWeight:700,
            color:"#1a1a12",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
            <span style={{width:3,height:18,background:"#4a9030",borderRadius:4,display:"inline-block"}}/>
            Currently Reading
          </h2>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {novels.filter(n => n.status === "Reading").map(n => (
              <ReadingCard key={n.id} novel={n} onSelect={onSelectNovel}
                selected={selectedId === n.id} onUpdateChapter={onUpdateChapter}/>
            ))}
          </div>
        </div>
      )}

      {/* All books section */}
      <h2 style={{fontFamily:"'Libre Baskerville',serif",fontSize:15,fontWeight:700,
        color:"#1a1a12",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
        <span style={{width:3,height:18,background:"#c47235",borderRadius:4,display:"inline-block"}}/>
        All Series
        <span style={{fontSize:12,color:"#9a9a88",fontFamily:"'DM Sans',sans-serif",fontWeight:400}}>({list.length})</span>
      </h2>

      {list.length === 0 ? (
        <div style={{textAlign:"center",padding:"48px 20px",background:"#ffffff",
          borderRadius:16,border:"2px dashed #e0dbd2"}}>
          <Frog sz={48}/>
          <p style={{fontFamily:"'Libre Baskerville',serif",color:"#8a8a78",
            fontSize:15,margin:"14px 0 4px",fontStyle:"italic"}}>nothing here yet...</p>
          <p style={{fontFamily:"'DM Sans',sans-serif",color:"#a0a090",fontSize:12,fontWeight:500}}>try different filters!</p>
        </div>
      ) : (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))",gap:14}}>
          {list.map(n => (
            <BookCard key={n.id} novel={n}
              selected={selectedId === n.id}
              onSelect={() => onSelectNovel(n)}
              onEdit={onEdit} onDelete={onDelete}/>
          ))}
        </div>
      )}
    </div>
  );
}
