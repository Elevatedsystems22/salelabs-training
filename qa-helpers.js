creditsOn = () => false;
window.__ca = () => { try { return document.getElementById("caFrame").contentDocument; } catch (e) { return null; } };
window.__coach = () => { const c = document.querySelector(".dk-coach"); return c ? c.innerText.replace(/\s+/g, " ").trim() : "(no coach)"; };
window.__clickEl = (x) => { x.scrollIntoView && x.scrollIntoView({block:"nearest"}); const w = x.ownerDocument.defaultView; ["pointerdown","mousedown","pointerup","mouseup"].forEach(t => x.dispatchEvent(new w.MouseEvent(t, {bubbles:true, cancelable:true, view:w}))); x.click(); };
window.__say = async (text) => { const i = document.getElementById("dkType"); if (!i) return "NO TYPE BOX"; const n0 = rp.msgs.length; i.value = text; i.dispatchEvent(new Event("input", {bubbles:true})); i.dispatchEvent(new KeyboardEvent("keydown", {key:"Enter", bubbles:true}));
 const t0 = Date.now(); await new Promise(r => setTimeout(r, 1500)); while (Date.now() - t0 < 25000 && rp && (rp.awaiting || rp.familySpeaking || rp.queue.length)) await new Promise(r => setTimeout(r, 300)); await new Promise(r => setTimeout(r, 600));
 return rp ? rp.msgs.slice(n0).map(m => (m.who === "family" ? m.speaker : m.who) + ": " + m.text).join("\n") + "\n[coach] " + __coach().slice(0, 220) : "rp gone; coach: " + __coach(); };
window.__card = () => { const d = __ca(); const c = d && d.querySelector("#body .card"); return c ? ([...c.querySelectorAll("p")].map(p => p.innerText).join(" ") || c.innerText).replace(/\s+/g, " ").replace(/\[\(.*?\)\]/g, "").trim() : ""; };
window.__btn = (t) => { const d = __ca(); return d && [...d.querySelectorAll("button")].find(b => b.textContent.trim() === t); };
window.__lastSaid = "";
window.__setVal = (e, v) => { const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : e.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype; e.focus(); Object.getOwnPropertyDescriptor(proto, "value").set.call(e, v); e.dispatchEvent(new Event("input", {bubbles:true})); e.dispatchEvent(new Event("change", {bubbles:true})); };
window.__drive = async (n) => { const log = []; for (let i = 0; i < (n || 20); i++) {
  const c = __coach(); let m;
  if (/It's ringing/.test(c)) { await __waitLive(25); __lastSaid = ""; if (!(rp && rp.phase === "live")) { log.push("NOT LIVE YET"); break; } continue; }
  if ((m = /Tap “(.+?)” and read the answer/.exec(c))) { const b = __btn(m[1]); if (!b) { log.push("NO BTN " + m[1]); break; } __clickEl(b); await new Promise(r => setTimeout(r, 700)); const t = __card(); log.push("REB " + m[1]); log.push(await __say(t)); __lastSaid = t; continue; }
  if ((m = /Tap (.+?)\. Call Assist gives you/.exec(c))) { const b = __btn(m[1]); if (!b) { log.push("NO BTN " + m[1]); break; } __clickEl(b); log.push("TAP " + m[1]); await new Promise(r => setTimeout(r, 700)); continue; }
  if (/Read the script out loud|Read the next part out loud/.test(c)) { const t = __card(); if (t && t !== __lastSaid) { __lastSaid = t; log.push(await __say(t)); continue; } log.push("WAITING: " + c.slice(0, 160)); break; }
  const d = __ca(); const h = [...document.querySelectorAll(".dk-hint")].pop() || (d && d.querySelector(".ca-hint"));
  if (!h || /choices/.test(h.className)) { log.push("STOP: " + c.slice(0, 300)); break; }
  if (h.tagName === "SELECT") { const o = [...h.options].filter(o => o.text.trim() && c.includes(o.text.trim())).sort((a,b)=>b.text.length-a.text.length)[0]; if (o) { __setVal(h, o.value); log.push("select " + o.text); await new Promise(r => setTimeout(r, 800)); continue; } }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName)) { log.push("FIELD [" + (h.id || h.name) + "] :: " + c.slice(0, 250)); break; }
  log.push("click [" + (h.innerText || h.value || h.getAttribute("aria-label") || h.tagName).trim().slice(0, 40) + "] :: " + c.slice(0, 110)); __clickEl(h); await new Promise(r => setTimeout(r, 900)); }
  return log; };
"helpers ok";
window.__aimEl = () => { const g = __DESK.G(); if (!g) return null; const h = typeof g.h === "function" ? g.h() : g.h; if (!h) return {g}; if (h.startsWith("ca:")) { const d = __ca(); if (!d) return {g,h}; if (h.startsWith("ca:=")) return {g,h,el:[...d.querySelectorAll("[data-action]")].find(x => x.textContent.trim() === h.slice(4))}; return {g,h,el:d.querySelector(h.slice(3))}; } const a = [...document.querySelectorAll(h)].filter(x => !x.disabled); return {g,h,el:a[a.length-1]}; };
window.__gp = g => (typeof g.p === "function" ? g.p() : g.p) || "";
window.__solo = async (n) => { const log = []; for (let i=0;i<(n||25);i++) { const a = __aimEl(); if (!a || !a.el) { log.push("STOP g=" + (a && a.g ? __gp(a.g) : "none").slice(0,220) + " h=" + (a && a.h)); break; } const el = a.el; if (/ring/i.test(el.innerText||"") && rp) { log.push("RINGING"); break; } if (el.tagName === "SELECT") { const c = __gp(a.g); const o = [...el.options].filter(o => o.text.trim() && c.includes(o.text.trim())).sort((x,y)=>y.text.length-x.text.length)[0]; if (o) { __setVal(el, o.value); log.push("select " + o.text); await new Promise(r=>setTimeout(r,800)); continue; } } if (el.tagName === "SELECT" || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || /choices/.test(el.className)) { log.push("NEED " + el.tagName + "#" + el.id + " :: " + __gp(a.g).slice(0,220)); break; } log.push("click " + (el.innerText||el.getAttribute("aria-label")||el.tagName).trim().slice(0,40)); __clickEl(el); await new Promise(r=>setTimeout(r,900)); } return log; };
window.__waitLive = async () => { for (let i=0;i<90 && !(rp && rp.phase==="live" && document.getElementById("dkType"));i++) await new Promise(r=>setTimeout(r,1000)); const x=[...document.querySelectorAll("button")].find(b=>b.textContent.trim()==="Close" && b.closest("[role=dialog]")); if (x) x.click(); return rp && rp.phase; };
window.__tr = () => rp ? rp.msgs.filter(m=>m.who!=="system").map(m => (m.who==="family"?m.speaker:m.who)+": "+m.text).join("\n") : "(no call)";
"helpers ok";
window.__M = () => { try { return __DESK.state().M || null; } catch (e) { return null; } };
window.__mis = () => { const k = Object.keys(__MIS.LIVE); return null; };
// One agent turn per call, under ~35s. Returns a log line. State kept in window.__AG.
window.__agent = async (opts) => { opts = opts || {}; const A = window.__AG = window.__AG || { said: "", stage: "script", asked: 0 }; const d = __ca(); if (!rp || rp.phase !== "live") return "NOT LIVE";
  const m = (typeof M === "function" ? M() : null) || (window.__DESK && __DESK.state && __DESK.state().M) || {};
  const tab = (d.querySelector("#tabs .on") || {}).dataset ? d.querySelector("#tabs .on").dataset.action : "";
  if (m.rebNow) { if (tab !== "tab:reb") __clickEl(d.querySelector("[data-action='tab:reb']")); await new Promise(r => setTimeout(r, 500)); const b = __btn(m.rebNow); if (b) { __clickEl(b); await new Promise(r => setTimeout(r, 500)); } const t = __card().replace(/^SAY THIS[^A-Za-z]*[A-Z ?'’,.!-]+? (?=[A-Z][a-z])/, ""); const out = await __say(t); __clickEl(__ca().querySelector("[data-action='tab:script']")); return "REB " + m.rebNow + "\n" + out; }
  if (tab !== "tab:script" && A.stage === "script") __clickEl(d.querySelector("[data-action='tab:script']"));
  const btns = [...d.querySelectorAll(".choices .choice")].map(b => b.textContent.trim());
  if (A.stage === "script" && btns.length && A.said === __card()) { let pick = m.ans && btns.includes(m.ans) ? m.ans : null; const said = rp.msgs.slice().reverse().filter((x, i, a) => i < a.findIndex(y => y.who === "agent")).filter(x => x.who === "family").map(x => x.text).join(" ").toLowerCase();
    if (!pick) { const neg = /\b(no|not|don't|dont|never|nope|nobody)\b/.test(said); const guess = btns.find(b => /^(no|not)\b/i.test(b)) ; const pos = btns.find(b => !/^(no |not )/i.test(b)); pick = (neg && guess) ? guess : (/\b(yes|yeah|yep|i do|i have|married|kids?|daughter|son|bank|credit union|home)\b/.test(said) ? pos : null); if (pick) A.guess = (A.guess || 0) + 1; }
    if (!pick) return "NEED CHOICE among " + btns.join("|") + " ans=" + m.ans + " said=" + said.slice(0, 120); __clickEl(__btn(pick)); m.ans = null; await new Promise(r => setTimeout(r, 600)); return "TAP " + pick; }
  if (A.stage === "script" && btns.length) { A.said = __card(); return await __say(A.said); }
  if (A.stage === "script") { A.stage = "close"; }
  return "SCRIPT END: " + __card().slice(0, 160);
};
"agent ok";
window.__closeMic = () => { [...document.querySelectorAll("button")].filter(b => /^(Close|×)$/.test(b.textContent.trim()) && b.offsetParent && b.closest("[role=dialog], .mg, #micGuide")).forEach(b => b.click()); };
window.__waitLive = async (s) => { for (let i = 0; i < (s || 30) && !(rp && rp.phase === "live" && document.getElementById("dkType")); i++) { __closeMic(); await new Promise(r => setTimeout(r, 1000)); } return rp && rp.phase; };
window.__open = (id) => { try { __DESK.close(); } catch (e) {} view = { name: "zoomsim", id }; render(); return document.querySelector("main").innerText.slice(0, 700); };
window.__startBtn = (n) => { const bs = [...document.querySelectorAll("main button")].filter(b => /^(Start|Do it again)$/.test(b.textContent.trim()) && !b.disabled); const b = bs[n || 0]; if (b) __clickEl(b); return bs.length; };
window.__startCall = async () => { window.__AG = null; const l = await __solo(25); const st = await __waitLive(25); return [l.slice(-2), st, __tr()]; };
window.__run = async (k) => { const out = []; for (let i = 0; i < (k || 3); i++) { const r = await __agent(); out.push(r); if (/NEED|END|NOT LIVE|REB/.test(r)) break; } return out; };
"more ok";
window.__drive2 = async (n) => { const log = []; for (let i = 0; i < (n || 30); i++) {
  const c = __coach(); const d = __ca(); const h = [...document.querySelectorAll(".dk-hint")].pop() || (d && d.querySelector(".ca-hint"));
  if (/It's ringing/.test(c)) { await __waitLive(25); continue; }
  if (!h) { log.push("STOP: " + c.slice(0, 260)); break; }
  const tag = h.tagName, ty = h.type || "";
  if (tag === "SELECT") { const o = [...h.options].filter(o => o.text.trim() && c.includes(o.text.trim())).sort((a, b) => b.text.length - a.text.length)[0]; if (!o) { log.push("SELECT? " + h.id + " :: " + c.slice(0, 200) + " opts=" + [...h.options].map(o => o.text).join("|").slice(0, 200)); break; } __setVal(h, o.value); log.push("select " + o.text); }
  else if ((tag === "INPUT" && !/radio|checkbox|button|submit/.test(ty)) || tag === "TEXTAREA") { const before = h.value; h.dispatchEvent(new FocusEvent("focusin", { bubbles: true })); await new Promise(r => setTimeout(r, 1800)); if (h.value === before || !h.value) { log.push("FIELD " + (h.id || h.name) + " :: " + c.slice(0, 220)); break; } log.push("filled " + h.id + "=" + h.value.slice(0, 40)); }
  else { log.push("click [" + (h.innerText || h.value || h.getAttribute("aria-label") || tag).trim().slice(0, 40) + "] :: " + c.slice(0, 100)); __clickEl(h); }
  await new Promise(r => setTimeout(r, 900)); }
  return log; };
"drive2 ok";
