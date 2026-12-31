/* QA only (removed before merge): drives one hands-on lesson part like a trainee would, and reports every step. Runs inside the course page. */
(() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const I = () => window.__DESK.int;
  const ca = () => { try { return document.getElementById("caFrame").contentDocument; } catch (e) { return null; } };
  const txt = x => (x && (x.innerText || x.textContent) || "").replace(/\s+/g, " ").trim();
  const coach = () => txt(document.querySelector(".dk-coach"));
  const clickEl = x => { try { x.scrollIntoView && x.scrollIntoView({ block: "nearest" }); } catch (e) {} const w = x.ownerDocument.defaultView; ["pointerdown", "mousedown", "pointerup", "mouseup"].forEach(t => x.dispatchEvent(new w.MouseEvent(t, { bubbles: true, cancelable: true, view: w }))); x.click(); };
  const setVal = (e, v) => { const w = e.ownerDocument.defaultView, proto = e.tagName === "TEXTAREA" ? w.HTMLTextAreaElement.prototype : e.tagName === "SELECT" ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype; e.focus(); Object.getOwnPropertyDescriptor(proto, "value").set.call(e, v); e.dispatchEvent(new w.Event("input", { bubbles: true })); e.dispatchEvent(new w.Event("change", { bubbles: true })); e.blur && e.blur(); };
  const card = () => { const d = ca(); const c = d && d.querySelector("#body .card"); return c ? ([...c.querySelectorAll("p")].map(p => p.innerText).join(" ") || c.innerText).replace(/\s+/g, " ").replace(/\[\(.*?\)\]/g, "").trim() : ""; };
  const caBtn = t => { const d = ca(); return d && [...d.querySelectorAll("button")].find(b => txt(b) === t); };
  const live = () => typeof rp !== "undefined" && rp && rp.phase === "live" && !rp.ended;
  async function say(text) {
    const i = document.getElementById("dkType") || document.getElementById("agentInput"); if (!i) return "NO TYPE BOX";
    const n0 = rp.msgs.length; i.value = text; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    const t0 = Date.now(); await sleep(1500); while (Date.now() - t0 < 30000 && rp && (rp.awaiting || rp.familySpeaking || (rp.queue && rp.queue.length))) await sleep(300); await sleep(700);
    return rp ? rp.msgs.slice(n0 + 1).filter(m => m.who === "family").map(m => m.speaker + ": " + m.text).join(" / ") : "(call over)";
  }
  const tomorrowStr = () => { const d = new Date(Date.now() + 864e5); return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}, 5:30 PM`; };
  // Answers for boxes a trainee types in on their own (the walk-through fills its own boxes).
  const fieldVal = (e, g) => {
    const v = g && (typeof g.v === "function" ? g.v() : g.v); if (v) return v;
    const k = e.dataset.x || e.dataset.f || e.id || "";
    const M = I().M() || {};
    if (/ch:st/.test(k)) return M.needBook ? "In Progress" : "Completed";
    if (/ch:act/.test(k)) return M.needBook ? "Appointment" : null;
    if (/ch:when/.test(k)) return tomorrowStr();
    if (/ch:det|det/.test(k)) return "Booked tomorrow 5:30 PM. Email given. Daughter Aubree, 6.";
    return null;
  };
  // Pick the Call Assist answer button that matches what the client just said.
  function guessChoice(btns) {
    const last = (rp && rp.msgs.filter(m => m.who === "family").slice(-3).map(m => m.text).join(" ").toLowerCase()) || "";
    const by = re => btns.find(b => re.test(txt(b)));
    const rules = [[/not married|single|divorced|just me|not anymore/, /not married|single/i], [/married|husband|wife/, /^married|yes/i], [/daughter|son|kids|child|\bsix\b|\bten\b|eight/, /kid|child|yes/i], [/no kids|grown|no, no kids/, /no kids|no/i], [/regions|bank|credit union|navy federal|trustmark|hancock/, /bank|yes/i]];
    for (const [say_, btn] of rules) if (say_.test(last)) { const b = by(btn); if (b) return b; }
    return null;
  }
  window.__qaRun = async function (maxSteps) {
    const log = [], seenCards = new Set(); let handledNow = null, waitN = 0, lastStep = "", same = 0, bookedAsked = false, emailAsked = false, nowAsked = false;
    for (let i = 0; i < (maxSteps || 120); i++) {
      await sleep(700);
      const done = document.querySelector(".dk-done"); if (done) { log.push("DONE BOX: " + txt(done).slice(0, 400)); break; }
      const tipB = document.querySelector("#dkTip button"); if (tipB) { log.push("tip: " + txt(document.querySelector("#dkTip h2")).slice(0, 60)); clickEl(tipB); continue; }
      const m = I().M(), g = I().G(); if (!m) { log.push("NO LESSON OPEN"); break; }
      const c = coach(), h = I().aim();
      const key = (g && (typeof g.p === "function" ? g.p() : g.p)) + "|" + h + "|" + (rp ? rp.msgs.length : 0);
      if (key === lastStep) { if (++same > ((!h && !live()) ? 40 : 6)) { log.push("STUCK: coach=" + c.slice(0, 260) + " | aim=" + h); break; } } else { same = 0; lastStep = key; }
      if (typeof rp !== "undefined" && rp && !rp.ended && rp.phase !== "live") { // ringing: wait, don't press again
        waitN = (waitN || 0) + 1; if (waitN > 15) { const P = I().P(); log.push("CALL NEVER CONNECTED: phase=" + rp.phase + " view=" + view.name + " P.st=" + (P && P.st) + " countdown=" + rp.countdown + " typing=" + rp.typing + " joinBtn=" + !!document.getElementById("joinBtn") + " micGuide=" + !!document.getElementById("micGuide")); break; }
        // no microphone in the test browser: type instead, and close the mic help (the call waits while it's open)
        if (!rp.typing) { const tb = document.getElementById("typeBtn"); if (tb) { tb.click(); log.push("switched to typing"); } }
        const x = document.querySelector("#micGuide [data-mg=x]"); if (x) { x.click(); }
        if (rp.phase === "lobby" || rp.phase === "setup") { const j = document.getElementById("joinBtn"); if (j && waitN === 3) { j.click(); log.push("pressed join"); } }
        await sleep(1500); same = 0; continue; }
      waitN = 0;
      if (live() && rp.decision === "now" && h && !/data-d=hang/.test(h) && !h.startsWith("ca:")) { /* started now: follow the outline (log it, send to eApp, present) while on the call */ }
      else if (live()) {
        if (m.ans) { const b = caBtn(m.ans); log.push("tap answer " + m.ans + (b ? "" : " (NO BUTTON)")); m.ans = null; if (b) { clickEl(b); continue; } }
        if (m.now != null && m.now !== handledNow && !m.rebNow) { handledNow = m.now; const nm = (window.__MIS.rebsFor(m.live) || [])[m.now]; if (nm) m.rebNow = nm; }
        if (m.rebNow) { const t = caBtn("Rebuttals"); if (t) clickEl(t); await sleep(500); const b = caBtn(m.rebNow); if (b) { clickEl(b); await sleep(600); const cd = card(); log.push("REBUTTAL " + m.rebNow + " -> " + (await say(cd || "I understand. That's exactly why I'm calling."))); } else log.push("NO REBUTTAL BUTTON " + m.rebNow); const s = caBtn("Script"); if (s) clickEl(s); continue; }
        // walk-through coach directions
        let mm;
        if ((mm = /Tap “(.+?)” and read the answer/.exec(c))) { const b = caBtn(mm[1]); if (b) { clickEl(b); await sleep(600); log.push("REB(walk) " + mm[1] + " -> " + (await say(card()))); continue; } }
        if ((mm = /Tap (.+?)\. Call Assist gives you/.exec(c))) { const b = caBtn(mm[1]); if (b) { clickEl(b); log.push("tap(walk) " + mm[1]); continue; } }
        const cd = card();
        if (cd && !seenCards.has(cd)) { seenCards.add(cd); log.push("AGENT: " + cd.slice(0, 120) + "\n     CLIENT: " + (await say(cd)).slice(0, 260)); continue; }
        if (h && /data-d=hang/.test(h)) { const hb = document.querySelector("#dkPhone [data-d=hang]"); if (hb) { log.push("HANG UP (coach)"); clickEl(hb); continue; } }
        const d = ca(); const choices = d ? [...d.querySelectorAll(".choices .choice")] : [];
        if (choices.length) { const b = guessChoice(choices) || choices[0]; log.push("tap guessed " + txt(b)); clickEl(b); continue; }
        // aim inside Call Assist (Appt tab, end, etc.)
        if (h && h.startsWith("ca:")) { const sel = h.startsWith("ca:=") ? null : h.slice(3); const el = sel ? d && d.querySelector(sel) : caBtn(h.slice(4)); if (el && !/choice/.test(el.className)) { log.push("click CA " + txt(el).slice(0, 30)); clickEl(el); continue; } }
        const stage = (m.stage || (window.__MIS.LIVE[m.id] || {}).stage);
        if (stage === "now" || /right now|start now/i.test(c)) { if (!nowAsked) { nowAsked = true; log.push("ASK NOW -> " + (await say("Are you able to go through it right now? It only takes about 15 minutes."))); continue; } if (rp.decision !== "now") { log.push("ASK NOW AGAIN -> " + (await say("I hear you. It really is quick, and I'm right here. Can we knock it out now?"))); continue; } }
        else if (!bookedAsked) { bookedAsked = true; log.push("OFFER TIMES -> " + (await say("No problem. I have tomorrow at 5:30 or 7:00, which works better for you?"))); continue; }
        else if (!emailAsked) { emailAsked = true; log.push("EMAIL -> " + (await say("Perfect. What's the best email for you? Can you spell it for me? And if I'm booking an appointment with you, I'm telling another family I'm not available. Are you sure this will be a good time?"))); continue; }
        const hang = document.querySelector("#dkPhone [data-d=hang]");
        if (hang && rp.decision !== "now" && (rp.decision !== "none" || emailAsked)) { log.push("HANG UP (decision=" + rp.decision + ")"); clickEl(hang); continue; }
      }
      // off the call: follow the outline
      if (!h || h === "#none") { if (same === 0 || same % 10 === 0) log.push("waiting (no outline): " + c.slice(0, 120)); await sleep(2000); continue; }
      let el = null;
      if (h.startsWith("ca:")) { const d = ca(); el = h.startsWith("ca:=") ? caBtn(h.slice(4)) : d && d.querySelector(h.slice(3)); }
      else { const all = [...document.querySelectorAll(h)].filter(x => !x.disabled); el = all[all.length - 1]; }
      if (!el) { log.push("OUTLINE NOT FOUND " + h + " :: " + c.slice(0, 160)); await sleep(1200); continue; }
      if (el.tagName === "SELECT") {
        const want = fieldVal(el, g); const opts = [...el.options];
        const o = (want && opts.find(o => o.text.trim() === want || o.value === want)) || opts.filter(o => o.text.trim() && c.includes(o.text.trim())).sort((a, b) => b.text.length - a.text.length)[0];
        if (o) { setVal(el, o.value); log.push("select " + o.text); } else { log.push("NO OPTION for select " + (el.dataset.x || el.dataset.f || el.id) + " :: " + c.slice(0, 160)); break; }
        continue;
      }
      if (/^(INPUT|TEXTAREA)$/.test(el.tagName) && !/checkbox|radio/.test(el.type)) {
        if (m.guided) { clickEl(el); el.focus(); await sleep(1800); if (!String(el.value).trim()) { const v = fieldVal(el, g); if (v) setVal(el, v); } log.push("box " + (el.dataset.x || el.dataset.f || el.id) + " = " + String(el.value).slice(0, 40)); continue; }
        const v = fieldVal(el, g); if (v == null) { log.push("NEED VALUE for " + (el.dataset.x || el.dataset.f || el.id) + " :: " + c.slice(0, 200)); break; }
        setVal(el, v); log.push("type " + (el.dataset.x || el.dataset.f || el.id) + " = " + v.slice(0, 40)); continue;
      }
      if (el.dataset && el.dataset.d === "with" && !(I().U().e || {}).pick) { const row = document.querySelector("[data-d^='pick:']"); if (row) { clickEl(row); log.push("click lead row"); continue; } }
      log.push("click [" + (txt(el) || el.getAttribute("aria-label") || el.dataset.d || el.tagName).slice(0, 40) + "]"); clickEl(el);
    }
    return log;
  };
  window.__qaHelpers = true;
})();
