/* =========================================================
   THE BOUNCING MOUSE: in a walk-through, a mouse pointer bounces on the next thing to click,
   in Epic, eApp and Call Assist, and travels across the screen to the next one after each step.
   It follows the orange outline, never blocks a click, and hides when there's nothing to click,
   when the spot is covered, or when the agent's own mouse is already there.
   ========================================================= */
(() => {
  const DK = window.__DESK; if (!DK) return;
  const css = document.createElement("style");
  css.textContent = `#dkMouse { position: fixed; left: 0; top: 0; z-index: 60; width: 34px; height: 40px; pointer-events: none; opacity: 0; transition: transform .45s cubic-bezier(.3,.9,.4,1), opacity .18s; will-change: transform; }
  #dkMouse.on { opacity: 1; } #dkMouse.fly svg { animation: none; } #dkMouse.fly::before { display: none; } #dkMouse svg { display: block; filter: drop-shadow(0 2px 3px rgba(0,0,0,.45)); animation: dkm .8s cubic-bezier(.45,0,.55,1) infinite alternate; }
  #dkMouse::before { content: ""; position: absolute; left: -11px; top: -11px; width: 26px; height: 26px; border-radius: 50%; border: 3px solid #f59e0b; animation: dkr 1.6s ease-out infinite; }
  @keyframes dkm { from { transform: translate(0,0); } to { transform: translate(5px,9px); } } @keyframes dkr { 0% { transform: scale(.35); opacity: 0; } 12% { opacity: .95; } 60%, 100% { transform: scale(1.25); opacity: 0; } }
  #dk tr.dk-hint > td { background: #fff4d6 !important; box-shadow: inset 0 3px 0 #f59e0b, inset 0 -3px 0 #f59e0b; }
  @media (prefers-reduced-motion: reduce) { #dkMouse { transition: opacity .18s; } #dkMouse svg, #dkMouse::before { animation: none; } #dkMouse::before { opacity: .9; } }`;
  document.head.appendChild(css);
  const m = document.createElement("div"); m.id = "dkMouse"; m.setAttribute("aria-hidden", "true");
  m.innerHTML = `<svg width="34" height="40" viewBox="0 0 34 40"><path d="M2 2v27.5l6.9-6.3 4.6 11.2 5.6-2.3-4.6-11H24z" fill="#fff" stroke="#111827" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  document.body.appendChild(m);
  // Where the pointer is now. It travels from here to each new spot, so the agent can follow it across the screen.
  let cur = [innerWidth * .5, innerHeight * .55], flyT = 0;
  m.style.transform = `translate(${Math.round(cur[0])}px, ${Math.round(cur[1])}px)`;
  function go(to) {
    const d = Math.hypot(to[0] - cur[0], to[1] - cur[1]); if (d < 2) return;
    const ms = Math.round(Math.min(1200, Math.max(450, 380 + d * .9)));
    m.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.25,1), opacity .18s`;
    m.classList.add("fly"); clearTimeout(flyT); flyT = setTimeout(() => m.classList.remove("fly"), ms);
    m.style.transform = `translate(${Math.round(to[0])}px, ${Math.round(to[1])}px)`; cur = to;
  }

  const LINK = "button, a, input, select, textarea, [data-d]";
  // A spot on the target that a click would really land on. In a lead's line that means a blank part, not the name or the dots.
  function spot(x, doc, w, h) {
    const b = x.getBoundingClientRect(); let l = b.left, t = b.top, r = b.right, o = b.bottom;
    for (let p = x.parentElement; p; p = p.parentElement) { const s = doc.defaultView.getComputedStyle(p); if (/auto|scroll|hidden/.test(s.overflowX + s.overflowY)) { const c = p.getBoundingClientRect(); l = Math.max(l, c.left); t = Math.max(t, c.top); r = Math.min(r, c.right); o = Math.min(o, c.bottom); } }
    l = Math.max(l, 0); t = Math.max(t, 0); r = Math.min(r, w); o = Math.min(o, h); if (r - l < 4 || o - t < 4) return null;
    const row = x.tagName === "TR";
    for (const [fx, fy] of r - l > 120 ? [[.74, .6], [.62, .6], [.5, .6], [.38, .6], [.86, .6], [.26, .6], [.14, .6]] : [[.6, .62], [.5, .5], [.3, .5], [.8, .5]]) {
      const px = l + (r - l) * fx, py = t + (o - t) * (row ? .3 : fy), e = doc.elementFromPoint(px, py);
      if (e && (e === x || x.contains(e)) && !(row && e.closest(LINK) !== x && e.closest(LINK))) return [px, py];
    }
    return null;
  }
  function place() {
    const s = DK.state(), M = s && s.M, on = document.body.classList.contains("dk-open") && M && !M.res && (M.guided || M.help === M.k);
    let at = null, hot = false;
    if (on) {
      const h = DK.int.aim();
      if (h.startsWith("ca:")) {
        const f = document.getElementById("caFrame");
        // Several answers to pick from: the agent chooses, so the pointer stays out of it.
        if (f && h !== "ca:.choices") try { const x = f.contentDocument.querySelector(".ca-hint"), b = f.getBoundingClientRect(), z = b.width / (f.clientWidth || b.width); const p = x && spot(x, f.contentDocument, f.clientWidth, f.clientHeight); if (p && document.elementFromPoint(b.left + p[0] * z, b.top + p[1] * z) === f) at = [b.left + p[0] * z, b.top + p[1] * z]; hot = !!x && x.matches(":hover"); } catch (e) {}
      } else if (h && h !== "#dkPhone") {
        const a = document.querySelectorAll("#dk .dk-hint"), x = a[a.length - 1]; if (x) { at = spot(x, document, innerWidth, innerHeight); hot = x.matches(":hover"); }
      }
    }
    const show = !!at && !hot;
    if (at) go(at);
    m.classList.toggle("on", show);
  }
  setInterval(place, 120);
  window.__MOUSE = { place, spot };
})();
