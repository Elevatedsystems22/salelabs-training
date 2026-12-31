/* =========================================================
   SET UP, THEN DO IT
   1. "Go live setup" (last in the menu; not needed for training): picture instructions for Epic, Call Assist and eApp (Windows or Mac). Not a lesson, never scored.
   2. Live calls from EPIC with Call Assist and an AI client: every lead type first, then booking appointments, then starting a
      presentation on the spot. Every call runs the whole routine: pull up leads, open Call Assist, pick the lead, dial, talk, log.
   3. The course order that goes with them.
   Loaded after js/desktop.js.
   ========================================================= */
(() => {
  const DK = window.__DESK, I = DK.int, { MIS, PAGES, BR } = I, K = window.__CA, { CA, win, ls } = K, $id = i => document.getElementById(i);
  const EPIC_URL = "https://sso.globelifeinc.com/SecureAuth89/", CHROME_URL = "https://www.google.com/chrome/", CA_ZIP = ASSET_BASE + "downloads/call-assist.zip";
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

  const copy = t => { try { navigator.clipboard.writeText(t).catch(() => {}); } catch (e) {} };
  // The gear in Call Assist opens its settings as a tab on the practice computer.
  PAGES.settings = { t: "Call Assist settings", html: () => { const n = U().caName == null ? ((ls("s:settings") || {}).agentName || store.name || "") : U().caName; return `<div class="pg"><h2>Call Assist settings</h2><label>Your name (fills in your name in the scripts)<input type="text" id="dkCaName" value="${esc(n)}" placeholder="First name"></label><label>CE3 link<input type="text" value="" placeholder="Leave this blank" disabled></label><button type="button" class="pb" data-d="caset">Save settings</button></div>`; } };
  Object.assign(DK.ACT, {
    caset() { const n = (($id("dkCaName") || {}).value || "").trim(); if (!n) { if (M()) I.miss(["Type your name first."]); return I.toast("Type your name first.", "err"); } U().caName = n; ls("s:settings", { agentName: n.split(" ")[0], ce3Url: "ce3" }); I.toast("Settings saved."); I.fire("caset"); I.setTab("epic"); }
  });

  /* =========================================================
     SET UP YOUR COMPUTER: picture instructions, not a lesson. Nothing here is scored or counted.
     The pictures are drawn, so no one's real leads, logins or accounts are ever shown.
     ========================================================= */
  const PAR_URL = "https://www.parallels.com/products/desktop/download/";
  css.textContent += `
  .gd-page { display: grid; gap: 16px; } .gd-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; } .gd-top h1 { margin: 0; } .gd-chg { border: 0; background: none; color: #0B4DB5; font: inherit; font-weight: 700; text-decoration: underline; cursor: pointer; padding: 6px; }
  .gd-tabs { display: flex; gap: 8px; flex-wrap: wrap; } .gd-tabs button { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; padding: 8px 14px; border: 1px solid #c3ccd9; border-radius: 10px; background: #fff; font: inherit; font-weight: 600; color: #24324a; cursor: pointer; } .gd-tabs i { font-style: normal; width: 24px; height: 24px; border-radius: 50%; background: #e3e9f2; display: grid; place-items: center; font-size: 13px; } .gd-tabs [aria-selected=true] { background: #0B4DB5; border-color: #0B4DB5; color: #fff; } .gd-tabs [aria-selected=true] i { background: #fff; color: #0B4DB5; }
  .gd-card { display: grid; gap: 16px; } .gd-card h2, .gd-card p { margin: 0; } .gd-where { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; color: #0B4DB5; } .gd-dots { display: flex; gap: 2px; } .gd-dots button { width: 22px; height: 24px; border: 0; background: none; padding: 0; display: grid; place-items: center; cursor: pointer; } .gd-dots button::before { content: ""; width: 11px; height: 11px; border-radius: 50%; background: #cfd8e5; } .gd-dots .ok::before { background: #1d7a3a; } .gd-dots .on::before { background: #0B4DB5; outline: 2px solid #0B4DB5; outline-offset: 2px; }
  .gd-txt { font-size: 20px; line-height: 1.45; } .gd-why { color: #4a5870; } .gd-card .gp { max-width: 680px; } .gd-txt .gd-dl { display: flex; width: fit-content; margin: 12px 0 4px; text-decoration: none; font-size: 16px; } .gd-nav { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 4px; }
  .gd-first { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; } .gd-first button { display: grid; gap: 5px; text-align: left; padding: 20px; border: 2px solid #c3ccd9; border-radius: 12px; background: #fff; font: inherit; color: #24324a; cursor: pointer; } .gd-first button:hover { border-color: #0B4DB5; background: #f3f7ff; } .gd-first b { font-size: 21px; } .gd-first small { color: #4a5870; }
  .gp { width: 100%; max-width: 600px; border: 1px solid #c3ccd9; border-radius: 10px; overflow: hidden; background: #fff; color: #222; font: 13px/1.4 Arial, Helvetica, sans-serif; position: relative; box-shadow: 0 2px 10px rgba(15,30,60,.10); } .gp * { box-sizing: border-box; } .gp .ab { display: flex; align-items: center; gap: 9px; background: #dfe8fb; padding: 9px 12px; } .gp .ab .u { flex: 1; min-width: 0; background: #fff; border-radius: 99px; padding: 7px 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .gp .bk { display: flex; gap: 14px; align-items: center; background: #dfe8fb; padding: 0 14px 8px; } .gp .sq { width: 13px; height: 13px; border-radius: 4px; background: #1b4b74; display: inline-block; vertical-align: -2px; margin-right: 6px; }
  .gp .bd { padding: 18px; display: grid; gap: 12px; justify-items: start; } .gp .bt { display: inline-block; background: #1F4FD8; color: #fff; border-radius: 7px; padding: 8px 16px; font-weight: 700; } .gp .bt.g { background: #e8ebf0; color: #222; } .gp .in { border: 1px solid #9aa5b5; border-radius: 6px; padding: 7px 10px; min-width: 190px; display: inline-block; background: #fff; } .gp .pp { width: 270px; justify-self: end; border: 1px solid #ccd4df; border-radius: 10px; box-shadow: 0 5px 18px rgba(0,0,0,.2); padding: 13px; display: grid; gap: 9px; background: #fff; } .gp .ln { display: flex; justify-content: space-between; align-items: center; gap: 12px; } .gp .gr { color: #5b6472; }
  .gp .ring { outline: 3px solid #E8590C; outline-offset: 3px; border-radius: 7px; } .gp .tg { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: #E8590C; color: #fff; font-size: 12px; font-weight: 700; margin-right: 6px; flex: none; }
  .gp .dk { background: linear-gradient(160deg, #2b5aa8, #6fa3dd); padding: 24px 18px; display: grid; justify-items: center; } .gp .wn { width: min(430px, 100%); background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,.3); } .gp .wn > b { display: block; background: #eef2f7; padding: 9px 14px; } .gp .wn > div { padding: 16px; display: flex; gap: 20px; align-items: flex-start; flex-wrap: wrap; } .gp .ic { display: grid; justify-items: center; gap: 4px; width: 118px; text-align: center; overflow-wrap: anywhere; padding: 5px; } .gp .ic span { font-size: 34px; line-height: 1.1; } .gp .mn { border: 1px solid #d3dae4; border-radius: 7px; box-shadow: 0 4px 14px rgba(0,0,0,.2); display: grid; min-width: 150px; padding: 5px; } .gp .mn span { padding: 6px 10px; } .gp .sw { width: 38px; height: 20px; border-radius: 99px; background: #1a73e8; display: inline-block; position: relative; } .gp .sw::after { content: ""; position: absolute; right: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; }
  .gp .ep1 { display: flex; flex-wrap: wrap; gap: 4px; background: #e4e7ea; padding: 8px 10px; border-bottom: 3px solid #1b4b74; font-weight: 700; font-size: 12px; } .gp .ep1 span { padding: 6px 8px; } .gp .ep2 { background: #79d2dc; padding: 12px; } .gp .ep2 > div { width: 280px; max-width: 100%; background: #fff; padding: 10px; display: grid; gap: 10px; } .gp .sg { display: flex; gap: 2px; font-size: 11.5px; } .gp .sg span { background: #e5e5e5; padding: 7px 8px; }`;

  const ring = (h, n) => `<span class="ring" style="display:inline-flex;align-items:center;padding:1px 3px">${n ? `<i class="tg" style="font-style:normal">${n}</i>` : ""}${h}</span>`;
  const gp = (alt, h) => `<div class="gp" role="img" aria-label="${alt}">${h}</div>`;
  const CAI = `<img src="${ASSET_BASE}call-assist/icons/icon48.png" width="22" height="22" alt="" style="display:block">`;
  const ab = (u, right = "") => `<div class="ab"><span class="u">${u}</span>${right}</div>`, bk = r => `<div class="bk"><span ${r ? `class="ring" style="padding:2px 6px"` : ""}><i class="sq"></i>Epic</span></div>`;
  const fic = (i, n, r) => `<div class="ic ${r ? "ring" : ""}"><span>${i}</span>${n}</div>`, wn = (t, h) => `<div class="dk"><div class="wn"><b>${t}</b><div>${h}</div></div></div>`;
  const extract = zip => gp(`Right-click ${zip} and choose Extract All`, wn("Downloads", fic("🗜️", zip) + `<div class="mn"><span>Open</span><span class="ring">Extract All...</span><span>Delete</span></div>`));
  const dlb = (t, u, o = "") => `<a class="btn gd-dl" href="${u}" ${o}>⬇ ${t}</a>`;
  const inChrome = () => /Chrome\//.test(navigator.userAgent) && !/Edg\/|OPR\/|CriOS/.test(navigator.userAgent);
  const CHROME_S = () => [
    ["Press the button, then press <b>Download Chrome</b> on Google's page." + dlb("Get Google Chrome", CHROME_URL, 'target="_blank" rel="noopener"'), gp("Press Download Chrome", ab("google.com/chrome") + `<div class="bd"><b style="font-size:17px">Google Chrome</b>${ring(`<span class="bt">Download Chrome</span>`)}</div>`)],
    isMac() ? ["Open <b>googlechrome.dmg</b> from Downloads. Drag Chrome onto the <b>Applications</b> folder.", gp("Drag Chrome onto Applications", wn("Google Chrome", fic("🌐", "Google Chrome", 1) + `<div style="font-size:34px;padding-top:8px;color:#E8590C">➜</div>` + fic("🗂️", "Applications")))] : ["Open <b>ChromeSetup.exe</b> from Downloads. If Windows asks, press <b>Yes</b>.", gp("Double-click ChromeSetup.exe", wn("Downloads", fic("⚙️", "ChromeSetup.exe", 1)))],
    ["Open Chrome, sign in to SaleLabs there, and come back to this page. Do the rest in Chrome.", ""]
  ];
  const EPIC_S = () => [
    ["Open Epic in Chrome." + dlb("Open Epic", EPIC_URL, 'target="_blank" rel="noopener"').replace("⬇ ", ""), gp("The Epic address in Chrome's address bar", ab(ring(EPIC_URL)) + `<div class="bd"><b>Epic sign-in</b><span class="in gr">Username</span></div>`)],
    ["Click the star at the end of the address bar. Name it <b>Epic</b>, choose <b>Bookmarks bar</b>, and press <b>Done</b>.", gp("Click the star, type Epic for the name, choose Bookmarks bar, press Done", ab(EPIC_URL, ring("★", 1)) + `<div class="bd" style="justify-items:stretch"><div class="pp"><b>Bookmark added</b><div class="ln">Name ${ring(`<span class="in" style="min-width:120px">Epic</span>`, 2)}</div><div class="ln">Folder ${ring(`<span class="in" style="min-width:120px">Bookmarks bar</span>`, 3)}</div><div style="text-align:right">${ring(`<span class="bt">Done</span>`, 4)}</div></div></div>`)],
    [`Check that <b>Epic</b> shows under the address bar. Don't see it? Press ${isMac() ? "⌘ + Shift + B" : "Ctrl + Shift + B"}.`, gp("Epic on the bookmarks bar", ab("Search or type a web address") + bk(1))]
  ];
  const CA_S = () => [
    ["Press the button to download Call Assist." + dlb("Download Call Assist", CA_ZIP, "download"), gp("call-assist.zip in your Chrome downloads", ab("SaleLabs", ring("⬇ call-assist.zip")))],
    isMac() ? ["Open your Downloads folder and double-click <b>call-assist.zip</b>.", gp("Double-click call-assist.zip in Downloads", wn("Downloads", fic("🗜️", "call-assist.zip", 1)))] : ["Open your Downloads folder. Right-click <b>call-assist.zip</b>, choose <b>Extract All</b>, then press <b>Extract</b>.", extract("call-assist.zip")],
    ["Drag the <b>call-assist</b> folder into <b>Documents</b> and leave it there. If it gets deleted, Call Assist stops working.", gp("Drag the call-assist folder from Downloads to Documents", wn("Your files", fic("📁", "call-assist", 1) + `<div style="font-size:34px;padding-top:8px;color:#E8590C">➜</div>` + fic("🗂️", "Documents")))],
    ["In Chrome, type <b>chrome://extensions</b> in the address bar and press Enter.", gp("chrome://extensions typed in the address bar", ab(ring("chrome://extensions")))],
    ["Turn on <b>Developer mode</b> at the top right. Then press <b>Load unpacked</b>.", gp("Developer mode switched on, then Load unpacked", ab("chrome://extensions") + `<div class="bd" style="justify-items:stretch"><div class="ln"><b style="font-size:16px">Extensions</b>${ring(`Developer mode&nbsp;&nbsp;<i class="sw"></i>`, 1)}</div><div>${ring(`<span class="bt g">Load unpacked</span>`, 2)}</div></div>`)],
    [`Open <b>Documents</b>, click the <b>call-assist</b> folder once, and press <b>${isMac() ? "Select" : "Select Folder"}</b>.`, gp("Pick the call-assist folder", wn("Documents", fic("📁", "call-assist", 1) + `<div style="margin-left:auto;align-self:end">${ring(`<span class="bt">${isMac() ? "Select" : "Select Folder"}</span>`)}</div>`))],
    ["Click the puzzle piece next to the address bar, then the pin next to <b>Call Assist</b>.", gp("Click the puzzle piece, then the pin", ab("Search or type a web address", ring("🧩", 1)) + `<div class="bd" style="justify-items:stretch"><div class="pp"><b>Extensions</b><div class="ln"><span style="display:flex;gap:8px;align-items:center">${CAI}Call Assist for EPIC</span>${ring("📌", 2)}</div></div></div>`)],
    ["Open Epic. Click the Call Assist icon, paste your license key, and press <b>Activate</b>.", gp("Click the Call Assist icon, paste your key, press Activate", ab(EPIC_URL, ring(CAI, 1)) + `<div class="bd" style="justify-items:stretch"><div class="pp"><b style="font-size:16px">Activate Call Assist</b>License key${ring(`<span class="in">CA-XXXX-XXXX-XXXX</span>`, 2)}${ring(`<span class="bt">Activate</span>`, 3)}</div></div>`)],
    ["Press the gear, type your name, and press <b>Save settings</b>. Your name shows up in every script.", gp("Press the gear, type your name, press Save settings", `<div class="bd"><div class="ln" style="width:100%"><span style="display:flex;gap:8px;align-items:center">${CAI}<b>Call Assist</b></span>${ring("⚙️", 1)}</div><div>Your name</div>${ring(`<span class="in">Your first name</span>`, 2)}${ring(`<span class="bt">Save settings</span>`, 3)}</div>`)],
  ];
  const WIN_S = () => [
    ["Open Downloads. Right-click <b>CE3_Setup.zip</b>, choose <b>Extract All</b>, then press <b>Extract</b>.", extract("CE3_Setup.zip")],
    ["Open the new <b>CE3_Setup</b> folder and double-click <b>CE3_Setup.exe</b>.", gp("Double-click CE3_Setup.exe", wn("CE3_Setup", fic("⚙️", "CE3_Setup.exe", 1)))],
    ["If Windows asks to let it make changes, check that it says CE3_Setup. Then press <b>Yes</b>.", gp("Press Yes", wn("User Account Control", `<div style="display:grid;gap:12px"><b>Do you want to allow this app to make changes to your device?</b>CE3_Setup.exe<div style="display:flex;gap:14px">${ring(`<span class="bt">Yes</span>`)}<span class="bt g">No</span></div></div>`))],
    ["Follow the setup to the end. Then open eApp and sign in. It may be called <b>CE3</b> on your computer.", gp("Double-click eApp to open it", wn("Windows desktop", fic("🟧", "eApp (CE3)", 1)))]
  ];
  const anyway = r => gp("Press Download anyway", ab("Google Drive") + `<div class="bd"><b>Google Drive can't scan this file for viruses</b><span class="gr">CE3_Setup.zip is too large to scan.</span>${ring(`<span class="bt">Download anyway</span>`)}</div>`);
  const PAR_S = () => [
    [`Press the button, then press <b>Download</b> on the Parallels page.` + dlb("Get Parallels Desktop", PAR_URL, 'target="_blank" rel="noopener"'), gp("Press Download on the Parallels page", ab("parallels.com/products/desktop/download") + `<div class="bd"><b style="font-size:17px">Parallels Desktop for Mac</b>${ring(`<span class="bt">Download</span>`)}</div>`)],
    ["Open the file from Downloads and double-click <b>Install Parallels Desktop</b>. Press <b>Accept</b>, and type your Mac password if it asks.", gp("Double-click Install Parallels Desktop", wn("Parallels Desktop", fic("📦", "Install Parallels Desktop", 1)))],
    ["When it offers Windows 11, press <b>Install Windows</b>. Let it finish. This can take a while.", gp("Press Install Windows", wn("Get Windows 11 from Microsoft", `<div style="margin-left:auto">${ring(`<span class="bt">Install Windows</span>`)}</div>`))],
    ["Make a Parallels account when it asks. You get 14 days free. After that you have to buy it, so ask your manager which one to get.", gp("Make a Parallels account", wn("Parallels account", `<div style="display:grid;gap:11px">${ring(`<span class="in">Your email</span>`, 1)}${ring(`<span class="bt">Create account</span>`, 2)}</div>`))],
    ["Check that Windows is open in its own window on your Mac. You'll put eApp in there next.", gp("Windows open in its own window on the Mac", wn("Windows 11", fic("🗑️", "Recycle Bin") + fic("🌐", "Microsoft Edge")))]
  ];
  const EAPP_S = () => (isMac() ? [
    [`Copy the eApp download link. <span data-eapplink="copy">Getting your link…</span>`, ""],
    ["Go to the <b>Windows window</b> on your Mac. Open Microsoft Edge in there, paste the link in the address bar, and press Enter.", gp("Inside the Windows window, open Edge and paste the link", wn("Windows 11", `<div style="display:grid;gap:12px;width:100%"><span>${ring("🌐 Microsoft Edge", 1)}</span>${ring(`<span class="in" style="width:100%">Paste the link here</span>`, 2)}</div>`))],
    ["If Google says it can't scan the file, press <b>Download anyway</b>.", anyway()]
  ] : [
    [`Press the button to download eApp. <span data-eapplink="open">Getting your download…</span> If Google says it can't scan the file, press <b>Download anyway</b>.`, anyway()]
  ]).concat(WIN_S());

  // Each part: id, tab name, what it is (shown on its first step), its steps.
  const PARTS = () => [
    ["chrome", "Chrome", "Epic and Call Assist run in Google Chrome. Already have it? Open this page in Chrome and go to the next part.", CHROME_S],
    ["epic", "Epic", "This is where your leads are. Save it so it's always one click away.", EPIC_S],
    ["ca", "Call Assist", "It sits beside Epic in Chrome and shows you what to say. Get your license key from your manager first. " + PRICE, CA_S]
  ].concat(isMac() ? [["par", "Parallels", "Parallels runs Windows on your Mac, because eApp only works on Windows. Set aside about an hour. Epic and Call Assist stay in Chrome on your Mac.", PAR_S]] : [],
    [["eapp", "eApp", "You present and write the application in eApp. The download is almost 900 MB, so use good internet and have at least 5 GB free.", EAPP_S]]);
  const did = k => (store.realSetup || {})[k + "_" + pc()] || {};
  const part = p => { const d = did(p[0]), n = p[3]().length; return p[0] === "chrome" && inChrome() ? [n, n] : [p[3]().filter((_, i) => d[i]).length, n]; };
  const full = p => { const [a, b] = part(p); return a === b; };
  const allSet = () => !!pc() && PARTS().every(full);
  let at = null; // { k: part, i: step }, or { k: "end" }
  const firstOpen = () => { const p = PARTS().find(x => !full(x)); if (!p) return { k: "end" }; const d = did(p[0]); return { k: p[0], i: p[3]().findIndex((_, i) => !d[i]) }; };
  function setupView() {
    if (!pc()) return `<div class="page"><h1>Go live: set up your computer</h1><p class="lead">You don't need any of this for training. Do it when you're ready to call real leads. Which computer will you work from?</p><div class="card gd-first">${[["win", "Windows PC", "HP, Dell, Lenovo and most others", "Chrome, Epic, Call Assist, eApp"], ["mac", "Mac", "Has an Apple logo", "Chrome, Epic, Call Assist, Parallels, eApp"]].map(([k, n, d, l]) => `<button type="button" data-pc="${k}"><b>${n}</b><span>${d}</span><small>You'll set up: ${l}</small></button>`).join("")}</div><p class="small">A Chromebook won't run eApp.</p></div>`;
    const P = PARTS(); if (!at || (at.k !== "end" && !P.some(p => p[0] === at.k))) at = firstOpen();
    const n = P.findIndex(p => p[0] === at.k), cur = P[n];
    const tabs = `<div class="gd-tabs" role="tablist" aria-label="Setup parts">${P.map((p, i) => `<button type="button" role="tab" aria-selected="${i === n}" data-gpart="${p[0]}"><i>${full(p) ? "✓" : i + 1}</i>${p[1]}</button>`).join("")}</div>`;
    const top = `<div class="page gd-page"><div class="gd-top"><h1>Go live: set up your computer</h1><span class="small">${isMac() ? "Mac" : "Windows PC"} <button type="button" class="gd-chg" data-pc="none">Change</button></span></div>${tabs}`;
    if (at.k === "end") { const left = P.filter(p => !full(p)); return top + `<div class="card gd-card">${left.length ? `<h2>Almost there</h2><p class="gd-txt">You still have steps left in ${left.map(p => p[1]).join(" and ")}.</p><div class="gd-nav"><button type="button" class="btn secondary" data-gback="1">Back</button><button type="button" class="btn" data-gpart="${left[0][0]}">Go to ${left[0][1]}</button></div>` : `<h2>You're set up</h2><p class="gd-txt">Your computer is ready for real leads. Epic and Call Assist work the same way you practiced.</p><div class="gd-nav"><button type="button" class="btn secondary" data-gback="1">Back</button><button type="button" class="btn" data-go="home">Go to your lessons</button></div>`}</div></div>`; }
    const nx = P[n + 1], nextName = nx ? "Next: " + nx[1] : "Finish";
    if (cur[0] === "chrome" && inChrome() && !at.show) return top + `<div class="card gd-card"><h2>You already have Chrome</h2><p class="gd-txt">You're using it right now, so this part is done.</p><div class="gd-nav"><button type="button" class="btn secondary" data-gshow="1">Show me the steps anyway</button><button type="button" class="btn" data-gnext="1">${nextName}</button></div></div></div>`;
    const S = cur[3](), i = at.i = Math.min(at.i || 0, S.length - 1), [x, pic] = S[i], last = i === S.length - 1; setTimeout(eappLink, 0);
    return top + `<div class="card gd-card"><div class="gd-where"><b>${cur[1]}: step ${i + 1} of ${S.length}</b><span class="gd-dots">${S.map((_, j) => `<button type="button" data-gstep="${j}" class="${j === i ? "on" : did(cur[0])[j] ? "ok" : ""}" aria-label="Step ${j + 1}"></button>`).join("")}</span></div>${i ? "" : `<p class="gd-why">${cur[2]}</p>`}<div class="gd-txt">${x}</div>${pic}${cur[0] === "eapp" ? `<p class="small">See “Windows protected your PC,” or stuck? Stop and send your manager a screenshot.</p>` : ""}<div class="gd-nav"><button type="button" class="btn secondary" data-gback="1" ${n || i ? "" : "disabled"}>Back</button><button type="button" class="btn" data-gnext="1">${last ? nextName : "Next"}</button></div></div></div>`;
  }
  function move(by) {
    const P = PARTS(), n = P.findIndex(p => p[0] === at.k);
    if (by < 0) { if (at.k === "end") { const p = P[P.length - 1]; at = { k: p[0], i: p[3]().length - 1 }; } else if (at.i > 0 && !(at.k === "chrome" && inChrome() && !at.show)) at.i--; else if (n > 0) { const p = P[n - 1]; at = { k: p[0], i: p[3]().length - 1 }; } return; }
    const cur = P[n]; if (!(at.k === "chrome" && inChrome() && !at.show)) { store.realSetup = store.realSetup || {}; const id = at.k + "_" + pc(), o = store.realSetup[id] = store.realSetup[id] || {}; o[at.i] = true; save(); if (at.i < cur[3]().length - 1) { at.i++; return; } }
    at = P[n + 1] ? { k: P[n + 1][0], i: 0 } : { k: "end" };
  }
  // The installer's link is only handed to invited agents and managers.
  const testKey = () => { try { return localStorage.getItem("vpa_test_key") || ""; } catch (e) { return ""; } };
  let EURL = null;
  async function eappLink() {
    if (EURL == null) { try { const w = creditWho(), r = await fetch("/api/setup-links?" + new URLSearchParams({ invite: w.invite || "", device: w.device || "", key: w.deviceKey || "", test: testKey() }), { headers: creditAuth() }); EURL = r.ok ? (await r.json()).eapp || "" : ""; } catch (e) { EURL = null; } }
    document.querySelectorAll("[data-eapplink]").forEach(x => { x.innerHTML = !EURL ? "<b>Ask your manager for the CE3_Setup.zip link.</b>" : x.dataset.eapplink === "copy" ? `<button type="button" class="btn gd-dl" data-eappcopy="1">Copy eApp link</button>` : dlb("Download eApp", esc(EURL), 'target="_blank" rel="noopener"'); });
  }
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-pc], [data-eappcopy], [data-gpart], [data-gstep], [data-gback], [data-gnext], [data-gshow], [data-setup]"); if (!t || t.disabled) return; const d = t.dataset;
    if (d.eappcopy) { copy(EURL); t.textContent = "Copied"; return; }
    if (d.setup) { view = { name: "setup" }; at = pc() ? firstOpen() : null; }
    else if (d.pc) { store.computer = d.pc === "none" ? "" : d.pc; at = null; save(); }
    else if (d.gpart) at = { k: d.gpart, i: Math.max(0, (PARTS().find(p => p[0] === d.gpart))[3]().findIndex((_, i) => !did(d.gpart)[i])) };
    else if (d.gstep) at.i = +d.gstep; else if (d.gshow) at = { k: "chrome", i: 0, show: true }; else move(d.gback ? -1 : 1);
    render(); const m = document.getElementById("main"); m.scrollTop = 0; const f = m.querySelector("[data-gnext]"); if (f) f.focus({ preventScroll: true });
  });


  const pull = [
    { p: "Open the Geopointe Map tab.", ok: () => U().page === "Geopointe Map", h: "[data-d='nav:Geopointe Map']:not(.lk)" },
    { p: "Click the yellow folder to open Saved Layers.", ok: () => U().side === "folder" || U().maps.length, h: "[data-d='side:folder']" },
    { p: "Press Everywhere, so you get every lead in your state.", ok: () => U().scope === "Everywhere" || U().maps.length, h: "[data-d='scope:Everywhere']" },
    { p: "Click Call Clinic Leads.", ok: () => U().maps.some(m => m.name === "Call Clinic Leads"), h: "[data-d='layer:Call Clinic Leads']" },
    { p: "Now put your newest leads on top. Scroll right to Lead Created Date and click it until the arrow points down.", ok: () => newestUp(), h: "[data-d='sort:created']" }
  ];
  const newestUp = () => { const m = U().maps[U().cur], q = m && m.sort; return !!q && q.k === "created" && q.d < 0; };
  // Where a lead is right now: its row, or the search box that finds it.
  const $q = x => document.querySelector("#dk " + x), rowH = (id, x) => () => $q(`tr[data-d='row:${id}']`) ? `tr[data-d='row:${id}']${x || ""}` : $q("#dkMq") ? "#dkMq" : "[data-d='layer:Call Clinic Leads'], [data-d='nav:Geopointe Map'], .dk-tabs [data-d='tab:epic']";
  const tomorrow = t => { const d = new Date(Date.now() + 864e5); return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}, ${t}`; };
  // Booking an appointment in Epic: ••• on the lead, Chatter Feed, Set Activity, date and time, Log a Call.
  const chatH = id => { const c = U().chat, bk = (M() || {}).needBook; return !c ? $q(`[data-d='chat:${id}']`) ? `[data-d='chat:${id}']` : rowH(id, ` [data-d='dots:${id}']`)() : !c.form ? "[data-d=chform]" : bk && c.st !== "In Progress" ? "[data-x='ch:st']" : bk && c.act !== "Appointment" ? "[data-x='ch:act']" : bk && !c.when ? "#dkf_chwhen" : !c.det ? "#dkf_chdet" : "[data-d=chlog]"; };
  /* =========================================================  LIVE CALLS  ========================================================= */
  const LT = { brooks: "ADP Referral", johnson: "Pre-Submit", whitaker: "Globe Lapsed", delgado: "Policy Owner", boone: "Pre-Submit" };
  const WHO = { brooks: "Danielle", johnson: "Tasha", whitaker: "Earl", delgado: "Ray", boone: "Travis" };
  const LIVE = {
    q_ca: { stage: "first", fams: ["brooks"], t: "Your First Live Call", after: "" },
    q_d_adp: { stage: "call", fams: ["brooks"], t: "Live Call: ADP Referral", after: "c06" }, q_d_pre: { stage: "call", fams: ["johnson"], t: "Live Call: Pre-Submit", after: "c03" },
    q_d_globe: { stage: "call", fams: ["whitaker"], t: "Live Call: Globe Lapsed", after: "c04" }, q_d_policy: { stage: "call", fams: ["delgado"], t: "Live Call: Policy Owner", after: "c05" },
    q_appt: { stage: "appt", fams: ["johnson", "boone"], t: "Live Calls: Set the Appointment", after: "c07" }, q_now: { stage: "now", fams: ["brooks", "whitaker"], t: "Live Calls: Start the Presentation Now", after: "q_appt" }
  };
  // What each client pushes back with, and the button in Rebuttals that answers it.
  const OBJ = { brooks: [/free/i, /insurance/i], johnson: [/quotes/i, /talk right now/i], whitaker: [/debt collector/i, /canceled/i], delgado: [/verify/i, /busy/i], boone: [/don't know what/i, /taken care of/i] };
  const BRIEF = {
    first: (w, n) => `Run the whole call yourself. Pull up your leads, put the newest on top, open ${n.split(" ")[0]}'s Chatter Feed to Log a Call, call ${n}, book a time, then log the call and book it in Epic.`,
    call: (w, n, t) => `Put your newest leads on top, find ${n}, open the Chatter Feed to Log a Call and make the call (${t}). ${w === n.split(" ")[0] ? "" : w + " answers. "}Log the call in Epic, and book it there if they say yes.`,
    appt: (w, n) => `Put your newest leads on top, open the Chatter Feed to Log a Call and call ${n}. ${w} can't do it now, so lock in a day and time. Then log the call and book it in Epic.`,
    now: (w, n) => `Put your newest leads on top, open the Chatter Feed to Log a Call and call ${n}. Get ${w} to start now, log the call and send the lead to eApp before you present, and get to the Company Introduction before you hang up.`
  };
  const passOf = c => c.stage === "first" ? 60 : PASS;
  const PASS = 70;
  const age = f => { const ps = (EAPP[f.id] || { people: [] }).people; return ps.find(p => p.first === WHO[f.id]) || ps[0] || {}; }; // their name and birth date as eApp has them
  const RULE = {
    first: f => `- THIS IS THE AGENT'S FIRST CALL EVER. Be a believable, friendly person and keep your answers short. Answer their questions plainly: it's just you and your daughter Aubree at home, and she's six. Once they say the policy is no cost, raise the one objection above, once. If their answer is reasonable, accept it and go along. If they go quiet, they're finding their place on the screen, so be patient. You're home, but you're heading out the door in a few minutes, so you can't go through it now, even if they ask, push or say it's quick. Never agree to start now on this call. Say so, and agree to a specific later time once they offer one.`,
    call: f => `- THIS IS ONE OF THE AGENT'S FIRST CALLS. Be a believable person who isn't rude. Raise each objection above once, at a natural moment, one at a time. If they answer it reasonably, go along with the script. If they get stuck, give them a second. You can't go through it right now (starting on the spot comes in a later lesson), so never set decision=now, even if they ask or push. End by agreeing to a specific later time once they offer one.`,
    appt: f => `- THIS PRACTICE IS ABOUT BOOKING. You can't go through it right now no matter what they offer, so never set decision=now. Agree to a time only after they offer specific times. If they book without asking for your email or whether you'll really be available, mention at the end that your evenings get busy.`,
    now: f => { const k = age(f); return `- THIS PRACTICE IS ABOUT STARTING RIGHT NOW. You're home and free. Once the agent handles your objections and asks to start now, agree and set decision=now. Keep decision=now for the rest of the call.
- After you agree, STAY ON THE LINE. The agent needs a minute or two to pull you up on their computer. Wait like a normal person: short, friendly answers, and no new objections. Say nothing if they're just reading something to themselves.
- They'll verify your information. Answer only what they ask: your full name is ${k.first} ${k.last}, your date of birth is ${k.dob}. If they read you the company introduction, just listen and respond briefly.`; }
  };
  const oFP = familyPrompt;
    // Walk-throughs teach the steps and the script, so the client is easy: no pushback, no checking in while the agent finds their place.
  const EASY = stage => `HOW TO BEHAVE
- THIS IS A LESSON. The agent is following directions on screen for the first time. Be an easy, friendly client from the first word. Talk like a real person on the phone: one short sentence at a time.
- Never object, doubt, push back, hesitate or ask why. Don't say you're busy, not interested, already covered or suspicious, even if your background says so. Just say okay and go along.
- Answer only what they ask. If they're explaining something, say something like "Okay" or "Oh, that's nice."
${stage === "now" ? "" : `- If they ask whether you're home now, or can do it right now, say no: you're about to head out, and tomorrow works better. Never agree to start now. Then pick one of the times they offer.
`}${ASK[(M() || {}).live] ? `- ONE QUESTION: in your reply right after the agent first explains why they're calling, ask this in your own words, calmly and curiously, not pushing back: "${ASK[M().live]}" (answer anything they asked first, then ask it). Put note=OBJ1 on that #STATE line. Then wait. If you didn't ask it then, don't ask it later. Whatever answer they read to you, say okay and go along. Never ask it again.
` : ""}${ASK2[(M() || {}).live] ? `- A SECOND QUESTION: later in the call, after they've asked about your family, ask this once in your own words: "${ASK2[M().live]}" Put note=TIP on that #STATE line. Whatever they tell you, sound glad and go along.
` : ""}`;
  // A question that's answered in Call Assist's Tips, and the Tips section that answers it.
  const ASK2 = { brooks: "So what do I actually get with it?", whitaker: "What does the coverage actually pay?", delgado: "What benefits do I get every year?" };
  const TIPS = { brooks: "Benefits to highlight", whitaker: "Coverage details", delgado: "Annual benefits" };
  // The question each walk-through client asks, so the agent uses Rebuttals during the call (matches the first item in OBJ).
  const ASK = { brooks: "Wait, why is it free?", johnson: "I was really just looking for a quote.", whitaker: "Hold on, is this a debt collector?", delgado: "Why do you need to verify my information?" };
  const easy = (t, stage) => t.replace(/\n- How this lead type usually acts:[^\n]*/, "").replace(/- Right now:[^\n]*/, stage === "now" ? "- Right now: You're at home with free time." : "- Right now: You have a few minutes to talk, but you can't sit down and go through everything until tomorrow.").replace(/HOW TO BEHAVE[\s\S]*?(?=- Answer the family questions)/, () => EASY(stage))
    .replace(/- OUTCOME RULES:[^\n]*\n/, () => stage === "now" ? "- OUTCOME RULES: When they ask if you can go through it now, say yes right away and set decision=now. Keep decision=now for the rest of the call.\n" + RULE.now(rp.fam).split("\n").slice(1).join("\n") + "\n" : "- OUTCOME RULES: When they ask to set a time, pick one of the times they offer, for tomorrow, and set decision=booked. If they ask to start now, say tomorrow works better. Give a simple email address if they ask for one.\n")
    .replace(/TASK: The agent has gone quiet[^\n]*/, "TASK: The agent is finding their place on the screen. Say nothing. Write only the #STATE line.");
  familyPrompt = function (kind) { const t = linkCA(oFP(kind)); tapSample(); if (rp && rp.mis && rp.mis.walk) return settled(easy(t, rp.mis.stage)); return rp && rp.mis ? settled(t.replace(/(- OUTCOME RULES:[^\n]*\n)/, (m, a) => a + RULE[rp.mis.stage](rp.fam) + "\n- When your reply raises objection 1 from your list, and decision is still none, put note=OBJ1 on the #STATE line. For objection 2, note=OBJ2. Never say this out loud.\n")) : t; };
  // Call Assist follows the conversation: the client tags which answer button it just answered and which rebuttal fits what it said,
  // so the bar can say "Danielle said she's not married. Tap Not married." or "She said now's not a good time. Tap Not a good time."
  const caDocM = () => { try { return document.getElementById("caFrame").contentDocument; } catch (e) { return null; } };
  function linkCA(t) {
    if (!rp || !rp.mis || !rp.dial) return t; const d = caDocM(), s = sc(); if (!d || !s) return t;
    const btns = [...d.querySelectorAll(".choices .choice")].map(b => b.textContent.trim()).filter(Boolean), rebs = s.rebs.map(r => r[0]);
    return t + `\n\nTHE AGENT'S SCRIPT PANEL (they can't see these notes; never say them out loud)
${btns.length ? `- It's waiting for your answer to its last question, with these buttons: ${btns.map(b => `"${b}"`).join(", ")}. When what you say answers that, add the line  #ANS <the button text, exactly>  right before the #STATE line. Pick it by meaning: the button must say the same thing your words just said (for example, if you said you have a child, that's the button for having kids, never the one for no kids). If no button matches, leave #ANS out.${btns.includes("Has local bank") ? ` Any bank or credit union you use counts as "Has local bank", even a big one like Regions or Chase. "No local bank" is only for someone with no bank account.` : ""}\n` : ""}- These are the objections it has answers for: ${rebs.map(b => `"${b}"`).join(", ")}. When what you say is one of them (for example, not a good time right now, or why is it free), add the line  #REB <that name, exactly>  right before the #STATE line. Only when you really pushed back or asked that, in this reply; an answer to their question is not an objection.
- When you give your email address, add the line  #EMAIL <the address written normally, like name@gmail.com>  right before the #STATE line. If they ask you to spell it, spell it out letter by letter.`;
  }
  // The client's reply carries a hidden tag when it's an objection, so the bar at the top can point the agent to Rebuttals.
  function tapSample() {
    if (!sampleFn || sampleFn.tapped) return; const o = sampleFn;
    sampleFn = Object.assign(async function () { const r = await o.apply(this, arguments); try { tagsCA(r.text || ""); } catch (e) {} try { const m = /#STATE[^\n]*note=\s*OBJ([12])/.exec(r.text || ""); seen(r.text || "", m ? +m[1] : /#STATE[^\n]*note=\s*TIP/.test(r.text || "") ? "T" : 0); if (m) pushback(+m[1] - 1); } catch (e) {} try { const k = M(); if (k && k.guided && !k.tipDone && /#STATE[^\n]*note=\s*TIP/.test(r.text || "")) { k.tipNow = 1; I.paintCoach(); } } catch (e) {} return r; }, o, { tapped: true });
  }
  // Counts how many times the client has raised each objection this call, so it never keeps asking the same thing.
  function seen(text, n) {
    if (!rp || !rp.mis) return; const said = text.split("\n").map(l => l.trim()).filter(l => /^[A-Za-z]+\s*:\s*\S/.test(l)).map(l => l.replace(/^[A-Za-z]+\s*:\s*/, "")).join(" ").trim(); if (!said) return; // only what the client actually says
    const pats = OBJ[(M() || {}).live] || [], hit = n || (pats.findIndex(p => p.test(said)) + 1); if (!hit) return;
    const o = rp.objSeen = rp.objSeen || {}; o[hit] = o[hit] || { n: 0, said: said.slice(0, 160) }; o[hit].n++;
  }
  // Once an objection has come up (once in a walk-through, twice in a scored call), it's settled for the rest of the call.
  const settled = t => { const o = (rp && rp.objSeen) || {}, lim = rp && rp.mis && rp.mis.walk ? 1 : 2, done = Object.keys(o).filter(k => o[k].n >= (k === "T" ? 1 : lim)), tags = done.filter(k => k !== "T"); if (!done.length) return t;
    return t + `\n\nSETTLED, DO NOT ASK AGAIN (this overrides everything above): you already brought these up and the agent answered: ${done.map(k => `"${o[k].said}"`).join("; ")}. Never ask them again, and never ask the same thing in other words (no more "why is it free", "what's the catch", "but why" and so on). Treat it as answered, go along, and ${tags.length ? `never put note=OBJ${tags.join(" or note=OBJ")} on a #STATE line again` : "don't put that note on a #STATE line again"}.`; };
  function tagsCA(text) {
    const m = M(); if (!m || !m.live || !rp || !rp.mis) return; const s = sc(); if (!s) return;
    const a = /^#ANS[ \t]+(\S.*)$/m.exec(text), r = /^#REB[ \t]+(\S.*)$/m.exec(text), clean = x => x.trim().replace(/^["“]|["”.]$/g, "");
    if (a) m.ans = clean(a[1]);
    // The client's own words win over a mis-picked button (a named bank is "Has local bank", grown kids are "No kids", and so on).
    if (m.ans) { const said = text.split("\n").filter(l => /^[A-Za-z]+\s*:/.test(l)).join(" ").toLowerCase(), have = t => { const d = (() => { try { return document.getElementById("caFrame").contentDocument; } catch (e) { return null; } })(); return d && [...d.querySelectorAll(".choices .choice")].map(b => b.textContent.trim()).find(x => x === t); };
      const fix = (pos, neg, posRe, negRe) => { if (m.ans !== pos && m.ans !== neg) return; const n = negRe.test(said), p = !n && posRe.test(said); const want = n ? neg : p ? pos : null; if (want && want !== m.ans && have(want)) m.ans = want; };
      fix("Has local bank", "No local bank", /\b(regions|trustmark|hancock|navy federal|credit union|wells fargo|chase|pnp|bank (at|with)|i bank|we bank|my bank|our bank|checking|regular bank)\b/, /\b(no|don't have a|do not have a|don't use a|don't) (local )?bank\b|\bno bank account\b/);
      fix("Has kids", "No kids", /\b(daughter|son|kids|children|boy|girl)\b/, /\bno (kids|children)\b|\bgrown\b|\bdon't have (any )?(kids|children)\b|\bnone under\b|\bnot under\b/);
      fix("Married", "Not married", /\b(married|husband|wife)\b/, /\bnot married\b|\bsingle\b|\bdivorced\b|\bwidow(ed|er)?\b|\bnot anymore\b/);
      if (m.ans === "Benefits renewed" && !/\b(already|just) (renewed|did|done|took care)|renewed (it|them)|took care of (it|that)|all taken care of\b/.test(said) && have("Needs renewal")) m.ans = "Needs renewal";
      if (/^(more than a year|over a year)$/i.test(m.ans) && /\b(days?|weeks?|tuesday|monday|wednesday|thursday|friday|saturday|sunday|yesterday|recently|the other day|last week|(a|one|two|three|four|five|six|seven|eight|nine|ten|eleven|few|couple( of)?) months?)\b/.test(said) && !/\b(years?|longer than a year|over a year)\b/.test(said)) m.ans = have("Less than a year") || m.ans;
      if (/^(less than a year)$/i.test(m.ans) && /\b(couple|two|few|several|years|don't remember|can't remember|no idea|a while|long time)\b/.test(said)) m.ans = have("Over a year") || have("More than a year") || m.ans;
      fix("Spouse home", "Spouse not home", /\b(here|home|next room|right here|with me)\b/, /\b(at work|not home|isn't home|isn't here|not here|on (his|her) shift|until (six|6|after)|till (six|6|after)|at the shop|on a job)\b/); }
    const em = /^#EMAIL[ \t]+(\S+@\S+)/m.exec(text); if (em && !m.email) { m.email = clean(em[1]).toLowerCase(); if (!m.guided) m.flash = [`Type ${WHO[m.live]}'s email in the Details box in your Chatter Feed.`]; }
    if (r) { const n = s.rebs.map(x => x[0]).find(x => x.toLowerCase() === clean(r[1]).toLowerCase()); if (n) { m.rebNow = n; if (!m.guided) { m.flash = [`${WHO[m.live]} pushed back. Open Rebuttals: “${n}”.`]; } } }
    if (a || r || em) I.paintCoach();
  }
  function pushback(n) {
    const m = M(); if (!m || !m.live || !rp || !rp.mis) return; const re = (OBJ[m.live] || [])[n]; if (!re) return;
    (m.raised = m.raised || {})[n] = 1; m.now = n; const s = sc(), t = s && (s.rebs.find(r => re.test(r[0])) || [])[0], who = WHO[m.live]; 
    if (t && !m.guided) { m.flash = [`${who} pushed back. Your answer is in Rebuttals.`]; I.paintCoach(); }
  }
  // The names of the rebuttals this client will need later.
  const rebsFor = fam => { const s = sc(); return s ? OBJ[fam].map(re => (s.rebs.find(x => re.test(x[0])) || [])[0]).filter(Boolean) : []; };
  const sc = () => { try { const f = document.getElementById("caFrame").contentWindow, k = { brooks: "adpNew", johnson: "preNew", whitaker: "globe", delgado: "policy", boone: "preNew" }[M().live]; return f.CA_DATA.SCRIPTS[k]; } catch (e) { return null; } };
  function onCall(d) {
    { const k = M(); if (k && !k.guided && d.act === "tab:appt" && !k.apptNote) { k.apptNote = 1; k.flash = ["As they answer, write the details in the Details box in Epic's Chatter Feed: the time, the email, who'll be on."]; I.paintCoach(); } }
    { const k = M(); if (k && /^reb:/.test(d.act) && k.rebNow && d.text === k.rebNow) { k.rebNow = null; k.used = k.used || {}; if (!k.guided) k.flash = []; I.paintCoach(); } }
    const m = M(); if (!m || m.now == null) return; const re = OBJ[m.live][m.now];
if (!re) return;
    if (/^reb:/.test(d.act)) { if (re.test(d.text || "")) { (m.used = m.used || {})[m.now] = 1; m.now = null; m.flash = []; } else if (m.stage === "first") m.flash = ["That's a different one. Find the one that matches what they said."]; I.paintCoach(); }
  }
  const oDG = dialGradePrompt;
  dialGradePrompt = function () {
    const t = oDG(); if (!rp) return t;
    const sc = "Grade against the Call Assist script the agent was reading. Credit a family question asked in other words when it gets the same answer (asking how old a child is covers \"under 18\")." + ((DIAL_FAM[rp.fam.id] || {}).ver === "aged" ? "" : " Epic and Call Assist show this lead as new, so never require acknowledging that it's an old lead.") + (rp.fam.id === "delgado" ? " The lead in Epic is Angie Delgado, so the script greets Angie; Ray answered the phone. Opening with Angie's name from the script is fine. Only mark down if the agent keeps calling him Angie after he says he's Ray. The Policy Owner script asks about changes in the family instead of the married, kids and bank questions, so don't require those questions on this lead." : "");
    if (!rp.mis) return t.replace("\nTRANSCRIPT:\n", `\nGRADING NOTE: ${sc}\n\nTRANSCRIPT:\n`);
    const n = { first: "This is the agent's very first call. They read from a script on screen, which is expected. Be encouraging. Only one objection was raised, so score Phone rebuttals on that one. Pauses are fine.", call: "This is one of the agent's first live calls. They read from a script on screen, which is expected.", appt: "The goal was to book a specific day and time. Starting now wasn't possible, so don't mark them down for booking.", now: "The goal was to start the presentation on this call. After the lead agreed, the agent kept them on the line, verified their information and began the company introduction. Score the close on getting them to start now and keeping them engaged. Don't expect booking steps, and don't grade the company introduction." }[rp.mis.stage];
    return t.replace("\nTRANSCRIPT:\n", `\nABOUT THIS PRACTICE: ${n} ${sc}\n\nTRANSCRIPT:\n`);
  };

  Object.entries(LIVE).forEach(([id, c]) => {
    MIS[id] = {
      begin(m, fam) { const D = I.D(); delete D.ch[fam]; I.keep(); m.live = fam; m.stage = c.stage; m.solo = true; m.guard = d => { // the call can't start until the list is sorted and the right lead is picked
        if (d.act !== "start") return true; const no = !newestUp() ? "Put your newest leads on top first. Click Lead Created Date until the arrow points down." : U().sel !== fam ? `That's not ${L(fam).name}. Pick that line first.` : ""; if (no) { I.miss([no]); I.paint(); } return !no; }; m.brief = BRIEF[c.stage](WHO[fam], L(fam).name, LT[fam]); U().tab = "epic"; tapSample(); }, ca(d) { const m = M(); if (d.act === "logged") m.dispo = d.dispo; onCall(d); },
      goals(fam) {
        const n = L(fam).name, f1 = WHO[fam], now = c.stage === "now", live = () => I.P() && I.P().live && rp && !rp.ended;
        return pull.concat([
          { p: `Your leads are under the map. Find ${n} and click that line. It loads in Call Assist. This is ${/^[AEIOU]/.test(LT[fam]) ? "an" : "a"} ${LT[fam]} lead.`, ok: () => U().sel === fam, h: rowH(fam) },
          { p: "In Call Assist, check that it picked the right script. Then press Start call & load script. That places the call.", ca: d => d.act === "start", h: "ca:[data-action=start]" },
          { p: "It's ringing. A real AI client picks up.", ev: "live", h: "#dkPhone" }
        ], now ? [
          { p: `You're live. Read what Call Assist shows, tap ${f1}'s answers, and get ${f1} to start right now.`, ok: () => rp && rp.decision === "now", h: "ca:.choices" },
          { p: `${f1} said yes. Before you present, log the call in Epic: Chatter Feed, Log a Call, a short note, Log a Call. Then close it.`, ok: () => !!M().logged && !U().chat, h: () => M().logged ? ".ep-modal .fo [data-d=chclose]" : chatH(fam) },
          { p: `${f1} said yes. Stay on the phone. Press ••• on ${n.split(" ")[0]}'s line and choose Send Lead to eApp.`, ok: () => !!L(fam).sent, h: () => $q(`[data-d='send:${fam}']`) ? `[data-d='send:${fam}']` : rowH(fam, ` [data-d='dots:${fam}']`)() },
          { p: `Keep talking while you open the eApp tab at the top. Individual eApp, Start Presentation, click ${n.split(" ")[0]}, then Start Presentation With Lead.`, ok: () => U().e.lead === fam, h: "[data-d=with], [data-d='mi:Start Presentation'], [data-d='menu:Individual eApp'], .dk-tabs [data-d='tab:eapp']" },
          { p: `Confirm ${f1}'s info out loud and fill in what's missing. Then press Continue.`, ok: () => ["company", "mtb"].includes(U().e.scr), h: "[data-d=next]" },
          { p: "Press Next in Call Assist until you see the Company Introduction. Read it to your client, then press Next in eApp.", ok: () => U().e.scr === "mtb", h: "[data-d=next]" },
          { p: "That's a presentation started. Hang up to get your score.", ok: () => !live() && I.P() && I.P().st !== "ring", h: "#dkPhone [data-d=hang]" }
        ] : [
          { p: c.stage === "appt" ? `You're live. Handle what ${f1} says, then set a day and time. Hang up when it's booked.` : `You're live. Read what Call Assist shows and tap ${f1}'s answers. Open Rebuttals if ${f1} pushes back. Hang up when you're done.`, ok: () => { const m = M(); if (m.ended0) return true; if (!rp || !rp.ended) return false; m.needBook = rp.decision === "booked"; m.needLog = !m.needBook; return true; }, h: "ca:.choices" },
          { p: () => M().needBook ? `Log it and book it in Epic. Press ••• on ${n.split(" ")[0]}'s line, Chatter Feed, then Log a Call. Status: In Progress. Set Activity: Appointment. Put in the day and time, and notes that will help you remember the call: email, who'll be there, kids' names. Press Log a Call.` : `Log the call in Epic. Press ••• on ${n.split(" ")[0]}'s line, Chatter Feed, then Log a Call. Leave Status on Completed, write a note about how it went, and press Log a Call.`, ok: () => !I.bookDue(), h: () => chatH(fam) }
        ], [{ p: "Nice work. Scoring your call, about 20 seconds.", ev: "never", ok: () => !!(M() && M().scored), h: "" }]);
      },
      score(m) {
        const a = view.attempt || {}, e = U().e, set = L(m.part).status, why = [];
        const started = e.lead === m.part && !["home", "leads", "entry"].includes(e.scr);
        if ((a.total || 0) < passOf(c)) why.push(`You need ${passOf(c)} or better.`);
        // Not opening Rebuttals is advice, not a fail: an agent who answered the pushback well from memory still passes on the score.
        const rebTip = c.stage === "first" && m.raised && !m.used ? `${WHO[m.part]} pushed back, and you didn't use Rebuttals. That's where your answer is.` : "";
        if ((a.critical || []).length) why.push(a.critical[0]);
        if (c.stage === "appt" && a.decision !== "booked") why.push("This one needs a booked day and time.");
        if (c.stage === "now" && a.decision !== "now") why.push("This one needs them to start right now.");
        if (c.stage === "now" && a.decision === "now" && !started) why.push("They said yes, but you didn't get them into eApp before you hung up.");
        if (c.stage === "now" && a.decision === "now" && !m.logged) why.push("Log the call in Epic before you start the presentation: Chatter Feed, Log a Call.");
        if (/first|call/.test(c.stage) && a.decision === "hung_up") why.push("They hung up on you.");
        const pass = !why.length; if (rebTip && !pass) why.push(rebTip); a.pass = pass; a.lesson = { id, need: passOf(c), why, tip: pass && rebTip ? rebTip : undefined }; save();
        return { score: a.total || 0, pass, why, tip: pass ? rebTip : "", reb: m.raised ? [Object.keys(m.used || {}).length, Object.keys(m.raised).length] : null, moments: (a.moments || []).slice(0, 2), ok: window.__COURSE ? window.__COURSE.parts(id) : c.fams };
      },
      done(r) {
        const next = c.fams.find(f => !((store.zoomSim[id] || {}).ok || {})[f]), n = MODULES[MODULES.findIndex(m => m.id === id) + 1];
        return `<div class="dk-done"><div role="dialog" aria-label="Your score"><h2>${r.pass ? "Passed" : "Not yet"}: ${r.score}</h2>${r.x.why.length ? `<ul>${r.x.why.map(w => `<li>${esc(w)}</li>`).join("")}</ul>` : `<p>You ran the whole thing yourself, from the lead list to ${c.stage === "now" ? "the first slide" : "the booked appointment"}.</p>`}${r.x.tip ? `<p><b>Tip:</b> ${esc(r.x.tip)}</p>` : ""}${r.x.reb ? `<p>Rebuttals used: ${r.x.reb[0]} of ${r.x.reb[1]}.</p>` : ""}${r.x.moments.map(m => `<p><b>Next time, say:</b> ${esc(m.better)}</p>`).join("")}<div class="row">${!r.pass ? `<button type="button" data-d="mdone:call-${r.part}">Call ${WHO[r.part]} again</button>` : next ? `<button type="button" data-d="mdone:call-${next}">Next: call ${WHO[next]}</button>` : n ? `<button type="button" data-d="mdone:next">Next: ${esc(n.title)}</button>` : ""}<button type="button" class="s" data-d="mdone:feedback">See all my feedback</button><button type="button" class="s" data-d="mdone:lesson">Back to the lesson</button></div></div></div>`;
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
  const STEPS_LI = { list: ["Press Start. Epic and Call Assist open side by side, right here in SaleLabs.", "Pull up your leads in Epic and click the lead. It loads in Call Assist.", "Press <b>Start call & load script</b>. That starts the call.", "Read what it shows you. Tap the client's answer to get your next line.", "If they push back, open <b>Rebuttals</b>. If they ask what they get, <b>Tips</b> has it."] };
  const call = (id, sum, tip) => ({ title: LIVE[id].t, minutes: 10, summary: sum, quiz: [], blocks: [{ h: "You'll do the whole thing" }, STEPS_LI, { h: "When it's over" }, { p: "Hang up, then log the call in Epic: <b>•••</b> on the lead, <b>Chatter Feed</b>, <b>Log a Call</b>. If they booked, set Status to <b>In Progress</b>, Set Activity to <b>Appointment</b>, put in the day and time, and write notes you'll want later, like their email. Then you get your score." }, { tip }] });
  const more = (id, t) => ({ p: `Want to read up first? <button type="button" class="btn small secondary" data-go="module" data-id="${id}">${t}</button>` });
  const TXT = {
    q_ca: { title: LIVE.q_ca.t, minutes: 10, quiz: [], summary: "You'll call Danielle from Epic, and an AI client answers and talks back. You don't have to know anything yet. Call Assist shows you what to say.", blocks: [{ h: "What you'll do" }, { list: ["Press Start. Epic opens on the left and Call Assist on the right, right here in SaleLabs. There's nothing to install.", "Pull up your leads in Epic and click Danielle's line. She loads in Call Assist.", "Press <b>Start call & load script</b>, then click her phone number.", "Read what Call Assist shows you. Tap her answer to get your next line.", "When she pushes back, open <b>Rebuttals</b> and read the answer.", "Book a time, hang up, and log the call."] }, { tip: "The bar at the top of the screen tells you each step, and the next thing to click is outlined in orange." }] },
    q_d_adp: call("q_d_adp", "Call Danielle again. Her coworker Keisha gifted her a no-cost policy and she never claimed it. She's tougher this time.", "Danielle pushes back twice this time, and the bar won't tell you which rebuttal to use."),
    q_d_pre: call("q_d_pre", "Tasha started an application online and didn't finish. Call her.", "Free benefits first. Quotes come after."),
    q_d_globe: call("q_d_globe", "Earl used to have a Globe Life policy and let it go. Call him.", "He may think you're a bill collector. Tell him right away that you're not."),
    q_d_policy: call("q_d_policy", "The Delgados already have a policy and haven't had a review in two years. Ray answers. Call him.", "He already knows the company. Keep it short and confident."),
    q_appt: { title: LIVE.q_appt.t, minutes: 20, quiz: [], summary: "Two clients who can't do it right now. Book both of them for a real day and time, then log it.", blocks: [{ h: "Lock in the time" }, { list: ["Give two times to pick from.", "If they're married, make sure the spouse will be home.", "Get their email, and have them spell it.", "Ask: “Are you sure this will be a good time?”", "Say the day and time back to them."] }, { h: "Log it" }, { p: "Pick <b>Appointment Set</b> in Call Assist and put in the time. The lead changes to Appointment Booked in Epic." }] },
    q_now: { title: LIVE.q_now.t, minutes: 25, quiz: [], summary: "Two clients who are home and ready. Get a yes, keep them on the phone, and get them into eApp.", blocks: [{ h: "Keep them on the line" }, { say: "Perfect. Give me one second for my computer to catch up." }, { list: ["In Epic, press the <b>three dots (•••)</b> on the lead's line and choose <b>Send Lead to eApp</b>.", "In eApp, pick the lead and press <b>Start Presentation With Lead</b>.", "Confirm their information out loud while you fill it in.", "Read the Company Introduction."] }, { warn: "Keep talking while you click. Silence is when people hang up." }] }
  };
  Object.keys(TXT).forEach(id => { TXT[id].id = id; ZOOM_LESSON[id] = ["live"]; });
  const idx = id => MODULES.findIndex(m => m.id === id), put = (id, i) => MODULES.splice(i, 0, Object.assign({ section: (MODULES[Math.min(i, MODULES.length - 1)] || {}).section || "" }, TXT[id]));
  Object.entries({ q_ca: ["c02", "ADP Referral calls"], q_d_adp: ["c06", "ADP phone rebuttals"], q_d_pre: ["c03", "Pre-Submit calls"], q_d_globe: ["c04", "Globe Lapsed calls"], q_d_policy: ["c05", "Policy Owner calls"], q_appt: ["c07", "Start now or book it"] }).forEach(([id, [m, t]]) => { if (idx(m) >= 0) TXT[id].blocks.push(more(m, t)); });
  if (idx("q_ca") >= 0) { delete MODULES[idx("q_ca")].drills; Object.assign(MODULES[idx("q_ca")], TXT.q_ca); }
  Object.keys(LIVE).forEach(id => { if (!LIVE[id].after) return; const a = idx(LIVE[id].after); if (a >= 0) { put(id, a + 1); MODULES[a + 1].section = MODULES[a].section; } });
  // Quick Start order: set up, call every lead type, book, start now, then the presentation.
  if (QS) {
    const PLAN = [["Day 1 · Your First Calls", "q_ca q_d_adp"], ["Day 2 · Call Every Lead Type", "q_d_pre q_d_globe q_d_policy"], ["Day 3 · Book It or Start Now", "q_appt q_now"], ["Day 4 · Open the Presentation", "s02z q_join s02 s02t s04 q_form s05 q_eapp"]];
    const take = []; PLAN.forEach(([sec, ids]) => ids.split(" ").forEach(id => { const i = idx(id); if (i < 0) return; const m = MODULES.splice(i, 1)[0]; m.section = sec; take.push(m); }));
    MODULES.unshift(...take);
    // The reading lessons about phone calls are still there, but the live calls are the training.
    "c02 c06 c03 c04 c05 c07".split(" ").forEach(id => { const i = idx(id); if (i < 0) return; const m = MODULES.splice(i, 1)[0]; m.optional = true; m.section = "Extra Help · Phone Calls"; MODULES.push(m); });
    // A lead type's extra practice calls open once its live call is passed (or its old lesson was).
    const CL = { "ADP Referral": ["q_ca", "c02"], "Pre-Submit": ["q_d_pre", "c03"], "Globe Lapsed": ["q_d_globe", "c04"], "Policy Owner": ["q_d_policy", "c05"] }, oCN = callNeeds;
    callNeeds = function (fam, format) { const l = CL[fam.leadType]; if (!l) return oCN(fam, format); const r = oCN(fam, format).filter(x => x !== "c01" && x !== l[1]); return l.some(moduleDone) ? r : [l[0]].concat(r); };
    MODULES.forEach(m => { if (/^Day 4 · The Presentation/.test(m.section)) m.section = "Day 5 · The Presentation and Close"; if (/^Day 5 · The Close/.test(m.section)) m.section = "Day 5 · The Presentation and Close"; });
  }

  const oMV = moduleView;
  moduleView = function (id) {
    let h = oMV(id); if (!TXT[id]) return h;
    h = h.replace(/From your lead list to a lead that's ready to present: 23 quick steps\./, "Epic, Call Assist, and a client who answers back."); h = h.replace(/(Zoom|EPIC) practice(?=\s*(<span|<\/h3>))/g, "Live calls from Epic").replace(/Run a practice (Zoom )?meeting:.*?<\/p>/, "Epic, Call Assist, and a client who answers back." + "</p>").replace(/Start Zoom practice/g, "Start");
    // One client: Start goes straight to the practice computer.
    if (LIVE[id] && LIVE[id].fams.length === 1 && K.room()) h = h.replace(`data-go="zoomsim" data-id="${id}"`, `data-golive="${id}"`);
    return h;
  };
  const small = () => K.room() ? "" : `<div class="warn"><b>Make this window wider</b>Epic and Call Assist sit side by side, so they need more room. On a phone or tablet, open your SaleLabs link on a computer.</div>`;
  const oZ = zoomSimView, oB = bindZoomSim;
  zoomSimView = function (id) {
    if (!TXT[id]) return oZ(id);
    const m = MODULES.find(x => x.id === id), b = (store.zoomSim || {})[id], n = MODULES[MODULES.indexOf(m) + 1], c = LIVE[id], dis = K.room() ? "" : "disabled";
    const tail = `<div class="row"><button class="btn secondary" data-go="module" data-id="${id}" type="button">Back to the lesson</button>${b && b.pass && n ? `<button class="btn secondary" data-go="module" data-id="${n.id}" type="button">Next: ${esc(n.title)}</button>` : ""}</div>`;
    const head = `<div class="page"><div class="eyebrow">Practice computer</div><h1>${esc(m.title)}</h1><p class="lead">${m.summary}</p>${small()}`;
    return head + `<div class="card"><p>Use a headset if you have one, and talk like it's a real call. If your mic isn't working, you can type instead. Pass with ${passOf(c)} or better${c.fams.length > 1 ? ` on both calls` : ""}.</p>${c.fams.map(f => `<div class="mi-fam"><div><b>${esc(L(f).name)}</b><br><span class="small">${LT[f]} lead</span></div><div class="row">${b && b.ok && b.ok[f] ? `<span class="pill pass">Passed</span>` : ""}<button class="btn" data-mis="${id}" data-part="${f}" type="button" ${dis}>Call ${WHO[f]}</button></div></div>`).join("")}${tail}</div></div>`;
  };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-golive]"); if (b) DK.open(b.dataset.golive, LIVE[b.dataset.golive].fams[0]); });
  bindZoomSim = function () { if (!TXT[view.id]) return oB(); document.querySelectorAll("[data-mis]").forEach(b => b.onclick = () => DK.open(b.dataset.mis, b.dataset.part)); };

  // The feedback page for a lesson's call uses that lesson's pass mark and its reasons, not the exam's.
  const oRV = resultsView;
  resultsView = function (a) {
    const h = oRV(a), l = a.lesson; if (!l) return h;
    return h.replace(/pass is \d+\+/, `pass is ${l.need}+`).replace(/That's how a first call should go\./, "You passed this lesson.").replace(/Not passed: [^<]*\.<\/p>/, () => `Not passed yet. ${esc((l.why || []).join(" "))}</p>`)
      .replace(/data-go="(practice|exam)" type="button">(Practice a harder family|Try the exam again|Practice again)/, `data-go="module" data-id="${l.id}" type="button">Back to the lesson`);
  };

  const oHome = homeView;
  homeView = function () {
    const nx = MODULES.find(m => !m.optional && !moduleDone(m.id)), h0 = oHome().replace(/Zoom practice: (Live Call)/g, "Practice: $1"), h = nx && LIVE[nx.id] ? h0.replace(/about (\d+) minutes to read, then practice it out loud/, "about $1 minutes, a live call in Epic and Call Assist") : h0; if (allSet() || !store.name || !(certified() || MODULES.every(m => m.optional || moduleDone(m.id)))) return h;
    const n = pc() ? PARTS().filter(p => !full(p)).map(p => p[1]) : [];
    return h.replace(/<div class="card/, `<div class="card" style="display:flex;flex-direction:row;justify-content:space-between;align-items:center;gap:16px;margin-bottom:0"><div><h2 style="margin:0">Go live: set up your computer</h2><p class="small" style="margin:4px 0 0">${n.length ? "Left to do: " + n.join(", ") : "Picture steps for Windows and Mac"}. You finished training, so this is the last step before real leads.</p></div><button type="button" class="btn secondary" data-setup="1">Open the steps</button></div><div class="card`);
  };
  const W = [["Zoom basics, the ADP phone call and its rebuttals, then the full presentation on Zoom or by phone.", "your first call with Epic and Call Assist, every lead type, booking appointments, then the full presentation on Zoom or by phone."]];
  // Calls failed only because Rebuttals wasn't opened (before Dec 23, 2026) count as passed when the score made the pass mark.
  function rebFix() {
    let changed = false;
    (store.attempts || []).forEach(a => {
      const l = a.lesson, c = l && LIVE[l.id]; if (!c || a.pass || !l.why || !l.why.length || (a.total || 0) < (l.need || 999)) return;
      if (!l.why.every(w => /didn't use Rebuttals/.test(w))) return;
      const f = (FAMILIES.find(x => x.name === a.family) || {}).id; if (!f || !c.fams.includes(f)) return;
      a.pass = true; l.tip = l.why[0]; l.why = [];
      store.zoomSim = store.zoomSim || {}; const p = store.zoomSim[l.id] || {}, ok = Object.assign({}, p.ok, { [f]: 1 }), parts = window.__COURSE ? window.__COURSE.parts(l.id) : c.fams;
      store.zoomSim[l.id] = Object.assign({}, p, { ok, pass: !!(p.pass || parts.every(k => ok[k])), best: Math.max(p.best || 0, a.total || 0), at: p.at || a.date });
      changed = true; try { checkModuleDone(l.id); } catch (e) {}
    });
    if (changed) save();
  }
  const oRen = render;
  function addNav() { // "Go live setup" is the last thing in the main menu: training runs entirely in SaleLabs
    const all = document.querySelectorAll(".rail .navbtn.main"), ref = all[all.length - 1]; if (!ref || $id("gdNav") || !store.name) return;
    const b = document.createElement("button"); b.id = "gdNav"; b.type = "button"; b.dataset.setup = "1"; b.className = "navbtn main" + (view.name === "setup" ? " active" : ""); b.innerHTML = `<span class="badge">⚙</span><span>Go live setup</span><span></span>`; ref.after(b);
  }
  document.addEventListener("click", () => setTimeout(addNav, 0), true);
  render = function () {
    try { rebFix(); } catch (e) {}
    const r = oRen.apply(this, arguments); addNav();
    if (view.name === "setup" && store.name && !accessLocked() && !(typeof DEVGATE !== "undefined" && DEVGATE)) { const m = document.getElementById("main"), y = m.scrollTop; m.innerHTML = setupView(); m.scrollTop = y; const h = m.querySelector("[data-go=home]"); if (h) h.onclick = () => { view = { name: "home" }; render(); }; } document.querySelectorAll(".page p.lead").forEach(p => W.forEach(([a, b]) => { if (p.textContent.includes(a)) p.textContent = p.textContent.replace(a, b); })); return r; };
  window.__MIS = { tap: () => tapSample(), TIPS, LIVE, TXT, setupView, pull, rowH, tomorrow, WHO, LT, passOf, small, rebsFor, whenOf: w => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(w) || []; return `${+m[2]}/${+m[3]}/${m[1]}, ${(+m[4] % 12) || 12}:${m[5]} ${+m[4] < 12 ? "AM" : "PM"}`; } };
  render();
})();
