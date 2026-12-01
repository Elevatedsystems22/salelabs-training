/* Sends welcome texts and emails through your GoHighLevel workflow.
   Set NOTIFY_WEBHOOK_URL in Netlify to the URL from a GHL "Inbound Webhook" trigger.
   Each post carries ready-to-send text (sms_text, email_subject, email_body) so the workflow only has to map fields. */
/* The email as a finished, branded HTML page: SaleLabs logo, the message, a big button for the main link, and the footer.
   In GoHighLevel, use {{inboundWebhookRequest.email_html}} as the whole email body (no other template around it). */
const SITE = "https://salelabs.elevatedsystems.site";
const BLUE = "#0b4fb3";
// Messages can pass email_parts for the HTML version: { lead: [paragraphs], creds: {email, temp}, tail: [paragraphs], preheader }.
// Without it, the plain email_body is used as-is.
function brandedEmail(p, esc) {
  const para = t => `<p style="margin:0 0 16px">${esc(t).replace(/\n/g, "<br>")}</p>`;
  const x = p.email_parts;
  const lead = x ? (x.lead || []).map(para).join("") : esc(p.email_body || "").replace(/(https?:\/\/[^\s<]+)/g, `<a href="$1" style="color:${BLUE}">$1</a>`).replace(/\n/g, "<br>");
  const creds = x && x.creds ? `<tr><td style="padding:0 32px 22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fb;border-radius:10px"><tr><td style="padding:14px 18px;font-size:14px;line-height:1.6;color:#4b5568">Email<br><span style="font-size:16px;font-weight:700;color:#121a2b">${esc(x.creds.email)}</span><br><span style="display:inline-block;margin-top:8px">Temporary password</span><br><span style="font-family:Menlo,Consolas,monospace;font-size:20px;font-weight:700;color:#121a2b;letter-spacing:.5px">${esc(x.creds.temp)}</span></td></tr></table></td></tr>` : "";
  const label = p.role === "manager" ? "Sign in to your manager view" : "Start your training";
  const btn = p.link ? `<tr><td style="padding:0 32px 10px"><a href="${esc(p.link)}" style="display:inline-block;background:${BLUE};color:#ffffff;font-weight:700;font-size:16px;text-decoration:none;padding:14px 26px;border-radius:10px">${label}</a></td></tr>
<tr><td style="padding:0 32px 22px;font-size:12px;line-height:1.5;color:#6b7588">Button not working? Copy this link into Chrome:<br><a href="${esc(p.link)}" style="color:#6b7588;word-break:break-all">${esc(p.link)}</a></td></tr>` : "";
  const tail = x && (x.tail || []).length ? `<tr><td style="padding:0 32px 8px;font-size:16px;line-height:1.55">${x.tail.map(para).join("")}</td></tr>` : "";
  const pre = x && x.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#f3f6fb">${esc(x.preheader)}</div>` : "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(p.email_subject || "SaleLabs - Virtual Training Academy")}</title></head><body style="margin:0;padding:0;background:#f3f6fb">${pre}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fb;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;color:#121a2b">
<tr><td style="padding:30px 32px 6px"><img src="${SITE}/img/brand/salelabs-email-logo.png" width="260" alt="SaleLabs by Elevated Systems" style="display:block;width:260px;max-width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:20px 32px 6px;font-size:16px;line-height:1.55">${lead}</td></tr>${creds}${btn}${tail}
<tr><td style="padding:18px 32px 26px;border-top:1px solid #e3e8f0;font-size:12px;line-height:1.5;color:#6b7588"><strong style="color:#4b5568">SaleLabs - Virtual Training Academy</strong><br>Questions? Call or text Brandon Carter at <a href="tel:+12517254263" style="color:#6b7588">251-725-4263</a>.<br>SaleLabs is an independent training product. It is not affiliated with, sponsored by or endorsed by Globe Life or Liberty National.</td></tr>
</table></td></tr></table></body></html>`;
}
export async function notify(payload) {
  const url = process.env.NOTIFY_WEBHOOK_URL || "";
  if (!/^https:\/\//.test(url) && !(process.env.NOTIFY_ALLOW_HTTP && /^http:\/\/localhost/.test(url))) return { sent: false, reason: "not_set" };
  try {
    const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    payload.email_html = brandedEmail(payload, esc);
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    return r.ok ? { sent: true } : { sent: false, reason: "http_" + r.status };
  } catch (e) { return { sent: false, reason: "error" }; }
}

const ABOUT = "It's self-paced: short lessons you say out loud, practice calls with AI clients, and a final phone presentation exam and Zoom exam.";
const SETUP = "Use Chrome on a computer with a headset for the practice calls.";

// solo: the agent bought their own seat. free: an invite on Brandon's team that doesn't expire.
export function agentInviteMsg({ first, last, phone, email, link, manager, solo, free }) {
  const days = free ? "" : "You have 15 days of access, starting the first time you open the link.";
  const mgr = manager ? `Your manager is ${manager.name}${manager.phone ? " (" + manager.phone + ")" : ""}. Reach out any time you get stuck.` : "";
  const opener = solo ? "Thanks for your purchase! Your Agent Seat is ready in SaleLabs - Virtual Training Academy." : "Welcome to the team! Your training is ready in SaleLabs - Virtual Training Academy.";
  const lead = [`Hi ${first},`, `${opener} ${ABOUT}`, ...(days ? [days] : [])];
  const tail = [SETUP, ...(mgr ? [mgr] : []), "See you inside!"];
  const sms = solo
    ? `Hi ${first}, thanks for your purchase! Start your SaleLabs training here: ${link}`
    : `Hi ${first}, welcome to the team! Start your SaleLabs training here: ${link}${manager ? `\n\nQuestions? Text ${manager.name.split(" ")[0]}${manager.phone ? " at " + manager.phone : ""}.` : ""}`;
  return {
    event: solo ? "agent_purchase" : "agent_invite", role: "agent", first_name: first, last_name: last, full_name: `${first} ${last}`.trim(), phone, email, link,
    manager_name: manager ? manager.name : "", manager_position: manager ? manager.position : "", manager_phone: manager ? manager.phone : "", manager_email: manager ? manager.email : "",
    sms_text: sms,
    email_subject: solo ? "Your SaleLabs training is ready" : "Welcome to the team: start your training",
    email_body: [...lead, `Start here (this link is just for you):\n${link}`, ...tail].join("\n\n"),
    email_parts: { preheader: solo ? "Your Agent Seat is ready. Start your training." : "Your training is ready. Here's your personal link.", lead: [...lead, "Your personal link is below. It's just for you, so please don't share it."], tail }
  };
}

// owner: { agency, seats } when this is a new agency owner who just bought seats.
export function managerWelcomeMsg({ first, last, phone, email, link, temp, reset, owner }) {
  const intro = reset ? "Your manager password for SaleLabs - Virtual Training Academy was reset. Use the temporary password below to sign in."
    : owner ? `Thanks for your purchase! ${owner.agency} is set up in SaleLabs - Virtual Training Academy with ${owner.seats} Agent Seat${owner.seats === 1 ? "" : "s"}. Sign in to your manager view to invite your agents, track their progress and call scores, and add managers.`
    : "You've been added as a manager in SaleLabs - Virtual Training Academy. You can invite new agents and track their progress and call scores, and they'll see you as part of their upline.";
  const sms = reset
    ? `Hi ${first}, your SaleLabs - Virtual Training Academy manager password was reset. Sign in at ${link} with ${email} and the temporary password: ${temp}\nYou'll choose a new password right away.`
    : owner ? `Hi ${first}, thanks for your purchase! ${owner.agency} is set up in SaleLabs - Virtual Training Academy. Sign in at ${link} with ${email} and the temporary password: ${temp}\nYou'll choose your own password right away.`
    : `Hi ${first}, you've been added as a manager in SaleLabs - Virtual Training Academy. Sign in at ${link} with ${email} and the temporary password: ${temp}\nYou'll choose your own password right away.`;
  const after = reset ? "You'll choose a new password right after you sign in." : "You'll choose your own password the first time you sign in.";
  return {
    event: reset ? "manager_password_reset" : owner ? "owner_welcome" : "manager_welcome", role: "manager", first_name: first, last_name: last, full_name: `${first} ${last}`.trim(), phone, email, link, temp_password: temp,
    sms_text: sms,
    email_subject: reset ? "Your SaleLabs manager password was reset" : owner ? "Your agency is ready in SaleLabs - Virtual Training Academy" : "You're a manager in SaleLabs - Virtual Training Academy",
    email_body: `Hi ${first},\n\n${intro}\n\nSign in here: ${link}\nEmail: ${email}\nTemporary password: ${temp}\n\n${after}`,
    email_parts: { preheader: reset ? "Your temporary password is inside." : "Your sign-in details are inside.", lead: [`Hi ${first},`, intro], creds: { email, temp }, tail: [after] }
  };
}

// A code to set up the training on a new device (phone or computer).
export function deviceCodeMsg({ first, last, phone, email, code }) {
  const lead = [`Hi ${first},`, `Your SaleLabs code to set up your training on a new device is ${code}. It works for 10 minutes.`, "Didn't ask for this? Someone may have your training link. Don't share the code, and let your manager know."];
  return {
    event: "device_code", role: "agent", first_name: first, last_name: last, full_name: `${first} ${last}`.trim(), phone, email, code,
    sms_text: `Your SaleLabs code is ${code}. Enter it to set up your training on a new device. It works for 10 minutes. Don't share this code.`,
    email_subject: `Your SaleLabs code: ${code}`,
    email_body: lead.join("\n\n"),
    email_parts: { preheader: `Your code is ${code}.`, lead }
  };
}
