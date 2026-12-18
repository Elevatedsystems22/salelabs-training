/* =========================================================
   CALL ASSIST INSIDE THE COURSE
   Trainees learn on the same panel they'll use beside EPIC and eApp: the Call Assist lesson, every script role-play,
   every practice call and both exams open the real panel (call-assist/train-panel.html and train-present.html).
   Loaded after the main script on the 6-Day Quick Start and the full Academy; it wraps the course's own functions,
   so neither page's lessons, calls or grading code had to be copied here.
   ========================================================= */
(() => {
  const DIR = ASSET_BASE + "call-assist/", W = 400, MIN = 900, BOTH = 1760;
  const room = () => window.innerWidth >= MIN;
  const CA = { page: null, guard: null, onMsg: null, hint: null, ready: false, onReady: null };

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `
  #caDrawer { position: fixed; top: 0; right: 0; bottom: 0; width: ${W}px; z-index: 46; display: none; flex-direction: column; background: #F6F7F9; border-left: 1px solid #C9CFD6; box-shadow: -8px 0 28px rgba(10,20,40,.18); }
  body.ca-open #caDrawer { display: flex; }
  #caDrawer iframe { flex: 1; width: 100%; border: 0; background: #fff; }
  .ca-head { display: flex; align-items: center; gap: 8px; padding: 6px 10px; background: #0F1B2D; color: #fff; font-size: 12.5px; font-weight: 600; }
  .ca-head button { margin-left: auto; background: none; border: 1px solid rgba(255,255,255,.4); color: #fff; border-radius: 999px; padding: 4px 10px; font-size: 12px; font-weight: 600; }
  .ca-head .ca-swap { margin-left: auto; } .ca-head .ca-swap + button { margin-left: 0; }
  body.ca-open .app { margin-right: ${W}px; grid-template-columns: 1fr; } body.ca-open .rail { display: none; }
  html.nb-safe #caDrawer { padding-bottom: 56px; }
  @media (max-width: ${MIN - 1}px) { #caDrawer { width: 100vw; } body.ca-open .app { margin-right: 0; } }
  .ca-turn { border-left: 4px solid var(--accent); background: var(--accent-soft, #e9f1fc); border-radius: 0 12px 12px 0; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; }
  .ca-turn .big { font-size: 22px; font-weight: 700; color: var(--ink); line-height: 1.35; } .ca-turn.them { border-left-color: #8a96a8; background: var(--bg); } .ca-turn.cue { border-left-color: #d9962b; background: #fff6e5; } .ca-turn.cue .big { color: #7a5200; font-size: 18px; }
  .ca-heard { height: 8px; border-radius: 99px; background: rgba(120,135,160,.28); overflow: hidden; } .ca-heard span { display: block; height: 100%; background: var(--accent); transition: width .2s; }
  .ca-peek { margin: 0; font-size: 16px; line-height: 1.55; color: var(--ink); }
  .ca-said { margin: 0; font-size: 16px; line-height: 1.5; color: var(--ink); } .ca-said b { color: var(--accent); }
  .ca-nums { display: flex; flex-wrap: wrap; gap: 8px; } .ca-nums span { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px; font-size: 14px; color: var(--ink); } .ca-nums b { display: block; font-size: 12px; color: var(--muted); font-weight: 600; }
  .ca-epic { border: 1px solid var(--line); border-radius: 12px; overflow-x: auto; background: #fff; color: #0F1B2D; } .ca-epic .t { padding: 8px 12px; background: #032d60; color: #fff; font-size: 13px; font-weight: 700; }
  .ca-epic table { width: 100%; border-collapse: collapse; font-size: 13.5px; } .ca-epic th { text-align: left; padding: 8px 12px; background: #f3f3f3; font-size: 12px; color: #444; white-space: nowrap; } .ca-epic td { padding: 10px 12px; border-top: 1px solid #e5e5e5; white-space: nowrap; }
  .ca-epic tr.ld { cursor: pointer; } .ca-epic tr.ld:hover { background: #f3f8ff; } .ca-epic tr.sel { outline: 2px solid #1F4FD8; outline-offset: -2px; } 
  .ephint { outline: 3px solid #F59E0B !important; outline-offset: 1px; border-radius: 4px; }
  .ep-url { display: flex; align-items: center; gap: 10px; padding: 6px 10px; background: #dfe8fb; font-size: 12.5px; color: #333; } .ep-url span { flex: 1; background: #fff; border-radius: 99px; padding: 5px 12px; } .ca-epic .ep-icon { line-height: 0; padding: 4px; }
  .ep-nav { display: flex; gap: 10px; align-items: center; background: #8fa0ab; padding: 8px 12px; color: #14354f; font-size: 17px; } .ep-prac { background: #ffe94d; color: #a3271c; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 4px; letter-spacing: .05em; }
  .ep-tabs { display: flex; flex-wrap: wrap; background: #e9edf0; border-bottom: 2px solid #1c4f7c; padding: 0 6px; } .ca-epic .ep-tabs button { padding: 7px 9px; font-size: 12px; color: #222; text-decoration: none; font-weight: 700; } .ca-epic .ep-tabs button.on { background: #1c4f7c; color: #fff; }
  .ep-blank { padding: 26px 16px; color: #556; } .ep-map { position: relative; height: 262px; background: linear-gradient(135deg, #cdeccf 0 58%, #a9dcea 58% 66%, #d5efd2 66%); } .ep-pin { position: absolute; font-size: 22px; }
  .ep-side { position: absolute; left: 8px; top: 8px; width: 250px; background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,.25); font-size: 12.5px; } .ep-sideh { padding: 7px 10px; font-weight: 700; border-bottom: 2px solid #1c4f7c; } .ep-side p { margin: 0; padding: 10px; } .ep-seg { display: flex; padding: 8px; gap: 2px; } .ca-epic .ep-seg button { flex: 1; border: 1px solid #ccc; padding: 5px 2px; font-size: 11px; color: #222; text-decoration: none; } .ca-epic .ep-seg button.on { background: #777; color: #fff; } .ep-tree { display: flex; flex-direction: column; align-items: flex-start; padding: 2px 10px 8px; gap: 5px; } .ca-epic .ep-tree button { margin-left: 16px; color: #222; text-decoration: none; font-weight: 500; } .ep-tools { display: flex; background: #eef0f2; } .ca-epic .ep-tools button { flex: 1; font-size: 19px; padding: 7px 0; text-decoration: none; }
  .ep-data { padding: 8px 12px; border-top: 2px solid #1c4f7c; font-size: 13px; } .ep-count { margin-left: 10px; font-weight: 700; } .ep-count i { background: #d98212; color: #fff; font-style: normal; border-radius: 99px; padding: 1px 8px; font-size: 11px; }
  .ep-rec { padding: 14px 16px; } .ep-recname { display: flex; flex-direction: column; font-size: 12px; } .ep-recname b { font-size: 19px; } .ep-sub { display: flex; gap: 4px; margin: 12px 0 6px; } .ca-epic .ep-sub button { border: 1px solid #ccd; padding: 6px 16px; color: #333; text-decoration: none; background: #eee; } .ca-epic .ep-sub button.on { background: #fff; border-bottom-color: #fff; } .ep-rec h4 { margin: 12px 0 6px; font-size: 13px; border-top: 1px solid #ccd; padding-top: 8px; } .ep-rec dl { display: grid; grid-template-columns: 150px 1fr 120px 1fr; gap: 6px 12px; margin: 0; font-size: 12.5px; } .ep-rec dt { text-align: right; font-weight: 700; color: #444; } .ep-rec dd { margin: 0; } .ca-epic .ep-act { position: relative; white-space: nowrap; } .ep-dots { border: 0; background: none; font: inherit; cursor: pointer; padding: 2px 4px; } .ep-mn2 { position: absolute; left: 8px; top: 100%; z-index: 5; background: #fff; border: 1px solid #c9c9c9; box-shadow: 0 4px 12px rgba(0,0,0,.18); display: grid; min-width: 170px; } .ep-mn2 button { border: 0; background: none; text-align: left; padding: 8px 12px; font: inherit; cursor: pointer; } .ep-mn2 button:hover { background: #eef4fb; }
    .ep-send { border: 1px solid #999; background: #f6f6f6; color: #222; padding: 4px 10px; text-decoration: none; font-size: 12px; border-radius: 3px; } .ca-epic .ep-send:disabled { color: #aaa; border-color: #ddd; }
  .ca-epic button { background: none; border: 0; padding: 0; color: #0b5cab; font: inherit; font-weight: 600; text-decoration: underline; }
  .ca-wrap { position: fixed; inset: 0 ${W}px 0 0; z-index: 44; background: rgba(8,14,24,.82); display: grid; place-items: center; padding: 24px; } .ca-wrap > div { background: #fff; color: #0F1B2D; border-radius: 16px; padding: 26px; max-width: 460px; display: flex; flex-direction: column; gap: 12px; } .ca-wrap h2 { margin: 0; color: #0F1B2D; } .ca-wrap p { margin: 0; line-height: 1.5; }
  @media (max-width: ${MIN - 1}px) { .ca-wrap { display: none; } }`;
  document.head.appendChild(css);

  /* ---------- the practice leads, as EPIC shows them ---------- */
  const LEADS = {
    brooks: { name: "Danielle Brooks", phone: "(251) 555-0142", leadType: "Accidental Death Policy", campaignType: "eApp Referral", sponsor: "Keisha Moore", relationship: "Coworker", address: "Prichard, AL" },
    johnson: { name: "Tasha Johnson", phone: "(251) 555-0117", leadType: "Globe Inquiry", campaignType: "Pre Submit", spouse: "Marcus", address: "Mobile, AL" },
    whitaker: { name: "Earl Whitaker", phone: "(251) 555-0168", leadType: "Lapsed Policy", campaignType: "Globe Life", spouse: "Linda", address: "Saraland, AL" },
    delgado: { name: "Angie Delgado", phone: "(251) 555-0193", leadType: "Policy Owner Service", campaignType: "Policy Service", spouse: "Ray", address: "Daphne, AL" },
    boone: { name: "Travis Boone", phone: "(251) 555-0125", leadType: "Globe Inquiry", campaignType: "Pre Submit", address: "Mobile, AL" }
  };
  const RP_LEAD = { adp: "brooks", presubmit: "johnson", lapsed: "whitaker", policy: "delgado" };
  const KEY = { "ADP Referral": "adp", "Pre-Submit": "pre", "Globe Lapsed": "globe", "Policy Owner": "policy" };
  function leadFor(fam) {
    if (LEADS[fam.id]) return LEADS[fam.id];
    const last = fam.name.replace(/^The /, "").split(" ").pop().replace(/s$/, "");
    return { name: fam.speakers[0] + " " + last, phone: "(251) 555-0100", leadType: fam.leadType === "ADP Referral" ? "Accidental Death Policy" : fam.leadType, spouse: fam.speakers[1] || "" };
  }
  const scriptKeyOf = l => /accidental|referral/i.test(l.leadType) ? "adp" : /pre[- ]?submit/i.test(l.leadType + (l.campaignType || "")) ? "pre" : /lapse/i.test(l.leadType) ? "globe" : "policy";
  const agentFirst = () => (store.name || "").trim().split(/\s+/)[0] || "";
  const ls = (k, v) => { try { v === null ? localStorage.removeItem("catrain:" + k) : localStorage.setItem("catrain:" + k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- the panel ---------- */
  function win() { const f = document.getElementById("caFrame"); try { return f && f.contentWindow && f.contentWindow.CATRAIN; } catch (e) { return null; } }
  function openPanel(page, lead, o) {
    o = o || {};
    let d = document.getElementById("caDrawer");
    if (!d) {
      d = document.createElement("div"); d.id = "caDrawer"; d.setAttribute("role", "complementary"); d.setAttribute("aria-label", "Call Assist");
      d.innerHTML = `<div class="ca-head"><span>Call Assist</span><span id="caSub" style="opacity:.75;font-weight:500"></span><button type="button" id="caHide">Hide</button></div><iframe id="caFrame" title="Call Assist"></iframe>`;
      document.body.appendChild(d);
      d.querySelector("#caHide").onclick = () => { closeTool(); };
    }
    ls("s:settings", { agentName: agentFirst(), ce3Url: "ce3" });
    ls("lead", lead || null);
    if (!o.keepNotes) { try { Object.keys(localStorage).filter(k => k.startsWith("catrain:l:form:")).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
    if (page === "present") { // works with no lead picked, too
      if (!lead) lead = { name: "(client)", leadType: "", campaignType: "" };
      const first = lead.name.split(" ")[0];
      ls("l:presentCtx", { lead: { fields: lead }, names: { client: first, CLIENT: first.toUpperCase(), agent: agentFirst() || "(agent)", sponsor: lead.sponsor || "(sponsor)", rel: lead.relationship ? lead.relationship.toLowerCase() : "(relationship)", full: lead.name }, scriptKey: scriptKeyOf(lead), rawType: [lead.leadType, lead.campaignType].filter(Boolean).join(" ") });
    }
    CA.page = page; CA.lead = lead && lead.name === "(client)" ? null : lead; CA.ready = false; CA.onReady = o.onReady || null;
    document.getElementById("caSub").textContent = page === "present" ? "· beside eApp" : "· beside EPIC";
    document.getElementById("caFrame").src = DIR + (page === "present" ? "train-present.html?type=" + (o.type || "zoom") : "train-panel.html") + (page === "present" ? "&" : "?") + "t=" + Date.now();
    document.body.classList.add("ca-open");
  }
  function closePanel() {
    if (!CA.page) return;
    CA.page = null; CA.guard = null; CA.onMsg = null; CA.ready = false;
    document.body.classList.remove("ca-open");
    const f = document.getElementById("caFrame"); if (f) f.src = "about:blank";
  }
  window.addEventListener("message", e => {
    const f = document.getElementById("caFrame");
    if (e.origin !== location.origin || !f || e.source !== f.contentWindow || !e.data || !e.data.ca) return;
    const m = e.data;
    if (m.act === "ready") { CA.ready = true; const w = win(); if (w) w.setGuard(CA.guard); if (CA.onReady) { const r = CA.onReady; CA.onReady = null; setTimeout(r, 120); } }
    if (rp && view.name === "call") callMsg(m);
    if (CA.onMsg) CA.onMsg(m);
  });

  /* ---------- practice calls and exams ---------- */
  function openForCall() {
    if (!rp) return;
    if (rp.panel && window.innerWidth < BOTH) rp.panel = null;
    if (!rp.ca) rp.ca = { started: false, answers: 0, rebs: [], steps: [], dispo: "" };
    rp.ca.opened = true; if (rp.sec && CA.openSection) { toolOpenAt = "ca"; CA.openSection(); return; } toolOpenAt = "ca"; if (CA.desk && CA.desk()) return;
    const lead = leadFor(rp.fam);
    if (rp.dial) openPanel("panel", lead); else openPanel("present", lead, { type: rp.format === "tele" ? "phone" : "zoom", keepNotes: !!rp.ca.notes });
    rp.ca.notes = true;
  }
  function callMsg(m) {
    const c = rp.ca; if (!c) return;
    if (m.act === "start") c.started = true;
    else if (/^choice:/.test(m.act)) c.answers++;
    else if (/^(p:)?reb:/.test(m.act)) { if (!c.rebs.includes(m.text)) c.rebs.push(m.text); }
    else if (/^p:(next|back|jump)/.test(m.act)) { const w = win(), s = w && w.section(); if (s != null && !c.steps.includes(s)) c.steps.push(s); }
    else if (m.act === "present" && rp.dial) { c.present = m.type; }
    else if (m.act === "logged" && rp.dial) { c.dispo = m.dispo; c.when = m.when || ""; if (rp.wrap) setTimeout(wrapDone, 900); }
  }
  const oOpenTool = openTool, oCloseTool = closeTool;
  openTool = function (s) { if (view.name === "call" && rp) { if (toolOpenAt !== "ca") openForCall(); return; } return oOpenTool(s); };
  closeTool = function () { if (rp && rp.wrap) return; closePanel(); return oCloseTool(); };

  const oStartCall = startCall;
  startCall = function () { const r = oStartCall.apply(this, arguments); if (view.name === "call" && rp && rp.phase === "lobby" && room()) { openForCall(); render(); } return r; };

  const oCallView = callView;
  callView = function () {
    let h = oCallView();
    return h.replace("<span>Script</span>", "<span>Call Assist</span>").replace(/You are sharing your screen · /g, "You are sharing eApp · ").replace(/Your screen · /g, "eApp on your computer · ")
      .replace(/<div class="mpanel"><h4>Rebuttals<\/h4>.*?<\/details><\/div>/s, `<div class="mpanel"><h4>Got an objection?</h4><p class="msmall">In Call Assist, pick <b>Final Recap &amp; Close</b> from the menu and tap what they said.</p></div>`)
      .replace("Press <b>Script</b> for your full dial script and every rebuttal.", "Your script and every rebuttal are in <b>Call Assist</b>: tap their answers as they talk, and open <b>Rebuttals</b> when they push back.");
  };
  const oLobby = lobbyView;
  lobbyView = function () {
    return oLobby().replace(`<div class="lobby-opts">`, `${room() ? `<p class="cap sys">${rp.dial ? "Call Assist is open on the right with this lead loaded. Check <b>New</b> or <b>Old</b>, press <b>Start call &amp; load script</b> in Call Assist, then start the call here." : "Call Assist is open on the right. Set it to <b>Appt</b>. It doesn't follow your slides: press Next in both places, the same as with eApp."}</p>` : ""}<div class="lobby-opts">`);
  };
  const oAfter = afterCallRender;
  afterCallRender = function () {
    oAfter();
    if (!rp || rp.phase === "lobby") return;
    if (window.innerWidth >= BOTH) document.querySelectorAll("[data-panel]").forEach(b => b.onclick = () => { rp.panel = rp.panel === b.dataset.panel ? null : b.dataset.panel; rerenderCall(); });
  };

  /* First calls end the way real ones do: pick the disposition in Call Assist and save it. Then it's graded. */
  const oFinish = finishCall;
  finishCall = async function () {
    if (!rp) return;
    if (rp.mis && rp.mis.walk && !/^(booked|now)$/.test(rp.decision) && CA.walkEnd) return CA.walkEnd();
    // Lessons on the practice desk: the call gets logged in Epic (Chatter Feed, Log a Call), so there's no Call Assist logging step.
    if (rp.dial && rp.mis && window.__DESK) {
      try { document.getElementById("caFrame").contentWindow.postMessage({ caHung: 1 }, location.origin); } catch (e) {} // Call Assist goes back to the lead
      const m = window.__DESK.int.M(); if (m) { m.ended0 = true; m.needBook = rp.decision === "booked"; m.needLog = !m.needBook && m.stage !== "now" && !rp.mis.walk; }
      if (rp.mis.walk) { rp.ended = true; stopLive(); clearInterval(rp.timer); window.__DESK.int.paint(); return; } // a walk-through isn't graded
      return oFinish();
    }
    if (rp.dial && rp.ca && rp.ca.started && !rp.ca.dispo && CA.page === "panel" && room() && !rp.wrap) {
      rp.wrap = Date.now(); stopLive(); rp.ended = true;
      const w = win(); if (w) w.press("[data-action=end]");
      const d = document.createElement("div"); d.className = "ca-wrap"; d.id = "caWrap";
      d.innerHTML = `<div role="dialog" aria-label="Log the call"><h2>Call's over. Log it.</h2><p>In Call Assist, pick the disposition that matches how the call ended, then press <b>Save &amp; log call</b>. ${rp.decision === "now" ? "If you're presenting right now, press <b>Phone presentation</b> or <b>Zoom presentation</b> instead." : ""}</p><p class="small">You'll do this after every real call.</p><button type="button" class="btn secondary" id="caSkip">Skip and grade my call</button></div>`;
      document.body.appendChild(d); d.querySelector("#caSkip").onclick = wrapDone;
      return;
    }
    return oFinish();
  };
  function wrapDone() {
    const d = document.getElementById("caWrap"); if (d) d.remove();
    if (!rp || !rp.wrap) return;
    if (rp.started) rp.started += Date.now() - rp.wrap;
    rp.wrap = 0; if (rp.mis && rp.mis.walk) { clearInterval(rp.timer); const id = rp.mis.id; rp = null; toolOpenAt = null; view = { name: "module", id }; render(); return; } // a walk-through isn't graded
    oFinish();
  }

  const oGrade = gradeAndSave;
  gradeAndSave = async function () {
    const ca = rp && rp.ca, dial = rp && rp.dial, t0 = Date.now();
    await oGrade();
    if (!ca || !ca.opened) return;
    const a = store.attempts[store.attempts.length - 1];
    if (!a || a.ca || a.id < t0) return;
    const want = a.decision === "booked" ? /appointment|callback/i : a.decision === "now" ? /presenting/i : /^(?!.*(appointment|presenting|sold$)).+/i;
    a.ca = dial ? { dial: true, started: ca.started, answers: ca.answers, rebs: ca.rebs, dispo: ca.dispo, dispoOk: !!ca.dispo && want.test(ca.dispo) } : { steps: ca.steps.length + 1, rebs: ca.rebs };
    save(); if (view.name === "results") render();
  };
  const oResults = resultsView;
  resultsView = function (a) {
    const h = oResults(a), c = a.ca; if (!c) return h;
    const li = (ok, t) => `<li style="padding:6px 0;border-top:1px solid var(--line)">${ok == null ? "•" : ok ? "✓" : "✗"} ${t}</li>`;
    const rows = c.dial
      ? [li(c.started, c.started ? "Started the call in Call Assist" : "You never pressed Start call in Call Assist, so you had no script"), li(c.answers > 1, `Tapped ${c.answers} of their answers${c.answers > 1 ? "" : ". Tap each answer as they give it and your next line comes up"}`), li(null, c.rebs.length ? "Rebuttals you opened: " + c.rebs.map(esc).join(", ") : "Rebuttals you opened: none")]
      : [li(c.steps >= 14, `Used ${c.steps} of 20 script steps${c.steps >= 14 ? "" : ". Press Next in Call Assist each time you move in eApp"}`), li(null, c.rebs.length ? "Rebuttals you opened: " + c.rebs.map(esc).join(", ") : "Rebuttals you opened: none")];
    return h.replace(`<div class="card"><details><summary><b>Full transcript`, `<div class="card"><h2>How you used Call Assist</h2><p class="small" style="margin-top:0">Not part of your score. It shows whether you were working from your script.</p><ul style="margin:0;padding-left:0;list-style:none">${rows.join("")}</ul></div><div class="card"><details><summary><b>Full transcript`);
  };

  /* ---------- script role-plays: read the line from Call Assist ---------- */
  const caMode = r => !!(r && !r.warm && room());
  const oRpView = roleplayView;
  roleplayView = function (id) {
    let h = oRpView(id); const r = rpl, pres = ROLEPLAYS[id].track === "pres";
    if (r.phase === "setup") {
      if (!room()) return h.replace("Read the script out loud like you're on the phone.", "Read the script out loud like you're on the phone. (On a computer, this role-play runs from Call Assist, the way you'll work on real calls.)");
      return h.replace(/Read the script out loud like you're on the phone\. You can read it right off the screen; what's graded is how it sounds\./, r.warm ? "Warm-up: the words scroll on the screen. It's good practice, but it doesn't pass the lesson." : "Read your script from <b>Call Assist</b>, the same panel you'll use on every real call. What's graded is how it sounds.")
        .replace(`<div class="row"><button class="btn" id="rplStart"`, `<div class="row"><span class="small"><b>Read from:</b></span><button class="chip ${r.warm ? "" : "on"}" data-cawarm="0" type="button" aria-pressed="${!r.warm}">Call Assist (counts)</button><button class="chip ${r.warm ? "on" : ""}" data-cawarm="1" type="button" aria-pressed="${!!r.warm}">On-screen warm-up</button></div>
        ${r.warm ? "" : `<p class="small">${pres ? `Call Assist opens to the presentation. Set it to <b>${r.type === "now" ? "Now" : "Appt"}</b> and <b>Phone</b>, then press <b>Next</b> when you finish a section.` : "Call Assist opens with the call started. Tap each answer you hear and your next line comes up. Use <b>Rebuttals</b> when they push back and <b>Appt</b> to book."}</p>`}
        <div class="row"><button class="btn" id="rplStart"`);
    }
    if (r.phase === "run" && caMode(r)) return runView(id);
    if (r.phase === "done" && r.warm && r.result) return h.replace(/<div class="big">Not yet<\/div>/, `<div class="big">Warm-up done</div>`).replace(/(<div class="result-banner fail">.*?<p>).*?(<\/p><\/div>)/s, `$1${r.result.warmPass ? "You're ready. Now run it from Call Assist to pass the lesson." : "Keep warming up, then run it from Call Assist to pass the lesson."}$2`);
    return h;
  };
  function runView(id) {
    const i = MODULES.findIndex(m => m.id === id), m = MODULES[i], r = rpl, st = r.steps, cur = st[r.i] || {}, pres = ROLEPLAYS[id].track === "pres", L = RP_LEADS[r.lead];
    const done = r.lines.length, total = st.filter(s => s.who === "agent").length;
    const said = st.slice(0, r.i).filter(s => s.who === "lead").slice(-2);
    const prev = st[r.i - 1], justSaid = prev && prev.who === "lead" ? prev : null;
    const older = said.filter(s => s !== justSaid);
    let now;
    if (cur.who === "agent") now = `<div class="ca-turn">${justSaid ? `<p class="ca-said"><b>${esc(justSaid.speaker)}:</b> ${esc(justSaid.text)}</p>` : ""}<div class="big">${justSaid && !pres ? "Tap their answer in Call Assist, then read your line." : "Your turn. Read your line from Call Assist →"}</div><div class="ca-heard" aria-hidden="true"><span id="caHeard" style="width:${heardPct()}%"></span></div>${r.peek === r.i ? `<p class="ca-peek">${esc(cur.text)}</p>` : `<div><button class="linkbtn" id="caPeek" type="button">I can't find it. Show me the line</button></div>`}</div>`;
    else if (cur.who === "lead") now = `<div class="ca-turn them"><p class="ca-said" style="font-size:20px"><b>${esc(cur.speaker)}:</b> ${r.leadShown ? esc(cur.text) : "…"}</p></div>`;
    else now = `<div class="ca-turn cue"><div class="big">${esc(cur.text || "")}</div></div>`;
    const nums = pres ? [["Appointment time", L.time], ["Children", L.kids.join(", ") || "None"], ["Coverage now", "None"], ["Final expense", L.fe], L.house ? ["Mortgage", L.house.amount + " (" + L.house.earner + " earns the most)"] : ["Housing", "Rents"], ["College", L.kids.length ? "$25,000" : "Skip it"], ["Option 1", "$" + L.opt1 + " a month"], ["Option 2", "$" + L.opt2 + " a month"]] : [];
    return `<div class="page rp-page"><div class="eyebrow">Script role-play · Call Assist</div><h1>${esc(m.title)}</h1>
      <div class="rp-top"><span>${esc(L.family)} · ${esc(cur.seg || "")}${cur.isNew ? ` <span class="pill pass">New</span>` : ""}</span><span>Line ${Math.min(done + 1, total)} of ${total}</span></div>
      <div class="rp-bar"><span style="width:${Math.round(done / Math.max(1, total) * 100)}%"></span></div>
      <div class="rp-prompter" aria-live="polite" style="min-height:220px">${older.map(s => `<p class="rp-l them"><b>${esc(s.speaker)}:</b> ${esc(s.text)}</p>`).join("")}${now}</div>
      <div class="rp-status">${statusHTML()}</div>
      <div class="row"><button class="btn" id="rplNext" type="button">${cur.who === "agent" ? "Done with this line (Space)" : "Skip (Space)"}</button><button class="btn secondary" id="rplStop" type="button">Stop</button></div>
      ${pres ? `<div class="card" style="margin-top:14px"><h2 style="font-size:16px">On your eApp screen</h2><div class="ca-nums">${nums.map(([k, v]) => `<span><b>${esc(k)}</b>${esc(String(v))}</span>`).join("")}</div></div>` : ""}</div>`;
  }
  const heardPct = () => { const r = rpl; if (!r || !r.cur) return 0; return Math.min(100, Math.round((r.ptr || 0) / Math.max(1, rpWords(r.cur.text).length) * 100)); };
  function statusHTML() {
    const r = rpl, cur = r.steps[r.i] || {};
    return `<span class="rp-dot ${r.listening ? "on" : ""}"></span>${cur.who === "agent" ? (r.heardAny ? "Listening…" : r.quietHint ? `We can't hear you yet. Start reading, or <button class="linkbtn" type="button" data-go="mictest">test your mic</button>.` : "Your line. Start reading.") : cur.who === "lead" ? `${esc(cur.speaker)} is talking…` : "Do this, then keep going."}${r.liveWpm ? ` · ${r.liveWpm} wpm` : ""}`;
  }
  const oPaint = rplPaint;
  rplPaint = function () {
    if (!caMode(rpl)) return oPaint();
    const bar = document.getElementById("caHeard"); if (bar) bar.style.width = heardPct() + "%";
    const st = document.querySelector(".rp-status"); if (st) st.innerHTML = statusHTML();
  };
  const oBindRp = bindRoleplay;
  bindRoleplay = function () {
    oBindRp();
    document.querySelectorAll("[data-cawarm]").forEach(b => b.onclick = () => { rpl.warm = b.dataset.cawarm === "1"; render(); });
    const p = document.getElementById("caPeek"); if (p) p.onclick = () => { rpl.peek = rpl.i; render(); };
  };
  const oRplStart = rplStart;
  rplStart = async function () {
    const r = rpl;
    if (caMode(r)) {
      r.peek = null;
      const lead = LEADS[RP_LEAD[r.lead]];
      if (ROLEPLAYS[r.mod].track === "pres") openPanel("present", lead, { type: "phone" });
      else openPanel("panel", lead, { onReady: () => { const w = win(); if (w) w.press("[data-action=start]"); } });
      r.caOpening = true;
    }
    try { await oRplStart(); } finally { r.caOpening = false; if (rpl !== r || r.phase !== "run") closePanel(); }
  };
  const oSummarize = rpSummarize;
  rpSummarize = function (lines) { const g = oSummarize(lines); if (rpl && rpl.warm && room()) { g.warmPass = g.pass; g.pass = false; } return g; };

  /* ---------- the Call Assist lesson ---------- */
  const ID = "q_ca";
  const LESSON = {
    id: ID, title: "EPIC + Call Assist: Pull Up Leads and Work a Call", minutes: 8,
    summary: "Call Assist is the panel that sits beside EPIC when you dial and beside eApp when you present. It shows you what to say next. You'll use it here for every role-play, practice call and exam, then use the same panel on your real calls.",
    blocks: [
      { h: "Pull up your leads in EPIC" },
      { list: ["Open the <b>Geopointe Map</b> tab.", "Click the <b>yellow folder</b> (Saved Layers), then <b>Everywhere</b>.", "Under <b>Individual</b>, click <b>Call Clinic Leads</b>.", "Your leads load in <b>Mapped Data</b>, under the map.", "Click the <b>Call Assist icon</b> next to the address bar."] },
      { h: "Work the call" },
      { list: ["<b>Click the lead's row</b> in EPIC. Call Assist reads the name, phone, sponsor and lead type, and picks the script.", "<b>New or Old:</b> ADP and Pre-Submit leads have both. Use Old when the lead has been sitting a while.", "<b>Start call &amp; load script</b> brings up your opening line and starts the timer.", "<b>Tap the answer you hear</b> (Married, Has kids…). Your next line comes up. Tapped the wrong one? Tap the step before it at the top to go back."] },
      { h: "When they push back, or can't talk" },
      { list: ["<b>Rebuttals:</b> tap the objection you heard and read the answer.", "<b>Appt:</b> the lines for booking a time.", "<b>After every call:</b> log it in Epic. Press ••• on the lead, Chatter Feed, then Log a Call. Appointments are booked there too."] },
      { h: "Send the lead to eApp before you present" },
      { list: ["Press the <b>three dots (•••)</b> on the lead's line in EPIC.", "Choose <b>Send Lead to eApp</b>. You don't need to open the lead's details.", "In Call Assist, press <b>Zoom presentation</b> or <b>Phone presentation</b>. Booked earlier? It's under <b>Today's appointments</b>."] },
      { warn: "You can't start a presentation with a lead until you've sent it from EPIC. Do it first, every time." },
      { tip: "On Zoom, share only eApp. Never share Call Assist or your whole screen, or the client will see your script and rebuttals." }
    ],
    quiz: [
      { q: "The lead says, “Yes, I'm married.” What do you do in Call Assist?", options: ["Tap Married and read the next line", "Open Tips", "End the call", "Press Export CSV"], a: 0, why: "Tap each answer you hear and your next line comes up." },
      { q: "What has to happen before you can present to a lead in eApp?", options: ["Log out of EPIC", "Send Lead to eApp from the three dots on the lead's line in EPIC", "Export a CSV", "Nothing"], a: 1, why: "The lead has to be sent from EPIC first." },
      { q: "They say, “Why is it free?” Where's your answer?", options: ["Appt", "Tips", "Rebuttals", "Settings"], a: 2, why: "Open Rebuttals and tap what they said." },
      { q: "On Zoom, what do you share?", options: ["Your whole screen", "Call Assist", "eApp", "EPIC"], a: 2, why: "Only eApp. Call Assist is your private script." },
      { q: "What do you do at the end of every call?", options: ["Close the panel", "Pick a disposition and save it", "Nothing if they didn't answer", "Text your manager"], a: 1, why: "Log every call, including no answers." }
    ]
  };
  const D = "Danielle";
  const TASKS = [
    { ep: "tab", p: "You're logged in to EPIC. Open the Geopointe Map tab." },
    { ep: "folder", p: "Open Saved Layers: click the yellow folder." },
    { ep: "every", p: "Press Everywhere, so you get leads from your whole state, not just what's on the map." },
    { ep: "layer", p: "Under Individual, click Call Clinic Leads. Those are the leads you dial." },
    { ep: "icon", p: "Your leads are in Mapped Data, under the map. Open Call Assist: click its icon next to the address bar." },
    { ep: "row", p: "Danielle Brooks is your next lead. Click her row, not her name.", why: "Click an empty spot on Danielle's row. Her name opens her record, and you'll need that later." },
    { p: "Call Assist read her info and picked the ADP script. Press Start call & load script.", ok: d => d.act === "start", hint: "[data-action=start]" },
    { say: [D, "No, it's just me and my daughter."], p: "You read the opening and asked if she's married. Tap her answer.", ok: d => /^choice:/.test(d.act) && d.text === "Not married", hint: ".choices .choice:nth-child(2)" },
    { say: [D, "Yes, Aubree. She's six."], p: "Tap her answer about kids.", ok: d => /^choice:/.test(d.act) && d.text === "Has kids", hint: ".choices .choice:nth-child(1)" },
    { p: "Say you tapped the wrong one. Go back a step: tap Not married in the row at the top.", ok: d => d.act === "rewind:1", hint: "[data-action='rewind:1']" },
    { p: "Now answer it again. She has a daughter.", ok: d => /^choice:/.test(d.act) && d.text === "Has kids", hint: ".choices .choice:nth-child(1)" },
    { say: [D, "Hold on. Why is it free?"], p: "That's an objection. Open Rebuttals.", ok: d => d.act === "tab:reb", hint: "[data-action='tab:reb']" },
    { p: "Tap the objection you heard.", ok: d => /^reb:/.test(d.act) && /free/i.test(d.text), hint: "[data-action='reb:5']" },
    { say: [D, "Oh, okay. I'm about to head out, though. Can we do this later?"], p: "Open the lines for booking a time.", ok: d => d.act === "tab:appt", hint: "[data-action='tab:appt']" },
    { p: "She's booked for 1:00 today. End the call.", ok: d => d.act === "end", hint: "[data-action=end]" },
    { p: "Pick the disposition that matches. (On a real call, set the time too.)", ok: d => /^dispo:/.test(d.act) && /appointment set/i.test(d.text), hint: "[data-action='dispo:3']" },
    { p: "Save it.", ok: d => d.act === "save", hint: "[data-action=save]" },
    { p: "Press Next lead to go back to your list.", ok: d => d.act === "reset", hint: "[data-action=reset]" },
    { ep: "dots", p: "It's 1:00. You can't present to a lead until it's in eApp. Back in EPIC, press the three dots (•••) on Danielle's line.", why: "Press the ••• at the start of Danielle's line." },
    { ep: "send", p: "Choose Send Lead to eApp. You don't need to open her details." },
    { p: "The lead is in eApp. Danielle is under Today's appointments in Call Assist. Press Start Zoom.", ok: d => /^appt:\d+:zoom/.test(d.act), hint: "[data-action^='appt:'][data-action$=':zoom']" }
  ];
  let sim = null;
  const simStop = () => { if (sim) { clearTimeout(sim.hintT); sim.phase = sim.phase === "run" ? "intro" : sim.phase; } };
  function simHint(now) {
    clearTimeout(sim.hintT);
    const show = () => { if (!sim || sim.phase !== "run") return; sim.hint = true; const t = TASKS[sim.k]; if (t.ep) { const r = document.querySelector("[data-ep=" + t.ep + "]"); if (r) r.classList.add("ephint"); } else { const w = win(); if (w) w.highlight(t.hint); } };
    if (now) show(); else { const w = win(); if (w) w.highlight(null); sim.hint = false; sim.hintT = setTimeout(show, 9000); }
  }
  function simGuard(d) {
    if (!sim || sim.phase !== "run") return true;
    if (["smaller", "bigger", "p:smaller", "p:bigger"].includes(d.act)) return true;
    const t = TASKS[sim.k];
    if (t.ok && t.ok(d)) return true;
    sim.wrong++; sim.flash = t.why || `Not that one${d.text ? ` (${d.text.slice(0, 40)})` : ""}. ${t.p}`;
    simHint(true); simPaint(); return false;
  }
  function simMsg(m) {
    if (!sim || sim.phase !== "run" || m.act === "present") return;
    const t = TASKS[sim.k]; if (!t.ok || !t.ok(m)) return;
    simNext();
  }
  function simNext() {
    sim.k++; sim.flash = "";
    if (sim.k >= TASKS.length) return simDone();
    const t = TASKS[sim.k], pv = TASKS[sim.k - 1];
    if (t.ep || pv.ep) render(); else simPaint();
    simHint(false);
    if (t.say) objSay(t.say[0], t.say[1], () => {});
  }
  function simDone() {
    clearTimeout(sim.hintT); const w = win(); if (w) { w.highlight(null); w.setGuard(null); }
    const score = Math.max(0, 100 - sim.wrong * 4), pass = score >= 80;
    sim.phase = "done"; sim.score = score; sim.pass = pass;
    if (!store.zoomSim) store.zoomSim = {};
    const prev = store.zoomSim[ID] || {};
    store.zoomSim[ID] = { pass: !!(prev.pass || pass), best: Math.max(prev.best || 0, score), tries: (prev.tries || 0) + 1, at: new Date().toISOString() };
    save(); try { notify("call_assist_practice", { module: ID, score, passed: pass }); } catch (e) {} checkModuleDone(ID);
    setTimeout(() => { if (sim && sim.phase === "done") render(); }, 1600);
  }
  function simStart() {
    sim = { phase: "run", k: 0, wrong: 0, flash: "" };
    ls("l:callLog", []);
    render(); simHint(false);
  }
  function simPaint() { const el = document.getElementById("caTask"); if (el) { el.innerHTML = simTaskHTML(); return; } render(); }
  function simTaskHTML() {
    const t = TASKS[sim.k];
    return `<div class="zs-task"><div><span class="zs-num">Task ${sim.k + 1} of ${TASKS.length}</span><b>${esc(t.p)}</b></div><div class="zs-meta"><span>Wrong presses: <b>${sim.wrong}</b></span></div></div>
      ${sim.flash ? `<div class="note w" role="status">${esc(sim.flash)}</div>` : ""}${t.say ? `<div class="ca-turn them"><p class="ca-said" style="font-size:20px"><b>${esc(t.say[0])}:</b> ${esc(t.say[1])}</p></div>` : ""}`;
  }
  const past = k => sim.k > TASKS.findIndex(t => t.ep === k);
  function epicHTML() {
    const tabs = ["Home", "Chatter", "Groups", "Leads", "Geopointe Map", "Accounts", "Opportunities", "Reports"];
    const rec = past("name"), onMap = past("tab") && !rec;
    const bar = `<div class="ep-url"><span>EPIC</span><button type="button" data-ep="icon" class="ep-icon" aria-label="Call Assist extension"><img src="${DIR}icons/icon48.png" alt="" width="20" height="20"></button></div>`;
    const nav = `<div class="ep-nav"><b>EPIC</b><span class="ep-prac">PRACTICE COPY</span></div><div class="ep-tabs">${tabs.map(t => `<button type="button" data-ep="${t === "Geopointe Map" ? "tab" : "x"}" class="${(t === "Geopointe Map" && onMap) || (t === "Leads" && rec) || (t === "Home" && !past("tab")) ? "on" : ""}">${t}</button>`).join("")}</div>`;
    let body;
    if (!past("tab")) body = `<div class="ep-blank">Welcome back${agentFirst() ? ", " + esc(agentFirst()) : ""}.</div>`;
    else if (rec) body = `<div class="ep-rec"><div class="ep-recname">Lead<b>DANIELLE BROOKS</b></div><div class="ep-sub"><button type="button" data-ep="x" class="${past("details") ? "" : "on"}">Feed</button><button type="button" data-ep="details" class="${past("details") ? "on" : ""}">Details</button></div>
      ${past("details") ? `<h4>Lead Information</h4><dl><dt>Name</dt><dd>DANIELLE BROOKS</dd><dt>Lead Type</dt><dd>Accidental Death Policy</dd><dt>Lead Status</dt><dd>Appointment Booked</dd><dt>Campaign Type</dt><dd>eApp Referral</dd><dt>Phone</dt><dd>(251) 555-0142</dd><dt>Lead Source</dt><dd>Agent</dd></dl><h4>Additional Information</h4><dl><dt>Last Date Downloaded to</dt><dd>${past("send") ? "Today" : ""} <button type="button" data-ep="send" class="ep-send" ${past("send") ? "disabled" : ""}>Send Lead to eApp</button></dd></dl><h4>Household Information</h4><dl><dt>Spouse First Name</dt><dd></dd><dt>Number of Dependents</dt><dd></dd></dl>` : `<div class="ep-blank">Recent updates on this lead</div>`}</div>`;
    else {
      const open = past("folder"), map = past("layer");
      const tools = `<div class="ep-tools"><button type="button" data-ep="folder" aria-label="Saved Layers (yellow folder)">📂</button><button type="button" data-ep="x" aria-label="Mapped layers">🗂️</button><button type="button" data-ep="x" aria-label="Search">🔍</button><button type="button" data-ep="x" aria-label="Routes">🧭</button></div>`;
      body = `<div class="ep-map"><div class="ep-side"><div class="ep-sideh">${open ? "Saved Layers" : "Mapped Layers"}</div>${open ? `<div class="ep-seg">${["Nearby", "Shape", "Map View", "Everywhere"].map(x => `<button type="button" data-ep="${x === "Everywhere" ? "every" : "x"}" class="${(past("every") ? x === "Everywhere" : x === "Shape") ? "on" : ""}">${x}</button>`).join("")}</div><div class="ep-tree"><span>📁 Individual</span><button type="button" data-ep="layer">Call Clinic Leads</button><button type="button" data-ep="x">IND Appointments</button><button type="button" data-ep="x">IND Drop By Leads</button><button type="button" data-ep="x">IND Scheduled Follow Ups</button></div>` : `<p>There are no layers on the map.</p>`}${tools}</div>${map ? `<span class="ep-pin" style="left:62%;top:40%">📍</span><span class="ep-pin" style="left:70%;top:55%">📍</span><span class="ep-pin" style="left:78%;top:34%">📍</span>` : ""}</div>
        <div class="ep-data"><b>Mapped Data</b> ${map ? `<span class="ep-count">Call Clinic Leads <i>3</i></span>` : `<span>No records have been mapped</span>`}</div>
        ${map ? `<table><thead><tr><th>Actions</th><th>Full Name</th><th>Address</th><th>Phone</th><th>Sponsor</th><th>Relationship</th></tr></thead><tbody>${["brooks", "johnson", "whitaker"].map(k => { const l = LEADS[k], b = k === "brooks"; return `<tr class="ld ${b && past("row") ? "sel" : ""}" data-ep="${b ? "row" : "x"}"><td class="ep-act">${b ? `<button type="button" data-ep="dots" class="ep-dots" aria-label="Actions for Danielle Brooks">📍 •••</button>${past("dots") && !past("send") ? `<div class="ep-mn2" role="menu"><button type="button" data-ep="x" role="menuitem">Chatter Feed</button><button type="button" data-ep="send" role="menuitem">Send Lead to eApp</button></div>` : ""}` : "📍 ···"}</td><td><button type="button" data-ep="${b ? "name" : "x"}">${esc(l.name.toUpperCase())}</button></td><td>${esc(l.address.toUpperCase())}</td><td>${esc(l.phone)}</td><td>${esc((l.sponsor || "").toUpperCase())}</td><td>${esc((l.relationship || "").toUpperCase())}</td></tr>`; }).join("")}</tbody></table>` : ""}`;
    }
    return `<div class="ca-epic">${bar}${nav}${body}</div>`;
  }
  function epicClick(k) {
    if (!sim || sim.phase !== "run") return;
    const t = TASKS[sim.k];
    if (!t.ep || t.ep !== k) { sim.wrong++; sim.flash = t.ep ? (t.why || "Not that one. " + t.p) : "That one's in Call Assist, on the right. " + t.p; simHint(true); simPaint(); return; }
    if (k === "icon") { openPanel("panel", null, { onReady: () => simHint(false) }); CA.guard = simGuard; CA.onMsg = simMsg; }
    if (k === "row") { const w = win(); if (w) w.setLead(LEADS.brooks); }
    simNext();
  }
  const oZoomView = zoomSimView, oBindZoom = bindZoomSim;
  zoomSimView = function (id) {
    if (id !== ID) return oZoomView(id).replace(/Presentation tool/g, "Call Assist").replace(/Never the tool/g, "Never Call Assist").replace(/the Client screen window/g, "the eApp window").replace(/[Cc]lient screen/g, "eApp window").replace(/eApp/g, "eApp");
    if (!sim) sim = { phase: "intro" };
    const best = (store.zoomSim || {})[ID], m = MODULES.find(x => x.id === ID);
    let h = `<div class="page zs-page"><div class="eyebrow">Call Assist practice</div><h1>${esc(m.title)}</h1>`;
    if (sim.phase === "run") h += `<div id="caTask" aria-live="polite">${simTaskHTML()}</div><div style="margin-top:14px">${epicHTML()}</div><div class="row" style="margin-top:14px"><button class="btn secondary" id="caStop" type="button">Stop</button></div>`;
    else if (sim.phase === "done") h += `<div class="result-banner ${sim.pass ? "pass" : "fail"}"><div class="row spread"><div class="big">${sim.pass ? "Passed" : "Not yet"}</div><div class="big">${sim.score}</div></div><p>${sim.pass ? "You pulled up a lead, worked the call, logged it and sent it to eApp. Every practice from here uses this same panel." : "Run it again until you know where everything is."}</p></div>
      <div class="row">${sim.pass ? (() => { const n = MODULES[MODULES.indexOf(m) + 1]; return n ? `<button class="btn" data-go="module" data-id="${n.id}" type="button">Next: ${esc(n.title)}</button>` : ""; })() : ""}<button class="btn ${sim.pass ? "secondary" : ""}" id="caStart" type="button">Run it again</button><button class="btn secondary" data-go="module" data-id="${ID}" type="button">Back to the lesson</button></div>`;
    else h += `<p class="lead">Log in to EPIC, pull up your leads, open Call Assist, work a call, book it, and send the lead to eApp. ${TASKS.length} quick tasks, about 5 minutes.</p>
      ${room() ? "" : `<div class="warn"><b>Use a computer for this one</b>Call Assist runs in Chrome on a computer. Open your invite link there and pick up where you left off.</div>`}
      <div class="card"><p>Do what each task says, in EPIC on the left or Call Assist on the right. Not sure where to press? Wait a few seconds and it lights up. Pass with 80 or better.${best ? ` Your best: ${best.best}.` : ""}</p>
      <div class="row"><button class="btn" id="caStart" type="button" ${room() ? "" : "disabled"}>Start</button><button class="btn secondary" data-go="module" data-id="${ID}" type="button">Back to the lesson</button></div></div>`;
    return h + `</div>`;
  };
  bindZoomSim = function () {
    if (view.id !== ID) return oBindZoom();
    const s = document.getElementById("caStart"); if (s) s.onclick = simStart;
    const x = document.getElementById("caStop"); if (x) x.onclick = () => { simStop(); closePanel(); render(); };
    document.querySelectorAll("[data-ep]").forEach(b => b.onclick = e => { e.stopPropagation(); epicClick(b.dataset.ep); });
  };
  const oModuleView = moduleView;
  moduleView = function (id) {
    const h = oModuleView(id); if (id !== ID) return h;
    return h.replace(/Zoom practice(?=\s*(<span|<\/h3>))/g, "EPIC practice").replace(/Run a practice (Zoom )?meeting:.*?<\/p>/, `From your lead list to a lead that's ready to present: ${TASKS.length} quick steps.</p>`).replace(/Start Zoom practice/g, "Start");
  };
  const oHome = homeView;
  homeView = function () { return oHome().replace(/Zoom practice: (EPIC|The eApp|Rapport|Referral|The Close)/g, "Practice: $1"); };
  const oPick = familyPickView;
  familyPickView = function (mode) { return oPick(mode).replace("<li>Press <b>Script</b> any time to open your presentation tool at your step, already filled in with this family's names.</li>", "<li><b>Call Assist</b> opens beside the call with the lead loaded, like it does beside EPIC and eApp. It doesn't follow your slides, so press Next in both.</li>"); };

  /* Adding a lesson must never lock someone out of lessons they already passed. */
  const oUnlocked = moduleUnlocked;
  moduleUnlocked = function (i) { return (!!MODULES[i] && moduleDone(MODULES[i].id)) || oUnlocked(i); };

  /* Put the lesson in the course: end of Day 1 in the Quick Start, after the first lesson in the full Academy. */
  ZOOM_LESSON[ID] = TASKS.map((_, i) => "ca" + i);
  const at = Math.max(0, Math.min(...["c01", "c02"].map(x => MODULES.findIndex(m => m.id === x)).filter(x => x >= 0)));
  MODULES.splice(at, 0, Object.assign({ section: (MODULES[at - 1] || MODULES[0]).section }, LESSON));

  /* Lesson wording that still described the old presentation tool. */
  const TXT = [
    [/Your presentation tool asks for both on its Setup screen, along with the lead type and names, then fills in the script and switches its instructions to match\./, "Call Assist has a switch for each at the top of your presentation script: <b>Appt or Now</b>, and <b>Zoom or Phone</b>. The names and lead type come from EPIC."],
    [/On the Setup screen of your presentation tool/, "At the top of the presentation script in Call Assist"],
    [/The tool's Setup screen fills in the script for[^"]*/, "Call Assist changes the script to match what you pick."],
    [/In your presentation tool, press <b>📞 Make the call<\/b>, pick the lead type and whether it's new or aged, and it gives you one line at a time\. Press O for a rebuttal any time\./, "In Call Assist, click the lead in EPIC, pick New or Old, and press <b>Start call</b>. Tap their answers and it gives you the next line. Open <b>Rebuttals</b> any time."],
    [/Your presentation tool switches to phone presentation wording/, "Call Assist switches to phone presentation wording"],
    [/Your presentation tool switches this for you\./, "Call Assist switches this for you when you press Phone."],
    [/The presentation tool with your script/, "Call Assist"],
    [/your client screen\. Never your whole screen, and never the presentation tool|your client screen\. Never your whole screen, and never <b>the presentation tool<\/b>/, "eApp. Never your whole screen, and never Call Assist"],
    [/Share only the client screen so they never see your script, notes or rebuttals\./, "Share only eApp so they never see Call Assist, with your script, notes and rebuttals."],
    [/Share the client screen, not the tool/, "Share eApp, not Call Assist"],
    [/Your presentation tool has a <b>client screen<\/b>.*?the client screen follows\./, "<b>eApp</b> is what the client sees: the slides and the e-App. <b>Call Assist</b> is what you read: your script, notes and rebuttals. On Zoom, share the <i>eApp window</i> and keep Call Assist beside it. Each time you move to a new slide in eApp, press Next in Call Assist too."],
    [/If you share your whole screen or the tool's window, the client sees your script, your notes about them, and the rebuttals\. Always share the client screen window\./, "If you share your whole screen or Call Assist, the client sees your script, your notes about them, and the rebuttals. Always share the eApp window."],
    [/share your eApp instead\. The client screen shows a plain Globe Life screen during those steps\./, "share the eApp so they see their own numbers."],
    [/^How many claims are fulfilled every year, per the slide\?$/, "How many claims are fulfilled every year, per the script?"],
    [/^The client screen window$/, "The eApp window"],
    [/^The client screen$/, "The eApp slides"],
    [/^Your eApp$/, "The eApp"],
    [/^It shows only the slide\.$/, "It shows only what the client should see."],
    [/share the tool's window instead/, "share Call Assist instead"],
    [/^Always share the client screen\.$/, "Always share eApp."],
    [/then share the client screen\./, "then share eApp."]
  ];
  const swap = x => { if (typeof x === "string") { TXT.forEach(t => { if (t[0].test(x)) { x = x.replace(t[0], t[1]); t[2] = true; } }); return x; } if (Array.isArray(x)) return x.map(swap); if (x && typeof x === "object") { Object.keys(x).forEach(k => { x[k] = swap(x[k]); }); } return x; };
  MODULES.forEach(m => { m.blocks = swap(m.blocks); m.quiz = swap(m.quiz || []); m.summary = swap(m.summary); });

  /* Close the panel whenever the screen it belongs to goes away. */
  const oRender = render;
  render = function () {
    const r = oRender.apply(this, arguments);
    const keep = (view.name === "call" && rp) || (view.name === "roleplay" && rpl && (rpl.phase === "run" || rpl.caOpening)) || (view.name === "zoomsim" && view.id === ID && sim && (sim.phase === "run")) || (CA.keep && CA.keep());
    if (!keep && CA.page) { if (view.name !== "zoomsim") simStop(); closePanel(); if (toolOpenAt === "ca") toolOpenAt = null; }
    if (view.name !== "call") { const d = document.getElementById("caWrap"); if (d) d.remove(); }
    return r;
  };
  window.__CA = { openPanel, closePanel, room, ls, leadFor, agentFirst, CA, TASKS, TXT, LEADS, win };
  render();
})();
