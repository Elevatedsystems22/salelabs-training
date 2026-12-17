/* =========================================================
   MIC GUIDE: pictures of where to click to fix the microphone, for the browser and computer the agent is on.
   Opens by itself when a call can't hear them, and from "Settings" / "Show me where to click" any time.
   The call waits while it's open. Loaded after js/mic-check.js.
   ========================================================= */
(() => {
  const C = window.__MICCHECK; if (!C) return; const S = C.S, ua = navigator.userAgent;
  const os = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : /android/i.test(ua) ? "android" : /Mac/.test(ua) ? "mac" : "win";
  const br = /Edg\//.test(ua) ? "edge" : /Firefox|FxiOS/.test(ua) ? "firefox" : /Chrome|CriOS/.test(ua) ? "chrome" : "safari";
  const E = { os, br }, NAME = { chrome: "Google Chrome", edge: "Microsoft Edge", firefox: "Firefox", safari: "Safari" };

  const css = document.createElement("style");
  css.textContent = `#micGuide { position: fixed; z-index: 10000; top: 12px; left: min(400px, calc(100vw - 572px)); width: 560px; max-width: calc(100vw - 24px); max-height: calc(100vh - 24px); overflow: auto; background: #fff; color: #1a2433; border-radius: 16px; box-shadow: 0 18px 60px rgba(0,0,0,.5); padding: 20px 22px; font: 15px/1.45 Inter, "Segoe UI", system-ui, sans-serif; }
  #micGuide h2 { margin: 0 34px 2px 0; font-size: 21px; } #micGuide > p { margin: 0 0 12px; color: #4a5768; } #micGuide .x { position: absolute; right: 14px; top: 12px; width: 34px; height: 34px; border: 0; border-radius: 8px; background: #eef2f7; font-size: 16px; cursor: pointer; }
  #micGuide ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; } #micGuide li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; } #micGuide li > i { width: 28px; height: 28px; border-radius: 50%; background: #0b4fb3; color: #fff; display: grid; place-items: center; font: 700 14px system-ui; } #micGuide li b.t { display: block; margin: 3px 0 7px; }
  .mg-p { position: relative; border: 1px solid #cfd8e3; border-radius: 10px; background: #f3f6fa; overflow: hidden; font: 13px/1.3 "Segoe UI", system-ui, sans-serif; color: #222; padding-bottom: 12px; } .mg-bar { display: flex; align-items: center; gap: 10px; background: #dfe8fb; padding: 8px 12px; color: #55606f; font-size: 16px; } .mg-bar .u { flex: 1; background: #fff; border-radius: 99px; padding: 4px 10px 4px 5px; display: flex; align-items: center; gap: 8px; font-size: 13px; color: #222; } .mg-bar .ic { width: 26px; height: 26px; border-radius: 50%; background: #e8edf5; display: grid; place-items: center; }
  .mg-pop { margin: 8px 0 0 92px; width: 270px; background: #fff; border-radius: 10px; box-shadow: 0 3px 14px rgba(0,0,0,.25); padding: 10px 14px; } .mg-r { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 7px 8px; border-radius: 7px; margin: 5px 4px; } .mg-tg { width: 34px; height: 19px; border-radius: 99px; background: #0b57d0; position: relative; flex: none; } .mg-tg::after { content: ""; position: absolute; right: 2px; top: 2px; width: 15px; height: 15px; border-radius: 50%; background: #fff; } .mg-sel { border: 1px solid #9aa7b8; border-radius: 5px; padding: 2px 8px; background: #fff; }
  .mg-b { border: 1px solid #b9c5d6; border-radius: 99px; padding: 6px 12px; text-align: center; margin-top: 6px; color: #0b57d0; background: #fff; } .mg-win { display: grid; grid-template-columns: 150px 1fr; min-height: 118px; } .mg-win .s { background: #e6ebf2; padding: 8px; } .mg-win .c { padding: 8px 12px; background: #fff; } .mg-win .s div { padding: 5px 8px; border-radius: 6px; } .mg-mb { display: flex; gap: 14px; background: #e9edf3; padding: 5px 12px; font-size: 13px; } .mg-mb b { border-radius: 4px; padding: 0 6px; }
  .mg-h { outline: 3px solid #f59e0b; outline-offset: 1px; position: relative; } .mg-h > svg.mg-m { position: absolute; right: -16px; top: 55%; z-index: 2; animation: mgm .8s cubic-bezier(.45,0,.55,1) infinite alternate; filter: drop-shadow(0 2px 2px rgba(0,0,0,.4)); } @keyframes mgm { to { transform: translate(4px,7px); } }
  #micGuide .f { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 16px; padding-top: 14px; border-top: 1px solid #e2e8f0; } #micGuide .f button, #micGuide .open { border: 0; border-radius: 10px; background: #0b4fb3; color: #fff; padding: 10px 16px; font: 600 15px system-ui; cursor: pointer; text-decoration: none; display: inline-block; } #micGuide .f button.s { background: #e8eef7; color: #173a6b; } #micGuide .f select { flex: 1; min-width: 200px; padding: 9px; border-radius: 10px; border: 1px solid #b9c5d6; font: inherit; } #micGuide .ok { background: #e3f6ea; color: #14532d; border-radius: 10px; padding: 12px 14px; font-weight: 600; } #micGuide .lv { height: 8px; border-radius: 9px; background: #e2e8f0; overflow: hidden; flex-basis: 100%; } #micGuide .lv i { display: block; height: 100%; width: 0; background: #22a55b; transition: width .12s; }
  body.dk-open #micWarn { display: none; } #micUp { position: fixed; z-index: 10000; left: 96px; top: 4px; pointer-events: none; color: #111827; text-align: center; font: 700 15px system-ui; animation: mgu .7s cubic-bezier(.45,0,.55,1) infinite alternate; } #micUp span { display: block; background: #f59e0b; border-radius: 8px; padding: 6px 12px; margin-top: -4px; } @keyframes mgu { to { transform: translateY(12px); } }
  @media (max-width: 1000px) { #micGuide { left: 12px; top: 74px; max-height: calc(100vh - 86px); } } @media (prefers-reduced-motion: reduce) { .mg-m, #micUp { animation: none !important; } }`;
  document.head.appendChild(css);

  const MOUSE = `<svg class="mg-m" width="24" height="28" viewBox="0 0 34 40" aria-hidden="true"><path d="M2 2v27.5l6.9-6.3 4.6 11.2 5.6-2.3-4.6-11H24z" fill="#fff" stroke="#111827" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
  const hit = (tag, cls, t) => `<${tag} class="${cls} mg-h">${t}${MOUSE}</${tag}>`;
  const TUNE = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="#333" stroke-width="1.6"><circle cx="4.5" cy="4" r="2"/><path d="M8 4h6M1 11h6"/><circle cx="10.5" cy="11" r="2"/></svg>`, LOCK = `<svg width="13" height="15" viewBox="0 0 13 15"><rect x="1" y="6" width="11" height="8" rx="1.5" fill="#333"/><path d="M3.5 6V4a3 3 0 016 0v2" fill="none" stroke="#333" stroke-width="1.6"/></svg>`;
  const host = () => esc(location.hostname.length > 26 ? location.hostname.slice(0, 24) + "…" : location.hostname);
  const icon = () => E.br === "edge" ? LOCK : TUNE;
  const bar = h => `<div class="mg-bar"><span>‹</span><span>›</span><span>⟳</span><span class="u">${h ? hit("span", "ic", icon()) : `<span class="ic">${icon()}</span>`}${host()}</span></div>`;
  const pic = t => `<div class="mg-p" aria-hidden="true">${t}</div>`, li = (t, p) => `<li><i></i><div><b class="t">${t}</b>${p || ""}</div></li>`;
  const row = (t, v, h) => h ? hit("div", "mg-r", `<span>${t}</span>${v}`) : `<div class="mg-r"><span>${t}</span>${v}</div>`, TG = `<span class="mg-tg"></span>`;
  const menubar = (items, on) => `<div class="mg-mb"><span></span>${items.map((x, i) => i === on ? hit("b", "", x) : `<span>${x}</span>`).join("")}</div>`;
  const win = (side, on, content) => `<div class="mg-win"><div class="s">${side.map((x, i) => i === on ? hit("div", "", x) : `<div>${x}</div>`).join("")}</div><div class="c">${content}</div></div>`;
  const deep = (url, t) => `<br><a class="open" href="${url}" style="margin-top:9px">${t}</a>`;

  function steps(k) {
    const { os, br } = E, me = NAME[br], phone = os === "ios" || os === "android";
    const sound = () => os === "mac"
      ? [li(`Open your Mac's sound settings: Apple menu, System Settings, Sound.` + deep("x-apple.systempreferences:com.apple.Sound-Settings.extension", "Open Sound settings"), pic(win(["General", "Privacy &amp; Security", "Sound"], 2, `<b>Sound</b>`))), li("Click Input, then click your headset.", pic(`<div style="padding:10px 14px"><b>Output &nbsp; | &nbsp; <u>Input</u></b>${row("Your headset", "USB", 1)}${row("Built-in Microphone", "Built-in")}</div>`))]
      : os === "win" ? [li(`Open your sound settings: Start, Settings, System, Sound.` + deep("ms-settings:sound", "Open Sound settings"), pic(win(["System", "Bluetooth", "Network"], 0, `<b>System</b>${row("Sound", "›", 1)}`))), li("Under Input, click your headset.", pic(`<div style="padding:10px 14px"><b>Input</b><br>Choose a device for speaking or recording${row("◉ Headset microphone", "", 1)}${row("○ Microphone array", "")}</div>`))] : [li("Unplug your headset or turn Bluetooth off, then try again.")];
    if (phone) return k === "ask" ? [li("Tap <b>Allow</b> on the pop-up.")] : [li(os === "ios" ? (br === "safari" ? "Tap the button at the left of the web address, then Website Settings." : "Open the Settings app and find " + me + " in your apps.") : "Tap the icon at the left of the web address, then Permissions."), li("Set <b>Microphone</b> to <b>Allow</b>, then come back and press Try again.")];
    if (k === "ask") return [li(br === "safari" ? "Click <b>Allow</b> on the pop-up in the middle of your screen." : `Look at the top left of your window. Click <b>${br === "chrome" ? "Allow while visiting the site" : "Allow"}</b>.`, pic((br === "safari" ? "" : bar()) + `<div class="mg-pop"><b>${host()} wants to</b><div style="margin:6px 0">🎙 Use your microphone</div>${hit("div", "mg-b", br === "chrome" ? "Allow while visiting the site" : "Allow")}<div class="mg-b">${br === "chrome" ? "Never allow" : "Block"}</div></div>`))];
    if (k === "blocked" && br === "safari") return [li("At the very top of your screen, click <b>Safari</b>.", pic(menubar(["<b>Safari</b>", "File", "Edit", "View"], 0))), li("Click <b>Settings for</b> this website.", pic(`<div style="padding:10px 14px;width:250px">${row("About Safari", "")}${row("Settings…", "")}${row("Settings for " + host() + "…", "", 1)}</div>`)), li("Next to Microphone, choose <b>Allow</b>.", pic(`<div style="padding:10px 14px;width:290px">${row("Camera:", `<span class="mg-sel">Ask ▾</span>`)}${row("Microphone:", `<span class="mg-sel">Allow ▾</span>`, 1)}</div>`))];
    if (k === "blocked") return [li(`At the top of your window, click this icon. It's just left of the web address.`, pic(bar(1))), li(br === "firefox" ? "Next to Use the microphone, click the <b>✕</b> by Blocked." : br === "edge" ? "Find Microphone and choose <b>Allow</b>. If you don't see it, click Permissions for this site first." : "Turn <b>Microphone</b> on. If you don't see it, click Site settings and set Microphone to Allow.", pic(bar() + `<div class="mg-pop"><b>${host()}</b>${row("🎙 " + (br === "firefox" ? "Use the microphone" : "Microphone"), br === "firefox" ? `<span class="mg-sel">Blocked ✕</span>` : br === "edge" ? `<span class="mg-sel">Allow ▾</span>` : TG, 1)}</div>`))];
    if (k === "system") return os === "mac"
      ? [li("Open your Mac's microphone settings: Apple menu, System Settings, Privacy &amp; Security, Microphone." + deep("x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone", "Open microphone settings"), pic(win(["General", "Sound", "Privacy &amp; Security"], 2, `<b>Privacy &amp; Security</b>${row("🎙 Microphone", "›", 1)}`))), li(`Turn on <b>${me}</b>.`, pic(`<div style="padding:10px 14px"><b>Microphone</b>${row(me, TG, 1)}${row("zoom.us", TG)}</div>`)), li(`Quit ${me} and open it again if your Mac asks.`)]
      : [li("Open your microphone settings: Start, Settings, Privacy &amp; security, Microphone." + deep("ms-settings:privacy-microphone", "Open microphone settings"), pic(win(["System", "Apps", "Privacy &amp; security"], 2, `<b>App permissions</b>${row("🎙 Microphone", "›", 1)}`))), li("Turn all three of these on.", pic(`<div style="padding:10px 14px">${row("Microphone access", TG, 1)}${row("Let apps access your microphone", TG, 1)}${row("Let desktop apps access your microphone", TG, 1)}</div>`))];
    if (k === "busy") return [li("Close Zoom, Teams and any other tab with a call open. Closing the window isn't always enough, so quit the app.", pic(os === "mac" ? menubar(["<b>zoom.us</b>", "Meeting", "View"], 0) + `<div style="padding:8px 14px;width:220px">${row("Settings…", "")}${row("Quit Zoom", "⌘Q", 1)}</div>` : `<div style="padding:12px 14px">Right-click Zoom at the bottom right of your screen.${row("Exit", "", 1)}</div>`)), li("Press Try again below.")];
    if (k === "none") return [li("Plug in your headset, or turn it on if it's Bluetooth."), ...sound()];
    if (k === "silent") return [li("Check the mute switch on your headset or its cord."), li("Choose your headset in the list at the bottom of this box. If the green bar moves when you talk, you're done."), ...sound()];
    if (k === "net") return [li("Check your internet. If you use a VPN, turn it off."), li("Press Try again below. If it still doesn't work, reload this page and start the call again.")];
    return steps("blocked").concat(steps("silent").slice(2)); // opened from Settings, nothing wrong
  }
  const HEAD = { ask: ["Let us use your microphone", "Your browser is waiting for you to say yes."], blocked: ["Your microphone is blocked", "Here's where to turn it on."], system: ["Your computer is blocking the microphone", "The website is allowed, but your computer isn't letting " + NAME[br] + " hear you."], busy: ["Another app is using your microphone", "Once it's closed, we can use it."], none: ["We can't find a microphone", "Plug one in or turn it on."], silent: ["We can't hear anything from your mic", ""], net: ["Your words aren't coming through", ""], all: ["Microphone settings", "Change your mic below, or follow the pictures to turn it on."] };

  let cur = "", box = null, up = null, seen = new Set(), call = null, good = 0;
  const kind = s => ({ lost: "net", words: "net", type: "blocked" }[s] || s);
  function close() { if (box) box.remove(); if (up) up.remove(); box = up = null; cur = ""; }
  function show(k) {
    k = HEAD[k] ? k : "all"; if (box && cur === k) return; close(); cur = k; good = 0;
    const [h, p] = HEAD[k], first = (k === "blocked" || k === "ask") && br !== "safari" && os !== "ios" && os !== "android" && innerWidth > 1000;
    box = document.createElement("div"); box.id = "micGuide"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", h);
    box.innerHTML = `<button class="x" type="button" data-mg="x" aria-label="Close">✕</button><h2>${h}</h2>${p ? `<p>${p}</p>` : ""}<ol>${steps(k).join("")}</ol><div class="f">${k === "ask" ? "" : `<select data-mg="pick" aria-label="Choose your microphone"><option value="">Choose your microphone…</option></select><button type="button" data-mg="again">Try again</button>`}<button type="button" class="s" data-mg="x">Close</button>${k === "ask" ? "" : `<div class="lv"><i></i></div>`}</div>`;
    box.querySelectorAll("li > i").forEach((x, i) => x.textContent = i + 1); document.body.appendChild(box);
    if (first) { up = document.createElement("div"); up.id = "micUp"; up.innerHTML = `<svg width="44" height="46" viewBox="0 0 44 46" aria-hidden="true"><path d="M22 3L4 23h11v20h14V23h11z" fill="#f59e0b" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg><span>${k === "ask" ? "Up here" : "Click the icon<br>up here"}</span>`; document.body.appendChild(up); }
    fillMics();
  }
  async function fillMics() { if (!box) return; await C.list(); const s = box && box.querySelector("select"); if (s) { const on = S.track && S.track.readyState === "live" ? S.id : ""; s.innerHTML = `<option value="">Choose your microphone…</option>` + C.devices().filter(d => d.label).map(d => `<option value="${esc(d.deviceId)}" ${d.deviceId === on ? "selected" : ""}>${esc(d.label)}</option>`).join(""); s.hidden = s.options.length < 2; } }
  async function retry() {
    const b = box && box.querySelector("[data-mg=again]"); if (b) { b.disabled = true; b.textContent = "Trying…"; }
    if (rp && !rp.ended) await C.again(); else { try { const t = await navigator.mediaDevices.getUserMedia({ audio: true }); t.getTracks().forEach(x => x.stop()); S.err = ""; } catch (e) {} }
    if (b) { b.disabled = false; b.textContent = "Try again"; } if (!box) return;
    if (S.err) { if (kind(S.err) !== cur) show(kind(S.err)); else { let n = box.querySelector(".no"); if (!n) { n = document.createElement("p"); n.className = "no"; n.style.cssText = "flex-basis:100%;margin:0;color:#9b1c1c;font-weight:600"; box.querySelector(".f").appendChild(n); } n.textContent = "Still not working. Go through the steps above once more."; } } else if (!rp || cur !== "silent") done(); else fillMics();
  }
  function done() { if (!box || good) return; good = 1; if (up) { up.remove(); up = null; } box.querySelector("ol").innerHTML = `<li style="display:block"><div class="ok">Your microphone is on. ${(rp && !rp.ended) || (window.__ASK && window.__ASK.active()) ? "Go ahead and talk." : "Start the call or drill again."}</div></li>`; const b = box; setTimeout(() => { if (box === b) close(); }, 2200); }

  setInterval(() => {
    const live = rp && !rp.ended; if (live && rp !== call) { call = rp; seen = new Set(); } if (!live && call) { call = null; if (box && cur !== "all") close(); }
    const s = live ? C.state() : "", k = kind(s);
    if (live && /^(ask|blocked|system|busy|none|silent|net)$/.test(k) && !seen.has(k) && s !== "type") { if (k !== "ask" || Date.now() - S.asking > 1200) { seen.add(k); show(k); } }
    if (box && live) { // the call waits while they fix it
      if (rp.phase === "countdown") rp.countdown = Math.max(rp.countdown, 3); else rp.lastActivity = Date.now();
      if (cur !== "all" && cur !== "ask" && s === "ok" && (cur !== "silent" || S.loudAt)) done();
    }
    if (box && cur === "ask" && !S.asking) S.err ? show(kind(S.err)) : close();
    if (box && !live && cur === "silent" && S.loudAt) done();
    if (box) { const l = box.querySelector(".lv i"); if (l) l.style.width = Math.round(S.level * 100) + "%"; }
    // The same help from the mic notices on other pages.
    const w = document.getElementById("micWarn"); if (w && !w.querySelector("[data-mic=show]")) { const r = w.dataset.reason, b = document.createElement("button"); b.type = "button"; b.className = "btn small"; b.dataset.mic = "show"; b.dataset.k = r === "not_granted" ? kind(S.err || "blocked") : r === "no_mic" ? kind(S.err || "none") : "net"; b.textContent = "Show me where to click"; w.insertBefore(b, w.children[1] || null); }
    const t = view.name === "mictest" && document.getElementById("mtToggle"); if (t && !document.getElementById("mtShow")) { const b = document.createElement("button"); b.type = "button"; b.id = "mtShow"; b.className = "btn secondary"; b.dataset.mic = "show"; b.textContent = "Mic settings: show me where to click"; b.style.marginTop = "12px"; t.closest(".card").appendChild(b); }
  }, 250);
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-mic=show], [data-mg]"); if (!t) return; if (t.dataset.mg !== "pick") e.preventDefault(); e.stopPropagation();
    if (t.dataset.mic) { const s = kind(S.err || (rp && !rp.ended ? C.state() : "")); return show(t.dataset.k || (HEAD[s] ? s : "all")); }
    if (t.dataset.mg === "x") close(); if (t.dataset.mg === "again") retry();
  }, true);
  document.addEventListener("change", e => { const p = e.target.closest && e.target.closest("[data-mg=pick]"); if (!p || !p.value) return; e.stopPropagation(); try { localStorage.setItem(C.KEY, p.value); } catch (x) {} retry(); }, true);
  window.__MICGUIDE = { show, close, E, HEAD };
})();
