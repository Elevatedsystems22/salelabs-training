/* =========================================================
   HUMAN VOICE: makes the AI clients sound and act like real people on the phone.
   1. The client's lines can carry voice cues like [sighs] or [laughs softly]. The voice acts them out;
      the screen, the transcript and the grader only ever see the words.
   2. The client talks the way people talk: short, uneven, with small pauses and reactions.
   3. On phone calls they answer sooner after the agent stops talking.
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
  familySays = function (lines) {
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
  const WAIT = { short: 1100, normal: 1700, long: 2400 };
  const oTick = engineTick;
  engineTick = function () {
    if (rp && rp.dial && rp.phase === "live" && !rp.ended && !rp.familySpeaking) {
      const p = (rp.buffer + " " + rp.partial).trim();
      if (p && Date.now() - rp.lastHeard >= WAIT[rp.pause || "short"]) return commitTurn();
    }
    return oTick();
  };

  /* ---------- quicker pickup on the phone ---------- */
  // Phone calls used to ring for 5 seconds, then wait another 0.7 before "Hello?". Now they pick up after 2 rings' worth (2 seconds),
  // and the hello's voice is fetched while it rings, so it plays the moment they pick up.
  const RING = 2;
  const greet = () => (TELE_GREETINGS[rp.fam.id] || [[rp.fam.speakers[0], "Hello?"]]).map(([speaker, t]) => ({ speaker, text: clean(t), say: String(t).trim() }));
  const oJoin = joinMeeting;
  joinMeeting = function () {
    const r = oJoin.apply(this, arguments);
    if (rp && rp.format === "tele" && rp.phase === "countdown" && rp.countdown > RING) {
      rp.countdown = RING; const o = document.querySelector(".cd-num"); if (o) { o.textContent = RING; if (o.nextElementSibling) o.nextElementSibling.textContent = "Ringing… they pick up in " + RING + " seconds"; }
      try { if (rp.sound && SITE_MODE) { rp.preGreet = greet(); rp.preGreet.forEach(l => prepLine(l)); } } catch (e) {}
    }
    return r;
  };
  const oLive = goLive;
  goLive = function () {
    const r = oLive.apply(this, arguments), me = rp;
    if (me && me.format === "tele") setTimeout(() => { if (rp === me && !me.ended && !me.msgs.some(m => m.who === "family")) familySays(me.preGreet || greet()); }, 120);
    return r;
  };

  /* ---------- quicker thinking on the phone ---------- */
  // Opening phone calls (dialing a lead) use the quicker AI model: about a second faster per answer. Exams and presentations keep the default.
  const oBody = siteBody;
  siteBody = function (prompt, opts) { const b = oBody(prompt, opts); if (b.tier === "family" && rp && rp.dial && rp.mode !== "exam" && rp.phase === "live") b.tier = "phone"; return b; };

  window.__VOICE = { clean, TALK, RING, WAIT };
})();
