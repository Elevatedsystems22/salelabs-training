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

let checked = { at: 0, out: null };
async function hearTest(site) {
  const said = "Hey Danielle, this is Brandon with Globe Life. Are you married?", model = process.env.STT_MODEL || "scribe_v3_live";
  const a = await fetch(`${API}/text-to-speech/CwhRBWXzGAHq8TQ4Fs17/stream?output_format=pcm_16000`, { method: "POST", headers: { "xi-api-key": KEY(), "content-type": "application/json" }, body: JSON.stringify({ text: said, model_id: "eleven_flash_v2_5" }) });
  if (!a.ok) throw new Error("voice " + a.status);
  const pcm = Buffer.concat([Buffer.from(await a.arrayBuffer()), Buffer.alloc(32000 * 1.5)]);
  const tk = await (await fetch(`${API}/single-use-token/realtime_scribe`, { method: "POST", headers: { "xi-api-key": KEY() } })).json();
  const q = new URLSearchParams({ model_id: model, token: tk.token, audio_format: "pcm_16000", language_code: "en", commit_strategy: "vad", vad_silence_threshold_secs: "0.7" });
  // the same word list the calls send, read from the page itself
  const list = JSON.parse(((await (await fetch(site + "/quickstart.html")).text()).match(/const STT_KEYTERMS = (\[[\s\S]*?\]);/) || [0, "[]"])[1]);
  list.forEach(t => q.append("keyterms", t));
  return await new Promise(ok => {
    const t0 = Date.now(), types = {}, ws = new WebSocket(`${API.replace(/^http/, "ws")}/speech-to-text/realtime?` + q); let heard = [], partial = "", first = 0, err = "", tm;
    const end = why => { clearInterval(tm); clearTimeout(to); try { ws.close(); } catch (e) {} ok({ ok: !!(heard.length || partial), model, said, heard: heard.join(" ") || partial, firstWordsMs: first, terms: list.length, types, why: err || why }); };
    const to = setTimeout(() => end("done"), 8500);
    ws.onopen = () => { let i = 0; tm = setInterval(() => { if (i >= pcm.length) return clearInterval(tm); ws.send(JSON.stringify({ message_type: "input_audio_chunk", audio_base_64: pcm.subarray(i, i + 8000).toString("base64") })); i += 8000; }, 200); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } const t = m.message_type || "?"; types[t] = (types[t] || 0) + 1; if (/transcript/.test(t) && m.text) { first = first || Date.now() - t0; if (/committed/.test(t)) heard.push(m.text); else partial = m.text; } if (/error|exceeded|limited|exhausted/i.test(t)) err = t + " " + (m.error || ""); };
    ws.onerror = () => { err = err || "socket_error"; }; ws.onclose = e => end("closed " + e.code + " " + e.reason);
  });
}

export default async (req) => {
  const path = new URL(req.url).pathname;
  if (path === "/api/stt/status") {
    // A real check (the key exists AND has Speech to Text permission), cached for 10 minutes.
    if (!KEY()) return json({ ok: false, reason: "missing_key" });
    // ?check=1 speaks one line and listens to it the same way a call does, then reports the words (at most once every ten minutes).
    if (new URL(req.url).searchParams.get("check")) {
      if (Date.now() - checked.at > 600000) checked = { at: Date.now(), out: await hearTest(new URL(req.url).origin).catch(e => ({ ok: false, why: String(e.message || e).slice(0, 300) })) };
      return json(checked.out);
    }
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
