/* =========================================================
   SET UP, THEN DO IT
   1. Two setup lessons on the practice computer: Epic, then Call Assist. Each ends with a checklist for the agent's real computer.
   2. Live calls from EPIC with Call Assist and an AI client: every lead type first, then booking appointments, then starting a
      presentation on the spot. Every call runs the whole routine: pull up leads, open Call Assist, pick the lead, dial, talk, log.
   3. The course order that goes with them.
   Loaded after js/desktop.js.
   ========================================================= */
(() => {
  const DK = window.__DESK, I = DK.int, { MIS, PAGES, BR } = I, K = window.__CA, { CA, win, ls } = K, $id = i => document.getElementById(i);
  const EPIC_URL = "https://sso.globelifeinc.com/SecureAuth89/", INSTALL_URL = "https://elevatedsystems.site/call-assist-install", PKEY = "CA-PRAC-TICE-2026";
  const pc = () => store.computer || "", isMac = () => pc() ? pc() === "mac" : /Mac/i.test(navigator.platform || navigator.userAgent), U = I.U, M = I.M, L = DK.L, low = t => String(t || "").trim().toLowerCase();
  const PRICE = "Call Assist is free while you're in training and for your first month after. Then it's $50 a month.";
  const QS = typeof QS_PLAN !== "undefined";

  const css = document.createElement("style");
  css.textContent = `
  .dk-url #dkUrl { flex: 1; min-width: 0; border: 1px solid #9db3df; background: #fff; border-radius: 99px; padding: 7px 14px; font: inherit; color: #222; } .dk-url .tx { border: 0; background: none; padding: 5px 8px; border-radius: 8px; } .dk-url .tx:hover { background: #cbd9f8; }
  .pg { max-width: 720px; margin: 0 auto; padding: 44px 24px; font-size: 15px; line-height: 1.5; display: grid; gap: 14px; justify-items: start; } .pg h2 { font-size: 25px; } .pg h3 { font-size: 17px; } .pg label { display: grid; gap: 5px; font-weight: 700; width: 100%; max-width: 420px; } .pg input[type=text] { font: inherit; font-weight: 400; padding: 9px 11px; border: 1px solid #9aa5b5; border-radius: 6px; }
  .pg button.pb, .dk-pop button.pb { border: 0; border-radius: 8px; background: #1F4FD8; color: #fff; padding: 10px 18px; font-weight: 700; } .pg .box { border: 1px solid #d5dbe4; border-radius: 10px; padding: 16px 18px; width: 100%; display: grid; gap: 10px; justify-items: start; } .pg code { background: #eef2f8; padding: 3px 7px; border-radius: 5px; font-size: 14px; }
  .pg .files { display: grid; width: 100%; border: 1px solid #d5dbe4; border-radius: 10px; overflow: hidden; } .pg .files > * { display: flex; align-items: center; gap: 12px; border: 0; border-bottom: 1px solid #e7ebf1; background: #fff; padding: 12px 14px; text-align: left; } .pg .files > :last-child { border-bottom: 0; } .pg .files button:hover, .pg .files .sel { background: #e3ecff; }
  .dk-pop { position: absolute; z-index: 25; right: 14px; top: 104px; width: 310px; background: #fff; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.35); padding: 16px; display: grid; gap: 11px; font-size: 14px; } .dk-pop label { display: grid; gap: 4px; font-weight: 700; } .dk-pop input { font: inherit; font-weight: 400; padding: 8px 10px; border: 1px solid #9aa5b5; border-radius: 6px; } .dk-pop .ln { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .cx-top { display: flex; justify-content: space-between; align-items: center; padding: 14px 22px; border-bottom: 1px solid #ddd; font-size: 15px; } .cx-sw { display: flex; align-items: center; gap: 10px; border: 0; background: none; font-size: 14px; } .cx-sw i { width: 38px; height: 20px; border-radius: 99px; background: #9aa0a6; position: relative; } .cx-sw i::after { content: ""; position: absolute; left: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; } .cx-sw[aria-checked=true] i { background: #1a73e8; } .cx-sw[aria-checked=true] i::after { left: 21px; }
  .cx-dev { display: flex; gap: 10px; padding: 12px 22px; background: #f1f3f4; } .cx-dev button { border: 1px solid #c4c9cf; border-radius: 99px; background: #fff; color: #1a56c4; padding: 8px 16px; font-weight: 700; } .cx-card { margin: 24px 22px; border: 1px solid #d5dbe4; border-radius: 12px; padding: 18px; display: flex; gap: 14px; max-width: 420px; }
  #dkLock { position: fixed; right: 0; top: 0; bottom: 0; width: 400px; z-index: 48; background: #F6F7F9; border-left: 1px solid #C9CFD6; padding: 20px; display: flex; flex-direction: column; gap: 13px; font: 14px/1.5 system-ui, sans-serif; color: #1c2430; } #dkLock h2 { font: 700 20px/1.2 system-ui, sans-serif; margin: 0; } #dkLock p { margin: 0; } #dkLock input { height: 44px; padding: 0 12px; border: 1px solid #b9c1cc; border-radius: 10px; font: 15px system-ui; letter-spacing: .04em; text-transform: uppercase; } #dkLock button { height: 46px; border: 0; border-radius: 10px; background: #1F4FD8; color: #fff; font: 700 15px system-ui; cursor: pointer; } #dkLock .e { color: #a1170c; font-weight: 600; }
  .dk-cp { border: 1px solid #5c7cc4; border-radius: 7px; background: #1c2f4d; color: #fff; padding: 4px 10px; margin-left: 8px; font-size: 12.5px; } .dk-coach .ad2 { display: flex; align-items: center; flex-wrap: wrap; margin-top: 5px; } .dk-coach .ad2 code { background: #1c2f4d; padding: 4px 8px; border-radius: 6px; user-select: all; }
  .real-set { display: grid; gap: 12px; } .real-set label { display: flex; gap: 11px; align-items: flex-start; line-height: 1.45; cursor: pointer; } .real-set input { width: 20px; height: 20px; margin-top: 1px; flex: none; } .mi-fam { display: flex; justify-content: space-between; gap: 14px; align-items: center; flex-wrap: wrap; padding: 13px 0; border-top: 1px solid var(--line, #dfe4ea); }`;
  document.head.appendChild(css);

  /* =========================================================  PRACTICE BROWSER  ========================================================= */
  const copy = t => { try { navigator.clipboard.writeText(t).catch(() => {}); } catch (e) {} };
  const cp = t => `<div class="ad2"><code>${t}</code><button type="button" class="dk-cp" data-d="copy:${t}">Copy</button></div>`;
  const ADDR = { new: "", login: EPIC_URL, install: INSTALL_URL, files: "", ext: "chrome://extensions", settings: "Call Assist settings" };
  BR.bar = pg => {
    const b = U().br; if (!b) return `<div class="ad">${ADDR[pg] || ""}</div>`;
    const url = pg ? ADDR[pg] : EPIC_URL;
    return `<input id="dkUrl" value="${esc(url)}" placeholder="Type an address and press Enter" aria-label="Address bar" spellcheck="false" autocomplete="off">
      ${b.star ? `<button type="button" class="tx" data-d="star" aria-label="Bookmark this page" title="Bookmark this page" style="font-size:18px;line-height:1">${b.bm ? "★" : "☆"}</button>` : ""}${b.dl ? `<button type="button" class="tx" data-d="dlopen" aria-label="Downloads">⬇ call-assist0.zip</button>` : ""}${b.ext ? `<button type="button" class="tx" data-d="puz" aria-label="Extensions" title="Extensions">🧩</button>` : ""}${b.pop ? POP[b.pop]() : ""}`;
  };
  const POP = {
    star: () => `<div class="dk-pop" role="dialog" aria-label="Edit bookmark"><b style="font-size:16px">Bookmark added</b><label>Name<input id="dkBm" value="${esc(U().br.bmName || "Sign In")}"></label><label>Folder<input value="Bookmarks bar" disabled></label><button type="button" class="pb" data-d="bmsave">Done</button></div>`,
    puz: () => `<div class="dk-pop" role="dialog" aria-label="Extensions"><b style="font-size:16px">Extensions</b><div class="ln"><span style="display:flex;gap:9px;align-items:center"><img src="${ASSET_BASE}call-assist/icons/icon48.png" width="22" height="22" alt="">Call Assist</span><button type="button" class="pb" style="padding:7px 12px" data-d="pin">📌 ${U().br.pin ? "Pinned" : "Pin"}</button></div></div>`
  };
  BR.go = v => {
    const b = U().br, t = low(v).replace(/^https?:\/\//, "").replace(/\/$/, ""); if (!b) return;
    if (/^sso\.globelifeinc\.com\/secureauth89/.test(t)) { if (b.inn) { b.epic = true; return I.setTab("epic"); } return show("login"); }
    if (/^chrome:\/\/extensions/.test(t)) return show("ext");
    if (/elevatedsystems\.site\/call-assist-install/.test(t)) return show("install");
    if (/^(www\.)?parallels\.com/.test(t)) return show("par");
    I.miss(["That address didn't open anything. Check it for typos, or press Copy and paste it."]); I.paint(); const i = $id("dkUrl"); if (i) { i.value = v; i.focus(); }
  };
  BR.off = () => { const x = $id("dkLock"); if (x) x.remove(); };
  const show = pg => { const b = U().br; if (!b.tabs.includes(pg)) b.tabs = pg === "files" || pg === "ext" || pg === "settings" ? b.tabs.concat(pg) : [pg].concat(b.tabs.filter(x => !["new", "login", "install", "par", "eget", "mac", "win"].includes(x))); b.pop = ""; I.setTab("p:" + pg); I.fire("pg:" + pg); };

  PAGES.new = { t: "New Tab", html: () => `<div class="pg" style="padding-top:90px;justify-items:center;text-align:center"><h2>New tab</h2><p>Click the address bar at the top, put in the address, and press Enter.</p></div>` };
  PAGES.login = { t: "Epic sign-in", html: () => `<div class="pg"><h2>Epic sign-in, practice copy</h2><p>On the real page, this is where you put in your Globe Life username and password.</p><div class="box"><b>Don't type your real password in SaleLabs.</b><p>This button signs you in to the practice Epic.</p><button type="button" class="pb" data-d="signin">Sign in to practice</button></div></div>` };
  PAGES.install = { t: "Install Call Assist", html: () => `<div class="pg"><h2>Install Call Assist, practice copy</h2><div class="box"><h3>Your license key</h3><code>${PKEY}</code><p>Keep it handy. You'll paste it in at the end.</p></div><div class="box"><h3>Download Call Assist</h3><button type="button" class="pb" data-d="dl">Download</button></div><p>${PRICE}</p></div>` };
  PAGES.files = { t: "Files", html: () => { const b = U().br, row = (i, n, d) => d ? `<button type="button" data-d="${d}"><span aria-hidden="true">${i}</span>${n}</button>` : `<div><span aria-hidden="true">${i}</span>${n}</div>`;
    return `<div class="pg"><h2>Your files</h2><h3>Downloads</h3><div class="files">${row("🗜️", "call-assist0.zip", "unzip")}${b.zip && !b.doc ? row("📁", "call-assist") : ""}</div>${b.zip && !b.doc ? `<button type="button" class="pb" data-d="todocs">Move the call-assist folder to Documents</button>` : ""}<h3>Documents</h3><div class="files">${b.doc ? row("📁", "call-assist") : row("", "Nothing here yet")}</div></div>`; } };
  PAGES.ext = { t: "Extensions", html: () => { const b = U().br; return `<div class="cx-top"><b>Extensions</b><button type="button" class="cx-sw" role="switch" aria-checked="${!!b.dev}" data-d="dev">Developer mode<i></i></button></div>${b.dev ? `<div class="cx-dev"><button type="button" data-d="unpacked">Load unpacked</button></div>` : ""}
    ${b.pick ? `<div class="pg" style="padding-top:22px"><h3>Select the extension folder</h3><div class="files">${[["🗜️", "Downloads › call-assist0.zip", "zip"], ["📁", "Documents › call-assist", "ca"], ["📁", "Documents", "docs"]].map(([i, n, k]) => `<button type="button" class="${b.sel === k ? "sel" : ""}" data-d="pickf:${k}"><span aria-hidden="true">${i}</span>${n}</button>`).join("")}</div><button type="button" class="pb" data-d="pickok">Select</button></div>` : b.ext ? `<div class="cx-card"><img src="${ASSET_BASE}call-assist/icons/icon48.png" width="40" height="40" alt=""><div><b style="font-size:16px">Call Assist for EPIC</b><p>Scripts, rebuttals and call logging beside Epic.</p></div></div>` : `<div class="pg"><p>Call Assist isn't installed yet.</p></div>`}`; } };
  PAGES.settings = { t: "Call Assist settings", html: () => { const n = U().caName == null ? (U().br ? "" : (ls("s:settings") || {}).agentName || store.name || "") : U().caName; return `<div class="pg"><h2>Call Assist settings</h2><label>Your name (fills in your name in the scripts)<input type="text" id="dkCaName" value="${esc(n)}" placeholder="First name"></label><label>CE3 link<input type="text" value="" placeholder="Leave this blank" disabled></label><button type="button" class="pb" data-d="caset">Save settings</button></div>`; } };

  Object.assign(DK.ACT, {
    copy(t) { copy(t); I.toast("Copied. Click where it goes and paste (" + (isMac() ? "⌘" : "Ctrl+") + "V).", "info"); },
    star() { U().br.pop = U().br.pop === "star" ? "" : "star"; I.paint(); const i = $id("dkBm"); if (i) { i.focus(); i.select(); } },
    bmsave() { const b = U().br, n = ($id("dkBm") || {}).value || ""; if (low(n) !== "epic") { b.bmName = n; I.miss(["Name it Epic, so you can find it fast."]); return I.paint(); } b.bm = true; b.pop = ""; I.toast("Saved to your bookmarks bar."); I.fire("bm"); },
    bmgo() { const b = U().br; if (!b.inn) return show("login"); b.epic = true; b.tabs = b.tabs.filter(x => !["new", "login"].includes(x)); I.setTab("epic"); I.fire("bmgo"); },
    signin() { const b = U().br; if (!b.bm) { I.miss(["Save the bookmark first. Click the star at the right end of the address bar."]); return I.paint(); } b.inn = true; b.epic = true; b.tabs = ["new"]; I.setTab("epic"); I.fire("signin"); },
    dl() { U().br.dl = true; I.toast("call-assist0.zip downloaded."); I.fire("dl"); }, dlopen() { show("files"); },
    unzip() { const b = U().br; if (b.zip) return; b.zip = true; I.toast("Unzipped. There's your call-assist folder."); I.fire("unzip"); }, todocs() { U().br.doc = true; I.paint(); I.fire("todocs"); },
    dev() { const b = U().br; b.dev = !b.dev; b.pick = false; I.paint(); I.fire("dev"); }, unpacked() { const b = U().br; b.pick = true; b.sel = ""; I.paint(); }, pickf(k) { U().br.sel = k; I.paint(); },
    pickok() { const b = U().br; if (b.sel !== "ca") { I.miss([b.sel === "zip" ? "Not the zip file. Pick the unzipped call-assist folder in Documents." : b.sel ? "One level deeper. Pick the call-assist folder itself." : "Click the call-assist folder first."]); return I.paint(); } if (!b.doc) { I.miss(["Unzip the file and move the folder to Documents first."]); return I.paint(); } b.pick = false; b.ext = true; I.toast("Call Assist is installed."); I.fire("ext"); },
    puz() { const b = U().br; b.pop = b.pop === "puz" ? "" : "puz"; I.paint(); }, pin() { const b = U().br; b.pin = true; b.noCA = false; b.pop = ""; I.toast("Pinned. Its icon is next to your address bar."); I.fire("pin"); },
    caset() { const n = (($id("dkCaName") || {}).value || "").trim(); if (!n) { if (M()) I.miss(["Type your name first."]); return I.toast("Type your name first.", "err"); } U().caName = n; ls("s:settings", { agentName: n.split(" ")[0], ce3Url: "ce3" }); if (U().br) U().br.set = true; I.toast("Settings saved."); I.fire("caset"); if (!U().br) I.setTab("epic"); }
  });

  /* ---------- installing eApp: a Windows computer, or Windows inside Parallels on a Mac ---------- */
  const PAR_URL = "https://www.parallels.com/products/desktop/download/";
  Object.assign(ADDR, { eget: "eApp download", par: PAR_URL, mac: "Your Mac", win: "Windows" });
  PAGES.eget = { t: "eApp download", html: () => `<div class="pg"><h2>CE3_Setup.zip, practice copy</h2><div class="box"><p>The file is big, so Google Drive can't scan it for viruses and asks if you still want it.</p><button type="button" class="pb" data-d="eget">Download anyway</button></div></div>` };
  PAGES.par = { t: "Parallels Desktop", html: () => `<div class="pg"><h2>Parallels Desktop, practice copy</h2><p>eApp only runs on Windows. Parallels lets your Mac run Windows in its own window.</p><button type="button" class="pb" data-d="pget">Download</button></div>` };
  const os = (title, body, menu) => `<div class="os"><div class="os-w"><div class="os-t">${title}</div>${body}</div>${menu || ""}</div>`, ico = (i, n, o) => `<button type="button" class="os-i" ${o}><span aria-hidden="true">${i}</span>${n}</button>`;
  PAGES.mac = { t: "Your Mac", html: () => { const w = U().br.w; return w.s === "dmg" ? os("Downloads", `<div class="os-g">${ico("💿", "Install Parallels Desktop.dmg", `data-dbl="dmg"`)}</div>`) : w.s === "app" ? os("Parallels Desktop", `<div class="os-g">${ico("📦", "Install Parallels Desktop", `data-dbl="app"`)}</div>`) : w.s === "lic" ? os("Parallels Desktop", `<p><b>License agreement</b></p><p>Your real Mac will also ask for its own password. There's nothing to type here.</p><button type="button" class="pb" data-d="plic">Accept</button>`) : os("Parallels Desktop", `<p><b>Get Windows 11 from Microsoft</b></p><p>Parallels downloads Windows and sets it up for you.</p><button type="button" class="pb" data-d="pwin">Install Windows</button>`); } };
  PAGES.win = { t: "Windows", html: () => {
    const w = U().br.w;
    if (w.s === "wdesk") return os("Windows desktop", `<p>Windows is running on your Mac. Everything for eApp happens inside this window.</p><div class="os-g">${ico("🌐", "Microsoft Edge", `data-dbl="edge"`)}</div>`);
    if (w.s === "zip") return os("Downloads", `<div class="os-g">${ico("🗜️", "CE3_Setup.zip", `data-ctx="zip" data-dbl="zipx"`)}</div>`, w.menu ? `<div class="os-m" role="menu">${["Open", "Extract All...", "Delete"].map(x => `<button type="button" role="menuitem" data-d="wmenu:${x}">${x}</button>`).join("")}</div>` : "");
    if (w.s === "ext") return os("Extract Compressed (Zipped) Folders", `<p>Files will be extracted to this folder:</p><code>Downloads › CE3_Setup</code><button type="button" class="pb" data-d="wext">Extract</button>`);
    if (w.s === "exe") return os("Downloads › CE3_Setup", `<div class="os-g">${ico("⚙️", "CE3_Setup.exe", `data-dbl="exe"`)}</div>`);
    if (w.s === "uac") return os("User Account Control", `<p><b>Do you want to allow this app to make changes to your device?</b></p><p>CE3_Setup.exe</p><div style="display:flex;gap:10px"><button type="button" class="pb" data-d="wuac:y">Yes</button><button type="button" class="pb" style="background:#5b6472" data-d="wuac:n">No</button></div>`);
    if (w.s === "inst") return os("eApp setup, practice copy", `<p>The setup walks you through it. On your real computer, let it finish before you close anything.</p><button type="button" class="pb" data-d="winst">Install</button>`);
    return os("Windows desktop", `<p>eApp is installed.</p><div class="os-g">${ico("🟧", "eApp", `data-dbl="eapp"`)}</div>`);
  } };
  const step = (s, ev) => { U().br.w.s = s; U().br.w.menu = false; I.paint(); I.fire(ev || "w:" + s); };
  const DBL = { dmg: () => step("app"), app: () => step("lic"), edge: () => show("eget"), zipx: () => { I.miss(["Don't open it from inside the zip. Right-click the zip and choose Extract All."]); I.paint(); }, exe: () => step("uac"), eapp: () => I.fire("w:open") };
  let lastTap = [0, ""]; // double-clicks are counted here, so a repaint in between doesn't lose one
  I.el.addEventListener("click", e => { const t = e.target.closest("[data-dbl]"); if (!t || e.detail === 0) return; const k = t.dataset.dbl, n = Date.now(); if (lastTap[1] === k && n - lastTap[0] < 700) { lastTap = [0, ""]; return DBL[k](); } lastTap = [n, k]; I.el.querySelectorAll(".os-i").forEach(x => x.classList.toggle("sel", x === t)); });
  I.el.addEventListener("keydown", e => { const t = e.target.closest && e.target.closest("[data-dbl]"); if (t && e.key === "Enter") { e.preventDefault(); DBL[t.dataset.dbl](); } });
  I.el.addEventListener("contextmenu", e => { const t = e.target.closest("[data-ctx]"); if (!t) return; e.preventDefault(); U().br.w.menu = true; I.paint(); I.fire("w:menu"); });
  Object.assign(DK.ACT, {
    pget() { U().br.w = { s: "dmg" }; show("mac"); I.fire("pget"); }, plic() { step("windl"); }, pwin() { U().br.w.s = "wdesk"; show("win"); I.fire("pwin"); },
    eget() { U().br.w = { s: "zip" }; show("win"); I.fire("eget"); }, wext() { step("exe"); }, winst() { step("done"); },
    wmenu(x) { U().br.w.menu = false; if (x !== "Extract All...") { I.miss([x === "Delete" ? "You need that file. Choose Extract All." : "Don't open it from inside the zip. Choose Extract All."]); return I.paint(); } step("ext"); },
    wuac(a) { if (a === "n") { I.miss(["No cancels the install. When it says CE3_Setup.exe, press Yes."]); return I.paint(); } step("inst"); }
  });
  css.textContent += `
  .os { min-height: 520px; background: linear-gradient(160deg, #2b5aa8, #6fa3dd); padding: 44px 24px; position: relative; display: grid; align-content: start; justify-items: center; } .os-w { width: min(560px, 100%); background: #fff; border-radius: 10px; box-shadow: 0 12px 36px rgba(0,0,0,.35); padding: 0 20px 22px; display: grid; gap: 14px; justify-items: start; font-size: 15px; line-height: 1.5; } .os-t { justify-self: stretch; margin: 0 -20px; padding: 11px 20px; background: #eef2f7; border-radius: 10px 10px 0 0; font-weight: 700; } .os button.pb { border: 0; border-radius: 8px; background: #1F4FD8; color: #fff; padding: 10px 20px; font-weight: 700; } .os code { background: #eef2f8; padding: 5px 9px; border-radius: 5px; }
  .os-g { display: flex; gap: 16px; } .os-i { width: 136px; border: 1px solid transparent; background: none; border-radius: 8px; padding: 12px 8px; display: grid; gap: 6px; justify-items: center; overflow-wrap: anywhere; } .os-i span { font-size: 38px; line-height: 1.1; } .os-i:hover { background: #eef4ff; } .os-i.sel { background: #dbe7ff; border-color: #8fb0f3; } .os-m { position: absolute; top: 160px; left: 50%; margin-left: -150px; width: 210px; background: #fff; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,.4); padding: 6px; display: grid; } .os-m button { border: 0; background: none; text-align: left; padding: 9px 12px; border-radius: 5px; } .os-m button:hover { background: #e3ecff; }
  .pc-pick { display: flex; gap: 10px; flex-wrap: wrap; }`;

  /* ---------- the license screen, the first time Call Assist opens ---------- */
  function lock(msg) {
    BR.off(); const d = document.createElement("div"); d.id = "dkLock"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Activate Call Assist");
    d.innerHTML = `<h2>Activate Call Assist</h2><p>Enter your license key.</p>${msg ? `<p class="e" role="alert">${msg}</p>` : ""}<label for="dkKey" style="font-weight:700">License key</label><input id="dkKey" autocomplete="off" spellcheck="false" placeholder="CA-XXXX-XXXX-XXXX"><button type="button">Activate</button><p>${PRICE}</p>`;
    document.body.appendChild(d); document.body.classList.add("ca-open");
    const go = () => { const v = $id("dkKey").value; if (v.trim().toUpperCase() !== PKEY) { I.miss(["That key isn't right. Press Copy in the bar at the top, then paste it in."]); I.paint(); return lock("That license key isn't valid."); } U().br.key = true; BR.off(); I.fire("key"); I.openCA(false); };
    d.querySelector("button").onclick = go; $id("dkKey").onkeydown = e => { if (e.key === "Enter") go(); }; $id("dkKey").focus();
  }

  /* =========================================================  SETUP LESSONS  ========================================================= */
  const pull = [
    { p: "Open the Geopointe Map tab.", ok: () => U().page === "Geopointe Map", h: "[data-d='nav:Geopointe Map']" },
    { p: "Click the yellow folder to open Saved Layers.", ok: () => U().side === "folder" || U().maps.length, h: "[data-d='side:folder']" },
    { p: "Press Everywhere, so you get every lead in your state.", ok: () => U().scope === "Everywhere" || U().maps.length, h: "[data-d='scope:Everywhere']" },
    { p: "Click Call Clinic Leads.", ok: () => U().maps.some(m => m.name === "Call Clinic Leads"), h: "[data-d='layer:Call Clinic Leads']" }
  ];
  const onRec = () => U().tab.startsWith("lead:") && U().tab.slice(5);
  const doneBox = (r, log, good, bad, btns) => `<div class="dk-done"><div role="dialog" aria-label="Result"><h2>${r.pass ? "Passed" : "Not yet"}: ${r.score}</h2><p>${r.pass ? good : bad}</p>${log.length ? `<ul>${[...new Set(log)].slice(0, 5).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<div class="row">${btns}</div></div></div>`;
  const setupBtns = r => r.pass ? `<button type="button" data-d="mdone:lesson">Now set up your real one</button>` : `<button type="button" data-d="mdone:redo">Run it again</button><button type="button" class="s" data-d="mdone:lesson">Back to the lesson</button>`;
  const back = (a, r) => { if (a === "lesson") { view = { name: "module", id: r.id }; I.close(); return true; } return false; };
  MIS.q_epic = {
    begin() { const u = U(); u.br = { tabs: ["new"], star: true, noCA: true }; u.tab = "p:new"; },
    goals: () => [
      { p: "This is Chrome. Click the address bar, put in Epic's address, and press Enter.", x: () => cp(EPIC_URL), ev: "pg:login", h: "#dkUrl" },
      { p: "Save this page so you never have to look for it. Click the star in the address bar, name it Epic, and press Done.", ev: "bm", h: "[data-d=star]" },
      { p: "Now sign in.", ev: "signin", h: "[data-d=signin]" },
      { p: "Test your bookmark. Click Epic on the bookmarks bar.", ev: "bmgo", h: "[data-d=bmgo]" }
    ].concat(pull, [
      { p: "Your leads are under the map. Click any lead's name to open the record.", ok: onRec, h: ".ep-t .lk[data-d^='rec:']" },
      { p: "Open the Details tab.", ok: () => onRec() && (U().rec[onRec()] || {}).sub === "details", h: "[data-d$=':details']" },
      { p: "Scroll down and find Send Lead to eApp. You'll press it before every presentation. Press it now.", ok: () => onRec() && !!L(onRec()).sent, h: "[data-d^='send:']" },
      { p: "Go back to your leads: click the EPIC tab.", ok: () => U().tab === "epic", h: ".dk-tab[data-d='tab:epic']" }
    ]),
    done: (r, m) => doneBox(r, m.log, "You can open Epic, pull up your leads and find a lead's details. Next, do it on your own computer.", "You got through it. Run it once more with fewer wrong presses.", setupBtns(r)), after: back
  };
  MIS.q_cas = {
    begin() { const u = U(); u.br = { tabs: ["install"], noCA: true, bm: true, inn: true, epic: false }; u.tab = "p:install"; u.page = "Geopointe Map"; u.side = "folder"; u.scope = "Everywhere"; u.cam = { x: -88, y: 33, w: 30 }; u.big = true; u.maps = [{ name: "Call Clinic Leads", ids: DK.leads().filter(l => l.status === "New").map(l => l.id), scope: "Everywhere", page: 0, per: 25, q: "" }]; u.caName = null; },
    openCA() { const b = U().br; if (!b || b.key) return true; lock(); I.fire("lock"); return false; },
    goals: () => [
      { p: "This is the install page. Press Download.", ev: "dl", h: "[data-d=dl]" },
      { p: "Open the download: click call-assist0.zip at the top right.", ev: "pg:files", h: "[data-d=dlopen]" },
      { p: isMac() ? "Unzip it: click call-assist0.zip. On your Mac, you'll double-click it." : "Unzip it: click call-assist0.zip. On Windows, you'll right-click it and choose Extract All.", ok: () => U().br.zip, h: "[data-d=unzip]" },
      { p: "Move the folder to Documents and leave it there. If it gets deleted, Call Assist stops working.", ok: () => U().br.doc, h: "[data-d=todocs]" },
      { p: "Open Chrome's extensions page: put this in the address bar and press Enter.", x: () => cp("chrome://extensions"), ev: "pg:ext", h: "#dkUrl" },
      { p: "Turn on Developer mode, at the top right.", ok: () => U().br.dev, h: "[data-d=dev]" },
      { p: "Press Load unpacked, pick the call-assist folder in Documents, then press Select.", ok: () => U().br.ext, h: "[data-d=unpacked], [data-d='pickf:ca'], [data-d=pickok]" },
      { p: "Pin it so it's always one click away: press the puzzle piece, then Pin.", ok: () => U().br.pin, h: "[data-d=puz], [data-d=pin]" },
      { p: "Go to Epic: click your bookmark.", ev: "bmgo", h: "[data-d=bmgo]" },
      { p: "Open Call Assist: click its icon next to the address bar.", ev: "lock", h: ".dk-url [data-d=ca]" },
      { p: "Paste your license key on the right and press Activate.", x: () => cp(PKEY), ev: "key", h: "" },
      { p: "One last setting. Press the gear at the top of Call Assist.", ev: "pg:settings", h: "ca:[data-action=settings]" },
      { p: "Type your name and press Save settings. It shows up in every script.", ok: () => U().br.set, h: "[data-d=caset]" },
      { p: "Go back to the EPIC tab.", ok: () => U().tab === "epic", h: ".dk-tab[data-d='tab:epic']" },
      { p: "Click any lead's row, not the name. When the lead shows up in Call Assist, you're all set.", ok: () => CA.page && U().sel, h: ".ep-t tr.r" }
    ],
    done: (r, m) => doneBox(r, m.log, "Call Assist is installed, and it's reading your leads. Next, do it on your own computer.", "You got through it. Run it once more with fewer wrong presses.", setupBtns(r)), after: back
  };

  const WINSTEPS = [
    { p: "In Downloads, right-click CE3_Setup.zip.", ok: () => U().br.w.menu || U().br.w.s !== "zip", h: "[data-ctx=zip]" },
    { p: "Choose Extract All.", ok: () => U().br.w.s !== "zip", h: "[data-d='wmenu:Extract All...']" },
    { p: "Press Extract.", ok: () => !["zip", "ext"].includes(U().br.w.s), h: "[data-d=wext]" },
    { p: "Double-click CE3_Setup.exe.", ok: () => ["uac", "inst", "done"].includes(U().br.w.s), h: "[data-dbl=exe]" },
    { p: "Windows asks if you want to allow it. Press Yes.", ok: () => ["inst", "done"].includes(U().br.w.s), h: "[data-d='wuac:y']" },
    { p: "Go through the setup.", ok: () => U().br.w.s === "done", h: "[data-d=winst]" },
    { p: "Double-click eApp to make sure it opens.", ev: "w:open", h: "[data-dbl=eapp]" }
  ];
  MIS.q_eins = {
    begin(m, part) { const u = U(); u.br = { tabs: [part === "mac" ? "new" : "eget"], noCA: true, bm: true, inn: true, epic: false, w: null }; u.tab = part === "mac" ? "p:new" : "p:eget"; },
    goals: part => (part === "mac" ? [
      { p: "eApp only runs on Windows, so your Mac needs Parallels first. Put this in the address bar and press Enter.", x: () => cp(PAR_URL), ev: "pg:par", h: "#dkUrl" },
      { p: "Press Download.", ev: "pget", h: "[data-d=pget]" },
      { p: "Double-click the file you downloaded.", ok: () => U().br.w && U().br.w.s !== "dmg", h: "[data-dbl=dmg]" },
      { p: "Double-click Install Parallels Desktop.", ok: () => U().br.w.s !== "app", h: "[data-dbl=app]" },
      { p: "Press Accept.", ok: () => U().br.w.s !== "lic", h: "[data-d=plic]" },
      { p: "Press Install Windows. On your real Mac this can take a while. Let it finish.", ev: "pwin", h: "[data-d=pwin]" },
      { p: "Windows is open on your Mac. Download eApp in here, not on the Mac side. Double-click Microsoft Edge.", ev: "pg:eget", h: "[data-dbl=edge]" }
    ] : []).concat([{ p: "Press Download anyway.", ev: "eget", h: "[data-d=eget]" }], WINSTEPS),
    done: (r, m) => doneBox(r, m.log, "eApp is installed and it opens. Next, do it on your own computer.", "You got through it. Run it once more with fewer wrong presses.", setupBtns(r)),
    after(a, r) { if (a === "redo") { DK.open("q_eins", r.part); return true; } return back(a, r); }
  };

  /* =========================================================  LIVE CALLS  ========================================================= */
  const LT = { brooks: "ADP Referral", johnson: "Pre-Submit", whitaker: "Globe Lapsed", delgado: "Policy Owner", boone: "Pre-Submit" };
  const WHO = { brooks: "Danielle", johnson: "Tasha", whitaker: "Earl", delgado: "Ray", boone: "Travis" };
  const LIVE = {
    q_d_adp: { stage: "call", fams: ["brooks"], t: "Live Call: ADP Referral", after: "c06" }, q_d_pre: { stage: "call", fams: ["johnson"], t: "Live Call: Pre-Submit", after: "c03" },
    q_d_globe: { stage: "call", fams: ["whitaker"], t: "Live Call: Globe Lapsed", after: "c04" }, q_d_policy: { stage: "call", fams: ["delgado"], t: "Live Call: Policy Owner", after: "c05" },
    q_appt: { stage: "appt", fams: ["johnson", "boone"], t: "Live Calls: Set the Appointment", after: "c07" }, q_now: { stage: "now", fams: ["brooks", "whitaker"], t: "Live Calls: Start the Presentation Now", after: "q_appt" }
  };
  const PASS = 70;
  const age = f => { const k = (EAPP_KEY[f.id] || { people: [] }).people[0] || {}; return k; };
  const RULE = {
    call: f => `- THIS IS ONE OF THE AGENT'S FIRST CALLS EVER. Be a believable but easygoing person. Raise only the one objection above, once. If they answer it reasonably, go along with the script. If they get stuck, give them a second and stay friendly. End by booking a specific time or agreeing to start now, whichever fits your situation, once they ask.`,
    appt: f => `- THIS PRACTICE IS ABOUT BOOKING. You can't go through it right now no matter what they offer, so never set decision=now. Agree to a time only after they offer specific times. If they book without asking for your email or whether you'll really be available, mention at the end that your evenings get busy.`,
    now: f => { const k = age(f); return `- THIS PRACTICE IS ABOUT STARTING RIGHT NOW. You're home and free. Once the agent handles your objections and asks to start now, agree and set decision=now. Keep decision=now for the rest of the call.
- After you agree, STAY ON THE LINE. The agent needs a minute or two to pull you up on their computer. Wait like a normal person: short, friendly answers, and no new objections. Say nothing if they're just reading something to themselves.
- They'll verify your information. Answer only what they ask: your full name is ${k.first} ${k.last}, your date of birth is ${k.dob}. If they read you the company introduction, just listen and respond briefly.`; }
  };
  const oFP = familyPrompt;
  familyPrompt = function (kind) { const t = oFP(kind); return rp && rp.mis ? t.replace(/(- OUTCOME RULES:[^\n]*\n)/, (m, a) => a + RULE[rp.mis.stage](rp.fam) + "\n") : t; };
  const oDG = dialGradePrompt;
  dialGradePrompt = function () {
    const t = oDG(); if (!rp || !rp.mis) return t;
    const n = { call: "This is one of the agent's first live calls. They read from a script on screen, which is expected. Only one objection was raised, so score Phone rebuttals on that one.", appt: "The goal was to book a specific day and time. Starting now wasn't possible, so don't mark them down for booking.", now: "The goal was to start the presentation on this call. After the lead agreed, the agent kept them on the line, verified their information and began the company introduction. Score the close on getting them to start now and keeping them engaged. Don't expect booking steps, and don't grade the company introduction." }[rp.mis.stage];
    return t.replace("\nTRANSCRIPT:\n", `\nABOUT THIS PRACTICE: ${n}\n\nTRANSCRIPT:\n`);
  };

  Object.entries(LIVE).forEach(([id, c]) => {
    MIS[id] = {
      begin(m, fam) { const D = I.D(); delete D.ch[fam]; I.keep(); m.live = fam; m.stage = c.stage; m.missed = 0; },
      goals(fam) {
        const n = L(fam).name, f1 = WHO[fam], now = c.stage === "now", live = () => I.P() && I.P().live && rp && !rp.ended;
        return pull.concat([
          { p: "Open Call Assist.", ok: () => CA.page === "panel", h: ".dk-url [data-d=ca]" },
          { p: `Find ${n} in the list and click the row. This is ${/^[AEIOU]/.test(LT[fam]) ? "an" : "a"} ${LT[fam]} lead.`, ok: () => U().sel === fam, h: `tr[data-d='row:${fam}']` },
          { p: "In Call Assist, check that it picked the right script. Then press Start call & load script.", ca: d => d.act === "start", h: "ca:[data-action=start]" },
          { p: `Dial: click ${n.split(" ")[0]}'s phone number.`, ev: "live", h: `tr[data-d='row:${fam}'] .ep-ph` }
        ], now ? [
          { p: `You're live. Read what Call Assist shows, tap ${f1}'s answers, and get ${f1} to start right now.`, ok: () => rp && rp.decision === "now", h: "ca:.choices" },
          { p: `${f1} said yes. Stay on the phone. Open ${n.split(" ")[0]}'s record, go to Details, and press Send Lead to eApp.`, ok: () => !!L(fam).sent, h: `[data-d='send:${fam}'], [data-d='sub:${fam}:details'], [data-d='rec:${fam}'].lk` },
          { p: `Keep talking while you open eApp (top right). Individual eApp, Start Presentation, click ${n.split(" ")[0]}, then Start Presentation With Lead.`, ok: () => U().e.lead === fam, h: "[data-d=with], [data-d='mi:Start Presentation'], [data-d='menu:Individual eApp'], .dk-bm [data-d='tab:eapp']" },
          { p: `Confirm ${f1}'s info out loud and fill in what's missing. Then press Continue.`, ok: () => ["company", "mtb"].includes(U().e.scr), h: "[data-d=next]" },
          { p: "Press Next in Call Assist until you see the Company Introduction. Read it to your client, then press Next in eApp.", ok: () => U().e.scr === "mtb", h: "[data-d=next]" },
          { p: "That's a presentation started. Hang up to get your score.", ok: () => !live() && I.P() && I.P().st !== "ring", h: "#dkPhone [data-d=hang]" }
        ] : [
          { p: c.stage === "appt" ? `You're live. Handle what ${f1} says, then set a day and time. Hang up when it's booked.` : `You're live. Read what Call Assist shows and tap ${f1}'s answers. Open Rebuttals if ${f1} pushes back. Hang up when you're done.`, ev: "wrap", ok: () => rp && rp.ended, h: "ca:.choices" },
          { p: "Log the call in Call Assist: pick how it ended, then press Save & log call.", ev: "logged", h: "ca:[data-action=save]" }
        ], [{ p: "Nice work. Scoring your call, about 20 seconds.", ev: "never", h: "" }]);
      },
      score(m) {
        const a = view.attempt || {}, e = U().e, set = L(m.part).status, why = [];
        const started = e.lead === m.part && !["home", "leads", "entry"].includes(e.scr);
        if ((a.total || 0) < PASS) why.push(`You need ${PASS} or better.`);
        if ((a.critical || []).length) why.push(a.critical[0]);
        if (c.stage === "appt" && a.decision !== "booked") why.push("This one needs a booked day and time.");
        if (c.stage === "appt" && a.decision === "booked" && set !== "Appointment Booked") why.push("You booked it, but didn't log it as Appointment Set.");
        if (c.stage === "now" && a.decision !== "now") why.push("This one needs them to start right now.");
        if (c.stage === "now" && a.decision === "now" && !started) why.push("They said yes, but you didn't get them into eApp before you hung up.");
        if (c.stage === "call" && a.decision === "hung_up") why.push("They hung up on you.");
        const pass = !why.length; a.pass = pass; save();
        return { score: a.total || 0, pass, why, moments: (a.moments || []).slice(0, 2), ok: c.fams };
      },
      done(r) {
        const next = c.fams.find(f => !((store.zoomSim[id] || {}).ok || {})[f]), n = MODULES[MODULES.findIndex(m => m.id === id) + 1];
        return `<div class="dk-done"><div role="dialog" aria-label="Your score"><h2>${r.pass ? "Passed" : "Not yet"}: ${r.score}</h2>${r.x.why.length ? `<ul>${r.x.why.map(w => `<li>${esc(w)}</li>`).join("")}</ul>` : `<p>You ran the whole thing yourself, from the lead list to ${c.stage === "now" ? "the first slide" : "the logged call"}.</p>`}${r.x.moments.map(m => `<p><b>Next time, say:</b> ${esc(m.better)}</p>`).join("")}<div class="row">${!r.pass ? `<button type="button" data-d="mdone:call-${r.part}">Call ${WHO[r.part]} again</button>` : next ? `<button type="button" data-d="mdone:call-${next}">Next: call ${WHO[next]}</button>` : n ? `<button type="button" data-d="mdone:next">Next: ${esc(n.title)}</button>` : ""}<button type="button" class="s" data-d="mdone:feedback">See all my feedback</button><button type="button" class="s" data-d="mdone:lesson">Back to the lesson</button></div></div></div>`;
      },
      after(a, r) {
        const n = MODULES[MODULES.findIndex(m => m.id === id) + 1];
        if (/^call-/.test(a)) { DK.open(id, a.slice(5)); return true; }
        if (a === "feedback") { I.close(); return true; }
        view = a === "next" && n ? { name: "module", id: n.id } : { name: "module", id }; I.close(); return true;
      }
    };
  });

  /* =========================================================  LESSON PAGES  ========================================================= */
  const STEPS_LI = { list: ["Pull up your leads in Epic.", "Open Call Assist and click the lead.", "Press <b>Start call & load script</b>, then dial.", "Read what it shows you. Tap the client's answer to get your next line.", "If they push back, open <b>Rebuttals</b>."] };
  const call = (id, sum, tip) => ({ title: LIVE[id].t, minutes: 10, summary: sum, quiz: [], blocks: [{ h: "You'll do the whole thing" }, STEPS_LI, { h: "When it's over" }, { p: "Hang up, pick how the call ended, and press <b>Save & log call</b>. Then you get your score." }, { tip }] });
  const TXT = {
    q_epic: { title: "Set Up Epic", minutes: 8, quiz: [], summary: "Epic is where your leads live. Practice opening it, saving it and pulling up your leads. Then do the same on your own computer.", blocks: [{ h: "What you'll do" }, { list: ["Open Epic in Chrome and save it to your bookmarks as <b>Epic</b>.", "Sign in.", "Pull up your leads on the Geopointe Map.", "Open a lead and find <b>Send Lead to eApp</b>."] }] },
    q_cas: { title: "Set Up Call Assist", minutes: 10, quiz: [], summary: "Call Assist sits beside Epic and shows you what to say. Practice installing it here, then install it on your own computer.", blocks: [{ h: "What you'll do" }, { list: ["Download Call Assist and unzip it.", "Add it to Chrome and pin it.", "Put in your license key and your name.", "Click a lead and watch it load."] }, { tip: PRICE }] },
    q_eins: { title: "Install eApp", minutes: 10, quiz: [], summary: "eApp is what you present with and write the application in. It runs on Windows. On a Mac, you install Parallels first.", blocks: [{ h: "What you'll do" }, { list: ["Pick the computer you have.", "Practice the install step by step.", "Install the real one on your computer."] }] },
    q_d_adp: call("q_d_adp", "Danielle is an ADP Referral. Her coworker Keisha gifted her a no-cost policy and she never claimed it. Call her.", "Danielle will push back once. Her answer is in Rebuttals."),
    q_d_pre: call("q_d_pre", "Tasha started an application online and didn't finish. Call her.", "Free benefits first. Quotes come after."),
    q_d_globe: call("q_d_globe", "Earl used to have a Globe Life policy and let it go. Call him.", "He may think you're a bill collector. Tell him right away that you're not."),
    q_d_policy: call("q_d_policy", "The Delgados already have a policy and haven't had a review in two years. Ray answers. Call him.", "He already knows the company. Keep it short and confident."),
    q_appt: { title: LIVE.q_appt.t, minutes: 20, quiz: [], summary: "Two clients who can't do it right now. Book both of them for a real day and time, then log it.", blocks: [{ h: "Lock in the time" }, { list: ["Give two times to pick from.", "If they're married, make sure the spouse will be home.", "Get their email, and have them spell it.", "Ask: “Are you sure this will be a good time?”", "Say the day and time back to them."] }, { h: "Log it" }, { p: "Pick <b>Appointment Set</b> in Call Assist and put in the time. The lead changes to Appointment Booked in Epic." }] },
    q_now: { title: LIVE.q_now.t, minutes: 25, quiz: [], summary: "Two clients who are home and ready. Get a yes, keep them on the phone, and get them into eApp.", blocks: [{ h: "Keep them on the line" }, { say: "Perfect. Give me one second for my computer to catch up." }, { list: ["Open the lead in Epic, go to <b>Details</b>, and press <b>Send Lead to eApp</b>.", "In eApp, pick the lead and press <b>Start Presentation With Lead</b>.", "Confirm their information out loud while you fill it in.", "Read the Company Introduction."] }, { warn: "Keep talking while you click. Silence is when people hang up." }] }
  };
  Object.keys(TXT).forEach(id => { TXT[id].id = id; ZOOM_LESSON[id] = ["live"]; });
  const idx = id => MODULES.findIndex(m => m.id === id), put = (id, i) => MODULES.splice(i, 0, Object.assign({ section: (MODULES[Math.min(i, MODULES.length - 1)] || {}).section || "" }, TXT[id]));
  if (idx("q_ca") >= 0) { const s = MODULES[idx("q_ca")].section; put("q_epic", idx("q_ca")); put("q_cas", idx("q_ca")); put("q_eins", idx("q_ca")); ["q_epic", "q_cas", "q_eins"].forEach(i => { MODULES[idx(i)].section = s; }); }
  Object.keys(LIVE).forEach(id => { const a = idx(LIVE[id].after); if (a >= 0) { put(id, a + 1); MODULES[a + 1].section = MODULES[a].section; } });
  // Quick Start order: set up, call every lead type, book, start now, then the presentation.
  if (QS) {
    const PLAN = [["Day 1 · Set Up", "q_epic q_cas q_eins q_ca"], ["Day 2 · Call Every Lead Type", "c02 c06 q_d_adp c03 q_d_pre c04 q_d_globe c05 q_d_policy"], ["Day 3 · Book It or Start Now", "c07 q_appt q_now"], ["Day 4 · Open the Presentation", "s02z q_join s02 s02t s04 q_form s05 q_eapp"]];
    const take = []; PLAN.forEach(([sec, ids]) => ids.split(" ").forEach(id => { const i = idx(id); if (i < 0) return; const m = MODULES.splice(i, 1)[0]; m.section = sec; take.push(m); }));
    MODULES.unshift(...take);
    MODULES.forEach(m => { if (/^Day 4 · The Presentation/.test(m.section)) m.section = "Day 5 · The Presentation and Close"; if (/^Day 5 · The Close/.test(m.section)) m.section = "Day 5 · The Presentation and Close"; });
  }

  /* ---------- the checklist for their real computer ---------- */
  const WIN_REAL = ["In Downloads, right-click <b>CE3_Setup.zip</b>, choose <b>Extract All</b>, then press <b>Extract</b>.", "Open the new <b>CE3_Setup</b> folder and double-click <b>CE3_Setup.exe</b>.", "If Windows asks to let it make changes, check that it says CE3_Setup, then press <b>Yes</b>.", "Follow the setup to the end, then open eApp and sign in. It may be called CE3 on your computer."];
  const STUCK = "See “Windows protected your PC,” or stuck on a step? Stop and send your manager a screenshot.";
  const REAL_E = {
    win: ["Now install your real eApp on Windows", "The download is almost 900 MB, so use good internet and have at least 5 GB free.", [`Download eApp: <span data-eapplink="open">getting your link…</span> If Google says it can't scan the file, press <b>Download anyway</b>.`].concat(WIN_REAL), STUCK],
    mac: ["Now install your real eApp on your Mac", "First Parallels, then Windows, then eApp. Set aside about an hour.", [
      `<a href="${PAR_URL}" target="_blank" rel="noopener">Download Parallels Desktop</a> on your Mac.`, "Open the file, double-click <b>Install Parallels Desktop</b>, and press Accept. Type your Mac password if it asks.", "When it offers Windows 11, press <b>Install Windows</b> and let it finish.", "Make a Parallels account when it asks. You get a 14-day free trial. After that you have to buy it, so ask your manager which one to get.",
      `Copy the eApp link: <span data-eapplink="copy">getting your link…</span>`, "In the <b>Windows window</b>, open Microsoft Edge, paste the link in the address bar, and press Enter. If Google says it can't scan the file, press <b>Download anyway</b>."].concat(WIN_REAL), "Epic and Call Assist stay in Chrome on your Mac. Only eApp goes in the Windows window. " + STUCK] };
  const REAL = {
    q_eins: null,
    q_epic: ["Now set up your real Epic", "Do this in Chrome, on the computer you'll call from.", [
      `<a href="${EPIC_URL}" target="_blank" rel="noopener">Open the real Epic sign-in page</a>.`, "Click the star in the address bar, name it <b>Epic</b>, pick <b>Bookmarks bar</b>, and press Done.", `If you don't see your bookmarks, press ${isMac() ? "⌘ + Shift + B" : "Ctrl + Shift + B"}.`, "Sign in with your Globe Life login.", "Pull up your leads: Geopointe Map, yellow folder, Everywhere, Call Clinic Leads."], "No Globe Life login yet? Save the bookmark now, finish the rest when your login comes, and keep going with the course."],
    q_cas: ["Now install your real Call Assist", `Get your license key from your manager first. ${PRICE}`, [
      `<a href="${INSTALL_URL}" target="_blank" rel="noopener">Open the Call Assist install page</a> and download it.`, "Unzip it and move the <b>call-assist</b> folder to Documents.", "Go to <code>chrome://extensions</code>, turn on <b>Developer mode</b>, press <b>Load unpacked</b>, and pick the folder.", "Pin it from the puzzle piece.", "Reload Epic, open Call Assist, and activate your key.", "Press the gear, type your name, and press Save settings."], "Waiting on your key? Keep going with the course. Everything here works without it."]
  };
  const pick = () => `<div class="card real-set"><h2>Which computer do you have?</h2><div class="pc-pick">${[["win", "Windows PC"], ["mac", "Mac"]].map(([k, n]) => `<button type="button" class="btn ${pc() === k ? "" : "secondary"}" data-pc="${k}" aria-pressed="${pc() === k}">${pc() === k ? "✓ " : ""}${n}</button>`).join("")}</div>${pc() ? "" : `<p class="small">If it has an Apple logo, it's a Mac. An HP, Dell or Lenovo is most likely Windows. A Chromebook won't run eApp.</p>`}</div>`;
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-pc], [data-eappcopy]"); if (!t) return;
    if (t.dataset.pc) { store.computer = t.dataset.pc; save(); return render(); }
    e.preventDefault(); copy(EURL); t.textContent = "Copied";
  });
  // The installer's link is only handed to invited agents and managers.
  let EURL = null;
  async function eappLink() {
    if (EURL == null) { try { const w = creditWho(), r = await fetch("/api/setup-links?" + new URLSearchParams({ invite: w.invite || "", device: w.device || "", key: w.deviceKey || "" }), { headers: creditAuth() }); EURL = r.ok ? (await r.json()).eapp || "" : ""; } catch (e) { EURL = null; } }
    document.querySelectorAll("[data-eapplink]").forEach(x => { x.innerHTML = !EURL ? "ask your manager for the CE3_Setup.zip link." : x.dataset.eapplink === "copy" ? `<button type="button" class="btn secondary" data-eappcopy="1">Copy link</button>` : `<a href="${esc(EURL)}" target="_blank" rel="noopener">CE3_Setup.zip</a>.`; });
  }
  const realHTML = id => {
    const e = id === "q_eins"; if (e && !pc()) return ""; const [t, s, a, f] = e ? REAL_E[pc()] : REAL[id]; if (e) { setTimeout(eappLink, 0); id += "_" + pc(); } const d = (store.realSetup || {})[id] || {}; return `<div class="card real-set"><h2>${t}</h2><p>${s}</p>${a.map((x, i) => `<label><input type="checkbox" data-real="${id}:${i}" ${d[i] ? "checked" : ""}><span>${x}</span></label>`).join("")}<p class="small">${f}</p></div>`; };
  document.addEventListener("change", e => { const t = e.target, r = t && t.dataset && t.dataset.real; if (!r) return; const [id, i] = r.split(":"); store.realSetup = store.realSetup || {}; const o = store.realSetup[id] = store.realSetup[id] || {}; o[i] = t.checked; save(); });

  const oMV = moduleView;
  moduleView = function (id) {
    let h = oMV(id); if (!TXT[id]) return h;
    const live = !!LIVE[id];
    if (!live) h = h.replace("<h2>Practice it out loud</h2>", "<h2>Practice it first</h2>");
    h = h.replace(/Zoom practice(?=\s*(<span|<\/h3>))/g, live ? "Live calls from Epic" : "Setup practice").replace(/Run a practice (Zoom )?meeting:.*?<\/p>/, (live ? "Epic, Call Assist, and a client who answers back." : "On a practice computer. Nothing on yours changes.") + "</p>").replace(/Start Zoom practice/g, "Start");
    if (!(id in REAL)) return h;
    if (id !== "q_cas") h = h.replace(/<div class="card">/, pick() + `<div class="card">`);
    return h.replace(/<\/div>\s*$/, realHTML(id) + "</div>");
  };
  const small = () => K.room() ? "" : `<div class="warn"><b>Make this window wider</b>Epic and Call Assist sit side by side, so they need more room. On a phone or tablet, open your SaleLabs link on a computer.</div>`;
  const oZ = zoomSimView, oB = bindZoomSim;
  zoomSimView = function (id) {
    if (!TXT[id]) return oZ(id);
    const m = MODULES.find(x => x.id === id), b = (store.zoomSim || {})[id], n = MODULES[MODULES.indexOf(m) + 1], c = LIVE[id], dis = K.room() ? "" : "disabled";
    const tail = `<div class="row"><button class="btn secondary" data-go="module" data-id="${id}" type="button">Back to the lesson</button>${b && b.pass && n ? `<button class="btn secondary" data-go="module" data-id="${n.id}" type="button">Next: ${esc(n.title)}</button>` : ""}</div>`;
    const head = `<div class="page"><div class="eyebrow">Practice computer</div><h1>${esc(m.title)}</h1><p class="lead">${m.summary}</p>${small()}`;
    if (!c) return head + (id === "q_eins" ? pick() : "") + `<div class="card"><p>The bar at the top tells you what to do next. Press <b>Show me</b> if you get stuck. Pass with 80 or better.${b ? ` Your best: ${b.best}.` : ""}</p><div class="row"><button class="btn" data-mis="${id}" ${id === "q_eins" ? `data-part="${pc()}"` : ""} type="button" ${id === "q_eins" && !pc() ? "disabled" : dis}>Start</button></div>${tail}</div></div>`;
    return head + `<div class="card"><p>Use a headset if you have one, and talk like it's a real call. If your mic isn't working, you can type instead. Pass with ${PASS} or better${c.fams.length > 1 ? ` on both calls` : ""}.</p>${c.fams.map(f => `<div class="mi-fam"><div><b>${esc(L(f).name)}</b><br><span class="small">${LT[f]} lead</span></div><div class="row">${b && b.ok && b.ok[f] ? `<span class="pill pass">Passed</span>` : ""}<button class="btn" data-mis="${id}" data-part="${f}" type="button" ${dis}>Call ${WHO[f]}</button></div></div>`).join("")}${tail}</div></div>`;
  };
  bindZoomSim = function () { if (!TXT[view.id]) return oB(); document.querySelectorAll("[data-mis]").forEach(b => b.onclick = () => DK.open(b.dataset.mis, b.dataset.part)); };

  const oHome = homeView;
  homeView = function () { return oHome().replace(/Zoom practice: (Set Up|Install|Live Call)/g, "Practice: $1"); };
  const W = [["Zoom basics, the ADP phone call and its rebuttals, then the full presentation on Zoom or by phone.", "set up Epic and Call Assist, call every lead type, book appointments, then run the full presentation on Zoom or by phone."]];
  const oRen = render;
  render = function () { const r = oRen.apply(this, arguments); document.querySelectorAll(".page p.lead").forEach(p => W.forEach(([a, b]) => { if (p.textContent.includes(a)) p.textContent = p.textContent.replace(a, b); })); return r; };
  window.__MIS = { LIVE, TXT, REAL };
  render();
})();
