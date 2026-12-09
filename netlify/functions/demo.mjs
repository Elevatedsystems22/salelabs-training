/* Demo data for showing the manager view: realistic sample trainees at different stages, plus two problem reports.
   Owner only. Everything it adds is marked demo: true, so "remove" deletes exactly what "load" added and nothing real.
   POST /api/demo { action: "load" | "remove" }   GET /api/demo -> { loaded, count } */
import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";
import { json } from "../lib/guard.mjs";
import { authManager } from "../lib/auth.mjs";
import { isOwner } from "../lib/org.mjs";

const DAY = 864e5;
const ago = (d, h = 0) => new Date(Date.now() - d * DAY - h * 36e5).toISOString();
const PEOPLE = [
  { first: "Jordan", last: "Lee", joined: 9, active: [0, 2], lessons: 16, calls: 11, avg: 87, weak: "Objection handling", tele: true, zoom: true, cert: true, next: "",
    rp: { passed: 9, total: 9, tries: 14, acc: 96, wpm: 158, weak: "" }, call: { family: "The Whitakers", format: "zoom", total: 88, pass: true, d: 0, summary: "Strong close and clean recaps. Handled the 'we need to think about it' objection with the spouse question and booked the referrals." } },
  { first: "Maria", last: "Gonzalez", joined: 6, active: [0, 5], lessons: 12, calls: 6, avg: 79, weak: "Close", next: "Phone Presentation: Presenting Without a Screen",
    rp: { passed: 7, total: 9, tries: 11, acc: 91, wpm: 172, weak: "" }, call: { family: "The Johnsons", format: "zoom", total: 81, pass: true, d: 0, summary: "Great rapport with Marcus. Rushed the close a little; slow down on the tie-downs before asking for the decision." } },
  { first: "Tasha", last: "Williams", joined: 5, active: [1, 3], lessons: 8, calls: 3, avg: 71, weak: "Lead-type purpose & verification", next: "The Full Zoom Presentation",
    rp: { passed: 5, total: 9, tries: 9, acc: 84, wpm: 196, weak: "Talks too fast" }, call: { family: "Danielle Brooks", format: "dial", total: 70, pass: false, d: 1, summary: "Good energy on the opener. Skipped the verification questions and didn't confirm the email before booking." } },
  { first: "Derek", last: "Thompson", joined: 4, active: [2, 1], lessons: 5, calls: 0, avg: 0, weak: "", next: "Start Now or Book It",
    rp: { passed: 3, total: 9, tries: 6, acc: 79, wpm: 151, weak: "Skips words" }, call: null },
  { first: "Ashley", last: "Nguyen", joined: 1, active: [0, 1], lessons: 2, calls: 0, avg: 0, weak: "", next: "Your First Call: ADP Referral",
    rp: { passed: 1, total: 9, tries: 1, acc: 93, wpm: 163, weak: "" }, call: null },
  { first: "Marcus", last: "Brown", joined: 2, notStarted: true }
];
const REPORTS = [
  { who: 2, category: "mic", where: "Role-play: Start Now or Book It", hours: 20, status: "resolved",
    text: "The course stopped hearing me after Danielle gave her email. I had to click Skip to keep going.", diag: { device: "Windows PC · Chrome", micErrors: "2", micLastError: "network", micRestarts: "3", online: "true", screen: "1536x730", lessonsPassed: "7" } },
  { who: 3, category: "lesson", where: "Lesson: Start Now or Book It", hours: 3, status: "open",
    text: "I finished the role-play but the next lesson still says locked.", diag: { device: "Mac · Chrome", micErrors: "0", micRestarts: "1", online: "true", screen: "1440x789", lessonsPassed: "5" } }
];

export default async (req) => {
  const me = await authManager(req);
  if (!isOwner(me)) return json({ error: "forbidden" }, 403);
  const invites = getStore({ name: "invites", consistency: "strong" }), trainees = getStore({ name: "trainees", consistency: "strong" }), support = getStore({ name: "support", consistency: "strong" });
  const demoKeys = async (st, prefix) => {
    const { blobs } = await st.list(prefix ? { prefix } : undefined), out = [];
    for (const b of blobs) { const r = await st.get(b.key, { type: "json" }).catch(() => null); if (r && r.demo) out.push(b.key); }
    return out;
  };

  if (req.method === "GET") { const k = await demoKeys(invites); return json({ loaded: k.length > 0, count: k.length }); }
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  let b = {}; try { b = await req.json(); } catch (e) {}

  // Always clear first, so loading twice never doubles up.
  const [ki, kt, ks] = await Promise.all([demoKeys(invites), demoKeys(trainees), demoKeys(support, "r/")]);
  await Promise.all([...ki.map(k => invites.delete(k)), ...kt.map(k => trainees.delete(k)), ...ks.map(k => support.delete(k))]);
  if (b.action === "remove") return json({ ok: true, removed: ki.length + kt.length + ks.length });
  if (b.action !== "load") return json({ error: "bad_request" }, 400);

  const tokens = [];
  for (const p of PEOPLE) {
    const token = "demo" + randomBytes(9).toString("base64url"), uid = "demo-" + randomBytes(8).toString("hex");
    tokens.push({ token, uid, p });
    await invites.setJSON(token, {
      token, first: p.first, last: p.last, phone: "(251) 555-01" + String(10 + tokens.length).padStart(2, "0"), email: (p.first + "." + p.last).toLowerCase() + "@example.com",
      managerId: me.id === "_master" ? "brandon-carter" : me.id, course: "6day", org: "", invitedBy: me.id, free: true, demo: true,
      createdAt: ago(p.joined + 1), acceptedAt: p.notStarted ? "" : ago(p.joined), uid: p.notStarted ? "" : uid,
      devices: p.notStarted ? {} : { ["dv-demo" + tokens.length + "a"]: { keyHash: "demo", label: tokens.length % 2 ? "Windows PC · Chrome" : "Mac · Chrome", addedAt: ago(p.joined), lastSeen: ago(p.active[0], p.active[1]) } }
    });
    if (p.notStarted) continue;
    await trainees.setJSON(uid, {
      uid, name: p.first + " " + p.last, joinedAt: ago(p.joined), lastActive: ago(p.active[0], p.active[1]), savedAt: new Date().toISOString(),
      lessons: p.lessons, lessonsTotal: 16, course: "6day", quizAvg: 0, calls: p.calls, avgScore: p.avg, weak: p.weak,
      examTele: !!p.tele, examZoom: !!p.zoom, certified: !!p.cert, next: p.next, invite: token, demo: true,
      rp: { ...p.rp, last: { title: p.lessons >= 9 ? "The Full Zoom Presentation" : "Start Now or Book It", score: Math.min(98, p.rp.acc), pass: p.rp.acc >= 85, at: ago(p.active[0], p.active[1]) } },
      lastCall: p.call ? { family: p.call.family, format: p.call.format, total: p.call.total, pass: p.call.pass, date: ago(p.call.d, 3), summary: p.call.summary } : null
    });
  }
  for (const r of REPORTS) {
    const t = tokens[r.who], id = ago(0, r.hours).replace(/[:.]/g, "-") + "-demo" + randomBytes(2).toString("hex");
    await support.setJSON("r/" + id, {
      id, createdAt: ago(0, r.hours), status: r.status, category: r.category, text: r.text, name: t.p.first + " " + t.p.last,
      phone: "", email: (t.p.first + "." + t.p.last).toLowerCase() + "@example.com", invite: t.token, org: "", managerId: "", where: r.where,
      diag: r.diag, demo: true, ...(r.status === "resolved" ? { resolvedAt: ago(0, r.hours - 2), resolvedBy: "Brandon Carter" } : {})
    });
  }
  return json({ ok: true, trainees: PEOPLE.length, reports: REPORTS.length });
};

export const config = { path: "/api/demo" };
