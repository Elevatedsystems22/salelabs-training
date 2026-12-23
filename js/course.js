/* =========================================================
   THE COURSE: every lesson has two parts.
   1. "Walk through it": the real screens, one outlined click at a time. Calls have a live AI client; in eApp the answers are scripted and fill in. Nothing is scored.
   2. "On your own": the same screens with no outlines, scored.
   Loaded after js/missions.js.
   ========================================================= */
(() => {
  const DK = window.__DESK, I = DK.int, { MIS, V } = I, X = window.__MIS, { LIVE, rowH, tomorrow, WHO, LT, passOf, small } = X, K = window.__CA, U = I.U, M = I.M, L = DK.L;
  const $q = x => document.querySelector("#dk " + x), norm = t => String(t == null ? "" : t).toLowerCase().replace(/[^a-z0-9]/g, ""), said = () => M() && M().said;

  /* ---------- pieces of a walk-through ---------- */
  const click = (p, d, ok, o) => Object.assign({ p, h: `[data-d='${d}']`, ok }, o);
  const onEv = (p, h, ev, o) => Object.assign({ p, h, ev }, o);
  // Several boxes in one step: the outline moves to the next empty one.
  const sel = (k, v) => v === true ? `input[type=checkbox][data-f="${k}"]` : $q(`input[type=radio][data-f="${k}"]`) ? `input[type=radio][data-f="${k}"][value="${v}"]` : `[data-f="${k}"]`;
  const has = (k, v) => v === true ? V(k) === true : norm(V(k)) === norm(v);
  const fill = (p, kv, c) => { const todo = () => Object.entries(typeof kv === "function" ? kv() : kv).find(([k, v]) => !has(k, v)); return { p, c, h: () => { const t = todo(); return t ? sel(...t) : "#none"; }, v: () => { const t = todo(); return t && t[1] !== true ? t[1] : ""; }, ok: () => U().tab === "eapp" && !todo() }; };
  const next = (p, to, c) => ({ p, c, h: "[data-d=next]", ev: "scr:" + to });
  const pullUp = layer => [
    { p: "This is Epic, where your leads are. Click Geopointe Map.", ok: () => U().page === "Geopointe Map", h: "[data-d='nav:Geopointe Map']:not(.lk)" },
    { p: "Click the yellow folder to open your Saved Layers.", ok: () => U().side === "folder", h: "[data-d='side:folder']" },
    { p: "Press Everywhere, so you get every lead in your state.", ok: () => U().scope === "Everywhere", h: "[data-d='scope:Everywhere']" },
    { p: `Click ${layer}. Your leads load on the map and in the list under it.`, ok: () => U().maps.some(m => m.name === layer), h: `[data-d='layer:${layer}']` }
  ];
  const openUp = [
    { p: "Start at your computer. Open Google Chrome.", ev: "boot:chrome", h: "[data-d='boot:chrome']" },
    { p: "Click Epic on your bookmarks bar.", ev: "boot:sign", h: "[data-d='boot:sign']" },
    { p: "This is the Epic login. You're on your own computer, so choose This is a private computer.", ev: "pc:private", h: "[data-d='pc:private']" },
    { p: "Your practice username and password are already filled in. Press Submit. On the real page, you'll type your own.", ev: "boot:", h: "[data-d='boot:']" },
    { p: "Epic is open. Now open Call Assist at the top. It sits beside Epic and tells you what to say.", ok: () => !!K.CA.page, h: "[data-d=ca]" }
  ];
  const shown = k => { const u = U(), m = u.maps[u.cur], h = m && m.hide || {}; return m && !h[k] && Object.values(h).some(Boolean); };
  const legend = k => [
    { p: "You can call one lead type at a time. Open the Map Legend.", ok: () => U().side === "list", h: "[data-d='side:list']" },
    { p: "Press Hide All. That clears every type off the map and the list.", ev: "lgall:1", h: "[data-d='lgall:1']" },
    { p: `Now click ${k}. Only those leads come back.`, ok: () => shown(k), h: `[data-d='lg:${k}']` }
  ];
  const newest = [
    { p: "Always call your newest leads first. Click Lead Created Date. One click puts the oldest on top.", ev: "sort:created", h: "[data-d='sort:created']" },
    { p: "Click it again. The arrow points down, so your newest leads are on top. Every column sorts this way.", ev: "sort:created", h: "[data-d='sort:created']" }
  ];
  // A live AI client is on the phone. The bar follows the conversation: what to read, what to tap, when to open Rebuttals.
  const caDoc = () => { try { return document.getElementById("caFrame").contentDocument; } catch (e) { return null; } };
  function talkTo(w, goal) {
    const st = () => { const d = caDoc(), on = d && d.querySelector("#tabs .on"); return { tab: on ? on.dataset.action : "", pick: !!(d && d.querySelector(".choices")), first: !(d && d.querySelector(".trail")), btns: d ? [...d.querySelectorAll(".choices .choice")].map(b => b.textContent.trim()) : [] }; };
    // What the client just said, short, so the bar can quote it.
    const said = () => { if (!rp) return ""; const grab = mine => { const out = []; let any = false; for (const x of rp.msgs.slice().reverse()) { if (x.who === "family") { any = true; if (!mine || !x.speaker || x.speaker === w) out.unshift(x.text.replace(" [interrupted by agent]", "")); } else if (x.who === "agent" && any) break; } return out; }; const out = grab(true).length ? grab(true) : grab(false); if (!out.length) return ""; const t = out.join(" "); return t.length > 70 ? t.slice(0, 67).replace(/\s+\S*$/, "") + "…" : t; };
    const see = () => {
      const x = st(), m = M() || {}, q = m.rebNow || (m.now != null ? X.rebsFor(m.live)[m.now] : ""), quote = said();
      // The client pushed back or asked something Call Assist has an answer for: the bar takes them to that rebuttal, and back.
      if (q) return x.tab !== "tab:reb" ? [`${w} said “${quote}” Call Assist has an answer for that. Open Rebuttals.`, "ca:[data-action='tab:reb']"] : [`Tap “${q}” and read the answer out loud to ${w}. Then go back to Script.`, "ca:=" + q];
      // The client just gave an email: type it in the Details box of the Chatter Feed that's already open.
      if (m.email && !/@/.test((U().chat || {}).det || "")) return [`${w} gave you an email. Type it in the Details box in your Chatter Feed, the way ${w} spelled it.`, U().chat && U().chat.form ? "#dkf_chdet" : ""];
      const tip = m.tipNow && X.TIPS[m.live];
      if (tip) return x.tab !== "tab:tips" ? [`${w} asked a question. Tips has the answer. Open Tips.`, "ca:[data-action='tab:tips']"] : [`Read ${w} the ${tip} part out loud. Then go back to Script.`, "ca:[data-action='tab:script']"];
      if (x.tab === "tab:reb") return [m.used ? "That's how you handle a question. Go back to Script and pick up where you left off." : "Go back to Script.", "ca:[data-action='tab:script']"];
      // Booking: the details go in Epic's Log a Call form while they talk, not later.
      if (x.tab === "tab:appt") { const c = U().chat || {}, open = !!c.form;
        if (String(c.det || "").trim().length < 10) return [`Ask these out loud. Give ${w} two times to pick from, and get an email. As ${w} answers, write the details in the Details box in Epic's Chatter Feed: the time ${w} picks, the email, who'll be on the call.`, open ? "#dkf_chdet" : ""];
        if (!c.when) return [`Keep going. When ${w} picks a time, put it in Appt/Follow Up Due Date in the Chatter Feed too.`, open ? "#dkf_chwhen" : ""];
        return [`Good. Finish the questions with ${w}, then say goodbye.`, ""]; }
      if (x.tab !== "tab:script") return ["Go back to Script.", "ca:[data-action='tab:script']"];
      // Call Assist follows the client: tap the button that matches what they just said.
      if (x.pick && m.ans && x.btns.includes(m.ans)) return [`${w} said “${quote}” Tap ${m.ans}. Call Assist gives you your next line.`, "ca:=" + m.ans];
      if (x.pick) return [x.first ? `${w} answered. Read the script out loud, then tap what ${w} says.` : `Read the next part out loud, then tap what ${w} says.`, "ca:.choices"];
      return goal === "now" ? [`That's the end of the script. Ask ${w} to go through it right now.`, ""] : ["That's the end of the script. Open Appt and book a time.", "ca:[data-action='tab:appt']"];
    };
    return [{ talk: 1, p: () => see()[0], h: () => see()[1], ok: () => !!rp && (rp.decision === goal || (goal === "booked" && rp.decision === "now")) }];
  }
  const ABOUT = { brooks: "Someone they know already gave them a free policy.", johnson: "They started an application online and never finished it.", whitaker: "They had a Globe Life policy and let it go.", delgado: "They already have a policy with us, and it's time for a review." };
  const dialUp = (id, w) => [
    { p: `${L(id).name} is one of your newest leads. Click that line. Stay on this list, you don't need to open the lead.`, ok: () => U().sel === id, h: rowH(id) },
    { p: `Call Assist pulled in ${w}'s information for you. This is ${/^[AEIOU]/.test(LT[id]) ? "an" : "a"} ${LT[id]} lead. ${ABOUT[id]} Before you dial, open the Chatter Feed: press the three dots on ${w}'s line.`, ok: () => !!U().chat && U().chat.id === id, ev: "dots:" + id, h: rowH(id, ` [data-d='dots:${id}']`) },
    { p: "Choose Chatter Feed.", ok: () => !!U().chat && U().chat.id === id, ev: "chat:" + id, h: `[data-d='chat:${id}']` },
    { p: "Click Log a Call so the form is open and ready. Leave it open while you call: no answer, you log it right here. They book, you book it right here. They start now, you log it here before the presentation.", ok: () => !!U().chat && U().chat.id === id && !!U().chat.form, ev: "chform:" + id, h: "[data-d=chform]" },
    { p: "Now press Start call & load script in Call Assist. That starts the call.", ca: d => d.act === "start", h: "ca:[data-action=start]" },
    { p: `It's ringing. When ${w} answers, start with the script.`, ev: "live", h: "#dkPhone" }
  ];
  // Every call is logged in Epic: Chatter Feed, Log a Call. An appointment is In Progress, with Activity set to Appointment.
  function book(id, w) {
    const f = L(id).name.split(" ")[0], ch = () => U().chat || {}, now = () => (!!rp && rp.decision === "now") || !!(M() && M().wentNow);
    // The client wanted to start right now instead: log the call, send the lead to eApp, and that's the end of this walk-through.
    const ifNow = [
      { p: `${w} wants to start right now. Before the presentation, log the call and send the lead to eApp. The Log a Call form is open in your Chatter Feed.`, ok: () => { if (!now()) return true; M().wentNow = true; return !!ch().form; }, ev: "chform:" + id, h: "[data-d=chform]" },
      { p: `Click Details and write a short note: started the presentation, ${w}'s email, kids' names.`, h: "#dkf_chdet", ok: () => !now() || String(ch().det || "").trim().length > 9 },
      { p: "Press Log a Call.", ev: "chlogged", h: "[data-d=chlog]", ok: () => !now() || !!M().logged },
      { p: "Press Close.", ev: "chclose:" + id, h: ".ep-modal .fo [data-d=chclose]", ok: () => !now() || (!!M().logged && !U().chat) },
      { p: `Now send the lead to eApp. Press the three dots on ${f}'s line, then Send Lead to eApp.`, ok: () => !now() || !!L(id).sent, h: () => document.querySelector(`[data-d='send:${id}']`) ? `[data-d='send:${id}']` : rowH(id, ` [data-d='dots:${id}']`)() },
      { p: `That's how you start: call logged, lead in eApp. You'll practice the presentation itself on Day 3. Tell ${w} you'll go through it together, then hang up to finish this walk-through.`, hang: 1, ok: () => !now() || !!(M() && M().ended0) || (!!rp && !!rp.ended), h: "#dkPhone [data-d=hang]" }
    ];
    const notNow = g => Object.assign({}, g, { ok: () => now() || (g.ok ? g.ok() : false) });
    return [...ifNow, ...[
      { p: `${w} said yes. Make sure you have an email, say goodbye, and hang up.`, hang: 1, ok: () => !!(M() && M().ended0) || (!!rp && !!rp.ended), h: "#dkPhone [data-d=hang]" },
      { p: `Every call gets logged in Epic, and that's where you book it. Press the three dots on ${f}'s line.`, ok: () => !!U().chat && U().chat.id === id, ev: "dots:" + id, h: rowH(id, ` [data-d='dots:${id}']`) },
      { p: "Choose Chatter Feed.", ok: () => !!U().chat && U().chat.id === id, ev: "chat:" + id, h: `[data-d='chat:${id}']` },
      { p: "Click Log a Call in the Chatter Feed.", ok: () => !!ch().form, ev: "chform:" + id, h: "[data-d=chform]" },
      { p: "Change Status to In Progress. The appointment hasn't happened yet, so it isn't Completed.", h: "[data-x='ch:st']", v: "In Progress", ok: () => ch().st === "In Progress" },
      { p: "Set Activity is what makes it an appointment. Choose Appointment.", h: "[data-x='ch:act']", v: "Appointment", ok: () => ch().act === "Appointment" },
      { p: `Click Appt/Follow Up Due Date and put in the day and time ${w} picked. Type it like this: ${tomorrow("5:30 PM")}.`, h: "#dkf_chwhen", ok: () => { const d = I.apptOK(ch().when); return !!d && d > Date.now(); } },
      { p: `Click Details. Write anything that will help you remember this call: ${w}'s email, who'll be on the Zoom, kids' names, what ${w} cares about.`, h: "#dkf_chdet", ok: () => String(ch().det || "").trim().length > 9 },
      { p: "Press Log a Call. That logs the call and books the appointment.", ev: "booked:" + id, h: "[data-d=chlog]" },
      { p: "It's in the feed now. Press Close.", ev: "chclose:" + id, h: ".ep-modal .fo [data-d=chclose]" },
      { p: "Last thing: see where it went. Open the yellow folder.", ok: () => U().side === "folder", h: "[data-d='side:folder']" },
      { p: "Click IND Appointments. Every appointment you book shows up here, and your follow ups are in IND Scheduled Follow Ups.", ev: "layer:IND Appointments:Everywhere", h: "[data-d='layer:IND Appointments']" }
    ].map(notNow)];
  }
  const intoEapp = (id, w) => [
    { p: `Press the three dots on ${w}'s line.`, ev: "dots:" + id, h: rowH(id, ` [data-d='dots:${id}']`) },
    { p: "Choose Send Lead to eApp. The lead has to come from Epic first.", ev: "send:" + id, h: `[data-d='send:${id}']` },
    { p: "Open eApp.", ok: () => U().tab === "eapp", h: ".dk-tabs [data-d='tab:eapp']" },
    { p: "Click Individual eApp.", ok: () => U().e.menu === "Individual eApp" || U().e.scr !== "home", h: "[data-d='menu:Individual eApp']" },
    { p: "Click Start Presentation.", ev: "scr:leads", h: "[data-d='mi:Start Presentation']" },
    { p: `Click ${w}'s row.`, ok: () => U().e.pick === id, h: `tr[data-d='pick:${id}']` },
    { p: "Press Start Presentation With Lead. Epic's information comes with it.", ev: "scr:entry", h: "[data-d=with]" }
  ];

  /* ---------- the calls ---------- */
  const call = (id, extra, first) => ({ sid: id, goals: () => { const w = id === "delgado" ? "Angie" : WHO[id]; return [...(first ? openUp : []), ...pullUp("Call Clinic Leads"), ...(extra ? legend(extra) : []), ...newest, ...dialUp(id, w), ...talkTo(w, "booked"), ...book(id, w)]; } });
  const G_CALL = {
    q_ca: call("brooks", "", true), q_d_pre: call("johnson", "Pre Submit / Globe Inquiry"), q_d_globe: call("whitaker", "Globe Life / Lapsed Policy"), q_d_policy: call("delgado", "Policy Service / Policy Owner Service"), q_appt: call("johnson", "Pre Submit / Globe Inquiry"),
    q_now: { sid: "brooks", goals: () => [...pullUp("Call Clinic Leads"), ...newest, ...dialUp("brooks", "Danielle"), ...talkTo("Danielle", "now"),
      { p: "She's ready to start now. Before the presentation, log the call and send the lead to eApp. The Log a Call form is open in your Chatter Feed.", ok: () => !!U().chat && !!U().chat.form, ev: "chform:brooks", h: "[data-d=chform]" },
      { p: "Click Details and write a short note: started the presentation, her email, her daughter's name.", h: "#dkf_chdet", ok: () => !!U().chat && String(U().chat.det || "").trim().length > 9 },
      { p: "Press Log a Call.", ev: "chlogged", h: "[data-d=chlog]" },
      { p: "Press Close.", ev: "chclose:brooks", h: ".ep-modal .fo [data-d=chclose]" },
      { p: "Now send the lead to eApp. Keep her on the phone and press the three dots on her line.", ev: "dots:brooks", h: rowH("brooks", " [data-d='dots:brooks']") }, ...intoEapp("brooks", "Danielle").slice(1),
      fill("Ask for her date of birth. Click each box and we'll fill it in. A call is always a virtual sale.", { dob: "02/17/1997", gen: "Female", virt: "Yes", ft: "No" }),
      next("Press Continue.", "company"), next("Read the Company Introduction from Call Assist to her, then press Next.", "mtb"),
      { p: "She's in the presentation. On a real call, you keep going. Hang up to finish this walk-through.", hang: 1, ev: "hung", h: "#dkPhone [data-d=hang]" }] }
  };

  /* ---------- eApp, with the Miller family ---------- */
  const R = "Rachel", D = "Drew", ENTRY = { dob: "06/14/1990", gen: "Female", virt: "Yes", ft: "Yes", agent2: "SAM RIVERA - 0000001", tr2: true };
  const REF1 = { r_first: "Derrick", r_last: "Miller", r_spouse: "Nikki", r_cell: "(251) 555-0131", r_home: "(251) 555-0132", r_city: "Theodore", r_state: "AL", r_notes: "Married to Nikki, 2 kids (Tyler and Brooke), works at Austal, gets off at 4:30", r_rel: "Brother in law" };
  const REF2 = { r_first: "Shay", r_last: "Turner", r_cell: "(251) 555-0177", r_city: "Mobile", r_state: "AL", r_notes: "Single, 1 daughter (Zoe), works at the dental office, gets off at 5", r_rel: "Friend" };
  const S1 = [{ p_ht: "5 06", p_wt: "150", p_tob: "No", addr: "418 OAK RIDGE DR", zip: "36608" }, { s_first: "DREW", s_dob: "02/03/1988", s_ht: "5 11", s_wt: "195", s_gen: "Male", s_tob: "Yes" }, { c0_first: "AVA", c0_last: "MILLER", c0_dob: "09/09/2018", c0_ht: "4 00", c0_wt: "55", c0_gen: "Female", c0_rel: "Child" }];
  const S2 = [{ p_job: "Mobile County Schools", p_ben: "HR", p_pay: "$2,400", p_lw: "$0" }, { s_job: "Miller Lawn Care", s_ben: "Self" }, { s_lw: "$0", out: "Yes" }, { s_tl: "$50,000" }];
  const S3 = [{ own: "Own" }, { mb: "$148,000", my: "24", mi_: "No" }, { bank: "Yes", inf: "Inflation" }], S4 = { q5s: true, q4f: true };
  const SEQ = ["entry", "refs", "s1", "feI"], DATA = { refs: ENTRY, s1: {}, feI: Object.assign({ s_pay: "$3,900" }, ...S1, ...S2, ...S3, S4) };
  // Start a lesson partway through: everything before it is already filled in.
  function seed(to) {
    const u = U(), e = () => u.e; u.tab = "eapp"; u.appOpen = true; I.startE(L("miller"));
    SEQ.slice(1, SEQ.indexOf(to) + 1).forEach(s => Object.assign(e().v, DATA[s])); Object.assign(e().v, { ph2: "Trainee" }, to === "refs" ? {} : { ph3: "Trainee" });
    if (to === "s1" || to === "feI") { e().refs = [REF1, REF2].map((r, i) => { const o = { id: "seed" + i }; ["first", "last", "spouse", "cell", "home", "addr", "city", "state", "zip", "notes", "rel"].forEach(k => o[k] = r["r_" + k] || ""); return o; }); e().gift = "Child Safe Kit"; }
    if (to === "feI") e().chart = e().hwAll = true;
    DK.go(to);
  }
  const phase = (n, to) => [{ p: "Sam is training you, but you're the one presenting. Pick Trainee.", h: `input[data-f="ph${n}"][value="Trainee"]`, ok: () => V("ph" + n) === "Trainee" }, { p: "Press Continue.", h: "[data-d=phgo]", ev: "scr:" + to }];
  const popUp = (p, n) => ({ p, h: "[data-d=next]", ok: () => U().e.pop === "ph" + n });
  const nextLead = (p, n) => ({ p, h: "[data-d=refadd]", ev: "ref:" + n });
  const toFin = () => U().e.rows.filter(x => x.on).map((x, i) => ["pm" + i, "Practice Bank"]);
  const G_APP = {
    q_e1: { from: "epic", to: "refs", goals: () => [...pullUp("IND Appointments"),
      { p: "Rachel Miller's appointment is now, and she's on Zoom with you. Click her line.", ok: () => U().sel === "miller", h: rowH("miller") }, ...intoEapp("miller", "Rachel"),
window.__APP.start(), window.__APP.form("entry", "You're on Zoom with Rachel. Sam, your supervisor, is on with you and training you. Fill in this page.", ["dob", "gen", "virt", "ft", "agent2", "tr2"], [[R, "It's June 14th, 1990."]]),
      window.__APP.tips("t_entry", "Tips for this page", ["Epic sends what it has. Confirm every bit of it with the client anyway.", "All caps is fine. It keeps punctuation mistakes out.", "<b>Virtual sale:</b> always Yes.", "<b>Field Training:</b> Yes any time your supervisor is with you. Trainer goes next to them, not you.", "<b>Test Mode:</b> only for a test run."]),
      popUp("Press Continue.", 2), ...phase(2, "company"),
      next("The slides are what your client sees. Call Assist is what you say. Read the company story out loud, then press Next.", "mtb"),
      { p: "If a client pushes back while you're presenting, press Objections. Open it and look.", ca: d => d.act === "p:drawer:obj", h: "ca:[data-p='drawer:obj']" }, { p: "Client details has their information from Epic. Open it. Tap anything in there to copy it.", ca: d => d.act === "p:drawer:client", h: "ca:[data-p='drawer:client']" }, next("Read it, then Next.", "sports", [[R, "Oh wow, I didn't know that was y'all."]]), next("Ask if they follow sports, then Next.", "adp", [[R, "Drew's a big Cowboys fan."]]),
      next("Explain the no-cost policy and get a yes. Then press Continue.", "refs", [[R, "Yes, we'd like that."]])] },
    q_e2: { from: "refs", to: "s1", goals: () => [
      ...window.__ASK.steps(), next("Two is enough to learn it. On a real one, keep asking until you have ten. Press Continue Presentation.", "gift"),
      { p: "Offer them a free gift. Click Child Safe Kit.", h: "[data-d='gift:Child Safe Kit']", ok: () => U().e.gift === "Child Safe Kit", c: [[R, "The child one would be great."]] }, popUp("Press Continue.", 3), ...phase(3, "thanks"),
      next("Thank them and tell them what's next. Press Continue.", "types"), next("Explain the two kinds of insurance, then Next.", "hill"), next("Explain the hill, then Continue.", "s1")] },
    q_e3: { from: "s1", to: "feI", goals: () => [
      window.__APP.start(),
      window.__APP.form("s1p", "Step 1. Rachel goes first. Fill in her height, weight, tobacco and address.", ["p_ht", "p_wt", "p_tob", "addr", "zip"], [[R, "I'm 5 foot 6, about 150. No, I don't smoke. We're at 418 Oak Ridge Drive, 36608."]]),
      window.__APP.form("s1s", "Now her husband. Fill in the Spouse line.", ["s_first", "s_dob", "s_ht", "s_wt", "s_gen", "s_tob"], [[D, "Drew. February 3rd, 1988. 5'11\", 195. I smoke about a pack a week."]]),
      window.__APP.form("s1c", "Now their daughter.", ["c0_first", "c0_last", "c0_dob", "c0_ht", "c0_wt", "c0_gen", "c0_rel"], [[R, "Ava. September 9th, 2018. 4 foot even, 55 pounds."]]),
      ...window.__APP.chart(),
      window.__APP.tips("t1", "Tips for Step 1", ["Read every name, date of birth and address back to them.", "Check the height/weight chart for every person, every time.", "<b>Tobacco:</b> ask each person about the last 12 months. Drew smokes, so he's a Yes. A wrong answer here can get a claim denied."]), next("Press Next.", "s2"),
      window.__APP.form("s2p", "Step 2. Fill in Rachel's side.", ["p_job", "p_ben", "p_pay", "p_lw"], [[R, "I work for Mobile County Schools. I bring home 2,400 a month. I think I have life insurance there, but I don't know how much."]]),
      window.__APP.form("s2s", "Now Drew's side.", ["s_job", "s_ben", "s_pay", "s_lw"], [[D, "I own Miller Lawn Care. I make about 900 a week. I don't have any insurance through work."]]),
      window.__APP.form("s2o", "Now any life insurance outside of work.", ["out", "s_tl"], [[D, "I pay for a $50,000 term policy myself."]]),
      window.__APP.tips("t2", "Tips for Step 2", ["<b>Employer's Phone Number:</b> leave it blank.", "<b>Who's in charge of benefits:</b> HR if they have an employer. Self if they own the business.", "<b>Pay is monthly.</b> If they're paid weekly, use the calculator next to the box.", "<b>They don't know how much insurance they have?</b> Put 0. Tell them you'd rather they have too much than not enough.", "Put their own policy under the right kind, in the right person's column. Drew's is term."]), next("Press Next.", "s3"),
      window.__APP.form("s3", "Step 3. Fill in the household.", ["own", "mb", "my", "mi_", "bank", "inf"], [[D, "We own. We owe about 148,000, with 24 years left. Nothing pays it off if one of us dies."], [R, "We have checking at Regions."]]),
      window.__APP.tips("t3", "Tips for Step 3", ["A mortgage means <b>Own</b>. Use the real balance and years left.", "<b>Bank locally:</b> it has to be a brick-and-mortar bank or credit union.", "Always leave it on <b>Inflation</b>."]), next("Press Next.", "s4"),
      window.__APP.form("s4", "Step 4. Read every question out loud. Check what they tell you, and nothing else.", ["q5s", "q4f"], [[R, "Nothing for me."], [D, "I take a pill for blood pressure. It runs about 130 over 80. My dad had a heart attack at 60."]], { open: 1 }),
      window.__APP.tips("t4", "Tips for Step 4", ["Never guess, and never tell them how to answer.", "Drew takes a pill, so he's checked on prescriptions.", "130 over 80 isn't over 150/100, so that one stays blank.", "His dad's heart attack goes under <b>Family History</b>."]), next("Press Next.", "s5"),
      next("Step 5. Read them all out loud. They don't have any of these, so press Next.", "feI", [[R, "No, none of those."]])] },
    q_e4: { from: "feI", to: "fin", goals: () => { const c = p => p; return [
      next(c("First up is Final Expense. Press Continue."), "fe1"), next("Explain what a funeral costs, then Next.", "fe2"), next("Read it, then Continue.", "feR"), next("Go over the numbers. Keep it short and get a yes. Press Continue.", "hsI", [[R, "That makes sense."]]),
      next("Head Start is for Ava. Press Continue.", "hs1"), next("Press Next.", "hs2"), next("Press Continue.", "hsR"), next("Go over Ava's number, then Continue.", "ipI"),
      next("Income Protection. Press Continue.", "ip1"), next("Explain it, then Continue.", "ipR"), next("Go over the numbers, then Continue.", "mpI", [[D, "Okay, I see it."]]), next("Mortgage Protection. Press Continue.", "mp1"), next("Explain it, then Continue.", "mpR"), popUp("Go over it, then Continue.", 4), ...phase(4, "offer"),
      { p: "This is the Final Offer. Don't read it line by line. First, open View Recommended Monthly Premium.", h: "[data-d=recprem]", ok: () => U().e.pop === "rec" }, { p: "This shows 6% of what they bring home next to what you're offering. It's for you, not for them. Press OK.", h: ".ap-pop .fo [data-d=popx]", ok: () => !U().e.pop },
      next("Give them both prices and say: “Option 1 or Option 2. Which works best for you?” Then stop talking. Press Next when they pick.", "pay", [[R, "Option 1."]]),
      { p: "Now the payment. Press Add Bank Draft.", h: "[data-d=bank]", ev: "scr:bank" }, fill("Rachel's paying from her own account. The numbers are filled in for practice. On a real one, read them back to her.", { payor: "RACHEL MILLER", prel: "Self", draft: "3" }, [[R, "Take it out on the 3rd."]]),
      { p: "Press Save.", h: "[data-d=banksave]", ev: "scr:pay" }, fill("Pick that bank for every application.", () => Object.fromEntries(toFin())), next("Press Next. That's a finished sale.", "fin")]; } }
  };
  const CUES = {
    entry: { p: "Finish this page. Sam, your supervisor, is on with you and training you." }, company: { p: "Present it." }, mtb: { p: "Present it." }, sports: { p: "Present it." }, adp: { p: "Present it and get a yes." },
    refs: { p: "Ask for each person and their details, then move on." }, gift: { p: "Offer a gift." }, thanks: { p: "Present it." }, types: { p: "Present it." }, hill: { p: "Present it." },
    s1: { p: "Fill in Step 1 from what they tell you." }, s2: { p: "Fill in Step 2 from what they tell you." }, s3: { p: "Fill in Step 3 from what they tell you." }, s4: { p: "Fill in Step 4 from what they tell you." }, s5: { p: "Finish Step 5." },
    pay: { p: "Set up the payment and assign it to every application." }, bank: { p: "Rachel's paying from her own account, on the 3rd.", help: "Payor is Rachel Miller, the relationship is Self, and the draft date is 3. Then press Save." },
    home: { p: "Start Rachel's presentation." }, leads: { p: "Start Rachel's presentation." }
  };
  ["feI", "fe1", "fe2", "hsI", "hs1", "hs2", "ipI", "ip1", "mpI", "mp1"].forEach(s => CUES[s] = { p: "Present it, then keep going.", help: "Read this screen's part from Call Assist, then press Next or Continue." });
  ["feR", "hsR", "ipR", "mpR"].forEach(s => CUES[s] = { p: "Go over the numbers and get a yes.", help: "Keep it short, get a yes, then press Continue." });
  const OPTS = ["“Line one is $30,000 of whole life at…”", "“Option 1 or Option 2. Which works best for you?”", "“Do you want to buy this today?”"];
  const HELP0 = "Geopointe Map, yellow folder, Everywhere, IND Appointments. Press the three dots on Rachel's line and choose Send Lead to eApp. Then open eApp: Individual eApp, Start Presentation.";
  const E_BRIEF = { q_e1: "Rachel Miller's appointment is now. Get her from Epic into eApp and present up to the referrals.", q_e2: "You're at the referrals. Get them, offer a gift, and present up to the Needs Survey.", q_e3: "Take the Needs Survey from Step 1 through Step 5.", q_e4: "Present the recommendations, close it, and set up the payment.", q_eapp: "Rachel Miller's appointment is now. Take the family from Epic all the way to a finished application." };

  /* ---------- running a lesson: "g" is the walk-through ---------- */
  const parts = id => LIVE[id] ? (G_CALL[id] ? ["g"] : []).concat(LIVE[id].fams) : G_APP[id] ? ["g", "solo"] : ["solo"];
  const okOf = id => ((store.zoomSim || {})[id] || {}).ok || {}, passed = id => !!((store.zoomSim || {})[id] || {}).pass;
  const nextOf = id => MODULES[MODULES.findIndex(m => m.id === id) + 1], nextPart = id => parts(id).find(p => !okOf(id)[p]);
  const doneBox = (h, body, btns) => `<div class="dk-done"><div role="dialog" aria-label="${h}"><h2>${h}</h2>${body}<div class="row">${btns}</div></div></div>`;
  const btn = (d, t, s) => `<button type="button" ${s ? `class="s"` : ""} data-d="mdone:${d}">${t}</button>`;
  const name = p => p === "g" ? "Walk through it" : p === "solo" ? "On your own" : `Call ${WHO[p]}`;
  ["q_ca", "q_d_adp", "q_d_pre", "q_d_globe", "q_d_policy", "q_appt", "q_now", "q_e1", "q_e2", "q_e3", "q_e4", "q_eapp"].forEach(id => {
    const was = MIS[id], g = G_CALL[id], a = G_APP[id] || { from: "epic", to: "fin" };
    MIS[id] = {
      begin(m, part) {
        const u = U(), d = I.D();
        if (part === "g" && g) { was.begin(m, g.sid); if (id === "q_ca") u.boot = "desk"; Object.assign(m, { solo: false, guided: true, brief: "", guard: d => { const t = I.G(); if (rp && rp.ended && d.act === "end" && t && t.hang) return true; if (!t || !t.talk) return I.guard(d); if (/^(end$|present)/.test(d.act)) { m.flash = ["Stay on the call. Get a yes first."]; I.paintCoach(); return false; } return true; } }); return; }
        if (part === "g") { m.guided = true; m.guard = I.guard; }
        else if (was) return was.begin(m, part);
        if (!m.guided) Object.assign(m, { solo: true, brief: E_BRIEF[id], endAt: a.to, ref: I.checkRef, cues: Object.assign({}, CUES, { epic: { p: E_BRIEF[id], help: HELP0 }, offer: { p: "Both prices are up. What do you say?", opts: OPTS, help: "Keep it simple. Give them two options to pick from." } }),
          check: s => s === "offer" && !m.opted ? { opt: "Tell them the offer first. Pick what you'd say." } : I.checkE(s), opt(i) { if (i === 1) { m.opted = true; m.flash = []; m.cues.offer = { p: "Rachel picked Option 1. Keep going.", help: "Press Next." }; } else I.miss([i ? "That's a yes-or-no question. Give them two options instead." : "Too much. Going line by line confuses them."]); I.paint(); } });
        if (a.from === "epic") u.tab = "epic"; else seed(a.from);
      },
      goals: part => part === "g" ? (g || a).goals() : was ? was.goals(part) : null,
      ca(d) { const m = M(); if (!was) return; if (!m.guided) return was.ca(d); if (m.live) { if (/^choice:/.test(d.act)) m.ans = null; if (was.ca) was.ca(d); if (d.act === "tab:script" && m.tipNow) { m.tipNow = 0; m.tipDone = 1; I.paintCoach(); } if (d.act === "when" && new Date(d.text) <= new Date()) m.flash = ["That time already passed. Check the day and AM or PM."]; } },
      score(m) {
        if (m.part === "g") return { score: 100, pass: true, ok: parts(id), g: 1 }; if (was) return was.score(m);
        const s = Math.max(0, 100 - m.wrong * 4 - m.hints * 2); return { score: s, pass: s >= 80, ok: parts(id), log: [...new Set(m.log)].slice(0, 5) };
      },
      done(r) {
        const n = nextOf(id), np = nextPart(id);
        if (r.part === "g") return doneBox("Now do it on your own", `<p>${g ? "No outlines this time, and the client pushes back. Use Rebuttals when they do. This one is scored." : id === "q_e2" ? "No outlines and no hints. Rachel only tells you what you ask for." : "Same screens, no outlines. They'll tell you their answers, and you fill it in."}</p>`, btn("part-" + (np || parts(id)[1]), np && np !== "solo" ? name(np) : "Start on your own") + btn("part-g", "Walk through it again", 1) + btn("lesson", "Back to the lesson", 1));
        if (was) return was.done(r);
        return doneBox(`${r.pass ? "Passed" : "Not yet"}: ${r.score}`, `<p>${r.pass ? "You did that one on your own." : "You need 80 or better. Run it again with fewer mistakes."}</p>${r.x.log.length ? `<ul>${r.x.log.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`, (r.pass && n ? btn("next", "Next: " + esc(n.title)) : btn("part-solo", "Run it again")) + (r.pass ? "" : G_APP[id] ? btn("part-g", "Walk through it again", 1) : "") + btn("lesson", "Back to the lesson", 1));
      },
      after(x, r) {
        if (/^part-/.test(x)) { I.close(); DK.open(id, x.slice(5)); return true; }
        if (was) return was.after(x, r); const n = nextOf(id); view = { name: "module", id: x === "next" && n ? n.id : id }; I.close(); return true;
      }
    };
  });

  /* ---------- the lesson list ---------- */
  const T = {
    q_ca: ["Your First Live Call", "Pull up your leads in Epic, call Danielle with Call Assist, and book her.", ["Opening Epic and Call Assist", "Pulling up your leads, newest first", "Working from your list, with the client's information in Call Assist", "Making the call and knowing what to say", "Where your rebuttals are", "Logging the call and booking it in Epic"]],
    q_d_adp: ["Live Call: ADP Referral", "Call Danielle again. She's tougher this time and pushes back twice.", ["She doesn't know her coworker gave her a free policy", "No walk-through on this one. You already know the steps"]],
    q_d_pre: ["Live Call: Pre-Submit", "Tasha started an application online and never finished it.", ["Showing only one lead type with the Map Legend", "What to say: free benefits first, quotes after", "The rebuttals you'll need"]],
    q_d_globe: ["Live Call: Globe Lapsed", "Earl used to have a Globe Life policy and let it go.", ["What to say to someone who let their policy go", "The rebuttals you'll need"]],
    q_d_policy: ["Live Call: Policy Owner", "The Delgados already have a policy and haven't had a review in two years. Angie's husband, Ray, may answer.", ["What to say on a policy review call", "The rebuttals you'll need"]],
    q_appt: ["Live Calls: Set the Appointment", "When they can't do it right now, you book it. Every time.", ["Giving two times to pick from", "Getting the spouse there and an email", "Booking it in Epic through Chatter Feed"]],
    q_now: ["Live Calls: Start the Presentation Now", "When they're home, you start now. Keep them on the phone while you get into eApp.", ["Sending the lead to eApp from Epic", "Starting the presentation with the lead", "Reading the Company Introduction"]],
    q_e1: ["eApp: Open It and Start Presenting", "Rachel Miller has an appointment. Get her from Epic into eApp and present the first slides.", ["Finding your appointments", "The Customer and State Entry page", "Field training with your supervisor", "The first four slides"]],
    q_e2: ["eApp: Referrals", "Ask for names and details out loud, type what you hear, and give a gift.", ["Asking for each detail out loud, one at a time", "Typing what you hear", "The order your notes go in", "Where the spouse's number goes"]],
    q_e3: ["eApp: The Needs Survey", "Five steps about the family, their work, their home and their health.", ["Typing everything right and never assuming", "Checking everyone on the height/weight chart", "Using the pay calculator", "Marking health questions correctly"]],
    q_e4: ["eApp: The Offer and the Payment", "Present what they need, close it, and set up the bank draft.", ["Presenting the recommendations", "Final Offer: keep it simple", "Setting up the payment"]],
    q_eapp: ["The Whole eApp on Your Own", "Take the Millers from Epic to a finished application.", ["Everything you've learned in eApp, in one run", "No walk-through on this one"]]
  };
  const idx = id => MODULES.findIndex(m => m.id === id);
  Object.entries(T).forEach(([id, [title, summary, learn]]) => {
    let m = MODULES[idx(id)]; if (!m) { m = { id, section: (MODULES[idx("q_eapp")] || MODULES[0]).section }; MODULES.splice(Math.max(0, idx("q_eapp")), 0, m); }
    delete m.drills; delete m.optional; Object.assign(m, { title, summary, quiz: [], minutes: LIVE[id] ? 20 : 12, blocks: [{ h: "What you'll learn" }, { list: learn }] }); ZOOM_LESSON[id] = ["live"];
  });
  if (typeof QS_PLAN !== "undefined") {
    const PLAN = [["Day 1 · Your First Calls", "q_ca q_d_adp"], ["Day 2 · Call Every Lead Type", "q_d_pre q_d_globe q_d_policy"], ["Day 3 · Book It or Start Now", "q_appt q_now"], ["Day 4 · Start the Presentation", "q_e1 q_form q_e2 q_refs"], ["Day 5 · Write It and Close It", "q_e3 q_e4 q_close"], ["Day 6 · Put It Together", "q_eapp q_full"]];
    const take = []; PLAN.forEach(([sec, ids]) => ids.split(" ").forEach(id => { const i = idx(id); if (i < 0) return; const m = MODULES.splice(i, 1)[0]; m.section = sec; take.push(m); }));
    // The reading lessons are still there for anyone who wants them. Doing it is what counts.
    MODULES.forEach(m => { if (!m.optional) { m.optional = true; m.section = "Extra Help · Presentations"; } });
    MODULES.unshift(...take);
    const o = callNeeds, SIM = new Set(Object.keys(T)); // a full presentation with an AI family opens after the eApp lessons
    callNeeds = function (fam, format) { if (format === "dial") return o(fam, format).filter(id => !(MODULES.find(m => m.id === id) || {}).optional); const call = o(fam, format).filter(id => SIM.has(id)); return call.concat(moduleDone("q_e4") ? [] : ["q_e4"]); };
  }

  /* ---------- the lesson page ---------- */
  const css = document.createElement("style");
  css.textContent = `.cs-steps { display: grid; gap: 14px; } .cs-step { display: grid; grid-template-columns: 44px minmax(0,1fr) auto; gap: 16px; align-items: center; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); padding: 20px 22px; } .cs-step.now { border: 2px solid var(--accent); } .cs-step > i { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font: 700 18px system-ui, sans-serif; background: var(--line); } .cs-step.now > i { background: var(--accent); color: var(--on-accent); } .cs-step.ok > i { background: #1d7a3a; color: #fff; } .cs-step h2 { margin: 0 0 3px; font-size: 20px; } .cs-step p { margin: 0; } .cs-step .btn { white-space: nowrap; } .cs-foot { display: flex; justify-content: flex-end; } @media (max-width: 640px) { .cs-step { grid-template-columns: 44px minmax(0,1fr); } .cs-step .btn { grid-column: 1 / -1; justify-content: center; } }`;
  document.head.appendChild(css);
  const openAll = () => isManager() || (typeof practiceUnlocked === "function" && /^\(\)\s*=>\s*true$/.test(String(practiceUnlocked)));
  function page(id) {
    const m = MODULES[idx(id)], P = parts(id), ok = okOf(id), cur = nextPart(id), n = nextOf(id), done = passed(id), room = K.room(), gOK = !P.includes("g") || ok.g || done || openAll();
    const info = p => p === "g" ? ["Walk through it", G_CALL[id] ? "An easy AI client answers the phone. We outline each click, and you read the script out loud. Nothing is scored." : id === "q_e2" ? "Rachel answers when you ask. You say the questions out loud and type what she tells you. Nothing is scored." : "We outline where to click. In the application, they tell you their answers, you fill it in, and the tips come after. Nothing is scored."] : p === "solo" ? ["On your own", "No outlines. Pass with 80 or better."] : [P.filter(x => x !== "g").length > 1 ? `On your own: call ${WHO[p]}` : "On your own", `The AI client pushes back this time, so use your rebuttals. Pass with ${passOf(LIVE[id])} or better.`];
    const step = (p, i) => { const on = p === (cur || ""), lock = p !== "g" && !gOK; return `<div class="cs-step ${ok[p] || (done && p !== "g") ? "ok" : on && !lock ? "now" : ""}"><i aria-hidden="true">${ok[p] || (done && p !== "g") ? "✓" : i + 1}</i><div><h2>${info(p)[0]}</h2><p class="small">${lock ? "Opens after you walk through it." : info(p)[1]}</p></div><button type="button" class="btn ${on && !lock ? "" : "secondary"}" data-cpart="${p}" data-cid="${id}" ${room && !lock ? "" : "disabled"}>${ok[p] ? "Do it again" : "Start"}</button></div>`; };
    return `<div class="page"><div class="eyebrow">${esc(m.section)}</div><h1>${esc(m.title)}</h1><p class="lead">${esc(m.summary)}</p>${small()}<div class="cs-steps">${P.map(step).join("")}</div><div class="card"><h3 style="margin:0">What you'll practice</h3><ul style="margin:0;padding-left:20px">${T[id][2].map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>${n ? `<div class="cs-foot"><button type="button" class="btn ${done ? "" : "secondary"}" data-cnext="${n.id}" ${done || openAll() ? "" : "disabled"}>Next: ${esc(n.title)}</button></div>` : ""}</div>`;
  }
  const oMV = moduleView, oZ = zoomSimView, oB = bindZoomSim;
  moduleView = id => T[id] ? page(id) : oMV(id);
  zoomSimView = id => T[id] ? page(id) : oZ(id);
  bindZoomSim = function () { if (!T[view.id]) return oB(); };
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-cpart], [data-cnext]"); if (!t || t.disabled) return;
    if (t.dataset.cnext) { view = { name: "module", id: t.dataset.cnext }; render(); const m = document.getElementById("main"); if (m) m.scrollTop = 0; window.scrollTo(0, 0); } else DK.open(t.dataset.cid, t.dataset.cpart);
  });
  const oHome = homeView;
  homeView = function () { const nx = MODULES.find(m => !m.optional && !moduleDone(m.id)), h = oHome(); return nx && T[nx.id] ? h.replace(/about (\d+) minutes[^<.]*/, parts(nx.id).includes("g") ? "about $1 minutes. Walk through it first, then do it on your own" : "about $1 minutes, on your own") : h; };
  window.__COURSE = { parts, T, G_CALL, G_APP, page };
  render();
})();
