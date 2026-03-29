// WHY: AniList is used instead of direct Novel Updates API because it's
// CORS-friendly, requires no auth, and has reliable cover art.
export async function searchAniList(query, limit = 8) {
  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      query: `{
        Page(perPage:${limit}){
          media(search:${JSON.stringify(query)},type:MANGA,sort:SEARCH_MATCH){
            title{english romaji}
            description(asHtml:false)
            coverImage{large}
            genres
            staff(sort:RELEVANCE,perPage:5){edges{role node{name{full}}}}
          }
        }
      }`,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`AniList ${res.status}`);
  const data = await res.json();
  return (data.data?.Page?.media || []).map((m) => ({
    title: m.title.english || m.title.romaji,
    author:
      m.staff.edges.find((e) => /story|original|author/i.test(e.role))?.node.name.full ||
      m.staff.edges[0]?.node.name.full ||
      "",
    synopsis: (m.description || "").replace(/<[^>]+>/g, "").replace(/\n+/g, " ").trim(),
    genres: m.genres || [],
    tags: m.genres || [],
    coverUrl: m.coverImage?.large || "",
    nuUrl: "",
    why: "from AniList",
  }));
}

// Batch cover enrichment — sends one multi-alias GraphQL query instead of N individual ones
export async function enrichCovers(list) {
  if (!list.length) return list;
  try {
    const aliases = list
      .map((n, i) => `m${i}: Media(search: ${JSON.stringify(n.title)}, type: MANGA) { coverImage { large } }`)
      .join("\n");
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: `{ ${aliases} }` }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json();
    return list.map((n, i) => {
      const cover = data.data?.[`m${i}`]?.coverImage?.large;
      return cover ? { ...n, coverUrl: cover } : n;
    });
  } catch {
    return list;
  }
}
