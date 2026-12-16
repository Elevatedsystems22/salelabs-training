// Pop-out window used when the side panel can't open the floating window directly.
(async () => {
  const ctx = await new Promise((r) => chrome.storage.local.get({ presentCtx: null }, (res) => r(res.presentCtx)));
  const settings = await window.CA_loadSettings();
  const type = new URLSearchParams(location.search).get("type") || "zoom";
  const full = Object.assign({ lead: { fields: {} }, names: {} }, ctx || {}, { settings, type });

  // Show the prompter in this window right away (inside #root, using a mini document shim).
  const frameDoc = document;
  const root = document.getElementById("root");
  const holder = document.createElement("div");
  root.appendChild(holder);
  // mount() renders into doc.body; render into this window's body below the float bar instead.
  const fakeDoc = {
    get body() { return holder; },
    set title(t) { document.title = t; },
    defaultView: window,
    createElement: (t) => document.createElement(t),
    execCommand: (c) => document.execCommand(c),
    querySelector: (s) => holder.querySelector(s),
    addEventListener: (ev, fn) => holder.addEventListener(ev, fn)
  };
  holder.style.cssText = "flex:1;display:flex;flex-direction:column;min-height:0";
  window.CA_Presenter.mount(fakeDoc, full);

  document.getElementById("float-btn").addEventListener("click", async () => {
    try {
      const pip = await window.CA_Presenter.float(full);
      document.getElementById("float-bar").innerHTML = "<span>The script is floating on top. Close the floating window to bring it back here.</span>";
      pip.addEventListener("pagehide", () => location.reload());
    } catch (e) {
      document.getElementById("float-bar").innerHTML = "<span>Couldn't float the window: " + String(e.message || e).replace(/</g, "&lt;") + ". You can still use this window next to CE3.</span>";
    }
  });
})();
