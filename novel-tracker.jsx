import { useState, useEffect, useCallback } from "react";

// ── Utilities & constants
import { uid } from "./utils/constants.js";

// ── Hooks
import useNovelLibrary from "./hooks/useNovelLibrary.js";
import useReadingLog   from "./hooks/useReadingLog.js";

// ── Components
import { Sidebar, MobileTabBar }            from "./components/Sidebar.jsx";
import { LibraryBody, LibrarySearch, SuggestionsBar } from "./components/LibraryPanel.jsx";
import { SuggestionsBody }                  from "./components/DiscoverTab.jsx";
import { DetailPanel, EmptyPanel }          from "./components/DetailPanel.jsx";
import { SettingsModal }                    from "./components/SettingsPanel.jsx";
import { FormModal }                        from "./components/FormModal.jsx";
import { Toast, ActionToast, ConfettiEffect, OfflineBanner } from "./components/Atoms.jsx";

/* ── fonts ── */
const fl = document.createElement("link");
fl.rel = "stylesheet";
fl.href = "https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap";
document.head.appendChild(fl);

const css = document.createElement("style");
css.textContent = `
*{box-sizing:border-box;margin:0;padding:0;}
body{background:#f0ebe0;font-family:'DM Sans',system-ui,sans-serif;}
::-webkit-scrollbar{width:6px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:#c8c3b8;border-radius:10px;}
::-webkit-scrollbar-thumb:hover{background:#a8a39a;}
@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes popIn{from{opacity:0;transform:scale(0.96)}to{opacity:1;transform:scale(1)}}
@keyframes hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}
@keyframes toastIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes confettiDrop{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(80px) rotate(360deg);opacity:0}}
@keyframes offlineBannerIn{from{opacity:0;transform:translateY(-100%)}to{opacity:1;transform:translateY(0)}}
.card:hover{background:#fafaf8!important;border-color:#c0b8d0!important;box-shadow:0 6px 24px rgba(0,0,0,0.10)!important;transform:translateY(-1px);}
.card{transition:all 0.18s cubic-bezier(.2,.8,.2,1);}
.pill-tag{transition:all 0.15s;}
.pill-tag:hover{filter:brightness(0.93);}
.nav-icon:hover{background:rgba(255,255,255,0.15)!important;}
input:focus,select:focus,textarea:focus{outline:none!important;border-color:#4a7a30!important;box-shadow:0 0 0 3px rgba(74,122,48,0.15)!important;}

/* ── focus-visible: keyboard navigation rings ── */
:focus-visible{outline:3px solid #4a7a30!important;outline-offset:2px!important;border-radius:4px;}
button:focus-visible,a:focus-visible{box-shadow:0 0 0 3px rgba(74,122,48,0.40)!important;outline:none!important;}

/* ── mobile bottom sheet + tab bar ── */
@keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
.bottom-tab-bar{display:none;}
@media(max-width:768px){
  .app-root{overflow-x:hidden!important;}
  .sidebar-desktop{display:none!important;}
  .bottom-tab-bar{
    display:flex!important;position:fixed;bottom:0;left:0;right:0;
    height:64px;background:#1e2f1c;z-index:900;align-items:stretch;
    box-shadow:0 -3px 20px rgba(0,0,0,0.20);
  }
  .detail-panel{
    position:fixed!important;bottom:0!important;left:0!important;right:0!important;
    width:100%!important;height:60vh!important;
    border-radius:20px 20px 0 0!important;
    z-index:800!important;border-left:none!important;
    border-top:1px solid #e8e2d8!important;
    animation:sheetUp 0.3s cubic-bezier(.2,.8,.2,1)!important;
    overflow-y:auto!important;
  }
  .main-content{padding-bottom:72px!important;}
  .top-bar{padding:8px 14px!important;}
  .form-modal-inner{max-height:80vh!important;width:calc(100vw - 24px)!important;}
}
`;
document.head.appendChild(css);

// WHY: env variable lets the developer set their own Cloudflare Worker URL at
// build time. If not set, AI auto-fill is disabled gracefully.
const PROXY_URL = import.meta.env.VITE_GEMINI_PROXY_URL || "";

export default function App() {
  const {
    novels, setNovels,
    saveNovel, deleteNovel,
    exportData, importData, importRef,
    toast, setToast,
    backupToast, setBackupToast,
  } = useNovelLibrary();

  const { streak, setStreak, goalMet } = useReadingLog();

  const [page,         setPage]         = useState("library");
  const [selected,     setSelected]     = useState(null);
  const [showForm,     setShowForm]     = useState(false);
  const [editTarget,   setEditTarget]   = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQ,      setSearchQ]      = useState("");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isOnline,     setIsOnline]     = useState(navigator.onLine);

  // Keep selected in sync when novels change
  useEffect(() => {
    if (selected) setSelected(s => novels.find(n => n.id === s.id) || null);
  }, [novels]); // eslint-disable-line react-hooks/exhaustive-deps

  // PWA install prompt capture
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Online/offline banner
  useEffect(() => {
    const onOnline  = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online",  onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online",  onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const updateChapter = useCallback((id, delta = 1) => {
    const today = new Date().toISOString().split("T")[0];
    setNovels(p => p.map(n => {
      if (n.id !== id) return n;
      const newCh = Math.max(0, Number(n.currentChapter || 0) + delta);
      return {...n, currentChapter:newCh, history:[...(n.history||[]), {date:today, ch:newCh}]};
    }));
  }, [setNovels]);

  const handleDeleteNovel = useCallback((id) => {
    const removed = deleteNovel(id);
    if (removed) setSelected(s => s?.id === id ? null : s);
  }, [deleteNovel]);

  const openEdit  = useCallback(n => { setEditTarget(n); setShowForm(true); }, []);
  const showToast = useCallback(msg => setToast(msg), [setToast]);

  const handleSaveNovel = useCallback(n => {
    saveNovel(n);
    setShowForm(false);
    setEditTarget(null);
  }, [saveNovel]);

  return (
    <div className="app-root" style={{display:"flex",height:"100vh",background:"#f0ebe0",overflow:"hidden"}}>

      {/* ── LEFT ICON SIDEBAR (desktop) ── */}
      <Sidebar
        page={page} onSetPage={setPage}
        onExport={exportData} onImport={importData}
        onSettings={() => setShowSettings(true)}
        streak={streak} importRef={importRef}
      />

      {/* ── MIDDLE: main content ── */}
      <div className="main-content" style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
        {/* top bar */}
        <div className="top-bar" style={{background:"#ffffff",padding:"11px 24px",display:"flex",
          alignItems:"center",gap:14,flexShrink:0,
          borderBottom:"1px solid #e8e2d8",
          boxShadow:"0 2px 8px rgba(0,0,0,0.05)"}}>
          {page === "library"
            ? <LibrarySearch novels={novels} onAdd={() => { setEditTarget(null); setShowForm(true); }}
                searchQ={searchQ} onSearch={setSearchQ}
                onSelectNovel={setSelected} selectedId={selected?.id}
                onEdit={openEdit} onDelete={handleDeleteNovel}/>
            : <SuggestionsBar/>
          }
          {/* PWA install button */}
          {installPrompt && (
            <button
              aria-label="Install Novel Tracker as an app"
              onClick={async () => {
                installPrompt.prompt();
                const { outcome } = await installPrompt.userChoice;
                if (outcome === "accepted") setInstallPrompt(null);
              }}
              style={{padding:"7px 14px",borderRadius:9,border:"1.5px solid #4a7a30",
                background:"#f0fae8",color:"#2a5010",cursor:"pointer",whiteSpace:"nowrap",
                fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:12,flexShrink:0}}>
              📲 Install App
            </button>
          )}
        </div>

        {/* page body */}
        <div style={{flex:1,overflow:"auto",padding:"22px 24px"}}>
          {page === "library"
            ? <LibraryBody novels={novels} onSelectNovel={setSelected}
                selectedId={selected?.id} onEdit={openEdit} onDelete={handleDeleteNovel}
                searchQ={searchQ} onUpdateChapter={updateChapter}/>
            : <SuggestionsBody novels={novels} onAddToLibrary={handleSaveNovel}
                showToast={showToast} proxyUrl={PROXY_URL}
                onNeedKey={() => setShowSettings(true)}/>
          }
        </div>
      </div>

      {/* ── RIGHT DETAIL PANEL (desktop) / BOTTOM SHEET (mobile) ── */}
      {selected && (
        <DetailPanel novel={selected} onClose={() => setSelected(null)}
          onEdit={openEdit} onDelete={handleDeleteNovel}/>
      )}
      {!selected && page === "library" && (
        <EmptyPanel novels={novels} onAdd={() => { setEditTarget(null); setShowForm(true); }}/>
      )}

      {/* ── MOBILE BOTTOM TAB BAR ── */}
      <MobileTabBar
        page={page} onSetPage={setPage}
        onExport={exportData} onImport={importData}
        onSettings={() => setShowSettings(true)}
        importRef={importRef}
      />

      {/* modals */}
      {showForm && (
        <FormModal initial={editTarget} onSave={handleSaveNovel}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          proxyUrl={PROXY_URL}/>
      )}

      {/* toasts */}
      {toast && <Toast msg={toast} onDone={() => setToast(null)}/>}
      {backupToast && (
        <ActionToast
          msg="Backup reminder: Export your library to avoid data loss."
          actionLabel="Export Now"
          onAction={exportData}
          onDone={() => setBackupToast(false)}
        />
      )}

      {/* Daily goal confetti */}
      {goalMet && <ConfettiEffect/>}

      {/* Offline banner */}
      {!isOnline && <OfflineBanner/>}

      {/* Settings modal */}
      {showSettings && (
        <SettingsModal
          streak={streak}
          onStreakChange={setStreak}
          onClose={() => setShowSettings(false)}
          proxyUrl={PROXY_URL}
        />
      )}
    </div>
  );
}
