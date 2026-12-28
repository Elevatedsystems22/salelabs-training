/* GET /api/recruiting -> { weeks: [newest first] }. Totals only, so it is public like the page it feeds. */
import { weeks, lastPull } from "../lib/recruiting.mjs";
export default async req => {
  if (req.method !== "GET") return new Response("", { status: 405 });
  const headers = { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "public, max-age=60" };
  try { return new Response(JSON.stringify({ weeks: await weeks(), pulled: await lastPull() }), { headers }); }
  catch (e) { return new Response(JSON.stringify({ error: "error" }), { status: 502, headers: { ...headers, "cache-control": "no-store" } }); }
};
export const config = { path: "/api/recruiting" };
