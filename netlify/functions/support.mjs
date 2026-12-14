/* Report a problem: trainees send what went wrong from inside the course; it lands in the manager view (Reports tab)
   and Brandon gets a text and email through the GoHighLevel workflow.
   POST /api/support          { token?, uid, name, category, text, phone?, email?, where, diag }   (from the course)
   GET  /api/support          signed-in managers: Brandon sees every report, other managers see their own agency's
   POST /api/support/status   signed-in managers: { id, status: "open" | "resolved", note? }
   Optional Netlify settings: SUPPORT_NOTIFY_EMAIL and SUPPORT_NOTIFY_PHONE (who gets the alert; default is Brandon). */
import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";
import { allowed, json } from "../lib/guard.mjs";
import { authManager } from "../lib/auth.mjs";
import { orgOf, isOwner } from "../lib/org.mjs";
import { notify } from "../lib/notify.mjs";

const store = () => getStore({ name: "support", consistency: "strong" });
const str = (v, n) => String(v == null ? "" : v).replace(/[<>]/g, "").trim().slice(0, n);
const TOKEN = /^[A-Za-z0-9_-]{8,64}$/;
export const CATEGORIES = {
  mic: "Microphone or the course not hearing me",
  voice: "AI client not talking or not responding",
  score: "Scoring or grading",
  lesson: "A lesson won't open or progress is missing",
  signin: "Signing in or devices",
  billing: "Payment or access",
  other: "Something else"
};
const SITE = "https://salelabs.elevatedsystems.site";

export default async (req) => {
  const url = new URL(req.url), path = url.pathname.replace(/\/+$/, "");

  if (path === "/api/support" && req.method === "POST") {
    if (!allowed(req)) return json({ error: "forbidden" }, 403);
    let b; try { b = await req.json(); } catch (e) { return json({ error: "bad_request" }, 400); }
    const text = str(b.text, 2000), category = CATEGORIES[b.category] ? b.category : "other";
    if (text.length < 5) return json({ error: "too_short", message: "Tell us a little more about what happened." }, 400);
    const token = TOKEN.test(String(b.token || "")) ? String(b.token) : "";
    const who = token || str(b.uid, 80) || (req.headers.get("x-nf-client-connection-ip") || "anon");
    const st = store(), hour = new Date().toISOString().slice(0, 13), rlKey = "rl/" + who.replace(/[^A-Za-z0-9_-]/g, "") + "/" + hour;
    const count = Number(await st.get(rlKey).catch(() => 0)) || 0;
    if (count >= 5) return json({ error: "too_many", message: "You've sent several reports in the last hour. We're on it. You can also call or text 251-725-4263." }, 429);
    await st.set(rlKey, String(count + 1));
    let inv = null;
    if (token) inv = await getStore({ name: "invites", consistency: "strong" }).get(token, { type: "json" }).catch(() => null);
    const id = new Date().toISOString().replace(/[:.]/g, "-") + "-" + randomBytes(3).toString("hex");
    const name = str(b.name, 80) || (inv ? `${inv.first || ""} ${inv.last || ""}`.trim() : "") || "A trainee";
    const rec = {
      id, createdAt: new Date().toISOString(), status: "open", category, text, name,
      phone: str(b.phone, 30) || (inv && inv.phone) || "", email: str(b.email, 120) || (inv && inv.email) || "",
      invite: token, org: inv ? (inv.org || "") : "", managerId: inv ? (inv.managerId || "") : "",
      where: str(b.where, 120), diag: {}
    };
    try { rec.diag = typeof b.diag === "object" && b.diag ? Object.fromEntries(Object.entries(b.diag).slice(0, 25).map(([k, v]) => [str(k, 40), str(typeof v === "object" ? JSON.stringify(v) : v, k === "trail" ? 3000 : 300)])) : {}; } catch (e) { rec.diag = {}; }
    await st.setJSON("r/" + id, rec);

    const first = "Brandon", label = CATEGORIES[category], short = text.length > 140 ? text.slice(0, 137) + "…" : text;
    const contact = [rec.phone, rec.email].filter(Boolean).join(" · ") || "no contact info";
    const lead = [`Hi ${first},`, `${name} reported a problem in SaleLabs - Virtual Training Academy.`, `Type: ${label}${rec.where ? "\nWhere: " + rec.where : ""}\nContact: ${contact}`, `What happened:\n${text}`];
    rec.notified = (await notify({
      event: "support_request", role: "manager", first_name: first, last_name: "Carter", full_name: "Brandon Carter",
      email: process.env.SUPPORT_NOTIFY_EMAIL || "admin@elevatedsystems.site", phone: process.env.SUPPORT_NOTIFY_PHONE || "+12517254263",
      link: SITE + "/#manager", reporter_name: name, reporter_phone: rec.phone, reporter_email: rec.email, category: label, report_text: text,
      sms_text: `SaleLabs problem report from ${name} (${label}): ${short}\nContact: ${contact}\nSee it in your manager view under Reports.`,
      email_subject: `SaleLabs problem report: ${label} (${name})`,
      email_body: lead.join("\n\n"),
      email_parts: { preheader: `${name}: ${short}`, lead, tail: ["Mark it resolved in your manager view under Reports once it's handled."] }
    }).catch(() => ({ sent: false }))).sent || false;
    await st.setJSON("r/" + id, rec);
    return json({ ok: true, id });
  }

  const me = await authManager(req);
  if (!me) return json({ error: "unauthorized" }, 401);
  const owner = isOwner(me), org = orgOf(me), mine = r => owner || (r.org || "") === org;

  if (path === "/api/support" && req.method === "GET") {
    const st = store(), { blobs } = await st.list({ prefix: "r/" });
    const keys = blobs.map(x => x.key).sort().reverse().slice(0, 300);
    const rows = (await Promise.all(keys.map(k => st.get(k, { type: "json" }).catch(() => null)))).filter(r => r && mine(r));
    return json({ reports: rows, categories: CATEGORIES });
  }

  if (path === "/api/support/status" && req.method === "POST") {
    let b; try { b = await req.json(); } catch (e) { return json({ error: "bad_request" }, 400); }
    const id = String(b.id || ""); if (!/^[A-Za-z0-9-]{10,80}$/.test(id)) return json({ error: "bad_request" }, 400);
    const st = store(), rec = await st.get("r/" + id, { type: "json" }).catch(() => null);
    if (!rec || !mine(rec)) return json({ error: "not_found" }, 404);
    if (b.status === "open" || b.status === "resolved") { rec.status = b.status; rec.resolvedAt = b.status === "resolved" ? new Date().toISOString() : ""; rec.resolvedBy = b.status === "resolved" ? (me.name || me.id) : ""; }
    if (typeof b.note === "string") rec.note = str(b.note, 500);
    await st.setJSON("r/" + id, rec);
    return json({ ok: true });
  }
  return json({ error: "not_found" }, 404);
};

export const config = { path: ["/api/support", "/api/support/*"] };
