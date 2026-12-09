/* Live speech-to-text for practice calls, role-plays and drills (ElevenLabs Scribe realtime).
   GET  /api/stt/status -> { ok }   is live transcription set up
   POST /api/stt/token  -> { ok:true, token, model }   a single-use pass the browser uses to stream the mic straight to ElevenLabs.
                           { ok:false, reason }         when there's no key or the daily cap is reached (the course falls back to Chrome's built-in recognition).
   The API key never leaves Netlify. Each pass works once and expires after 15 minutes.
   Needs ELEVENLABS_API_KEY (the same key as the family voices). Optional:
   STT_MODEL (default scribe_v3_live), STT_DAILY_SESSIONS (default 3000 mic starts a day across the team). */
import { getStore } from "@netlify/blobs";
import { allowed, json } from "../lib/guard.mjs";
import { addUsage, whoFrom } from "../lib/usage.mjs";

const API = process.env.ELEVENLABS_API_BASE || "https://api.elevenlabs.io/v1";
const KEY = () => process.env.ELEVENLABS_API_KEY;
let statusCache = { at: 0, ok: false, code: 0 };
const chicagoDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });

export default async (req) => {
  const path = new URL(req.url).pathname;
  if (path === "/api/stt/status") {
    // A real check (the key exists AND has Speech to Text permission), cached for 10 minutes.
    if (!KEY()) return json({ ok: false, reason: "missing_key" });
    if (Date.now() - statusCache.at > 10 * 60 * 1000) {
      try { const r = await fetch(`${API}/single-use-token/realtime_scribe`, { method: "POST", headers: { "xi-api-key": KEY() } }); statusCache = { at: Date.now(), ok: r.ok, code: r.status }; }
      catch (e) { statusCache = { at: Date.now(), ok: false, code: 0 }; }
    }
    return json({ ok: statusCache.ok, ...(statusCache.ok ? {} : { reason: statusCache.code === 401 || statusCache.code === 403 ? "key_permission" : "elevenlabs_error" }) });
  }
  if (path !== "/api/stt/token" || req.method !== "POST") return json({ error: "not_found" }, 404);
  if (!allowed(req)) return json({ error: "forbidden" }, 403);
  if (!KEY()) return json({ ok: false, reason: "missing_key" });

  // Team-wide daily cap, so a stuck page can't run up the bill.
  const db = getStore({ name: "tts", consistency: "strong" }), dayKey = "stt/" + chicagoDay();
  const cap = Number(process.env.STT_DAILY_SESSIONS || 3000);
  const used = Number(await db.get(dayKey).catch(() => 0)) || 0;
  if (used >= cap) return json({ ok: false, reason: "daily_cap" });

  try {
    const r = await fetch(`${API}/single-use-token/realtime_scribe?max_session_duration_seconds=3600`, { method: "POST", headers: { "xi-api-key": KEY() } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.token) return json({ ok: false, reason: "elevenlabs_error", status: r.status });
    await db.set(dayKey, String(used + 1)).catch(() => {});
    addUsage(whoFrom(req), { sttSessions: 1 });
    return json({ ok: true, token: j.token, model: process.env.STT_MODEL || "scribe_v3_live" });
  } catch (e) { return json({ ok: false, reason: "elevenlabs_error" }); }
};

export const config = { path: ["/api/stt/token", "/api/stt/status"] };
