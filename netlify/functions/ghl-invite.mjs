/* GoHighLevel -> SaleLabs: give a new hire their SaleLabs login automatically.
     POST /api/ghl/invite
     Header: x-salelabs-key: <GHL_INVITE_KEY>   (set GHL_INVITE_KEY in Netlify; paste the same value in the GHL workflow)
     Body:   {contactId, first, last, email, phone, managerId?}  (or the same names as query parameters, key included)
     ->      200 {link, token, existing}
             402 {error: "no_seats"} when Brandon's team has no seats left (Brandon also gets a text and email)
   The invite token is "hm" + the GHL contact id, so GHL can put the link in its welcome email without reading this
   response:  https://<site>/?invite=hm{{contact.id}}
   The invite is a 6-Day Quick Start invite on Brandon's own team. It counts against his seats exactly like an invite
   from the manager view, but SaleLabs sends the hire no text or email: GHL's welcome email carries the link.
   Calling again for the same contact returns the same invite. Someone already invited from the manager view (same email
   or phone) gets this link too, without using a second seat. */
import { getStore } from "@netlify/blobs";
import { json } from "../lib/guard.mjs";
import { safeEq, managersStore } from "../lib/auth.mjs";
import { agenciesStore, homeSeats, HOME, HOME_ALL_FREE } from "../lib/org.mjs";
import { notify } from "../lib/notify.mjs";

const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const digits10 = v => String(v || "").replace(/\D/g, "").slice(-10);
const CONTACT = /^[A-Za-z0-9]{10,40}$/;

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const key = process.env.GHL_INVITE_KEY || "";
  if (key.length < 24) return json({ error: "not_set", message: "GHL_INVITE_KEY is not set in Netlify (use at least 24 characters)." }, 500);
  // GHL's webhook step can send fields in the JSON body or as query parameters; either works.
  const q = new URL(req.url).searchParams;
  if (!safeEq(req.headers.get("x-salelabs-key") || q.get("key") || "", key)) return json({ error: "forbidden" }, 403);

  let b; try { b = await req.json(); } catch (e) { b = null; }
  if (!b || typeof b !== "object") b = {};
  for (const k of ["contactId", "first", "last", "email", "phone", "managerId"]) if (!b[k] && q.get(k)) b[k] = q.get(k);
  const contactId = str(b.contactId, 40), first = str(b.first, 40), last = str(b.last, 40), email = str(b.email, 120).toLowerCase(), phone = str(b.phone, 30);
  if (!CONTACT.test(contactId)) return json({ error: "bad_request", message: "contactId (the GHL contact id) is required." }, 400);
  if (!first) return json({ error: "bad_request", message: "First name is required." }, 400);

  const origin = new URL(req.url).origin;
  const token = "hm" + contactId;
  const link = origin + "/?invite=" + encodeURIComponent(token);
  const invites = getStore({ name: "invites", consistency: "strong" });

  // Already made for this contact: same link, no new seat.
  const mine = await invites.get(token, { type: "json" }).catch(() => null);
  if (mine) return json({ link, token, existing: true });

  // Manager card shown to the agent: the one asked for if it's on Brandon's team, otherwise Brandon.
  const owner = process.env.OWNER_MANAGER_ID || "brandon-carter";
  let managerId = str(b.managerId, 64) || owner;
  const mg = await managersStore().get(managerId, { type: "json" }).catch(() => null);
  if (!mg || mg.org) managerId = owner;

  const base = { token, first, last, phone, email, managerId, course: "6day", org: "", invitedBy: "ghl", ghlContactId: contactId, createdAt: new Date().toISOString(), acceptedAt: "", uid: "" };

  // Already invited from the manager view: they've used their seat, so this link doesn't use another.
  const { blobs } = await invites.list();
  const rows = (await Promise.all(blobs.map(x => invites.get(x.key, { type: "json" }).catch(() => null)))).filter(Boolean);
  const prior = rows.find(i => !i.org && ((email && String(i.email || "").toLowerCase() === email) || (digits10(phone).length === 10 && digits10(i.phone) === digits10(phone))));
  if (prior) {
    await invites.setJSON(token, { ...base, ...(prior.free ? { free: true } : {}), ...(prior.grandfathered ? { grandfathered: true } : {}), sameAs: prior.token, seatFrom: prior.token });
    return json({ link, token, existing: true });
  }

  // Seats work as they do for an invite from the manager view.
  const h = await homeSeats();
  if (!HOME_ALL_FREE && (h.seatsUsed || 0) >= (h.seats || 0)) {
    const me = await managersStore().get(owner, { type: "json" }).catch(() => null);
    if (me) {
      const [mf, ...mr] = String(me.name || "").split(" ");
      const who = `${first} ${last}`.trim();
      const msg = `${who} was hired and needs a SaleLabs login, but your team is out of seats. Buy a seat in the manager view, then invite ${first} there. Their welcome email already went out with a link that won't work until then.`;
      await notify({ event: "ghl_no_seats", role: "manager", first_name: mf, last_name: mr.join(" "), full_name: me.name, phone: me.phone, email: me.email, link: origin + "/#manager",
        sms_text: `SaleLabs: ${msg}`, email_subject: `Out of SaleLabs seats: ${who} needs a login`, email_body: `Hi ${mf},\n\n${msg}\n\nManager view: ${origin}/#manager`,
        email_parts: { preheader: "Buy a seat to give your new hire their login.", lead: [`Hi ${mf},`, msg] } }).catch(() => null);
    }
    return json({ error: "no_seats", message: "Your team is out of SaleLabs seats.", seats: h.seats || 0 }, 402);
  }
  const free = HOME_ALL_FREE || (h.seatsUsed || 0) < (h.freeSeats || 0);
  h.seatsUsed = (h.seatsUsed || 0) + 1;
  await agenciesStore().setJSON("org/" + HOME, h);
  await invites.setJSON(token, { ...base, ...(free ? { free: true } : {}) });
  return json({ link, token, existing: false });
};

export const config = { path: "/api/ghl/invite" };
