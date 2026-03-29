export const GENRES = [
  "Isekai","Fantasy","Romance","Action","Cultivation","System",
  "Horror","Slice of Life","Sci-Fi","Mystery","Comedy","Drama",
  "Thriller","Martial Arts","Magic","Adventure","Psychological","Mecha",
];

export const GENRE_COLORS = {
  "Isekai":"#7ab8d8","Fantasy":"#b09cdc","Romance":"#e8a0b0","Action":"#e89060",
  "Cultivation":"#78c878","System":"#a0c8f0","Horror":"#c07888","Slice of Life":"#d4c870",
  "Sci-Fi":"#80b8d8","Mystery":"#a890c0","Comedy":"#f0c858","Drama":"#d4a070",
  "Thriller":"#e88078","Martial Arts":"#f0a860","Magic":"#c0a8e8","Adventure":"#88c898",
  "Psychological":"#c890b8","Mecha":"#90b8d8",
};

export const STATUS_CFG = {
  "Reading":      {bg:"#dcf0cc",text:"#1e4a08",dot:"#4a9a18"},
  "Completed":    {bg:"#cce4f8",text:"#0a2e58",dot:"#2870c0"},
  "Dropped":      {bg:"#fce4dc",text:"#5a1408",dot:"#d03820"},
  "Plan to Read": {bg:"#faf0cc",text:"#4a3a08",dot:"#c09010"},
};

export const COVER_PALS = [
  ["#d4786a","#f0a898"],["#6a9ad4","#98bef0"],["#7ac87a","#a8e0a8"],
  ["#c87ad4","#e0a8f0"],["#d4b46a","#f0d898"],["#6ac8c8","#98e8e8"],
  ["#d47a9a","#f0a8c0"],["#9ac87a","#c0e8a8"],
];

export const getPal = (t) =>
  COVER_PALS[t.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % COVER_PALS.length];

export const getInits = (t) =>
  t.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();

export const uid = () => Math.random().toString(36).slice(2, 9);
