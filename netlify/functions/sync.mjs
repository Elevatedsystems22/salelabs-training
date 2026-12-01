/* Course progress sync, so an agent can stop on one device and pick up on another (phone, laptop, desktop).
   The whole saved course state is kept under the agent's invite. The invite link is already their key into the course.
   GET  /api/sync?token=<invite>&key=<vpa_qs1|vpa_v2>   -> { state, updatedAt } (state is null when nothing is saved yet)
   POST /api/sync { token, key, state, updatedAt }         -> { ok, updatedAt } or { stale: true, updatedAt } when the
        server already holds a newer save (the course then loads that one instead). */
import { getStore } from "@netlify/blobs";
import { allowed, json } from "../lib/guard.mjs";
import { deviceOk } from "../lib/device.mjs";

const KEYS = new Set(["vpa_qs1", "vpa_v2"]);
const TOKEN = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_BYTES = 3 * 1024 * 1024;
const store = () => getStore({ name: "course-sync", consistency: "strong" });

// Progress only loads and saves on a device set up on this invite.
async function inviteOk(token, device, key) {
  const inv = await getStore({ name: "invites", consistency: "strong" }).get(token, { type: "json" }).catch(() => null);
  if (!inv) return "missing";
  return deviceOk(inv, device, key) ? "ok" : "device";
}
const gate = r => r === "ok" ? null : r === "device" ? json({ error: "device" }, 403) : json({ error: "not_found" }, 404);

export default async (req) => {
  if (!allowed(req) && req.method !== "GET") return json({ error: "forbidden" }, 403);
  const url = new URL(req.url);

  if (req.method === "GET") {
    const token = url.searchParams.get("token") || "", key = url.searchParams.get("key") || "";
    if (!TOKEN.test(token) || !KEYS.has(key)) return json({ error: "bad_request" }, 400);
    const g = gate(await inviteOk(token, url.searchParams.get("device"), url.searchParams.get("dkey"))); if (g) return g;
    const rec = await store().get(token + "/" + key, { type: "json" }).catch(() => null);
    return json(rec ? { state: rec.state, updatedAt: rec.updatedAt } : { state: null, updatedAt: 0 });
  }

  if (req.method === "POST") {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return json({ error: "too_big" }, 413);
    let b; try { b = JSON.parse(raw); } catch (e) { return json({ error: "bad_request" }, 400); }
    const token = String(b.token || ""), key = String(b.key || ""), updatedAt = Number(b.updatedAt) || 0;
    if (!TOKEN.test(token) || !KEYS.has(key) || !b.state || typeof b.state !== "object" || !updatedAt) return json({ error: "bad_request" }, 400);
    const g = gate(await inviteOk(token, b.device, b.deviceKey)); if (g) return g;
    const st = store(), id = token + "/" + key;
    const cur = await st.get(id, { type: "json" }).catch(() => null);
    if (cur && cur.updatedAt > updatedAt) return json({ stale: true, updatedAt: cur.updatedAt });
    await st.setJSON(id, { state: b.state, updatedAt, savedAt: new Date().toISOString() });
    return json({ ok: true, updatedAt });
  }
  return json({ error: "not_found" }, 404);
};

export const config = { path: "/api/sync" };
