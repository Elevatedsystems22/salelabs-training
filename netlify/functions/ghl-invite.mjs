/* GoHighLevel -> SaleLabs: give a new hire their SaleLabs login automatically.
     POST /api/ghl/invite
     Header: x-salelabs-key: <GHL_INVITE_KEY>   (set GHL_INVITE_KEY in Netlify; paste the same value in the GHL workflow)
     Body:   {first, last, email, phone, managerId?}
     ->      200 {link, token, reused}
             402 {error: "no_seats"} when Brandon's team has no seats left
   The invite is a 6-Day Quick Start invite on Brandon's own team. It counts against his seats exactly like an invite
   from the manager view, but SaleLabs sends no text or email: GHL puts the link in its own welcome email.
   Calling twice for the same email or phone returns the same invite, so a re-run never uses a second seat. */
import { getStore } from "@netlify/blobs";
import { randomBytes } from "node:crypto";
import { json } from "../lib/guard.mjs";
import { safeEq, managersStore } from "../lib/auth.mjs";
import { agenciesStore, homeSeats, HOME } from "../lib/org.mjs";

const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const digits10 = v => String(v || "").replace(/\D/g, "").slice(-10);

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const key = process.env.GHL_INVITE_KEY || "";
  if (key.length < 24) return json({ error: "not_set", message: "GHL_INVITE_KEY is not set in Netlify (use at least 24 characters)." }, 500);
  if (!safeEq(req.headers.get("x-salelabs-key") || "", key)) return json({ error: "forbidden" }, 403);

  let b; try { b = await req.json(); } catch (e) { b = null; }
  if (!b) return json({ error: "bad_request" }, 400);
  const first = str(b.first, 40), last = str(b.last, 40), email = str(b.email, 120).toLowerCase(), phone = str(b.phone, 30);
  if (!first || !last) return json({ error: "bad_request", message: "First and last name are required." }, 400);
  if (!email && digits10(phone).length !== 10) return json({ error: "bad_request", message: "An email or a 10-digit phone number is required." }, 400);

  const origin = new URL(req.url).origin;
  const linkFor = t => origin + "/?invite=" + encodeURIComponent(t);
  const invites = getStore({ name: "invites", consistency: "strong" });

  // Same person already invited on Brandon's team: hand back that link.
  const { blobs } = await invites.list();
  const rows = (await Promise.all(blobs.map(x => invites.get(x.key, { type: "json" }).catch(() => null)))).filter(Boolean);
  const match = rows.find(i => !i.org && ((email && String(i.email || "").toLowerCase() === email) || (digits10(phone).length === 10 && digits10(i.phone) === digits10(phone))));
  if (match) return json({ link: linkFor(match.token), token: match.token, reused: true });

  // Manager card shown to the agent: the one asked for if it's on Brandon's team, otherwise Brandon.
  let managerId = str(b.managerId, 64) || process.env.OWNER_MANAGER_ID || "brandon-carter";
  const mg = await managersStore().get(managerId, { type: "json" }).catch(() => null);
  if (!mg || mg.org) managerId = process.env.OWNER_MANAGER_ID || "brandon-carter";

  // Seats work as they do for an invite from the manager view.
  const h = await homeSeats();
  if ((h.seatsUsed || 0) >= (h.seats || 0)) return json({ error: "no_seats", message: "Your team is out of SaleLabs seats. Buy a seat, then send the invite from the manager view.", seats: h.seats || 0 }, 402);
  const free = (h.seatsUsed || 0) < (h.freeSeats || 0);
  h.seatsUsed = (h.seatsUsed || 0) + 1;
  await agenciesStore().setJSON("org/" + HOME, h);

  const token = randomBytes(12).toString("base64url");
  const rec = { token, first, last, ...(free ? { free: true } : {}), phone, email, managerId, course: "6day", org: "", invitedBy: "ghl", createdAt: new Date().toISOString(), acceptedAt: "", uid: "" };
  await invites.setJSON(token, rec);
  return json({ link: linkFor(token), token, reused: false });
};

export const config = { path: "/api/ghl/invite" };
