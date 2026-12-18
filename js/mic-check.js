/* =========================================================
   MIC CHECK: the phone on the practice computer always shows whether it can hear the agent.
   - Waiting for the browser's "Allow microphone" pop-up: the call holds until they answer it.
   - Blocked or no mic: says so and how to fix it, with a button to try again.
   - Listening: a live level bar and the mic's name. If it's silent, they can pick another mic right there.
   - Sound but no words: reconnects once on its own.
   One "Block" used to switch the mic off for the rest of the visit without saying so; now every call tries again.
   Loaded last.
   ========================================================= */
(() => {
  const md = navigator.mediaDevices, KEY = "sl_mic"; if (!md || !md.getUserMedia) return;
  const S = { asking: 0, err: "", name: "", id: "", level: 0, loudAt: 0, liveAt: 0, loudMs: 0, fixed: false, an: null, buf: null, track: null };
  const saved = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
  const real = md.getUserMedia.bind(md);
  // The site is allowed but the mic is still refused: the computer's own privacy setting is blocking the browser.
  const granted = async () => { try { return (await navigator.permissions.query({ name: "microphone" })).state === "granted"; } catch (e) { return false; } };
  try { navigator.permissions.query({ name: "microphone" }).then(p => { p.onchange = () => { if (p.state === "granted" && S.err && rp) again(); else if (p.state === "granted") S.err = ""; }; }).catch(() => {}); } catch (e) {}
  md.getUserMedia = async c => {
    if (!c || !c.audio) return real(c);
    const want = saved(), a = typeof c.audio === "object" ? c.audio : {}; S.asking = Date.now(); S.err = "";
    try {
      let st; try { st = await real(Object.assign({}, c, { audio: want ? Object.assign({}, a, { deviceId: { exact: want } }) : c.audio })); }
      catch (e) { if (!want || !/NotFound|Overconstrained|NotReadable/.test(e.name)) throw e; st = await real(c); } // the mic they picked is unplugged: use the normal one
      const t = st.getAudioTracks()[0]; S.track = t; S.name = (t && t.label) || "Your microphone"; S.id = (t && t.getSettings && t.getSettings().deviceId) || ""; S.liveAt = Date.now(); S.loudAt = 0; S.loudMs = 0;
      try { const x = sttAudioCtx(), n = x.createAnalyser(); n.fftSize = 1024; x.createMediaStreamSource(st).connect(n); S.an = n; S.buf = new Float32Array(n.fftSize); } catch (e) { S.an = null; }
      return st;
    } catch (e) { S.err = /NotAllowed|Security/.test(e.name) ? (/system/i.test(e.message) || await granted() ? "system" : "blocked") : /NotReadable|Abort/.test(e.name) ? "busy" : "none"; throw e; }
    finally { S.asking = 0; }
  };
  // Keep the microphone for the next call even if this one was blocked.
  let dict = null; const keep = () => { if (dictApi) dict = dictApi; else if (dict) dictApi = dict; };
  const oStart = startCall; startCall = function () { keep(); return oStart.apply(this, arguments); };
  async function again() {
    keep(); if (!dictApi) return; try { await dictApi.stop(); } catch (e) {}
    S.err = ""; try { await dictApi.start(); if (rp) { rp.micOn = true; rp.micMuted = false; rp.typing = false; } } catch (e) {} draw();
  }

  const css = document.createElement("style");
  css.textContent = `#dkMic:empty { display: none; } #dkMic { font-size: 12.5px; line-height: 1.35; } #dkMic .m { display: flex; align-items: center; gap: 8px; } #dkMic .m span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: .85; min-width: 0; flex: 1; } #dkPhone > * { min-width: 0; } #dkPhone.show:not(.bar) { grid-template-columns: minmax(0, 1fr); }
  #dkMic .bars { display: inline-flex; gap: 2px; align-items: flex-end; height: 14px; flex: none; } #dkMic .bars i { width: 4px; height: 100%; border-radius: 2px; background: #3a4a63; } #dkMic .bars i.on { background: #34d399; }
  #dkMic .w { background: #fff4d6; color: #3b2a00; border-radius: 10px; padding: 9px 11px; font-size: 13.5px; } #dkMic .w b { display: block; margin-bottom: 2px; } #dkPhone #dkMic button { margin-top: 8px; padding: 6px 12px; border: 0; border-radius: 8px; background: #0b4fb3; color: #fff; font: 600 13px system-ui, sans-serif; cursor: pointer; flex: none; } #dkMic a { color: #9fc0ff; flex: none; } #dkMic select { margin-top: 8px; width: 100%; padding: 6px; border-radius: 8px; border: 1px solid #c9a95a; font-size: 13px; background: #fff; color: #222; }`;
  document.head.appendChild(css);
  let devs = [], last = "";
  const list = async () => { try { devs = (await md.enumerateDevices()).filter(d => d.kind === "audioinput" && d.deviceId && !/^(default|communications)$/.test(d.deviceId)); } catch (e) { devs = []; } last = ""; draw(); };
  const warn = (h, t, x) => `<div class="w" role="alert"><b>${h}</b>${t}${x || ""}</div>`, btn = `<br><button type="button" data-mic="show">Show me where to click</button> <button type="button" data-mic="again">Try again</button>`;
  const who = () => esc((rp && rp.fam && rp.fam.speakers[0]) || "The client");

  function state() {
    if (!rp || rp.ended) return "";
    if (S.asking) return Date.now() - S.asking > 500 ? "ask" : "";
    if (S.err) return S.err;
    if (!dictApi) return "type";
    if (rp.phase !== "live") return rp.micOn ? "ok" : "";
    if (rp.micMuted) return "muted";
    if (!rp.micOn) return Date.now() - (rp.started || Date.now()) > 4000 ? "lost" : "";
    if (!S.an || dictApi.engine === "browser") return "";
    const now = Date.now(), quiet = now - Math.max(S.loudAt, S.liveAt, rp.started || 0, rp.familySpeaking ? now : 0);
    if (!S.loudAt && quiet > 7000) return "silent";
    if (S.loudMs > 6000 && now - Math.max(MIC.lastResultAt || 0, S.liveAt) > 9000) return "words";
    return "ok";
  }
  function draw() {
    const box = document.getElementById("dkMic"); const s = state();
    if (!box) return; const n = Math.min(5, Math.round(S.level * 5)), key = s + "|" + (s === "ok" ? n : "") + S.name + devs.length + (box.dataset.k ? "" : "new");
    if (key === last && box.dataset.k) return; if (document.activeElement && box.contains(document.activeElement) && document.activeElement.tagName === "SELECT") return;
    last = key.replace("new", ""); box.dataset.k = 1;
    const pick = devs.length > 1 ? `<select data-mic="pick" aria-label="Choose your microphone"><option value="">Choose another microphone…</option>${devs.map(d => `<option value="${esc(d.deviceId)}">${esc(d.label || "Microphone")}</option>`).join("")}</select>` : "";
    box.innerHTML = {
      ask: warn("Click Allow so " + who() + " can hear you", "Your browser is asking to use your microphone, near the top of the window. The call waits for you."),
      blocked: warn("Your microphone is blocked", "You can fix it in two clicks.", btn),
      system: warn("Your computer is blocking the microphone", "Turn it on in your computer's settings.", btn),
      busy: warn("Another app is using your microphone", "Close Zoom, Teams or anything else that uses it, then press Try again.", btn),
      none: warn("No microphone found", "Plug in your headset, then press Try again. You can also type your lines.", btn),
      lost: warn(who() + " can't hear you", "Your microphone isn't connected.", btn),
      type: warn("Your microphone isn't connected", "Type your lines for now, or press Try again.", btn),
      silent: warn("We can't hear anything", `“${esc(S.name)}” isn't picking up sound. Check the mute switch on your headset${devs.length > 1 ? ", or choose another mic." : "."}`, pick + btn),
      words: warn("We hear you, but your words aren't coming through", "Check your internet, then press Try again. You can also type your lines.", btn),
      muted: `<div class="m"><span>You're muted. Press Unmute to talk.</span></div>`,
      ok: `<div class="m"><em class="bars" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""}" style="height:${30 + i * 14}%"></i>`).join("")}</em><span title="${esc(S.name)}">Listening on ${esc(String(S.name || "").replace(/^Default\s*-\s*/i, "").replace(/\s*\((Built-in|[0-9a-f]{4}:[0-9a-f]{4})\)$/i, ""))}</span><a href="#" data-mic="show">Settings</a></div>`
    }[s] || "";
    if (s === "silent" && !devs.length) list();
  }
  let hold = 0;
  setInterval(() => {
    keep();
    if (S.an && S.track && S.track.readyState === "live") { S.an.getFloatTimeDomainData(S.buf); let m = 0; for (const v of S.buf) m += v * v; m = Math.sqrt(m / S.buf.length); S.level = Math.max(m > .004 ? Math.min(1, m * 12 + .2) : 0, S.level * .6); if (m > .008 && !(rp && rp.familySpeaking)) { S.loudAt = Date.now(); S.loudMs += 150; } } else S.level = 0;
    if (!rp) { hold = 0; return; }
    if (S.asking && rp.phase === "countdown") rp.countdown = Math.max(rp.countdown, 3); // they don't pick up until the agent has answered the pop-up
    if (MIC.lastResultAt > (S.seen || 0)) { S.seen = MIC.lastResultAt; S.loudMs = 0; S.fixed = false; }
    if (state() === "words" && !S.fixed) { S.fixed = true; again(); return; }
    draw();
  }, 150);
  // In the phone's corner, clicks on this box belong to it alone.
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-mic=again]"); if (b) { e.stopPropagation(); again(); } }, true);
  document.addEventListener("change", e => { const p = e.target.closest && e.target.closest("[data-mic=pick]"); if (!p || !p.value) return; e.stopPropagation(); try { localStorage.setItem(KEY, p.value); } catch (x) {} p.blur(); again(); }, true);
  window.__MICCHECK = { S, state, again, KEY, devices: () => devs, list };
})();
