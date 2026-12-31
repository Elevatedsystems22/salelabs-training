/* =========================================================
   LESSON CALLS: ONE SHORT SET OF RULES PER LESSON
   The client on a lesson call (Epic + Call Assist lessons) used to get the free-practice instructions with several layers of
   lesson rules stacked on top, and the quick phone model didn't follow all of them. Here a lesson call gets one prompt,
   written for that lesson: who you are, why they're calling, what this lesson needs from you, the call so far, what the agent
   just said. Free practice calls and exams are unchanged. Loaded last.
   ========================================================= */
(() => {
  const MIS = window.__MIS || {}, LIVE = MIS.LIVE || {};
  const ca = () => { try { return document.getElementById("caFrame").contentWindow; } catch (e) { return null; } };
  const SCRIPT = { brooks: "adpNew", johnson: "preNew", whitaker: "globe", delgado: "policy", boone: "preNew" };
  // Details every call agrees on, so a client never gives two different emails or banks.
  const FACTS = {
    brooks: { email: "danielle.brooks29@gmail.com", bank: "Regions, a regular bank in town" },
    johnson: { email: "tasha.johnson@gmail.com", bank: "Regions, a regular bank in town" },
    whitaker: { email: "earlwhitaker@yahoo.com", bank: "Trustmark, a regular bank in town" },
    delgado: { email: "angie@delgadohvac.com (Angie handles the email)", bank: "Hancock Whitney, a regular bank in town" },
    boone: { email: "travisboone38@gmail.com", bank: "Navy Federal, a credit union" }
  };
  // Walk-throughs: one calm question so the agent opens Rebuttals, and (some lessons) one question answered in Tips.
  const ASK = { brooks: "Wait, why is it free?", johnson: "I was really just looking for a quote.", whitaker: "Hold on, is this a debt collector?", delgado: "Why do you need to verify my information?" };
  const ASK2 = { brooks: "So what do I actually get with it?", whitaker: "What does the coverage actually pay?", delgado: "What benefits do I get every year?" };
  // Where each client is when the lesson needs a booking, so "are you home?" gets a believable no-for-now.
  const BUSY = {
    brooks: "You're at home, but you're heading out the door in a few minutes. If they ask whether you're home, say yes, but you're about to leave and can't go through it now.",
    johnson: "You're home making dinner, and Marcus isn't home until after 6, so you can't go through it now.",
    whitaker: "You're home, but you and Linda are about to leave for a doctor's appointment, so you can't go through it now.",
    delgado: "You're driving to pick up your daughter, so you can't go through it now.",
    boone: "You're driving home from the shipyard on speaker, so you can't go through it now. You'll be home this evening."
  };
  const person = f => { const ps = (EAPP[f.id] || { people: [] }).people; const w = (MIS.WHO || {})[f.id]; return ps.find(p => p.first === w) || ps[0] || {}; };

  // Code decides when a question or objection is due, so the client raises it at the right moment instead of forgetting it.
  function due(f, D, walk) {
    // Backup for the reply tracker: once the client has answered a turn where it was told to raise something, count it as raised.
    const fam = rp.msgs.filter(m => m.who === "family").length, g = rp.dueGiven;
    if (g && fam > g.at) {
      // Count it raised only if the reply actually says it (or after two tries), so a skipped question gets asked next turn.
      const k = g.note === "TIP" ? "T" : g.note.slice(3), words = String(g.q || "").toLowerCase().replace(/^\w+:\s*/, "").match(/[a-z']{4,}/g) || [];
      const reply = rp.msgs.filter(m => m.who === "family").slice(g.at).map(m => m.text.toLowerCase()).join(" ");
      const hit = words.filter(w => !/^(that|this|what|with|your|have|just|really|about|right|honestly|wait)$/.test(w) && reply.includes(w)).length >= 1;
      rp.objSeen = rp.objSeen || {};
      if (rp.objSeen[k] || hit || (g.tries || 1) >= 2) { if (!rp.objSeen[k]) rp.objSeen[k] = { n: 1, said: "" }; rp.dueGiven = null; }
      else rp.dueGiven = Object.assign({}, g, { retry: true });
    }
    const seen = rp.objSeen || {}, ms = rp.msgs.filter(m => m.who === "agent" || m.who === "family");
    const agentTurns = ms.filter((m, i) => m.who === "agent" && (i === ms.length - 1 || ms[i + 1].who !== "agent")).length;
    const all = ms.filter(m => m.who === "agent").map(m => m.text).join(" ").toLowerCase();
    if (walk) {
      if (ASK[f.id] && !seen[1] && agentTurns >= 1) return { q: ASK[f.id], note: "OBJ1", calm: true };
      if (ASK2[f.id] && seen[1] && !seen.T && /kid|child|under 18|son|daughter/.test(all)) return { q: ASK2[f.id], note: "TIP", calm: true };
      return null;
    }
    const objs = rp.dialObjections || D.objections || [];
    if (!objs.length) return null;
    if (!seen[1]) return (f.id !== "brooks" || /free|no cost|no-cost|gift/.test(all)) && agentTurns >= 1 ? { q: objs[0], note: "OBJ1" } : null;
    if (objs[1] && !seen[2] && rp.mis.stage !== "first") {
      const since = rp.objAt1 == null ? (rp.objAt1 = agentTurns) : rp.objAt1;
      return agentTurns - since >= (rp.mis.stage === "now" ? 1 : 2) ? { q: objs[1], note: "OBJ2" } : null;
    }
    return null;
  }

  function rules(f, D, stage, walk) {
    const objs = (rp.dialObjections || D.objections || []).map((o, i) => `  ${i + 1}. ${o}`).join("\n");
    const outBook = `- How the call ends: you can't go through it right now, even if they ask, push or say it's quick (you're heading out soon). When they offer specific times, pick one, for later today or tomorrow, and set decision=booked. Never set decision=now.`;
    const p = person(f);
    const outNow = `- How the call ends: you're home and free. When they ask to go through it now${walk ? "" : " and your concerns have come up and been answered (if one is due in this reply, raise it instead)"}, say yes and set decision=now, and keep it for the rest of the call. Then stay on the line while they pull you up on their computer: short friendly answers, nothing new to object to. If they verify your information: your name is ${p.first || ""} ${p.last || ""}, your date of birth is ${p.dob || ""}.`;
    if (walk) return [
      `- THIS IS A WALK-THROUGH. The agent is following on-screen directions for the first time. Be easy and friendly the whole call. Never push back, doubt or say you're busy.`,
      `- When they answer a question you asked, say okay and go along.`,
      stage === "now" ? outNow : outBook.replace("(you're heading out soon)", "(tomorrow works better)")
    ].filter(Boolean).join("\n");
    const tone = `- Be a believable person who isn't rude. A little guarded at first, like anyone getting a call from a number they don't know. Warm up when the agent is friendly and clear.`;
    const pushback = `- Move past an objection when the agent answers it reasonably and asks a forward question. If the answer is weak, you may push back once more, shorter. Never raise the same objection a third time.`;
    if (stage === "first") return [
      `- THIS IS THE AGENT'S VERY FIRST CALL. Be friendly and keep it simple. If they go quiet, they're finding their place on the screen: wait.`,
      `- When they answer your question about the policy reasonably, accept it and go along.`,
      outBook
    ].join("\n");
    return [tone, pushback,
      stage === "now" ? outNow : outBook,
      stage === "appt" ? `- If they book without asking for your email or whether you'll really be available, mention at the end that your evenings get busy.` : ""
    ].filter(Boolean).join("\n");
  }

  function panel(f) {
    const w = ca(); if (!w || !w.document) return "";
    const d = w.document, btns = [...d.querySelectorAll(".choices .choice")].map(b => b.textContent.trim()).filter(Boolean);
    let rebs = []; try { rebs = w.CA_DATA.SCRIPTS[SCRIPT[f.id]].rebs.map(r => r[0]); } catch (e) {}
    return [
      btns.length ? `- Their screen is waiting for your answer to its last question, with buttons ${btns.map(b => `"${b}"`).join(", ")}. When your words answer it, add  #ANS <the button text>  before the #STATE line. Pick by meaning: having a child means the kids button, not "No kids"; any bank or credit union you use means "Has local bank". If none fits, leave it out.` : "",
      rebs.length ? `- When you push back or ask one of these, add  #REB <that name>  before the #STATE line: ${rebs.map(r => `"${r}"`).join(", ")}. Only for a real objection in this reply, never for an answer to their question.` : "",
      `- When you give your email, add  #EMAIL <address>  before the #STATE line. Spell it letter by letter only if they ask.`
    ].filter(Boolean).join("\n");
  }

  function lessonPrompt(kind) {
    const f = rp.fam, D = DIAL_FAM[f.id] || {}, stage = rp.mis.stage || (LIVE[rp.mis.id] || {}).stage || "call", walk = !!rp.mis.walk;
    const ms = rp.msgs.filter(m => m.who === "agent" || m.who === "family"); let i = ms.length - 1; const ag = [];
    while (i >= 0 && ms[i].who === "agent") { ag.unshift(ms[i].text); i--; }
    const latest = (ag.join(" ") || (rp.buffer + " " + rp.partial)).replace(/\s+/g, " ").trim();
    const said = ms.filter(m => m.who === "family").slice(-12).map(m => "- " + m.text.replace(" [interrupted by agent]", "")).join("\n");
    const task = kind === "interject" ? `The agent is still talking: "${(rp.buffer + " " + rp.partial).trim()}". Only if a real person would cut in now, write one short line. Otherwise write only #NONE. Then the #STATE line.`
      : kind === "nudge" ? `The agent has gone quiet for a while. ${walk || stage === "first" ? "They're finding their place on the screen. Say nothing: write only the #STATE line." : `Write one short line like "Hello? You still there?" Then the #STATE line.`}`
      : `Reply to what the agent just said. If they asked you something, your first sentence answers that exact question. If they're only explaining or reading, a short "Okay." or "Oh, nice." is enough. One or two short sentences.`;
    const fact = FACTS[f.id] || {}, seen = rp.objSeen || {}, objs = rp.dialObjections || D.objections || [];
    const done = Object.keys(seen).filter(k => seen[k].n >= (walk ? 1 : 2)).map(k => k === "T" ? null : objs[k - 1]).filter(Boolean);
    const who = walk && f.id === "delgado" ? "Angie Delgado answered her own phone. Only Angie talks." : (stage === "now" || walk ? (D.situation || "") : (D.situation || "").split(/(?<=\.)\s+/).filter(x => !/relaxed/i.test(x)).join(" "));
    const now = stage === "now" ? "You're at home with free time." : walk ? "You have a few minutes to talk, but tomorrow works better to go through it." : BUSY[f.id] || BUSY.brooks;
    // When the agent offers specific times in a booking lesson, the client picks one now (no new concern in that reply).
    const offersTimes = stage !== "now" && /(\bat\s*\d{1,2}(:\d\d)?\b|\b\d{1,2}:\d\d\b|\b\d{1,2}\s*(am|pm|a\.m\.|p\.m\.)|\b\d{1,2}(:\d\d)?\s*or\s*\d{1,2}(:\d\d)?\b(?!,))[^.?!]*\b(or|which|work)|\b(tonight|tomorrow|today)\b[^.?!]*\b(or|which works|work for you|works better)\b/i.test(latest) && rp.decision !== "booked";
    const d = kind === "reply" && !offersTimes ? due(f, D, walk) : null;
    if (d) { const prev = rp.dueGiven && rp.dueGiven.retry && rp.dueGiven.note === d.note ? rp.dueGiven.tries || 1 : 0; rp.dueGiven = { note: d.note, q: d.q, at: rp.msgs.filter(m => m.who === "family").length, tries: prev + 1 }; }
    const objsN = (rp.dialObjections || D.objections || []).length, seenN = Object.keys(rp.objSeen || {}).filter(k => k !== "T").length;
    const askNow = /\b(right now|now\?|do it now|go through it now|start now|knock (this|it) out)\b/i.test(latest);
    const yesNow = kind === "reply" && stage === "now" && !d && askNow && (walk || seenN >= objsN) ? "- IN THIS REPLY: say yes, you can go through it now, and set decision=now." : "";
    const yesBook = kind === "reply" && offersTimes ? "- IN THIS REPLY: pick one of the times they just offered, say it back, and set decision=booked. Don't bring up anything new." : "";
    const next = yesNow || yesBook || (d ? `- IN THIS REPLY: first answer what they just asked (if anything), then ${d.calm ? "calmly ask" : "bring up"}, in your own words: ${/^\w+:/.test(d.q) ? d.q.replace(/^\w+:\s*/, "") : `"${d.q}"`} Put note=${d.note} on the #STATE line.` : kind === "reply" && !walk ? "- Don't bring up a new concern in this reply." : "");
    return `You are role-playing a person who just answered a phone call from a Globe Life Liberty National agent. A new agent is practicing a lesson. Your lines are spoken aloud right away by a voice. Stay in character. Never mention AI, never coach the agent, never describe actions.

WHO YOU ARE (share details only when asked):
${f.profile}
- Your email: ${fact.email || "a simple gmail address"}. Your bank: ${fact.bank || "a local bank"}.
- On the phone: ${walk && f.id === "delgado" ? "Angie" : (MIS.WHO || {})[f.id] || f.speakers[0]}. ${who}
- Right now: ${now}

WHY THEY'RE CALLING: ${D.lead || ""} lead. ${D.card || ""}

THIS LESSON
${rules(f, D, stage, walk)}
- Answer the family questions (married? spouse home? kids under 18? bank?) honestly from who you are.
${done.length ? `- Already settled, never bring it up again: ${done.join(" / ")}` : ""}
${next}

${(window.__VOICE || {}).TALK || ""}

THE CALL SO FAR:
${transcriptText()}

WHAT YOU'VE ALREADY SAID (never say any of it again, in any words, unless they ask for it again):
${said || "- (nothing yet)"}

THE AGENT JUST SAID: "${latest}"
${kind === "reply" ? panel(f) : ""}

TASK: ${task}

OUTPUT FORMAT (plain text only):
Each spoken line on its own line as  Name: words
${kind === "reply" ? "Then any tag lines that apply (each with its value; leave out a tag that doesn't apply)." : ""}
Final line exactly:  #STATE mood=<0-100> decision=<none|booked|now|no_sale|hung_up> note=<OBJ1, OBJ2, TIP, or empty>
Current mood: ${rp.mood}/100.`;
  }

  const oFP = familyPrompt;
  familyPrompt = function (kind) {
    const t = oFP(kind); // keeps the lesson's hidden hooks (Call Assist tags, objection counts) running
    if (!rp || !rp.mis || !rp.dial) return t;
    try { return lessonPrompt(kind); } catch (e) { return t; }
  };

  // The lesson decides how the call ends, not the AI: in a booking lesson a stray "decision=now" is ignored.
  const oReq = requestFamily;
  requestFamily = function () {
    // Attach the lesson's reply tracker (what the client has already raised, Call Assist hints) to the real AI call once, before
    // any per-call wrapper, so it stays attached. Attached later, inside a call, it was thrown away when the call finished, and the
    // client kept raising the same question.
    try { if (rp && rp.mis && sampleFn && !sampleFn.tapped && window.__MIS && window.__MIS.tap) window.__MIS.tap(); } catch (e) {}
    if (!rp || !rp.mis || !rp.dial || !sampleFn || rp.mis.stage === "now") return oReq.apply(this, arguments);
    const real = sampleFn, fix = t => String(t || "").replace(/decision=now\b/g, "decision=none");
    sampleFn = Object.assign(async function (p, o) {
      const on = o && o.onText, o2 = Object.assign({}, o, on ? { onText: x => on(Object.assign({}, x, { text: fix(x.text) })) } : {});
      const r = await real.call(this, p, o2); return Object.assign({}, r, { text: fix(r.text) });
    }, real);
    try { return oReq.apply(this, arguments); } finally { sampleFn = real; }
  };
})();
