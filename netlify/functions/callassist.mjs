/* Call Assist license server (the Chrome extension's $49/month subscription).
   Separate from SaleLabs: its own Stripe keys, its own key list, its own email workflow.

   Netlify environment variables:
     CA_STRIPE_SECRET_KEY      Stripe secret or restricted key for the account that sells Call Assist
                               (needs Checkout Sessions: Read, Subscriptions: Read, Customers: Read)
     CA_STRIPE_WEBHOOK_SECRET  signing secret of the Call Assist webhook (whsec_...)
     CA_PAYMENT_LINK_ID        optional but recommended: the Payment Link's id (plink_...), so only Call Assist
                               purchases make keys if this Stripe account sells other things too
     CA_NOTIFY_WEBHOOK_URL     GoHighLevel Inbound Webhook that emails the key
     CA_INSTALL_URL            optional, default https://elevatedsystems.site/call-assist-install
     CA_MANAGE_URL             optional: Stripe customer portal link, included in the email

   Routes:
     POST /api/ca/verifyLicense   the extension: { key, device, version, action? } -> { valid, reason? }
     GET  /api/ca/session?session_id=cs_...   the install page: shows the buyer their key after checkout
     POST /api/ca/webhook         Stripe: checkout.session.completed, customer.subscription.updated/deleted
     GET  /api/ca/licenses        owner only: every key
     POST /api/ca/licenses        owner only: { key, status?: "active"|"inactive", clearDevices?: true, note? } */
import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual, randomInt } from "node:crypto";
import { authManager } from "../lib/auth.mjs";

const STRIPE = process.env.CA_STRIPE_API_BASE || "https://api.stripe.com/v1";
const DAY = 864e5, MAX_DEVICES = 2, IDLE_FREE = 60 * DAY, RESYNC = DAY;
const INSTALL = () => process.env.CA_INSTALL_URL || "https://elevatedsystems.site/call-assist-install";
const store = () => getStore({ name: "ca-licenses", consistency: "strong" });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" };
const out = (obj, status = 200, cors = true) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...(cors ? CORS : {}) } });
const isOwner = me => !!me && (me.id === "_master" || me.id === (process.env.OWNER_MANAGER_ID || "brandon-carter"));
const str = (v, n = 200) => String(v == null ? "" : v).slice(0, n);
const normKey = k => str(k, 40).trim().toUpperCase();

async function stripe(path) {
  const r = await fetch(STRIPE + path, { headers: { authorization: "Bearer " + process.env.CA_STRIPE_SECRET_KEY } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((j.error && j.error.message) || "stripe " + r.status); e.status = r.status; throw e; }
  return j;
}
function verifySig(payload, header, secret) {
  const parts = Object.fromEntries(String(header || "").split(",").map(p => p.split("=")).filter(p => p.length === 2).map(([k, v]) => [k.trim(), v.trim()]));
  const sigs = String(header || "").split(",").filter(p => p.trim().startsWith("v1=")).map(p => p.trim().slice(3));
  if (!parts.t || !sigs.length || Math.abs(Date.now() / 1000 - Number(parts.t)) > 600) return false;
  const want = createHmac("sha256", secret).update(parts.t + "." + payload).digest("hex");
  return sigs.some(s => s.length === want.length && timingSafeEqual(Buffer.from(s), Buffer.from(want)));
}

// CA-XXXX-XXXX-XXXX, without look-alike characters (no 0/O, 1/I/L).
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newKey = () => "CA-" + [0, 1, 2].map(() => Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join("")).join("-");
const activeStatus = s => s === "active" || s === "trialing";

// Is this checkout a Call Assist purchase (and not something else sold from the same Stripe account)?
function isCallAssist(s) {
  const want = process.env.CA_PAYMENT_LINK_ID || "";
  if (want) return s.payment_link === want;
  return s.mode === "subscription" && !(s.metadata && s.metadata.type);
}
const paid = s => s.status === "complete" && (s.payment_status === "paid" || s.payment_status === "no_payment_required");

async function notify(lic) {
  const url = process.env.CA_NOTIFY_WEBHOOK_URL || "";
  if (!/^https:\/\//.test(url)) return false;
  const first = String(lic.name || "").trim().split(/\s+/)[0] || "there";
  const install = INSTALL(), manage = process.env.CA_MANAGE_URL || "";
  const payload = {
    event: "call_assist_purchase", first_name: first, full_name: lic.name || "", email: lic.email, phone: lic.phone || "",
    license_key: lic.key, install_url: install, manage_url: manage,
    email_subject: "Your Call Assist license key",
    sms_text: `Hi ${first}, thanks for getting Call Assist! Your license key: ${lic.key}\nInstall it here: ${install}`
  };
  try { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }); return r.ok; } catch (e) { return false; }
}

// Makes the key for a paid checkout exactly once, whether the install page or the webhook gets there first.
async function fulfill(session) {
  const st = store(), sid = session.id;
  const have = await st.get("sess/" + sid, { type: "json" }).catch(() => null);
  if (have && have.key) return st.get("key/" + have.key, { type: "json" });
  const key = newKey();
  const claim = await st.setJSON("sess/" + sid, { key }, { onlyIfNew: true });
  if (claim && claim.modified === false) {
    const other = await st.get("sess/" + sid, { type: "json" });
    return st.get("key/" + other.key, { type: "json" });
  }
  const c = session.customer_details || {};
  const sub = typeof session.subscription === "string" ? session.subscription : (session.subscription && session.subscription.id) || "";
  const lic = { key, email: str(c.email || session.customer_email, 120).toLowerCase(), name: str(c.name, 120), phone: str(c.phone, 30),
    status: "active", sub, customer: typeof session.customer === "string" ? session.customer : "", session: sid,
    devices: {}, createdAt: new Date().toISOString(), lastSync: Date.now(), note: "" };
  await st.setJSON("key/" + key, lic);
  if (sub) await st.setJSON("sub/" + sub, { key });
  lic.notified = await notify(lic);
  await st.setJSON("key/" + key, lic);
  return lic;
}

async function syncSub(lic) {
  if (!lic.sub || !process.env.CA_STRIPE_SECRET_KEY) return lic;
  try {
    const s = await stripe("/subscriptions/" + encodeURIComponent(lic.sub));
    lic.status = activeStatus(s.status) ? "active" : "inactive"; lic.stripeStatus = s.status;
  } catch (e) { if (e.status === 404) { lic.status = "inactive"; lic.stripeStatus = "missing"; } else return lic; }
  lic.lastSync = Date.now();
  await store().setJSON("key/" + lic.key, lic);
  return lic;
}

async function verify(b) {
  const key = normKey(b.key), device = str(b.device, 80);
  if (!/^CA-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key) || !device) return { valid: false, reason: "invalid" };
  const st = store();
  let lic = await st.get("key/" + key, { type: "json" }).catch(() => null);
  if (!lic) return { valid: false, reason: "invalid" };
  if (b.action === "release") { delete lic.devices[device]; await st.setJSON("key/" + key, lic); return { valid: false, reason: "released" }; }
  // Manual "inactive" set by the owner always wins; otherwise re-check Stripe about once a day in case a webhook was missed.
  if (!lic.manualOff && Date.now() - (lic.lastSync || 0) > RESYNC) lic = await syncSub(lic);
  if (lic.manualOff || lic.status !== "active") return { valid: false, reason: "inactive" };
  const now = Date.now();
  for (const [d, seen] of Object.entries(lic.devices || {})) if (now - seen > IDLE_FREE) delete lic.devices[d];
  if (!lic.devices[device] && Object.keys(lic.devices).length >= MAX_DEVICES) { await st.setJSON("key/" + key, lic); return { valid: false, reason: "device-limit" }; }
  lic.devices[device] = now; lic.lastSeen = new Date().toISOString(); if (b.version) lic.version = str(b.version, 20);
  await st.setJSON("key/" + key, lic);
  return { valid: true };
}

export default async (req) => {
  const url = new URL(req.url), path = url.pathname.replace(/\/+$/, "");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

  if (path === "/api/ca/verifyLicense" && req.method === "POST") {
    let b = {}; try { b = await req.json(); } catch (e) { return out({ valid: false, reason: "invalid" }, 400); }
    try { return out(await verify(b)); } catch (e) { return out({ error: "server" }, 503); }
  }

  if (path === "/api/ca/session" && req.method === "GET") {
    const sid = str(url.searchParams.get("session_id"), 200);
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sid)) return out({ error: "bad_session" }, 400);
    if (!process.env.CA_STRIPE_SECRET_KEY) return out({ error: "not_set_up" }, 503);
    let s; try { s = await stripe("/checkout/sessions/" + encodeURIComponent(sid)); } catch (e) { return out({ error: "not_found" }, 404); }
    if (!isCallAssist(s)) return out({ error: "not_found" }, 404);
    if (!paid(s)) return out({ error: "not_paid" }, 402);
    const lic = await fulfill(s);
    return out({ key: lic.key, email: lic.email, first: String(lic.name || "").split(/\s+/)[0] || "", emailed: !!lic.notified });
  }

  if (path === "/api/ca/webhook" && req.method === "POST") {
    const payload = await req.text(), secret = process.env.CA_STRIPE_WEBHOOK_SECRET || "";
    if (!secret || !verifySig(payload, req.headers.get("stripe-signature"), secret)) return out({ error: "bad_signature" }, 400, false);
    let ev; try { ev = JSON.parse(payload); } catch (e) { return out({ error: "bad_request" }, 400, false); }
    const obj = (ev.data && ev.data.object) || {};
    if ((ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") && isCallAssist(obj) && paid(obj)) await fulfill(obj);
    if (ev.type === "customer.subscription.updated" || ev.type === "customer.subscription.deleted") {
      const st = store(), ref = await st.get("sub/" + obj.id, { type: "json" }).catch(() => null);
      const lic = ref && await st.get("key/" + ref.key, { type: "json" }).catch(() => null);
      if (lic) {
        lic.status = ev.type === "customer.subscription.deleted" || !activeStatus(obj.status) ? "inactive" : "active";
        lic.stripeStatus = ev.type === "customer.subscription.deleted" ? "canceled" : obj.status; lic.lastSync = Date.now();
        await st.setJSON("key/" + lic.key, lic);
      }
    }
    return out({ received: true }, 200, false);
  }

  if (path === "/api/ca/licenses") {
    const me = await authManager(req);
    if (!isOwner(me)) return out({ error: "forbidden" }, 403, false);
    const st = store();
    if (req.method === "GET") {
      const { blobs } = await st.list({ prefix: "key/" });
      const rows = (await Promise.all(blobs.map(b => st.get(b.key, { type: "json" }).catch(() => null)))).filter(Boolean)
        .map(l => ({ key: l.key, email: l.email, name: l.name, status: l.manualOff ? "inactive" : l.status, manualOff: !!l.manualOff, stripeStatus: l.stripeStatus || "", devices: Object.keys(l.devices || {}).length, lastSeen: l.lastSeen || "", createdAt: l.createdAt, note: l.note || "" }))
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return out({ licenses: rows }, 200, false);
    }
    if (req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch (e) {}
      const lic = await st.get("key/" + normKey(b.key), { type: "json" }).catch(() => null);
      if (!lic) return out({ error: "not_found" }, 404, false);
      if (b.status === "inactive") lic.manualOff = true;
      if (b.status === "active") lic.manualOff = false;
      if (b.clearDevices) lic.devices = {};
      if (typeof b.note === "string") lic.note = str(b.note, 300);
      await st.setJSON("key/" + lic.key, lic);
      return out({ ok: true }, 200, false);
    }
  }
  return out({ error: "not_found" }, 404);
};

export const config = { path: ["/api/ca", "/api/ca/*"] };
