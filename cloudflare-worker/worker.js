/**
 * Novel Tracker — Gemini AI Proxy (Cloudflare Worker)
 *
 * DEPLOY:
 *   1. Install Wrangler: npm install -g wrangler
 *   2. Login: wrangler login
 *   3. Set your Gemini API key: wrangler secret put GEMINI_API_KEY
 *   4. Create a KV namespace for rate limiting:
 *        wrangler kv:namespace create "RATE_LIMIT"
 *      Copy the id into wrangler.toml (see below)
 *   5. Deploy: wrangler deploy
 *   6. Copy the deployed URL into your app's .env:
 *        VITE_GEMINI_PROXY_URL=https://your-worker.your-subdomain.workers.dev
 *
 * wrangler.toml example:
 * ─────────────────────────────
 * name = "novel-tracker-proxy"
 * main = "cloudflare-worker/worker.js"
 * compatibility_date = "2024-01-01"
 *
 * [[kv_namespaces]]
 * binding = "RATE_LIMIT"
 * id = "<your-kv-namespace-id>"
 * ─────────────────────────────
 *
 * SECURITY:
 *   - GEMINI_API_KEY is stored as a Wrangler secret (server-side only, never sent to browser)
 *   - Rate limit: 20 AI-fill requests per IP per day (resets at UTC midnight)
 *   - CORS: only allows requests from your app's origin (set ALLOWED_ORIGIN env var)
 */

const DAILY_LIMIT = 20;

export default {
  async fetch(request, env) {
    // ── CORS preflight ──────────────────────────────────────────────────────
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "*"; // WHY: lock down in production
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders(allowedOrigin),
      });
    }

    // ── Only allow POST ─────────────────────────────────────────────────────
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, allowedOrigin);
    }

    // ── Rate limiting via KV (20 req/IP/day) ────────────────────────────────
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const rateLimitKey = `rate:${ip}:${today}`;

    let count = 0;
    try {
      const stored = await env.RATE_LIMIT.get(rateLimitKey);
      count = stored ? parseInt(stored, 10) : 0;
    } catch {
      // WHY: if KV is unavailable, fail open to avoid blocking all users
    }

    if (count >= DAILY_LIMIT) {
      return json(
        { error: "Daily AI quota reached. Try again tomorrow or fill details manually." },
        429,
        allowedOrigin
      );
    }

    // ── Parse request body ──────────────────────────────────────────────────
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400, allowedOrigin);
    }

    const { title } = body;
    if (!title || typeof title !== "string" || title.length > 300) {
      return json({ error: "Missing or invalid title" }, 400, allowedOrigin);
    }

    // ── Proxy to Gemini ─────────────────────────────────────────────────────
    const prompt = `Search novelupdates.com for the novel titled "${title}".
Find its Novel Updates page and extract:
1. Cover image URL — look for img src containing "cdn.novelupdates.com" or "novelupdates.com/images"
2. Synopsis/description text
3. Author name
4. Genre/tags listed on the page
5. Latest chapter number if shown

Return ONLY this JSON object (no markdown):
{
  "coverUrl": "https://... full image URL from novelupdates.com, empty string if not found",
  "synopsis": "synopsis text from the page",
  "author": "author name",
  "genres": ["tag1","tag2"],
  "totalChapters": 0
}`;

    let geminiResponse;
    try {
      geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
          }),
          signal: AbortSignal.timeout(15000),
        }
      );
    } catch (e) {
      return json({ error: "Upstream AI service unavailable" }, 502, allowedOrigin);
    }

    if (!geminiResponse.ok) {
      return json({ error: `AI service error: ${geminiResponse.status}` }, 502, allowedOrigin);
    }

    const geminiData = await geminiResponse.json();
    const text = (geminiData.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || "")
      .join("")
      .replace(/```json|```/g, "")
      .trim();

    const match = text.match(/\{[\s\S]*?\}/);
    if (!match) {
      return json({ error: "Could not parse AI response" }, 500, allowedOrigin);
    }

    let parsed;
    try {
      parsed = JSON.parse(match[0]);
    } catch {
      return json({ error: "Malformed AI response JSON" }, 500, allowedOrigin);
    }

    if (parsed.coverUrl && !parsed.coverUrl.startsWith("http")) {
      parsed.coverUrl = "";
    }

    // ── Increment rate limit counter ────────────────────────────────────────
    try {
      // WHY: TTL of 86400s ensures the counter auto-expires at/after midnight
      await env.RATE_LIMIT.put(rateLimitKey, String(count + 1), { expirationTtl: 86400 });
    } catch {}

    // ── Return result ───────────────────────────────────────────────────────
    return json(
      { ...parsed, remainingToday: DAILY_LIMIT - count - 1 },
      200,
      allowedOrigin
    );
  },
};

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}

function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(origin),
    },
  });
}
