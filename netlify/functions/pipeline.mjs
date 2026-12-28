/* Hart-Mitchell HQ, Agents side (was "Hart-Mitchell Pipeline"): new agents from hire to coded, for Brandon's own team only (org "").
   Managers sign in with their SaleLabs manager login and see only agents in their downline ("reports to" chain).
   Brandon (OWNER_MANAGER_ID), admins, and anyone above Brandon see everyone.
   Talks to GoHighLevel directly (no n8n). Needs GHL_API_TOKEN: a Private Integration token from the Hart-Mitchell
   Agency sub-account with these scopes: contacts.readonly, contacts.write, opportunities.readonly, opportunities.write,
   conversations.readonly, conversations/message.readonly, locations/customFields.readonly, surveys.readonly, forms.readonly.

     GET  /api/pipeline                 board data for the signed-in manager (refreshes from GHL when over 10 minutes old)
     POST /api/pipeline/sync            refresh from GHL now
     GET  /api/pipeline/agent?id=…      one agent's activity, forms and team notes (loaded when opened)
     POST /api/pipeline/move            {id, stageId}
     POST /api/pipeline/meta            {id, num?, leader?, license?, hireDate?, checks?, states?}
     POST /api/pipeline/note            {id, text}
     POST /api/pipeline/add             {where: "system"|"view", first, last, phone?, email?, state?, source?, leader?, stageId?, num?, license?}
                                        system: adds a GHL contact (or finds the existing one) and puts them in the PM pipeline
                                        view:   adds them to this board only; nothing is written to GHL
     POST /api/pipeline/remove          {id, mode: "hide"|"system"}
                                        hide:   hides them on this board only (GHL untouched; bring back with meta {hidden:false})
                                        system: takes them off the PM pipeline in GHL (their contact and history stay) */
import { getStore } from "@netlify/blobs";
import { authManager, managersStore } from "../lib/auth.mjs";
import { allowed, json } from "../lib/guard.mjs";
import { summarize, fmtDate } from "../lib/ghl-progress.mjs";

const API = "https://services.leadconnectorhq.com";
const LOC = () => process.env.GHL_LOCATION_ID || "sr0w9FzkTrYvXntTcDWG";
const PIPE = "891EaP9YeacTLTxazgMU";          // PM - Pipeline Manager
const OWNER = () => process.env.OWNER_MANAGER_ID || "brandon-carter";
const GHL_OWNER_USER = "m54QXXlmoSrnX6LCWZns"; // Brandon in GHL, for reminder tasks
const TEMP_STATES = (process.env.TEMP_LICENSE_STATES || "AL,MS").split(",").map(s => s.trim().toUpperCase()).filter(Boolean);
const STALE_MS = 10 * 60e3;
const CF = { agentNum: "idaJX5RcRenLgSgen1nT", needsPerm: "51MY1DotICSUqv9QX4o3", stateQ: "GLkqllaJ1Iga1KM2sINQ", stateOther: "nYe8DmKtcsBYIIugD02S",
  hire: "S2yYBscB6aStYhNdSUAV", tempExp: "ePxbwaf2EGxfvDcbom4l", slPct: "3sHtVm1fVSnSV6CtLuY2", slSummary: "3mzE0Zu7UN23W1nJ28dR", slStatus: "VhNqw4uR3WEu8BWI9B5i", slLast: "5y3qnKuimk9gpBU3azv2" };
const HIDE_CF = new Set(Object.values(CF));
const ST = { Alabama:"AL",Alaska:"AK",Arizona:"AZ",Arkansas:"AR",California:"CA",Colorado:"CO",Connecticut:"CT",Delaware:"DE",Florida:"FL",Georgia:"GA",Hawaii:"HI",Idaho:"ID",Illinois:"IL",Indiana:"IN",Iowa:"IA",Kansas:"KS",Kentucky:"KY",Louisiana:"LA",Maine:"ME",Maryland:"MD",Massachusetts:"MA",Michigan:"MI",Minnesota:"MN",Mississippi:"MS",Missouri:"MO",Montana:"MT",Nebraska:"NE",Nevada:"NV","New Hampshire":"NH","New Jersey":"NJ","New Mexico":"NM","New York":"NY","North Carolina":"NC","North Dakota":"ND",Ohio:"OH",Oklahoma:"OK",Oregon:"OR",Pennsylvania:"PA","Rhode Island":"RI","South Carolina":"SC","South Dakota":"SD",Tennessee:"TN",Texas:"TX",Utah:"UT",Vermont:"VT",Virginia:"VA",Washington:"WA","West Virginia":"WV",Wisconsin:"WI",Wyoming:"WY","District of Columbia":"DC" };
const SKIP_FORM = new Set(["fieldsOriSequance","formId","location_id","sessionId","eventData","funneEventData","sessionFingerprint","signatureHash","submissionCurrency","submissionId","ip","Timezone","disqualified","terms_and_conditions","contactSessionIds","image"]);
const STD_LABEL = { first_name:"First name", last_name:"Last name", email:"Email", phone:"Phone", full_name:"Name", address1:"Address", city:"City", state:"State", postal_code:"ZIP", date_of_birth:"Date of birth" };
const ID = /^[A-Za-z0-9]{10,40}$/;

/* Team assignments and checklist ticks Brandon made in the first (Claude) version of the board, used until changed here. */
const LEGACY = { BHCKKQHgPs1oNoUnKlsP: { leader: "krystal-box" }, QsmNagYU8vcy92BLgGiM: { leader: "krystal-box" }, osil08C8X1lUURWbXOvp: { leader: "krystal-box" },
  rn0ULEtalVAXW22lOoBX: { leader: "krystal-box" }, vJkqKLhebK0gARcTm1aE: { leader: "krystal-box" }, fFGfpaQPZEzoCLBHsPXJ: { checks: { xcel: true } } };
const store = () => getStore({ name: "pipeline", consistency: "strong" });

/* SaleLabs course progress, read straight from the course's own records (the "trainees" store on this same site), so the
   board is right even for trainees whose progress never made it onto their contact. Matched to a pipeline agent by the
   contact id on their invite, then email, then phone, then full name. Only Brandon's own team (no other agency). */
const normName = s => String(s || "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const last10 = s => String(s || "").replace(/\D/g, "").slice(-10);
async function courseIndex() {
  const ts = getStore({ name: "trainees", consistency: "strong" }), is = getStore({ name: "invites", consistency: "strong" });
  const [{ blobs: tb }, { blobs: ib }] = await Promise.all([ts.list(), is.list()]);
  const [recs, invs] = await Promise.all([Promise.all(tb.map(b => ts.get(b.key, { type: "json" }).catch(() => null))), Promise.all(ib.map(b => is.get(b.key, { type: "json" }).catch(() => null)))]);
  const inv = Object.fromEntries(invs.filter(Boolean).map(i => [i.token, i]));
  const idx = { byId: new Map(), byEmail: new Map(), byPhone: new Map(), byName: new Map() };
  const better = (a, b) => !a || (b.lessons || 0) > (a.lessons || 0) || ((b.lessons || 0) === (a.lessons || 0) && String(b.lastActive || "") > String(a.lastActive || ""));
  const put = (m, k, rec) => { if (k && better(m.get(k), rec)) m.set(k, rec); };
  for (const rec of recs) {
    if (!rec || !rec.uid) continue;
    const i = rec.invite ? inv[rec.invite] : null;
    if (i && i.org) continue;
    if (i) { put(idx.byId, i.ghlContactId, rec); if (/^hm[A-Za-z0-9]{10,40}$/.test(i.token || "")) put(idx.byId, i.token.slice(2), rec); put(idx.byEmail, String(i.email || "").toLowerCase(), rec); const p = last10(i.phone); if (p.length === 10) put(idx.byPhone, p, rec); put(idx.byName, normName(i.name || [i.first, i.last].filter(Boolean).join(" ")), rec); }
    put(idx.byName, normName(rec.name), rec);
  }
  return idx;
}
function courseFor(a, idx) {
  const p = last10(a.phone);
  const rec = idx.byId.get(a.id) || (a.email && idx.byEmail.get(String(a.email).toLowerCase())) || (p.length === 10 && idx.byPhone.get(p)) || idx.byName.get(normName(a.name));
  if (!rec) return null;
  const { pct, status, data } = summarize(rec);
  return { ...data, pct, statusLine: status, lastActiveText: fmtDate(rec.lastActive), from: "course" };
}
const metaStore = () => getStore({ name: "pipeline-meta", consistency: "strong" });
const noteStore = () => getStore({ name: "pipeline-notes", consistency: "strong" });
// People added to this board only (not in GHL).
const localStore = () => getStore({ name: "pipeline-local", consistency: "strong" });
const localAgents = async () => ((await localStore().get("agents", { type: "json" }).catch(() => null)) || []);
const saveLocal = list => localStore().setJSON("agents", list.slice(0, 500));
const newLocalId = () => "L" + Array.from({ length: 19 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]).join("");
const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const clip = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const valStr = v => Array.isArray(v) ? v.join(", ") : v && typeof v === "object" ? Object.values(v).map(x => (x && x.meta && x.meta.originalname) || "").filter(Boolean).join(", ") || "File" : String(v == null ? "" : v);
const text = h => String(h || "").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
  .replace(/[\u034f\ufeff\u200b]/g, "").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
const stateAbbr = s => { s = String(s || "").trim(); if (!s) return ""; if (/^[A-Za-z]{2}$/.test(s)) return s.toUpperCase(); return ST[s] || ST[s.replace(/\b\w/g, c => c.toUpperCase())] || s; };
const roleOf = p => { const m = /^\s*([A-Z]{2,4})\b/.exec(p || ""); return m ? m[1] : (p || "Manager"); };

/* ---------- GHL ---------- */
async function ghl(method, path, body) {
  const tok = process.env.GHL_API_TOKEN || "";
  if (!tok) throw Object.assign(new Error("The pipeline isn't connected yet. Ask Brandon to finish setup."), { code: "not_set" });
  const r = await fetch(API + path, { method, headers: { Authorization: "Bearer " + tok, Version: "2021-07-28", accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error((j && (j.message || j.error)) || ("The system returned an error (" + r.status + ")")), { code: "ghl_" + r.status });
  return j;
}
const q = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");
async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]).catch(e => ({ __err: String(e && e.message || e) })); } })); return out; }

/* ---------- people ---------- */
async function homeManagers() {
  const s = managersStore(), { blobs } = await s.list();
  const rows = (await Promise.all(blobs.map(b => s.get(b.key, { type: "json" }).catch(() => null)))).filter(r => r && !r.org);
  const all = rows.map(m => ({ id: m.id, name: m.name, role: roleOf(m.position), position: m.position || "", reportsTo: m.reportsTo || "", admin: !!m.admin }));
  // Managers left off the pipeline (their SaleLabs logins are unchanged). Anyone who reported to them moves up to their upline.
  const hide = new Set(all.filter(m => HIDDEN_MANAGERS.has(String(m.name || "").trim().toLowerCase())).map(m => m.id));
  const up = id => { let m = all.find(x => x.id === id), n = 0; while (m && hide.has(m.id) && n++ < 20) m = all.find(x => x.id === m.reportsTo); return m ? m.id : ""; };
  return all.filter(m => !hide.has(m.id)).map(m => hide.has(m.reportsTo) ? { ...m, reportsTo: up(m.reportsTo) } : m);
}
const HIDDEN_MANAGERS = new Set((process.env.PIPELINE_HIDDEN_MANAGERS || "Greg Graham,Damon Valdivia").split(",").map(x => x.trim().toLowerCase()).filter(Boolean));
const downline = (mgrs, id) => { const out = new Set([id]); let grew = true; while (grew) { grew = false; for (const m of mgrs) if (m.reportsTo && out.has(m.reportsTo) && !out.has(m.id)) { out.add(m.id); grew = true; } } return out; };
const upline = (mgrs, id) => { const out = [], seen = new Set(); let m = mgrs.find(x => x.id === id); while (m && !seen.has(m.id)) { seen.add(m.id); out.push(m.id); m = mgrs.find(x => x.id === m.reportsTo); } return out; };
const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/* The leader an agent is assigned to: the saved one if it's a manager (or a name match for older saves), else Brandon. */
function leaderOf(meta, mgrs) {
  const L = meta && meta.leader;
  if (L && mgrs.some(m => m.id === L)) return L;
  if (L) { const m = mgrs.find(x => x.id.startsWith(L + "-") || slug(x.name) === L); if (m) return m.id; }
  return OWNER();
}
function viewer(me, mgrs) {
  const top = me.id === "_master" || !!me.admin || me.id === OWNER() || upline(mgrs, OWNER()).includes(me.id);
  return { top, see: top ? null : downline(mgrs, me.id) };
}

/* The Recruiting tab shows agency-wide numbers: only Brandon and the people above him. */
const seesRecruiting = (me, mgrs) => me.id === "_master" || me.id === OWNER() || upline(mgrs, OWNER()).includes(me.id);

/* ---------- license, hire date, suggestions (same rules as the board) ---------- */
const pad2 = n => String(n).padStart(2, "0");
const ymd = d => d ? `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}` : "";
const parseDay = v => { if (v == null || v === "") return null; const t = String(v).trim(); let d;
  if (/^\d{10,}$/.test(t)) { d = new Date(+t); return isNaN(d) ? null : new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); }
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); if (m) return new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
  d = new Date(t); return isNaN(d) ? null : new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); };
function licenseKind(a, meta) { if (meta.license && meta.license !== "auto") return meta.license; return a.needsPerm ? "perm" : TEMP_STATES.includes(a.stateAbbr) ? "temp" : "perm"; }
function hireDay(a, meta) { return parseDay(meta.hireDate) || parseDay(a.hireDateGhl) || parseDay(a.hiredAt); }
function tempExpiry(a, meta) { if (licenseKind(a, meta) !== "temp") return null; const h = hireDay(a, meta); if (!h) return null; const e = new Date(Date.UTC(h.getUTCFullYear(), h.getUTCMonth() + 6, h.getUTCDate())); return { date: e, days: Math.round((e - Date.now()) / 864e5) }; }
const hasTag = (a, t) => (a.tags || []).includes(t);
const VO = (a, re) => (a.otherPipes || []).some(p => re.test(p.stage || ""));
function suggestion(a, meta, stages) {
  const idx = id => stages.findIndex(s => s.id === id), cur = idx(a.stageId), coded = stages.findIndex(s => /^coded$/i.test(s.name));
  if (/fallout/i.test(a.stageName || "") || (coded >= 0 && cur >= coded)) return null;
  const kind = licenseKind(a, meta), sl = a.salelabs || {}, by = re => stages.find(s => re.test(s.name));
  const rules = [
    [sl.certified, /field training/i],
    [(sl.pct || 0) > 0 || (sl.lessons || 0) > 0 || hasTag(a, "salelabs-agent"), /virtual training/i],
    [hasTag(a, "vo-14 enrolled in course") || VO(a, /enrolled in course/i), /enrolled in xcel/i],
    [VO(a, /no enrollment/i) || (kind === "perm" && hasTag(a, "next-steps-sent")), /pending enrollment/i]
  ];
  for (const [ok, re] of rules) { if (!ok) continue; const s = by(re); if (s && idx(s.id) > cur) return s; }
  return null;
}

/* ---------- sync from GHL ---------- */
async function sync() {
  const s = store();
  const prev = await s.get("snapshot", { type: "json" }).catch(() => null);
  const pls = await ghl("GET", "/opportunities/pipelines?" + q({ locationId: LOC() }));
  const pipes = pls.pipelines || [], pl = pipes.find(p => p.id === PIPE);
  if (!pl) throw new Error("The pipeline wasn't found in the system.");
  const stages = [...pl.stages].sort((a, b) => a.position - b.position).map(x => ({ id: x.id, name: String(x.name).trim() }));
  const pipeNames = Object.fromEntries(pipes.map(p => [p.id, p.name])), stageNames = Object.fromEntries(pipes.flatMap(p => p.stages.map(x => [x.id, String(x.name).trim()])));
  const cfs = await ghl("GET", `/locations/${LOC()}/customFields`);
  const cfName = Object.fromEntries((cfs.customFields || []).map(f => [f.id, String(f.name).trim()]));

  let opps = [], after = null;
  for (let g = 0; g < 20; g++) {
    const body = { locationId: LOC(), limit: 50, filters: [{ field: "pipeline_id", operator: "eq", value: PIPE }], sort: [{ field: "date_added", direction: "desc" }], additionalDetails: { notes: true, tasks: true, calendarEvents: false, unReadConversations: false } };
    if (after) body.searchAfter = after;
    const r = await ghl("POST", "/opportunities/search", body); const xs = r.opportunities || []; opps = opps.concat(xs);
    if (xs.length < 50 || !xs[xs.length - 1].sort) break; after = xs[xs.length - 1].sort;
  }
  opps = opps.filter(o => o.pipelineId === PIPE && ID.test(o.contactId || ""));
  const prevById = Object.fromEntries(((prev && prev.agents) || []).map(a => [a.id, a]));

  const built = await pool(opps, 5, async o => {
    const c = (await ghl("GET", "/contacts/" + o.contactId)).contact || {};
    const cfv = Object.fromEntries((c.customFields || []).map(f => [f.id, f.value]));
    let others = [];
    try { const r = await ghl("POST", "/opportunities/search", { locationId: LOC(), limit: 20, filters: [{ field: "contact_id", operator: "eq", value: o.contactId }] }); others = (r.opportunities || []).filter(x => x.pipelineId !== PIPE); } catch (e) {}
    let salelabs = null; try { if (cfv[CF.slSummary]) salelabs = JSON.parse(cfv[CF.slSummary]); } catch (e) {}
    if (salelabs || cfv[CF.slPct] != null) salelabs = Object.assign({ pct: Number(cfv[CF.slPct]) || 0 }, salelabs || {}, { statusLine: valStr(cfv[CF.slStatus]), lastActiveText: valStr(cfv[CF.slLast]) });
    const needs = cfv[CF.needsPerm], stName = c.state || valStr(cfv[CF.stateQ]);
    const stageName = (stages.find(x => x.id === o.pipelineStageId) || {}).name || "Unknown stage";
    const p = prevById[o.contactId]; let history = (p && p.history) || [];
    if (p && p.stageId && p.stageId !== o.pipelineStageId) history = [...history, { at: o.lastStageChangeAt || new Date().toISOString(), from: p.stageName, to: stageName }].slice(-40);
    return {
      id: o.contactId, oppId: o.id, name: (c.firstName || c.lastName) ? [c.firstName, c.lastName].filter(Boolean).join(" ") : (o.name || "Unnamed"),
      email: c.email || "", phone: c.phone || "", address: c.address1 || "", city: c.city || "", state: stName, zip: c.postalCode || "",
      stateAbbr: stateAbbr(stName === "Other" ? valStr(cfv[CF.stateOther]) : stName), timezone: c.timezone || "", source: str(c.source || o.source, 80), dateAdded: c.dateAdded || "",
      stageId: o.pipelineStageId, stageName, status: o.status, lastStageChangeAt: o.lastStageChangeAt || o.createdAt, hiredAt: o.createdAt,
      tags: c.tags || [], agentNumber: valStr(cfv[CF.agentNum]).trim(), hireDateGhl: valStr(cfv[CF.hire]).trim(), tempExpGhl: valStr(cfv[CF.tempExp]).trim(),
      needsPerm: Array.isArray(needs) ? needs.length > 0 : !!needs && !/^(no|false)$/i.test(String(needs)), salelabs,
      answers: (c.customFields || []).filter(f => !HIDE_CF.has(f.id) && valStr(f.value).trim()).map(f => ({ q: cfName[f.id] || "Field", a: clip(valStr(f.value), 600) })).slice(0, 60),
      otherPipes: others.map(x => ({ pipeline: pipeNames[x.pipelineId] || "Pipeline", stage: stageNames[x.pipelineStageId] || "", status: x.status })),
      ghlNotes: ((o.notes && o.notes.notes) || []).map(n => ({ at: n.dateAdded, body: clip(text(n.bodyText || n.body), 1200) })),
      tasks: (o.tasks || []).map(t => ({ title: t.title || "Task", body: clip(text(t.body || t.description), 400), due: t.dueDate, done: !!t.completed })),
      history
    };
  });
  const good = built.filter(x => x && !x.__err), failed = built.length - good.length;

  // Auto-move forward, keep hire/expiry dates in GHL current, and make the 30-day temp-license task once.
  const ms = metaStore(); let moved = 0;
  for (const a of good) {
    const meta = (await ms.get(a.id, { type: "json" }).catch(() => null)) || { ...(LEGACY[a.id] || {}) };
    const sg = meta.noAuto ? null : suggestion(a, meta, stages);
    if (sg) { try { await ghl("PUT", "/opportunities/" + a.oppId, { pipelineStageId: sg.id }); a.history = [...a.history, { at: new Date().toISOString(), from: a.stageName, to: sg.name, auto: true }].slice(-40); Object.assign(a, { stageId: sg.id, stageName: sg.name, lastStageChangeAt: new Date().toISOString() }); moved++; } catch (e) {} }
    const h = hireDay(a, meta), e = tempExpiry(a, meta), wantH = ymd(h), wantE = e ? ymd(e.date) : "";
    if (ymd(parseDay(a.hireDateGhl)) !== wantH || ymd(parseDay(a.tempExpGhl)) !== wantE) {
      try { await ghl("PUT", "/contacts/" + a.id, { customFields: [...(h ? [{ id: CF.hire, field_value: wantH }] : []), { id: CF.tempExp, field_value: wantE }] }); a.hireDateGhl = wantH; a.tempExpGhl = wantE; } catch (x) {}
    }
    if (e && e.days <= 30 && !/fallout/i.test(a.stageName) && meta.expTask !== wantE) {
      const due = new Date(Math.max(Date.now(), e.date.getTime() - 7 * 864e5)); due.setUTCHours(15, 0, 0, 0);
      const nice = e.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
      try { await ghl("POST", `/contacts/${a.id}/tasks`, { title: `Temp license expires ${nice}: ${a.name}`, body: `${a.name}'s 6-month temporary license (${a.stateAbbr || "state"}) expires ${nice}. Make sure their permanent license is done before then.`, dueDate: due.toISOString(), completed: false, assignedTo: GHL_OWNER_USER });
        await ms.setJSON(a.id, { ...meta, expTask: wantE }); } catch (x) {}
    }
  }
  const snap = { at: new Date().toISOString(), stages, agents: failed ? mergeKeep(good, prev, opps) : good, failed, moved };
  await s.setJSON("snapshot", snap);
  return snap;
}
// If some agents couldn't load, keep their last copy rather than dropping them.
function mergeKeep(good, prev, opps) {
  const ids = new Set(good.map(a => a.id)), want = new Set(opps.map(o => o.contactId));
  return good.concat(((prev && prev.agents) || []).filter(a => want.has(a.id) && !ids.has(a.id)));
}
async function snapshot(force) {
  const s = store();
  const snap = await s.get("snapshot", { type: "json" }).catch(() => null);
  if (!force && snap && Date.now() - Date.parse(snap.at) < STALE_MS) return snap;
  // One refresh at a time: a short lock so several managers opening at once don't all hit GHL.
  const lock = await s.get("lock", { type: "json" }).catch(() => null);
  if (lock && Date.now() - lock.at < 60e3 && snap) return snap;
  await s.setJSON("lock", { at: Date.now() });
  try { return await sync(); } catch (e) { if (snap) return Object.assign({}, snap, { syncError: String(e.message || e) }); throw e; }
  finally { await s.delete("lock").catch(() => {}); }
}

/* ---------- one agent's detail, loaded when opened ---------- */
async function detail(a) {
  const activity = [], forms = [];
  try {
    const conv = (await ghl("GET", "/conversations/search?" + q({ locationId: LOC(), contactId: a.id, limit: 5 }))).conversations || [];
    if (conv[0]) {
      const r = await ghl("GET", `/conversations/${conv[0].id}/messages?` + q({ limit: 40 }));
      for (const m of (r.messages && r.messages.messages) || []) {
        const t = m.messageType || "", out = m.direction === "outbound";
        if (t === "TYPE_ACTIVITY_OPPORTUNITY" && m.activity) { const d = m.activity.data || {}; activity.push({ at: m.dateAdded, kind: "stage", title: (d.pipeline ? d.pipeline + ": " : "") + ((d.stage && d.stage.newStageName) || m.activity.title || "Opportunity updated") }); continue; }
        const kind = /CALL/.test(t) ? "Call" : /EMAIL/.test(t) ? "Email" : /SMS/.test(t) ? "Text" : /ACTIVITY/.test(t) ? "Activity" : "Message";
        const subj = m.meta && m.meta.email && m.meta.email.subject;
        const body = kind === "Call" ? [m.status, m.meta && m.meta.call && m.meta.call.duration ? m.meta.call.duration + "s" : ""].filter(Boolean).join(" · ") : text(m.body);
        activity.push({ at: m.dateAdded, dir: kind === "Activity" ? "note" : out ? "out" : "in", kind, title: `${kind} ${out ? "sent" : "received"}${subj ? ": " + subj : ""}${m.source === "workflow" ? " (automated)" : ""}`, body: clip(body, 600) });
      }
    }
  } catch (e) {}
  const cfs = await ghl("GET", `/locations/${LOC()}/customFields`).catch(() => ({}));
  const cfName = Object.fromEntries((cfs.customFields || []).map(f => [f.id, String(f.name).trim()]));
  let surveyNames = {}, formNames = {};
  try { surveyNames = Object.fromEntries(((await ghl("GET", "/surveys/?" + q({ locationId: LOC(), limit: 50 }))).surveys || []).map(x => [x.id, String(x.name).trim()])); } catch (e) {}
  try { formNames = Object.fromEntries(((await ghl("GET", "/forms/?" + q({ locationId: LOC(), limit: 50 }))).forms || []).map(x => [x.id, String(x.name).trim()])); } catch (e) {}
  const add = (subs, names, label) => { for (const s of subs || []) { if (s.contactId && s.contactId !== a.id) continue; const ot = s.others || {}; const order = Array.isArray(ot.fieldsOriSequance) ? ot.fieldsOriSequance : Object.keys(ot); const fields = [];
    for (const k of order) { if (SKIP_FORM.has(k) || !(k in ot)) continue; const v = valStr(ot[k]).trim(); if (v) fields.push({ q: cfName[k] || STD_LABEL[k] || k, a: clip(v, 600) }); }
    forms.push({ at: s.createdAt, name: names[s.surveyId || s.formId || ot.formId] || label, fields }); } };
  for (const key of [a.email, a.id].filter(Boolean)) {
    try { add((await ghl("GET", "/surveys/submissions?" + q({ locationId: LOC(), limit: 20, q: key, startAt: "2024-01-01" }))).submissions, surveyNames, "Survey"); } catch (e) {}
    try { add((await ghl("GET", "/forms/submissions?" + q({ locationId: LOC(), limit: 20, q: key, startAt: "2024-01-01" }))).submissions, formNames, "Form"); } catch (e) {}
    if (forms.length) break;
  }
  const seen = new Set(), uniq = forms.filter(f => { const k = f.at + f.name; if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => Date.parse(y.at) - Date.parse(x.at)).slice(0, 8);
  for (const f of uniq) activity.push({ at: f.at, kind: "form", dir: "form", title: "Submitted " + f.name });
  for (const n of a.ghlNotes || []) activity.push({ at: n.at, kind: "note", dir: "note", title: "Note added", body: clip(n.body, 300) });
  activity.sort((x, y) => Date.parse(y.at || 0) - Date.parse(x.at || 0));
  return { at: new Date().toISOString(), activity: activity.slice(0, 70), forms: uniq };
}

/* ---------- handler ---------- */
export default async (req) => {
  const url = new URL(req.url), path = url.pathname.replace(/\/+$/, "");
  if (req.method !== "GET" && !allowed(req)) return json({ error: "forbidden" }, 403);
  const me = await authManager(req);
  if (!me) return json({ error: "signed_out" }, 401);
  if (me.org) return json({ error: "forbidden", message: "Hart-Mitchell HQ is only for Brandon's team." }, 403);
  if (!process.env.GHL_API_TOKEN) return json({ error: "not_set", message: "The pipeline isn't connected yet. Ask Brandon to finish setup." }, 500);

  const mgrs = await homeManagers(), V = viewer(me, mgrs);
  const ms = metaStore();
  const canSee = meta => V.top || V.see.has(leaderOf(meta, mgrs));
  const canAssignTo = id => mgrs.some(m => m.id === id) && (V.top || V.see.has(id));
  const getMeta = async id => (await ms.get(id, { type: "json" }).catch(() => null)) || { ...(LEGACY[id] || {}) };
  let body = {}; if (req.method === "POST") { try { body = await req.json(); } catch (e) { return json({ error: "bad_request" }, 400); } }
  const id = str(body.id || url.searchParams.get("id"), 40);

  try {
    if (req.method === "GET" && path === "/api/pipeline") {
      const snap = await snapshot(url.searchParams.get("refresh") === "1");
      const all = snap.agents.concat(await localAgents());
      const metas = Object.fromEntries(await Promise.all(all.map(async a => [a.id, await getMeta(a.id)])));
      const cidx = await courseIndex().catch(() => null);
      const agents = all.filter(a => canSee(metas[a.id])).map(a => ({ ...a, salelabs: (cidx && courseFor(a, cidx)) || a.salelabs || null, meta: { ...metas[a.id], leader: leaderOf(metas[a.id], mgrs) } }));
      const team = V.top ? mgrs : mgrs.filter(m => V.see.has(m.id) || upline(mgrs, me.id).includes(m.id));
      return json({ me: { id: me.id, name: me.name, top: V.top, recruiting: seesRecruiting(me, mgrs), role: roleOf(me.position) }, at: snap.at, stages: snap.stages, agents, managers: team, owner: OWNER(), tempStates: TEMP_STATES, syncError: snap.syncError || "", moved: snap.moved || 0 });
    }
    if (req.method === "POST" && path === "/api/pipeline/sync") { const snap = await snapshot(true); return json({ ok: true, at: snap.at, moved: snap.moved || 0, failed: snap.failed || 0, syncError: snap.syncError || "" }); }

    if (req.method === "POST" && path === "/api/pipeline/add") {
      const first = str(body.first, 60), last = str(body.last, 60), email = str(body.email, 120).toLowerCase(), phoneRaw = str(body.phone, 30);
      const digits = phoneRaw.replace(/\D/g, ""), phone = digits.length === 10 ? "+1" + digits : digits.length === 11 && digits[0] === "1" ? "+" + digits : phoneRaw;
      if (!first) return json({ error: "bad_request", message: "Add a first name." }, 400);
      if (!email && !digits) return json({ error: "bad_request", message: "Add a phone number or email." }, 400);
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "bad_request", message: "That email doesn't look right." }, 400);
      if (digits && digits.length < 10) return json({ error: "bad_request", message: "That phone number looks too short." }, 400);
      let leader = str(body.leader, 64);
      if (leader && !canAssignTo(leader)) return json({ error: "forbidden", message: "You can only add agents to yourself or your downline." }, 403);
      if (!leader) leader = mgrs.some(m => m.id === me.id) ? me.id : (V.top ? OWNER() : "");
      const snap0 = await snapshot(false);
      const stageId = str(body.stageId, 60) || (snap0.stages[0] && snap0.stages[0].id);
      const stage = snap0.stages.find(x => x.id === stageId);
      if (!stage) return json({ error: "bad_request", message: "Unknown stage." }, 400);
      const st = stateAbbr(str(body.state, 40)), source = str(body.source, 80);
      const okSt = new Set(Object.values(ST)), states0 = [...new Set((Array.isArray(body.states) ? body.states : []).map(x => String(x || "").toUpperCase()).filter(x => okSt.has(x)))].slice(0, 51);
      const num0 = str(body.num, 40), lic0 = ["temp", "perm"].includes(body.license) ? body.license : "auto";
      if (body.where === "view") {
        const now = new Date().toISOString(), lid = newLocalId(), name = [first, last].filter(Boolean).join(" ");
        const agent = { id: lid, local: true, oppId: "", name, email, phone: digits ? phone : "", address: "", city: "", state: st, zip: "", stateAbbr: st, timezone: "", source, dateAdded: now,
          stageId, stageName: stage.name, status: "open", lastStageChangeAt: now, hiredAt: now, tags: [], agentNumber: num0, hireDateGhl: "", tempExpGhl: "", needsPerm: false, salelabs: null,
          answers: [], otherPipes: [], ghlNotes: [], tasks: [], history: [{ at: now, to: stage.name, by: me.name, added: true }] };
        const list = await localAgents(); list.push(agent); await saveLocal(list);
        const m1 = { leader, ...(num0 ? { num: num0 } : {}), ...(states0.length ? { states: states0 } : {}), license: lic0, at: now, by: me.id, addedBy: me.name };
        await ms.setJSON(lid, m1);
        return json({ ok: true, agent: { ...agent, meta: { ...m1, leader: leaderOf(m1, mgrs) } } });
      }
      const up = await ghl("POST", "/contacts/upsert", { locationId: LOC(), firstName: first, lastName: last || undefined, ...(email ? { email } : {}), ...(digits ? { phone } : {}), ...(st ? { state: st } : {}), ...(source ? { source } : {}), tags: ["pm-added"] });
      const c = up.contact || {}; if (!ID.test(c.id || "")) throw new Error("The system didn't return the contact. Try again.");
      const have = await ghl("POST", "/opportunities/search", { locationId: LOC(), limit: 20, filters: [{ field: "contact_id", operator: "eq", value: c.id }] }).catch(() => ({}));
      if ((have.opportunities || []).some(o => o.pipelineId === PIPE)) return json({ error: "exists", message: `${first} is already in the pipeline. Search for them, or run Sync if you don't see them.` }, 409);
      const name = [first, last].filter(Boolean).join(" ");
      const op = await ghl("POST", "/opportunities/", { locationId: LOC(), pipelineId: PIPE, pipelineStageId: stageId, name, status: "open", contactId: c.id });
      const o = op.opportunity || op;
      const num = str(body.num, 40), license = ["temp", "perm"].includes(body.license) ? body.license : "auto";
      const m0 = { leader, ...(num ? { num } : {}), ...(states0.length ? { states: states0 } : {}), license, at: new Date().toISOString(), by: me.id, addedBy: me.name };
      await ms.setJSON(c.id, m0);
      if (num) { try { await ghl("PUT", "/contacts/" + c.id, { customFields: [{ id: CF.agentNum, field_value: num }] }); } catch (e) {} }
      const now = new Date().toISOString();
      const agent = { id: c.id, oppId: o.id || "", name, email: c.email || email, phone: c.phone || (digits ? phone : ""), address: "", city: c.city || "", state: c.state || st, zip: "", stateAbbr: stateAbbr(c.state || st), timezone: c.timezone || "",
        source: str(c.source || source, 80), dateAdded: c.dateAdded || now, stageId, stageName: stage.name, status: "open", lastStageChangeAt: now, hiredAt: now, tags: c.tags || ["pm-added"], agentNumber: num, hireDateGhl: "", tempExpGhl: "",
        needsPerm: false, salelabs: null, answers: [], otherPipes: [], ghlNotes: [], tasks: [], history: [{ at: now, to: stage.name, by: me.name, added: true }] };
      const s2 = store(), cur = (await s2.get("snapshot", { type: "json" }).catch(() => null)) || snap0;
      cur.agents = (cur.agents || []).filter(x => x.id !== c.id).concat(agent); await s2.setJSON("snapshot", cur);
      return json({ ok: true, agent: { ...agent, meta: { ...m0, leader: leaderOf(m0, mgrs) } } });
    }

    if (!ID.test(id)) return json({ error: "bad_request" }, 400);
    const snap = await store().get("snapshot", { type: "json" }).catch(() => null);
    const locals = await localAgents();
    const a = (snap && snap.agents.find(x => x.id === id)) || locals.find(x => x.id === id);
    const meta = await getMeta(id);
    const saveAgent = async () => { if (a.local) { await saveLocal(locals.map(x => x.id === a.id ? a : x)); } else { await store().setJSON("snapshot", snap); } };
    if (!a || !canSee(meta)) return json({ error: "not_found" }, 404);

    if (req.method === "GET" && path === "/api/pipeline/agent") {
      const ds = store(), key = "detail/" + id;
      let d = await ds.get(key, { type: "json" }).catch(() => null);
      if (a.local) d = { at: new Date().toISOString(), activity: [], forms: [], local: true };
      else if (!d || Date.now() - Date.parse(d.at) > 5 * 60e3 || url.searchParams.get("refresh") === "1") { d = await detail(a); await ds.setJSON(key, d); }
      const notes = (await noteStore().get(id, { type: "json" }).catch(() => null)) || [];
      return json({ ...d, notes });
    }
    if (req.method === "POST" && path === "/api/pipeline/move") {
      const stageId = str(body.stageId, 60), s = snap.stages.find(x => x.id === stageId);
      if (!s) return json({ error: "bad_request", message: "Unknown stage." }, 400);
      if (stageId === a.stageId) return json({ ok: true });
      const idx = x => snap.stages.findIndex(y => y.id === x), back = idx(stageId) < idx(a.stageId);
      if (!a.local) await ghl("PUT", "/opportunities/" + a.oppId, { pipelineStageId: stageId });
      a.history = [...(a.history || []), { at: new Date().toISOString(), from: a.stageName, to: s.name, by: me.name }].slice(-40);
      Object.assign(a, { stageId, stageName: s.name, lastStageChangeAt: new Date().toISOString() });
      await saveAgent();
      if (!!meta.noAuto !== back) await ms.setJSON(id, { ...meta, noAuto: back });
      return json({ ok: true, agent: a });
    }
    if (req.method === "POST" && path === "/api/pipeline/meta") {
      const next = { ...meta };
      if (body.num !== undefined) next.num = str(body.num, 40);
      if (body.leader !== undefined) { const L = str(body.leader, 64); if (L && !canAssignTo(L)) return json({ error: "forbidden", message: "You can only assign agents to yourself or your downline." }, 403); next.leader = L; }
      if (body.license !== undefined) next.license = ["auto", "temp", "perm"].includes(body.license) ? body.license : "auto";
      if (body.states !== undefined) { const ok = new Set(Object.values(ST)); next.states = [...new Set((Array.isArray(body.states) ? body.states : []).map(x => String(x || "").toUpperCase()).filter(x => ok.has(x)))].slice(0, 51); }
      if (body.hireDate !== undefined) { const d = parseDay(body.hireDate); next.hireDate = d ? ymd(d) : ""; }
      if (typeof body.hidden === "boolean") { next.hidden = body.hidden; if (body.hidden) { next.hiddenAt = new Date().toISOString(); next.hiddenBy = me.name; } }
      if (body.checks && typeof body.checks === "object") next.checks = Object.fromEntries(Object.entries(body.checks).filter(([k, v]) => /^[a-z]{2,12}$/.test(k) && typeof v === "boolean").slice(0, 20));
      next.at = new Date().toISOString(); next.by = me.id;
      await ms.setJSON(id, next);
      // Agent number and hire date also live on the GHL contact.
      const cf = [];
      if (body.num !== undefined) cf.push({ id: CF.agentNum, field_value: next.num });
      if (body.hireDate !== undefined || body.license !== undefined) { const h = hireDay(a, next), e = tempExpiry(a, next); if (h) cf.push({ id: CF.hire, field_value: ymd(h) }); cf.push({ id: CF.tempExp, field_value: e ? ymd(e.date) : "" }); }
      if (cf.length && !a.local) { try { await ghl("PUT", "/contacts/" + id, { customFields: cf }); } catch (e) { return json({ ok: true, meta: { ...next, leader: leaderOf(next, mgrs) }, warning: "Saved, but not synced: " + e.message }); } }
      return json({ ok: true, meta: { ...next, leader: leaderOf(next, mgrs) } });
    }
    if (req.method === "POST" && path === "/api/pipeline/remove") {
      if (body.mode === "hide") { await ms.setJSON(id, { ...meta, hidden: true, hiddenAt: new Date().toISOString(), hiddenBy: me.name }); return json({ ok: true, hidden: true }); }
      if (body.mode !== "system") return json({ error: "bad_request", message: "Choose hide or remove." }, 400);
      if (a.local) { await saveLocal(locals.filter(x => x.id !== id)); }
      else {
        if (a.oppId) { try { await ghl("DELETE", "/opportunities/" + a.oppId); } catch (e) { if (e.code !== "ghl_404") throw e; } }
        snap.agents = snap.agents.filter(x => x.id !== id); await store().setJSON("snapshot", snap);
      }
      await ms.setJSON(id, { ...meta, removedAt: new Date().toISOString(), removedBy: me.id });
      return json({ ok: true, removed: true });
    }
    if (req.method === "POST" && path === "/api/pipeline/note") {
      const t = str(body.text, 4000); if (!t) return json({ error: "bad_request" }, 400);
      const ns = noteStore(), list = (await ns.get(id, { type: "json" }).catch(() => null)) || [];
      list.unshift({ at: new Date().toISOString(), by: me.name, byId: me.id, text: t });
      await ns.setJSON(id, list.slice(0, 200));
      return json({ ok: true, notes: list.slice(0, 200) });
    }
    return json({ error: "not_found" }, 404);
  } catch (e) {
    return json({ error: e.code || "error", message: String(e.message || e) }, e.code === "not_set" ? 500 : 502);
  }
};

export const config = { path: ["/api/pipeline", "/api/pipeline/*"] };
