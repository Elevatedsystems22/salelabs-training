/* Weekly recruiting totals (no candidate names). A daily job counts the week and saves it to one GoHighLevel custom value,
   which hart-mitchell.agency/recruiting-dashboard also carries. We copy each week from there into our own store, so past
   weeks stay available after the custom value moves on to a new week. Weeks run Monday noon to Monday noon, Central. */
import { getStore } from "@netlify/blobs";
import seed from "./recruiting-seed.mjs"; // weeks counted before this store existed

const VALUE_ID = "be8lXeEsIlMy4STWpqCi", LOC = () => process.env.GHL_LOCATION_ID || "sr0w9FzkTrYvXntTcDWG";
const PAGE = "https://hart-mitchell.agency/recruiting-dashboard";
const EVERY = 2 * 60e3;
const store = () => getStore({ name: "recruiting-weeks", consistency: "strong" });
const shape = w => w && w.src && typeof w.src === "object" && Array.isArray(w.q) && Array.isArray(w.f);
const good = w => shape(w) && /^\d{4}-\d\d-\d\d$/.test(w.start || "");
const parse = t => { try { const j = JSON.parse(t); return (Array.isArray(j.weeks) ? j.weeks : [j]).filter(shape); } catch (e) { return []; } };

// The page builder ships the page's code inside an escaped string, so undo the escaping first. The data never holds backslashes.
export function fromPage(html) {
  const k = html.indexOf("hmdata"); if (k < 0) return [];
  const t = html.slice(k, k + 200000).replace(/\\+u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\/g, "");
  const m = /^hmdata"[^>]*>([\s\S]*?)<\/script>/.exec(t);
  return m ? parse(m[1]) : [];
}

let why = [];
async function current() {
  why = [];
  const tok = process.env.GHL_API_TOKEN;
  if (tok) {
    try {
      const r = await fetch(`https://services.leadconnectorhq.com/locations/${LOC()}/customValues/${VALUE_ID}`, { headers: { Authorization: "Bearer " + tok, Version: "2021-07-28", accept: "application/json" } });
      why.push("values " + r.status);
      if (r.ok) { const w = parse(((await r.json()).customValue || {}).value || ""); if (w.length) return w; }
    } catch (e) {}
  }
  // The token may not be allowed to read custom values; the public page carries the same data.
  const r = await fetch(PAGE + "?t=" + Math.floor(Date.now() / EVERY), { headers: { "user-agent": "Mozilla/5.0 (Hart-Mitchell HQ)" } });
  const html = await r.text(), w = fromPage(html);
  why.push(`page ${r.status} ${html.length} ${html.indexOf("hmdata")} ${w.length}`);
  return w;
}

export async function pull() {
  const s = store(), cur = await current();
  // Numbers counted the old way (no week start, midnight to midnight): show them until a noon-to-noon count replaces them.
  const old = cur.find(w => !good(w));
  if (old) await s.setJSON("undated", old); else if (cur.length) await s.delete("undated").catch(() => {});
  for (const w of cur.filter(good)) {
    const had = await s.get("week/" + w.start, { type: "json" }).catch(() => null);
    if (had && had.fin && !w.fin) continue;                       // never replace a finished week with a partial one
    if (!had || JSON.stringify(had) !== JSON.stringify(w)) await s.setJSON("week/" + w.start, w);
  }
  await s.setJSON("pulled", { at: Date.now(), why });
}

/* For checking the hourly copy: where the last one looked and what came back (status codes only). */
export const lastPull = async () => { const p = await store().get("pulled", { type: "json" }).catch(() => null); return p ? { at: new Date(p.at).toISOString(), why: p.why || [] } : null; };

export async function weeks() {
  const s = store(), last = await s.get("pulled", { type: "json" }).catch(() => null);
  if (!last || Date.now() - last.at > EVERY) await pull().catch(e => console.log("recruiting pull failed:", String(e && e.message || e)));
  const { blobs } = await s.list({ prefix: "week/" });
  const saved = (await Promise.all(blobs.map(b => s.get(b.key, { type: "json" }).catch(() => null)))).filter(good);
  const by = new Map(seed.filter(good).map(w => [w.start, w]));
  for (const w of saved) by.set(w.start, w);
  const undated = await s.get("undated", { type: "json" }).catch(() => null);
  return [...(shape(undated) ? [undated] : []), ...[...by.values()].sort((a, b) => b.start.localeCompare(a.start)).slice(0, 104)];
}
