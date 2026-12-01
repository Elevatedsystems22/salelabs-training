/* Course progress sync, so an agent can stop on one device and pick up on another (phone, laptop, desktop).
   The whole saved course state is kept under the agent's invite. The invite link is already their key into the course.
   GET  /api/sync?token=<invite>&key=<vpa_qs1|vpa_v2>   -> { state, updatedAt } (state is null when nothing is saved yet)
   POST /api/sync { token, key, state, updatedAt }         -> { ok, updatedAt } or { stale: true, updatedAt } when the
        server already holds a newer save (the course then loads that one instead). */
import { getStore } from "@netlify/blobs";
import { allowed, json } from "../lib/guard.mjs";

const KEYS = new Set(["vpa_qs1", "vpa_v2"]);
const TOKEN = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_BYTES = 3 * 1024 * 1024;
const store = () => getStore({ name: "course-sync", consistency: "strong" });

async function inviteExists(token) {
  const inv = await getStore({ name: "invites", consistency: "strong" }).get(token, { type: "json" }).catch(() => null);
  return !!inv;
}

export default async (req) => {
  if (!allowed(req) && req.method !== "GET") return json({ error: "forbidden" }, 403);
  const url = new URL(req.url);

  if (req.method === "GET") {
    const token = url.searchParams.get("token") || "", key = url.searchParams.get("key") || "";
    if (!TOKEN.test(token) || !KEYS.has(key)) return json({ error: "bad_request" }, 400);
    if (!(await inviteExists(token))) return json({ error: "not_found" }, 404);
    const rec = await store().get(token + "/" + key, { type: "json" }).catch(() => null);
    return json(rec ? { state: rec.state, updatedAt: rec.updatedAt } : { state: null, updatedAt: 0 });
  }

  if (req.method === "POST") {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return json({ error: "too_big" }, 413);
    let b; try { b = JSON.parse(raw); } catch (e) { return json({ error: "bad_request" }, 400); }
    const token = String(b.token || ""), key = String(b.key || ""), updatedAt = Number(b.updatedAt) || 0;
    if (!TOKEN.test(token) || !KEYS.has(key) || !b.state || typeof b.state !== "object" || !updatedAt) return json({ error: "bad_request" }, 400);
    if (!(await inviteExists(token))) return json({ error: "not_found" }, 404);
    const st = store(), id = token + "/" + key;
    const cur = await st.get(id, { type: "json" }).catch(() => null);
    if (cur && cur.updatedAt > updatedAt) return json({ stale: true, updatedAt: cur.updatedAt });
    await st.setJSON(id, { state: b.state, updatedAt, savedAt: new Date().toISOString() });
    return json({ ok: true, updatedAt });
  }
  return json({ error: "not_found" }, 404);
};

export const config = { path: "/api/sync" };
