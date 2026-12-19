/* Trainee progress for the Manager view.
   POST /api/progress   the course saves a small progress snapshot for each trainee (no AI cost).
   GET  /api/progress   the manager view reads everyone; needs a manager sign-in.
   DELETE /api/progress?uid=…   removes one trainee from the list; needs a manager sign-in.
   Needs the environment variable MANAGER_CODE (your manager passcode). Data is kept in Netlify Blobs. */
import { getStore } from "@netlify/blobs";
import { authManager } from "../lib/auth.mjs";
import { inviteMap, inScope } from "../lib/org.mjs";
import { allowed, json } from "../lib/guard.mjs";
import { pushProgressToGhl } from "../lib/ghl-progress.mjs";

const UID = /^[A-Za-z0-9-]{8,64}$/;
const str = (v, n) => String(v == null ? "" : v).slice(0, n);
const num = (v, lo, hi) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x))) : 0; };


function clean(s) {
  return {
    uid: s.uid,
    name: str(s.name, 80),
    joinedAt: str(s.joinedAt, 40),
    lastActive: str(s.lastActive, 40),
    savedAt: new Date().toISOString(),
    lessons: num(s.lessons, 0, 200),
    lessonsTotal: num(s.lessonsTotal, 1, 200),
    course: s.course === "6day" ? "6day" : "",
    quizAvg: num(s.quizAvg, 0, 100),
    calls: num(s.calls, 0, 100000),
    avgScore: num(s.avgScore, 0, 100),
    weak: str(s.weak, 60),
    examTele: !!s.examTele,
    examZoom: !!s.examZoom,
    certified: !!s.certified,
    next: str(s.next, 80),
    invite: /^[A-Za-z0-9_-]{8,64}$/.test(String(s.invite || "")) ? s.invite : "",
    rp: s.rp && typeof s.rp === "object" ? {
      passed: num(s.rp.passed, 0, 100), total: num(s.rp.total, 0, 100), tries: num(s.rp.tries, 0, 100000), acc: s.rp.acc == null ? null : num(s.rp.acc, 0, 100),
      wpm: s.rp.wpm == null ? null : num(s.rp.wpm, 0, 2000), weak: str(s.rp.weak, 40),
      last: s.rp.last && typeof s.rp.last === "object" ? { title: str(s.rp.last.title, 80), score: num(s.rp.last.score, 0, 100), pass: !!s.rp.last.pass, at: str(s.rp.last.at, 40) } : null
    } : null,
    lastCall: s.lastCall && typeof s.lastCall === "object" ? {
      family: str(s.lastCall.family, 60), format: str(s.lastCall.format, 20), total: num(s.lastCall.total, 0, 100),
      pass: !!s.lastCall.pass, date: str(s.lastCall.date, 40), summary: str(s.lastCall.summary, 400)
    } : null
  };
}

export default async (req) => {
  const db = getStore({ name: "trainees", consistency: "strong" });

  if (req.method === "POST") {
    if (!allowed(req)) return json({ error: "forbidden" }, 403);
    let body; try { body = await req.json(); } catch (e) { return json({ error: "bad_request" }, 400); }
    const s = body && body.snapshot;
    if (!s || !UID.test(String(s.uid || "")) || !String(s.name || "").trim()) return json({ error: "bad_request" }, 400);
    let rec = clean(s);
    // An old tab still open somewhere (from before lessons were added) reports fewer total lessons. Don't let it
    // overwrite the newer numbers; just note that the agent was active.
    const prev = await db.get(s.uid, { type: "json" }).catch(() => null);
    if (prev && prev.course === rec.course && prev.lessonsTotal > rec.lessonsTotal) rec = Object.assign({}, prev, { lastActive: rec.lastActive > (prev.lastActive || "") ? rec.lastActive : prev.lastActive, savedAt: rec.savedAt });
    await db.setJSON(s.uid, rec);
    if (rec.invite) {
      const invites = getStore({ name: "invites", consistency: "strong" });
      const inv = await invites.get(rec.invite, { type: "json" }).catch(() => null);
      if (inv && !inv.acceptedAt) await invites.setJSON(rec.invite, { ...inv, acceptedAt: new Date().toISOString(), uid: rec.uid });
    }
    // Hart-Mitchell Pipeline: copy the progress onto the agent's GHL contact when it changed (direct API, no n8n).
    await pushProgressToGhl(rec);
    return json({ ok: true });
  }

  if (req.method === "GET") {
    if (!process.env.MANAGER_CODE && !process.env.SESSION_SECRET) return json({ error: "missing_code", message: "MANAGER_CODE is not set in Netlify." }, 500);
    const me = await authManager(req); if (!me) return json({ error: "signed_out" }, 401);
    const { blobs } = await db.list(), inv = await inviteMap();
    const rows = await Promise.all(blobs.map(b => db.get(b.key, { type: "json" }).catch(() => null)));
    return json({ trainees: rows.filter(r => r && inScope(r, me, inv)) });
  }

  if (req.method === "DELETE") {
    const me = await authManager(req); if (!me) return json({ error: "signed_out" }, 401);
    const uid = new URL(req.url).searchParams.get("uid") || "";
    if (!UID.test(uid)) return json({ error: "bad_request" }, 400);
    const rec = await db.get(uid, { type: "json" }).catch(() => null);
    if (!rec || !inScope(rec, me, await inviteMap())) return json({ error: "not_found" }, 404);
    await db.delete(uid);
    return json({ ok: true });
  }

  return json({ error: "method_not_allowed" }, 405);
};

export const config = { path: "/api/progress" };
