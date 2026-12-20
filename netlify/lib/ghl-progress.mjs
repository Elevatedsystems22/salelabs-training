/* SaleLabs -> GoHighLevel: put each Hart-Mitchell trainee's course progress on their GHL contact, so the
   Hart-Mitchell Pipeline app (which reads GHL) shows it. Direct GHL API call, no n8n or GHL workflow.
   Only writes when the summary actually changed since the last push, so it stays quiet.
   Needs in Netlify:
     GHL_API_TOKEN     a Private Integration token from the Hart-Mitchell Agency sub-account
                       (Settings -> Private Integrations; scopes: contacts.readonly, contacts.write)
     GHL_LOCATION_ID   optional, defaults to the Hart-Mitchell Agency sub-account
   Without GHL_API_TOKEN it does nothing. Only trainees on Brandon's own team (org "") are pushed. */
import { getStore } from "@netlify/blobs";

const API = "https://services.leadconnectorhq.com";
const LOC = () => process.env.GHL_LOCATION_ID || "sr0w9FzkTrYvXntTcDWG";
// Custom fields made in Hart-Mitchell Agency (Dec 19, 2026).
const F = { pct: "3sHtVm1fVSnSV6CtLuY2", summary: "3mzE0Zu7UN23W1nJ28dR", status: "VhNqw4uR3WEu8BWI9B5i", last: "5y3qnKuimk9gpBU3azv2" };
const CONTACT = /^[A-Za-z0-9]{10,40}$/;

const headers = tok => ({ Authorization: "Bearer " + tok, Version: "2021-07-28", "content-type": "application/json", accept: "application/json" });
export const fmtDate = iso => { const d = new Date(iso || 0); return isNaN(d) || !iso ? "" : d.toLocaleString("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }); };

export function summarize(rec) {
  const total = Math.max(1, rec.lessonsTotal || 1), pct = Math.min(100, Math.round(100 * (rec.lessons || 0) / total));
  const exams = rec.examTele && rec.examZoom ? "both exams passed" : rec.examTele ? "phone exam passed" : rec.examZoom ? "Zoom exam passed" : "";
  const status = rec.certified ? "Certified" : (rec.lessons || 0) === 0 && !(rec.calls || 0) ? "Not started" : "In training";
  const line = [status, `${rec.lessons || 0}/${total} lessons`, rec.calls ? `${rec.calls} practice calls (avg ${rec.avgScore || 0})` : "", exams].filter(Boolean).join(" · ");
  const data = {
    v: 1, status, pct, lessons: rec.lessons || 0, lessonsTotal: total, course: rec.course || "", quizAvg: rec.quizAvg || 0,
    calls: rec.calls || 0, avgScore: rec.avgScore || 0, weak: rec.weak || "", examPhone: !!rec.examTele, examZoom: !!rec.examZoom,
    certified: !!rec.certified, next: rec.next || "", lastActive: rec.lastActive || "",
    lastCall: rec.lastCall ? { family: rec.lastCall.family, format: rec.lastCall.format, score: rec.lastCall.total, pass: rec.lastCall.pass, date: rec.lastCall.date } : null
  };
  return { pct, status: line, data };
}

async function findContactId(inv, tok) {
  if (inv.ghlContactId && CONTACT.test(inv.ghlContactId)) return inv.ghlContactId;
  if (/^hm[A-Za-z0-9]{10,40}$/.test(inv.token || "")) return inv.token.slice(2);
  // Invited from the manager view: look the contact up by email, then phone.
  for (const [k, v] of [["email", inv.email], ["number", inv.phone]]) {
    if (!v) continue;
    const u = `${API}/contacts/search/duplicate?locationId=${encodeURIComponent(LOC())}&${k}=${encodeURIComponent(v)}`;
    const r = await fetch(u, { headers: headers(tok) }).catch(() => null);
    if (r && r.ok) { const j = await r.json().catch(() => null); const id = j && j.contact && j.contact.id; if (id && CONTACT.test(id)) return id; }
  }
  return "";
}

/* rec: the cleaned trainee record just saved by /api/progress. Never throws. */
export async function pushProgressToGhl(rec) {
  try {
    const tok = process.env.GHL_API_TOKEN || "";
    if (!tok || !rec || !rec.invite) return { pushed: false, reason: "not_set" };
    const invites = getStore({ name: "invites", consistency: "strong" });
    const inv = await invites.get(rec.invite, { type: "json" }).catch(() => null);
    if (!inv || inv.org) return { pushed: false, reason: "not_home_team" };

    const { pct, status, data } = summarize(rec);
    const sig = JSON.stringify([pct, status, data.quizAvg, data.weak, data.next, data.lastCall]);
    const sent = getStore({ name: "ghl-progress", consistency: "strong" });
    const prev = await sent.get(rec.uid, { type: "json" }).catch(() => null);
    // Last-active alone changes on every save; only refresh it at most every 6 hours.
    const stale = !prev || Date.now() - (prev.at || 0) > 6 * 3600e3;
    if (prev && prev.sig === sig && !stale) return { pushed: false, reason: "unchanged" };

    const contactId = (prev && prev.contactId) || await findContactId(inv, tok);
    if (!contactId) { await sent.setJSON(rec.uid, { sig, at: Date.now(), contactId: "", miss: true }); return { pushed: false, reason: "no_contact" }; }

    const body = { customFields: [
      { id: F.pct, field_value: pct },
      { id: F.status, field_value: status },
      { id: F.last, field_value: fmtDate(rec.lastActive) },
      { id: F.summary, field_value: JSON.stringify(data) }
    ] };
    const r = await fetch(`${API}/contacts/${encodeURIComponent(contactId)}`, { method: "PUT", headers: headers(tok), body: JSON.stringify(body) });
    if (!r.ok) return { pushed: false, reason: "http_" + r.status };
    await sent.setJSON(rec.uid, { sig, at: Date.now(), contactId });
    return { pushed: true };
  } catch (e) { return { pushed: false, reason: "error" }; }
}
