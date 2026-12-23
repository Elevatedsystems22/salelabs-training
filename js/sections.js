/* =========================================================
   PRACTICE BY SECTION
   Loaded after js/call-assist.js. Adds:
   - the hands-on eApp lesson (a practice copy of the real screens, in the real order)
   - live drills with the AI client for Rapport & Notes, Referrals, and the Close
   - script role-plays that cover one section at a time
   - the eApp "Add Leads" form on every practice call and exam
   ========================================================= */
(() => {
  const K = window.__CA, { openPanel, closePanel, room, ls, CA, LEADS } = K;
  const slide = id => `${ASSET_BASE}slides/${id}.png`;
  const digits = t => String(t || "").replace(/\D/g, "");
  const low = t => String(t || "").toLowerCase();
  const has = (text, w) => new RegExp("\\b" + String(w).toLowerCase().replace(/[^a-z0-9 ]/g, "") + "\\b").test(low(text).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " "));

  const css = document.createElement("style");
  css.textContent = `
  .ea { background: #c1d7e6; border: 1px solid #8fa9bd; border-radius: 10px; overflow: hidden; color: #111; font-size: 13.5px; } .ea * { box-sizing: border-box; }
  .ea-top { display: flex; align-items: center; gap: 12px; background: #fff; border-top: 8px solid #1d3f69; padding: 8px 14px; } .ea-top b { font-size: 19px; color: #1d3f69; } .ea-prac { background: #ffe94d; color: #a3271c; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 4px; letter-spacing: .05em; } .ea-top .sp { flex: 1; }
  .ea button { font: inherit; cursor: pointer; } .ea-tab { border: 0; background: #a9bfd3; border-radius: 10px 10px 0 0; padding: 6px 12px; font-weight: 700; font-size: 12px !important; color: #10253c; }
  .ea-body { padding: 16px; } .ea-win { background: #fff; border: 1px solid #1d3f69; border-radius: 4px; max-width: 860px; margin: 0 auto; } .ea-win > h3 { margin: 0; background: #1d3f69; color: #fff; padding: 7px 10px; font-size: 14.5px; } .ea-in { padding: 14px; }
  .ea-b { border: 0; border-radius: 3px; padding: 8px 14px; color: #fff; background: #1d3f69; } .ea-b.or { background: #f0703a; } .ea-b.bl { background: #3f83c4; } .ea-b.gr { background: #5cb85c; } .ea-b.gy { background: #b9bdc2; color: #222; } .ea-foot { display: flex; justify-content: space-between; gap: 10px; margin-top: 14px; }
  .ea-g { display: grid; gap: 10px 12px; grid-template-columns: repeat(6, minmax(0, 1fr)); align-items: end; } .ea-f { display: flex; flex-direction: column; gap: 3px; font-weight: 700; font-size: 12.5px; min-width: 0; } .ea-f input, .ea-f select { font: 400 13.5px inherit; font-family: inherit; padding: 6px 7px; border: 1px solid #9aa5b1; border-radius: 3px; width: 100%; min-width: 0; background: #fff; color: #111; }
  .ea .bad, .ea .bad input, .ea .bad select { border-color: #c81e1e !important; background: #fff1f1; } .ea-r { display: flex; gap: 10px; font-weight: 400; padding: 5px 0; flex-wrap: wrap; } .ea-r label { display: flex; gap: 4px; align-items: center; } .ea-r input { width: auto; } .ea-r b { white-space: nowrap; } .ea-r.bad { border-radius: 4px; outline: 2px solid #c81e1e; }
  .ea h4 { margin: 16px 0 8px; color: #1d3f69; font-size: 14px; } .ea h4:first-child { margin-top: 0; } .ea-steps { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin-bottom: 14px; } .ea-steps span { border: 1px solid #ddd; background: #f6f6f6; color: #8a8f96; padding: 7px 8px; font-size: 11.5px; } .ea-steps span b { display: block; font-size: 13px; } .ea-steps .on { background: #ee4b0e; color: #fff; } .ea-steps .ok { background: #23661f; color: #fff; }
  .ea table { width: 100%; border-collapse: collapse; font-size: 13px; } .ea th { background: #1d3f69; color: #fff; padding: 7px 8px; text-align: left; } .ea td { padding: 8px; border-bottom: 1px solid #ddd; } .ea tr.pick { cursor: pointer; } .ea tr.sel td { background: #bfd8da; } .ea tr.bad td { background: #fff1f1; }
  .ea-slide { max-width: 800px; margin: 0 auto; background: #3a3a3a; } .ea-slide img { display: block; width: 100%; } .ea-slide div { display: flex; justify-content: center; gap: 10px; padding: 6px; } .ea-menu { max-width: 300px; margin: 10px auto; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #1d3f69; } .ea-menu h3 { margin: 0; background: #1d3f69; color: #fff; text-align: center; padding: 9px; font-size: 15px; } .ea-menu button { display: block; width: 100%; text-align: left; border: 0; border-top: 1px solid #fff; background: #1d3f69; color: #fff; padding: 8px 12px; } .ea-menu button.sub { background: #fff; color: #222; padding-left: 26px; }
  .ea-pop { position: absolute; inset: 0; background: rgba(0,0,0,.5); display: grid; place-items: start center; padding-top: 60px; } .ea-pop > div { background: #fff; width: min(420px, 92%); border-radius: 4px; overflow: hidden; } .ea-pop h3 { margin: 0; background: #1d3f69; color: #fff; padding: 9px 12px; font-size: 14px; min-height: 34px; } .ea-err { color: #b01818; font-size: 12.5px; margin: 8px 0 0; font-weight: 600; }
  .ea-say { display: flex; flex-direction: column; gap: 4px; background: var(--bg); border-left: 4px solid #8a96a8; border-radius: 0 12px 12px 0; padding: 12px 16px; margin: 12px 0; } .ea-say p { margin: 0; font-size: 17px; line-height: 1.45; } .ea-say b { color: var(--accent); } .ea-say .linkbtn { align-self: flex-start; font-size: 13px; }
  .sec-call #eappBtn, .sec-call #refsBtn, .sec-call #prevSlide, .sec-call #nextSlide, .sec-call #shareBtn { display: none !important; }
  .al { text-align: left; width: 100%; } .al .ea-win { max-width: none; } .al .ea-g { grid-template-columns: repeat(6, minmax(0, 1fr)); } .al-rule { font-size: 12.5px; color: #24405f; background: #eef4fb; border-radius: 6px; padding: 7px 10px; margin: 10px 0 0; line-height: 1.4; }
  .sec-pick { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; } .sec-pick .fam { text-align: left; }
  @media (max-width: 760px) { .ea-g { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } .ea-g > * { grid-column: auto / span 1 !important; } .ea-steps { grid-template-columns: 1fr 1fr; } }`;
  document.head.appendChild(css);

  /* ---------- notes in the agency's order ---------- */
  const STATUS = /\b(married|single|engaged|dating|divorced|widowed|separated|with)\b/i, NOKIDS = /\b(no|0|zero) (kids?|children)\b|\bkids? (are )?(grown|none)\b/i, WORK = /\b(works?|working|retired|owns?|employed|unemployed|job|stay(s|ing)?[- ]at[- ]home|student|runs?|drives?|driver|teach(es|er)?|nurses?|cna|manages?|manager|weld(s|er)?|self[- ]employed|business|disabled|at the|for the|military|army|navy)\b/i, OFF = /\boff\b|\b\d{1,2}(:\d\d)?\s*(am|pm)\b|\banytime\b|\bany time\b/i;
  function readNotes(n, p) {
    const t = String(n || ""), l = low(t), at = re => { const m = t.match(re); return m ? m.index : -1; };
    const kids = (p && p.kids) || [];
    const pos = { status: at(STATUS), kids: kids.length ? kids.map(k => l.indexOf(low(k))).filter(x => x >= 0).sort((a, b) => a - b)[0] : at(NOKIDS), work: at(WORK), off: at(OFF) };
    if (pos.kids === undefined) pos.kids = -1;
    if (pos.kids < 0 && !p) pos.kids = at(/\bkids?\b|\bson\b|\bdaughter\b|\bchildren\b/i);
    if (pos.work >= 0 && pos.off >= 0 && pos.off <= pos.work) { const later = t.slice(pos.work).search(OFF); if (later >= 0) pos.off = pos.work + later; }
    const found = ["status", "kids", "work", "off"].filter(k => pos[k] >= 0), order = found.every((k, i) => !i || pos[k] > pos[found[i - 1]]);
    return { pos, found, order, allKids: kids.every(k => l.includes(low(k))), spouse: !p || !p.spouse || has(t, p.spouse) };
  }
  const EXAMPLE = "Married to Julie, 2 kids (John and Susy), works at Austal, gets off at 4pm";

  /* =========================================================
     1. THE eAPP, START TO FINISH
     ========================================================= */
  const EID = "q_eapp";
  LEADS.miller = { name: "Rachel Miller", phone: "(251) 555-0150", leadType: "Accidental Death Policy", campaignType: "Referral", sponsor: "Keisha Moore", relationship: "Friend", spouse: "Drew", address: "Mobile, AL" };
  const REFS = [
    { first: "Derrick", last: "Miller", spouse: "Nikki", kids: ["Tyler", "Brooke"], work: "Austal", off: "4:30", cell: "2515550131", home: "2515550132", city: "Theodore", rel: /brother|uncle|in.?law/i },
    { first: "Shay", last: "Turner", spouse: "", kids: ["Zoe"], work: "dental", off: "5", cell: "2515550177", home: "", city: "Mobile", rel: /co.?worker|friend|work/i }
  ];
  let ea = null;
  const v = k => (ea && ea.v[k]) || "";
  const bad = k => ea.bad[k] ? "bad" : "";
  const I = (k, label, span, ph, dis) => `<label class="ea-f ${bad(k)}" style="grid-column:span ${span || 2}">${label}<input data-ev="${k}" value="${esc(v(k))}" placeholder="${ph || ""}" autocomplete="off" ${dis ? "disabled" : ""}></label>`;
  const S = (k, label, opts, span) => `<label class="ea-f ${bad(k)}" style="grid-column:span ${span || 2}">${label}<select data-ev="${k}"><option value="">--Select--</option>${opts.map(o => `<option ${v(k) === o ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
  const R = (k, label, opts, span) => `<div class="ea-f" style="grid-column:span ${span || 2}">${label}<div class="ea-r ${bad(k)}">${opts.map(o => `<label><input type="radio" name="${k}" data-er="${k}" value="${o}" ${v(k) === o ? "checked" : ""}>${o}</label>`).join("")}</div></div>`;
  const C = (k, label) => `<input type="checkbox" data-ec="${k}" ${v(k) ? "checked" : ""} aria-label="${esc(label)}">`;
  const B = (a, label, c) => `<button type="button" class="ea-b ${c || ""}" data-ea="${a}">${label}</button>`;
  const winBox = (t, body) => `<div class="ea-win">${t ? `<h3>${t}</h3>` : ""}<div class="ea-in">${body}</div></div>`;
  const slideBox = (img, next) => `<div class="ea-slide"><img src="${slide(img)}" alt="Presentation slide"><div>${B("prev", "⏮ Prev", "bl")}${next === "next" ? B("next", "Next ⏭", "bl") : ""}</div></div>${next === "cont" ? `<div class="ea-foot" style="max-width:800px;margin:10px auto 0"><span></span>${B("cont", "Continue", "or")}</div>` : ""}`;
  const steps = n => `<div class="ea-steps">${["Personal Information", "Employment Information", "Household Survey", "General Health Questions", "Medical Conditions"].map((t, i) => `<span class="${i + 1 === n ? "on" : i + 1 < n ? "ok" : ""}"><b>Step ${i + 1}</b>${t}</span>`).join("")}</div>`;
  const phase = n => `<div class="ea-pop"><div><h3></h3><div class="ea-in">Who will complete Phase ${n}?<div class="ea-r ${bad("ph")}"><label><input type="radio" name="ph" data-er="ph" value="Trainer" ${v("ph") === "Trainer" ? "checked" : ""}>Trainer</label><label><input type="radio" name="ph" data-er="ph" value="Trainee" ${v("ph") === "Trainee" ? "checked" : ""}>Trainee</label></div><div class="ea-foot"><span></span>${B("cont", "Continue")}</div></div></div></div>`;
  const phCheck = () => v("ph") !== "Trainee" ? [["ph", "You're doing this part, so pick Trainee."]] : [];
  const need = (k, ok, msg) => ok ? [] : [[k, msg]];
  const date = (k, d, who) => need(k, digits(v(k)) === digits(d), `Check ${who}'s date of birth. Type it as MM/DD/YYYY.`);
  const ht = t => digits(t).replace(/^(\d)(\d)$/, "$10$2");
  const tableHTML = rows => `<table><thead><tr><th>Coverage</th><th>Coverage Needed</th><th>Existing Coverage</th><th>Need</th><th>Amount</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const refForm = n => {
    const pre = "r" + n, done = REFS.slice(0, n);
    return `<div class="al"><div class="ea-win"><h3>Add Leads</h3><div class="ea-in">${done.length ? `<table><thead><tr><th>#</th><th>Name</th><th>Relation</th><th>Phone</th></tr></thead><tbody>${done.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(v("r" + i + "first") + " " + v("r" + i + "last"))}</td><td>${esc(v("r" + i + "rel"))}</td><td>${esc(v("r" + i + "cell"))}</td></tr>`).join("")}</tbody></table>` : ""}
      <h4>Person ${n + 1}</h4><div class="ea-g">${I(pre + "first", "* Primary First Name")}${I(pre + "last", "* Primary Last Name")}${I(pre + "spouse", "Spouse First Name")}${I(pre + "cell", "** Cell")}${I(pre + "home", "** Home")}<div class="ea-f" style="grid-column:span 2">Lead Type<span style="font-weight:400;padding:6px 0">Accidental Death</span></div>${I(pre + "city", "* City")}${S(pre + "state", "* State", ["AL", "FL", "GA", "MS", "SC", "TN"])}${I(pre + "zip", "Zip Code")}${I(pre + "notes", "Notes", 6)}<label class="ea-f" style="grid-column:span 3">* Referred By<input value="RACHEL MILLER" disabled></label>${I(pre + "rel", "* Relationship", 3)}</div>
      <p class="al-rule"><b>Notes order, every time:</b> relationship status and spouse, kids' names, where they work, what time they get off.<br>Example: ${EXAMPLE}</p>
      <div class="ea-foot"><b style="color:#b01818">Most individuals sponsor an average of 10 people</b><span>${B("stop", "Continue Presentation", "bl")} ${B("add", "Next Lead", "or")}</span></div></div></div></div>`;
  };
  const refCheck = n => {
    const r = REFS[n], p = "r" + n, e = [], nt = readNotes(v(p + "notes"), r);
    e.push(...need(p + "first", low(v(p + "first")).trim() === low(r.first), "First name: " + r.first + "."), ...need(p + "last", low(v(p + "last")).trim() === low(r.last), "Last name: " + r.last + "."));
    if (r.spouse) e.push(...need(p + "spouse", low(v(p + "spouse")).trim() === low(r.spouse), "Put the spouse's first name in Spouse First Name."));
    e.push(...need(p + "cell", digits(v(p + "cell")) === r.cell, "Cell is the referral's own number."));
    if (r.home) e.push(...need(p + "home", digits(v(p + "home")) === r.home, "The spouse's number goes in Home. It's still one referral, not two."));
    e.push(...need(p + "city", has(v(p + "city"), r.city), "City: " + r.city + "."), ...need(p + "state", v(p + "state") === "AL", "Pick the state."), ...need(p + "rel", r.rel.test(v(p + "rel")), "How do they know each other?"));
    if (nt.found.length < 4 || !nt.allKids || !nt.spouse) { const miss = [(nt.pos.status < 0 || !nt.spouse) && "relationship status and spouse", (nt.pos.kids < 0 || !nt.allKids) && "kids' names", nt.pos.work < 0 && "where they work", nt.pos.off < 0 && "what time they get off"].filter(Boolean); e.push([p + "notes", "Notes are missing: " + miss.join(", ") + "."]); }
    else if (!nt.order) e.push([p + "notes", "Put the notes in order: status and spouse, kids, work, time off."]);
    return e;
  };
  const RM = "Rachel", DM = "Drew";
  const SCREENS = [
    { p: "The lead was sent from EPIC. In eApp, open Individual eApp.", act: "ind", html: () => `<div class="ea-menu"><h3>Welcome</h3><button type="button" data-ea="lang">▸ Language</button><button type="button" data-ea="ind">▸ Individual eApp</button><button type="button" data-ea="work">▸ Worksite eApp</button><button type="button" data-ea="tools">▸ Agent Tools</button></div>` },
    { p: "Press Start Presentation.", act: "start", html: () => `<div class="ea-menu"><h3>Welcome</h3><button type="button" data-ea="lang">▸ Language</button><button type="button" data-ea="ind">▾ Individual eApp</button><button type="button" class="sub" data-ea="start">Start Presentation</button><button type="button" class="sub" data-ea="exist">Existing Applications</button><button type="button" data-ea="work">▸ Worksite eApp</button><button type="button" data-ea="tools">▸ Agent Tools</button></div>` },
    { p: "Your sent lead is here. Click Rachel's row, then Start Presentation With Lead.", act: "with", no: { nolead: "That starts a blank presentation and you lose everything EPIC sent. Use Start Presentation With Lead." }, check: () => v("lead") ? [] : [["lead", "Click Rachel's row first."]],
      html: () => winBox("View Leads", `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${B("addlead", "Add Lead", "bl")}${B("with", "Start Presentation With Lead", "or")}${B("nolead", "Start Presentation No Lead", "or")}</div><table><thead><tr><th>Status</th><th>Name</th><th>Phone</th><th>Lead Type</th><th>City</th></tr></thead><tbody><tr class="pick ${v("lead") ? "sel" : ""} ${bad("lead")}" data-elead="1"><td>EPIC Appointment Booked</td><td>RACHEL MILLER</td><td>251 5550150</td><td>$3000 ADP Referral</td><td>MOBILE</td></tr></tbody></table>`) },
    { ca: 2, p: "Fill in Customer and State Entry. This is a real sale, it's virtual, and your supervisor Sam is on the call training you.", say: [[RM, "It's June 14th, 1990."]], act: "cont",
      html: () => winBox("", `<h4>Customer and State Entry</h4><div class="ea-g"><label class="ea-f" style="grid-column:span 2">First<input value="RACHEL" disabled></label><label class="ea-f" style="grid-column:span 1">MI<input disabled></label><label class="ea-f" style="grid-column:span 3">Last<input value="MILLER" disabled></label>${I("dob", "Date Of Birth", 3, "MM/DD/YYYY")}${R("gen", "Gender", ["Male", "Female"], 3)}<label class="ea-f" style="grid-column:span 3">State<input value="AL" disabled></label><label class="ea-f" style="grid-column:span 3">Lead Type<input value="$3000 ADP Referral" disabled></label><div class="ea-f" style="grid-column:span 6"><div class="ea-r ${bad("test")}"><label>${C("test", "Test Mode")} <b>Test Mode</b></label></div></div>${R("virt", "Is this a virtual sale?", ["Yes", "No"], 3)}${R("ft", "Is this Field Training?", ["Yes", "No"], 3)}${v("ft") === "Yes" ? `<label class="ea-f" style="grid-column:span 4">Agent Name &amp; Number<input value="${esc((store.name || "YOU").toUpperCase())}" disabled></label><div class="ea-f" style="grid-column:span 2">Trainer<div class="ea-r ${bad("tr1")}"><label>${C("tr1", "You are the trainer")}</label></div></div>${S("sup", "", ["SAM RIVERA (your supervisor)", "ALEX KIM", "JO PARK"], 4)}<div class="ea-f" style="grid-column:span 2"><div class="ea-r ${bad("tr2")}"><label>${C("tr2", "Second agent is the trainer")}</label></div></div>` : ""}</div><div class="ea-foot">${B("cancel", "Cancel", "gy")}${B("cont", "Continue")}</div>`),
      check: () => [].concat(date("dob", "06/14/1990", "Rachel"), need("gen", v("gen") === "Female", "Pick the gender."), need("test", !v("test"), "Test Mode is only for test runs. Leave it off for a real client."), need("virt", v("virt") === "Yes", "We sell virtually, so this is always Yes."), need("ft", v("ft") === "Yes", "Sam is on the call training you, so Field Training is Yes."), v("ft") === "Yes" ? need("sup", /SAM/.test(v("sup")), "Pick your supervisor, Sam.") : [], v("ft") === "Yes" ? need("tr2", v("tr2") && !v("tr1"), "Check Trainer next to Sam, not next to you.") : []) },
    { p: "You're the one presenting. Who will complete this phase?", act: "cont", check: phCheck, html: () => `<div style="height:260px">${phase(2)}</div>` },
    { ca: 3, p: "The company story. Read it from Call Assist, then press Next here.", act: "next", html: () => slideBox("1Ync7mS", "next") },
    { ca: 4, p: "Make Tomorrow Better. Read it, then Next.", act: "next", html: () => slideBox("mtb2026", "next") },
    { ca: 5, p: "Sports partnerships. Ask if they're a fan, then Next.", act: "next", html: () => slideBox("sports2026", "next") },
    { ca: 6, p: "The no-cost Accidental Death Policy. Get the yes, then Continue.", act: "cont", html: () => slideBox("ad2026", "cont") },
    { ca: 7, p: "Referral time. Rachel mentioned her brother-in-law during rapport. Type him in, then press Next Lead.", act: "add", no: { stop: "Keep going. Most people sponsor about 10, so ask “Who's next?”" }, say: [[RM, "Drew's brother, Derrick Miller. He's in Theodore, Alabama. His cell is 251-555-0131."], [RM, "He's married to Nikki. Her number's 251-555-0132."], [RM, "Two kids, Tyler and Brooke. He works at Austal and gets off at 4:30."]], html: () => refForm(0), check: () => refCheck(0) },
    { p: "Who's next? Type her in, then press Next Lead.", act: "add", no: { stop: "Add this one first. You never skip a name they give you." }, say: [[RM, "My friend, Shay Turner. 251-555-0177. She's here in Mobile."], [RM, "She's single. She has a daughter, Zoe."], [RM, "She works at the dental office and gets off at 5."]], html: () => refForm(1), check: () => refCheck(1) },
    { p: "You can offer one of these as a gift, like the Child Safe Kit. Press Continue to go on.", act: "cont", html: () => winBox("Choose an Introductory Offer", `<div style="display:grid;gap:8px;max-width:260px;margin:0 auto">${["Child Safe Kit", "Discount Card", "Med Facts Kit", "Memorial Guide", "Will Kit"].map(x => B("gift", x, "gr")).join("")}${B("cont", "Continue", "bl")}</div>`), soft: ["gift"] },
    { p: "You're still presenting. Who will complete Phase 3?", act: "cont", check: phCheck, html: () => `<div style="height:260px">${phase(3)}</div>` },
    { ca: 8, p: "A Word of Thanks. Read it, get a yes, then Continue.", act: "cont", html: () => slideBox("vb8IWWD", "cont") },
    { ca: 9, p: "The two kinds of life insurance. Next.", act: "next", html: () => slideBox("VRyZV9z", "next") },
    { ca: 10, p: "Term and whole life. Explain the hill, then Continue.", act: "cont", html: () => slideBox("kfqHNqL", "cont") },
    { ca: 11, p: "Needs Survey, Step 1. Type what they tell you, and check the height/weight chart before you press Next.", act: "next", say: [[RM, "I'm 5 foot 6, about 150. No, I don't smoke. Address is 418 Oak Ridge Drive, Mobile, 36608."], [DM, "Drew. February 3rd, 1988. 5'11\", 195. I still smoke, about a pack a week."], [RM, "Our daughter's Ava. September 9th, 2018. She's 4 foot even and 55 pounds."]],
      html: () => winBox("Needs Survey", steps(1) + `<h4>Primary: RACHEL MILLER</h4><div class="ea-g">${I("h1", "Height", 1, "5 06")}${I("w1", "Weight", 1)}${R("t1", "Tobacco in last 12 months?", ["Yes", "No"])}${I("zip", "Zip", 2)}${I("addr", "Address", 6)}</div><h4>Spouse</h4><div class="ea-g">${I("sf", "First", 2)}${I("sd", "Date Of Birth", 2, "MM/DD/YYYY")}${I("h2", "Height", 1)}${I("w2", "Weight", 1)}${R("t2", "Tobacco in last 12 months?", ["Yes", "No"], 3)}</div><h4>Children/Grandchildren</h4><div class="ea-g">${I("cf", "First", 2)}${I("cd", "Date Of Birth", 2, "MM/DD/YYYY")}${I("h3", "Height", 1)}${I("w3", "Weight", 1)}${R("cr", "Relationship", ["Child", "Grandchild"], 3)}</div><div class="ea-foot">${B("save", "Save", "or")}${B("next", "Next")}</div>`), soft: ["save"],
      check: () => [].concat(need("h1", ht(v("h1")) === "506", "Rachel is 5 ft 6. Type 5 06."), need("w1", digits(v("w1")) === "150", "Rachel's weight: 150."), need("t1", v("t1") === "No", "Rachel doesn't use tobacco, so No."), need("addr", /418/.test(v("addr")) && /oak/i.test(v("addr")), "Type the full address."), need("zip", digits(v("zip")) === "36608", "Check the zip."), need("sf", has(v("sf"), "drew"), "Spouse's first name."), date("sd", "02/03/1988", "Drew"), need("h2", ht(v("h2")) === "511", "Drew is 5 ft 11."), need("w2", digits(v("w2")) === "195", "Drew's weight: 195."), need("t2", v("t2") === "Yes", "Drew told you he smokes. That's a Yes. A wrong answer here can get a claim denied later."), need("cf", has(v("cf"), "ava"), "Child's first name."), date("cd", "09/09/2018", "Ava"), need("h3", ht(v("h3")) === "400" || digits(v("h3")) === "4", "Ava is 4 ft. Type 4 00."), need("w3", digits(v("w3")) === "55", "Ava's weight: 55."), need("cr", v("cr") === "Child", "Ava is their child."), need("chart", v("chart"), "You haven't checked the height/weight chart. It's at the top: Agent Resources.")) },
    { ca: 11, p: "Step 2, Employment. Rachel works for the school. Drew owns his business.", act: "next", say: [[RM, "I'm a teacher's aide for Mobile County Schools. I bring home 2,400 a month. I think I have some life insurance there, but I have no idea how much."], [DM, "I own Miller Lawn Care. I take home about 900 a week. Nothing through work, but I have a $50,000 term policy I pay for myself."]],
      html: () => winBox("Needs Survey", steps(2) + `<table><thead><tr><th></th><th>RACHEL</th><th>DREW</th></tr></thead><tbody>${[["Where are you currently employed?", "e"], ["Employer's Phone Number", "ph_"], ["Who is in charge of benefits where you work?", "b"], ["Monthly take home pay", "pay"], ["Life insurance through work", "lw"]].map(([t, k]) => `<tr><td>${t}</td>${[1, 2].map(n => `<td><div class="ea-f ${bad(k + n)}"><input data-ev="${k + n}" value="${esc(v(k + n))}" aria-label="${t}, ${n === 1 ? "Rachel" : "Drew"}">${k === "pay" ? `<button type="button" class="linkbtn" data-ecalc="${n}" style="font-size:12px;text-align:left">Paid weekly? Calculator</button>` : ""}</div></td>`).join("")}</tr>`).join("")}<tr><td>Any life insurance outside of work?</td><td colspan="2">${R("out", "", ["Yes", "No"])}</td></tr>${v("out") === "Yes" ? [["Whole Life", "wl"], ["Term Life", "tl"]].map(([t, k]) => `<tr><td>${t}</td>${[1, 2].map(n => `<td><div class="ea-f ${bad(k + n)}"><input data-ev="${k + n}" value="${esc(v(k + n))}" aria-label="${t}, ${n === 1 ? "Rachel" : "Drew"}"></div></td>`).join("")}</tr>`).join("") : ""}</tbody></table>${v("calc") ? `<div class="al-rule"><b>Income calculator (weekly to monthly)</b><br>Weekly pay <input id="eaWeek" style="width:90px;padding:5px" inputmode="numeric" aria-label="Weekly pay"> <button type="button" class="ea-b bl" data-ecalcok="1">OK</button></div>` : ""}<div class="ea-foot">${B("save", "Save", "or")}${B("next", "Next")}</div>`), soft: ["save"],
      check: () => [].concat(need("e1", /school|mobile/i.test(v("e1")), "Where does Rachel work?"), need("e2", /lawn|miller|self/i.test(v("e2")), "What does Drew do?"), need("ph_1", !digits(v("ph_1")), "Leave Employer's Phone Number blank."), need("ph_2", !digits(v("ph_2")), "Leave Employer's Phone Number blank."), need("b1", /^\s*h\.?r\.?\s*$|human/i.test(v("b1")), "Rachel has an employer, so put HR."), need("b2", /self/i.test(v("b2")), "Drew owns the business, so put Self."), need("pay1", Math.abs(+digits(v("pay1")) - 2400) < 5, "Rachel brings home $2,400 a month."), need("pay2", Math.abs(+digits(v("pay2")) - 3900) < 15, "Drew gave you a weekly number. Use the calculator: $900 a week."), need("lw1", v("lw1") !== "" && +digits(v("lw1")) === 0 && /0|none/i.test(v("lw1")), "She can't tell you a specific amount, so put 0. Tell her you'd rather she have too much than not enough."), need("lw2", v("lw2") !== "" && +digits(v("lw2")) === 0 && /0|none/i.test(v("lw2")), "Drew has none through work. Put 0."), need("out", v("out") === "Yes", "Drew pays for his own policy, so Yes."), v("out") === "Yes" ? need("tl2", +digits(v("tl2")) === 50000, "Drew's $50,000 policy is term. Put it under Term Life, in his column.") : []) },
    { ca: 11, p: "Step 3, Household.", act: "next", say: [[DM, "We own. We owe about 148,000, with 24 years left. Nothing that pays it off if one of us dies."], [RM, "We have checking at Regions, right here in town."]],
      html: () => winBox("Needs Survey", steps(3) + `<div class="ea-g">${R("own", "Do you currently rent or own?", ["Rent", "Own"], 6)}${v("own") === "Own" ? I("mb", "Mortgage Balance", 3) + I("my", "Years Remaining", 3) + R("mi", "Do you have insurance to pay off your mortgage in case of death?", ["Yes", "No"], 6) : ""}${R("bank", "Do you bank locally for checking?", ["Yes", "No"], 6)}${R("inf", "Inflation or non-inflation?", ["Inflation", "Non-Inflation"], 6)}</div><div class="ea-foot">${B("save", "Save", "or")}${B("next", "Next")}</div>`), soft: ["save"],
      check: () => [].concat(need("own", v("own") === "Own", "They have a mortgage, so Own."), v("own") === "Own" ? [].concat(need("mb", +digits(v("mb")) === 148000, "Use the real balance: $148,000."), need("my", +digits(v("my")) === 24, "24 years left."), need("mi", v("mi") === "No", "Drew said nothing pays it off.")) : [], need("bank", v("bank") === "Yes", "Regions is a local, brick-and-mortar bank."), need("inf", v("inf") === "Inflation", "Always leave it on Inflation.")) },
    { ca: 12, p: "Step 4, General Health. Read every question out loud and mark what they tell you.", act: "next", say: [[RM, "No cancer, no diabetes, nothing like that for me. I don't take anything."], [DM, "I take a pill for blood pressure. It stays around 130 over 80. My dad had a heart attack at 60."]],
      html: () => winBox("Needs Survey", steps(4) + `<table><thead><tr><th>Have you or Drew had any of the following:</th><th>RACHEL</th><th>DREW</th><th>Family History</th></tr></thead><tbody>${EAPP_HEALTH_Q.map((q, i) => `<tr class="${bad("hq" + i)}"><td>${q}</td><td>${C("q" + i + "a", q + " Rachel")}</td><td>${C("q" + i + "b", q + " Drew")}</td><td>${[1, 5, 6].includes(i) ? "" : C("q" + i + "f", q + " family history")}</td></tr>`).join("")}</tbody></table><div class="ea-foot">${B("save", "Save", "or")}${B("next", "Next")}</div>`), soft: ["save"],
      check: () => { const want = { q5b: 1, q4f: 1 }, e = []; EAPP_HEALTH_Q.forEach((q, i) => { const off = ["a", "b", "f"].filter(x => !!v("q" + i + x) !== !!want["q" + i + x]); if (off.length) e.push(["hq" + i, i === 5 ? "Drew takes medication, so check him on prescriptions." : i === 4 ? "Drew's dad had the heart attack. That's Family History." : i === 2 ? "130 over 80 is under 150/100, so this one isn't checked. His pill goes under prescriptions." : "Nobody told you that one. Only mark what they said."]); }); return e; } },
    { ca: 12, p: "Step 5, Medical Conditions. Neither of them has any of these.", act: "next", html: () => winBox("Needs Survey", steps(5) + `<table><tbody>${["Terminal Illness?", "Lou Gehrig's Disease (ALS)?", "Alzheimer's or Senile Dementia?", "Exclude Applicant?", "ALX (Modified Life)"].map((q, i) => `<tr class="${bad("m" + i)}"><td>${q}</td><td>${C("m" + i + "a", q + " Rachel")} RACHEL</td><td>${C("m" + i + "b", q + " Drew")} DREW</td></tr>`).join("")}</tbody></table><p class="al-rule">Not sure if someone qualifies? Check the underwriting guide in Agent Resources before you go on.</p><div class="ea-foot">${B("save", "Save", "or")}${B("next", "Next")}</div>`), soft: ["save"], check: () => [0, 1, 2, 3, 4].filter(i => v("m" + i + "a") || v("m" + i + "b")).map(i => ["m" + i, "They didn't tell you this. Uncheck it."]) },
    { ca: 13, p: "Final Expense. Read it, then Next.", act: "next", html: () => slideBox("zH21odE", "next") },
    { ca: 14, p: "Freedom of Choice. Read it, then Continue.", act: "cont", html: () => slideBox("lFkhsjG", "cont") },
    { ca: 15, p: "Go over the numbers and tie it down. Then Continue.", act: "cont", html: () => winBox("", `<h4>Final Expense</h4>` + tableHTML([["Primary: RACHEL MILLER", "$30,000 - WL", "$0", "$30,000", "$30,000"], ["Spouse: DREW MILLER", "$30,000 - WL", "$0", "$30,000", "$30,000"]]) + `<div class="ea-foot">${B("back", "Back")}${B("cont", "Continue")}</div>`) },
    { p: "Ava's coverage, Head Start, comes up here. You'll read the kids' script at College Education. Continue.", act: "cont", html: () => winBox("", `<h4>Head Start</h4>` + tableHTML([["Child: AVA MILLER", "$50,000 - WL", "$0", "$50,000", "$50,000"]]) + `<div class="ea-foot">${B("back", "Back")}${B("cont", "Continue")}</div>`) },
    { ca: 16, p: "Income Protection. Two years of each person's pay. Read it, then Continue.", act: "cont", html: () => winBox("", `<h4>Income Protection</h4>` + tableHTML([["Primary: RACHEL MILLER", "2 yrs - $57,600", "$0", "$57,600", "$58,000"], ["Spouse: DREW MILLER", "2 yrs - $93,600", "$50,000", "$43,600", "$44,000"]]) + `<div class="ea-foot">${B("back", "Back")}${B("cont", "Continue")}</div>`) },
    { ca: 17, p: "Mortgage Protection. Read it, then Continue.", act: "cont", html: () => winBox("", `<h4>Mortgage Protection</h4>` + tableHTML([["Primary: DREW MILLER", "$148,000", "$0", "$148,000", "$148,000"]]) + `<div class="ea-foot">${B("back", "Back")}${B("cont", "Continue")}</div>`) },
    { p: "You're closing this one. Who will complete Phase 4?", act: "cont", check: phCheck, html: () => `<div style="height:260px">${phase(4)}</div>` },
    { ca: 19, p: "Final Offer. Keep it simple. What do you say?", act: "say1", no: { say0: "Too much. Going line by line confuses them.", say2: "That's a yes-or-no question. Give them two options instead." }, html: () => winBox("Final Offer", `<table><tbody><tr><td>☑ Final Expense, Head Start, Income, Mortgage</td><td style="text-align:right"><b>Monthly Premium: $212.40</b></td></tr><tr><td></td><td style="text-align:right">Non-Inflation Option: $176.85</td></tr></tbody></table><h4>You say:</h4><div style="display:grid;gap:8px">${B("say0", "“So line one is $30,000 of whole life at…” (read every line)", "bl")}${B("say1", "“Option 1 is $212.40 a month. Option 2 is $176.85. Which works best for you?”", "bl")}${B("say2", "“Do you want to buy this today?”", "bl")}</div>`) }
  ];
  function eaSpeak() { const s = SCREENS[ea.i]; if (!s.say) return; const run = n => { if (!ea || ea.phase !== "run" || SCREENS[ea.i] !== s || !s.say[n]) return; objSay(s.say[n][0] === DM ? "Marcus" : "Tasha", s.say[n][1], () => run(n + 1)); }; run(0); }
  function eaView() {
    if (!ea) ea = { phase: "intro" };
    const m = MODULES.find(x => x.id === EID), best = (store.zoomSim || {})[EID];
    let h = `<div class="page wide"><div class="eyebrow">eApp practice</div><h1>${esc(m.title)}</h1>`;
    if (ea.phase === "run") {
      const s = SCREENS[ea.i], errs = Object.values(ea.bad);
      h += `<div class="zs-task"><div><span class="zs-num">Step ${ea.i + 1} of ${SCREENS.length}</span><b>${esc(s.p)}</b></div><div class="zs-meta"><span>Mistakes: <b>${ea.wrong}</b></span></div></div>${ea.flash ? `<div class="note w" role="alert">${esc(ea.flash)}</div>` : ""}
        ${s.say ? `<div class="ea-say">${s.say.map(l => `<p><b>${l[0]}:</b> ${esc(l[1])}</p>`).join("")}<button type="button" class="linkbtn" data-eagain="1">Hear it again</button></div>` : `<div style="height:12px"></div>`}
        ${errs.length ? `<div class="warn" role="alert"><b>Fix ${errs.length === 1 ? "this" : "these " + errs.length} first</b><ul style="margin:6px 0 0;padding-left:20px">${errs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
        <div class="ea"><div class="ea-top"><b>eApp</b><span class="ea-prac">PRACTICE COPY</span><span class="sp"></span><button type="button" class="ea-tab" data-ea="res">⊕ Agent Resources</button></div><div class="ea-body" style="position:relative">${v("resopen") ? `<div class="al-rule" style="margin:0 0 12px"><b>Agent Resources</b><br><button type="button" class="linkbtn" data-echart="1">Height/Weight Build Chart</button> · <button type="button" class="linkbtn" data-eguide="1">Underwriting guide</button>${v("chart") ? `<br>Checked. In the real eApp the chart opens here: find their height and make sure their weight is inside the range.` : ""}</div>` : ""}${s.html()}</div></div>
        <div class="row" style="margin-top:14px"><button class="btn secondary" id="eaStop" type="button">Stop</button></div>`;
    } else if (ea.phase === "done") h += `<div class="result-banner ${ea.pass ? "pass" : "fail"}"><div class="row spread"><div class="big">${ea.pass ? "Passed" : "Not yet"}</div><div class="big">${ea.score}</div></div><p>${ea.pass ? "You took a family from EPIC to the final offer, with every field right." : "You finished it. Run it again and aim for fewer mistakes."}</p></div>
      ${ea.log.length ? `<div class="card"><h2>What to remember</h2><ul>${[...new Set(ea.log)].slice(0, 10).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}<div class="card"><h2>After they pick an option</h2><p>Press <b>Next</b> to go to <b>Payment Information</b> and add their bank draft. Read the routing and account numbers back to them. Never practice with anyone's real bank information.</p></div>
      <div class="row"><button class="btn ${ea.pass ? "secondary" : ""}" id="eaStart" type="button">Run it again</button><button class="btn ${ea.pass ? "" : "secondary"}" data-go="module" data-id="${EID}" type="button">Back to the lesson</button></div>`;
    else h += `<p class="lead">You'll take the Miller family through the whole eApp: start with the lead, collect referrals, fill in the Needs Survey, and present the final offer. Call Assist stays open beside it, like a real call. Plan on 15 minutes.</p>
      ${room() ? "" : `<div class="warn"><b>Use a computer for this one</b>The eApp runs on a computer. Open your invite link there and pick up where you left off.</div>`}
      <div class="card"><p>Rachel and Drew tell you their answers out loud, and you type them. If something's wrong, it shows you why. Pass with 80 or better.${best ? ` Your best: ${best.best}.` : ""}</p><div class="row"><button class="btn" id="eaStart" type="button" ${room() ? "" : "disabled"}>Start</button><button class="btn secondary" data-go="module" data-id="${EID}" type="button">Back to the lesson</button></div></div>`;
    return h + `</div>`;
  }
  function eaMiss(msg) { ea.wrong++; ea.flash = msg; ea.log.push(msg); render(); }
  function eaAct(a) {
    const s = SCREENS[ea.i]; ea.flash = "";
    if (a === "res") { ea.v.resopen = !ea.v.resopen; render(); return; }
    if ((s.soft || []).includes(a)) { ea.flash = a === "gift" ? "Good choice. Press Continue when you're ready." : "Saved."; render(); return; }
    if (a === "prev" || a === "back") { ea.flash = "That goes back. For now, keep moving forward."; render(); return; }
    if (a !== s.act) return eaMiss((s.no && s.no[a]) || "Not that one. " + s.p);
    const w = K.win(), sec = w && w.section();
    if (s.ca != null && CA.page && sec != null && sec !== s.ca) { const opt = document.getElementById("caFrame").contentDocument.querySelector(`#p-jump option[value="${s.ca}"]`); ea.flash = `Keep Call Assist with you. ${sec < s.ca ? "Press Next there" : "Use its menu"} until it says “${opt ? opt.textContent : ""}”, then press this again.`; render(); return; }
    const e = s.check ? s.check() : [];
    ea.bad = Object.fromEntries(e);
    if (e.length) { ea.wrong += 1; e.forEach(x => ea.log.push(x[1])); render(); return; }
    ea.v.ph = ""; ea.v.resopen = false; ea.i++;
    if (ea.i >= SCREENS.length) return eaDone();
    render(); eaSpeak();
  }
  function eaDone() {
    ea.score = Math.max(0, 100 - ea.wrong * 4); ea.pass = ea.score >= 80; ea.phase = "done";
    record(EID, ea.pass, ea.score); closePanel(); render();
  }
  function record(id, pass, score, extra) {
    if (!store.zoomSim) store.zoomSim = {};
    const prev = store.zoomSim[id] || {};
    store.zoomSim[id] = Object.assign({}, prev, { pass: !!(prev.pass || pass), best: Math.max(prev.best || 0, score), tries: (prev.tries || 0) + 1, at: new Date().toISOString() }, extra || {});
    save(); try { notify("section_practice", { module: id, score, passed: !!pass }); } catch (e) {} checkModuleDone(id);
  }
  function eaStart() { ea = { phase: "run", i: 0, v: {}, bad: {}, wrong: 0, flash: "", log: [] }; openPanel("present", LEADS.miller, { type: "zoom", onReady: () => { const w = K.win(); if (w) w.go(2); } }); render(); }
  function eaBind() {
    const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
    on("eaStart", eaStart); on("eaStop", () => { ea = { phase: "intro" }; closePanel(); render(); });
    if (!ea || ea.phase !== "run") return;
    const eaBox = document.querySelector("#main .ea"); if (eaBox) ["input", "change"].forEach(t => eaBox.addEventListener(t, e => { const b = e.target.closest(".bad"); if (b) { b.classList.remove("bad"); b.querySelectorAll(".bad").forEach(x => x.classList.remove("bad")); } const d = e.target.dataset; delete ea.bad[d.ev || d.er || d.ec]; }, true));
    const q = s => document.querySelectorAll("#main " + s);
    q("[data-ev]").forEach(x => { x.oninput = () => { ea.v[x.dataset.ev] = x.value; }; x.onchange = x.oninput; });
    q("[data-er]").forEach(x => x.onchange = () => { ea.v[x.dataset.er] = x.value; if (["ft", "out", "own"].includes(x.dataset.er)) keepScroll(); });
    q("[data-ec]").forEach(x => x.onchange = () => { ea.v[x.dataset.ec] = x.checked; });
    q("[data-ea]").forEach(x => x.onclick = () => eaAct(x.dataset.ea));
    q("[data-elead]").forEach(x => x.onclick = () => { ea.v.lead = 1; ea.bad = {}; keepScroll(); });
    q("[data-echart]").forEach(x => x.onclick = () => { ea.v.chart = 1; keepScroll(); });
    q("[data-eguide]").forEach(x => x.onclick = () => { ea.flash = "In the real eApp, the underwriting guide opens here."; keepScroll(); });
    q("[data-eagain]").forEach(x => x.onclick = eaSpeak);
    q("[data-ecalc]").forEach(x => x.onclick = () => { ea.v.calc = x.dataset.ecalc; keepScroll(); const w = document.getElementById("eaWeek"); if (w) w.focus(); });
    q("[data-ecalcok]").forEach(x => x.onclick = () => { const n = +digits(document.getElementById("eaWeek").value); if (n) ea.v["pay" + ea.v.calc] = "$" + Math.round(n * 52 / 12).toLocaleString("en-US"); ea.v.calc = ""; keepScroll(); });
  }
  function keepScroll() { const m = $("#main"), y = m ? m.scrollTop : 0, wy = window.scrollY; render(); if (m) m.scrollTop = y; window.scrollTo(0, wy); }

  /* =========================================================
     2. LIVE SECTION DRILLS (AI client, out loud)
     ========================================================= */
  const P = (first, last, rel, status, spouse, kids, work, off, city, n) => ({ first, last, rel, status, spouse, kids, work, off, city, cell: "251-555-01" + n, home: spouse ? "251-555-01" + (n + 1) : "" });
  const PEOPLE = {
    brooks: [P("Gloria", "Brooks", "her mom", "widowed", "", [], "retired", "anytime after 10 AM", "Prichard", 20), P("Renee", "Hill", "her sister", "married", "Terrence", ["Jordan", "Caleb"], "works at a bank", "5 PM", "Mobile", 22), P("Monique", "King", "her friend from church", "engaged", "Malik", ["Micah"], "works at a hair salon", "6 PM", "Mobile", 24)],
    johnson: [P("Carol", "Bishop", "Tasha's mom", "married", "Walter", [], "retired", "anytime", "Mobile", 30), P("Derrick", "Johnson", "Marcus's brother", "married", "Nikki", ["Tyler", "Brooke"], "works at the paper plant", "4:30 PM", "Theodore", 32), P("Shay", "Turner", "Tasha's coworker", "single", "", ["Zoe"], "works at the dental office", "5 PM", "Mobile", 34)],
    whitaker: [P("Michael", "Whitaker", "their son", "married", "Jenna", ["Brody", "Ella"], "works at the port", "5:30 PM", "Mobile", 40), P("Karen", "Dunn", "their daughter", "married", "Scott", [], "works at a school", "3:30 PM", "Pensacola", 42), P("James", "Pratt", "Linda's brother", "divorced", "", [], "works at Home Depot", "3 PM", "Saraland", 44)],
    delgado: [P("Monica", "Reyes", "Angie's sister", "married", "Chris", ["Isabella"], "is a nurse at the hospital", "5 PM", "Fairhope", 50), P("Luis", "Vega", "Ray's foreman", "married", "Ana", ["Diego", "Mia"], "works for their HVAC company", "4 PM", "Daphne", 52), P("Elena", "Delgado", "Ray's mom", "widowed", "", [], "retired", "anytime", "Mobile", 54)],
    boone: [P("Cody", "Boone", "his brother", "engaged", "Lacey", [], "runs a crane at the port", "3:30 PM", "Grand Bay", 60), P("Hank", "Dorsey", "his hunting buddy", "married", "Kim", ["Cole"], "welds at the shipyard", "3:30 PM", "Theodore", 62), P("Donna", "Boone", "his mom", "married", "Gary", [], "retired", "anytime", "Irvington", 64)]
  };
  const peopleText = id => PEOPLE[id].map(p => `- ${p.first} ${p.last}, ${p.rel}, lives in ${p.city}. ${p.status}${p.spouse ? " to " + p.spouse : ""}. ${p.kids.length ? "Kids: " + p.kids.join(" and ") : "No kids at home"}. ${p.first} ${p.work}; ${/anytime/.test(p.off) ? "free " + p.off : "gets off at " + p.off}. Cell ${p.cell}${p.home ? `; ${p.spouse}'s number ${p.home}` : ""}.`).join("\n");
  const SEC = {
    rapport: { id: "q_form", name: "Rapport & Notes", step: 1, goal: ["Work through Family, Occupation, Recreation, Me. One question at a time.", "React to what they say, then ask a follow-up about it.", "Type every name in Call Assist, under the right box. You'll need them for referrals."], end: "Press End call after 4 to 6 minutes, once you have at least 3 names.",
      greet: f => [[f.speakers[0], f.speakers.length > 1 ? "Hey! Yeah, we can hear you fine." : "Hey! Yeah, I can hear you fine."]],
      rule: f => `THIS IS A SHORT PRACTICE: RAPPORT ONLY. These rules OVERRIDE everything above about closing, objections and buying.
- The agent is only getting to know you: family, work, what you do for fun, what you have in common. Nothing is being presented or sold. Raise no objections. Always end with decision=none.
- People in your life (use these exact names):
${peopleText(f.id)}
- Bring these people up by first name, one at a time, only when a question leads there. Say one detail and stop, so a good agent has something to follow up on.
- ${rp.secStyle === "quiet" ? "STYLE TODAY: quiet and guarded. Answer in 1 to 6 words. Only open up (a full sentence, a name, a story) after the agent reacts to something you actually said and asks a follow-up about it. If they fire questions like a form, get shorter." : "STYLE TODAY: friendly. Answer in a sentence or two."}
- If they try to present or sell, say you'd rather they finish getting to know you.` },
    refs: { id: "q_refs", name: "Collecting Referrals", step: 7, goal: ["Open with the script: gift the no-cost benefit, start with their beneficiary.", "Use your rapport notes: “You mentioned your sister Renee…”", "For each person: married and spouse's name, kids and the child safe kit, where they work and what time they get off.", "Their number goes in Cell, the spouse's in Home."], end: "Get at least 3 people, then press End call.",
      greet: f => [[f.speakers[0], "Okay, that no-cost policy sounds good. What's next?"]],
      rule: f => `THIS IS A SHORT PRACTICE: COLLECTING REFERRALS ONLY. These rules OVERRIDE everything above about closing, objections, buying and how many names to give.
- Rapport is done and the agent just set up your no-cost Accidental Death policy. Raise no buying objections. Always end with decision=none.
- These are the ONLY people you refer. Use these exact details:
${peopleText(f.id)}
- The first one listed is your beneficiary.
- Give ONE person at a time: first and last name and how you know them. Then wait. Say a detail (phone, city, married, spouse, kids, work, time off) only when asked for it. If they ask two things at once, answer both, short.
- Asked for the kids' names with no reason? Hesitate until they mention the child safe kit.
- Asked "who's next?" with no hint, give the second person, then say you can't think of anyone else. If the agent brings up someone you know by name or relationship, say "Oh yeah, good idea" and give them.
- Speak phone numbers slowly.` },
    close: { id: "q_close", name: "The Close", step: 19, goal: ["Recap their plan in one breath.", "Two options, two prices. Then stop talking.", "When they push back, open Objections in Call Assist, read it, and ask which option works best again."], end: "Keep going until they choose an option or say no.",
      greet: f => [[f.speakers[0], "Okay. So what does all this come out to?"]],
      rule: f => `THIS IS A SHORT PRACTICE: THE CLOSE ONLY. Everything before it is done: rapport, the company, the needs survey and every benefit. You already agreed you see the need. The agent starts at the final offer.
- Follow the closing, objection and budget rules above exactly. Raise your objections one at a time.
- If the agent reads a long list of coverages or numbers instead of two simple options, get confused and say so.` }
  };
  const bySec = id => Object.keys(SEC).find(k => SEC[k].id === id);
  let secStarting = false, sd = null;
  const oPU = practiceUnlocked, oCO = callOpen;
  practiceUnlocked = function () { return secStarting || oPU(); };
  callOpen = function (f, fm) { return secStarting || oCO(f, fm); };
  const formKey = lead => "l:form:" + digits(lead.phone).slice(-10);
  const readForm = lead => { try { return JSON.parse(localStorage.getItem("catrain:" + formKey(lead)) || "null") || {}; } catch (e) { return {}; } };

  async function startSection(kind, famId, style) {
    const fam = FAMILIES.find(f => f.id === famId), s = SEC[kind];
    if (needChrome(() => startSection(kind, famId, style))) return;
    const gate = await allowStart("drill", { required: !moduleDone(s.id) }); if (!gate) return;
    secStarting = true;
    const lead = K.leadFor(fam);
    try { startCall(fam, "practice", "tele"); } finally { secStarting = false; }
    if (!rp) return;
    rp.sec = kind; rp.secStyle = style; rp.planned = []; rp.useId = gate.useId; rp.creditKind = gate.used;
    if (kind === "refs") rp.current = REF_STEP;
    if (kind === "refs") { const saved = (store.formNotes || {})[famId]; const f = saved && /[a-z]/i.test(Object.values(saved).join("")) ? saved : { family: PEOPLE[famId].map(p => `${p.first} (${p.rel.replace(/^(her|his|their|Tasha's|Marcus's|Angie's|Ray's|Linda's) /, "")}, ${p.city})`).join("\n"), occupation: "", recreation: "", me: "", additional: "" }; ls(formKey(lead), f); }
    if (room()) { closePanel(); toolOpenAt = null; openTool(); }
    render();
  }
  CA.openSection = () => { const lead = K.leadFor(rp.fam), s = SEC[rp.sec]; openPanel("present", lead, { type: "phone", keepNotes: rp.sec !== "rapport" || rp.secOpened, onReady: () => { const w = K.win(); if (w) w.go(s.step); } }); rp.secOpened = true; };

  const oPrompt = familyPrompt;
  familyPrompt = function (kind) { const t = oPrompt(kind); return rp && rp.sec ? t.replace("TRANSCRIPT SO FAR:", () => SEC[rp.sec].rule(rp.fam) + "\n\nTRANSCRIPT SO FAR:") : t; };
  const oLive = goLive;
  goLive = function () {
    if (!rp || !rp.sec) return oLive();
    const id = rp.fam.id, keep = TELE_GREETINGS[id]; TELE_GREETINGS[id] = SEC[rp.sec].greet(rp.fam);
    try { oLive(); } finally { TELE_GREETINGS[id] = keep; }
    rp.msgs[0] && (rp.msgs[0].text = `${SEC[rp.sec].name} practice with ${rp.fam.name}.`);
  };
  const oView = callView;
  callView = function () {
    let h = oView(); if (!rp || !rp.sec) return h;
    const s = SEC[rp.sec];
    return h.replace(/<div class="mside-body">[\s\S]*?<\/div><\/aside>/, m => rp.panel === "transcript" ? m : `<div class="mside-body"><div class="mpanel"><h4>${s.name}</h4><ul class="msmall" style="margin:0;padding-left:18px;display:grid;gap:6px">${s.goal.map(g => `<li>${esc(g)}</li>`).join("")}</ul></div><div class="mpanel"><p class="msmall" style="margin:0"><b>${esc(s.end)}</b></p></div></div></aside>`)
      .replace(/PRACTICE · PHONE PRESENTATION \(PHONE ONLY\)/, "PRACTICE · " + s.name.toUpperCase()).replace(/Phone presentation · /, s.name + " · ");
  };
  const oAfterC = afterCallRender;
  afterCallRender = function () {
    oAfterC(); if (!rp || !rp.sec) return;
    if (rp.phase === "lobby") { const b = $("#lobbyBack"); if (b) b.onclick = () => { const id = SEC[rp.sec].id; refundCredit(rp); rp = null; toolOpenAt = null; view = { name: "zoomsim", id }; render(); }; return; }
    const e = $("#endBtn"); if (e) e.onclick = () => confirmModal("Done with this one?", "End the practice and get your score?", "End and grade", finishCall);
  };
  const oRenderS = render;
  render = function () { const r = oRenderS.apply(this, arguments); document.body.classList.toggle("sec-call", !!(view.name === "call" && rp && rp.sec)); return r; };

  /* ---------- scoring ---------- */
  const famSaid = r => r.msgs.filter(m => m.who === "family").map(m => m.text).join(" "), agSaid = r => r.msgs.filter(m => m.who === "agent").map(m => m.text).join(" ");
  function scoreNotes(r, form) {
    const heard = PEOPLE[r.fam.id].filter(p => has(famSaid(r), p.first)), all = Object.values(form).join(" ");
    const items = heard.map(p => ({ label: `${p.first} (${p.rel})`, ok: has(all, p.first) }));
    return { items, names: items.filter(x => x.ok).length, work: /[a-z]/i.test(form.occupation || ""), fun: /[a-z]/i.test(form.recreation || ""), pct: Math.round((items.length ? items.filter(x => x.ok).length / items.length : 0) * 70 + (/[a-z]/i.test(form.occupation || "") ? 15 : 0) + (/[a-z]/i.test(form.recreation || "") ? 15 : 0)) };
  }
  function scoreRefs(r) {
    const said = famSaid(r);
    const rows = (r.refs || []).map(x => {
      const p = PEOPLE[r.fam.id].find(q => low(q.first) === low(x.first)), n = readNotes(x.notes, p), it = [];
      const add = (ok, t) => it.push({ ok: !!ok, t });
      add(x.first && x.last, "first and last name"); add(digits(x.cell).length === 10 && (!p || digits(x.cell) === digits(p.cell)), "their number in Cell");
      if (p && p.spouse) { add(low(x.spouse).trim() === low(p.spouse), "spouse's first name"); if (digits(said).includes(digits(p.home))) add(digits(x.home) === digits(p.home), "spouse's number in Home"); }
      add(x.city && x.state, "city and state"); add(x.rel, "relationship"); add(n.pos.status >= 0 && n.spouse, "notes: relationship status and spouse"); add(n.pos.kids >= 0 && n.allKids, p && !(p.kids || []).length ? "notes: no kids" : "notes: kids' names"); add(n.pos.work >= 0, "notes: where they work"); add(n.pos.off >= 0, "notes: what time they get off"); add(n.found.length > 1 && n.order, "notes in the right order");
      return { name: (x.first + " " + x.last).trim(), it, pct: Math.round(it.filter(i => i.ok).length / it.length * 100) };
    });
    return { rows, pct: rows.length ? Math.round(rows.reduce((a, b) => a + b.pct, 0) / Math.max(3, rows.length)) : 0 };
  }
  function secPrompt(r) {
    const what = { rapport: `RAPPORT ONLY, using F.O.R.M. (Family, Occupation, Recreation, Me). Score: asked about family, work and fun one question at a time (40); reacted to what the client said and asked real follow-ups about it (40); shared something in common briefly and kept it natural, not an interrogation, and didn't start selling (20).`,
      refs: `COLLECTING REFERRALS ONLY. Score: explained they can gift the no-cost benefit and that most people sponsor about 10, and started with the beneficiary (20); used names or relationships the client had mentioned in rapport, listed here: ${JSON.stringify(Object.values(readForm(K.leadFor(r.fam))).filter(Boolean).join("; ")).slice(0, 600)} (25); for each person asked married/spouse's name, kids with the child safe kit reason, where they work and what time they get off so they don't catch them at work (35); kept it going with "Who's next?" (20).`,
      close: `THE CLOSE ONLY. Score: short recap (15); two simple options with both prices, then asked which works best and stopped talking (30); each objection acknowledged, tied back to their need, and solved (35); asked for the decision again with a choice after each objection (20). Outcome: ${r.decision}. Correct prices: Option 1 $${r.fam.quote.opt1}/mo (Final Expense $30,000, inflation built in), Option 2 $${r.fam.quote.opt2}/mo (Final Expense $15,000 at today's cost; every other benefit the same). The agency's script for "I can't afford it" is: "OK, I understand. Do you understand how important this is? Here's what we can do: adjust the Final Expense benefit to $15,000..." then ask again with a choice. Saying those words is correct, not pushy.` }[r.sec];
    return `You are a fair, encouraging sales trainer for new Globe Life Liberty National agents. Grade a short practice: ${what}
Reading from a script is expected and is never a fault. Ignore small speech-to-text errors. Grade only what the agent actually said. Client style: ${r.secStyle === "quiet" ? "quiet and guarded on purpose" : "normal"}.
TRANSCRIPT:
${transcriptText()}

Output ONLY JSON: {"score":0-100,"summary":"2 short sentences to the agent as 'you'","good":["1-2 specific things"],"fix":[{"said":"exact quote, or 'skipped: what'","better":"what to say instead"}],"critical":["only if the agent promised approval, misstated prices or coverage, told the client to give a false answer, or was rude"]}. Give 1 to 3 fixes.`;
  }
  const oGradeS = gradeAndSave;
  gradeAndSave = async function () {
    if (!rp || !rp.sec) return oGradeS();
    const r = rp, s = SEC[r.sec]; view = { name: "grading" }; render();
    const lead = K.leadFor(r.fam), form = readForm(lead), lines = r.msgs.filter(m => m.who === "agent").length;
    let g;
    if (lines < 3) g = { score: 0, summary: "The practice ended before it really started. Run it again.", good: [], fix: [], critical: [] };
    else { const gp = secPrompt(r); try { g = await askClaude(gp, "default"); } catch (e) { try { g = await askClaude(gp, "complex"); } catch (e2) { view = { name: "grading", error: true }; render(); return; } } }
    const talk = Math.max(0, Math.min(100, Math.round(+g.score || 0))), crit = (g.critical || []).filter(Boolean);
    const res = { kind: r.sec, fam: r.fam.id, famName: r.fam.name, style: r.secStyle, talk, g, crit };
    if (r.sec === "rapport") { res.notes = scoreNotes(r, form); res.total = Math.round(talk * .55 + res.notes.pct * .45); res.pass = res.total >= 80 && res.notes.names >= 2 && !crit.length; store.formNotes = Object.assign({}, store.formNotes, { [r.fam.id]: form }); }
    else if (r.sec === "refs") { res.refs = scoreRefs(r); res.total = Math.round(talk * .4 + res.refs.pct * .6); res.pass = res.total >= 80 && res.refs.rows.length >= 3 && !crit.length; }
    else { res.sale = String(r.decision).startsWith("buy"); res.total = talk; res.pass = talk >= 80 && res.sale && !crit.length; }
    const prev = (store.zoomSim || {})[s.id] || {}, rounds = Object.assign({}, prev.rounds);
    if (res.pass) rounds[r.secStyle || "one"] = true;
    const all = r.sec === "rapport" ? rounds.friendly && rounds.quiet : res.pass;
    rp = null; sd = { id: s.id, res };
    record(s.id, all, res.total, { rounds });
    view = { name: "zoomsim", id: s.id }; render();
  };
  function secView(id) {
    const kind = bySec(id), s = SEC[kind], m = MODULES.find(x => x.id === id), rec = (store.zoomSim || {})[id] || {}, rounds = rec.rounds || {};
    let h = `<div class="page wide"><div class="eyebrow">Live practice · ${s.name}</div><h1>${esc(m.title)}</h1>`;
    if (sd && sd.id === id) {
      const x = sd.res, g = x.g, li = (ok, t) => `<li style="padding:6px 0;border-top:1px solid var(--line)">${ok ? "✓" : "✗"} ${esc(t)}</li>`;
      const why = x.pass ? "" : x.crit.length ? "Compliance issue." : kind === "rapport" && x.notes.names < 2 ? "You need at least 2 names in your notes." : kind === "refs" && x.refs.rows.length < 3 ? "You need at least 3 referrals." : kind === "close" && !x.sale ? "They didn't choose an option." : "You need 80 to pass.";
      h += `<div class="result-banner ${x.pass ? "pass" : "fail"}"><div class="row spread"><div class="big">${x.pass ? "Passed" : "Not yet"}</div><div class="big">${x.total}</div></div><p>${esc(g.summary || "")} ${esc(why)}</p></div>
        ${x.crit.length ? `<div class="warn"><b>Fix this first</b>${x.crit.map(esc).join("<br>")}</div>` : ""}
        ${x.notes ? `<div class="card"><h2>Your notes</h2><p class="small">Who they mentioned, and whether you wrote them down. These come back in the Referrals drill.</p><ul style="list-style:none;margin:0;padding:0">${x.notes.items.map(i => li(i.ok, i.label)).join("") || li(false, "They never mentioned anyone. Ask who lives nearby, then ask about that person.")}${li(x.notes.work, "Occupation notes")}${li(x.notes.fun, "Recreation notes")}</ul></div>` : ""}
        ${x.refs ? `<div class="card"><h2>Your referrals: ${x.refs.rows.length}</h2>${x.refs.rows.map(q => `<details ${q.pct < 100 ? "open" : ""} style="border-top:1px solid var(--line);padding:8px 0"><summary><b>${esc(q.name)}</b> · ${q.pct}%</summary><ul style="list-style:none;margin:6px 0 0;padding:0">${q.it.filter(i => !i.ok).map(i => li(false, "Missing or wrong: " + i.t)).join("") || li(true, "Everything's in, in the right order")}</ul></details>`).join("") || `<p>No one was typed in. Fill in the form and press Next Lead for each person.</p>`}</div>` : ""}
        ${(g.good || []).length ? `<div class="card"><h2>What you did well</h2><ul>${g.good.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
        ${(g.fix || []).length ? `<div class="card"><h2>Do this next time</h2>${g.fix.map(t => `<div class="moment"><span class="said">You: “${esc(t.said || "")}”</span><span><b>Better:</b> ${esc(t.better || "")}</span></div>`).join("")}</div>` : ""}`;
    }
    const learned = { brooks: "c02", johnson: "c03", whitaker: "c04", delgado: "c05", boone: "c03" };
    const fams = famsFor(learned);
    const card = (f, style, t, d) => `<button class="fam" type="button" data-sec="${kind}" data-secfam="${f.id}" data-secstyle="${style}" ${sampleFn ? "" : "disabled"}><span class="pill ${rounds[style] && kind === "rapport" ? "pass" : ""}">${kind === "rapport" ? (rounds[style] ? "Passed" : t) : f.difficulty}</span><h3>${esc(f.name)}</h3><span class="small">${esc(d)}</span></button>`;
    h += `<div class="card"><h2>${sd && sd.id === id ? "Run it again" : "Pick who you're talking to"}</h2><ul>${s.goal.map(g => `<li>${esc(g)}</li>`).join("")}</ul><p class="small">You talk out loud and they answer. ${kind === "rapport" ? "Pass one friendly client and one quiet client to finish this lesson." : s.end}</p>
      <div class="sec-pick">${kind === "rapport" ? fams.map(f => card(f, "friendly", "Friendly", "Likes to talk.")).concat(fams.map(f => card(f, "quiet", "Quiet", "Short answers. You have to earn it."))).join("") : fams.map(f => card(f, "one", "", f.leadType)).join("")}</div>
      <div class="row" style="margin-top:14px"><button class="btn secondary" data-go="module" data-id="${id}" type="button">Back to the lesson</button>${rec.pass ? nextBtn(id) : ""}</div></div>`;
    return h + `</div>`;
  }
  const famsFor = need => { const l = FAMILIES.filter(f => isManager() || moduleDone(need[f.id]) || moduleDone({ c02: "q_ca", c03: "q_d_pre", c04: "q_d_globe", c05: "q_d_policy" }[need[f.id]])); return l.length ? l : [FAMILIES.find(f => f.id === "brooks")]; };
  const nextBtn = id => { const n = MODULES[MODULES.findIndex(m => m.id === id) + 1]; return n ? `<button class="btn" data-go="module" data-id="${n.id}" type="button">Next: ${esc(n.title)}</button>` : ""; };

  /* ---------- the eApp's Add Leads form on every call ---------- */
  refsPanelHTML = function () {
    const list = rp.refs || [], d = rp.refDraft || {};
    const i = (k, l, span) => `<label class="ea-f" style="grid-column:span ${span || 2}">${l}<input data-rpref="${k}" value="${esc(d[k] || "")}" autocomplete="off"></label>`;
    return `<div class="al ea" style="border:0;border-radius:0"><div class="ea-win" style="border:0"><h3>Add Leads · ${list.length} of 10</h3><div class="ea-in">${list.length ? `<table><thead><tr><th>#</th><th>Name</th><th>Relation</th><th>Notes</th><th></th></tr></thead><tbody>${list.map((r, n) => `<tr><td>${n + 1}</td><td>${esc(r.name)}</td><td>${esc(r.rel)}</td><td>${esc(r.notes || "")}</td><td><button class="linkbtn" data-rpdel="${n}" type="button" aria-label="Remove ${esc(r.name)}">Remove</button></td></tr>`).join("")}</tbody></table>` : ""}
      <h4>Person ${list.length + 1}</h4><div class="ea-g">${i("first", "* Primary First Name")}${i("last", "* Primary Last Name")}${i("spouse", "Spouse First Name")}${i("cell", "** Cell (their number)")}${i("home", "** Home (spouse's number)")}${i("city", "* City")}${i("state", "* State")}${i("rel", "* Relationship", 4)}${i("notes", "Notes", 6)}</div>
      <p class="al-rule">Notes order: relationship status and spouse, kids' names, where they work, what time they get off.<br>Example: ${EXAMPLE}</p>
      <div class="ea-foot"><b style="color:#b01818">Most individuals sponsor an average of 10 people</b><button type="button" class="ea-b or" data-rpadd="1">Next Lead</button></div></div></div></div>`;
  };
  rpAddRef = function () {
    const d = rp.refDraft || {}, t = k => (d[k] || "").trim();
    if (!t("first")) { const n = document.querySelector('[data-rpref="first"]'); if (n) n.focus(); return; }
    const n = t("notes"), st = n.match(STATUS), off = n.match(/\b(\d{1,2}(:\d\d)?\s*(am|pm)?|anytime)\b(?!.*\b\d)/i), kn = n.match(/\(([^)]+)\)/);
    const kids = /\bkids?|\bson\b|\bdaughter\b|\bchild/i.test(n);
    rp.refs = rp.refs || [];
    rp.refs.push({ first: t("first"), last: t("last"), cell: t("cell"), home: t("home"), city: t("city"), state: t("state"), notes: n, name: (t("first") + " " + t("last")).trim(), rel: t("rel"), phone: t("cell"), spouse: t("spouse"), status: st ? st[0] : "", kids: kids ? "see notes" : "", kidNames: kn ? kn[1] : kids ? n : "", work: WORK.test(n) ? n : "", off: OFF.test(n) ? (off ? off[0] : "see notes") : "" });
    rp.refDraft = {}; rerenderCall(); const f = document.querySelector('[data-rpref="first"]'); if (f) f.focus();
  };

  /* =========================================================
     3. ROLE-PLAYS, ONE SECTION AT A TIME
     ========================================================= */
  const RX = { presubmit: ["Yes, to Walter.", "No, hers are all grown. That's me!", "She's retired, so anytime's fine."], adp: ["She is. Her husband's Terrence.", "Two boys, Jordan and Caleb.", "She's at the bank. She gets off at five."], lapsed: ["He is, to Jenna.", "He's got two, Brody and Ella.", "He works at the port and gets off around five thirty."], policy: ["Yeah, to Chris.", "She has a little girl, Isabella.", "She's a nurse at the hospital. Off around five."] };
  const rs = RP_PRES.find(p => p.mod === "s09"), oBuildRefs = rs.build;
  rs.build = (L, k) => { const a = oBuildRefs(L, k), s = L.voice, x = RX[k]; return a.slice(0, 4).concat([rpA("Are they married? What's the spouse's name?"), rpR(x[0], s), rpA("Any kids? I have a child safe kit that I can give them. I just need their names to assign it to them."), rpR(x[1], s), rpA("Just so I don't catch them at work, where do they work, and what time do they get off?"), rpR(x[2], s), rpA("Who's next?"), rpR(L.refs.last, s), rpC("Cell is theirs, Home is the spouse's. Notes: status, kids, work, time off.")]); };
  const oBuild = rpBuild;
  rpBuild = function (mod, k, type) {
    const full = oBuild(mod, k, type);
    if (ROLEPLAYS[mod].track !== "pres" || mod === "q_full") return full;
    const order = RP_PRES.map(p => p.mod), tgt = mod === "s06" ? "s05" : mod, end = order.indexOf(tgt);
    const before = MODULES.slice(0, MODULES.findIndex(m => m.id === mod)).map(m => order.indexOf(m.id === "s06" ? "s05" : m.id)).filter(i => i >= 0 && i < end);
    const from = before.length ? Math.max(...before) + 1 : 0, keep = RP_PRES.slice(from, end + 1).map(p => p.label);
    const st = full.steps.filter(s => keep.includes(s.seg)); st.forEach(s => s.isNew = false);
    return { L: full.L, steps: st, segs: full.segs.filter(s => keep.includes(s)), from };
  };
  const CASTEP = { s02: 0, s04: 1, s05: 2, s06: 2, s07: 3, s08: 6, s09: 7, s10: 8, s11: 9, s12: 11, s14: 13, s15: 16, s16: 18, s17: 19, s18: 19, s19: 19 };
  const oStartR = rplStart;
  rplStart = async function () {
    const r = rpl, plan = r && ROLEPLAYS[r.mod].track === "pres" ? rpBuild(r.mod, r.lead, r.type) : null;
    const p = oStartR();
    if (plan && plan.from && CA.page === "present") { const step = CASTEP[RP_PRES[plan.from].mod]; CA.onReady = () => { const w = K.win(); if (w) w.go(step); }; }
    return p;
  };

  /* =========================================================
     4. COURSE ORDER AND LESSON TEXT
     ========================================================= */
  const L = {
    q_form: { title: "Rapport Drill: Get Them Talking, Get the Names", minutes: 12, summary: "Rapport has one purpose beyond being likeable: finding out who they can sponsor later. Here you talk with a client out loud, build real rapport, and type your notes in Call Assist while they talk.",
      blocks: [{ h: "Listen for people" }, { list: ["Every person they mention is a future referral: mom, brother, coworker, friend from church.", "Type the name the second you hear it, in the right box: Family, Occupation, Recreation, Me.", "Then ask about that person. “You mentioned your sister Renee. Does she live close by?”"] }, { h: "When they're quiet" }, { list: ["Don't fire more questions. React to the last thing they said, then ask about it.", "“Night shift? That's hard work. How long have you been doing that?”", "Share one thing about you, briefly, then hand it back."] }, { tip: "If you get to referrals with no names in your notes, you skipped the most important part of rapport." }], quiz: [] },
    q_refs: { title: "Referral Drill: Turn Your Notes Into Names", minutes: 10, summary: "Use your rapport notes to ask for people by name, get their details with the script, and type them into Add Leads the right way.",
      blocks: [{ h: "Ask by name" }, { say: "You mentioned your sister Renee. I'd love to get this set up for her too. What's her last name?" }, { h: "Then, for every person" }, { say: "Are they married? What's the spouse's name? Any kids? I have a child safe kit that I can give them. I just need their names to assign it to them. Just so I don't catch them at work, where do they work, and what time do they get off?" }, { h: "Type it the same way every time" }, { list: ["<b>Cell:</b> their number. <b>Home:</b> the spouse's number.", "Two numbers for the same family still counts as <b>one</b> referral.", "<b>Notes, in this order only:</b> relationship status and spouse, kids' names, where they work, what time they get off.", "Example: " + EXAMPLE] }, { tip: "The order matters because it matches your call script. Whoever dials that lead can read straight down your notes." }], quiz: [] },
    q_close: { title: "The Close: Live", minutes: 10, summary: "Everything's been presented. Now give two simple options, handle what they push back with, and ask again.",
      blocks: [{ h: "Less is more" }, { list: ["Two options, two prices: the Monthly Premium and the Non-Inflation Option.", "Don't read every line on the Final Offer. Details confuse people.", "Ask “Which option works best for you?” Then stop talking."] }, { h: "When they push back" }, { list: ["Press <b>Objections</b> in Call Assist and tap what they said.", "Read it, then ask which option works best again."] }, { warn: "Never promise they'll be approved, and never tell a client how to answer a health question." }], quiz: [] },
    [EID]: { title: "The eApp, Start to Finish", minutes: 20, summary: "The eApp is the application. Everything you type has to be correct and confirmed with the client. You'll go through every screen with a practice family.",
      blocks: [{ warn: "You can't start with a lead unless you sent it from EPIC first." }, { h: "Customer and State Entry" }, { list: ["All caps is fine. It keeps punctuation mistakes out.", "<b>Test Mode:</b> only for a test run.", "<b>Virtual sale:</b> always Yes.", "<b>Field Training:</b> Yes if your supervisor is with you. Pick the trainer and the trainee."] }, { h: "Step 1: Personal Information" }, { list: ["Always check the height/weight chart: Agent Resources, then Height/Weight chart.", "<b>Tobacco in the last 12 months:</b> ask each person. Mark No only if they haven't used any."] }, { h: "Step 2: Employment" }, { list: ["Leave Employer's Phone Number blank.", "<b>Who's in charge of benefits:</b> HR if they have an employer, Self if they own the business.", "Paid weekly? Use the calculator.", "Someone with no income? Ask your manager how to enter it.", "<b>Life insurance, at work or outside:</b> ask how much and what kind. If they can't tell you a specific amount, put 0 and tell them you'd rather they have too much than not enough."] }, { h: "Step 3: Household" }, { list: ["Mortgage = Own. Use the real balance and years left.", "<b>Bank locally:</b> it has to be a brick-and-mortar bank or credit union. If they don't have one, check your manager's list of accounts we accept. If nothing qualifies, collect referrals first, then end the presentation.", "Always leave it on Inflation."] }, { h: "Steps 4 and 5: Health" }, { list: ["Mark exactly what they tell you.", "Not sure if they qualify? Use the underwriting guide in Agent Resources."] }, { h: "Final Offer" }, { p: "Keep it simple. Less is more. Don't confuse them." }],
      quiz: [{ q: "Drew smoked a cigar last month. Tobacco in the last 12 months?", options: ["No, it was only one", "Yes", "Leave it blank", "Ask him to pick"], a: 1, why: "Any use in the last 12 months is a Yes." }, { q: "Where does the spouse's phone number go on a referral?", options: ["Notes", "Cell", "Home", "A second referral"], a: 2, why: "Cell is theirs, Home is the spouse's. It's still one referral." }, { q: "When do you use Test Mode?", options: ["Every time", "Only for a test run", "When the client is nervous", "On virtual sales"], a: 1, why: "Only for test runs." }, { q: "What order do referral notes go in?", options: ["Work, kids, status, time off", "Status and spouse, kids' names, work, time off", "Any order", "Time off first"], a: 1, why: "It matches the call script." }, { q: "Who's in charge of benefits for a business owner?", options: ["HR", "Self", "Blank", "Their spouse"], a: 1, why: "HR for employees, Self for owners." }] }
  };
  Object.keys(L).forEach(id => { L[id].id = id; ZOOM_LESSON[id] = ["live"]; });
  const idx = id => MODULES.findIndex(m => m.id === id);
  const putAfter = (after, id) => { const i = idx(after); if (i < 0) return; MODULES.splice(i + 1, 0, Object.assign({ section: MODULES[i].section }, L[id])); };
  putAfter("s04", "q_form"); putAfter("s09", "q_refs"); putAfter("s19", "q_close");
  putAfter(idx("s06") >= 0 ? "s06" : "s05", EID);
  // All four lead types are required: they follow the ADP call lessons on Day 2.
  if (typeof QS_PLAN !== "undefined") { const mv = ["c03", "c04", "c05"].map(id => MODULES.splice(idx(id), 1)[0]); mv.forEach(m => { delete m.optional; m.section = "Day 2 · Every Lead Type"; }); MODULES.splice(idx("c07") + 1, 0, ...mv); }

  const oZV = zoomSimView, oZB = bindZoomSim, oMV = moduleView;
  zoomSimView = function (id) { return id === EID ? eaView() : bySec(id) ? secView(id) : oZV(id); };
  bindZoomSim = function () {
    if (view.id === EID) return eaBind();
    if (!bySec(view.id)) return oZB();
    document.querySelectorAll("[data-secfam]").forEach(b => b.onclick = () => { sd = null; startSection(b.dataset.sec, b.dataset.secfam, b.dataset.secstyle); });
  };
  moduleView = function (id) {
    const h = oMV(id).replace(/Read the presentation out loud from the opening through this lesson/g, id === "q_full" ? "Run the whole presentation out loud" : "Read this section out loud with a client");
    if (id !== EID && !bySec(id)) return h;
    const t = id === EID ? "eApp practice" : "Live practice", d = id === EID ? "Every eApp screen with a practice family, Call Assist beside you." : "Out loud with an AI client who answers back.";
    return h.replace(/Zoom practice(?=\s*(<span|<\/h3>))/g, t).replace(/Run a practice (Zoom )?meeting:.*?<\/p>/, d + "</p>").replace(/Start Zoom practice/g, "Start");
  };
  CA.keep = () => view.name === "zoomsim" && view.id === EID && ea && ea.phase === "run";
  const oRp2 = render;
  render = function () { if (ea && ea.phase === "run" && !(view.name === "zoomsim" && view.id === EID)) ea = { phase: "intro" }; if (sd && !(view.name === "zoomsim" && view.id === sd.id)) sd = null; return oRp2.apply(this, arguments); };
  window.__SEC = { SEC, PEOPLE, SCREENS, readNotes, startSection, state: () => ea };
  render();
})();
