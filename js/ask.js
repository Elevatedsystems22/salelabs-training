/* =========================================================
   ASK FOR IT: referrals in eApp. The client gives one detail at a time, and only when the agent asks for it out loud
   (or types the question). The agent types what they hear. Used in the referral walk-through and every "on your own" run.
   Loaded after js/mic-guide.js.
   ========================================================= */
(() => {
  const DK = window.__DESK; if (!DK) return; const I = DK.int, V = I.V, VOICE = "Tasha", WHO = "Rachel";
  const low = t => String(t || "").trim().toLowerCase(), dig = t => String(t || "").replace(/\D/g, "");

  // What she says for each question. [on screen, out loud if it should sound different]
  const PEOPLE = [
    { him: 1, name: ["Drew's brother, Derrick Miller."], rel: ["He's my brother-in-law."], spouse: ["Yeah, he's married. Her name's Nikki."], cell: ["It's 251-555-0131.", "Sure, it's, 2 5 1... 5 5 5... 0 1 3 1."], home: ["Nikki's is 251-555-0132.", "Nikki's is, 2 5 1... 5 5 5... 0 1 3 2."], city: ["They're over in Theodore, Alabama."], kids: ["They've got two. Tyler and Brooke."], work: ["He works at Austal."], off: ["He gets off at 4:30.", "He gets off at four thirty."] },
    { name: ["My friend, Shay Turner."], rel: ["She's my friend. We've known each other forever."], spouse: ["No, she's single."], cell: ["It's 251-555-0177.", "Let me look. It's, 2 5 1... 5 5 5... 0 1 7 7."], home: ["She's single, so it's just the one number."], city: ["Right here in Mobile, Alabama."], kids: ["Just one. A little girl named Zoe."], work: ["She's at the dental office."], off: ["Around 5.", "Around five."] }
  ];
  // How people ask for each one, checked in this order.
  const HEAR = {
    off: /\b(what|which) time\b|\bget(s|ting)? off\b|\boff (of )?work\b|\bwhen (does|do|is|are|s) (he|she|they)\b.*\b(off|home|done|finish)/,
    work: /\bwhere (does|do|is|are|s) (he|she|they)\b.*\bwork|\bwork(s|ing)? at\b|\bwho does (he|she) work\b|\bdo(es)? (he|she|they) do\b|\bfor a living\b|\bjobs?\b|\bemploy/,
    kids: /\bkids?\b|\bchild(ren)?\b|\bson\b|\bsons\b|\bdaughters?\b|\blittle ones\b/,
    home: /\b(nikkis?|nickys?|nickis?|nikkys?|wifes?|wives|spouses?|husbands?)\b.*\b(numbers?|phone|cell)\b|\b(numbers?|phone|cell)\b.*\b(nikkis?|nickys?|nickis?|nikkys?|wifes?|wives|spouses?|husbands?)\b/,
    spouse: /\bmarried\b|\bspouses?\b|\bwife\b|\bwifes\b|\bhusbands?\b|\bsingle\b|\brelationship status\b|\bsignificant other\b/,
    cell: /\bnumbers?\b|\bphone\b|\bcell\b|\breach (him|her|them)\b|\bcontact (him|her|them|info)/,
    city: /\bwhere (does|do|is|are|s) (he|she|they)\b.*\b(live|stay|located|from)|\bwhat (city|town|state|area|part)\b|\b(city|town|address)\b|\blives?\b.*\b(near|close|around|by|local|here|area|at)\b|\bwhere (is|are|s) (he|she|they)\b/,
    rel: /\bhow (do|did) you( all| guys| two)? (know|meet)\b|\brelated\b|\brelation(ship)?\b|\bwho (is|s) (he|she|that|derrick|shay) to you\b/,
    name: /\bwho\b|\bwhos\b|\banyone\b|\banybody\b|\bsomeone\b|\bsomebody\b|\bbeneficiary\b|\b(first|last|full|next) (name|person|one)\b|\bname\b|\bnext\b/
  };
  const ORDER = ["name", "rel", "spouse", "kids", "work", "off", "cell", "home", "city"];
  const plain = t => low(t).replace(/[’']/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ");
  function asked(text, n) {
    const t = plain(text), hit = Object.keys(HEAR).filter(k => HEAR[k].test(t)), has = k => hit.includes(k);
    if (PEOPLE[n] && PEOPLE[n].him && has("cell") && !has("home") && /\b(her|hers)\b/.test(t)) return ["home"];                // "What's her number?" about a married man is his wife's
    let out = hit.filter(k => k !== "name" || hit.length === 1);                                  // "What's his wife's name?" is about the wife
    if (has("home")) out = out.filter(k => k !== "cell" && (k !== "spouse" || /\bmarried\b/.test(t)));
    if (has("off") && has("work") && !/\bwhere\b|\bjob|\bliving\b|\bemploy|\bdo(es)? (he|she|they) do\b/.test(t)) out = out.filter(k => k !== "work");
    if (has("rel") && /relationship status/.test(t)) out = out.filter(k => k !== "rel");
    return out;
  }

  /* ---------- the conversation ---------- */
  const S = { told: {}, pn: -1, last: null, said: {}, run: 0, talking: false, on: false, buf: "", bufAt: 0, part: "", partAt: 0, you: "", m: null, quietAt: 0, dict: null, starting: false, showing: {} };
  const M = () => I.M(), U = () => I.U(), refN = () => U().e.refs.length;
  const key = (n, k) => n + k;
  function reset() { S.told = {}; S.pn = -1; S.last = null; S.said = {}; S.you = S.buf = S.part = ""; S.m = M(); S.showing = {}; S.since = Date.now(); }
  const onRefs = () => { const m = M(); return !!(m && !m.res && DK.state().on && U().tab === "eapp" && U().e.scr === "refs" && !U().e.pop && !(rp && !rp.ended)); };
  const active = () => { if (!onRefs()) return false; const m = M(); if (S.m !== m) reset(); return m.guided ? m.goals.slice(m.k).some(g => g.ask) : m.goals ? false : refN() < PEOPLE.length || S.pn >= refN(); };
  let au = null;
  function hush() { S.run++; if (au) { try { au.onended = au.onerror = null; au.pause(); } catch (e) {} au = null; } try { synth && synth.cancel(); } catch (e) {} if (S.talking) { echoDone(); S.talking = false; } }
  function say(lines) { // one voice, one time
    hush(); const run = S.run, t = lines.map(l => l[1] || l[0]).join(" "); S.talking = true; S.last = lines; echoSay(t, true);
    const end = () => { if (run !== S.run || !S.talking) return; S.talking = false; echoDone(t); S.quietAt = Date.now(); S.buf = S.part = ""; };
    const basic = () => { if (run !== S.run) return; if (!synth) return setTimeout(end, 500 + words(t) * 300); try { const u = new SpeechSynthesisUtterance(t), v = pickVoice(VOICE, []); if (v) u.voice = v; u.onend = u.onerror = end; synth.speak(u); } catch (e) { end(); } };
    setTimeout(end, 4000 + words(t) * 800);
    if (EL.ok && EL.cast[VOICE]) elFetch(t, EL.cast[VOICE]).then(url => { if (run !== S.run) return; if (!url) return basic(); au = new Audio(url); au.onended = end; au.onerror = end; au.play().catch(e => { if (e.name !== "AbortError") basic(); else end(); }); }); else basic();
  }
  function answer(text) {
    const m = M(); if (!m || S.talking) return; const n = refN(), g = m.goals && m.goals[m.k], want = g && g.ask, p = PEOPLE[n];
    S.you = text; let ks = asked(text, n); const now = Date.now(); ks = ks.filter(k => !(S.said[key(n, k)] > now - 5000)); // the tail of the question they just asked
    if (want && want[0] === n && !ks.includes(want[1]) && ks.includes("name") && want[1] !== "name") ks = ks.filter(k => k !== "name").concat(HELP[want[1]] && HELP[want[1]].test(plain(text)) ? [want[1]] : []);
    if (!ks.length) {
      if (words(text) < 3 && !/\?/.test(text)) return status();
      if (S.lastMiss > now - 2500) return; S.lastMiss = now;
      if (m.guided) { if (want) { m.flash = ["She needs you to ask for it. Try the words below."]; I.paintCoach(); } } else if (/\?/.test(text)) { say([["Sorry, what do you need to know?"]]); show(); }
      return status();
    }
    if (!p) { say([["That's all I can think of right now."]]); show(); return status(); }
    if (S.pn < n) { // they have to ask who first
      if (ks.includes("name") || (want && want[1] === "name")) { if (!ks.includes("name")) { m.flash = ["Find out who it is first. You can say: " + g.sug]; I.paintCoach(); return; } S.pn = n; }
      else { if (m.guided) { m.flash = ["Find out who it is first. You can say: " + (g && g.sug || "“Who's next?”")]; I.paintCoach(); } else { say([["For who?"]]); show(); } return status(); }
    }
    // In the walk-through, one thing at a time: what this step asks for. On their own, she answers everything they asked.
    if (want && want[0] === n && ks.includes(want[1])) ks = [want[1]].concat(ks.filter(k => k !== want[1] && k !== "name"));
    ks.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)); ks.forEach(k => { S.told[key(n, k)] = 1; S.said[key(n, k)] = now; S.showing[key(n, k)] = p[k]; });
    m.flash = []; say(ks.map(k => p[k])); if (m.guided) I.fire("tick"); show(); status();
  }
  // Looser wording that still counts once the step is already about it, like "What's her name?" right after "Is he married?"
  const HELP = { spouse: /\b(her|his|their) name\b/, kids: /\btheir names\b|\bnames\b/, cell: /\bcall (him|her|them)\b/, home: /\b(hers|her number|her cell|her phone)\b/, city: /\bwhere\b/, work: /\bwork\b|\bwhere\b/, off: /\bwhen\b|\btime\b/, rel: /\bknow\b/ };
  const oAsked = asked; asked = (t, n) => { const out = oAsked(t, n), m = M(), g = m && m.goals && m.goals[m.k], w = g && g.ask; if (w && !out.includes(w[1]) && HELP[w[1]] && HELP[w[1]].test(plain(t))) { if (w[1] === "home") return [w[1]].concat(out.filter(k => k !== "cell" && k !== "name")); return [w[1]].concat(out.filter(k => k !== "name")); } return out; };
  const show = () => { if (!M().guided) I.paintCoach(); };

  /* ---------- listening ---------- */
  function wire() { if (!dictApi || dictApi.__ask) return; dictApi.__ask = 1; dictApi.onPartial(({ text }) => heard(text, false)); dictApi.onFinal(({ text }) => heard(text, true)); dictApi.onState(({ state }) => { if (state === "idle") S.on = false; if (state === "listening" && S.dict) S.on = true; status(); }); }
  function heard(text, fin) {
    if (!S.dict || !active() || S.talking || isEcho(text) || Date.now() - S.quietAt < 250) return;
    if (fin) { S.part = ""; S.buf = (S.buf + " " + text).trim(); S.bufAt = Date.now(); } else { S.part = text; S.partAt = Date.now(); } S.you = (S.buf + " " + S.part).trim(); status();
  }
  async function listen() {
    if (!dictApi || S.on || S.starting || S.off) return; wire(); S.starting = true; S.dict = dictApi; S.since = Date.now();
    try { await dictApi.start(); S.on = true; S.fails = 0; } catch (e) { S.on = false; S.fails = (S.fails || 0) + 1; S.wait = Date.now() + 4000; const C = window.__MICCHECK, G = window.__MICGUIDE; if (C && G && C.S.err && !S.helped) { S.helped = 1; G.show(C.S.err); } }
    S.starting = false; status();
  }
  function stop() { if (S.dict && (S.on || S.starting)) { try { S.dict.stop().catch(() => {}); } catch (e) {} } S.on = false; S.dict = null; S.buf = S.part = ""; S.helped = 0; hush(); }
  setInterval(() => {
    const a = active(), C = window.__MICCHECK, G = window.__MICGUIDE;
    if (!a) { if (S.dict || S.talking) { const g = onRefs() && S.talking; if (!g) stop(); } return; }
    if (S.n !== refN()) { S.n = refN(); S.last = null; S.you = ""; if (!M().guided) I.paintCoach(); }
    if (!document.getElementById("dkAsk")) I.paintCoach();
    if (!S.on && !S.starting && !document.getElementById("micGuide") && Date.now() > (S.wait || 0)) listen();
    if (G && C && C.S.asking && Date.now() - C.S.asking > 1200 && !document.getElementById("micGuide")) G.show("ask");
    if (G && C && S.on && !C.S.loudAt && Date.now() - S.since > 14000 && !S.talking && !S.quiet) { S.quiet = 1; G.show("silent"); }
    const now = Date.now(); if (!S.talking && !S.part && S.buf && now - S.bufAt > 350) { const t = S.buf; S.buf = ""; answer(t); } else if (!S.talking && S.part && now - S.partAt > 1300) { const t = (S.buf + " " + S.part).trim(); S.buf = S.part = ""; S.said.__ = now; answer(t); }
    const g = M().goals && M().goals[M().k]; if (g && g.type && S.focus !== M().k) { S.focus = M().k; const x = document.querySelector("#dk " + g.h); if (x && x.tagName !== "SELECT" && document.activeElement !== x) { x.focus(); try { x.setSelectionRange(x.value.length, x.value.length); } catch (e) {} } }
    status();
  }, 200);
  function status() {
    const b = document.getElementById("dkAskS"); if (!b) return; const C = window.__MICCHECK;
    const t = S.talking ? WHO + " is talking…" : S.you && (S.part || S.buf || Date.now() - S.bufAt < 4000) ? "You: " + S.you : C && C.S.asking ? "Click Allow at the top of your browser" : S.on ? "🎙 Listening. Ask out loud." : S.starting ? "Connecting your mic…" : "Mic is off. Type your question, or check Mic settings.";
    if (b.textContent !== t) b.textContent = t;
  }

  /* ---------- the bar at the top ---------- */
  const css = document.createElement("style");
  css.textContent = `.dk-ask { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 8px; } .dk-ask input { width: 290px; max-width: 100%; padding: 7px 11px; border-radius: 8px; border: 1px solid #7fa0cc; font: 14px system-ui, sans-serif; color: #111; background: #fff; } .dk-ask span { color: #a7f3d0; font-size: 13.5px; max-width: 460px; } #dk .dk-ask a { color: #cfe0ff; font-size: 13px; } .dk-sug { color: #ffe2a8; margin-top: 4px; }`;
  document.head.appendChild(css);
  const box = g => `${g && g.sug ? `<div class="dk-sug">You can say: ${g.sug}</div>` : ""}<div class="dk-ask"><input id="dkAsk" placeholder="Or type your question, then Enter" aria-label="Type your question" autocomplete="off"><span id="dkAskS" role="status"></span><a href="#" data-mic="show">Mic settings</a></div>`;
  document.addEventListener("keydown", e => { if (e.key !== "Enter" || !e.target || e.target.id !== "dkAsk") return; const t = e.target.value.trim(); e.target.value = ""; e.preventDefault(); if (t && active()) { hush(); answer(t); const i = document.getElementById("dkAsk"), g = M() && M().goals && M().goals[M().k]; if (i && !(g && g.type)) i.focus(); } });
  // Typing moves the walk-through along as soon as it's right; leaving a wrong answer says what to fix.
  let tm = null;
  document.addEventListener("input", e => { const m = M(), g = m && m.goals && m.goals[m.k]; if (!g || !g.type || !e.target.closest("#dk") || !e.target.matches(g.h)) return; clearTimeout(tm); tm = setTimeout(() => { if (M() === m && m.goals[m.k] === g && g.ok()) { m.flash = []; I.fire("tick"); } }, 450); });
  document.addEventListener("change", e => { const m = M(), g = m && m.goals && m.goals[m.k]; if (!g || !g.type || !e.target.closest("#dk") || !e.target.matches(g.h)) return; setTimeout(() => { if (M() === m && m.goals[m.k] === g && String(e.target.value).trim() && !g.ok()) { m.flash = [g.fix]; I.paintCoach(); } }, 30); });

  /* ---------- the walk-through steps ---------- */
  const f = k => `[data-f="${k}"]`, has = (k, v) => /^r_(cell|home)$/.test(k) ? dig(V(k)) === dig(v) : low(V(k)) === low(v);
  const ask = (n, k, p, sug) => ({ ask: [n, k], p, sug, h: "", ok: () => !!S.told[key(n, k)] });
  const type = (n, k, p, fld, v, fix) => ({ type: 1, p, h: f(fld), fix: fix || "Not quite. Type: " + v, heard: () => [[WHO, PEOPLE[n][k][0]]], ok: () => refN() === n && (typeof v === "string" ? has(fld, v) : v.every(r => r.test(V(fld)))) });
  const note = (n, k, p, all, fix) => type(n, k, p, "r_notes", all, fix);
  function steps() {
    const w1 = [/married/i, /nikki/i], w2 = w1.concat(/tyler/i, /brooke?/i), w3 = w2.concat(/austal/i), w4 = w3.concat(/4[: ]?30|four.?thirty/i), s1 = [/single/i], s2 = s1.concat(/zo[eë]y?/i), s3 = s2.concat(/dent/i), s4 = s3.concat(/\b(5|five)\b/i);
    return [
      ask(0, "name", "Ask who she'd want to have this too. She'll answer you out loud.", "“Who's the first person you'd want to have this?”"),
      type(0, "name", "Type his first name.", "r_first", "Derrick"), type(0, "name", "Now his last name.", "r_last", "Miller"),
      ask(0, "rel", "Ask how she knows him.", "“How do you know him?”"), type(0, "rel", "Type how they're related in Relationship.", "r_rel", [/brother|in.?law/i], "Type: Brother in law"),
      ask(0, "spouse", "Ask if he's married, and his wife's name.", "“Are they married? What's the spouse's name?”"), type(0, "spouse", "Type her name in Spouse First Name.", "r_spouse", "Nikki"), note(0, "spouse", "Notes always start with married or single. In Notes, type: Married to Nikki", w1, "Type: Married to Nikki"),
      ask(0, "kids", "Ask about kids, and say why you need their names.", "“Any kids? I have a child safe kit that I can give them. I just need their names to assign it to them.”"), note(0, "kids", "Add the kids to your notes, after Nikki.", w2, "Add: 2 kids (Tyler and Brooke)"),
      ask(0, "work", "Ask where he works.", "“Just so I don't catch him at work, where does he work?”"), note(0, "work", "Add where he works.", w3, "Add: works at Austal"),
      ask(0, "off", "Ask what time he gets off.", "“And what time does he get off?”"), note(0, "off", "Add what time he gets off. Now your notes are in the right order.", w4, "Add: gets off at 4:30"),
      ask(0, "cell", "Ask for his number.", "“What's the best number for him?”"), type(0, "cell", "His number goes in Cell.", "r_cell", "2515550131", "Type: 251-555-0131"),
      ask(0, "home", "Ask for his wife's number too.", "“And what's Nikki's number?”"), type(0, "home", "His wife's number goes in Home. It's still one referral.", "r_home", "2515550132", "Type: 251-555-0132"),
      ask(0, "city", "Ask where they live.", "“What city and state do they live in?”"), type(0, "city", "Type the city.", "r_city", "Theodore"), type(0, "city", "Choose the state.", "r_state", "AL", "Choose AL"),
      { p: "Press Next Lead. He's saved, and he's a new lead in Epic.", h: "[data-d=refadd]", ev: "ref:1" },
      ask(1, "name", "Now the next one. Ask her who's next.", "“Who's next?”"),
      type(1, "name", "Type her first name.", "r_first", "Shay"), type(1, "name", "Now her last name.", "r_last", "Turner"),
      ask(1, "rel", "How does she know her?", "“How do you know her?”"), type(1, "rel", "Type it in Relationship.", "r_rel", [/friend/i], "Type: Friend"),
      ask(1, "spouse", "Is she married or single?", "“Is she married?”"), note(1, "spouse", "Start your notes with that. Leave Spouse First Name blank.", s1, "Type: Single"),
      ask(1, "kids", "Ask about kids. Say why.", "“Any kids? I have a child safe kit that I can give them. I just need their names.”"), note(1, "kids", "Add it to your notes.", s2, "Add: 1 daughter (Zoe)"),
      ask(1, "work", "Where does she work?", "“Just so I don't catch her at work, where does she work?”"), note(1, "work", "Add it.", s3, "Add: works at the dental office"),
      ask(1, "off", "What time does she get off?", "“What time does she get off?”"), note(1, "off", "Add it.", s4, "Add: gets off at 5"),
      ask(1, "cell", "Get her number.", "“What's the best number for her?”"), type(1, "cell", "Type it in Cell.", "r_cell", "2515550177", "Type: 251-555-0177"),
      ask(1, "city", "Find out where she lives.", "“What city and state does she live in?”"), type(1, "city", "Type the city.", "r_city", "Mobile"), type(1, "city", "Choose the state.", "r_state", "AL", "Choose AL"),
      { p: "Press Next Lead.", h: "[data-d=refadd]", ev: "ref:2" }
    ];
  }

  // On their own: the bar never lists the details. It shows her last answer, and that's all.
  const lines = () => { if (S.m !== M()) reset(); return S.last ? S.last.map(l => [WHO, l[0]]) : null; };
  const cue = () => refN() < PEOPLE.length ? { p: refN() ? "Ask who's next. Get everything the same way, then press Next Lead." : "Ask Rachel for a referral. She only tells you what you ask for, so ask for each thing and type it in. Then press Next Lead.", say: lines(), h: 1 } : { p: "Two is enough to learn it. On a real one, keep asking “Who's next?” until you have 10. Press Continue Presentation.", say: null, h: 1 };
  window.__ASK = { S, PEOPLE, asked: (t, n) => asked(t, n), answer, active, steps, box, cue, again: () => S.last && say(S.last), hush, reset, stop };
})();
