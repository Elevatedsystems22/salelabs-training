/* Managers, manager logins and agent invites.
   Public:
     GET  /api/invite?token=…            the invited agent's details + their manager's card
     POST /api/team/login                 {email, password} -> {token, manager}
   Signed in (Authorization: Bearer <token>):
     GET    /api/team                     managers and invites
     GET    /api/team/me                  your own record
     POST   /api/team/password            change your password {current, next}
     POST   /api/team/manager             add a manager, or edit yourself (admins can edit anyone)
     POST   /api/team/invite              create an invite {first, last, phone, email, managerId}
     DELETE /api/team/invite?token=…
     GET    /api/team/notifications       record of texts/emails sent (admins see all, others see their own)
     POST   /api/team/notify/test         sends a test text and email to yourself
   Admins only:
     POST   /api/team/password/reset      {id, temp} sets a temporary password; they pick their own at next sign-in
     DELETE /api/team/manager?id=…
   First sign-in for an admin with no password yet: their email + MANAGER_CODE, then they set a password.
   Agencies: every manager and invite belongs to one agency (org; "" is Brandon's own team). Managers only see and change their own agency,
   and agencies other than Brandon's use up one paid seat per agent invite. */
import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";
import { allowed, json } from "../lib/guard.mjs";
import { check as devCheck, newCode as devNewCode, verify as devVerify, publicInvite, MAX_DEVICES } from "../lib/device.mjs";
import { hashPw, checkPw, safeEq, makeToken, authManager, managersStore, publicMgr } from "../lib/auth.mjs";
import { notify, agentInviteMsg, managerWelcomeMsg, deviceCodeMsg } from "../lib/notify.mjs";
import { agenciesStore, orgOf, homeSeats, HOME, HOME_ALL_FREE } from "../lib/org.mjs";

const TOKEN = /^[A-Za-z0-9_-]{8,64}$/;
const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const PHOTO = /^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|\/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp))$/;

const SEEDS = [
  { id: "brandon-carter", name: "Brandon Carter", position: "RAD (Regional Agency Director)", phone: "251-725-4263", email: "blcarter@globe.life", photo: "/brandon-carter.jpg", admin: true },
  { id: "nathan-sedgeway", name: "Nathan Sedgeway", position: "GA (General Agent)", phone: "251-802-5045", email: "nathansedgeway@gmail.com", photo: "/nathan-sedgeway.jpg", admin: false, reportsTo: "brandon-carter" }
];

async function allJSON(store) {
  const { blobs } = await store.list();
  const rows = await Promise.all(blobs.map(b => store.get(b.key, { type: "json" }).catch(() => null)));
  return rows.filter(Boolean);
}
async function managersList(mgrs) {
  let rows = await allJSON(mgrs);
  if (!rows.length) {
    rows = SEEDS.map((m, i) => ({ ...m, createdAt: new Date(Date.now() + i).toISOString(), confirmedAt: "", v: 0 }));
    await Promise.all(rows.map(m => mgrs.setJSON(m.id, m)));
  }
  const nate = rows.find(r => r.id === "nathan-sedgeway");
  if (nate && nate.reportsTo === undefined && rows.some(r => r.id === "brandon-carter")) { nate.reportsTo = "brandon-carter"; await mgrs.setJSON(nate.id, nate); }
  if (!rows.some(r => r.admin)) { const b = rows.find(r => r.id === "brandon-carter"); if (b) { b.admin = true; await mgrs.setJSON(b.id, b); } }
  return rows.sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
}
const cardOf = m => m ? { name: m.name, position: m.position, phone: m.phone, email: m.email, photo: m.photo } : null;
const pwOk = p => typeof p === "string" && p.length >= 8 && p.length <= 200;


// True when GHL has the email and the phone on two different contacts (or the phone on a contact the email isn't on).
async function splitContacts(email, phone) {
  const tok = process.env.GHL_API_TOKEN || "";
  if (!tok) return false;
  const loc = process.env.GHL_LOCATION_ID || "sr0w9FzkTrYvXntTcDWG";
  const find = async (k, v) => {
    try {
      const r = await fetch(`https://services.leadconnectorhq.com/contacts/search/duplicate?locationId=${encodeURIComponent(loc)}&${k}=${encodeURIComponent(v)}`,
        { headers: { Authorization: "Bearer " + tok, Version: "2021-07-28", accept: "application/json" } });
      if (!r.ok) return "";
      const j = await r.json().catch(() => null);
      return (j && j.contact && j.contact.id) || "";
    } catch (e) { return ""; }
  };
  const [byEmail, byPhone] = await Promise.all([find("email", email), find("number", phone)]);
  return !!(byEmail && byPhone && byEmail !== byPhone);
}

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "");
  const mgrs = managersStore();
  const invites = getStore({ name: "invites", consistency: "strong" });
  const body = async () => { try { return await req.json(); } catch (e) { return null; } };
  const inviteUrl = (t, course) => url.origin + (course === "6day" ? "/" : "/full") + "?invite=" + encodeURIComponent(t);
  const managerUrl = url.origin + "/#manager";
  const nlog = getStore({ name: "notifylog", consistency: "strong" });
  let byId = "", myOrg = "";
  // Sends through GHL and keeps a record (never the message text, which can hold a temporary password).
  const logged = async (payload, ref) => {
    const res = await notify(payload);
    const at = new Date().toISOString();
    try { await nlog.setJSON(at.replace(/[:.]/g, "-") + "-" + randomBytes(3).toString("hex"), { at, event: payload.event, role: payload.role, name: payload.full_name || "", phone: payload.phone || "", email: payload.email || "", sent: !!res.sent, reason: res.reason || "", by: byId, org: myOrg, ...ref }); } catch (e) {}
    return res;
  };
  const sendInvite = async inv => {
    const m = inv.managerId ? await mgrs.get(inv.managerId, { type: "json" }).catch(() => null) : null;
    return logged(agentInviteMsg({ first: inv.first, last: inv.last, phone: inv.phone, email: inv.email, link: inviteUrl(inv.token, inv.course), manager: m, free: !!inv.free }), { token: inv.token });
  };
  const sendManager = (m, temp, reset) => { const [first, ...rest] = String(m.name || "").split(" "); return logged(managerWelcomeMsg({ first, last: rest.join(" "), phone: m.phone, email: m.email, link: managerUrl, temp, reset }), { managerId: m.id }); };

  if (path === "/api/invite" && req.method === "GET") {
    const token = url.searchParams.get("token") || "";
    if (!TOKEN.test(token)) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(token, { type: "json" });
    if (!inv) return json({ error: "not_found" }, 404);
    const all = await managersList(mgrs), byId = Object.fromEntries(all.map(m => [m.id, m]));
    const upline = [], seen = new Set();
    for (let cur = byId[inv.managerId]; cur && !seen.has(cur.id) && upline.length < 8; cur = byId[cur.reportsTo]) { seen.add(cur.id); upline.push(cardOf(cur)); }
    return json({ invite: { token: inv.token, first: inv.first, last: inv.last, phone: inv.phone, email: inv.email }, manager: upline[0] || null, upline });
  }
  // Devices: the training works on up to MAX_DEVICES devices per invite (see lib/device.mjs).
  if (path.startsWith("/api/invite/device") && req.method === "POST") {
    if (!allowed(req)) return json({ error: "forbidden" }, 403);
    const b = await body(); const token = String((b && b.token) || "");
    if (!TOKEN.test(token)) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(token, { type: "json" });
    if (!inv) return json({ error: "not_found" }, 404);
    if (path === "/api/invite/device") {
      const r = devCheck(inv, b.device, b.key, b.label);
      if (r.changed) await invites.setJSON(token, inv);
      const { changed, ...out } = r; return json(out, r.error ? 400 : 200);
    }
    if (path === "/api/invite/device/code") {
      const r = devNewCode(inv, b.device);
      if (r.error) return json({ error: r.error, message: { limit: `Your training is already set up on ${MAX_DEVICES} devices. Ask your manager to reset your devices.`, no_contact: "There's no phone or email on your invite. Ask your manager to reset your devices instead.", too_soon: "We just sent a code. Wait a minute before asking for another.", bad_device: "Something went wrong. Reload the page and try again." }[r.error] }, r.error === "too_soon" ? 429 : 400);
      await invites.setJSON(token, inv);
      const sent = await logged(deviceCodeMsg({ first: inv.first, last: inv.last, phone: inv.phone, email: inv.email, code: r.code }), { token });
      return json({ sent: !!(sent && sent.sent), contact: r.contact });
    }
    if (path === "/api/invite/device/verify") {
      const r = devVerify(inv, b.device, b.code, b.label);
      await invites.setJSON(token, inv);
      if (r.error) return json({ error: r.error, message: { wrong: `That code isn't right.${r.left ? " " + r.left + " tries left." : ""}`, expired: "That code has expired. Send a new one.", limit: `Your training is already set up on ${MAX_DEVICES} devices. Ask your manager to reset your devices.` }[r.error] }, 400);
      return json({ ok: true, key: r.key });
    }
    return json({ error: "not_found" }, 404);
  }
  // An agent who opened the site without their link (a new browser, a typed address) asks for it again by email or phone.
  // The link only ever goes to the email and phone already on the invite, and the answer is the same whether or not we found one.
  if (path === "/api/invite/find" && req.method === "POST") {
    const b = await body(); const raw = String((b && b.contact) || "").trim().slice(0, 120);
    const email = /@/.test(raw) ? raw.toLowerCase() : "", digits = email ? "" : raw.replace(/\D/g, "").slice(-10);
    if (!email && digits.length !== 10) return json({ error: "bad_request", message: "Enter the email or 10-digit phone number your manager used for your invite." }, 400);
    const done = json({ ok: true, message: "If that matches an agent in the training, we just texted and emailed the personal link. Open it in Google Chrome." });
    const rows = (await allJSON(invites)).filter(i => i && i.token && (email ? String(i.email || "").toLowerCase() === email : String(i.phone || "").replace(/\D/g, "").slice(-10) === digits));
    const inv = rows.sort((x, y) => String(y.createdAt || "").localeCompare(String(x.createdAt || "")))[0];
    if (!inv) return done;
    if (Date.now() - (Date.parse(inv.selfSentAt || 0) || 0) < 5 * 60 * 1000) return done;
    inv.selfSentAt = new Date().toISOString(); await invites.setJSON(inv.token, inv);
    await sendInvite(inv);
    return done;
  }
  // An agent sends their own invite link to their phone and email, to open the course on another device.
  if (path === "/api/invite/send" && req.method === "POST") {
    const b = await body(); const token = String((b && b.token) || "");
    if (!TOKEN.test(token)) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(token, { type: "json" });
    if (!inv) return json({ error: "not_found" }, 404);
    if (!inv.phone && !inv.email) return json({ error: "no_contact", message: "There's no phone or email on your invite. Ask your manager to add one." }, 400);
    const last = Date.parse(inv.selfSentAt || 0) || 0;
    if (Date.now() - last < 5 * 60 * 1000) return json({ error: "too_soon", message: "We just sent it. Give it a minute, then check your texts and email." }, 429);
    inv.selfSentAt = new Date().toISOString(); await invites.setJSON(token, inv);
    const res = await sendInvite(inv);
    return json({ sent: !!(res && res.sent), phone: inv.phone ? "…" + String(inv.phone).replace(/\D/g, "").slice(-4) : "", email: inv.email ? String(inv.email).replace(/^(.).*(@.*)$/, "$1•••$2") : "" });
  }
  if (!path.startsWith("/api/team")) return json({ error: "not_found" }, 404);
  if (!process.env.MANAGER_CODE && !process.env.SESSION_SECRET) return json({ error: "missing_code", message: "MANAGER_CODE is not set in Netlify." }, 500);

  /* Forgot password: a 6-digit code by text and email to the manager's own phone/email on file, then they pick a new password.
     POST /api/team/reset/start  {email}                -> always {ok:true} (never says whether the email exists)
     POST /api/team/reset/finish {email, code, next}    -> {token, manager} */
  if (path === "/api/team/reset/start" && req.method === "POST") {
    if (!allowed(req)) return json({ error: "forbidden" }, 403);
    const b = await body(); const email = str(b && b.email, 120).toLowerCase();
    const rec = email ? (await managersList(mgrs)).find(r => String(r.email || "").toLowerCase() === email) : null;
    if (rec && (rec.phone || rec.email)) {
      const rs = getStore({ name: "pwreset", consistency: "strong" });
      const prev = await rs.get(rec.id, { type: "json" }).catch(() => null);
      if (!prev || Date.now() - (prev.sentAt || 0) > 60e3) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        await rs.setJSON(rec.id, { hash: hashPw(code), exp: Date.now() + 15 * 60e3, tries: 0, sentAt: Date.now() });
        const [first, ...rest] = String(rec.name || "").split(" ");
        const msg = `Your SaleLabs manager reset code is ${code}. It expires in 15 minutes. If you didn't ask for this, ignore it.`;
        const base = { event: "manager_reset_code", role: "manager", code, first_name: first, last_name: rest.join(" "), full_name: rec.name,
          sms_text: "SaleLabs: " + msg, email_subject: `Your SaleLabs reset code: ${code}`, email_body: `Hi ${first},\n\n${msg}`,
          email_parts: { preheader: "Your reset code", lead: [`Hi ${first},`, msg] } };
        // GHL won't put one phone on two contacts. If the manager's email and phone live on different contacts,
        // send once to each (email-only, then phone-only) so both the text and the email go out.
        const split = rec.email && rec.phone && await splitContacts(rec.email, rec.phone);
        if (split) {
          await logged({ ...base, email: rec.email, phone: "" }, { id: rec.id }).catch(() => null);
          await logged({ ...base, email: "", phone: rec.phone }, { id: rec.id }).catch(() => null);
        } else {
          await logged({ ...base, phone: rec.phone, email: rec.email }, { id: rec.id }).catch(() => null);
        }
      }
    }
    return json({ ok: true });
  }
  if (path === "/api/team/reset/finish" && req.method === "POST") {
    if (!allowed(req)) return json({ error: "forbidden" }, 403);
    const b = await body(); if (!b) return json({ error: "bad_request" }, 400);
    const email = str(b.email, 120).toLowerCase(), code = str(b.code, 12).replace(/\D/g, "");
    if (!pwOk(b.next)) return json({ error: "weak", message: "Use at least 8 characters." }, 400);
    const bad = json({ error: "bad_code", message: "That code isn't right or has expired. Ask for a new one." }, 400);
    const rec = (await managersList(mgrs)).find(r => String(r.email || "").toLowerCase() === email);
    if (!rec || code.length !== 6) return bad;
    const rs = getStore({ name: "pwreset", consistency: "strong" });
    const r = await rs.get(rec.id, { type: "json" }).catch(() => null);
    if (!r || r.exp < Date.now() || (r.tries || 0) >= 5) return bad;
    if (!checkPw(code, r.hash)) { await rs.setJSON(rec.id, { ...r, tries: (r.tries || 0) + 1 }); return bad; }
    await rs.delete(rec.id).catch(() => {});
    const next = { ...rec, pwHash: hashPw(b.next), mustChange: false, fails: 0, lockUntil: "", v: (rec.v || 0) + 1, lastLogin: new Date().toISOString() };
    await mgrs.setJSON(rec.id, next);
    return json({ token: makeToken(next.id, next.v), manager: publicMgr(next) });
  }

  if (path === "/api/team/login" && req.method === "POST") {
    const b = await body(); if (!b) return json({ error: "bad_request" }, 400);
    const email = str(b.email, 120).toLowerCase(), pw = String(b.password || "");
    const rows = await managersList(mgrs);
    const rec = rows.find(r => String(r.email || "").toLowerCase() === email);
    const fail = json({ error: "bad_login", message: "That email and password don't match." }, 401);
    if (!rec || !pw) return fail;
    if (rec.lockUntil && Date.parse(rec.lockUntil) > Date.now()) return json({ error: "locked", message: "Too many tries. Wait 10 minutes and try again." }, 429);
    let ok = false, bootstrap = false;
    if (rec.pwHash) ok = checkPw(pw, rec.pwHash);
    else if (rec.admin && process.env.MANAGER_CODE && safeEq(pw, process.env.MANAGER_CODE)) { ok = true; bootstrap = true; }
    if (!ok) {
      const fails = (rec.fails || 0) + 1;
      await mgrs.setJSON(rec.id, { ...rec, fails: fails >= 5 ? 0 : fails, lockUntil: fails >= 5 ? new Date(Date.now() + 10 * 60000).toISOString() : "" });
      return rec.pwHash || rec.admin ? fail : json({ error: "no_password", message: "You don't have a password yet. Ask your admin to set one up for you." }, 401);
    }
    const next = { ...rec, fails: 0, lockUntil: "", mustChange: bootstrap ? true : !!rec.mustChange, lastLogin: new Date().toISOString() };
    await mgrs.setJSON(rec.id, next);
    return json({ token: makeToken(rec.id, rec.v || 0), manager: publicMgr(next) });
  }

  const me = await authManager(req);
  if (!me) return json({ error: "signed_out", message: "Your sign-in expired. Sign in again." }, 401);
  const isAdmin = !!me.admin, org = orgOf(me), sameOrg = r => !!r && (r.org || "") === org;
  byId = me.id; myOrg = org;
  const agencies = agenciesStore(), agency = org ? await agencies.get("org/" + org, { type: "json" }).catch(() => null) : null;

  if (path === "/api/team/notifications" && req.method === "GET") {
    const { blobs } = await nlog.list();
    const keys = blobs.map(b => b.key).sort().reverse().slice(0, 300);
    let rows = (await Promise.all(keys.map(k => nlog.get(k, { type: "json" }).catch(() => null)))).filter(Boolean);
    rows = rows.filter(r => (r.org || "") === org);
    if (!isAdmin) rows = rows.filter(r => r.by === me.id || r.managerId === me.id);
    return json({ connected: /^https:\/\//.test(process.env.NOTIFY_WEBHOOK_URL || "") || !!(process.env.NOTIFY_ALLOW_HTTP && /^http:\/\/localhost/.test(process.env.NOTIFY_WEBHOOK_URL || "")), admin: isAdmin, log: rows.slice(0, 150) });
  }
  if (path === "/api/team/notify/test" && req.method === "POST") {
    if (me.id === "_master") return json({ error: "bad_request" }, 400);
    const [first, ...rest] = String(me.name || "").split(" ");
    const msg = "This is a test from SaleLabs - Virtual Training Academy. If you got this, automatic texts and emails are working.";
    const notified = await logged({ event: "test", role: "manager", first_name: first, last_name: rest.join(" "), full_name: me.name, phone: me.phone, email: me.email, link: managerUrl,
      sms_text: `Hi ${first}! ${msg}`, email_subject: "Test: SaleLabs - Virtual Training Academy notifications", email_body: `Hi ${first},\n\n${msg}\n\nManager sign-in: ${managerUrl}`, email_parts: { preheader: "Your texts and emails are working.", lead: [`Hi ${first},`, msg] } }, { managerId: me.id });
    return json({ notified });
  }

  if (path === "/api/team" && req.method === "GET") {
    const home = org ? null : await homeSeats();
    const [m, i] = await Promise.all([managersList(mgrs), allJSON(invites)]);
    return json({ me: me.id === "_master" ? null : publicMgr(me), managers: m.filter(sameOrg).map(publicMgr), invites: i.filter(sameOrg).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).map(publicInvite), maxDevices: MAX_DEVICES,
      agency: agency ? { id: agency.id, name: agency.name, seats: agency.seats || 0, seatsUsed: agency.seatsUsed || 0, ownerId: agency.ownerId }
        : home ? { id: HOME, name: home.name, home: true, seats: home.seats || 0, seatsUsed: home.seatsUsed || 0, freeSeats: home.freeSeats || 0, allFree: HOME_ALL_FREE } : null });
  }
  if (path === "/api/team/me" && req.method === "GET") return json({ me: publicMgr(me) });

  if (path === "/api/team/password" && req.method === "POST") {
    if (me.id === "_master") return json({ error: "bad_request" }, 400);
    const b = await body(); if (!b) return json({ error: "bad_request" }, 400);
    if (!pwOk(b.next)) return json({ error: "weak", message: "Use at least 8 characters." }, 400);
    if (!me.mustChange && !(me.pwHash && checkPw(String(b.current || ""), me.pwHash))) return json({ error: "bad_current", message: "Your current password isn't right." }, 400);
    const rec = { ...me, pwHash: hashPw(b.next), mustChange: false, v: (me.v || 0) + 1 };
    await mgrs.setJSON(me.id, rec);
    return json({ token: makeToken(rec.id, rec.v), manager: publicMgr(rec) });
  }

  if (path === "/api/team/password/reset" && req.method === "POST") {
    if (!isAdmin) return json({ error: "forbidden", message: "Only an admin can set passwords." }, 403);
    const b = await body(); if (!b) return json({ error: "bad_request" }, 400);
    if (!pwOk(b.temp)) return json({ error: "weak", message: "Use at least 8 characters." }, 400);
    const rec = await mgrs.get(str(b.id, 64), { type: "json" });
    if (!rec || !sameOrg(rec)) return json({ error: "not_found" }, 404);
    const next = { ...rec, pwHash: hashPw(b.temp), mustChange: true, v: (rec.v || 0) + 1, fails: 0, lockUntil: "" };
    await mgrs.setJSON(rec.id, next);
    const notified = b.send === false ? { sent: false, reason: "skipped" } : await sendManager(next, b.temp, !!rec.pwHash);
    return json({ manager: publicMgr(next), notified });
  }

  if (path === "/api/team/manager" && req.method === "POST") {
    const b = await body(); if (!b) return json({ error: "bad_request" }, 400);
    const name = str(b.name, 80);
    if (!name) return json({ error: "bad_request", message: "Name is required." }, 400);
    const photo = str(b.photo, 400000);
    if (photo && !PHOTO.test(photo)) return json({ error: "bad_request", message: "That photo couldn't be saved." }, 400);
    let existing = TOKEN.test(String(b.id || "")) ? await mgrs.get(b.id, { type: "json" }) : null;
    if (existing && !sameOrg(existing)) return json({ error: "forbidden", message: "That manager isn't on your team." }, 403);
    if (existing && existing.id !== me.id && !isAdmin) return json({ error: "forbidden", message: "You can only edit your own card. Ask an admin to change someone else's." }, 403);
    const email = str(b.email, 120).toLowerCase();
    if (email) { const clash = (await allJSON(mgrs)).find(r => String(r.email || "").toLowerCase() === email && (!existing || r.id !== existing.id)); if (clash) return json({ error: "dup", message: "Another manager already uses that email." }, 400); }
    const id = existing ? existing.id : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + randomBytes(3).toString("hex");
    const prev = existing || {};
    const rec = { ...prev, id, name, position: str(b.position, 60), phone: str(b.phone, 30), email, photo: photo || prev.photo || "",
      admin: isAdmin && typeof b.admin === "boolean" && id !== me.id ? b.admin : !!prev.admin,
      reportsTo: b.reportsTo !== undefined ? (str(b.reportsTo, 64) === id ? "" : str(b.reportsTo, 64)) : (prev.reportsTo || ""), org: existing ? (prev.org || "") : org,
      createdAt: prev.createdAt || new Date().toISOString(), confirmedAt: b.confirm && id === me.id ? new Date().toISOString() : (prev.confirmedAt || ""), v: prev.v || 0 };
    let notified = null;
    if (!existing && isAdmin && pwOk(b.temp)) { rec.pwHash = hashPw(b.temp); rec.mustChange = true; }
    // In a paid agency every person uses a seat, managers included. A promoted agent already holds one.
    if (!existing && org && !TOKEN.test(String(b.fromInvite || ""))) {
      const fresh = await agencies.get("org/" + org, { type: "json" }).catch(() => null);
      if (!fresh) return json({ error: "no_agency" }, 400);
      if ((fresh.seatsUsed || 0) >= (fresh.seats || 0)) return json({ error: "no_seats", message: "You've used all your seats. Buy more to add this manager.", seats: fresh.seats || 0 }, 402);
      fresh.seatsUsed = (fresh.seatsUsed || 0) + 1; await agencies.setJSON("org/" + org, fresh); rec.seat = true;
    }
    await mgrs.setJSON(id, rec);
    if (!existing && rec.pwHash && b.send !== false) notified = await sendManager(rec, b.temp, false);
    // Promoting an agent: mark their trainee record so the board shows they're now a manager. Their training progress stays.
    if (!existing && TOKEN.test(String(b.fromInvite || ""))) {
      const inv = await invites.get(b.fromInvite, { type: "json" }).catch(() => null);
      if (inv && sameOrg(inv)) { inv.promotedTo = id; inv.promotedAt = new Date().toISOString(); await invites.setJSON(inv.token, inv); }
    }
    return json({ manager: publicMgr(rec), notified });
  }

  if (path === "/api/team/manager" && req.method === "DELETE") {
    if (!isAdmin) return json({ error: "forbidden", message: "Only an admin can remove managers." }, 403);
    const id = url.searchParams.get("id") || "";
    if (!TOKEN.test(id) || id === me.id) return json({ error: "bad_request", message: "You can't remove yourself." }, 400);
    const target = await mgrs.get(id, { type: "json" }).catch(() => null);
    if (!target || !sameOrg(target)) return json({ error: "not_found" }, 404);
    if (agency && agency.ownerId === id) return json({ error: "forbidden", message: "The agency owner can't be removed." }, 403);
    await mgrs.delete(id);
    // A manager who never signed in gives their seat back, like an invite nobody opened.
    let seatBack = false;
    if (org && target.seat && !target.lastLogin) { const fresh = await agencies.get("org/" + org, { type: "json" }).catch(() => null); if (fresh && fresh.seatsUsed > 0) { fresh.seatsUsed -= 1; await agencies.setJSON("org/" + org, fresh); seatBack = true; } }
    return json({ ok: true, seatBack });
  }

  if (path === "/api/team/invite" && req.method === "POST") {
    const b = await body(); if (!b) return json({ error: "bad_request" }, 400);
    const first = str(b.first, 40), last = str(b.last, 40);
    if (!first || !last) return json({ error: "bad_request", message: "First and last name are required." }, 400);
    let managerId = str(b.managerId, 64);
    if (managerId) { const mg = await mgrs.get(managerId, { type: "json" }).catch(() => null); if (!sameOrg(mg)) managerId = me.id === "_master" ? "" : me.id; }
    if (org) {
      // Each agent in a paid agency uses one seat.
      const fresh = await agencies.get("org/" + org, { type: "json" }).catch(() => null);
      if (!fresh) return json({ error: "no_agency" }, 400);
      if ((fresh.seatsUsed || 0) >= (fresh.seats || 0)) return json({ error: "no_seats", message: "You've used all your seats. Buy more to invite this agent.", seats: fresh.seats || 0 }, 402);
      fresh.seatsUsed = (fresh.seatsUsed || 0) + 1; await agencies.setJSON("org/" + org, fresh);
    }
    // Brandon's team: the first free seats are on the house, then each agent uses a paid seat.
    let free = false;
    if (!org) {
      const h = await homeSeats();
      if (!HOME_ALL_FREE && (h.seatsUsed || 0) >= (h.seats || 0)) return json({ error: "no_seats", message: "Your free invites are used up. Buy a seat to invite this agent.", seats: h.seats || 0 }, 402);
      free = HOME_ALL_FREE || (h.seatsUsed || 0) < (h.freeSeats || 0);
      h.seatsUsed = (h.seatsUsed || 0) + 1; await agencies.setJSON("org/" + HOME, h);
    }
    // A new hire whose GoHighLevel welcome email already carries ?invite=hm<contact id>: use that token so their emailed link works.
    const ghl = /^[A-Za-z0-9]{10,40}$/.test(String(b.ghlContactId || "")) ? "hm" + b.ghlContactId : "";
    if (ghl && await invites.get(ghl, { type: "json" }).catch(() => null)) return json({ error: "exists", message: "That new hire already has a login." }, 409);
    const token = ghl || randomBytes(12).toString("base64url");
    const rec = { token, first, last, ...(free ? { free: true } : {}), phone: str(b.phone, 30), email: str(b.email, 120), managerId, course: b.course === "6day" ? "6day" : "", org, invitedBy: me.id, createdAt: new Date().toISOString(), acceptedAt: "", uid: "" };
    await invites.setJSON(token, rec);
    const notified = b.send === false ? { sent: false, reason: "skipped" } : await sendInvite(rec);
    return json({ invite: rec, notified });
  }
  if (path === "/api/team/invite/devices/reset" && req.method === "POST") {
    const b = await body(); const t = b && String(b.token || "");
    if (!TOKEN.test(t)) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(t, { type: "json" });
    if (!inv || !sameOrg(inv)) return json({ error: "not_found" }, 404);
    inv.devices = {}; delete inv.devCode; inv.devicesResetAt = new Date().toISOString(); inv.devicesResetBy = me.id;
    await invites.setJSON(t, inv);
    return json({ ok: true });
  }
  /* Start an agent's training over: their saved progress, scores and call log on this link are cleared, older links
     aren't copied back in, and any device that opens the course afterwards drops what it had saved. */
  if (path === "/api/team/invite/progress/reset" && req.method === "POST") {
    const b = await body(); const t = b && String(b.token || "");
    if (!TOKEN.test(t)) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(t, { type: "json" });
    if (!inv || !sameOrg(inv)) return json({ error: "not_found" }, 404);
    const at = Date.now(), sync = getStore({ name: "course-sync", consistency: "strong" });
    await Promise.all(["vpa_qs1", "vpa_v2"].map(k => sync.setJSON(t + "/" + k, { state: null, updatedAt: at, resetAt: at, carryChecked: true, savedAt: new Date(at).toISOString() })));
    let cleared = 0;
    try { const tr = getStore({ name: "trainees", consistency: "strong" }), { blobs } = await tr.list();
      for (const x of blobs) { const o = await tr.get(x.key, { type: "json" }).catch(() => null); if (o && o.invite === t) { await tr.delete(x.key); cleared++; } } } catch (e) {}
    try { const cs = getStore({ name: "calls", consistency: "strong" }), { blobs } = await cs.list({ prefix: "agent/" });
      for (const x of blobs) { const o = await cs.get(x.key, { type: "json" }).catch(() => null); if (o && o.invite === t) await cs.delete(x.key); } } catch (e) {}
    inv.progressResetAt = new Date(at).toISOString(); inv.progressResetBy = me.id; delete inv.acceptedAt;
    await invites.setJSON(t, inv);
    return json({ ok: true, resetAt: at, cleared });
  }
  // Fix an agent's name on their invite. The course picks up the new name the next time it opens.
  if (path === "/api/team/invite/update" && req.method === "POST") {
    const b = await body(); const t = b && String(b.token || ""), first = str(b && b.first, 40), last = str(b && b.last, 40);
    if (!TOKEN.test(t) || !first) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(t, { type: "json" });
    if (!inv || !sameOrg(inv)) return json({ error: "not_found" }, 404);
    Object.assign(inv, { first, last, editedAt: new Date().toISOString(), editedBy: me.id });
    await invites.setJSON(t, inv);
    try { const tr = getStore({ name: "trainees", consistency: "strong" }), { blobs } = await tr.list();
      for (const x of blobs) { const o = await tr.get(x.key, { type: "json" }).catch(() => null); if (o && o.invite === t) await tr.setJSON(x.key, Object.assign(o, { name: (first + " " + last).trim() })); } } catch (e) {}
    return json({ ok: true, invite: inv });
  }
  if (path === "/api/team/invite/resend" && req.method === "POST") {
    const b = await body(); const t = b && String(b.token || "");
    if (!TOKEN.test(t)) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(t, { type: "json" });
    if (!inv || !sameOrg(inv)) return json({ error: "not_found" }, 404);
    return json({ notified: await sendInvite(inv) });
  }
  if (path === "/api/team/invite" && req.method === "DELETE") {
    const token = url.searchParams.get("token") || "";
    if (!TOKEN.test(token)) return json({ error: "bad_request" }, 400);
    const inv = await invites.get(token, { type: "json" }).catch(() => null);
    if (!inv || !sameOrg(inv)) return json({ error: "not_found" }, 404);
    await invites.delete(token);
    // An invite nobody opened gives its seat back.
    const seatOrg = org || (inv.grandfathered ? "" : HOME);
    let seatBack = false;
    if (seatOrg && !inv.acceptedAt && !inv.seatFrom) { const fresh = await agencies.get("org/" + seatOrg, { type: "json" }).catch(() => null); if (fresh && fresh.seatsUsed > 0) { fresh.seatsUsed -= 1; await agencies.setJSON("org/" + seatOrg, fresh); seatBack = true; } }
    return json({ ok: true, seatBack });
  }
  return json({ error: "method_not_allowed" }, 405);
};

export const config = { path: ["/api/team", "/api/team/*", "/api/invite", "/api/invite/*"] };
