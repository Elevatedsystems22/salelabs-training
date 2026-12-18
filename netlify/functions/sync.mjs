/* Course progress sync, so an agent can stop on one device and pick up on another (phone, laptop, desktop).
   The whole saved course state is kept under the agent's invite. The invite link is already their key into the course.
   GET  /api/sync?token=<invite>&key=<vpa_qs1|vpa_v2>   -> { state, updatedAt } (state is null when nothing is saved yet)
   POST /api/sync { token, key, state, updatedAt }         -> { ok, updatedAt }, or { ok, changed, stale, updatedAt } when the
        save was merged with progress from another device (the course then loads the merged copy). */
import { getStore } from "@netlify/blobs";
import { allowed, json } from "../lib/guard.mjs";
import { deviceOk } from "../lib/device.mjs";
import { mergeProgress } from "../lib/progress-merge.mjs";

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

/* An agent who gets a new invite (re-invited, or a new link to fix a problem) shouldn't start over. The first time a new
   invite loads with no saved progress, bring over the progress saved under older invites with the same email or phone
   (same team). Older progress is copied, never removed. */
async function carryOver(token, key, cur) {
  try {
    const invStore = getStore({ name: "invites", consistency: "strong" });
    const inv = await invStore.get(token, { type: "json" }).catch(() => null);
    if (!inv) return null;
    const email = String(inv.email || "").trim().toLowerCase(), phone = String(inv.phone || "").replace(/\D/g, "").slice(-10);
    const mark = async () => { if (cur) { cur.carryChecked = true; await store().setJSON(token + "/" + key, cur).catch(() => {}); } return null; };
    if (!email && phone.length !== 10) return mark();
    const { blobs } = await invStore.list();
    let merged = null, at = 0, from = [];
    for (const b of blobs) {
      if (b.key === token) continue;
      const o = await invStore.get(b.key, { type: "json" }).catch(() => null);
      if (!o || (o.org || "") !== (inv.org || "")) continue;
      const same = (email && String(o.email || "").trim().toLowerCase() === email) || (phone.length === 10 && String(o.phone || "").replace(/\D/g, "").slice(-10) === phone);
      if (!same) continue;
      const old = await store().get(b.key + "/" + key, { type: "json" }).catch(() => null);
      if (!old || !old.state) continue;
      merged = merged ? mergeProgress(old.state, merged) : old.state; at = Math.max(at, old.updatedAt || 0); from.push(b.key);
    }
    if (!merged) return mark();
    merged = Object.assign({}, merged); delete merged.invite; delete merged.manager; delete merged.upline; // the new link's own details come from the new invite
    // Progress already saved on this link stays; older links can only add to it.
    if (cur && cur.state) { merged = mergeProgress(merged, Object.assign({}, cur.state)); at = Math.max(at, cur.updatedAt || 0) + 1; }
    const rec = { state: merged, updatedAt: at || Date.now(), savedAt: new Date().toISOString(), carriedFrom: from, carryChecked: true };
    await store().setJSON(token + "/" + key, rec);
    return rec;
  } catch (e) { return null; }
}

export default async (req) => {
  if (!allowed(req) && req.method !== "GET") return json({ error: "forbidden" }, 403);
  const url = new URL(req.url);

  if (req.method === "GET") {
    const token = url.searchParams.get("token") || "", key = url.searchParams.get("key") || "";
    if (!TOKEN.test(token) || !KEYS.has(key)) return json({ error: "bad_request" }, 400);
    const g = gate(await inviteOk(token, url.searchParams.get("device"), url.searchParams.get("dkey"))); if (g) return g;
    let rec = await store().get(token + "/" + key, { type: "json" }).catch(() => null);
    if (!rec || !rec.carryChecked) rec = (await carryOver(token, key, rec)) || rec;
    return json(rec ? { state: rec.state, updatedAt: rec.updatedAt, ...(rec.resetAt ? { resetAt: rec.resetAt } : {}) } : { state: null, updatedAt: 0 });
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
    // The manager started this agent over: a device still holding the old progress can't send it back.
    if (cur && cur.resetAt && !((Number(b.state.resetSeen) || 0) >= cur.resetAt)) return json({ ok: false, reset: true, resetAt: cur.resetAt, stale: true });
    // Never overwrite: merge with what's saved, so a pass earned on one device can't be erased by an older copy on another.
    const merged = !cur || !cur.state ? b.state : cur.updatedAt > updatedAt ? mergeProgress(b.state, cur.state) : mergeProgress(cur.state, b.state);
    const changed = JSON.stringify(merged) !== JSON.stringify(b.state);
    const at = Math.max(updatedAt, cur ? cur.updatedAt : 0) + (changed ? 1 : 0);
    await st.setJSON(id, { state: merged, updatedAt: at, savedAt: new Date().toISOString(), ...(cur && cur.carryChecked ? { carryChecked: true } : {}), ...(cur && cur.resetAt ? { resetAt: cur.resetAt } : {}) });
    return json(changed ? { ok: true, changed: true, stale: true, updatedAt: at } : { ok: true, updatedAt: at });
  }
  return json({ error: "not_found" }, 404);
};

export const config = { path: "/api/sync" };
