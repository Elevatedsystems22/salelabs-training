/* =========================================================
   KEEPING EARLIER PROGRESS: the 6-day course got new lessons on Dec 17, 2026.
   Whatever an agent finished before that still counts. Those lessons stay in their list and in their total,
   next to the 16 new ones, and any practice call or exam they had already opened stays open.
   Nothing is removed from anyone's saved progress. New agents see only the new course. Loaded last.
   ========================================================= */
(() => {
  if (typeof QS_PLAN === "undefined") return; // the 6-Day Quick Start only
  const CUTOFF = "2026-12-18T06:00:00.000Z", SEC = "Finished Before the Update";
  const REQ = "s02z q_join c02 c06 c07 s02 s02t s04 s05 s08 s09 s12 s15 s17 s19 q_full".split(" "), ALL = REQ.concat("c05", "c03", "c04");
  const CALLS = { "ADP Referral": ["c02"], "Pre-Submit": ["c03"], "Globe Lapsed": ["c04"], "Policy Owner": ["c05", "s05"] };
  const home = {}; MODULES.forEach(m => home[m.id] = m.section);
  // When they finished it. No date at all means it's from before lessons saved one.
  const when = id => (store.doneNotified || {})[id] || ["drill", "roleplay", "objDrill", "scen", "zoomSim"].map(k => ((store[k] || {})[id] || {}).at || "").sort().pop() || "";
  const kept = id => ALL.includes(id) && moduleDone(id) && when(id) < CUTOFF;
  let last = "";
  function carry() {
    const ids = ALL.filter(id => id !== "q_full" && kept(id)), key = ids.join(); if (key === last) return; last = key;
    const out = MODULES.filter(m => !ALL.includes(m.id) || m.id === "q_full"), old = MODULES.filter(m => ALL.includes(m.id) && m.id !== "q_full");
    old.forEach(m => { const k = ids.includes(m.id); m.optional = !k; m.section = k ? SEC : home[m.id]; });
    const at = out.findIndex(m => m.optional), i = at < 0 ? out.length : at;
    out.splice(i, 0, ...old.filter(m => !m.optional), ...old.filter(m => m.optional)); MODULES.splice(0, MODULES.length, ...out);
  }
  const oldDone = () => REQ.filter(kept).length;
  const oPU = practiceUnlocked; practiceUnlocked = function () { return oPU() || oldDone() >= REQ.length - 3; };
  const oEU = examUnlocked; examUnlocked = function () { return oEU() || oldDone() === REQ.length || (store.attempts || []).some(a => a.mode === "exam"); };
  const oCN = callNeeds; callNeeds = function (fam, format) { const n = CALLS[fam.leadType]; return n && (format === "dial" ? n.slice(0, 1) : n).every(kept) ? [] : oCN(fam, format); };
  const oR = render; render = function () { carry(); return oR.apply(this, arguments); };
  const oPS = progressSnapshot; progressSnapshot = function () { carry(); return oPS(); };
  // Two devices: keep the parts finished on either one.
  const oMP = mergeProgress; mergeProgress = function (a, b) { const out = oMP(a, b), x = (a || {}).zoomSim || {}, y = (b || {}).zoomSim || {}; if (out && out.zoomSim) Object.keys(out.zoomSim).forEach(id => { const p = (x[id] || {}).ok, q = (y[id] || {}).ok; if (p || q) out.zoomSim[id] = Object.assign({}, out.zoomSim[id], { ok: Object.assign({}, p, q) }); }); return out; };
  // One note on the dashboard for agents who were already in the course.
  const oHome = homeView; homeView = function () {
    const h = oHome(), n = ALL.filter(kept).length; if (!n || store.sawUpdate) return h;
    const card = `<div class="card" id="updNote" role="note" style="border-left:6px solid #1d7a3a"><h2 style="margin:0 0 4px">New lessons are here</h2><p style="margin:0">The ${n === 1 ? "lesson" : n + " lessons"} you already finished and all your scores are saved. Now you can practice on working copies of Epic, Call Assist and eApp, with a live AI client. Start with Your First Live Call.</p><div class="row" style="margin-top:12px"><button type="button" class="btn small" data-upd="1">Got it</button></div></div>`;
    return h.replace('<div class="stats">', () => card + '<div class="stats">');
  };
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-upd]")) { store.sawUpdate = true; save(); const c = document.getElementById("updNote"); if (c) c.remove(); } });
  window.__CARRY = { kept, oldDone, ALL, REQ, CUTOFF };
  render();
})();
