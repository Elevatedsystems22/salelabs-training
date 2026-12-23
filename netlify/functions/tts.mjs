/* Family voices for practice calls (ElevenLabs).
   GET  /api/tts/status?speakers=Tasha:f,Earl:mo,...   -> { ok, cast:{name:voiceId} }   ok=false when no key (the course falls back to built-in voices)
   POST /api/tts            { text, voiceId }           -> audio/mpeg
   GET  /api/tts/voices     managers: voices on the ElevenLabs account
   POST /api/tts/cast       admins: { cast:{name:voiceId} } saves voice picks for every agent
   Needs ELEVENLABS_API_KEY. Optional: VOICE_MODEL (default eleven_v4_turbo, the expressive live voice),
   ELEVENLABS_MODEL (the backup voice if that one fails; default eleven_flash_v2_5),
   TTS_DAILY_CHAR_LIMIT (default 400000 characters a day across the whole team, roughly 130 practice calls). */
import { addUsage, whoFrom } from "../lib/usage.mjs";
import { getStore } from "@netlify/blobs";
import { allowed, json } from "../lib/guard.mjs";
import { authManager } from "../lib/auth.mjs";

const API = process.env.ELEVENLABS_API_BASE || "https://api.elevenlabs.io/v1";
const KEY = () => process.env.ELEVENLABS_API_KEY;
const VID = /^[A-Za-z0-9]{10,40}$/;
const db = () => getStore({ name: "tts", consistency: "strong" });
const chicagoDay = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });

/* Two voices: the expressive one acts out cues like [sighs]; the backup takes over, without cues, if the first can't answer. */
const MAIN = () => process.env.VOICE_MODEL || "eleven_v4_turbo";
const BACKUP = () => process.env.ELEVENLABS_MODEL || "eleven_flash_v2_5";
const acts = m => /^eleven_v[3-9]/.test(m);
const CUES = /^(sighs?|laughs?( softly)?|chuckles?|giggles?|hesitates?|surprised|curious|warmly|warm|skeptical|annoyed|frustrated|distracted|relieved|clears throat|exhales|softly|quietly|excited|nervous|tired|confused|happy|sad|thoughtful)$/i;
const script = (t, m) => String(t || "").replace(/\[([^\]]*)\]/g, (x, c) => acts(m) && CUES.test(c.trim()) ? x : " ").replace(/\s{2,}/g, " ").trim().slice(0, 600);
const spoken = t => t.replace(/\[[^\]]*\]/g, "").trim();

const viaHttp = (voiceId, text, model, signal) => fetch(`${API}/text-to-speech/${voiceId}/stream?output_format=mp3_44100_${acts(model) ? "128" : "64&optimize_streaming_latency=2"}`, {
  method: "POST",
  headers: { "xi-api-key": KEY(), "content-type": "application/json", accept: "audio/mpeg" },
  body: JSON.stringify({ text, model_id: model, voice_settings: acts(model) ? { stability: 0.5, similarity_boost: 0.75 } : { stability: 0.45, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true } }),
  signal
});
// The same voice over ElevenLabs' live dialogue connection. Resolves once sound is coming back, so a failure can still use the backup.
function viaSocket(voiceId, text, model) {
  return new Promise((ok, no) => {
    if (typeof WebSocket === "undefined") return no(new Error("no_websocket"));
    let ctl, open = false, over = false;
    const ws = new WebSocket(`${API.replace(/^http/, "ws")}/text-to-dialogue/stream-input?model_id=${model}&output_format=mp3_44100_128`);
    const body = new ReadableStream({ start(c) { ctl = c; }, cancel() { over = true; try { ws.close(); } catch (e) {} } });
    const end = why => { if (over) return; over = true; clearTimeout(t); try { ws.close(); } catch (e) {} if (open) ctl.close(); else no(new Error(String(why || "no_audio").slice(0, 200))); };
    const t = setTimeout(() => { if (!open) end("timeout"); }, 5000);
    ws.onopen = () => { ws.send(JSON.stringify({ voices: [voiceId], xi_api_key: KEY() })); ws.send(JSON.stringify({ inputs: [{ text, voice_id: voiceId, new_turn: true }] })); ws.send(JSON.stringify({ close_socket: true })); };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (over) return;
      if (m.audio) { ctl.enqueue(new Uint8Array(Buffer.from(m.audio, "base64"))); if (!open) { open = true; ok(body); } }
      if (m.error) return end(m.message || m.error);
      if (m.is_final) end();
    };
    ws.onerror = () => end("socket_error"); ws.onclose = e => end(e.reason || "closed " + e.code);
  });
}
// Remembers for ten minutes what worked, so a call doesn't retry a route that's down on every line.
const route = { http: 0, socket: 0 };
async function speak(voiceId, raw, signal) {
  const main = MAIN(), text = script(raw, main), now = Date.now(); let why = "";
  if (acts(main)) {
    if (now > route.http) { const r = await viaHttp(voiceId, text, main, signal).catch(e => { if (e.name === "AbortError") throw e; return null; }); if (r && r.ok && r.body) return { body: r.body, model: main, via: "http", text }; why = r ? r.status + " " + (await r.text().catch(() => "")).slice(0, 160) : "network"; if (r && r.status >= 400 && r.status < 500 && r.status !== 429) route.http = now + 600000; }
    if (now > route.socket) { try { return { body: await viaSocket(voiceId, text, main), model: main, via: "socket", text, why }; } catch (e) { why += " | " + e.message; route.socket = now + 60000; } }
    console.warn("voice: using the backup.", why);
  }
  const m = acts(main) ? BACKUP() : main, t2 = script(raw, m), r = await viaHttp(voiceId, t2, m, signal);
  return { body: r.ok ? r.body : null, bad: r.ok ? null : r, model: m, via: acts(main) ? "backup" : "http", text: t2, why };
}

let checked = { at: 0, out: null };
let voicesCache = null, voicesAt = 0;
async function voices() {
  if (voicesCache && Date.now() - voicesAt < 10 * 60 * 1000) return voicesCache;
  const r = await fetch(`${API}/voices`, { headers: { "xi-api-key": KEY() } });
  if (!r.ok) throw new Error("voices " + r.status);
  const j = await r.json();
  voicesCache = (j.voices || []).map(v => ({ id: v.voice_id, name: v.name, category: v.category, gender: (v.labels && v.labels.gender) || "", age: (v.labels && v.labels.age) || "", accent: (v.labels && v.labels.accent) || "", desc: (v.labels && (v.labels.description || v.labels.descriptive)) || "", use: (v.labels && (v.labels.use_case || v.labels.use)) || "", preview: v.preview_url || "" }));
  voicesAt = Date.now();
  return voicesCache;
}
// Picks a different voice for each person: matching gender, American if possible, older voices for older people.
function autoCast(list, speakers, saved) {
  const out = {}, used = new Set(Object.values(saved || {}));
  const score = (v, sp) => {
    let s = 0;
    if (v.gender && v.gender[0] === sp.g) s += 10; else if (v.gender) s -= 20;
    if (/americ/i.test(v.accent)) s += 4;
    if (/convers|social|narrat|character/i.test(v.use)) s += 1;
    if (sp.old && /old|middle/i.test(v.age)) s += 3;
    if (!sp.old && /young|middle/i.test(v.age)) s += 2;
    return s;
  };
  for (const sp of speakers) {
    if (saved && saved[sp.name] && list.some(v => v.id === saved[sp.name])) { out[sp.name] = saved[sp.name]; continue; }
    const best = list.filter(v => !used.has(v.id)).sort((a, b) => score(b, sp) - score(a, sp))[0] || list[0];
    if (best) { out[sp.name] = best.id; used.add(best.id); }
  }
  return out;
}

const parseSpeakers = req => String(new URL(req.url).searchParams.get("speakers") || "").split(",").slice(0, 20).map(s => { const [name, t = ""] = s.split(":"); return { name: String(name || "").slice(0, 30), g: t[0] === "f" ? "f" : "m", old: t.includes("o") }; }).filter(s => s.name);

/* The team-wide daily voice cap: the owner's Costs-tab setting wins, then TTS_DAILY_CHAR_LIMIT. Cached for a minute. */
let capCache = { at: 0, v: 0 };
async function voiceCap() {
  if (Date.now() - capCache.at < 60000 && capCache.v) return capCache.v;
  let v = Number(process.env.TTS_DAILY_CHAR_LIMIT || 400000);
  try { const st = await getStore({ name: "costs", consistency: "strong" }).get("settings", { type: "json" }); if (st && Number(st.ttsDailyChars) > 0) v = Number(st.ttsDailyChars); } catch (e) {}
  capCache = { at: Date.now(), v }; return v;
}

export default async (req) => {
  const path = new URL(req.url).pathname;
  if (path === "/api/tts/status") {
    if (!KEY()) return json({ ok: false, reason: "missing_key" });
    // ?check=1 says one short line and reports which voice answered and how fast (at most once every ten minutes).
    if (new URL(req.url).searchParams.get("check")) {
      if (Date.now() - checked.at > 600000) {
        const t0 = Date.now(), v = await speak("cgSgspJ2msm6clMCkdW9", "[laughs softly] Uh, yeah, this is her.", req.signal).catch(e => ({ why: String(e.message || e) }));
        let first = 0, bytes = 0; if (v.body) for await (const x of v.body) { first = first || Date.now() - t0; bytes += x.length; }
        checked = { at: Date.now(), out: { ok: !!v.body, voice: v.model, via: v.via, firstSoundMs: first, allMs: Date.now() - t0, bytes, note: String(v.why || "").slice(0, 300) } };
      }
      return json(checked.out);
    }
    const speakers = parseSpeakers(req);
    try {
      const saved = (await db().get("cast", { type: "json" }).catch(() => null)) || {};
      return json({ ok: true, cast: autoCast(await voices(), speakers, saved) });
    } catch (e) { return json({ ok: false, reason: "elevenlabs_error" }); }
  }
  if (!KEY()) return json({ error: "missing_key", message: "ELEVENLABS_API_KEY is not set in Netlify." }, 500);

  // GET /api/tts/play?v=<voice>&t=<text>: same as POST, but an <audio> element can start playing while it downloads.
  const play = path === "/api/tts/play" && req.method === "GET";
  if ((path === "/api/tts" && req.method === "POST") || play) {
    // An <audio> request sends no Origin. Browsers that don't send Sec-Fetch-Site (older iPhones) are checked by their Referer instead.
    const host = req.headers.get("host") || "", ref = (() => { try { return new URL(req.headers.get("referer") || "").host; } catch (e) { return ""; } })();
    const sameSite = req.headers.get("sec-fetch-site") === "same-origin" || (!req.headers.get("sec-fetch-site") && !!ref && ref === host);
    if (!allowed(req) && !(play && sameSite)) return json({ error: "forbidden" }, 403);
    let b; try { b = play ? { voiceId: new URL(req.url).searchParams.get("v"), text: new URL(req.url).searchParams.get("t") } : await req.json(); } catch (e) { return json({ error: "bad_request" }, 400); }
    const text = script(b.text, MAIN());
    if (!spoken(text) || !VID.test(String(b.voiceId || ""))) return json({ error: "bad_request" }, 400);
    // Daily spending cap for the whole team.
    const limit = await voiceCap(), uk = "usage/" + chicagoDay(), store = db();
    const used = Number((await store.get(uk).catch(() => null)) || 0);
    if (used + text.length > limit) return json({ error: "daily_limit" }, 429);
    await store.set(uk, String(used + text.length)).catch(() => {});
    const v = await speak(b.voiceId, text, req.signal);
    if (!v.body) return json({ error: "elevenlabs_error", status: v.bad ? v.bad.status : 0, detail: v.bad ? (await v.bad.text()).slice(0, 300) : "" }, 502);
    // Cost meter: Flash/Turbo bill 0.5 credits per character, other models 1.
    await addUsage(whoFrom(req), { ttsChars: v.text.length, ttsCredits: v.text.length * (/flash|turbo/.test(v.model) ? 0.5 : 1) });
    return new Response(v.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store", "x-voice": v.model + " " + v.via } });
  }

  const me = await authManager(req);
  if (!me) return json({ error: "unauthorized" }, 401);
  if (path === "/api/tts/voices" && req.method === "GET") {
    try {
      const saved = (await db().get("cast", { type: "json" }).catch(() => null)) || {};
      const used = Number((await db().get("usage/" + chicagoDay()).catch(() => null)) || 0);
      const list = await voices();
      return json({ voices: list, saved, cast: autoCast(list, parseSpeakers(req), saved), usedToday: used, limit: await voiceCap() });
    } catch (e) { return json({ error: "elevenlabs_error", message: String(e.message || e) }, 502); }
  }
  if (path === "/api/tts/cast" && req.method === "POST") {
    if (!me.admin) return json({ error: "forbidden", message: "Only admins can change voices." }, 403);
    let b; try { b = await req.json(); } catch (e) { return json({ error: "bad_request" }, 400); }
    const cast = {};
    for (const [k, v] of Object.entries(b.cast || {}).slice(0, 30)) if (/^[A-Za-z .'-]{1,30}$/.test(k) && VID.test(String(v))) cast[k] = String(v);
    await db().setJSON("cast", cast);
    return json({ ok: true, cast });
  }
  return json({ error: "not_found" }, 404);
};

export const config = { path: ["/api/tts", "/api/tts/*"] };
