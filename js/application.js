/* =========================================================
   FILLING OUT THE APPLICATION
   1. Before they start: a pop-up. Spell and type everything right. Never assume.
   2. The scenario first. The agent fills in the whole part on their own, then presses Check my work. The tips come after.
   3. Height and weight: they open the build chart, find each person, and say if they're in range. Then they can exit and go on.
   Used by js/course.js. Loaded after js/ask.js.
   ========================================================= */
(() => {
  const DK = window.__DESK; if (!DK) return; const I = DK.int, V = I.V, M = () => I.M(), U = () => I.U(), E = () => U().e;
  const dig = t => String(t || "").replace(/\D/g, ""), $ = x => document.querySelector("#dk " + x);

  /* ---------- pop-ups ---------- */
  const css = document.createElement("style");
  css.textContent = `#dkTip { position: fixed; inset: 0; z-index: 9000; background: rgba(9,20,38,.62); display: grid; place-items: center; padding: 20px; } #dkTip > div { background: #fff; color: #17212f; border-radius: 18px; width: 560px; max-width: 100%; max-height: calc(100vh - 40px); overflow: auto; padding: 28px 30px 26px; box-shadow: 0 24px 70px rgba(0,0,0,.45); font: 17px/1.5 Inter, "Segoe UI", system-ui, sans-serif; } #dkTip h2 { margin: 0 0 12px; font-size: 25px; line-height: 1.2; } #dkTip p { margin: 0 0 10px; } #dkTip .big { font-size: 20px; line-height: 1.4; font-weight: 600; } #dkTip .never { display: block; background: #fff1d6; color: #7a3b00; border-left: 6px solid #f59e0b; border-radius: 8px; padding: 12px 16px; margin: 14px 0 4px; font-size: 24px; font-weight: 800; letter-spacing: .02em; } #dkTip ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 11px; } #dkTip li { padding-left: 30px; position: relative; } #dkTip li::before { content: "✓"; position: absolute; left: 0; top: 1px; width: 21px; height: 21px; border-radius: 50%; background: #1d7a3a; color: #fff; font: 700 13px/21px system-ui; text-align: center; } #dkTip button { margin-top: 20px; border: 0; border-radius: 12px; background: #0b4fb3; color: #fff; font: 600 17px system-ui; padding: 12px 26px; cursor: pointer; } #dkTip button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
  .hw { display: grid; grid-template-columns: 250px 1fr; gap: 20px; font-size: 14px; text-align: left; } .hw .sm { grid-column: 1 / -1; background: #ffe94d; color: #7a1010; font-weight: 700; padding: 7px 12px; border-radius: 5px; } .hw .pp { display: grid; gap: 7px; align-content: start; } .hw .pr { display: flex; justify-content: space-between; gap: 8px; border: 1px solid #c5cfdb; border-radius: 6px; padding: 9px 11px; background: #fff; } .hw .pr.now { border: 2px solid #0b4fb3; background: #eef5ff; } .hw .pr.ok { background: #e6f6ea; border-color: #7cc38f; } .hw .q { margin-top: 8px; padding: 12px; border-radius: 6px; background: #f3f6fa; line-height: 1.45; } .hw .q b { display: block; } .hw .q .er { color: #a11b1b; font-weight: 600; margin-top: 6px; } .hw .q button { margin: 10px 8px 0 0; padding: 8px 14px; border: 0; border-radius: 5px; background: #0b4fb3; color: #fff; font: 600 14px inherit; cursor: pointer; } .hw .tb { border: 1px solid #c5cfdb; border-radius: 6px; overflow: auto; max-height: 340px; } .hw table { width: 100%; border-collapse: collapse; } .hw th { position: sticky; top: 0; background: #1b4b74; color: #fff; padding: 7px 12px; text-align: left; } .hw td { padding: 0; border-top: 1px solid #e3e9f0; } .hw td button { display: grid; grid-template-columns: 1fr 1fr; width: 100%; border: 0; background: none; padding: 6px 12px; text-align: left; font: inherit; cursor: pointer; color: #222; } .hw td button:hover { background: #eef5ff; } .hw tr.on td { background: #fff0c2; font-weight: 700; } .ap-pop > div.hwd { width: 720px; max-width: 94%; } .ap-pop .fo button:disabled { opacity: .45; cursor: not-allowed; }`;
  document.head.appendChild(css);
  let tip = null;
  function pop(h, html, btn, done) {
    if (tip) tip.remove(); const was = document.activeElement; tip = document.createElement("div"); tip.id = "dkTip"; tip.m = M();
    tip.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${h.replace(/"/g, "")}"><h2>${h}</h2>${html}<button type="button">${btn}</button></div>`; document.body.appendChild(tip);
    const b = tip.querySelector("button"), t = tip; b.focus({ preventScroll: true }); b.onclick = () => { t.remove(); if (tip === t) tip = null; try { was && was.focus({ preventScroll: true }); } catch (e) {} done(); }; t.addEventListener("keydown", e => { if (e.key === "Tab") { e.preventDefault(); b.focus(); } e.stopPropagation(); });
  }
  const START = done => pop("Before you start", `<p class="big">Make sure all info is spelled and typed correctly.</p><span class="never">NEVER assume.</span><p style="margin-top:12px">If you aren't sure, ask them again.</p>`, "Got it", done);

  /* ---------- walk-through steps ---------- */
  const seen = k => { const m = M(); return m && m.seen && m.seen[k]; }, mark = k => { const m = M(); if (!m) return; (m.seen = m.seen || {})[k] = 1; I.fire("tick"); };
  const start = () => ({ tip: "start", p: "Read this before you start.", show: START, h: "", ok: () => !!seen("start") });
  const tips = (k, h, list) => ({ tip: k, p: "Read the tips, then keep going.", show: done => pop(h, `<ul>${list.map(x => `<li>${x}</li>`).join("")}</ul>`, "Got it", done), h: "", ok: () => !!seen(k) });
  const EXTRA = { inf: ["Inflation", "Always leave it on Inflation."], s_gen: ["Male", "Check Drew's gender."], c0_gen: ["Female", "Check Ava's gender."], c0_ht: ["400", "Ava is 4 ft even."], c0_wt: ["55", "Ava weighs 55."], c0_last: ["miller", "Check Ava's last name."], virt: ["Yes", "You're on Zoom with her, so it's a virtual sale."] };
  // The scenario shows in the bar. The outline moves to the next empty box, never to the answer, and the check comes at the end.
  function form(k, p, fields, c, o) {
    const g = Object.assign({ form: k, p, c, fields, tries: 0 }, o);
    const el = f => $(`[data-f="${f}"]`), empty = f => { const x = el(f); return x && (x.type === "checkbox" ? false : String(V(f)).trim() === ""); };
    g.h = () => { const pp = E().pop; if (/^calc/.test(pp)) return ($("#dkCalc") || {}).value ? "[data-d=calcok]" : "#dkCalc"; if (pp) return ".ap-pop .fo [data-d=popx]"; const b = (g.bad || []).find(f => E().bad[f]), f = b || (g.open ? "" : fields.find(empty)); if (f && el(f)) return el(f).type === "radio" ? `.ap-r:has([data-f="${f}"])` : el(f).type === "checkbox" ? "" : `[data-f="${f}"]`; return g.open && !g.touched ? "" : "[data-d=chkform]"; };
    g.check = () => {
      const all = I.checkE(E().scr), b = {}; fields.forEach(f => { if (all[f]) b[f] = all[f]; const x = EXTRA[f]; if (x && el(f)) { const v = /_(ht|wt)$/.test(f) ? dig(V(f)) : String(V(f)).trim().toLowerCase(); if (v !== String(x[0]).toLowerCase()) b[f] = x[1]; } if (empty(f) && !g.open) b[f] = "You left something blank. Fill in every box outlined in red."; });
      if (g.open) Object.keys(all).forEach(f => b[f] = all[f]);
      E().bad = b; g.bad = Object.keys(b); const n = g.bad.length; g.passed = !n;
      if (n) { M().flash = [...new Set(Object.values(b))]; I.paint(); } else { M().flash = []; g.passed = true; I.fire("tick"); }
    };
    g.ok = () => !!g.passed; return g;
  }
  document.addEventListener("change", e => { const g = M() && M().guided && I.G(); if (g && g.form) { g.touched = 1; setTimeout(() => { if (M() && I.G() === g) I.paintCoach(); }, 60); } });
  Object.assign(DK.ACT, { chkform() { const g = I.G(); if (g && g.form) g.check(); } });

  /* ---------- the build chart ---------- */
  const B = window.__BUILD, ft = h => `${h[0]}'${h[1]}"`;
  const S = { row: {}, err: "" };
  function people() {
    const e = E(), out = [], add = (id, name, kid) => { const h = dig(V(id + "_ht")), w = dig(V(id + "_wt")); if (h.length > 1 && w) out.push({ id, name: name || (kid ? "Child" : "Spouse"), kid, h: [+h[0], +h.slice(1)], w: +w, key: h + "|" + w }); };
    const nm = t => { t = String(t || "").trim(); return t && t[0].toUpperCase() + t.slice(1).toLowerCase(); };
    add("p", nm(V("first"))); if (String(V("s_first")).trim()) add("s", nm(V("s_first"))); for (let i = 0; i < (e.kids || 1); i++) if (String(V("c" + i + "_first")).trim()) add("c" + i, nm(V("c" + i + "_first")), true);
    return out;
  }
  const good = p => (E().hw || {})[p.id] === p.key, left = () => people().filter(p => !good(p)), done = () => !!E().hwAll || (people().length > 0 && !left().length);
  const line = p => (p.kid ? B.CHILD : B.ADULT).find(r => r[0] === p.h[0] && r[1] === p.h[1]) || (p.kid ? B.CHILD : B.ADULT).filter(r => r[0] * 12 + r[1] <= p.h[0] * 12 + p.h[1]).slice(-1)[0];
  function html(btn, X) {
    const ps = people(), p = left()[0], T = p && p.kid ? B.CHILD : B.ADULT, r = p && S.row[p.id] === p.key ? line(p) : null;
    const q = !ps.length ? `<b>No heights and weights yet.</b>Fill those in first, then come back here.` : !p ? `<b>Everyone's checked.</b>You can exit the chart and keep going.` : !r ? `<b>Find ${esc(p.name)}'s height: ${ft(p.h)}</b>Click that line on the chart.` : `<b>${ft(p.h)} is ${r[2]} to ${r[3]} pounds.</b>${esc(p.name)} weighs ${p.w}. Is that in range?<br><button type="button" data-d="hwin:1">In range</button><button type="button" data-d="hwin:0">Out of range</button>`;
    return `<h3><span>Height/Weight Build Chart</span>${X}</h3><div class="bd"><div class="hw">${B.SAMPLE ? `<div class="sm">PRACTICE CHART. SAMPLE NUMBERS ONLY. Use the real chart in eApp for a client.</div>` : ""}<div class="pp">${ps.map(x => `<div class="pr ${good(x) ? "ok" : x === p || (p && x.id === p.id) ? "now" : ""}"><b>${esc(x.name)}</b><span>${ft(x.h)} · ${x.w} lb ${good(x) ? (E().hwOut || {})[x.id] ? "· Out" : "✓" : ""}</span></div>`).join("")}<div class="q" aria-live="polite">${q}${S.err ? `<div class="er">${esc(S.err)}</div>` : ""}</div></div><div class="tb"><table><thead><tr><th>${p && p.kid ? "Children" : "Adults"}: height <span style="float:right;margin-right:22%">Weight range</span></th></tr></thead><tbody>${T.map(x => `<tr class="${r === x ? "on" : ""}"><td><button type="button" data-d="hwrow:${x[0]}-${x[1]}"><span>${ft(x)}</span><span>${x[2]} to ${x[3]} lb</span></button></td></tr>`).join("")}</tbody></table></div></div></div><div class="fo"><button type="button" class="ap-b bl" data-d="popx" ${ps.length && p ? "disabled" : ""}>Exit chart</button></div>`;
  }
  const keepScroll = fn => { const t = $(".hw .tb"), y = t ? t.scrollTop : 0; fn(); const back = () => { const n = $(".hw .tb"), r = n && n.querySelector("tr.on"); if (n) n.scrollTop = r ? Math.max(0, r.offsetTop - 90) : y; }; back(); setTimeout(back, 40); };
  Object.assign(DK.ACT, {
    hwrow(a) { const p = left()[0]; if (!p) return; const [f, i] = a.split("-").map(Number), r = line(p); if (r[0] === f && r[1] === i) { S.row[p.id] = p.key; S.err = ""; } else { S.err = `That's ${f}'${i}". ${p.name} is ${ft(p.h)}.`; if (M() && !M().guided) I.miss([`Read the wrong line on the chart for ${p.name}.`]); } keepScroll(() => I.paint()); },
    hwin(v) {
      const p = left()[0]; if (!p) return; const r = line(p), is = p.w >= r[2] && p.w <= r[3];
      if (is !== !!+v) { S.err = `Look again. ${ft(p.h)} is ${r[2]} to ${r[3]}, and ${p.name} weighs ${p.w}.`; if (M() && !M().guided) I.miss([`Read the range wrong for ${p.name}.`]); return keepScroll(() => I.paint()); }
      const e = E(); S.err = ""; e.hw = Object.assign({}, e.hw, { [p.id]: p.key }); e.hwOut = Object.assign({}, e.hwOut, { [p.id]: !is }); if (!is) S.err = `${p.name} is out of range. Talk to your manager before you quote anything.`;
      e.chart = done(); I.paint(); I.fire("hw");
    }
  });
  const chart = () => [
    { p: "Their height and weight are in, so check them on the chart. Open Agent Resources.", h: "[data-d=resmenu]", ok: () => !!E().res || E().pop === "chart" },
    { p: "Open the Height/Weight Chart.", h: ".ap-drop [data-d=chart]", ev: "chart", ok: () => E().pop === "chart" },
    { free: 1, p: () => { const p = left()[0]; return p ? `Check ${p.name}. Find the height on the chart, then say if the weight is in range.` : "Everyone's checked."; }, h: "", ok: done },
    { p: "Everyone's in range. Press Exit chart.", h: ".ap-pop .fo [data-d=popx]", ok: () => !E().pop }
  ];

  setInterval(() => {
    const m = M(), on = DK.state().on; if (tip && (!on || !m || m !== tip.m || m.res)) { tip.remove(); tip = null; } if (!on || !m || m.res || tip) return;
    const g = m.guided && I.G(); if (g && g.tip) return g.show(() => mark(g.tip));
    if (!m.guided && !m.goals && U().tab === "eapp" && /^(entry|s1)$/.test(E().scr) && !seen("start") && !document.querySelector(".ap-wait")) START(() => mark("start"));
  }, 200);
  window.__APP = { start, tips, form, chart, html, done, left, people, reset: () => { S.row = {}; S.err = ""; } };
})();
