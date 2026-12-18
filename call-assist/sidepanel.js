(() => {
  const D = window.CA_DATA;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => { const m = Math.floor(n / 60), x = n % 60; return m + ":" + (x < 10 ? "0" : "") + x; };

  const S = {
    settings: null,
    lead: { connected: false, fields: {}, tabId: null, url: "", reason: "" },
    leadType: "", leadTypeFromEpic: false, ver: "new",
    stage: "ready", path: [], tab: "script", reb: null,
    startedAt: 0, secs: 0, dispo: null, when: "", notes: "", fillEpic: false,
    fs: 16, log: []
  };
  let timer = null;

  // ---------- settings / storage ----------
  function loadLog() {
    return new Promise((r) => chrome.storage.local.get({ callLog: [], fs: 16 }, (res) => { S.log = res.callLog || []; S.fs = res.fs || 16; r(); }));
  }
  function saveLog() { return new Promise((r) => chrome.storage.local.set({ callLog: S.log.slice(-3000) }, r)); }
  function dispositions() {
    return (S.settings.dispositions || "").split("\n").map((l) => l.trim()).filter(Boolean)
      .map((l) => ({ label: l.replace(/^\*\s*/, ""), date: l.startsWith("*") }));
  }

  // ---------- reading the EPIC page ----------
  async function activeTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab || null;
  }
  const isEpicUrl = (u) => /^https:\/\/[^/]*(salesforce\.com|force\.com|site\.com|visualforce\.com|salesforce-sites\.com|geopointe\.com)\//i.test(u || "");

  // Ask every frame of the tab to read the lead; keep the frame that found one.
  async function readFrames(tabId) {
    const run = () => chrome.scripting.executeScript({
      target: { tabId, allFrames: true },
      func: (labels) => (window.__callAssistRead ? window.__callAssistRead(labels) : null),
      args: [S.settings.fieldLabels]
    });
    let results;
    try { results = await run(); } catch (e) { return { ok: false, reason: String(e.message || e) }; }
    if (!results.some((r) => r.result)) {
      try { await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, files: ["content.js"] }); results = await run(); }
      catch (e) { return { ok: false, reason: String(e.message || e) }; }
    }
    const hit = results.find((r) => r.result && r.result.found);
    if (hit) return { ok: true, found: true, frameId: hit.frameId, ...hit.result };
    return { ok: results.some((r) => r.result), found: false };
  }

  function send(tabId, msg, frameId) {
    return new Promise((resolve) => {
      chrome.tabs.sendMessage(tabId, msg, frameId != null ? { frameId } : {}, (res) => {
        if (chrome.runtime.lastError) resolve({ ok: false, noScript: true, reason: chrome.runtime.lastError.message });
        else resolve(res || { ok: false, reason: "No response" });
      });
    });
  }
  async function sendWithInject(tabId, msg, frameId) {
    let res = await send(tabId, msg, frameId);
    if (res && res.noScript) {
      try { await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, files: ["content.js"] }); } catch (e) { return { ok: false, reason: String(e.message || e) }; }
      res = await send(tabId, msg, frameId);
    }
    return res;
  }

  function detectType(text) {
    const t = (text || "").toLowerCase();
    if (!t) return null;
    for (const line of (S.settings.leadTypeRules || "").split("\n")) {
      const m = line.split("=");
      if (m.length < 2) continue;
      const kw = m[0].trim().toLowerCase(), sc = m[1].trim().toLowerCase();
      if (kw && t.includes(kw) && D.LEAD_LABELS[sc]) return sc;
    }
    return null;
  }

  async function refreshLead() {
    if (S.stage !== "ready" || S.locked) return; // never swap the lead mid-call
    const tab = await activeTab();
    if (!tab || !isEpicUrl(tab.url)) {
      S.lead = { connected: false, fields: {}, tabId: tab ? tab.id : null, url: tab ? tab.url : "", reason: "This tab isn't an EPIC page." };
      render(); return;
    }
    const res = await readFrames(tab.id);
    if (!res.ok) {
      S.lead = { connected: false, fields: {}, tabId: tab.id, url: tab.url, reason: "Couldn't read this page" + (res.reason ? ": " + res.reason : ". Try Refresh.") };
      render(); return;
    }
    if (!res.found) {
      S.lead = { connected: false, fields: {}, tabId: tab.id, url: tab.url, reason: "Click a lead's row (or its phone number), a map pin, or open a lead record." };
      render(); return;
    }
    S.lead = { connected: true, fields: res.fields || {}, tabId: tab.id, frameId: res.frameId, url: res.url, reason: "" };
    let t = detectType(S.lead.fields.leadType) || detectType(S.lead.fields.campaignType);
    S.leadTypeWhy = t ? "from EPIC" : "";
    // No lead type on the row, but a sponsor means it's a referral.
    const fb = S.settings.sponsorFallback;
    if (!t && fb && fb !== "none" && S.lead.fields.sponsor && D.LEAD_LABELS[fb]) { t = fb; S.leadTypeWhy = "has a sponsor"; }
    if (t) { S.leadType = t; S.leadTypeFromEpic = true; } else { S.leadType = ""; S.leadTypeFromEpic = false; }
    render();
  }

  // ---------- diagnostics ----------
  async function diagnose() {
    const rep = { version: chrome.runtime.getManifest().version, time: new Date().toLocaleString(), presentationLog: S.presentLog || [], lastError: S.lastError || "", floatingSupported: "documentPictureInPicture" in window };
    const tab = await activeTab();
    rep.tabUrl = tab ? (tab.url || "(no access to url)").split("?")[0] : "(no active tab)";
    rep.recognisedAsEpic = !!(tab && isEpicUrl(tab.url));
    if (tab) {
      try {
        const frames = await chrome.webNavigation.getAllFrames({ tabId: tab.id });
        rep.frames = (frames || []).map((f) => f.frameId + ": " + (f.url || "").split("?")[0]).slice(0, 15);
      } catch (e) { rep.framesError = String(e.message || e); }
      const runDiag = () => chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: true },
        func: (labels) => (window.__callAssistDiag ? window.__callAssistDiag(labels) : "content script not loaded in this frame"),
        args: [S.settings.fieldLabels]
      });
      try {
        let res = await runDiag();
        if (!res.some((r) => r.result && typeof r.result === "object")) {
          rep.injected = true;
          await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ["content.js"] });
          res = await runDiag();
        }
        rep.perFrame = res.map((r) => ({ frameId: r.frameId, result: r.result }));
      } catch (e) { rep.scriptError = String(e.message || e); }
    }
    S.diag = JSON.stringify(rep, null, 2);
    render();
  }

  // ---------- script text ----------
  const titleCase = (s) => s.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, p, c) => p + c.toUpperCase());
  // "ABLE, HOWARD" -> "Howard Able";  "ABRAHAM MCMILLIAN" -> "Abraham Mcmillian"
  function displayName(n) {
    if (!n) return "";
    let s = n.trim();
    if (s.includes(",")) { const [last, rest] = s.split(/,(.*)/); s = (rest || "").trim() + " " + last.trim(); }
    s = s.replace(/^[?.\s]+/, "").trim();
    return s === s.toUpperCase() || s === s.toLowerCase() ? titleCase(s) : s;
  }
  function names() {
    const f = S.lead.fields || {};
    const first = f.firstName ? displayName(f.firstName) : (displayName(f.name).split(/\s+/)[0] || "");
    return {
      client: first || "(client)", CLIENT: (first || "(client)").toUpperCase(),
      agent: S.settings.agentName || "(agent)",
      sponsor: f.sponsor ? displayName(f.sponsor).split(/\s+/)[0] : "(sponsor)", sponsorFull: f.sponsor ? displayName(f.sponsor) : "(sponsor)", rel: f.relationship ? f.relationship.toLowerCase() : "(relationship)",
      ...SPONSOR_PRONOUNS(f.sponsor ? displayName(f.sponsor).split(/\s+/)[0] : "", f.sponsorGender)
    };
  }
  // What the client already answered: if they said they're not married, drop the spouse lines.
  const single = () => !!(S.vars && S.vars.married === false);
  const forThem = (t) => single() ? String(t).replace(/\byou and your spouse\b/gi, "you").replace(/\byou both\b/gi, "you") : t;
  function paraHtml(str) {
    str = forThem(str);
    const n = names();
    const fillPlain = (t) => t.replace(/\{(client|CLIENT|agent|sponsorFull|sponsor|rel|She|she|her|theirs|their)\}/g, (m, k) => n[k]);
    return "<p style=\"font-size:" + S.fs + "px\">" + str.split(/(\[[^\]]*\])/).map((p) => {
      if (!p) return "";
      if (p[0] === "[" && p[p.length - 1] === "]") return "<span class=\"hl\">" + esc(fillPlain(p.slice(1, -1))) + "</span>";
      return p.split(/(\{(?:client|CLIENT|agent|sponsorFull|sponsor|rel|She|she|her|theirs|their)\})/).map((q) => {
        const m = q.match(/^\{(\w+)\}$/);
        return m ? "<span class=\"hl\">" + esc(n[m[1]]) + "</span>" : esc(q);
      }).join("");
    }).join("") + "</p>";
  }
  const parasHtml = (arr) => arr.map(paraHtml).join("");
  function scriptKey() {
    if (S.leadType === "adp") return S.ver === "new" ? "adpNew" : "adpOld";
    if (S.leadType === "pre") return S.ver === "new" ? "preNew" : "preOld";
    return S.leadType;
  }

  // ---------- render ----------
  function render() {
    if (S.locked) { renderLocked(); return; }
    renderPill(); renderLead(); renderTabs(); renderBody(); renderFoot();
  }

  // ---------- license lock ----------
  function renderLocked() {
    const L = window.CA_License, C = L.CFG;
    $("pill").textContent = "Locked"; $("pill").className = "pill pill-ready";
    $("tabs").hidden = true; $("tabs").innerHTML = "";
    $("lead").className = "lead-card";
    $("lead").innerHTML = "<div class=\"lock\"><h2>Activate Call Assist</h2>" +
      "<p>Enter the license key from your purchase email.</p>" +
      (S.lockMsg ? "<p class=\"err\" role=\"alert\">" + esc(S.lockMsg) + "</p>" : "") +
      "<label for=\"lic-key\" class=\"h\">License key</label><input id=\"lic-key\" type=\"text\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"CA-XXXX-XXXX-XXXX\" value=\"" + esc(S.lockKey || "") + "\">" +
      "<button type=\"button\" class=\"btn btn-primary\" data-action=\"activate\"" + (S.activating ? " disabled" : "") + ">" + (S.activating ? "Checking…" : "Activate") + "</button>" +
      (C.buyUrl ? "<div class=\"divider\">No key yet?</div><button type=\"button\" class=\"btn btn-ghost\" data-action=\"buy\">Get Call Assist · " + esc(C.price || "") + "</button><p>Have a promotion code? Enter it at checkout.</p>" : "") +
      "</div>";
    $("body").innerHTML = "";
    $("foot").innerHTML = (C.manageUrl ? "<button type=\"button\" class=\"foot-link\" data-action=\"manage\">Manage subscription</button>" : "");
  }

  async function checkLicense(force) {
    const r = await window.CA_License.check(force);
    const wasLocked = S.locked;
    S.locked = !r.ok;
    if (!r.ok) { S.lockKey = r.key || S.lockKey || ""; S.lockMsg = r.reason === "no-key" ? "" : window.CA_License.explain(r.reason); }
    if (S.locked !== wasLocked || S.locked) render();
    if (!S.locked && wasLocked) refreshLead();
  }


  function renderPill() {
    const p = $("pill");
    const map = { ready: ["Ready", "pill-ready"], live: ["● On call " + fmt(S.secs), "pill-live"], dispo: ["Wrap-up " + fmt(S.secs), "pill-dispo"], done: ["Logged", "pill-done"] };
    const [t, c] = map[S.stage];
    p.textContent = t; p.className = "pill " + c;
  }

  function renderLead() {
    const f = S.lead.fields || {};
    if (S.stage !== "ready") {
      const sc = D.SCRIPTS[scriptKey()];
      $("lead").className = "lead-card lead-compact";
      $("lead").innerHTML = "<div class=\"compact-row\"><div class=\"compact-who\"><b>" + esc(displayName(f.name) || "Unknown name") + "</b><span>" + esc(f.phone || "") + "</span></div>" +
        "<span class=\"chip\"><b>" + esc(sc ? sc.title : "") + "</b></span></div>" +
        (f.sponsor ? "<div class=\"lead-sub\">Sponsor: " + esc(displayName(f.sponsor)) + (f.relationship ? " (" + esc(f.relationship.toLowerCase()) + ")" : "") + "</div>" : "");
      return;
    }
    $("lead").className = "lead-card";
    const sub = [f.phone, f.age ? "Age " + f.age : ""].filter(Boolean).join(" · ");
    const chips = [];
    if (f.leadType) chips.push(["Lead type", f.leadType]);
    if (f.campaignType) chips.push(["Campaign", f.campaignType]);
    if (f.status) chips.push(["Status", f.status]);
    if (f.sponsor) chips.push(["Sponsor", f.sponsor + (f.relationship ? " (" + f.relationship + ")" : "")]);
    if (f.spouse) chips.push(["Spouse", f.spouse]);
    const typeNote = S.lead.connected ? (S.leadTypeFromEpic ? "Lead type (" + (S.leadTypeWhy || "from EPIC") + ")" : "Lead type (pick one)") : "Lead type";
    const hasVer = S.leadType === "adp" || S.leadType === "pre";
    const locked = S.stage !== "ready";
    $("lead").innerHTML =
      "<div class=\"src " + (S.lead.connected ? "src-ok" : "src-off") + "\"><span>" + (S.lead.connected ? "Read from open EPIC record" : esc(S.lead.reason || "Not connected to EPIC")) + "</span>" +
      (locked ? "" : "<span><button type=\"button\" class=\"link-btn\" data-action=\"diagnose\">Diagnose</button><button type=\"button\" class=\"link-btn\" data-action=\"refresh\">Refresh</button></span>") + "</div>" +
      (S.lead.connected ? "<div><div class=\"lead-name\">" + esc(displayName(f.name) || "Unknown name") + "</div>" + (sub ? "<div class=\"lead-sub\">" + esc(sub) + "</div>" : "") + "</div>" : "") +
      "<div class=\"row\"><div class=\"field\"><label for=\"lead-type\">" + typeNote + "</label><select id=\"lead-type\">" +
      (S.leadType ? "" : "<option value=\"\" selected disabled>Choose a script…</option>") +
      Object.keys(D.LEAD_LABELS).map((k) => "<option value=\"" + k + "\"" + (k === S.leadType ? " selected" : "") + ">" + esc(D.LEAD_LABELS[k]) + "</option>").join("") +
      "</select></div>" +
      (hasVer ? "<div class=\"seg\" role=\"group\" aria-label=\"Script version\"><button type=\"button\" data-action=\"ver-new\" class=\"" + (S.ver === "new" ? "on" : "") + "\">New</button><button type=\"button\" data-action=\"ver-old\" class=\"" + (S.ver === "old" ? "on" : "") + "\">Old</button></div>" : "") +
      "</div>" +
      (chips.length ? "<div class=\"chips\">" + chips.map((c) => "<span class=\"chip\"><span>" + esc(c[0]) + ":</span> <b>" + esc(c[1]) + "</b></span>").join("") + "</div>" : "") +
      (S.stage === "ready" ? "<button type=\"button\" class=\"btn btn-primary\" data-action=\"start\"" + (S.leadType ? "" : " disabled") + "><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" aria-hidden=\"true\"><polygon points=\"6 4 20 12 6 20 6 4\"/></svg>Start call &amp; load script</button>" : "");
  }

  function renderTabs() {
    const el = $("tabs");
    el.hidden = S.stage !== "live";
    if (el.hidden) { el.innerHTML = ""; return; }
    el.innerHTML = [["script", "Script"], ["reb", "Rebuttals"], ["appt", "Appt"], ["tips", "Tips"]]
      .map((t) => "<button type=\"button\" data-action=\"tab:" + t[0] + "\" class=\"" + (S.tab === t[0] ? "on" : "") + "\">" + t[1] + "</button>").join("");
  }

  function buildThread(sc) {
    const vars = { married: null, spouseHome: null };
    const items = [];
    let cur = sc.start, finished = false;
    S.path.forEach((step, i) => {
      const node = sc.nodes[step.node];
      const ch = node.choices[step.choice];
      if (ch.set) Object.assign(vars, ch.set);
      const appt = !!(ch.apptCheck && vars.married === true && vars.spouseHome === false);
      items.push({ node: step.node, choices: node.choices, sel: step.choice, resp: appt ? D.APPT_SPOUSE : ch.say, appt });
      if (ch.end) { cur = null; finished = true; } else cur = ch.next;
    });
    if (cur) items.push({ node: cur, choices: sc.nodes[cur].choices, sel: null, resp: null, appt: false });
    S.vars = vars;
    return { items, finished };
  }

  function renderBody() {
    const b = $("body");
    const sc = D.SCRIPTS[scriptKey()] || D.SCRIPTS.preNew;
    let h = "";
    if (S.stage === "ready" && S.diag) {
      h += "<div class=\"card\"><div class=\"log-head\"><span class=\"card-label\">DIAGNOSTIC REPORT</span><span><button type=\"button\" class=\"link-btn\" data-action=\"copy-diag\">Copy</button><button type=\"button\" class=\"link-btn\" data-action=\"close-diag\">Close</button></span></div>" +
        "<pre style=\"margin:0;white-space:pre-wrap;word-break:break-word;font-size:11px;line-height:1.4;max-height:420px;overflow:auto\">" + esc(S.diag) + "</pre></div>";
    }
    if (S.stage === "ready") {
      const today = new Date().toDateString();
      const rows = S.log.filter((r) => new Date(r.ts).toDateString() === today).slice().reverse();
      const appts = rows.filter((r) => /appointment|sold/i.test(r.dispo)).length;
      const contacts = rows.filter((r) => !/no answer|voicemail|disconnected|wrong number/i.test(r.dispo)).length;
      const ap = todaysAppts();
      if (ap.length) {
        h += "<div class=\"pres-pick\"><span class=\"h\">Today's appointments</span>" + ap.map((r) => "<div class=\"appt\"><div class=\"who\"><b>" + esc(r.name || "Unknown") + "</b><span>" + esc((r.when ? new Date(r.when).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " · " : "") + (r.phone || "")) + "</span></div><div class=\"row\"><button type=\"button\" class=\"btn btn-ghost\" data-action=\"appt:" + r.ts + ":phone\">Phone</button><button type=\"button\" class=\"btn btn-primary\" data-action=\"appt:" + r.ts + ":zoom\">Start Zoom</button></div></div>").join("") + "</div>";
      }
      h += "<div class=\"log-head\"><span class=\"h\">Today: " + rows.length + " dials · " + contacts + " contacts · " + appts + " appts/sales</span>" +
        (S.log.length ? "<button type=\"button\" class=\"link-btn\" data-action=\"export\">Export CSV</button>" : "") + "</div>";
      if (!rows.length) h += "<div class=\"empty\">No calls logged today yet.</div>";
      rows.slice(0, 50).forEach((r) => {
        h += "<div class=\"log-row\"><div class=\"who\"><b>" + esc(r.name || "Unknown") + "</b><span>" + esc(D.LEAD_LABELS[r.leadType] || "") + " · " + esc(new Date(r.ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })) + " · " + fmt(r.secs || 0) + "</span></div><span class=\"tag " + tagClass(r.dispo) + "\">" + esc(r.dispo) + "</span></div>";
      });
    } else if (S.stage === "live" && S.tab === "script") {
      const th = buildThread(sc);
      const answered = th.items.filter((it) => it.sel != null);
      const current = th.items.find((it) => it.sel == null);
      const last = answered[answered.length - 1];
      h += "<div class=\"script-head\"><span class=\"script-title\">" + esc(sc.title) + "</span><div class=\"size-btns\"><button type=\"button\" data-action=\"smaller\" aria-label=\"Smaller script text\">A−</button><button type=\"button\" data-action=\"bigger\" aria-label=\"Larger script text\">A+</button></div></div>";
      if (!answered.length) {
        h += "<div class=\"card\">" + parasHtml(sc.intro) + "</div>";
      } else {
        // Answers so far, as a trail; tap one to go back to that question.
        h += "<div class=\"trail\"><button type=\"button\" class=\"trail-btn\" data-action=\"rewind:0\">Opening</button>" +
          answered.map((it, i) => "<span aria-hidden=\"true\">›</span><button type=\"button\" class=\"trail-btn\" data-action=\"rewind:" + (i + 1) + "\" title=\"Change this answer\">" + esc(it.choices[it.sel].label) + "</button>").join("") + "</div>";
        h += "<div class=\"card" + (last.appt ? " card-appt" : "") + "\">" + (last.appt ? "<span class=\"card-label\">SET APPOINTMENT · SPOUSE NOT HOME</span>" : "") + parasHtml(last.resp) + "</div>";
      }
      if (current) {
        const i = th.items.indexOf(current);
        h += "<div class=\"choices\">" + current.choices.map((c, j) => "<button type=\"button\" class=\"choice\" data-action=\"choice:" + i + ":" + j + "\">" + esc(c.label) + "</button>").join("") + "</div>";
      }
      if (th.finished) h += "<div class=\"end-card\"><b>End of script</b>" + "<div class=\"row\"><button type=\"button\" class=\"btn btn-ghost\" data-action=\"present:phone\">Phone presentation</button><button type=\"button\" class=\"btn btn-dark\" data-action=\"present:zoom\">Zoom presentation</button></div><button type=\"button\" class=\"link-btn\" data-action=\"tab:appt\">Appointment script instead</button></div>";
    } else if (S.stage === "live" && S.tab === "reb") {
      if (S.reb != null && sc.rebs[S.reb]) h += "<div class=\"card card-reb\"><span class=\"card-label\">SAY THIS · " + esc(sc.rebs[S.reb][0].toUpperCase()) + "</span>" + parasHtml(sc.rebs[S.reb][1]) + "</div>";
      else h += "<span class=\"h\">" + esc(sc.title) + " · tap the objection you heard</span>";
      h += "<div class=\"grid2\">" + sc.rebs.map((r, j) => "<button type=\"button\" class=\"opt" + (S.reb === j ? " on" : "") + "\" data-action=\"reb:" + j + "\">" + esc(r[0]) + "</button>").join("") + "</div>";
    } else if (S.stage === "live" && S.tab === "appt") {
      h += "<div class=\"card card-appt\"><span class=\"card-label\">APPOINTMENT SETTING SCRIPT</span>" + parasHtml(D.APPT_GENERAL.filter((l) => !(single() && /^\[If married:\]/.test(l)))) + "</div>";
    } else if (S.stage === "live" && S.tab === "tips") {
      sc.tips.forEach((sec, i) => { h += "<details class=\"tips-sec\"" + (i === 1 ? " open" : "") + "><summary>" + esc(sec.h) + "</summary><ul>" + sec.items.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul></details>"; });
    } else if (S.stage === "dispo") {
      const ds = dispositions();
      const cur = ds.find((d) => d.label === S.dispo);
      h += "<div class=\"pres-pick\"><span class=\"h\">Presenting now?</span><div class=\"row\"><button type=\"button\" class=\"btn btn-ghost\" data-action=\"pdispo:phone\">Phone presentation</button><button type=\"button\" class=\"btn btn-primary\" data-action=\"pdispo:zoom\">Zoom presentation</button></div><span class=\"muted\" style=\"font-size:12px\">Logs this call" + (S.dispo ? " as \u201c" + esc(S.dispo) + "\u201d" : " as Presenting Now") + " and opens the presentation beside eApp.</span></div>";
      h += "<span class=\"h\">Or choose a disposition</span><div class=\"grid2\">" + ds.map((d, j) => "<button type=\"button\" class=\"opt" + (S.dispo === d.label ? " on" : "") + "\" data-action=\"dispo:" + j + "\">" + esc(d.label) + "</button>").join("") + "</div>";
      if (cur && cur.date) h += "<div class=\"form-col\"><label for=\"when\">Callback / appointment time</label><input id=\"when\" type=\"datetime-local\" value=\"" + esc(S.when) + "\"></div>";
      h += "<div class=\"form-col\"><label for=\"notes\">Notes</label><textarea id=\"notes\" rows=\"4\" placeholder=\"Spouse home after 5, two kids, banks local…\">" + esc(S.notes) + "</textarea></div>";
      // (No "fill in EPIC" option: the real EPIC doesn't allow it. Log the call in EPIC yourself.)
    } else if (S.stage === "done") {
      const last = S.log[S.log.length - 1] || {};
      h += "<div class=\"done\"><div class=\"tick\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#2F6B34\" stroke-width=\"2.5\" aria-hidden=\"true\"><polyline points=\"20 6 9 17 4 12\"/></svg></div><b style=\"font-size:17px\">Call logged</b><span>" + esc((D.LEAD_LABELS[last.leadType] || "") + " · " + (last.dispo || "") + " · " + fmt(last.secs || 0)) + "</span><span class=\"muted\" id=\"fill-result\">" + esc(S.fillMsg || "") + "</span></div>" + "<div class=\"pres-pick\"><span class=\"h\">Start the presentation</span>" + "<div class=\"row\"><button type=\"button\" class=\"btn btn-ghost\" data-action=\"present:phone\">Phone presentation</button><button type=\"button\" class=\"btn btn-primary\" data-action=\"present:zoom\">Zoom presentation</button></div><span class=\"muted\" style=\"font-size:12px\">Opens the script in a window that floats on top of eApp.</span></div>";
    }
    b.innerHTML = h;
  }

  function tagClass(d) {
    if (/appointment|sold/i.test(d) && !/not sold/i.test(d)) return "tag-good";
    if (/callback/i.test(d)) return "tag-warn";
    if (/not interested|do not call|wrong|disconnected/i.test(d)) return "tag-bad";
    return "";
  }

  function renderFoot() {
    let h = "";
    if (S.stage === "live") h += DESK() ? "<button type=\"button\" class=\"btn btn-danger\" data-action=\"end\">End call</button><p class=\"foot-note\">Log every call in Epic: ••• on the lead, Chatter Feed, Log a Call.</p>" : "<button type=\"button\" class=\"btn btn-danger\" data-action=\"end\">End call → Disposition</button>";
    if (S.stage === "dispo") h += "<button type=\"button\" class=\"btn btn-primary\" data-action=\"save\"" + (S.dispo ? "" : " disabled") + ">Save &amp; log call</button><button type=\"button\" class=\"foot-link\" data-action=\"back\">← Back to script</button>";
    if (S.stage === "done") h += "<button type=\"button\" class=\"btn btn-primary\" data-action=\"reset\">Next lead</button>";
    // The disposition and done screens already have their own presentation buttons.
    if (S.stage === "ready" || S.stage === "live") h += "<button type=\"button\" class=\"btn btn-ghost\" data-action=\"present:zoom\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" aria-hidden=\"true\"><rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\"/><path d=\"M8 21h8M12 17v4\"/></svg>Presentation</button>";
    // Before a presentation starts: a reminder at the bottom to log the call and send the lead to eApp.
    if (S.presAsk) h = "<div class=\"pres-ask\" role=\"alertdialog\" aria-label=\"Before you start the presentation\"><b>Before you start the presentation</b><ol><li><b>Log the call in EPIC.</b> ••• on the lead, Chatter Feed, Log a Call.</li><li><b>Send the lead to eApp.</b> ••• on the lead, Send Lead to eApp.</li></ol><div class=\"row\"><button type=\"button\" class=\"btn btn-primary\" data-action=\"present-go\">Both done. Start the presentation</button><button type=\"button\" class=\"btn btn-ghost\" data-action=\"present-cancel\">Not yet</button></div></div>";
    $("foot").innerHTML = h;
  }

  function toast(msg, ms) {
    const t = $("toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.hidden = true; }, ms || 4000);
  }

  // ---------- actions ----------
  // SaleLabs practice desk: calls are logged and booked in Epic, so ending the call just goes back to the lead. The phone hanging up does the same.
  const DESK = () => document.documentElement.classList.contains("desk");
  window.addEventListener("message", e => { if (e.origin === location.origin && e.data && e.data.caHung && DESK() && S.stage === "live") { resetCall(); S.stage = "ready"; render(); refreshLead(); } });
  function resetCall() { S.presAsk = null; S.vars = null; S.path = []; S.reb = null; S.dispo = null; S.when = ""; S.notes = ""; S.secs = 0; S.tab = "script"; S.fillMsg = ""; }

  function startCall() {
    resetCall();
    S.stage = "live"; S.startedAt = Date.now(); S.fillEpic = false;
    clearInterval(timer);
    timer = setInterval(() => { if (S.stage === "live" || S.stage === "dispo") { S.secs = Math.round((Date.now() - S.startedAt) / 1000); renderPill(); } }, 1000);
    render();
  }

  async function saveCall() {
    if (!S.dispo) return;
    clearInterval(timer);
    S.secs = Math.round((Date.now() - S.startedAt) / 1000);
    const f = S.lead.fields || {};
    const entry = { ts: Date.now(), name: displayName(f.name) || "", phone: f.phone || "", leadType: S.leadType, script: scriptKey(), dispo: S.dispo, when: S.when, notes: S.notes, secs: S.secs, url: S.lead.url || "", answers: answersText(), fields: f };
    S.log.push(entry);
    await saveLog();

    const msgs = [];
    if (S.fillEpic && S.lead.connected && S.lead.tabId != null) {
      const res = await sendWithInject(S.lead.tabId, { type: "CA_FILL_DISPOSITION", labels: S.settings.dispositionField, value: S.dispo }, S.lead.frameId);
      msgs.push(res && res.ok ? "Disposition set in EPIC. Check it and press Save in EPIC." : "Couldn't set it in EPIC automatically: " + ((res && res.reason) || "unknown error"));
    }
    const clip = S.dispo + (S.when ? " · " + new Date(S.when).toLocaleString() : "") + (S.notes ? "\n" + S.notes : "");
    try { await navigator.clipboard.writeText(clip); msgs.push("Disposition and notes copied, ready to paste into EPIC."); } catch (e) {}
    S.fillMsg = msgs.join(" ");
    S.lastLead = JSON.parse(JSON.stringify(S.lead));
    S.stage = "done";
    render();
  }

  // What they told you on the call, carried into the presentation ("Married, Spouse home, Has kids").
  function answersText() {
    const sc = D.SCRIPTS[scriptKey()]; if (!sc) return "";
    return S.path.map((p) => sc.nodes[p.node].choices[p.choice].label).join(", ");
  }
  // Appointments booked for today (or booked today without a time), soonest first.
  function todaysAppts() {
    const day = new Date().toDateString();
    return S.log.filter((r) => /appointment/i.test(r.dispo) && r.fields && new Date(r.when || r.ts).toDateString() === day && !r.presented)
      .sort((a, b) => String(a.when || "9").localeCompare(String(b.when || "9")));
  }

  function exportCsv() {
    const cols = ["ts", "name", "phone", "leadType", "script", "dispo", "when", "secs", "notes", "url"];
    const q = (v) => "\"" + String(v == null ? "" : v).replace(/"/g, "\"\"") + "\"";
    const lines = [cols.join(",")].concat(S.log.map((r) => cols.map((c) => q(c === "ts" ? new Date(r.ts).toISOString() : r[c])).join(",")));
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "call-log-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // Must run straight from the click (no awaits first): Chrome only opens the floating window
  // in direct response to a click.
  const plog = (m) => { try { S.presentLog = (S.presentLog || []).concat(new Date().toLocaleTimeString() + " " + m).slice(-15); } catch (e) {} };
  function startPresentation(type, appt) {
    plog("clicked " + type + " (stage " + S.stage + ")");
    try { startPresentationInner(type, appt); } catch (e) { plog("error: " + (e && e.message)); toast("Couldn't open the presentation: " + (e && e.message), 8000); }
  }
  function startPresentationInner(type, appt) {
    let n = names();
    const lead = appt ? { fields: appt.fields } : S.stage === "done" && S.lastLead ? S.lastLead : S.lead;
    const lf = (lead && lead.fields) || {};
    if (appt) { const keep = S.lead; S.lead = lead; n = names(); S.lead = keep; }
    const rec = appt || (S.stage === "done" ? S.log[S.log.length - 1] || {} : { answers: answersText(), notes: S.notes });
    const call = { answers: rec.answers || "", notes: rec.notes || "" };
    const kind = appt ? "appointment" : "now";
    const ctx = { kind, call, lead: { fields: lf }, names: Object.assign({}, n, { full: displayName(lf.name) }), settings: S.settings, type, scriptKey: appt ? appt.leadType : S.leadType, rawType: [lf.leadType, lf.campaignType].filter(Boolean).join(" ") };
    chrome.storage.local.set({ presentCtx: { kind, call, lead: ctx.lead, names: ctx.names, scriptKey: ctx.scriptKey, rawType: ctx.rawType } });
    let settled = false;
    const popOut = (why) => {
      if (settled) return; settled = true;
      plog("opening pop-out (" + (why || "") + ")");
      const w = 440, h = Math.min(820, (screen.availHeight || 860) - 40);
      const left = Math.max(0, (screen.availLeft || 0) + (screen.availWidth || 1440) - w - 20), top = Math.max(0, (screen.availTop || 0) + 20);
      const url = chrome.runtime.getURL("present.html?type=" + type);
      chrome.windows.create({ url, type: "popup", width: w, height: h, left, top, focused: true }, (win) => {
        if (chrome.runtime.lastError || !win) {
          plog("pop-out failed: " + (chrome.runtime.lastError && chrome.runtime.lastError.message) + " → opening tab");
          chrome.tabs.create({ url });
        } else plog("pop-out opened (window " + win.id + ")");
      });
      toast("Presentation opened on the right side of your screen. Click \"Float on top of eApp\" there to keep it on top.", 7000);
    };
    // Chrome can create a floating window from the side panel without ever showing it, so the
    // panel always opens the pop-out window; its "Float on top of CE3" button pins it over CE3.
    if (S.settings.floatFromPanel !== true) { popOut("using pop-out window"); return; }
    let p;
    if (!window.CA_Presenter) { popOut("presenter not loaded"); return; }
    try { p = window.CA_Presenter.float(ctx); plog("asked Chrome for a floating window"); } catch (e) { popOut(String(e.message || e)); return; }
    const timer2 = setTimeout(() => popOut("The floating window didn't open."), 2000);
    p.then((pip) => { if (settled) return; settled = true; clearTimeout(timer2); plog("floating window opened (" + (pip ? pip.innerWidth + "x" + pip.innerHeight : "?") + ")"); toast("Presentation is floating on top (usually bottom-right of your screen). Drag it next to CE3.", 6000); })
     .catch((e) => { clearTimeout(timer2); popOut(String((e && e.message) || e)); });
  }

  // From the disposition screen: open the presentation, then log the call.
  function presentFromDispo(type) {
    if (!S.dispo) S.dispo = "Presenting Now (" + (type === "zoom" ? "Zoom" : "Phone") + ")";
    startPresentation(type);
    saveCall();
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn || btn.disabled) return;
    const a = btn.getAttribute("data-action");
    const sc = D.SCRIPTS[scriptKey()] || D.SCRIPTS.preNew;
    if (a === "settings") chrome.runtime.openOptionsPage();
    else if (a === "activate") {
      const key = ($("lic-key") || {}).value || "";
      S.lockKey = key; S.activating = true; S.lockMsg = ""; render();
      window.CA_License.activate(key).then((r) => {
        S.activating = false;
        if (r.ok) { S.locked = false; S.lockMsg = ""; render(); refreshLead(); toast("Call Assist is activated."); }
        else { S.lockMsg = r.reason; render(); }
      });
    }
    else if (a === "buy") chrome.tabs.create({ url: window.CA_License.CFG.buyUrl });
    else if (a === "manage") chrome.tabs.create({ url: window.CA_License.CFG.manageUrl });
    else if (a === "refresh") refreshLead();
    else if (a === "diagnose") { S.diag = "Running…"; render(); diagnose(); }
    else if (a === "copy-diag") { navigator.clipboard.writeText(S.diag || "").then(() => toast("Report copied. Paste it into the chat.")).catch(() => toast("Couldn't copy. Select the text and copy it.")); }
    else if (a === "close-diag") { S.diag = ""; render(); }
    else if (a === "start") startCall();
    else if (a === "end") { if (DESK()) { resetCall(); S.stage = "ready"; render(); refreshLead(); } else { S.stage = "dispo"; render(); } }
    else if (a === "back") { S.stage = "live"; render(); }
    else if (a === "save") saveCall();
    else if (a === "reset") { resetCall(); S.stage = "ready"; render(); refreshLead(); }
    else if (a === "ver-new" || a === "ver-old") { S.ver = a === "ver-new" ? "new" : "old"; S.path = []; S.reb = null; render(); }
    else if (a.startsWith("tab:")) { S.tab = a.slice(4); render(); $("body").scrollTop = 0; }
    else if (a.startsWith("rewind:")) { S.path = S.path.slice(0, Number(a.slice(7))); render(); $("body").scrollTop = 0; }
    else if (a.startsWith("choice:")) {
      const [, i, j] = a.split(":").map(Number);
      const th = buildThread(sc);
      const it = th.items[i];
      const p = S.path.slice(0, i);
      if (it.sel !== j) p.push({ node: it.node, choice: j });
      S.path = p; render();
      $("body").scrollTop = 0;
    }
    else if (a.startsWith("reb:")) { const j = Number(a.slice(4)); S.reb = S.reb === j ? null : j; render(); $("body").scrollTop = 0; }
    else if (a.startsWith("dispo:")) { S.dispo = dispositions()[Number(a.slice(6))].label; render(); }
    else if (a === "smaller" || a === "bigger") { S.fs = Math.max(13, Math.min(22, S.fs + (a === "bigger" ? 1 : -1))); chrome.storage.local.set({ fs: S.fs }); render(); }
    else if (a.startsWith("appt:")) { const [, ts, ty] = a.split(":"); const r = S.log.find((x) => String(x.ts) === ts); if (r) startPresentation(ty, r); }
    else if (a.startsWith("present:")) { S.presAsk = a.slice(8); render(); }
    else if (a === "present-go") { const t = S.presAsk || "zoom"; S.presAsk = null; render(); startPresentation(t); }
    else if (a === "present-cancel") { S.presAsk = null; render(); }
    else if (a.startsWith("pdispo:")) presentFromDispo(a.slice(7));
    else if (a === "export") exportCsv();
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "lead-type") { S.leadType = e.target.value; S.leadTypeFromEpic = false; S.path = []; S.reb = null; render(); }
    else if (e.target.id === "fill") S.fillEpic = e.target.checked;
    else if (e.target.id === "when") S.when = e.target.value;
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "notes") S.notes = e.target.value;
    else if (e.target.id === "when") S.when = e.target.value;
  });

  // Follow the agent around EPIC while not on a call.
  chrome.tabs.onActivated.addListener(() => refreshLead());
  chrome.tabs.onUpdated.addListener((tabId, info, tab) => { if (tab.active && info.status === "complete") refreshLead(); });
  chrome.runtime.onMessage.addListener((msg) => { if (msg && msg.type === "CA_PAGE_CHANGED") refreshLead(); });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.settings) window.CA_loadSettings().then((s) => { S.settings = s; render(); refreshLead(); });
  });

  window.addEventListener("error", (e) => { S.lastError = String(e.message || e.error); toast("Error: " + S.lastError, 8000); });
  window.addEventListener("unhandledrejection", (e) => { S.lastError = String((e.reason && e.reason.message) || e.reason); });

  (async function init() {
    S.settings = await window.CA_loadSettings();
    await loadLog();
    const lic = await window.CA_License.check(false);
    S.locked = !lic.ok;
    if (!lic.ok) { S.lockKey = lic.key || ""; S.lockMsg = lic.reason === "no-key" ? "" : window.CA_License.explain(lic.reason); }
    render();
    if (!S.locked) refreshLead();
    // Re-check about once a day while the panel stays open (never interrupts a call in progress).
    setInterval(() => { if (S.stage === "ready") checkLicense(false); }, 60 * 60 * 1000);
  })();
})();
