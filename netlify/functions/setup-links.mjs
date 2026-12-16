/* Setup downloads for agents. The site's code is public, so the eApp installer's link is kept in Netlify, not in the page.
   GET /api/setup-links?invite=&device=&key=  -> { eapp }   only for an invited agent on their own device, or a signed-in manager.
   Netlify environment variable: EAPP_DOWNLOAD_URL */
import { getStore } from "@netlify/blobs";
import { authManager } from "../lib/auth.mjs";
import { deviceOk } from "../lib/device.mjs";
import { createHash } from "node:crypto";
// On a Netlify test address only, the private test link works too (same key as test-open.html; only its hash is here).
const TEST = "5faa4d8aff307836990a990fc50affbc31985206d9ea83766735cf0482955ea9";
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export default async req => {
  if (req.method !== "GET") return out({ error: "method" }, 405);
  const q = new URL(req.url).searchParams, invite = String(q.get("invite") || "").slice(0, 80);
  let ok = !!(await authManager(req));
  if (!ok && /^[A-Za-z0-9_-]{6,80}$/.test(invite)) {
    const inv = await getStore({ name: "invites", consistency: "strong" }).get(invite, { type: "json" }).catch(() => null);
    ok = !!inv && deviceOk(inv, q.get("device") || "", q.get("key") || "");
  }
  if (!ok && /^[a-z0-9-]+--[a-z0-9-]+\.netlify\.app$/i.test(new URL(req.url).hostname)) ok = createHash("sha256").update(String(q.get("test") || "")).digest("hex") === TEST;
  if (!ok) return out({ error: "sign_in" }, 403);
  const eapp = process.env.EAPP_DOWNLOAD_URL || "";
  return /^https:\/\//.test(eapp) ? out({ eapp }) : out({ error: "not_set_up" }, 404);
};
export const config = { path: "/api/setup-links" };
