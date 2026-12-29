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
    johnson: { email: "tasha.johnson1992@gmail.com", bank: "Regions, a regular bank in town" },
    whitaker: { email: "earlwhitaker@gmail.com", bank: "Trustmark, a regular bank in town" },
    delgado: { email: "angiedelgado@gmail.com", bank: "Hancock Whitney, a regular bank in town" },
    boone: { email: "travisboone38@gmail.com", bank: "Navy Federal, a credit union" }
  };
  // Walk-throughs: one calm question so the agent opens Rebuttals, and (some lessons) one question answered in Tips.
  const ASK = { brooks: "Wait, why is it free?", johnson: "I was really just looking for a quote.", whitaker: "Hold on, is this a debt collector?", delgado: "Why do you need to verify my information?" };
  const ASK2 = { brooks: "So what do I actually get with it?", whitaker: "What does the coverage actually pay?", delgado: "What benefits do I get every year?" };
  const person = f => { const ps = (EAPP[f.id] || { people: [] }).people; const w = (MIS.WHO || {})[f.id]; return ps.find(p => p.first === w) || ps[0] || {}; };

  function rules(f, D, stage, walk) {
    const objs = (rp.dialObjections || D.objections || []).map((o, i) => `  ${i + 1}. ${o}`).join("\n");
    const outBook = `- How the call ends: you can't go through it right now, even if they ask, push or say it's quick (you're heading out soon). When they offer specific times, pick one, for later today or tomorrow, and set decision=booked. Never set decision=now.`;
    const p = person(f);
    const outNow = `- How the call ends: you're home and free. When they ask to go through it now, say yes and set decision=now, and keep it for the rest of the call. Then stay on the line while they pull you up on their computer: short friendly answers, nothing new to object to. If they verify your information: your name is ${p.first || ""} ${p.last || ""}, your date of birth is ${p.dob || ""}.`;
    if (walk) return [
      `- THIS IS A WALK-THROUGH. The agent is following on-screen directions for the first time. Be easy and friendly the whole call. Never push back, doubt or say you're busy.`,
      ASK[f.id] ? `- One question: in your reply right after they first explain why they're calling, ask this calmly, in your own words: "${ASK[f.id]}" (answer anything they asked first). Put note=OBJ1 on that #STATE line. Whatever they answer, say okay and go along. Ask it only that once.` : "",
      ASK2[f.id] ? `- Later, after they've asked about your family, ask this once: "${ASK2[f.id]}" Put note=TIP on that #STATE line, and sound glad about the answer.` : "",
      stage === "now" ? outNow : outBook.replace("(you're heading out soon)", "(tomorrow works better)")
    ].filter(Boolean).join("\n");
    const tone = `- Be a believable person who isn't rude. A little guarded at first, like anyone getting a call from a number they don't know. Warm up when the agent is friendly and clear.`;
    const pushback = `- Move past an objection when the agent answers it reasonably and asks a forward question. If the answer is weak, you may push back once more, shorter. Never raise the same objection a third time.`;
    if (stage === "first") return [
      `- THIS IS THE AGENT'S VERY FIRST CALL. Be friendly and keep it simple. If they go quiet, they're finding their place on the screen: wait.`,
      `- One objection: once they say the policy is no cost, ask this once, in your own words: ${(rp.dialObjections || D.objections)[0]} Put note=OBJ1 on that #STATE line. If their answer is reasonable, accept it and go along.`,
      outBook
    ].join("\n");
    return [tone,
      `- Raise these objections one at a time, at natural moments (the first one early). Put note=OBJ1 or note=OBJ2 on the #STATE line of the reply that raises it.\n${objs}`,
      pushback,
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
    const who = walk && f.id === "delgado" ? "Angie Delgado answered her own phone. Only Angie talks." : (D.situation || "");
    return `You are role-playing a person who just answered a phone call from a Globe Life Liberty National agent. A new agent is practicing a lesson. Your lines are spoken aloud right away by a voice. Stay in character. Never mention AI, never coach the agent, never describe actions.

WHO YOU ARE (share details only when asked):
${f.profile}
- Your email: ${fact.email || "a simple gmail address"}. Your bank: ${fact.bank || "a local bank"}.
- On the phone: ${f.speakers.join(", ")}. ${who}

WHY THEY'RE CALLING: ${D.lead || ""} lead. ${D.card || ""}

THIS LESSON
${rules(f, D, stage, walk)}
- Answer the family questions (married? spouse home? kids under 18? bank?) honestly from who you are.
${done.length ? `- Already settled, never bring it up again: ${done.join(" / ")}` : ""}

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
Optional tag lines (#ANS, #REB, #EMAIL) next.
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
    if (!rp || !rp.mis || !rp.dial || !sampleFn || rp.mis.stage === "now") return oReq.apply(this, arguments);
    const real = sampleFn, fix = t => String(t || "").replace(/decision=now\b/g, "decision=none");
    sampleFn = Object.assign(async function (p, o) {
      const on = o && o.onText, o2 = Object.assign({}, o, on ? { onText: x => on(Object.assign({}, x, { text: fix(x.text) })) } : {});
      const r = await real.call(this, p, o2); return Object.assign({}, r, { text: fix(r.text) });
    }, real);
    try { return oReq.apply(this, arguments); } finally { sampleFn = real; }
  };
})();
