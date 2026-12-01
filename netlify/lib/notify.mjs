/* Sends welcome texts and emails through your GoHighLevel workflow.
   Set NOTIFY_WEBHOOK_URL in Netlify to the URL from a GHL "Inbound Webhook" trigger.
   Each post carries ready-to-send text (sms_text, email_subject, email_body) so the workflow only has to map fields. */
/* The email as a finished, branded HTML page: SaleLabs logo, the message, a big button for the main link, and the footer.
   In GoHighLevel, use {{inboundWebhookRequest.email_html}} as the whole email body (no other template around it). */
const SITE = "https://salelabs.elevatedsystems.site";
function brandedEmail(p, esc) {
  const body = esc(p.email_body || "").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#0b4fb3">$1</a>').replace(/\n/g, "<br>");
  const btn = p.link ? `<tr><td style="padding:8px 32px 28px"><a href="${esc(p.link)}" style="display:inline-block;background:#0b4fb3;color:#ffffff;font-weight:700;font-size:16px;text-decoration:none;padding:14px 26px;border-radius:10px">${p.role === "manager" ? "Sign in to your manager view" : "Start your training"}</a></td></tr>` : "";
  const temp = p.temp_password ? `<tr><td style="padding:0 32px 20px"><div style="background:#f3f6fb;border-radius:10px;padding:14px 16px;font-size:14px;color:#4b5568">Temporary password<br><span style="font-family:Menlo,Consolas,monospace;font-size:20px;font-weight:700;color:#121a2b">${esc(p.temp_password)}</span></div></td></tr>` : "";
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f3f6fb"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fb;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;color:#121a2b">
<tr><td style="padding:28px 32px 8px"><img src="${SITE}/img/brand/salelabs-email-logo.png" width="220" alt="SaleLabs by Elevated Systems" style="display:block;width:220px;height:auto;border:0"></td></tr>
<tr><td style="padding:16px 32px 20px;font-size:16px;line-height:1.55">${body}</td></tr>${p.email_body && p.temp_password && p.email_body.includes(p.temp_password) ? "" : temp}${btn}
<tr><td style="padding:18px 32px 26px;border-top:1px solid #e3e8f0;font-size:12px;line-height:1.5;color:#6b7588">SaleLabs - Virtual Training Academy<br>Questions? Call or text Brandon Carter at <a href="tel:+12517254263" style="color:#6b7588">251-725-4263</a>.<br>SaleLabs is an independent training product. It is not affiliated with, sponsored by or endorsed by Globe Life or Liberty National.</td></tr>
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

export function agentInviteMsg({ first, last, phone, email, link, manager }) {
  const m = manager ? `\n\nYour manager is ${manager.name}${manager.phone ? " (" + manager.phone + ")" : ""}. Reach out any time you get stuck.` : "";
  const sms = `Hi ${first}, welcome to the team! Start your SaleLabs training here: ${link}${manager ? `\n\nQuestions? Text ${manager.name.split(" ")[0]}${manager.phone ? " at " + manager.phone : ""}.` : ""}`;
  return {
    event: "agent_invite", role: "agent", first_name: first, last_name: last, full_name: `${first} ${last}`, phone, email, link,
    manager_name: manager ? manager.name : "", manager_position: manager ? manager.position : "", manager_phone: manager ? manager.phone : "", manager_email: manager ? manager.email : "",
    sms_text: sms,
    email_subject: "Welcome to the team: start your training",
    email_body: `Hi ${first},\n\nWelcome to the team! Your training is ready in SaleLabs - Virtual Training Academy. It's self-paced: short lessons you practice out loud and practice calls with AI clients, ending in a phone presentation exam and a Zoom exam.\n\nStart here (this link is just for you):\n${link}\n\nUse Chrome on a computer with a headset for the practice calls.${m}\n\nSee you inside!`
  };
}

export function managerWelcomeMsg({ first, last, phone, email, link, temp, reset }) {
  const sms = reset
    ? `Hi ${first}, your SaleLabs - Virtual Training Academy manager password was reset. Sign in at ${link} with ${email} and the temporary password: ${temp}\nYou'll choose a new password right away.`
    : `Hi ${first}, you've been added as a manager in SaleLabs - Virtual Training Academy. Sign in at ${link} with ${email} and the temporary password: ${temp}\nYou'll choose your own password right away.`;
  return {
    event: reset ? "manager_password_reset" : "manager_welcome", role: "manager", first_name: first, last_name: last, full_name: `${first} ${last}`.trim(), phone, email, link, temp_password: temp,
    sms_text: sms,
    email_subject: reset ? "Your manager password was reset" : "You're a manager in SaleLabs - Virtual Training Academy",
    email_body: `Hi ${first},\n\n${reset ? "Your manager password was reset." : "You've been added as a manager in SaleLabs - Virtual Training Academy. You can invite new agents, track their progress and call scores, and they'll see you as part of their upline."}\n\nSign in here: ${link}\nEmail: ${email}\nTemporary password: ${temp}\n\nYou'll choose your own password the first time you sign in.`
  };
}
