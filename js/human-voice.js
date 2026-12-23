/* =========================================================
   HUMAN VOICE: makes the AI clients sound and act like real people on the phone.
   1. The client's lines can carry voice cues like [sighs] or [laughs softly]. The voice acts them out;
      the screen, the transcript and the grader only ever see the words.
   2. The client talks the way people talk: short, uneven, with small pauses and reactions.
   3. On phone calls they answer sooner after the agent stops talking. The phone still rings about 6 seconds before they pick up.
   The voice model itself is set in netlify/functions/tts.mjs. Loaded last.
   ========================================================= */
(() => {
  const CUE = /\[[^\]\n]{1,40}\]/g;
  const clean = t => String(t || "").replace(CUE, " ").replace(/\s+([,.!?…])/g, "$1").replace(/\s{2,}/g, " ").trim();

  /* ---------- how they talk ---------- */
  const TALK = `SOUND LIKE A REAL PERSON ON THE PHONE
Your words are spoken by an expressive voice, so write speech, not writing.
- Use contractions and plain, everyday words. Fragments are fine: "Yeah, that's me." "Tomorrow? Uh, after five, maybe."
- React before you answer when it fits: "Oh, okay." "Huh." "Right." Don't open every line the same way.
- Every few lines, not every line, let something small and human slip in: an "um" or "uh," a restart ("I think we, well, my wife handles that"), or a trailing thought with "...".
- Let your feelings show and change with how the call is going. Guarded sounds flat and short. Comfortable sounds warmer and a little longer.
- Say numbers, times and emails the way people say them out loud.
- VOICE CUES: at most one per line, and only on about one line in three, you may put a short cue in square brackets right before the words it colors: [sighs], [laughs softly], [chuckles], [hesitates], [surprised], [curious], [warmly], [skeptical], [annoyed], [distracted], [relieved], [clears throat]. Match it to how you really feel right then. Never use a cue for anything else, and never write a line that's only a cue.
- Never say the same thing twice. If the transcript shows you already said something, even if the agent talked over you, don't say it again or reword it: move the conversation forward.
- Don't sound like customer service: no "certainly," "absolutely," "I appreciate that," or repeating back what the agent just said.`;
  const EASY = "\n- This is a lesson, so you're relaxed and friendly the whole call. Only use [warmly], [laughs softly], [chuckles], [curious] or [surprised].";
  const oPrompt = familyPrompt;
  familyPrompt = function (kind) {
    const t = oPrompt(kind);
    if (!rp || (rp.video && !rp.dial)) return t;   // on-camera clients use the video voice, which doesn't act out cues
    return t.replace(/never write stage directions( or actions)?\./i, "never write stage directions or actions (the voice cues below are the only exception).")
      .replace("\n\nTRANSCRIPT SO FAR:", () => "\n\n" + TALK + (rp.mis && rp.mis.walk ? EASY : "") + "\n\nTRANSCRIPT SO FAR:");
  };

  /* ---------- cues are for the voice only ---------- */
  const oSays = familySays;
  // Drops any sentence the client just said (the agent talked over them and the AI started that answer again), unless the agent asked them to repeat it.
  const norm = t => String(t).toLowerCase().replace(/\[[^\]]*\]/g, " ").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
  const sents = t => String(t).match(/[^.?!…]+[.?!…]*/g) || [];
  const sameS = (a, b) => { const A = norm(a).split(" ").filter(Boolean), B = norm(b).split(" ").filter(Boolean); if (!A.length || !B.length) return false;
    if (A.length < 4 || B.length < 4) return A.join(" ") === B.join(" "); const S = new Set(B); return A.filter(w => S.has(w)).length / Math.max(A.length, B.length) >= 0.8; };
  const fresh = l => {
    if (!rp || !rp.msgs) return l;
    const lastAgent = (rp.msgs.slice().reverse().find(m => m.who === "agent") || {}).text || "";
    if (/\b(say that again|repeat that|come again|what was that|sorry\?|didn't catch|i missed that|one more time|what did you say)\b/i.test(lastAgent)) return l;
    const fam = rp.msgs.filter(m => m.who === "family"), sOf = m => sents(String(m.text).replace(" [interrupted by agent]", ""));
    const said = fam.slice(-3).flatMap(sOf), last = fam.slice(-1).flatMap(sOf);
    // Short reactions ("Okay.") only count as repeats of the line right before; a client can say "okay" more than once in a call.
    const keep = sents(l.text).filter(x => !(norm(x).split(" ").length < 4 ? last : said).some(y => sameS(x, y)));
    if (keep.length === sents(l.text).length) return l;
    if (!keep.length) return null;
    const t = keep.join(" ").trim(); return Object.assign(l, { text: t, say: t });
  };
  familySays = function (lines) {
    lines = lines.map(fresh).filter(Boolean);
    const out = [];
    lines.forEach(l => { const words = clean(l.text); if (/[a-z0-9]/i.test(words)) out.push(Object.assign(l, { say: String(l.text).trim(), text: words })); });
    if (out.length) return oSays(out);
  };
  const oPrep = prepLine;
  prepLine = function (l) {
    if (!l.audioP && l.say && l.say !== l.text && EL.ok && EL.cast[l.speaker]) {
      const url = elUrl(l.say, EL.cast[l.speaker]);
      try { const a = new Audio(); a.preload = "auto"; a.src = url; l.au = a; } catch (e) {}
      l.audioP = Promise.resolve(url); return;
    }
    return oPrep(l);
  };

  /* ---------- quicker answers on the phone ---------- */
  // After a statement the client used to wait 2.5 seconds. If the agent keeps talking, the reply is dropped before it plays.
  const WAIT = { short: 900, normal: 1500, long: 2200 };
  const oTick = engineTick;
  engineTick = function () {
    if (rp && rp.dial && rp.phase === "live" && !rp.ended && !rp.familySpeaking) {
      const p = (rp.buffer + " " + rp.partial).trim();
      if (p && Date.now() - rp.lastHeard >= WAIT[rp.pause || "short"]) return commitTurn();
    }
    return oTick();
  };

  /* ---------- quicker thinking on the phone ---------- */
  // Opening phone calls (dialing a lead) use the quicker AI model: about a second faster per answer. Exams and presentations keep the default.
  const oBody = siteBody;
  siteBody = function (prompt, opts) { const b = oBody(prompt, opts); if (b.tier === "family" && rp && rp.dial && rp.mode !== "exam" && rp.phase === "live") b.tier = "phone"; return b; };

  /* ---------- start talking after the first sentence ---------- */
  // On phone calls the client's first sentence is spoken as soon as it's written, while the AI is still writing the rest.
  const early = t => {
    const lines = String(t || "").split("\n"), i = lines.findIndex(l => /^[A-Za-z]+\s*:\s*\S/.test(l)); if (i < 0) return t;
    const m = /^([A-Za-z]+)\s*:\s*(.*)$/.exec(lines[i]), body = m[2], cut = /^(?:\[[^\]]*\]\s*)?[^\[\]]{3,}?[.?!…](?=\s+[^\s\[])/.exec(body);
    if (!cut) return t;
    lines.splice(i, 1, `${m[1]}: ${cut[0]}`, `${m[1]}: ${body.slice(cut[0].length).trim()}`); return lines.join("\n");
  };
  const oReq = requestFamily;
  requestFamily = function () {
    if (!rp || !rp.dial || !sampleFn) return oReq.apply(this, arguments);
    const real = sampleFn;
    sampleFn = Object.assign(async function (p, o) {
      const on = o && o.onText, o2 = Object.assign({}, o, on ? { onText: x => on(Object.assign({}, x, { text: early(x.text) })) } : {});
      const r = await real.call(this, p, o2); return Object.assign({}, r, { text: early(r.text || "") });
    }, real);
    try { return oReq.apply(this, arguments); } finally { sampleFn = real; }
  };

  window.__VOICE = { clean, TALK, WAIT, early };
})();
