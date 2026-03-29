import { useState, useEffect, useCallback, useRef } from "react";
import { openDB } from "idb";
import { SAMPLE_DATA } from "../data/novelDatabase.js";

const LS_KEY = "noveltracker_library";
const DB_NAME = "novel-tracker-db";
const DB_VERSION = 1;

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("novels")) {
        db.createObjectStore("novels", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains("readingLog")) {
        // WHY: autoIncrement so each log entry gets a unique ID without us generating one
        db.createObjectStore("readingLog", { keyPath: "id", autoIncrement: true });
      }
    },
  });
}

async function idbLoadNovels() {
  const db = await getDB();
  return db.getAll("novels");
}

async function idbSaveNovels(novels) {
  const db = await getDB();
  const tx = db.transaction("novels", "readwrite");
  await tx.store.clear();
  for (const novel of novels) await tx.store.put(novel);
  await tx.done;
}

// WHY: lsLoad stays synchronous for the initial useState() call.
function lsLoad() {
  try {
    const s = localStorage.getItem(LS_KEY);
    if (s) {
      const raw = JSON.parse(s);
      return Array.isArray(raw) ? raw : (Array.isArray(raw?.novels) ? raw.novels : SAMPLE_DATA);
    }
    const legacy = localStorage.getItem("nt-v5") || localStorage.getItem("nt-v4");
    if (legacy) {
      const data = JSON.parse(legacy);
      localStorage.setItem(LS_KEY, JSON.stringify(data));
      return data;
    }
    localStorage.setItem(LS_KEY, JSON.stringify(SAMPLE_DATA));
    return SAMPLE_DATA;
  } catch {
    return SAMPLE_DATA;
  }
}

function lsSave(data) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(data)); }
  catch(e) { console.warn("localStorage save failed:", e); }
}

export default function useNovelLibrary() {
  const [novels, setNovels] = useState(lsLoad);
  const [toast, setToast]   = useState(null);
  const [backupToast, setBackupToast] = useState(false);
  const importRef = useRef(null);

  // Persist to both localStorage and IDB on every change
  useEffect(() => {
    lsSave(novels);
    idbSaveNovels(novels).catch(() => {});
  }, [novels]);

  // WHY: IDB migration — runs once on mount. If IDB is empty but localStorage
  // has data, writes it to IDB and removes the LS copy.
  useEffect(() => {
    async function migrate() {
      try {
        const db = await getDB();
        const count = await db.count("novels");
        if (count > 0) return;
        const lsData = lsLoad();
        if (!lsData.length) return;
        await idbSaveNovels(lsData);
        const idbData = await idbLoadNovels();
        if (idbData.length === lsData.length) {
          localStorage.removeItem(LS_KEY);
          setToast("✅ Your library has been upgraded to a more reliable storage format.");
        }
      } catch (e) {
        console.warn("IDB migration failed:", e);
      }
    }
    migrate();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // WHY: Backup reminder fires once per day when library >10 novels
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const lastReminder = localStorage.getItem("nt-backup-reminder");
    let shouldRemind = false;
    if (novels.length > 10 && lastReminder !== today) shouldRemind = true;
    try {
      const used = new Blob(Object.values(localStorage)).size;
      if (used / (5 * 1024 * 1024) > 0.8) shouldRemind = true;
    } catch {}
    if (shouldRemind) {
      setBackupToast(true);
      localStorage.setItem("nt-backup-reminder", today);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveNovel = useCallback(n => {
    setNovels(p => p.find(x => x.id === n.id) ? p.map(x => x.id === n.id ? n : x) : [...p, n]);
  }, []);

  const deleteNovel = useCallback(id => {
    if (!confirm("Remove this series?")) return false;
    setNovels(p => p.filter(n => n.id !== id));
    return true;
  }, []);

  // WHY: new format wraps novels in {version, exportedAt, novels}
  const exportData = useCallback(() => {
    const payload = { version: "1.0", exportedAt: new Date().toISOString(), novels };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `novel-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast("Library exported successfully! 💾");
  }, [novels]);

  const importData = useCallback((e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = JSON.parse(ev.target.result);
        const data = Array.isArray(raw) ? raw : (Array.isArray(raw?.novels) ? raw.novels : null);
        if (!data) throw new Error("invalid format");
        if (!confirm(`This will replace your current library (${novels.length} series) with ${data.length} series. Continue?`)) {
          e.target.value = "";
          return;
        }
        setNovels(data);
        lsSave(data);
        setToast(`Imported ${data.length} novels!`);
      } catch {
        setToast("Invalid file — couldn't import.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  }, [novels]);

  return {
    novels, setNovels,
    saveNovel, deleteNovel,
    exportData, importData, importRef,
    toast, setToast,
    backupToast, setBackupToast,
  };
}
