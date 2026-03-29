// WHY: PROXY_URL is passed in at call-site from the App's env variable
// so this module stays free of Vite-specific import.meta references.

/* Scrape NU search results page for first cover image */
export async function fetchNUCoverDirect(title) {
  try {
    const targetUrl = `https://www.novelupdates.com/?s=${encodeURIComponent(title)}&post_type=seriesplans`;
    const proxyUrl = `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`;
    const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return "";
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const selectors = [
      ".search_img_label img",
      ".wpb_imgs",
      "img.img-responsive",
      "img[src*='cdn.novelupdates']",
      "img[src*='novelupdates.com/images']",
    ];
    for (const sel of selectors) {
      const img = doc.querySelector(sel);
      if (img) {
        const src = img.getAttribute("src") || img.getAttribute("data-src") || img.getAttribute("data-lazy-src");
        if (src && (src.startsWith("http") || src.startsWith("//"))) {
          return src.startsWith("//") ? "https:" + src : src;
        }
      }
    }
    return "";
  } catch {
    return "";
  }
}

/* Scrape NU series page (by slug) for the main cover image */
export async function fetchNUSeriesCover(slug) {
  if (!slug) return "";
  try {
    const targetUrl = `https://www.novelupdates.com/series/${slug}/`;
    const proxyUrl = `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`;
    const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return "";
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const selectors = [
      ".seriesimg img",
      ".fimgb img",
      "img[src*='cdn.novelupdates']",
      "img[src*='novelupdates.com/images']",
    ];
    for (const sel of selectors) {
      const img = doc.querySelector(sel);
      if (img) {
        const src = img.getAttribute("src") || img.getAttribute("data-src");
        if (src && src.startsWith("http")) return src;
      }
    }
    return "";
  } catch {
    return "";
  }
}

/* ══ Direct NovelUpdates search — scrapes search results via corsproxy.io ══ */
export async function searchNU(query, limit = 10) {
  const url = `https://www.novelupdates.com/?s=${encodeURIComponent(query)}&post_type=seriesplans`;
  const proxied = `https://corsproxy.io/?url=${encodeURIComponent(url)}`;
  const res = await fetch(proxied, { signal: AbortSignal.timeout(18000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const doc = new DOMParser().parseFromString(html, "text/html");

  const novels = [];
  doc.querySelectorAll(".search_main_box_nu").forEach(box => {
    const titleEl = box.querySelector(".search_title a");
    if (!titleEl) return;
    const nuUrl  = titleEl.href || "";
    const title  = titleEl.textContent.trim();
    const slug   = nuUrl.split("/series/")[1]?.replace(/\/$/, "") || "";
    const imgEl  = box.querySelector(".search_img_label img, .search_img img, img.lazy");
    const coverUrl = (
      imgEl?.getAttribute("data-src") ||
      imgEl?.getAttribute("data-lazy-src") ||
      imgEl?.getAttribute("src") || ""
    ).trim();
    const synEl   = box.querySelector(".g_praent, [id^='desc']");
    const synopsis = synEl?.textContent?.trim().slice(0, 500) || "";
    const tags    = [...box.querySelectorAll(".search_genre_nu a")]
      .map(a => a.textContent.trim()).filter(Boolean).slice(0, 6);
    const authorEl = box.querySelector(".search_author_nu, .g_authr");
    const author  = authorEl?.textContent?.replace(/author\(s\):/i, "").trim() || "";
    if (title) novels.push({ title, nuUrl, nuSlug: slug, coverUrl, synopsis, tags, author,
      why: `Found on Novel Updates for "${query}"` });
  });
  return novels.slice(0, limit);
}

// WHY: fetchNovelInfo calls our own Cloudflare Worker proxy instead of Gemini
// directly — no API key is ever stored in the browser.
export async function fetchNovelInfo(title, proxyUrl) {
  // Fast path: try scraping NU directly for cover
  const scrapedCover = await fetchNUCoverDirect(title);

  if (!proxyUrl) throw new Error("no-proxy");

  const res = await fetch(proxyUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
    signal: AbortSignal.timeout(20000),
  });

  if (res.status === 429) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Daily AI quota reached. Try again tomorrow or fill details manually.");
  }
  if (!res.ok) throw new Error(`Proxy error ${res.status}`);

  const parsed = await res.json();
  if (parsed.coverUrl && !parsed.coverUrl.startsWith("http")) parsed.coverUrl = "";
  if (!parsed.coverUrl && scrapedCover) parsed.coverUrl = scrapedCover;
  return parsed;
}
