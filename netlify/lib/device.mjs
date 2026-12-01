/* Devices per invite: an agent's training works on at most MAX_DEVICES devices (phone + computer).
   The first device that opens the invite link is set up on the spot. Every other device needs a 6-digit code that is
   texted and emailed to the agent's own phone and email, so a shared link alone gets nobody in.
   inv.devices = { <deviceId>: { keyHash, label, addedAt, lastSeen } }   inv.devCode = { device, hash, exp, tries, sentAt } */
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

export const MAX_DEVICES = 2;
const CODE_TTL = 10 * 60 * 1000, CODE_TRIES = 5, RESEND_GAP = 60 * 1000;
const DEV = /^dv-[A-Za-z0-9_-]{8,64}$/;
const h = s => createHash("sha256").update(String(s)).digest("hex");
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const clean = (s, n) => String(s == null ? "" : s).replace(/[<>]/g, "").slice(0, n);

export const validDevice = d => DEV.test(String(d || ""));
export const deviceList = inv => Object.entries(inv.devices || {}).map(([id, d]) => ({ id, label: d.label || "Device", addedAt: d.addedAt || "", lastSeen: d.lastSeen || "" }))
  .sort((a, b) => String(a.addedAt).localeCompare(String(b.addedAt)));

// Is this device set up on this invite, with the right key?
export function deviceOk(inv, device, key) {
  const d = inv && inv.devices && validDevice(device) && inv.devices[device];
  return !!(d && key && same(d.keyHash, h(inv.token + ":" + key)));
}

function register(inv, device, label) {
  const key = randomBytes(18).toString("base64url"), now = new Date().toISOString();
  inv.devices = inv.devices || {};
  inv.devices[device] = { keyHash: h(inv.token + ":" + key), label: clean(label, 60) || "Device", addedAt: now, lastSeen: now };
  delete inv.devCode;
  return key;
}

const hint = inv => ({
  phone: inv.phone ? String(inv.phone).replace(/\D/g, "").slice(-4) : "",
  email: inv.email ? String(inv.email).replace(/^(.).*(@.*)$/, "$1•••$2") : ""
});

/* check: { ok, key? } when this device may use the course, otherwise { need: "code" | "limit", devices, max, contact } */
const mine = (inv, device) => deviceList(inv).map(({ id, label, addedAt, lastSeen }) => ({ label, addedAt, lastSeen, current: id === device }));
export function check(inv, device, key, label) {
  if (!validDevice(device)) return { error: "bad_device" };
  if (deviceOk(inv, device, key)) {
    const d = inv.devices[device]; d.lastSeen = new Date().toISOString(); if (label && d.label === "Device") d.label = clean(label, 60);
    return { ok: true, changed: true, devices: mine(inv, device), max: MAX_DEVICES };
  }
  const list = deviceList(inv);
  if (!list.length) { const k = register(inv, device, label); return { ok: true, key: k, first: true, changed: true, devices: mine(inv, device), max: MAX_DEVICES }; }
  const base = { devices: list.map(({ label, addedAt, lastSeen }) => ({ label, addedAt, lastSeen })), max: MAX_DEVICES, contact: hint(inv) };
  if (list.length >= MAX_DEVICES) return { need: "limit", ...base };
  return { need: "code", ...base, canSend: !!(inv.phone || inv.email) };
}

/* code: makes a new 6-digit code for this device. Returns { code } for the caller to send, or { error } */
export function newCode(inv, device) {
  if (!validDevice(device)) return { error: "bad_device" };
  if (deviceList(inv).length >= MAX_DEVICES) return { error: "limit" };
  if (!inv.phone && !inv.email) return { error: "no_contact" };
  const prev = inv.devCode;
  if (prev && prev.device === device && Date.now() - (prev.sentAt || 0) < RESEND_GAP) return { error: "too_soon" };
  const code = String(randomInt(0, 1000000)).padStart(6, "0");
  inv.devCode = { device, hash: h(inv.token + ":" + device + ":" + code), exp: Date.now() + CODE_TTL, tries: 0, sentAt: Date.now() };
  return { code, contact: hint(inv) };
}

/* verify: { ok, key } when the code is right, otherwise { error: "wrong" | "expired" | "limit" } */
export function verify(inv, device, code, label) {
  const c = inv.devCode;
  if (!validDevice(device) || !c || c.device !== device) return { error: "expired" };
  if (Date.now() > c.exp || c.tries >= CODE_TRIES) { delete inv.devCode; return { error: "expired" }; }
  if (deviceList(inv).length >= MAX_DEVICES) return { error: "limit" };
  if (!same(c.hash, h(inv.token + ":" + device + ":" + String(code || "").replace(/\D/g, "")))) { c.tries += 1; return { error: "wrong", left: CODE_TRIES - c.tries }; }
  return { ok: true, key: register(inv, device, label) };
}

// What a manager sees: device labels and dates, never the keys or codes.
export const publicInvite = inv => { const { devices, devCode, ...rest } = inv; return { ...rest, devices: deviceList(inv).map(({ label, addedAt, lastSeen }) => ({ label, addedAt, lastSeen })) }; };
