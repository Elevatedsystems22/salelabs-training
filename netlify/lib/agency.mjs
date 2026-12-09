/* Turning a paid Stripe checkout into an agency (new signup) or more seats (existing agency).
   Called by the Stripe webhook and by the return page, whichever gets there first; each session is only fulfilled once. */
import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";
import { hashPw, managersStore } from "./auth.mjs";
import { agenciesStore } from "./org.mjs";
import { notify, managerWelcomeMsg, agentInviteMsg } from "./notify.mjs";

export const pendingStore = () => getStore({ name: "agencypending", consistency: "strong" });
const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const slug = s => String(s || "agency").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "agency";
/* Temporary password: last name + current year, e.g. Greg Graham -> Graham2026. Suffixes (Jr, III) are skipped.
   Passwords need 8+ characters, so a short last name gets the first name in front (Bo Li -> BoLi2026). */
export function namePassword(name) {
  const parts = String(name || "").trim().split(/\s+/).map(w => w.replace(/[^A-Za-z]/g, "")).filter(Boolean).filter((w, i, a) => !(i > 0 && /^(jr|sr|ii|iii|iv|v)$/i.test(w)));
  if (!parts.length) return "";
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1), y = new Date().getFullYear();
  let p = cap(parts[parts.length - 1]) + y;
  if (p.length < 8 && parts.length > 1) p = cap(parts[0]) + p;
  while (p.length < 8) p += "!";
  return p;
}
export const tempPassword = name => namePassword(name) || "Seat-" + randomBytes(3).toString("hex") + "-" + randomBytes(2).toString("hex");

export async function fulfillAgency(session, origin) {
  if (!session || session.payment_status !== "paid") return { ok: false };
  const md = session.metadata || {};
  if (md.type !== "agency_new" && md.type !== "seats") return { ok: false, skip: true };
  const mark = "fulfilled/" + session.id, ag = agenciesStore();
  const done = await ag.get(mark, { type: "json" }).catch(() => null);
  if (done) return { ok: true, already: true, ...done };
  const qty = Math.min(500, Math.max(1, parseInt(md.qty, 10) || 1)), paid = { at: Date.now(), qty, cents: session.amount_total || 0, session: session.id };

  if (md.type === "seats") {
    const org = await ag.get("org/" + str(md.org, 80), { type: "json" }).catch(() => null);
    if (!org) return { ok: false };
    org.seats = (org.seats || 0) + qty; org.purchases = [paid, ...(org.purchases || [])].slice(0, 200);
    await ag.setJSON("org/" + org.id, org);
    const res = { type: "seats", org: org.id, name: org.name, added: qty, seats: org.seats };
    await ag.setJSON(mark, res);
    return { ok: true, ...res };
  }

  // New agency: create the agency, then its owner's manager login with a temporary password.
  const p = await pendingStore().get(str(md.pending, 80), { type: "json" }).catch(() => null);
  if (!p) return { ok: false };
  if (p.solo) {
    // One agent buying their own seat: a one-seat private space and an invite link straight into the 6-day course.
    const id = slug(p.ownerName) + "-solo-" + randomBytes(3).toString("hex"), token = randomBytes(12).toString("base64url");
    const [first, ...rest] = String(p.ownerName).split(" "), last = rest.join(" ") || "";
    const org = { id, name: p.agencyName, ownerId: "", solo: true, seats: 1, seatsUsed: 1, createdAt: new Date().toISOString(), purchases: [paid], ...(p.test ? { test: true } : {}), contact: { name: p.ownerName, email: p.email, phone: p.phone } };
    await ag.setJSON("org/" + id, org);
    await getStore({ name: "invites", consistency: "strong" }).setJSON(token, { token, first, last, phone: p.phone, email: p.email, managerId: "", course: "6day", org: id, invitedBy: "self-purchase", createdAt: new Date().toISOString(), acceptedAt: "", uid: "" });
    const link = origin + "/?invite=" + encodeURIComponent(token);
    const notified = await notify(agentInviteMsg({ first, last, phone: p.phone, email: p.email, link, solo: true }));
    const res = { type: "solo", org: id, name: org.name, first, link, email: p.email, notified: !!notified.sent };
    await ag.setJSON(mark, res);
    await pendingStore().setJSON(str(md.pending, 80), { ...p, fulfilled: true, org: id });
    return { ok: true, ...res };
  }
  const mgrs = managersStore(), { blobs } = await mgrs.list();
  const all = (await Promise.all(blobs.map(b => mgrs.get(b.key, { type: "json" }).catch(() => null)))).filter(Boolean);
  const clash = all.find(m => String(m.email || "").toLowerCase() === p.email);
  if (clash && clash.org) {
    // Already an agency owner or manager: add the seats to their agency instead of making a second one.
    const org = await ag.get("org/" + clash.org, { type: "json" }).catch(() => null);
    if (org) {
      org.seats = (org.seats || 0) + qty; org.purchases = [paid, ...(org.purchases || [])].slice(0, 200);
      await ag.setJSON("org/" + org.id, org);
      const res = { type: "seats", org: org.id, name: org.name, added: qty, seats: org.seats, email: p.email };
      await ag.setJSON(mark, res);
      return { ok: true, ...res };
    }
  }
  const id = slug(p.agencyName) + "-" + randomBytes(3).toString("hex"), temp = tempPassword(p.ownerName);
  const ownerId = slug(p.ownerName) + "-" + randomBytes(3).toString("hex");
  const org = { id, name: p.agencyName, ownerId, seats: qty, seatsUsed: 0, createdAt: new Date().toISOString(), purchases: [paid], ...(p.test ? { test: true } : {}), contact: { name: p.ownerName, email: p.email, phone: p.phone } };
  const owner = { id: ownerId, name: p.ownerName, position: "AO (Agency Owner)", phone: p.phone, email: clash ? "" : p.email, photo: "", admin: true, reportsTo: "", org: id,
    pwHash: hashPw(temp), mustChange: true, createdAt: new Date().toISOString(), confirmedAt: "", v: 0 };
  await ag.setJSON("org/" + id, org);
  await mgrs.setJSON(ownerId, owner);
  const [first, ...rest] = String(p.ownerName).split(" ");
  const notified = await notify(managerWelcomeMsg({ first, last: rest.join(" "), phone: p.phone, email: p.email, link: origin + "/#manager", temp, reset: false, owner: { agency: p.agencyName, seats: qty } }));
  const res = { type: "agency_new", org: id, name: org.name, seats: qty, email: p.email, emailTaken: !!clash, notified: !!notified.sent };
  await ag.setJSON(mark, res);
  // The return page shows the temporary password once, as a backup to the text and email.
  await pendingStore().setJSON(str(md.pending, 80), { ...p, fulfilled: true, temp, shown: false, org: id });
  return { ok: true, ...res };
}
