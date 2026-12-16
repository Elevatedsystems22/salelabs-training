/* Runs the real Call Assist panel inside SaleLabs training.
   The panel's own code (sidepanel.js, present.js and their scripts) is the same code as the Chrome extension.
   This file only stands in for Chrome and EPIC: it hands the panel the practice lead and tells the course what was pressed. */
(() => {
  const PRE = "catrain:", mem = {};
  const get = k => { try { const v = localStorage.getItem(PRE + k); return v == null ? mem[k] : JSON.parse(v); } catch (e) { return mem[k]; } };
  const put = (k, v) => { mem[k] = v; try { localStorage.setItem(PRE + k, JSON.stringify(v)); } catch (e) {} };
  const tell = m => { try { parent.postMessage(Object.assign({ ca: 1 }, m), location.origin); } catch (e) {} };
  const area = ns => ({
    get(defs, cb) {
      const out = {};
      for (const k of Object.keys(defs || {})) { const v = get(ns + k); out[k] = v === undefined || v === null ? defs[k] : v; }
      if (cb) { cb(out); return; }
      return Promise.resolve(out);
    },
    set(o, cb) {
      for (const k of Object.keys(o)) {
        put(ns + k, o[k]);
        if (k === "callLog" && o[k].length) { const r = o[k][o[k].length - 1]; tell({ act: "logged", dispo: r.dispo, when: r.when, notes: r.notes, secs: r.secs }); }
      }
      if (cb) { cb(); return; }
      return Promise.resolve();
    }
  });
  const listeners = [];
  const ev = { addListener() {} };
  const TAB = { id: 1, url: "https://practice.my.site.com/lead", active: true };
  let lead = get("lead") || null;

  window.chrome = {
    storage: { local: area("l:"), sync: area("s:"), onChanged: ev },
    tabs: { query: async () => [TAB], sendMessage: (id, msg, opt, cb) => cb({ ok: true }), create: () => tell({ act: "ce3" }), onActivated: ev, onUpdated: ev },
    scripting: { executeScript: async () => [{ frameId: 0, result: lead ? { found: true, fields: lead, url: TAB.url } : { found: false } }] },
    webNavigation: { getAllFrames: async () => [] },
    windows: { create: (o, cb) => { tell({ act: "present", type: /type=phone/.test(o.url) ? "phone" : "zoom" }); if (cb) cb({ id: 1 }); } },
    runtime: {
      lastError: null, id: "training",
      getURL: p => p, getManifest: () => ({ version: "training" }),
      openOptionsPage: () => tell({ act: "settings" }),
      onMessage: { addListener: f => listeners.push(f) }
    }
  };
  window.CA_License = { check: async () => ({ ok: true }), activate: async () => ({ ok: true }), explain: () => "", CFG: {} };

  /* The course can watch presses, and during the guided lesson it can hold back a wrong one. */
  let guard = null;
  const describe = el => ({ act: el.getAttribute("data-action") || (el.getAttribute("data-p") ? "p:" + el.getAttribute("data-p") : ""), text: (el.textContent || "").trim().slice(0, 80) });
  document.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest("[data-action],[data-p]"); if (!el || el.disabled) return;
    const d = describe(el);
    if (guard && !guard(d)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    setTimeout(() => tell(d), 0);
  }, true);
  document.addEventListener("change", e => {
    const t = e.target; let d = null;
    if (t.id === "p-jump") d = { act: "p:jump", text: t.options[t.selectedIndex].textContent, i: +t.value };
    if (t.id === "lead-type") d = { act: "leadtype", text: t.value };
    if (!d) return;
    if (guard && !guard(d)) { e.stopImmediatePropagation(); const was = [...t.options].find(o => o.defaultSelected); if (was) t.value = was.value; return; }
    setTimeout(() => tell(d), 0);
  }, true);

  document.addEventListener("input", e => { const k = e.target.getAttribute && e.target.getAttribute("data-form"); if (k) tell({ act: "p:form", text: k + ": " + e.target.value }); });

  window.CATRAIN = {
    setLead(l) { lead = l; put("lead", l); listeners.forEach(f => { try { f({ type: "CA_PAGE_CHANGED" }); } catch (e) {} }); },
    setGuard(f) { guard = f; },
    press(sel) { const b = document.querySelector(sel); if (b && !b.disabled) { b.click(); return true; } return false; },
    highlight(sel) {
      document.querySelectorAll(".ca-hint").forEach(x => x.classList.remove("ca-hint"));
      let el = null; try { el = sel && document.querySelector(sel); } catch (e) {}
      if (el) { el.classList.add("ca-hint"); try { el.scrollIntoView({ block: "nearest" }); } catch (e) {} }
      return !!el;
    },
    go(i) { const s = document.getElementById("p-jump"); if (!s) return; s.value = String(i); s.dispatchEvent(new Event("change", { bubbles: true })); },
    // In a walk-through, the outlined box fills itself in when it's clicked.
    auto(sel, v) { const i = document.querySelector(sel); if (!i || i.dataset.auto) return; i.dataset.auto = 1; i.addEventListener("focus", () => { i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); setTimeout(() => tell({ act: "filled", text: sel }), 200); }, { once: true }); },
    section() { const s = document.getElementById("p-jump"); return s ? +s.value : null; }
  };
  try { if (parent.document.body.classList.contains("dk-open")) document.documentElement.classList.add("desk"); } catch (e) {} // the practice computer has a settings page
  const st = document.createElement("style");
  st.textContent = ".ca-hint{outline:3px solid #F59E0B !important;outline-offset:2px;border-radius:10px;animation:cah 1.1s ease-in-out infinite}@keyframes cah{50%{outline-color:#FCD34D}}@media (prefers-reduced-motion:reduce){.ca-hint{animation:none}}#float-bar,[data-action=diagnose],html:not(.desk) .top-right .icon-btn{display:none !important}";
  document.head.appendChild(st);
  window.addEventListener("load", () => setTimeout(() => tell({ act: "ready", page: /present/.test(location.pathname) ? "present" : "panel" }), 60));
})();
