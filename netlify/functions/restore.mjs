/* Admin only: look at an agent's saved course progress, and put it back together.
   GET  /api/admin/progress?token=<invite>   -> what's saved under that invite and every other invite with the same email or phone
   Read only. */
import { getStore } from "@netlify/blobs";
import { authManager } from "../lib/auth.mjs";
import { json } from "../lib/guard.mjs";

const TOKEN = /^[A-Za-z0-9_-]{8,64}$/, KEYS = ["vpa_qs1", "vpa_v2"];
const sync = () => getStore({ name: "course-sync", consistency: "strong" });
const invites = () => getStore({ name: "invites", consistency: "strong" });
const passed = (m) => Object.keys(m || {}).filter(k => m[k] && m[k].pass);
const summary = st => !st ? null : {
  name: st.name || "", resetSeen: st.resetSeen || 0, updatedAt: st.updatedAt || 0,
  drill: passed(st.drill), roleplay: passed(st.roleplay), objDrill: passed(st.objDrill), scen: passed(st.scen), zoomSim: passed(st.zoomSim),
  zoomParts: Object.fromEntries(Object.entries(st.zoomSim || {}).map(([k, v]) => [k, Object.keys((v && v.ok) || {})])),
  quiz: st.quiz || {}, done: Object.keys(st.doneNotified || {}), attempts: (st.attempts || []).length,
  objMastery: Object.keys(st.objMastery || {}).length, doneAt: st.doneNotified || {}, keys: Object.keys(st),
  attemptList: (st.attempts || []).map(a => ({ date: a.date, family: a.family, format: a.format, total: a.total, pass: a.pass, lesson: a.lesson && a.lesson.id, why: a.lesson && a.lesson.why }))
};
async function sameperson(token) {
  const inv = await invites().get(token, { type: "json" }).catch(() => null); if (!inv) return null;
  const email = String(inv.email || "").trim().toLowerCase(), phone = String(inv.phone || "").replace(/\D/g, "").slice(-10);
  const { blobs } = await invites().list(); const out = [];
  for (const b of blobs) {
    const o = b.key === token ? inv : await invites().get(b.key, { type: "json" }).catch(() => null);
    if (!o || (o.org || "") !== (inv.org || "")) continue;
    const same = b.key === token || (email && String(o.email || "").trim().toLowerCase() === email) || (phone.length === 10 && String(o.phone || "").replace(/\D/g, "").slice(-10) === phone);
    if (same) out.push({ token: b.key, inv: o });
  }
  return { inv, all: out };
}

// The live manager page can read this from a test link (read only, admin sign-in still required).
const CORS = { "access-control-allow-origin": "https://salelabs-training.netlify.app", "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "GET" };
const withCors = r => { const h = new Headers(r.headers); for (const [k, v] of Object.entries(CORS)) h.set(k, v); return new Response(r.body, { status: r.status, headers: h }); };
export default async (req) => withCors(await handle(req));
async function handle(req) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204 });
  const me = await authManager(req);
  if (!me || !me.admin) return json({ error: "forbidden" }, 403);
  const url = new URL(req.url);
  if (req.method === "GET") {
    const token = url.searchParams.get("token") || ""; if (!TOKEN.test(token)) return json({ error: "bad_request" }, 400);
    const p = await sameperson(token); if (!p) return json({ error: "not_found" }, 404);
    const links = [];
    for (const { token: t, inv } of p.all) {
      const rows = {};
      for (const k of KEYS) { const r = await sync().get(t + "/" + k, { type: "json" }).catch(() => null); if (r) rows[k] = { updatedAt: r.updatedAt, savedAt: r.savedAt, resetAt: r.resetAt || 0, carriedFrom: r.carriedFrom || [], state: summary(r.state) }; }
      links.push({ token: t.slice(0, 4) + "…", self: t === token, name: (inv.first + " " + (inv.last || "")).trim(), createdAt: inv.createdAt, progressResetAt: inv.progressResetAt || "", saved: rows });
    }
    return json({ ok: true, links });
  }
  return json({ error: "not_found" }, 404);
}

export const config = { path: "/api/admin/progress" };
