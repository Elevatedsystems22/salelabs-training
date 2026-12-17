/* =========================================================
   THE COURSE: every lesson has two parts.
   1. "Walk through it": the real screens, one outlined click at a time. The client's answers are scripted and the boxes fill themselves in.
   2. "On your own": the same screens with no outlines. Calls have a live AI client. eApp answers are checked.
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
    { p: "This is Epic, where your leads are. Call Assist is on the right. Click Geopointe Map.", ok: () => U().page === "Geopointe Map", h: "[data-d='nav:Geopointe Map']:not(.lk)" },
    { p: "Click the yellow folder to open your Saved Layers.", ok: () => U().side === "folder", h: "[data-d='side:folder']" },
    { p: "Press Everywhere, so you get every lead in your state.", ok: () => U().scope === "Everywhere", h: "[data-d='scope:Everywhere']" },
    { p: `Click ${layer}. Your leads load on the map and in the list under it.`, ok: () => U().maps.some(m => m.name === layer), h: `[data-d='layer:${layer}']` }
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
  const tap = t => ({ ca: d => /^choice:/.test(d.act) && d.text === t, h: "ca:=" + t });
  // say: what the client answers after the agent reads. tap: the button that matches. reb: the rebuttal that answers an objection.
  function talkTo(w, steps) {
    const out = [];
    steps.forEach((s, i) => {
      const read = i ? "Read what Call Assist shows you out loud, then press I read my line." : "Read the opening out loud, then press I read my line.";
      if (s.reb) out.push(
        { p: () => said() ? `${w} pushed back. Open Rebuttals.` : read, say: s.say, ca: d => d.act === "tab:reb", h: "ca:[data-action='tab:reb']" },
        { p: `Tap “${s.reb}” there.`, ca: d => /^reb:/.test(d.act) && d.text === s.reb, h: "ca:=" + s.reb },
        { p: () => said() ? "That worked. Go back to Script and pick up where you left off." : "Read the answer out loud, then press I read my line.", say: s.then, ca: d => d.act === "tab:script", h: "ca:[data-action='tab:script']" });
      else out.push({ p: () => s.say && !said() ? read : `Tap “${s.tap}”.`, say: s.say, ...tap(s.tap) });
    });
    return out;
  }
  const dialUp = (id, w) => [
    { p: `${L(id).name} is one of your newest leads. Click that line, and the lead loads in Call Assist.`, ok: () => U().sel === id, h: rowH(id) },
    { p: `Call Assist read the lead type and picked the ${LT[id]} script. Press Start call & load script. That starts the call.`, ca: d => d.act === "start", h: "ca:[data-action=start]" },
    { p: `It's ringing. Wait for ${w} to pick up.`, ev: "answered", h: "#dkPhone" }
  ];
  const local = (h, m) => { const d = new Date(Date.now() + 864e5), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(h)}:${z(m)}`; };
  // Lock in the time, log the call, then book it in Epic through Chatter Feed.
  function book(id, w, o) {
    const f = L(id).name.split(" ")[0];
    return [
      { p: `${w} can't do it right now, so book a time. Open Appt.`, ca: d => d.act === "tab:appt", h: "ca:[data-action='tab:appt']" },
      { p: () => said() ? "You have a day, a time and an email. Say goodbye and hang up." : "Ask those questions out loud. Give two times to pick from. Then press I read my line.", say: o.say, ev: "hung", h: "#dkPhone [data-d=hang]" },
      { p: "Press End call in Call Assist.", ca: d => d.act === "end", h: "ca:[data-action=end]" },
      { p: "Pick Appointment Set.", ca: d => /^dispo:/.test(d.act) && d.text === "Appointment Set", h: "ca:=Appointment Set" },
      { p: "Click the time box. We'll fill it in for you.", ca: d => d.act === "filled", h: "ca:#when", auto: () => local(...o.at) },
      { p: "Press Save & log call.", ev: "logged", need: "save", h: "ca:[data-action=save]" },
      { p: `Now put it on the books in Epic. Press the three dots on ${f}'s line.`, ev: "dots:" + id, h: rowH(id, ` [data-d='dots:${id}']`) },
      { p: "Choose Chatter Feed.", ev: "chat:" + id, h: `[data-d='chat:${id}']` },
      { p: "Set Activity is what makes it an appointment. Choose Appointment.", h: "[data-x='ch:act']", v: "Appointment", ok: () => !!U().chat && U().chat.act === "Appointment" },
      { p: "Click Appt/Follow Up Due Date. We'll put in the date and time.", h: "#dkf_chwhen", v: () => tomorrow(o.time), ok: () => !!U().chat && norm(U().chat.when) === norm(tomorrow(o.time)) },
      { p: "Click Details. This is where your notes go.", h: "#dkf_chdet", v: o.notes, ok: () => !!U().chat && norm(U().chat.det) === norm(o.notes) },
      { p: "Press Log a Call. That books it.", ev: "booked:" + id, h: "[data-d=chlog]" },
      { p: "It's in the feed now. Press Close.", ev: "chclose:" + id, h: ".ep-modal .fo [data-d=chclose]" },
      { p: "Last thing: see where it went. Open the yellow folder.", ok: () => U().side === "folder", h: "[data-d='side:folder']" },
      { p: "Click IND Appointments. Every appointment you book shows up here, and your follow ups are in IND Scheduled Follow Ups.", ev: "layer:IND Appointments:Everywhere", h: "[data-d='layer:IND Appointments']" }
    ];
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
  const G_CALL = {
    q_ca: { sid: "brooks", who: "Danielle", goals: () => [...pullUp("Call Clinic Leads"), ...newest, ...dialUp("brooks", "Danielle"),
      ...talkTo("Danielle", [{ say: "Wait, why is it free?", reb: "Why is it free?", then: "Oh, okay. That was nice of her. No, I'm not married." }, { tap: "Not married" }, { say: "Yeah, just my daughter, Aubree. She's six.", tap: "Has kids" }, { say: "I bank with Regions.", tap: "Has local bank" }]),
      ...book("brooks", "Danielle", { say: "I'm heading out, but tomorrow at one works. It's d brooks 22 at gmail dot com.", at: [13, 0], time: "1:00 PM", notes: "Not married. Daughter Aubree, 6. Banks with Regions. dbrooks22@gmail.com" })] },
    q_d_pre: { sid: "johnson", who: "Tasha", goals: () => [...pullUp("Call Clinic Leads"), ...legend("Pre Submit / Globe Inquiry"), ...newest, ...dialUp("johnson", "Tasha"),
      ...talkTo("Tasha", [{ say: "No, nobody's called me.", tap: "No" }, { say: "I was really just looking for quotes.", reb: "Just looking for quotes", then: "Okay, that makes sense. It's for me and my family. And yes, I'm married." }, { tap: "Married" }, { say: "No, Marcus is at work.", tap: "Spouse not home" }, { say: "Two. Jaylen's eight and Maya's five.", tap: "Has kids" }, { say: "We use a credit union here in Mobile.", tap: "Has local bank" }]),
      ...book("johnson", "Tasha", { say: "We're both home by six thirty tomorrow. It's tasha j at gmail dot com.", at: [18, 30], time: "6:30 PM", notes: "Married to Marcus, home by 6:30. Kids Jaylen, 8, and Maya, 5. Credit union in Mobile. Wants quotes. tashaj@gmail.com" })] },
    q_d_globe: { sid: "whitaker", who: "Earl", goals: () => [...pullUp("Call Clinic Leads"), ...legend("Globe Life / Lapsed Policy"), ...newest, ...dialUp("whitaker", "Earl"),
      ...talkTo("Earl", [{ say: "Is this a bill collector? I don't owe y'all anything.", reb: "Thinks it's a debt collector", then: "Alright then. It just got too expensive for us." }, { tap: "Too expensive" }, { say: "Forty one years. To Linda.", tap: "Married" }, { say: "She's right here.", tap: "Spouse home" }, { say: "No, ours are grown.", tap: "No kids" }, { say: "First Community, down the road.", tap: "Has local bank" }]),
      ...book("whitaker", "Earl", { say: "We're about to eat. Call us tomorrow at seven. I don't do email, use Linda's. Linda whitaker at aol dot com.", at: [19, 0], time: "7:00 PM", notes: "Wife Linda will be home. Grown kids. Banks at First Community. Old policy got too expensive. lindawhitaker@aol.com" })] },
    q_d_policy: { sid: "delgado", who: "Angie", goals: () => [...pullUp("Call Clinic Leads"), ...legend("Policy Service / Policy Owner Service"), ...newest, ...dialUp("delgado", "Angie"),
      ...talkTo("Angie", [{ say: "Why do you need to verify anything?", reb: "Why do you need to verify?", then: "Okay, that makes sense. It's been a couple of years, I think." }, { tap: "Over a year" }, { say: "No, nobody's renewed anything.", tap: "Needs renewal" }]),
      ...book("delgado", "Angie", { say: "Ray gets home around five. Tomorrow at five thirty is good. It's angie delgado at yahoo dot com.", at: [17, 30], time: "5:30 PM", notes: "Policy owner, no review in 2 years. Husband Ray home at 5. Renew free benefits. angiedelgado@yahoo.com" })] },
    q_appt: { sid: "johnson", who: "Tasha", hello: "Hello? I'm walking into a meeting.", goals: () => [...pullUp("Call Clinic Leads"), ...legend("Pre Submit / Globe Inquiry"), ...newest, ...dialUp("johnson", "Tasha"),
      ...talkTo("Tasha", [{ say: "No, but I can't talk right now.", reb: "Can't talk right now", then: "I'm off at five. Marcus gets home around six." }]),
      ...book("johnson", "Tasha", { say: "Tomorrow at six thirty. We'll both be there. It's tasha j at gmail dot com.", at: [18, 30], time: "6:30 PM", notes: "At work, off at 5. Husband Marcus home at 6. Both will be there. tashaj@gmail.com" })] },
    q_now: { sid: "brooks", who: "Danielle", goals: () => [...pullUp("Call Clinic Leads"), ...newest, ...dialUp("brooks", "Danielle"),
      ...talkTo("Danielle", [{ say: "I already have insurance.", reb: "I already have insurance", then: "Oh, okay. Yeah, I'm home right now. And no, I'm not married." }, { tap: "Not married" }, { say: "My daughter, Aubree.", tap: "Has kids" }, { say: "Regions.", tap: "Has local bank" }]),
      { p: () => said() ? "She's home and ready, so start now. Keep her on the phone and press the three dots on her line." : "Read that out loud, then press I read my line.", say: "Sure, take your time.", ev: "dots:brooks", h: rowH("brooks", " [data-d='dots:brooks']") }, ...intoEapp("brooks", "Danielle").slice(1),
      fill("Ask for what's missing and fill it in. Click each box and we'll type her answer. A call is always a virtual sale.", { dob: "02/17/1997", gen: "Female", virt: "Yes", ft: "No" }, [["Danielle", "It's February 17th, 1997."]]),
      next("Press Continue.", "company"), next("Read the Company Introduction from Call Assist, then press Next.", "mtb"),
      { p: "She's in the presentation. On a real call, you keep going. Hang up to finish this walk-through.", ev: "hung", h: "#dkPhone [data-d=hang]" }] }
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
    if (to === "feI") e().chart = true;
    DK.go(to);
  }
  const phase = (n, to) => [{ p: "Sam is training you, but you're the one presenting. Pick Trainee.", h: `input[data-f="ph${n}"][value="Trainee"]`, ok: () => V("ph" + n) === "Trainee" }, { p: "Press Continue.", h: "[data-d=phgo]", ev: "scr:" + to }];
  const popUp = (p, n) => ({ p, h: "[data-d=next]", ok: () => U().e.pop === "ph" + n });
  const nextLead = (p, n) => ({ p, h: "[data-d=refadd]", ev: "ref:" + n });
  const toFin = () => U().e.rows.filter(x => x.on).map((x, i) => ["pm" + i, "Practice Bank"]);
  const G_APP = {
    q_e1: { from: "epic", to: "refs", goals: () => [...pullUp("IND Appointments"),
      { p: "Rachel Miller's appointment is now, and she's on Zoom with you. Click her line.", ok: () => U().sel === "miller", h: rowH("miller") }, ...intoEapp("miller", "Rachel"),
      fill("Epic sent her name and state. Ask for the rest. Click each box and we'll type what she says.", { dob: ENTRY.dob, gen: "Female" }, [[R, "It's June 14th, 1990."]]),
      fill("It's a virtual sale, every time. Your supervisor Sam is on with you, so Field Training is Yes.", { virt: "Yes", ft: "Yes" }),
      fill("Pick Sam, then check Trainer next to Sam. Not next to you.", { agent2: ENTRY.agent2, tr2: true }), popUp("Press Continue.", 2), ...phase(2, "company"),
      next("The slides are what your client sees. Call Assist is what you say. Read the company story out loud, then press Next.", "mtb"), next("Read it, then Next.", "sports", [[R, "Oh wow, I didn't know that was y'all."]]), next("Ask if they follow sports, then Next.", "adp", [[R, "Drew's a big Cowboys fan."]]),
      next("Explain the no-cost policy and get a yes. Then press Continue.", "refs", [[R, "Yes, we'd like that."]])] },
    q_e2: { from: "refs", to: "s1", goals: () => [
      fill("Ask who they'd want to have this too. Click each box and we'll type what she says.", { r_first: "Derrick", r_last: "Miller", r_spouse: "Nikki" }, [[R, "Drew's brother, Derrick Miller. His wife is Nikki."]]),
      fill("His number goes in Cell. His wife's number goes in Home. It's still one referral.", { r_cell: REF1.r_cell, r_home: REF1.r_home, r_city: "Theodore", r_state: "AL" }, [[R, "He's 251-555-0131, and Nikki's 251-555-0132. They're in Theodore."]]),
      fill("Notes always go in this order: married or single, kids' names, where they work, what time they get off.", { r_notes: REF1.r_notes, r_rel: REF1.r_rel }, [[R, "Two kids, Tyler and Brooke. He works at Austal and gets off at 4:30."]]),
      nextLead("Press Next Lead. He's saved, and he's a new lead in Epic.", 1),
      fill("Ask “Who's next?” and do it again.", { r_first: "Shay", r_last: "Turner", r_cell: REF2.r_cell, r_city: "Mobile", r_state: "AL" }, [[R, "My friend Shay Turner. 251-555-0177. She's here in Mobile."]]),
      fill("Same order for the notes.", { r_notes: REF2.r_notes, r_rel: "Friend" }, [[R, "She's single, has a daughter, Zoe. She's at the dental office till five."]]),
      nextLead("Press Next Lead.", 2), next("Two is enough to learn it. On a real one, keep asking until you have ten. Press Continue Presentation.", "gift"),
      { p: "Offer them a free gift. Click Child Safe Kit.", h: "[data-d='gift:Child Safe Kit']", ok: () => U().e.gift === "Child Safe Kit", c: [[R, "The child one would be great."]] }, popUp("Press Continue.", 3), ...phase(3, "thanks"),
      next("Thank them and tell them what's next. Press Continue.", "types"), next("Explain the two kinds of insurance, then Next.", "hill"), next("Explain the hill, then Continue.", "s1")] },
    q_e3: { from: "s1", to: "feI", goals: () => [
      fill("Step 1, Rachel first. Ask for each one and click the box.", S1[0], [[R, "I'm 5 foot 6, about 150. No, I don't smoke. We're at 418 Oak Ridge Drive, 36608."]]),
      fill("Now her husband. He smokes, so mark Yes. A wrong answer here can get a claim denied.", S1[1], [[D, "Drew. February 3rd, 1988. 5'11\", 195. I smoke about a pack a week."]]),
      fill("Now their daughter.", S1[2], [[R, "Ava. September 9th, 2018. 4 foot even, 55 pounds."]]),
      { p: "Before you leave this page, check everyone's height and weight. Open Agent Resources.", h: "[data-d=resmenu]", ok: () => !!U().e.res || U().e.pop === "chart" }, { p: "Open the Height/Weight Chart.", h: ".ap-drop [data-d=chart]", ev: "chart" }, { p: "The real chart opens here. Press I checked it.", h: ".ap-pop .fo [data-d=popx]", ok: () => !U().e.pop }, next("Press Next.", "s2"),
      fill("Step 2. Rachel works for a school, so HR is in charge of benefits. She isn't sure how much insurance she has, so put 0. Leave the employer's phone blank.", S2[0], [[R, "Mobile County Schools. I bring home 2,400 a month. I think I have life insurance there, but I don't know how much."]]),
      fill("Drew owns his business, so benefits is Self.", S2[1], [[D, "I own Miller Lawn Care. I make about 900 a week."]]),
      { p: "He gets paid weekly, and this box is monthly. Open the calculator next to his pay.", h: "[data-d='calc:s']", ok: () => U().e.pop === "calcs" },
      { p: "It's set to Weekly. Click the box and we'll type 900.", h: "#dkCalc", v: "900", ok: () => norm(($q("#dkCalc") || {}).value) === "900" }, { p: "Press OK.", h: "[data-d=calcok]", ok: () => /3,?900/.test(V("s_pay")) },
      fill("Ask about insurance through work, then outside of work.", S2[2], [[D, "Nothing through work. I pay for a $50,000 term policy myself."]]), fill("His is a term policy, so it goes in Term Life under his name.", S2[3]), next("Press Next.", "s3"),
      fill("Step 3. Ask if they rent or own.", S3[0], [[D, "We own."]]), fill("Get the balance, the years left, and whether anything pays it off.", S3[1], [[D, "We owe about 148,000, with 24 years left. Nothing pays it off if one of us dies."]]),
      fill("They need a local bank. Inflation stays on Inflation.", S3[2], [[R, "We have checking at Regions."]]), next("Press Next.", "s4"),
      fill("Step 4. Read every question out loud. Only mark what they tell you.", S4, [[R, "Nothing for me."], [D, "I take a pill for blood pressure. It runs about 130 over 80. My dad had a heart attack at 60."]]), next("130 over 80 isn't over 150/100, so leave that one blank. Press Next.", "s5"),
      next("Step 5. Read them out loud. They don't have any of these, so press Next.", "feI", [[R, "No, none of those."]])] },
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
    refs: { p: "Collect every person she gives you, then move on." }, gift: { p: "Offer a gift." }, thanks: { p: "Present it." }, types: { p: "Present it." }, hill: { p: "Present it." },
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
        if (part === "g") { m.guided = true; m.guard = I.guard; if (g) { delete d.ch[g.sid]; I.keep(); Object.assign(m, { script: true, sid: g.sid, who: g.who, hello: g.hello }); u.tab = "epic"; return; } }
        if (was) return was.begin(m, part);
        if (!m.guided) Object.assign(m, { solo: true, brief: E_BRIEF[id], endAt: a.to, ref: I.checkRef, cues: Object.assign({}, CUES, { epic: { p: E_BRIEF[id], help: HELP0 }, offer: { p: "Both prices are up. What do you say?", opts: OPTS, help: "Keep it simple. Give them two options to pick from." } }),
          check: s => s === "offer" && !m.opted ? { opt: "Tell them the offer first. Pick what you'd say." } : I.checkE(s), opt(i) { if (i === 1) { m.opted = true; m.flash = []; m.cues.offer = { p: "Rachel picked Option 1. Keep going.", help: "Press Next." }; } else I.miss([i ? "That's a yes-or-no question. Give them two options instead." : "Too much. Going line by line confuses them."]); I.paint(); } });
        if (a.from === "epic") u.tab = "epic"; else seed(a.from);
      },
      goals: part => part === "g" ? (g || a).goals() : was ? was.goals(part) : null,
      ca(d) { if (was && !M().guided) was.ca(d); },
      score(m) {
        if (m.part === "g") return { score: 100, pass: true, ok: parts(id), g: 1 }; if (was) return was.score(m);
        const s = Math.max(0, 100 - m.wrong * 4 - m.hints * 2); return { score: s, pass: s >= 80, ok: parts(id), log: [...new Set(m.log)].slice(0, 5) };
      },
      done(r) {
        const n = nextOf(id), np = nextPart(id);
        if (r.part === "g") return doneBox("Now do it on your own", `<p>${g ? "Same screens, no outlines. A live AI client answers, so say it your way and use Call Assist." : "Same screens, no outlines. They'll tell you their answers, and you fill it in."}</p>`, btn("part-" + (np || parts(id)[1]), np && np !== "solo" ? name(np) : "Start on your own") + btn("part-g", "Walk through it again", 1) + btn("lesson", "Back to the lesson", 1));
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
    q_ca: ["Your First Live Call", "Pull up your leads in Epic, call Danielle with Call Assist, and book her.", ["Pulling up your leads, newest first", "Starting the call from Call Assist", "Using a rebuttal", "Booking the appointment in Epic"]],
    q_d_adp: ["Live Call: ADP Referral", "Call Danielle again. She's tougher this time and pushes back twice.", ["She doesn't know her coworker gave her a free policy", "No walk-through on this one. You already know the steps"]],
    q_d_pre: ["Live Call: Pre-Submit", "Tasha started an application online and never finished it.", ["Showing only one lead type with the Map Legend", "Free benefits first, quotes after", "Booking it when the spouse is home"]],
    q_d_globe: ["Live Call: Globe Lapsed", "Earl used to have a Globe Life policy and let it go.", ["Telling him right away you're not a bill collector", "Booking it with his wife there"]],
    q_d_policy: ["Live Call: Policy Owner", "The Delgados already have a policy and haven't had a review in two years. Angie's husband, Ray, may answer.", ["The policy review call", "Answering “Why do you need to verify?”", "Booking it"]],
    q_appt: ["Live Calls: Set the Appointment", "When they can't do it right now, you book it. Every time.", ["Giving two times to pick from", "Getting the spouse there and an email", "Booking it in Epic through Chatter Feed"]],
    q_now: ["Live Calls: Start the Presentation Now", "When they're home, you start now. Keep them on the phone while you get into eApp.", ["Sending the lead to eApp from Epic", "Starting the presentation with the lead", "Reading the Company Introduction"]],
    q_e1: ["eApp: Open It and Start Presenting", "Rachel Miller has an appointment. Get her from Epic into eApp and present the first slides.", ["Finding your appointments", "The Customer and State Entry page", "Field training with your supervisor", "The first four slides"]],
    q_e2: ["eApp: Referrals", "Get the names, write the notes the right way, and give a gift.", ["Adding a referral", "The order your notes go in", "Where the spouse's number goes"]],
    q_e3: ["eApp: The Needs Survey", "Five steps about the family, their work, their home and their health.", ["Checking the height and weight chart", "Using the pay calculator", "Marking health questions correctly"]],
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
    const info = p => p === "g" ? ["Walk through it", "We outline each click and fill in the answers. Nothing is scored."] : p === "solo" ? ["On your own", "No outlines. Pass with 80 or better."] : [P.filter(x => x !== "g").length > 1 ? `On your own: call ${WHO[p]}` : "On your own", `A live AI client answers. Use a headset if you have one. Pass with ${passOf(LIVE[id])} or better.`];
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
