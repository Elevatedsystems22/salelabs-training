/* TEST LINKS ONLY (Netlify preview addresses like deploy-preview-1--site.netlify.app). Does nothing on the live site.
   Previews share the live site's saved data, so on a test link only voice, AI and sign-in requests go through.
   Anything that would change agents' records, invites or numbers is stopped here. */
(() => {
  if (!/^[a-z0-9-]+--[a-z0-9-]+\.netlify\.app$/i.test(location.hostname) && !window.__FORCE_TEST) return;
  const real = window.fetch.bind(window);
  const OK = [/^\/api\/(claude|tts|stt|anam|grade)(\/|$)/, /^\/api\/credits\/(start|refund|use)$/, /^\/api\/team\/login$/];
  const fake = o => Promise.resolve(new Response(JSON.stringify(o), { status: 200, headers: { "content-type": "application/json" } }));
  window.fetch = (input, init) => {
    const u = new URL(typeof input === "string" ? input : input.url, location.href), m = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
    if (u.origin !== location.origin || !u.pathname.startsWith("/api/")) return real(input, init);
    if (u.pathname === "/api/sync") return fake({ ok: true, state: null, updatedAt: 0 });
    if (m === "GET" || OK.some(r => r.test(u.pathname))) return real(input, init);
    return fake({ ok: true, test: true });
  };
  if (navigator.sendBeacon) navigator.sendBeacon = () => true;
  // Opened with the private test link (test-open.html): everything is unlocked and practice limits are off.
  let open = false; try { open = localStorage.getItem("vpa_test_open") === "1"; } catch (e) {}
  if (open) { moduleUnlocked = practiceUnlocked = examUnlocked = callOpen = () => true; creditsOn = () => false; }
  const b = document.createElement("div"); b.setAttribute("role", "note");
  b.textContent = "TEST COPY · Nothing here changes your agents' progress or numbers";
  b.style.cssText = "position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:99999;background:#ffe94d;color:#3a2a00;font:700 12px system-ui,sans-serif;padding:5px 12px;border-radius:20px;pointer-events:none;white-space:nowrap";
  // The badge and Netlify's own toolbar would sit on top of the practice phone.
  b.id = "testBadge"; { const c = document.createElement("style"); c.textContent = 'body.dk-open #testBadge, body.dk-open iframe[src*="netlify"], body.dk-open iframe[title*="etlify"], body.dk-open [data-netlify-deploy-id] { display: none !important; }'; document.head.appendChild(c); }
  if (open) { const c = document.createElement("style"); c.textContent = ".qs-moved{display:none!important}"; document.head.appendChild(c); }
  document.body.appendChild(b); window.__TESTMODE = true; if (open) render();
})();
